// POST /api/review  (public, needs the signed token from the thank-you email)
import { ensureSchema, json, sendEmail, reviewToken, safeEqual, now, OWNER_EMAIL } from './_common.js';
import { validateReview, buildReviewEmail } from './_reviews.js';

export async function onRequestPost({ request, env }) {
  try {
    let b;
    try { b = await request.json(); } catch (e) { return json({ ok: false, error: 'bad body' }, 400); }
    const v = validateReview(b);
    if (v.error === 'rejected') return json({ ok: true }); // honeypot: pretend success, store nothing
    if (v.error) return json({ ok: false, error: v.error }, 400);
    const r = v.value;
    if (!env.INGEST_KEY || !r.token || !safeEqual(r.token, await reviewToken(env, r.order))) return json({ ok: false, error: 'invalid link' }, 403);
    await ensureSchema(env.DB);
    const order = await env.DB.prepare('SELECT payment_id, email, plan_name FROM orders WHERE payment_id=?').bind(r.order).first();
    if (!order) return json({ ok: false, error: 'order not found' }, 403);
    const res = await env.DB.prepare(`INSERT OR IGNORE INTO reviews (payment_id, stars, text, used_in, first_name, country, show_name, lang, plan_name, created_at, status)
      VALUES (?,?,?,?,?,?,?,?,?,?, 'new')`)
      .bind(r.order, r.stars, r.text || null, r.used_in || null, r.first_name || null, r.country || null, r.show_name, r.lang, order.plan_name || null, now()).run();
    if (!res.meta || !res.meta.changes) return json({ ok: false, error: 'already reviewed' }, 409);
    try {
      const m = buildReviewEmail({ ...r, payment_id: r.order }, order);
      await sendEmail(env, OWNER_EMAIL[0], m.subject, m.html);
    } catch (e) { console.log('review email failed', e && e.message); }
    return json({ ok: true });
  } catch (e) {
    console.log('review error', e && e.message);
    return json({ ok: false, error: 'server error' }, 500);
  }
}
