// POST /api/checkout-gate  (public, called by the shop just before the Whop checkout opens)
// A light, invisible bot check against card testing:
//  - honeypot field must be empty (people never see it, simple bots fill it)
//  - the form must not be submitted inhumanly fast
//  - at most a few checkout opens per IP address (15 minutes and 24 hours)
// It stores only the IP and a timestamp, cleared after a day. If anything goes wrong it lets the
// customer through, so a fault here can never block a real sale.
import { json, readBody } from './_common.js';

const PER_15_MIN = 6;
const PER_DAY = 20;
const MIN_MS = 1200;
const BLOCK_MSG = 'Too many payment attempts. Please wait 15 minutes and try again, or email cs@hotelmurah.com for help.';

let ready = false;
async function ensure(db) {
  if (ready) return;
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS checkout_gate (ip TEXT NOT NULL, ts INTEGER NOT NULL, reason TEXT)'),
    db.prepare('CREATE INDEX IF NOT EXISTS idx_gate_ip_ts ON checkout_gate(ip, ts)')
  ]);
  ready = true;
}

export async function onRequestPost({ request, env }) {
  try {
    let b = {};
    try { b = await readBody(request); } catch (e) {}
    const ip = request.headers.get('cf-connecting-ip') || '';
    const db = env.DB;
    if (!db || !ip) return json({ ok: true });
    await ensure(db);
    const t = Date.now();

    let reason = null;
    if (String(b.hp || '').trim() !== '') reason = 'honeypot';
    const ms = Number(b.ms);
    if (!reason && Number.isFinite(ms) && ms > 0 && ms < MIN_MS) reason = 'too_fast';

    if (!reason) {
      const r = await db.prepare(
        'SELECT SUM(CASE WHEN ts > ? THEN 1 ELSE 0 END) AS m15, COUNT(*) AS d1 FROM checkout_gate WHERE ip = ? AND ts > ?'
      ).bind(t - 15 * 60e3, ip, t - 24 * 3600e3).first();
      if ((r && r.m15 || 0) >= PER_15_MIN) reason = 'rate_15m';
      else if ((r && r.d1 || 0) >= PER_DAY) reason = 'rate_day';
    }

    await db.prepare('INSERT INTO checkout_gate (ip, ts, reason) VALUES (?, ?, ?)').bind(ip, t, reason).run();
    if (Math.random() < 0.05) await db.prepare('DELETE FROM checkout_gate WHERE ts < ?').bind(t - 24 * 3600e3).run();

    return reason ? json({ ok: false, msg: BLOCK_MSG }) : json({ ok: true });
  } catch (e) {
    return json({ ok: true });
  }
}
