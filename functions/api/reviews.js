// GET /api/reviews  (public): approved reviews only
import { ensureSchema, json } from './_common.js';
import { displayName } from './_reviews.js';

export async function onRequestGet({ env }) {
  try {
    await ensureSchema(env.DB);
    const { results } = await env.DB.prepare(`SELECT stars, text, used_in, first_name, country, show_name, plan_name, created_at, lang
      FROM reviews WHERE status='approved' ORDER BY created_at DESC LIMIT 50`).all();
    const items = (results || []).map(r => ({ stars: r.stars, text: r.text || '', used_in: r.used_in || '', name: displayName(r), country: r.show_name ? (r.country || '') : '', plan_name: r.plan_name || '', date: String(r.created_at || '').slice(0, 10), lang: r.lang || 'en' }));
    return json({ ok: true, items }, 200, { 'cache-control': 'public, max-age=300' });
  } catch (e) { return json({ ok: true, items: [] }, 200, { 'cache-control': 'no-store' }); }
}
