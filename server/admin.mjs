// The admin panel's own web addresses, under /admin/api/. Every one of them checks who is asking.
//
// Passwords: the browser turns a password into a key with 600,000 rounds of PBKDF2 and sends the key.
// Only a hash of that key is stored, so nobody can read a password here, or sign in with what is stored.
import { clean, forms, changes, Bad } from './content.mjs';

export const ROUNDS = 600000;
const DAY = 864e5, WEEK = 7 * DAY, COOKIE = '__Host-palace';
const enc = new TextEncoder();
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
const random = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)));
const equal = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
const mac = async (secret, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), enc.encode(s)));

class Stop extends Error { constructor(status, message, more) { super(message); this.status = status; this.more = more; } }
const stop = (status, message, more) => { throw new Stop(status, message, more); };
const send = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });
const cookie = (v, age) => `${COOKIE}=${v}; Path=/; Max-Age=${age}; HttpOnly; Secure; SameSite=Strict`;

const text = (v, max, message) => { const s = typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f]+/g, ' ').trim() : ''; if (!s || s.length > max) stop(400, message); return s; };
const loginName = (v) => { const s = text(v, 40, 'Please type your username.').toLowerCase(); if (!/^[a-z0-9][a-z0-9._-]{2,39}$/.test(s)) stop(400, 'Username: use 3 to 40 letters, numbers, dots or dashes, with no spaces.'); return s; };
const keyOf = (v) => /^[0-9a-f]{64}$/.test(v) ? v : stop(400, 'Something went wrong with the password. Reload the page and try again.');
const saltOf = (v) => /^[0-9a-f]{32}$/.test(v) ? v : stop(400, 'Something went wrong with the password. Reload the page and try again.');
const tokenOf = (v) => /^[0-9a-f]{64}$/.test(v) ? v : stop(404, 'This link isn’t right. Copy the whole link and open it again.');

/* No more than `max` tries in 15 minutes. The address is stored only as a hash, for a day at most. */
async function limit(db, secret, name, max) {
  const who = await mac(secret, name), now = Date.now(), { n } = await db.prepare('SELECT count(*) AS n FROM tries WHERE who = ? AND at > ?').bind(who, now - 9e5).first();
  if (n >= max) stop(429, 'Too many tries. Please wait 15 minutes and try again.');
  return () => db.batch([db.prepare('INSERT INTO tries VALUES (?, ?)').bind(who, now), db.prepare('DELETE FROM tries WHERE at < ?').bind(now - DAY)]);
}
const session = async (db, person) => { const token = random(), now = Date.now(); await db.batch([db.prepare('DELETE FROM sessions WHERE ends < ?').bind(now), db.prepare('INSERT INTO sessions VALUES (?, ?, ?)').bind(await sha(token), person, now + WEEK), db.prepare('UPDATE people SET seen = ? WHERE id = ?').bind(now, person)]); return cookie(token, WEEK / 1000); };
async function whoIs(request, db) {
  const m = new RegExp(`(?:^|;\\s*)${COOKIE}=([0-9a-f]{64})(?:;|$)`).exec(request.headers.get('cookie') || ''); if (!m) return null;
  const hash = await sha(m[1]), now = Date.now(), p = await db.prepare('SELECT p.id, p.name, p.login, p.role, s.ends FROM sessions s JOIN people p ON p.id = s.person WHERE s.hash = ? AND s.ends > ?').bind(hash, now).first(); if (!p) return null;
  if (p.ends - now < WEEK - DAY) { await db.batch([db.prepare('UPDATE sessions SET ends = ? WHERE hash = ?').bind(now + WEEK, hash), db.prepare('UPDATE people SET seen = ? WHERE id = ?').bind(now, p.id)]); p.again = cookie(m[1], WEEK / 1000); }
  return { ...p, session: hash };
}
const card = (p) => ({ id: p.id, name: p.name, login: p.login, role: p.role });
const linkFor = async (db, origin, { role = null, name, person = null }) => { const token = random(); await db.batch([db.prepare('DELETE FROM links WHERE ends < ? OR (person IS NOT NULL AND person = ?)').bind(Date.now(), person), db.prepare('INSERT INTO links VALUES (?, ?, ?, ?, ?)').bind(await sha(token), role, name, person, Date.now() + WEEK)]); return `${origin}/admin/#link=${token}`; };

