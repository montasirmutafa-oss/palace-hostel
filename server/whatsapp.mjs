// The photo of the letter, sent on WhatsApp from the hostel's own number.
//
// It goes through YCloud (ycloud.com), because only companies that Meta has approved can connect a number that is
// also used in the WhatsApp Business app. WhatsApp lets a business answer, but not write first, so:
//   1. The guest's browser draws the letter and hands it in at /api/letter. YCloud keeps the photo for 30 days.
//      This website keeps only the photo's number.
//   2. The guest sends the booking on WhatsApp. YCloud tells /api/whatsapp, and the photo goes back into that chat.
// Other chats on the hostel's number pass by here too. They are not saved, not logged and not answered.
import { view } from './content.mjs';
import { guestChat } from './letter.mjs';
import { DAY, mac, equal, Stop, stop, send, limit, secretOf, today, dataNow } from './tools.mjs';

const HOUR = 36e5, EVENTS = ['whatsapp.inbound_message.received', 'whatsapp.message.updated'], REF = /PH-[A-Z0-9]{5}(?![A-Z0-9])/;
const digits = (v) => String(v ?? '').replace(/\D/g, ''), tidy = (v) => String(v ?? '').replace(/\s+/g, ' ').trim();
const lineOf = async (db) => { const r = await db.prepare("SELECT v FROM keep WHERE k = 'whatsapp'").first(); return r ? JSON.parse(r.v) : null; };
const bookingOf = async (db, ref) => { const b = await db.prepare("SELECT * FROM bookings WHERE ref = ? AND status <> 'Cancelled' AND leave >= ?").bind(ref, today()).first(); return b && { ...b, more: JSON.parse(b.more) }; };
const photoKey = (secret, ref) => mac(secret, `photo ${ref}`);

/* What went wrong, in words for the panel */
const WHY = {
  key: 'YCloud doesn’t accept the key any more. Copy the key from YCloud again and connect once more.', money: 'YCloud says there is no credit left. Check your balance in YCloud.', number: 'YCloud can’t use the hostel’s number. Open YCloud and check that the number is still connected.',
  slow: 'YCloud didn’t answer.', closed: 'More than 24 hours had passed since the guest’s message, so WhatsApp didn’t allow it.', old: 'The photo was too old to send.', other: 'WhatsApp didn’t accept it.',
};
const reason = (status, code) => status === 401 || /UNAUTHORIZED/.test(code) ? 'key' : /BALANCE/.test(code) ? 'money' : /^(ACCOUNT|FORBIDDEN|WHATSAPP_PHONE|PHONE_NUMBER)/.test(code) || code === '131031' ? 'number' : code === '131047' ? 'closed' : status === 404 || /MEDIA|13105[23]/.test(code) ? 'old' : !status || status >= 500 || status === 429 ? 'slow' : 'other';
async function ycloud(env, key, path, { method = 'GET', body, form, wait = 8000 } = {}) {
  try {
    const r = await fetch(`${env.YCLOUD_BASE || 'https://api.ycloud.com'}/v2${path}`, { method, headers: { 'x-api-key': key, accept: 'application/json', ...(body && { 'content-type': 'application/json' }) }, body: form || (body && JSON.stringify(body)), signal: AbortSignal.timeout(wait) }), j = await r.json().catch(() => null);
    if (r.ok) return { ok: true, j: j || {} };
    const code = String(j?.error?.whatsappApiError?.code || j?.error?.code || ''); console.error('ycloud', method, path.split('/')[1], r.status, code);   // never the message or the number
    return { ok: false, why: reason(r.status, code), again: r.status === 429 || r.status >= 500 };
  } catch (e) { console.error('ycloud', method, path.split('/')[1], e?.name); return { ok: false, why: 'slow', again: true }; }
}

