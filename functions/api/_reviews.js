// Pure helpers for the review system (no I/O except reviewToken's HMAC), so they can be unit-tested.
import { esc, reviewToken } from './_common.js';

export const SITE = 'https://travelindoesim.com';

export async function reviewUrl(env, paymentId, planName) {
  const t = await reviewToken(env, paymentId);
  return SITE + '/review?o=' + encodeURIComponent(paymentId) + '&t=' + encodeURIComponent(t) + '&p=' + encodeURIComponent(planName || '');
}

export const THANKS_SUBJECT = 'Your Travelindo eSIM is on the way ✈️';

// Plain-looking, table-based HTML that survives mail clients. Brand colours: #183C9C / #C026D3 / #4F56FF.
export function buildThanksHtml(planName, url) {
  const plan = esc(planName || 'eSIM');
  const p = t => '<p style="margin:0 0 14px;font-size:16px;line-height:1.55;color:#15172B">' + t + '</p>';
  const step = (h, t) => '<tr><td style="padding:0 0 12px"><div style="font-size:15px;line-height:1.5;color:#15172B"><b style="color:#183C9C">' + h + '</b> ' + t + '</div></td></tr>';
  return '<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc(THANKS_SUBJECT) + '</title></head>' +
    '<body style="margin:0;padding:0;background:#F5F4F8;font-family:Arial,Helvetica,sans-serif">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#F5F4F8"><tr><td align="center" style="padding:20px 12px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#FFFFFF;border-radius:14px;border:1px solid #DAD8E6">' +
    '<tr><td style="padding:22px 24px 8px;font-size:24px;font-weight:bold;color:#183C9C">Travelindo</td></tr>' +
    '<tr><td style="padding:8px 24px 4px">' +
    p('Hi, thanks for buying your <b>' + plan + '</b> from Travelindo!') +
    p('Your eSIM QR code comes by email <b>within 2 hours</b> from <b>get@esims.cloud</b>, our eSIM delivery partner. Please check your spam folder too.') +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:6px 0 8px;background:#EEECF4;border-radius:10px"><tr><td style="padding:16px 16px 4px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
    step('Before you fly:', 'open the email, scan the QR code (Settings → Mobile data → Add eSIM) while you have Wi-Fi.') +
    step('When you land:', 'choose the eSIM for mobile data and turn on data roaming for the eSIM.') +
    step('After your trip:', 'rate your eSIM in 30 seconds and get 1 GB free for your next trip to the same country.') +
    '</table></td></tr></table></td></tr>' +
    '<tr><td align="center" style="padding:10px 24px 22px"><a href="' + esc(url) + '" style="display:inline-block;background:#4F56FF;background-image:linear-gradient(90deg,#C026D3,#4F56FF);color:#FFFFFF;font-weight:bold;font-size:17px;text-decoration:none;padding:14px 28px;border-radius:12px">Rate your eSIM</a></td></tr>' +
    '<tr><td style="padding:0 24px 20px;border-top:1px solid #DAD8E6"><p style="margin:16px 0 0;font-size:14px;line-height:1.55;color:#4A4E68">Questions? Reply to this email, DM us on Instagram <b>@travelindo_com</b>, or email <a href="mailto:cs@hotelmurah.com" style="color:#183C9C">cs@hotelmurah.com</a>.</p>' +
    '<p style="margin:12px 0 0;font-size:13px;color:#4A4E68">Travelindo by Hotelmurah.com, Jakarta</p></td></tr>' +
    '</table></td></tr></table></body></html>';
}

export function isTestPlan(planName) { return /^\s*test/i.test(String(planName || '')); }

// Validate a review submission. Returns { error } or { value }.
export function validateReview(b) {
  b = b || {};
  if (b.hp) return { error: 'rejected' };
  const order = String(b.order || '').trim();
  if (!order || order.length > 80) return { error: 'order required' };
  const stars = b.stars;
  const n = typeof stars === 'string' && /^\d$/.test(stars) ? Number(stars) : stars;
  if (!Number.isInteger(n) || n < 1 || n > 5) return { error: 'stars must be 1-5' };
  const text = b.text == null ? '' : String(b.text).trim();
  if (text.length > 600) return { error: 'text too long' };
  const first_name = b.first_name == null ? '' : String(b.first_name).trim();
  const country = b.country == null ? '' : String(b.country).trim();
  if (first_name.length > 40 || country.length > 40) return { error: 'name or country too long' };
  const used_in = b.used_in == null ? '' : String(b.used_in).trim().slice(0, 60);
  const lang = (String(b.page_lang || 'en').toLowerCase().replace(/[^a-z]/g, '').slice(0, 2)) || 'en';
  return { value: { order, token: String(b.token || ''), stars: n, text, used_in, first_name, country, show_name: b.show_name ? 1 : 0, lang } };
}

// Public display name: first name only when the customer allowed it, else "Verified buyer".
export function displayName(r) {
  const fn = String(r.first_name || '').trim();
  return r.show_name && fn ? fn : 'Verified buyer';
}

export function buildReviewEmail(rv, order) {
  const plan = order.plan_name || rv.plan_name || '';
  const subject = 'New review ★' + rv.stars + ' – ' + plan + ' – gift to send';
  const rows = [['Stars', '★'.repeat(rv.stars) + ' (' + rv.stars + '/5)'], ['Review', rv.text || '(no text)'], ['Used in', rv.used_in], ['Name', rv.first_name], ['Country', rv.country],
    ['Show name on site', rv.show_name ? 'Yes' : 'No'], ['Page language', rv.lang], ['Order ID', rv.payment_id], ['Customer email', order.email], ['Plan', plan]].filter(r => r[1]);
  const html = '<table cellpadding="6" style="border-collapse:collapse;font:14px Arial,sans-serif">' +
    rows.map(r => '<tr><td style="color:#555;border-bottom:1px solid #eee;white-space:nowrap;vertical-align:top">' + esc(r[0]) + '</td><td style="border-bottom:1px solid #eee"><b>' + esc(r[1]) + '</b></td></tr>').join('') + '</table>' +
    '<p style="font:15px Arial,sans-serif"><b>Send a 1 GB gift eSIM for the same country as ' + esc(plan) + ' to ' + esc(order.email) + '</b>, then mark the gift as sent in the <a href="' + SITE + '/admin/">admin page</a>.</p>';
  return { subject, html };
}