/* ---------- Open to anyone: signing in, and using a link you were given ---------- */
const open = {
  async start({ db, secret, body }) {
    const login = loginName(body.login), p = await db.prepare('SELECT salt FROM people WHERE login = ?').bind(login).first();
    return { salt: p ? p.salt : (await mac(secret, 'salt ' + login)).slice(0, 32), rounds: ROUNDS };   // an unknown name looks the same as a known one
  },
  async login({ db, secret, body, ip }) {
    const login = loginName(body.login), key = keyOf(body.key), one = await limit(db, secret, `login ${login} ${ip}`, 6), all = await limit(db, secret, `ip ${ip}`, 30);
    const p = await db.prepare('SELECT * FROM people WHERE login = ?').bind(login).first(), good = equal(await sha(key), p ? p.hash : '0'.repeat(64));
    if (!p || !good) { await one(); await all(); stop(401, 'The username or password isn’t right.'); }
    return send(card(p), 200, { 'set-cookie': await session(db, p.id) });
  },
  async link({ db, secret, body, ip }) {
    const count = await limit(db, secret, `link ${ip}`, 30), l = await db.prepare('SELECT l.name, l.role, l.person, p.login FROM links l LEFT JOIN people p ON p.id = l.person WHERE l.hash = ? AND l.ends > ?').bind(await sha(tokenOf(body.token)), Date.now()).first();
    if (!l) { await count(); stop(404, 'This link was already used, or it is too old. Ask for a new one.'); }
    return { name: l.name, login: l.login || '', again: !!l.person };
  },
  async accept({ db, secret, body, ip }) {
    const count = await limit(db, secret, `link ${ip}`, 30), hash = await sha(tokenOf(body.token)), salt = saltOf(body.salt), pass = await sha(keyOf(body.key)), now = Date.now();
    const l = await db.prepare('SELECT * FROM links WHERE hash = ? AND ends > ?').bind(hash, now).first(); if (!l) { await count(); stop(404, 'This link was already used, or it is too old. Ask for a new one.'); }
    let login, name; if (!l.person) { login = loginName(body.login); name = text(body.name, 60, 'Please type your name.'); if (await db.prepare('SELECT 1 FROM people WHERE login = ?').bind(login).first()) stop(409, 'Someone already uses that username. Please choose another.'); }
    if (!(await db.prepare('DELETE FROM links WHERE hash = ? AND ends > ?').bind(hash, now).run()).meta.changes) stop(404, 'This link was already used. Ask for a new one.');   // works once
    if (l.person) await db.batch([db.prepare('UPDATE people SET salt = ?, hash = ? WHERE id = ?').bind(salt, pass, l.person), db.prepare('DELETE FROM sessions WHERE person = ?').bind(l.person)]);
    else await db.prepare('INSERT INTO people (name, login, role, salt, hash, made) VALUES (?, ?, ?, ?, ?, ?)').bind(name, login, l.role, salt, pass, now).run();
    const p = l.person ? await db.prepare('SELECT * FROM people WHERE id = ?').bind(l.person).first() : await db.prepare('SELECT * FROM people WHERE login = ?').bind(login).first();
    return send(card(p), 200, { 'set-cookie': await session(db, p.id) });
  },
};

