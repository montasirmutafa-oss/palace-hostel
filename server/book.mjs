// The booking desk. Guests' bookings arrive at /api/book. They are checked, saved for the admin panel,
// and the letters go out by email through the hostel's own Google account (see sender/README.md).
import config from '../src/config.mjs';
import { view } from './content.mjs';
import { guestMail, guestChat, hostelMail, cardLink, nightsOf } from './letter.mjs';
import { DAY, mac, Stop, stop, send, limit, secretOf, today, dataNow } from './tools.mjs';
import { photoPass, photoAgain, photoNews, tellConfirmed, lineOwner } from './whatsapp.mjs';

const HOUR = 36e5, LETTERS = 40;   // Gmail sends to about 100 people a day, and one booking is two letters
const isDate = (d) => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d;
const line = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f\u2028\u2029\u200b-\u200f\u202a-\u202e\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);
const newRef = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return 'PH-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => a[n % a.length]).join(''); };
const row = (r) => r && { ...r, more: JSON.parse(r.more) };
const byRef = async (db, ref) => row(await db.prepare('SELECT * FROM bookings WHERE ref = ?').bind(String(ref)).first());
export const waiting = async (db) => (await db.prepare("SELECT count(*) AS n FROM bookings WHERE status = 'Request' AND leave >= ?").bind(today()).first()).n;

/* ---------- Sending email ---------- */
const senderOf = async (db) => { const r = await db.prepare("SELECT v FROM keep WHERE k = 'sender'").first(); return r ? JSON.parse(r.v) : null; };
async function deliver({ db, env, secret }, mails, s) {
  s ||= await senderOf(db); let sent = mails.map(() => false), error = '', left = null; if (!s || !mails.length) return { sent, error: s ? '' : 'off', left };
  try {
    const r = await fetch(`${env.SENDER_BASE || 'https://script.google.com'}/macros/s/${s.id}/exec`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ key: await mac(secret, 'sender'), mails }), signal: AbortSignal.timeout(20000) });
    const j = await r.json().catch(() => null);
    if (!j) error = r.status === 404 ? 'gone' : 'access'; else if (j.ok !== true) error = j.error === 'key' ? 'key' : 'script'; else { sent = mails.map((_, i) => j.sent?.[i] === true); left = Number.isInteger(j.left) ? j.left : null; if (sent.includes(false)) error = left === 0 ? 'limit' : 'mail'; }
  } catch (e) { console.error('sender', e); error = 'slow'; }
  await db.prepare("UPDATE keep SET v = json_set(v, '$.error', ?, '$.left', ?, '$.last', ?) WHERE k = 'sender' AND json_extract(v, '$.id') = ?").bind(error, left, Date.now(), s.id).run();
  return { sent, error, left };
}
const WHY = {
  off: 'Email isn’t connected yet.', access: 'Google asked for a sign-in. In the script, choose Deploy, Manage deployments, and set “Who has access” to “Anyone”.', gone: 'Google doesn’t know this address. Copy the whole “Web app” address again.',
  key: 'This sender already belongs to another website. Make a new script and use its address.', script: 'The script stopped with an error. Check that you copied all of it, then deploy it again.',
  mail: 'Google didn’t accept this email address.', limit: 'Google’s limit for today is reached. Letters go out again tomorrow.', slow: 'Google didn’t answer in time. Please try again in a minute.',
};

