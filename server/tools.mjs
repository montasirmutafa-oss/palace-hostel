// Small things that the admin panel and the booking desk both use.
export const DAY = 864e5;
const enc = new TextEncoder();
export const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, '0')).join('');
export const sha = async (s) => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const random = (n = 32) => hex(crypto.getRandomValues(new Uint8Array(n)));
export const equal = (a, b) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };
export const mac = async (secret, s) => hex(await crypto.subtle.sign('HMAC', await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']), typeof s === 'string' ? enc.encode(s) : s));

export class Stop extends Error { constructor(status, message, more) { super(message); this.status = status; this.more = more; } }
export const stop = (status, message, more) => { throw new Stop(status, message, more); };
export const send = (body, status = 200, headers = {}) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', ...headers } });

export const today = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);   // in Bangkok
export const dataNow = async (db) => JSON.parse((await db.prepare('SELECT data FROM site WHERE id = 1').first()).data);
export const secretOf = async (db) => (await db.prepare("SELECT v FROM keep WHERE k = 'secret'").first()).v;
/* No more than `max` tries in `span`. Who tried is stored only as a hash, for a day at most. */
export async function limit(db, secret, name, max, span = 9e5, message = 'Too many tries. Please wait 15 minutes and try again.') {
  const who = await mac(secret, name), now = Date.now(), { n } = await db.prepare('SELECT count(*) AS n FROM tries WHERE who = ? AND at > ?').bind(who, now - span).first();
  if (n >= max) stop(429, message);
  return () => db.batch([db.prepare('INSERT INTO tries VALUES (?, ?)').bind(who, now), db.prepare('DELETE FROM tries WHERE at < ?').bind(now - DAY)]);
}
