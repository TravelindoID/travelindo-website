// GET /api/admin-reviews  and  POST /api/admin-reviews {id, action}  (admin password)
import { ensureSchema, json, isAdmin, askForLogin, now } from './_common.js';

export async function onRequestGet({ request, env }) {
  if (!isAdmin(request, env)) return askForLogin();
  await ensureSchema(env.DB);
  const { results } = await env.DB.prepare(`SELECT r.*, o.email AS email FROM reviews r LEFT JOIN orders o ON o.payment_id = r.payment_id ORDER BY r.created_at DESC LIMIT 500`).all();
  return json({ ok: true, items: results });
}

export async function onRequestPost({ request, env }) {
  if (!isAdmin(request, env)) return askForLogin();
  let b; try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad body' }, 400); }
  const id = Number(b.id), a = String(b.action || '');
  if (!Number.isInteger(id)) return json({ ok: false, error: 'id required' }, 400);
  await ensureSchema(env.DB);
  let st;
  if (a === 'approve') st = env.DB.prepare(`UPDATE reviews SET status='approved' WHERE id=?`).bind(id);
  else if (a === 'hide') st = env.DB.prepare(`UPDATE reviews SET status='hidden' WHERE id=?`).bind(id);
  else if (a === 'gift_sent') st = env.DB.prepare(`UPDATE reviews SET gift_sent_at=COALESCE(gift_sent_at, ?) WHERE id=?`).bind(now(), id);
  else return json({ ok: false, error: 'unknown action' }, 400);
  const r = await st.run();
  if (!r.meta || !r.meta.changes) return json({ ok: false, error: 'not found' }, 404);
  return json({ ok: true });
}