/* ---------- For the booking desk ---------- */
/* The key with which a guest's browser may hand in the photo of its own booking. Empty while WhatsApp isn't connected. */
export async function photoPass({ db, secret }, b, data) { const s = await lineOf(db); return s && s.number === view(data).contact.whatsapp ? photoKey(secret, b.ref) : ''; }
/* Sends the photo once: whoever comes last, the photo or the guest's message, sets it off */
async function give({ db, env }, s, b, data) {
  const now = Date.now(), p = await db.prepare("UPDATE pictures SET sent = ?, state = 'sent', error = '' WHERE ref = ? AND media <> '' AND asked > ? AND sent = 0 RETURNING media, chat").bind(now, b.ref, now - DAY).first(); if (!p) return { ok: false };
  const r = await ycloud(env, s.key, '/whatsapp/messages', { method: 'POST', body: { from: '+' + s.number, ...(p.chat[0] === '+' ? { to: p.chat } : { recipient: p.chat }), type: 'image', image: { id: p.media, caption: guestChat(b, data, false) }, externalId: b.ref } });
  if (!r.ok) await db.prepare("UPDATE pictures SET sent = 0, state = 'failed', error = ? WHERE ref = ? AND sent = ?").bind(r.why, b.ref, now).run();
  return r;
}
/* After Confirm: tells the guest in the chat, if they wrote in the last 24 hours */
export async function tellConfirmed({ db, env }, b, data) {
  const s = await lineOf(db), p = s && await db.prepare('SELECT chat FROM pictures WHERE ref = ? AND asked > ?').bind(b.ref, Date.now() - DAY + 6e4).first(); if (!p) return false;
  return (await ycloud(env, s.key, '/whatsapp/messages', { method: 'POST', body: { from: '+' + s.number, ...(p.chat[0] === '+' ? { to: p.chat } : { recipient: p.chat }), type: 'text', text: { body: guestChat(b, data, false) }, externalId: `${b.ref}-ok` } })).ok;
}
export async function photoAgain(ctx, b, data) { const s = await lineOf(ctx.db); if (!s) return { ok: false, why: '' }; await ctx.db.prepare('UPDATE pictures SET sent = 0 WHERE ref = ?').bind(b.ref).run(); const r = await give(ctx, s, b, data); return { ok: r.ok, why: WHY[r.why] || WHY.closed }; }
/* What the panel shows with each booking */
export async function photoNews(db) {
  const s = await lineOf(db); if (!s) return null; const { results } = await db.prepare('SELECT * FROM pictures').all(), at = new Map(results.map((p) => [p.ref, p])), now = Date.now();
  return (b) => { const p = at.get(b.ref); return { state: p?.state === 'failed' ? 'failed' : p?.sent ? p.state : p?.media ? 'quiet' : p?.asked || (b.wa && b.made > s.at) ? 'nophoto' : 'none', at: p?.sent || p?.asked || 0, why: p?.state === 'failed' ? WHY[p.error] || WHY.other : '', again: !!p?.media && p.asked > now - DAY && p.made > now - 29 * DAY }; };
}

/* ---------- /api/letter: the guest's browser hands in the photo ---------- */
const sizeOf = (b) => {   // width and height of a JPEG, or nothing if it isn't one
  if (b[0] !== 0xff || b[1] !== 0xd8) return ''; for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) return ''; const m = b[i + 1]; if (m === 0xff) { i++; continue; } if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return `${b[i + 7] << 8 | b[i + 8]}x${b[i + 5] << 8 | b[i + 6]}`; const n = b[i + 2] << 8 | b[i + 3]; if (n < 2) return ''; i += 2 + n; } return '';
};
export async function picture({ request, env }, url) {
  try {
    const db = env.DB; if (!db) stop(503, 'busy'); if (request.method !== 'POST') stop(405, 'type');
    if (request.headers.get('x-palace') !== '1' || request.headers.get('origin') !== url.origin) stop(403, 'type');   // only our own pages can send this
    const ref = url.searchParams.get('ref') || '', secret = await secretOf(db); if (!/^PH-[A-Z0-9]{5}$/.test(ref) || !equal(request.headers.get('x-letter') || '', await photoKey(secret, ref))) stop(403, 'key');
    if (+(request.headers.get('content-length') || 0) > 9e5) stop(413, 'size'); const file = await request.arrayBuffer(); if (file.byteLength > 9e5) stop(413, 'size'); if (sizeOf(new Uint8Array(file)) !== '1080x1350') stop(400, 'type');
    const s = await lineOf(db), b = await bookingOf(db, ref); if (!s || !b || b.made < Date.now() - HOUR) stop(404, 'late');
    if ((await db.prepare('SELECT media FROM pictures WHERE ref = ?').bind(ref).first())?.media) return send({ ok: true });   // one photo for each booking
    await (await limit(db, secret, `photo ${ref}`, 5, HOUR, 'busy'))();
    const form = new FormData(); form.append('file', new Blob([file], { type: 'image/jpeg' }), `${ref}.jpg`);
    const r = await ycloud(env, s.key, `/whatsapp/media/${encodeURIComponent('+' + s.number)}/upload`, { method: 'POST', form, wait: 20000 }), id = r.ok && String(r.j.id || ''); if (!id) stop(502, 'busy');
    await db.prepare("INSERT INTO pictures (ref, media, made) VALUES (?, ?, ?) ON CONFLICT (ref) DO UPDATE SET media = excluded.media, made = excluded.made WHERE media = ''").bind(ref, id, Date.now()).run();
    await give({ db, env }, s, b, await dataNow(db));   // the guest's message may have come first
    return send({ ok: true });
  } catch (e) { if (e instanceof Stop) return send({ ok: false, error: e.message }, e.status); console.error('letter', e); return send({ ok: false, error: 'server' }, 500); }
}