/* ---------- For people who are signed in ---------- */
const siteNow = async (db) => { const s = await db.prepare('SELECT version, data FROM site WHERE id = 1').first(); return { version: s.version, data: JSON.parse(s.data) }; };
async function put(db, was, data, me, what) {
  const next = was.version + 1, body = JSON.stringify(data); if (body.length > 9e5) stop(400, 'That is too much text to save at once.');
  const [done] = await db.batch([
    db.prepare('UPDATE site SET version = ?, data = ? WHERE id = 1 AND version = ?').bind(next, body, was.version),
    db.prepare('INSERT OR IGNORE INTO history SELECT version, data, ?, ?, ? FROM site WHERE id = 1 AND version = ?').bind(Date.now(), me.name, JSON.stringify(what), next),
    db.prepare('DELETE FROM history WHERE version > 0 AND version <= ?').bind(next - 300),
  ]);
  if (!done.meta.changes) stop(409, 'Someone else saved a change just now. Reload the page to see it, then make yours again.');
  return { version: next, what };
}
const picture = (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff ? 'image/jpeg' : String.fromCharCode(...b.slice(0, 4)) === 'RIFF' && String.fromCharCode(...b.slice(8, 12)) === 'WEBP' ? 'image/webp' : null;

const inside = {
  async logout({ db, me }) { await db.prepare('DELETE FROM sessions WHERE hash = ?').bind(me.session).run(); return send({ ok: true }, 200, { 'set-cookie': cookie('', 0) }); },
  async everywhere({ db, me }) { await db.prepare('DELETE FROM sessions WHERE person = ? AND hash <> ?').bind(me.id, me.session).run(); return { ok: true }; },
  async site({ db }) { const s = await siteNow(db); return { version: s.version, ...forms(s.data) }; },
  async save({ db, me, body }) {
    const was = await siteNow(db); if (body.version !== was.version) stop(409, 'Someone else saved a change just now. Reload the page to see it, then make yours again.');
    const data = clean(body.now, was.data), what = changes(was.data, data); if (!what.length) stop(400, 'Nothing has changed yet.');
    return put(db, was, data, me, what);
  },
  async history({ db }) { const { results } = await db.prepare('SELECT version, at, who, what FROM history ORDER BY version DESC LIMIT 100').all(); return { list: results.map((r) => ({ ...r, what: JSON.parse(r.what) })) }; },
  async restore({ db, me, body }) {
    const was = await siteNow(db); if (body.version !== was.version) stop(409, 'Someone else saved a change just now. Reload the page to see it first.');
    const old = Number.isInteger(body.to) && await db.prepare('SELECT data, at FROM history WHERE version = ?').bind(body.to).first(); if (!old) stop(404, 'That version isn’t kept any more.');
    const data = JSON.parse(old.data), what = changes(was.data, data); if (!what.length) stop(400, 'The website is already the same as that version.');
    return put(db, was, data, me, ['Went back to an earlier version', ...what]);
  },
  async photo({ env, request }) {
    if (!env.PHOTOS) stop(503, 'The photo store isn’t connected yet.');
    const form = await request.formData().catch(() => null), large = form?.get('large'), small = form?.get('small'); if (!(large instanceof Blob) || !(small instanceof Blob)) stop(400, 'Please choose a photo.');
    const id = 'u-' + random(10), puts = [];
    for (const [size, f] of [['1290', large], ['640', small]]) { if (f.size > 3e6) stop(400, 'That photo is too large.'); const b = await f.arrayBuffer(), type = picture(new Uint8Array(b, 0, Math.min(16, b.byteLength))); if (!type) stop(400, 'That file isn’t a photo we can use. Try a JPG.'); puts.push([`${id}-${size}`, b, type]); }
    await Promise.all(puts.map(([k, b, type]) => env.PHOTOS.put(k, b, { metadata: { type } }))); return { id };
  },
  async password({ db, me, body, secret, ip }) {
    const count = await limit(db, secret, `password ${me.id} ${ip}`, 6), p = await db.prepare('SELECT hash FROM people WHERE id = ?').bind(me.id).first();
    if (!equal(await sha(keyOf(body.key)), p.hash)) { await count(); stop(400, 'Your current password isn’t right.'); }
    await db.batch([db.prepare('UPDATE people SET salt = ?, hash = ? WHERE id = ?').bind(saltOf(body.salt), await sha(keyOf(body.next)), me.id), db.prepare('DELETE FROM sessions WHERE person = ? AND hash <> ?').bind(me.id, me.session)]); return { ok: true };
  },
};

/* ---------- For owners only ---------- */
const lastOwner = async (db, id) => !(await db.prepare("SELECT 1 FROM people WHERE role = 'owner' AND id <> ?").bind(id).first());
const person = async (db, id) => (Number.isInteger(id) && await db.prepare('SELECT * FROM people WHERE id = ?').bind(id).first()) || stop(404, 'That person isn’t on the list any more.');
const owner = {
  async people({ db }) { const [p, l] = await db.batch([db.prepare('SELECT id, name, login, role, seen FROM people ORDER BY id'), db.prepare('SELECT name, role, ends FROM links WHERE person IS NULL AND ends > ? ORDER BY ends').bind(Date.now())]); return { people: p.results, waiting: l.results }; },
  async invite({ db, body, origin }) { const name = text(body.name, 60, 'Please type the person’s name.'), role = ['owner', 'staff'].includes(body.role) ? body.role : stop(400, 'Choose what this person can do.'); return { link: await linkFor(db, origin, { name, role }), name }; },
  async reset({ db, body, origin }) { const p = await person(db, body.id); return { link: await linkFor(db, origin, { name: p.name, person: p.id }), name: p.name }; },
  async role({ db, body }) { const p = await person(db, body.id), role = ['owner', 'staff'].includes(body.role) ? body.role : stop(400, 'Choose what this person can do.'); if (p.role === 'owner' && role === 'staff' && await lastOwner(db, p.id)) stop(400, 'There must be at least one owner.'); await db.prepare('UPDATE people SET role = ? WHERE id = ?').bind(role, p.id).run(); return { ok: true }; },
  async remove({ db, me, body }) { const p = await person(db, body.id); if (p.id === me.id) stop(400, 'You can’t remove yourself. Another owner can do it.'); await db.batch([db.prepare('DELETE FROM sessions WHERE person = ?').bind(p.id), db.prepare('DELETE FROM links WHERE person = ?').bind(p.id), db.prepare('DELETE FROM people WHERE id = ?').bind(p.id)]); return { ok: true }; },
};
const READ = new Set(['site', 'history', 'people', 'me']);

export async function admin({ request, env }, url) {
  const name = url.pathname.slice('/admin/api/'.length), db = env.DB;
  try {
    if (!db) stop(503, 'The panel isn’t connected to its database yet.');
    const read = READ.has(name); if (request.method !== (read ? 'GET' : 'POST')) stop(405, 'Not allowed.');
    // Only our own page can ask: other websites can't send this header or this origin
    if (request.headers.get('x-palace') !== '1' || (!read && request.headers.get('origin') !== url.origin)) stop(403, 'Not allowed from here.');
    if (+(request.headers.get('content-length') || 0) > 7e6) stop(413, 'That is too large.');
    const me = await whoIs(request, db), job = Object.hasOwn(open, name) ? open[name] : null, mine = Object.hasOwn(inside, name) ? inside[name] : null, theirs = Object.hasOwn(owner, name) ? owner[name] : null;
    if (name === 'me') return send(me ? card(me) : { id: 0 }, 200, me?.again ? { 'set-cookie': me.again } : {});
    if (!job && !me) stop(401, 'Please sign in.');
    if (theirs && me.role !== 'owner') stop(403, 'Only an owner can do this.');
    const run = job || mine || theirs || stop(404, 'Not found.');
    const body = read || name === 'photo' ? {} : await request.json().catch(() => stop(400, 'Something went wrong. Please try again.')); if (!body || typeof body !== 'object') stop(400, 'Something went wrong. Please try again.');
    const secret = job || name === 'password' ? (await db.prepare("SELECT v FROM keep WHERE k = 'secret'").first()).v : '';
    const out = await run({ request, env, db, me, body, secret, origin: url.origin, ip: request.headers.get('cf-connecting-ip') || 'local' });
    return out instanceof Response ? out : send(out);
  } catch (e) {
    if (e instanceof Stop) return send({ error: e.message }, e.status); if (e instanceof Bad) return send({ error: e.message }, 400);
    console.error(e); return send({ error: 'Something went wrong on our side. Please try again in a minute.' }, 500);
  }
}