/* ---------- A guest books ---------- */
async function take(ctx, d) {
  const { db, secret, ip } = ctx, no = (error) => stop(400, error), more = d.why === 'treatment' ? { why: 'treatment', hospital: line(d.hospital, 80) } : d.why === 'work' ? { why: 'work', company: line(d.company, 80) } : { why: 'holiday' };
  const b = { ref: /^PH-[A-Z0-9]{5}$/.test(d.ref) ? d.ref : newRef(), made: Date.now(), status: 'Request', arrive: d.in, leave: d.out, room: String(d.room), guests: Math.floor(Number(d.guests)), name: line(d.name, 60), email: line(d.email, 100), wa: String(d.wa ?? '').replace(/\D/g, ''), lang: d.lang === 'th' ? 'th' : 'en', more: { ...more, flight: line(d.flight, 60), note: line(d.note, 500) } };
  if (d.site) no('spam');   // a box people don't see. Only robots fill it in.
  if (!isDate(b.arrive) || !isDate(b.leave) || b.arrive < today()) no('dates'); const nights = nightsOf(b.arrive, b.leave); if (nights < 1 || nights > 730) no('dates');
  if (!Object.hasOwn(config.rooms, b.room) || !(b.guests >= 1 && b.guests <= 60)) no('room');
  if (!b.name || /https?:|www\.|[@<>]|\.(com|net|org|info|xyz|ru|cn|top|site|online|shop|link|io|gg)\b/i.test(b.name) || (!b.email && !b.wa) || (b.email && !/^[^\s@,;:<>()[\]"'\\]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(b.email)) || (b.wa && !/^\d{8,15}$/.test(b.wa))) no('details');

  const old = await byRef(db, b.ref), mine = old && old.email.toLowerCase() === b.email.toLowerCase() && old.wa === b.wa;
  const answer = async (b, emailed, told, data) => { const photo = b.status !== 'Cancelled' && (b.wa || !told) && await photoPass(ctx, b, data); return { ref: b.ref, status: b.status, emailed, told, ...(photo && { photo }) }; };
  if (mine) return answer(old, !!old.guest_sent, !!old.hostel_sent, await dataNow(db));   // the same booking, sent twice
  if (old) b.ref = newRef();
  const counts = await Promise.all([limit(db, secret, `book ${ip}`, 12, HOUR, 'busy'), limit(db, secret, 'book all', 200, DAY, 'busy'), ...[b.email.toLowerCase(), b.wa].filter(Boolean).map((k) => limit(db, secret, `guest ${k}`, 5, DAY, 'busy'))]);

  const data = await dataNow(db), now = view(data).rooms[b.room], off = (config.longStay.find(([n]) => nights >= n) || [0, 0])[1];
  if (now.closed) no('full');
  b.units = b.room === 'dorm' ? b.guests : Math.ceil(b.guests / config.rooms[b.room].sleeps); b.total = now.price ? Math.round(now.price * (1 - off / 100)) * b.units * nights : 0;
  if (Number.isInteger(d.total) && d.total !== b.total) no('price');   // it changed while the guest was choosing
  await Promise.all(counts.map((c) => c()));
  const kept = await db.prepare('INSERT OR IGNORE INTO bookings (ref, made, status, arrive, leave, room, units, guests, total, name, email, wa, lang, more) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').bind(b.ref, b.made, b.status, b.arrive, b.leave, b.room, b.units, b.guests, b.total, b.name, b.email, b.wa, b.lang, JSON.stringify(b.more)).run(); if (!kept.meta.changes) no('busy');

  let emailed = false, told = false;
  try {   // the booking is safe by now, so a problem with the email must not lose it
    if (await senderOf(db)) {
      await (await limit(db, secret, 'letters', LETTERS, DAY, 'busy'))();
      const mails = [b.email && ['guest', guestMail(b, data)], view(data).contact.email && ['hostel', hostelMail(b, data)]].filter(Boolean), { sent } = await deliver(ctx, mails.map((m) => m[1]));
      mails.forEach(([k], i) => { if (k === 'guest') emailed = sent[i]; else told = sent[i]; });
      if (emailed || told) await db.prepare('UPDATE bookings SET guest_sent = ?, hostel_sent = ? WHERE ref = ?').bind(emailed ? Date.now() : 0, told ? Date.now() : 0, b.ref).run();
    }
  } catch (e) { if (!(e instanceof Stop)) console.error('letters', e); }
  return answer(b, emailed, told, data);
}
export async function book({ request, env }, url) {
  try {
    const db = env.DB; if (!db) stop(503, 'busy'); if (request.method !== 'POST') stop(405, 'type');
    if (request.headers.get('x-palace') !== '1' || request.headers.get('origin') !== url.origin) stop(403, 'type');   // only our own pages can send this
    const text = await request.text(); if (text.length > 2e4) stop(413, 'details'); let d; try { d = JSON.parse(text); } catch { stop(400, 'details'); } if (!d || typeof d !== 'object') stop(400, 'details');
    return send({ ok: true, ...await take({ db, env, secret: await secretOf(db), ip: request.headers.get('cf-connecting-ip') || 'local' }, d) });
  } catch (e) { if (e instanceof Stop) return send({ ok: false, error: e.message }, e.status); console.error(e); return send({ ok: false, error: 'server' }, 500); }
}

/* ---------- In the admin panel: for everyone who is signed in ---------- */
const forPanel = (b, data, news) => ({ ...b, nights: nightsOf(b.arrive, b.leave), chat: b.wa && b.status !== 'Cancelled' && b.leave >= today() ? guestChat(b, data) : '', letter: cardLink(b), ...(news && { photo: news(b) }) });
async function letterAgain(ctx, b, data) { if (!b.email) return { emailed: false, why: '' }; const { sent, error } = await deliver(ctx, [guestMail(b, data)]); if (sent[0]) { b.guest_sent = Date.now(); await ctx.db.prepare('UPDATE bookings SET guest_sent = ? WHERE ref = ?').bind(b.guest_sent, b.ref).run(); } return { emailed: sent[0], why: WHY[error] || '' }; }
export const desk = {
  async bookings({ db }) {
    const data = await dataNow(db), s = await senderOf(db), news = await photoNews(db), { results } = await db.prepare('SELECT * FROM bookings ORDER BY leave >= ? DESC, made DESC LIMIT 400').bind(today()).all();
    return { today: today(), email: !!s, trouble: s?.error ? WHY[s.error] : '', photos: !!news, list: results.map((r) => forPanel(row(r), data, news)) };
  },
  async booking(ctx) {
    const { db, me, body } = ctx, b = await byRef(db, body.ref) || stop(404, 'That booking isn’t on the list any more.'), data = await dataNow(db), set = async (status) => { b.status = status; b.who = me.name; b.changed = Date.now(); await db.prepare('UPDATE bookings SET status = ?, who = ?, changed = ? WHERE ref = ?').bind(status, b.who, b.changed, b.ref).run(); };
    let out = {};
    if (body.do === 'confirm') { if (b.status !== 'Confirmed') { await set('Confirmed'); const [mailed, chatted] = await Promise.all([letterAgain(ctx, b, data), tellConfirmed(ctx, b, data)]); out = { ...mailed, chatted }; } }
    else if (body.do === 'letter') { if (b.status === 'Cancelled') stop(400, 'This booking is cancelled.'); out = await letterAgain(ctx, b, data); if (!out.emailed) stop(502, out.why || 'The letter wasn’t sent.'); }
    else if (body.do === 'photo') { if (b.status === 'Cancelled') stop(400, 'This booking is cancelled.'); const { ok, why } = await photoAgain(ctx, b, data); if (!ok) stop(502, `The photo wasn’t sent. ${why}`); }
    else if (body.do === 'cancel') await set('Cancelled');
    else if (body.do === 'reopen') await set('Request');
    else if (body.do === 'remove') { if (b.status !== 'Cancelled' && b.leave >= today()) stop(400, 'Cancel the booking first.'); await db.batch([db.prepare('DELETE FROM bookings WHERE ref = ?').bind(b.ref), db.prepare('DELETE FROM pictures WHERE ref = ?').bind(b.ref)]); return { ok: true, waiting: await waiting(db) }; }
    else stop(400, 'Something went wrong. Please try again.');
    return { booking: forPanel(b, data, await photoNews(db)), waiting: await waiting(db), ...out };
  },
};

/* ---------- For owners only: the Google account that sends the letters, and the WhatsApp line for the photos ---------- */
export const deskOwner = {
  ...lineOwner,
  async sender({ db }) { const s = await senderOf(db), to = view(await dataNow(db)).contact.email; return s ? { on: true, to, by: s.by, at: s.at, last: s.last, left: s.left, trouble: s.error ? WHY[s.error] : '' } : { on: false, to }; },
  async connect(ctx) {
    const { db, me, body, secret } = ctx, typed = line(body.address, 400), id = (/\/macros\/(?:u\/\d+\/)?s\/([\w-]{20,200})(?:\/|$)/.exec(typed) || /^(AKfy[\w-]{20,200})$/.exec(typed) || [])[1], data = await dataNow(db), to = view(data).contact.email;
    if (!id) stop(400, /script\.google\.com/.test(typed) ? 'That is the address of the page with the code. Choose Deploy, and copy the address under “Web app”. It ends in /exec.' : 'That isn’t the address of the script. It starts with https://script.google.com/macros/s/ and ends in /exec.');
    if (!to) stop(400, 'Add the hostel’s email on the Contact page first. New bookings are sent there.');
    await (await limit(db, secret, 'connect', 15))();
    const start = new Date(Date.parse(today()) + 7 * DAY).toISOString().slice(0, 10), end = new Date(Date.parse(start) + 3 * DAY).toISOString().slice(0, 10), price = view(data).rooms.twin.price || 0;
    const m = guestMail({ ref: 'PH-TEST', status: 'Request', arrive: start, leave: end, room: 'twin', units: 1, guests: 2, total: price * 3, name: me.name, email: to, wa: '', lang: 'en', more: {} }, data), s = { id, by: me.name, at: Date.now() };
    const { sent, error, left } = await deliver(ctx, [{ ...m, subject: 'A test letter from your website' }], s); if (!sent[0]) stop(400, WHY[error] || WHY.slow);
    await db.prepare("INSERT INTO keep VALUES ('sender', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v").bind(JSON.stringify({ ...s, left, last: Date.now(), error: '' })).run(); return { to };
  },
  async disconnect({ db }) { await db.prepare("DELETE FROM keep WHERE k = 'sender'").run(); return { ok: true }; },
};