/* ---------- /api/whatsapp: YCloud tells us about a message ---------- */
/* Only YCloud knows the secret that makes this stamp. It repeats an event for some hours if we don't answer. */
async function stamped(secret, header, body) {
  const parts = String(header || '').split(',').map((x) => x.trim().split('=')), t = parts.filter(([k]) => k === 't').map(([, v]) => v); if (t.length !== 1 || !/^\d{9,12}$/.test(t[0]) || Math.abs(Date.now() / 1000 - t[0]) > 12 * 3600) return false;
  const start = new TextEncoder().encode(t[0] + '.'), all = new Uint8Array(start.length + body.byteLength); all.set(start); all.set(new Uint8Array(body), start.length);
  const good = await mac(secret, all); return parts.some(([k, v]) => k === 's' && equal(String(v).toLowerCase(), good));
}
/* A booking number alone isn't enough to get someone's letter. The message must come from the phone number of the booking,
   or hold the link to the letter, which already says everything that is in the photo. */
const holdsLetter = (text, b) => { const m = /card(?:\.html)?#b=([\w-]{20,1500})/.exec(text); if (!m) return false; try { const o = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0)))); return o.f === b.ref && tidy(o.n) === b.name && o.a === b.arrive && o.z === b.leave && o.r === b.room && +o.g === b.guests; } catch { return false; } };
async function heard(ctx, s, m) {
  const { db } = ctx; if (digits(m.to) !== s.number || m.type === 'system') return; const from = digits(m.from), chat = from ? '+' + from : String(m.fromUserId || ''), text = String(m.text?.body || '').slice(0, 5000), ref = REF.exec(text)?.[0], now = Date.now(); if (!chat) return;
  await db.prepare('UPDATE pictures SET asked = ? WHERE chat = ?').bind(now, chat).run();   // they may be answered for another 24 hours
  let b = null; if (ref) { b = await bookingOf(db, ref); if (b && !(from && from === b.wa) && !holdsLetter(text, b)) b = null; }
  else if (from) { const r = await db.prepare('SELECT ref FROM bookings WHERE wa = ? AND made > ? ORDER BY made DESC LIMIT 1').bind(from, now - 2 * HOUR).first(); b = r && await bookingOf(db, r.ref); }   // WhatsApp sometimes hides the text of a first message
  if (!b) return;
  await db.prepare("INSERT INTO pictures (ref, chat, asked) VALUES (?, ?, ?) ON CONFLICT (ref) DO UPDATE SET chat = excluded.chat, asked = excluded.asked WHERE sent = 0").bind(b.ref, chat, now).run();
  const r = await give(ctx, s, b, await dataNow(db)); if (r.again) stop(503, 'again');   // YCloud then repeats the event
}
async function reported(db, m) {
  const ref = String(m.externalId || ''); if (!/^PH-[A-Z0-9]{5}$/.test(ref)) return;
  if (m.status === 'delivered' || m.status === 'read') await db.prepare("UPDATE pictures SET state = 'delivered', error = '' WHERE ref = ? AND sent > 0").bind(ref).run();
  else if (m.status === 'failed') await db.prepare("UPDATE pictures SET sent = 0, state = 'failed', error = ? WHERE ref = ? AND sent > 0 AND state <> 'delivered'").bind(reason(400, String(m.whatsappApiError?.code || m.errorCode || '')), ref).run();
}
export async function heardOnWhatsApp({ request, env }) {
  const done = (status) => new Response(null, { status, headers: { 'cache-control': 'no-store' } });
  try {
    const db = env.DB; if (!db) return done(503); if (request.method !== 'POST') return done(405); if (+(request.headers.get('content-length') || 0) > 1e6) return done(413);
    const s = await lineOf(db); if (!s) return done(404); const body = await request.arrayBuffer(); if (!await stamped(s.secret, request.headers.get('ycloud-signature'), body)) return done(401);
    let e; try { e = JSON.parse(new TextDecoder().decode(body)); } catch { return done(400); }
    if (e?.type === EVENTS[0] && e.whatsappInboundMessage) await heard({ db, env }, s, e.whatsappInboundMessage); else if (e?.type === EVENTS[1] && e.whatsappMessage) await reported(db, e.whatsappMessage);
    return done(204);
  } catch (e) { if (e instanceof Stop) return done(e.status); console.error('whatsapp', e?.name, e?.message); return done(503); }
}

/* ---------- In the admin panel, for owners only ---------- */
export const lineOwner = {
  async line({ db }) { const s = await lineOf(db), number = view(await dataNow(db)).contact.whatsapp, last = s && await db.prepare("SELECT state, error FROM pictures WHERE state <> '' AND asked > ? ORDER BY asked DESC LIMIT 1").bind(s.at).first(); return s ? { on: true, number: s.number, by: s.by, at: s.at, trouble: s.number !== number ? 'The WhatsApp number on the Contact page has changed. Connect the new number in YCloud, then connect here again.' : last?.state === 'failed' ? WHY[last.error] || WHY.other : '' } : { on: false, number }; },
  async lineOn(ctx) {
    const { db, env, me, body, secret, origin } = ctx, key = String(body.key ?? '').trim(), number = view(await dataNow(db)).contact.whatsapp, address = origin + '/api/whatsapp', ask = (path, o) => ycloud(env, key, path, { wait: 15000, ...o });
    if (!/^[\w.~+/=-]{16,300}$/.test(key)) stop(400, 'That isn’t the whole key. In YCloud, open Developers, then API keys, and copy it from there.');
    await (await limit(db, secret, 'line', 15))();
    const list = await ask('/whatsapp/phoneNumbers?limit=100'); if (!list.ok) stop(400, list.why === 'slow' ? 'YCloud didn’t answer. Please try again in a minute.' : 'YCloud doesn’t accept this key. Copy it again, or make a new one.');
    if (!(list.j.items || []).some((p) => digits(p.phoneNumber) === number)) stop(400, `The key is right, but +${number} isn’t connected in YCloud yet. Do the steps above first, then try again.`);
    const old = await ask('/webhookEndpoints?limit=100'); for (const w of (old.j?.items || []).filter((x) => x.url === address)) await ask(`/webhookEndpoints/${encodeURIComponent(w.id)}`, { method: 'DELETE' });
    const made = await ask('/webhookEndpoints', { method: 'POST', body: { url: address, enabledEvents: EVENTS, description: 'Palace Hostel website: sends guests the photo of their letter', status: 'active' } }); if (!made.ok || !made.j.secret) stop(502, 'The key is right, but YCloud didn’t let the website listen for messages. Please try again in a minute.');
    await db.prepare("INSERT INTO keep VALUES ('whatsapp', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ key, secret: made.j.secret, hook: made.j.id, number, by: me.name, at: Date.now() })).run(); return { number };
  },
  async lineOff({ db, env }) { const s = await lineOf(db); if (s) { if (s.hook) await ycloud(env, s.key, `/webhookEndpoints/${encodeURIComponent(s.hook)}`, { method: 'DELETE' }); await db.prepare("DELETE FROM keep WHERE k = 'whatsapp'").run(); } return { ok: true }; },
};
