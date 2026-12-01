// POST /api/orders  (Make.com only, X-TL-Key)
// Creates or updates one purchase. Only fields that are sent are changed.
import { ensureSchema, json, isMake, readBody, clean, num, now, sendEmail } from './_common.js';
import { reviewUrl, buildThanksHtml, THANKS_SUBJECT, isTestPlan } from './_reviews.js';

const TEXT = ['email', 'destination', 'package_id', 'plan_name', 'data', 'currency', 'airalo_result', 'airalo_error',
  'airalo_order_id', 'airalo_order_code', 'iccid', 'email_requested_to', 'email_cc', 'created_at', 'notes'];
const NUMS = ['days', 'price_paid', 'airalo_http_status'];

export async function onRequestPost({ request, env }) {
  if (!isMake(request, env)) return json({ ok: false, error: 'unauthorized' }, 401);
  let b;
  try { b = await readBody(request); } catch (e) { return json({ ok: false, error: 'bad body' }, 400); }
  const pid = clean(b.payment_id, 80);
  if (!pid) return json({ ok: false, error: 'payment_id required' }, 400);
  await ensureSchema(env.DB);

  const cols = ['payment_id', 'updated_at'], vals = [pid, now()];
  for (const k of TEXT) if (b[k] !== undefined) { cols.push(k); vals.push(clean(b[k], k === 'airalo_error' || k === 'notes' ? 1000 : 300)); }
  for (const k of NUMS) if (b[k] !== undefined) { cols.push(k); vals.push(num(b[k])); }
  if (!cols.includes('created_at')) { cols.push('created_at'); vals.push(now()); }
  // airalo_result defaults from the HTTP status when not given
  if (!cols.includes('airalo_result') && b.airalo_http_status !== undefined) {
    const s = num(b.airalo_http_status);
    cols.push('airalo_result'); vals.push(s && s >= 200 && s < 300 ? 'ok' : 'failed');
  }
  // On update keep the first created_at.
  const upd = cols.filter(c => c !== 'payment_id' && c !== 'created_at').map(c => `${c}=excluded.${c}`).join(', ');
  const sql = `INSERT INTO orders (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})
    ON CONFLICT(payment_id) DO UPDATE SET ${upd}, created_at=COALESCE(orders.created_at, excluded.created_at)`;
  await env.DB.prepare(sql).bind(...vals).run();
  // Thank-you email, once per order, when this update says the eSIM was created. Never affects the response.
  if (b.airalo_result !== undefined || b.airalo_http_status !== undefined || b.iccid !== undefined) {
    try { await maybeSendThanks(env, pid); } catch (e) { console.log('thanks email error', e && e.message); }
  }
  return json({ ok: true, payment_id: pid });
}

// Success = orders.airalo_result = 'ok' (set explicitly by Make, or derived from a 2xx airalo_http_status above).
async function maybeSendThanks(env, pid) {
  const o = await env.DB.prepare('SELECT email, plan_name, airalo_result, created_at, thanks_sent_at FROM orders WHERE payment_id=?').bind(pid).first();
  if (!o || o.airalo_result !== 'ok' || o.thanks_sent_at || !o.email || !/^[^@\s]+@[^@\s]+$/.test(o.email) || isTestPlan(o.plan_name)) return;
  if (o.created_at && Date.now() - Date.parse(o.created_at) > 7 * 864e5) return; // never thank old/backfilled orders
  // Claim first (atomic), so concurrent updates cannot double-send.
  const claim = await env.DB.prepare('UPDATE orders SET thanks_sent_at=? WHERE payment_id=? AND thanks_sent_at IS NULL').bind(now(), pid).run();
  if (!claim.meta || !claim.meta.changes) return;
  let sent = false;
  try { sent = await sendEmail(env, o.email, THANKS_SUBJECT, buildThanksHtml(o.plan_name, await reviewUrl(env, pid, o.plan_name))); } catch (e) { console.log('thanks send failed', e && e.message); }
  if (!sent) await env.DB.prepare('UPDATE orders SET thanks_sent_at=NULL WHERE payment_id=?').bind(pid).run(); // allow a retry on the next update
}
