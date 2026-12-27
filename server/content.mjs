// What can be changed in the admin panel: checks it, and turns it into finished pages.
// Only the differences from src/config.mjs and src/pages.mjs are stored.
import config from '../src/config.mjs';
import { pages, ui, nav, foot, renderPage } from '../src/render.mjs';
import { roomNames, roomFacts, galleries, dayNames } from '../src/pages.mjs';
import { list } from '../src/house.mjs';
import { phoneText } from '../src/phone.mjs';

export const ROOMS = ['twin', 'double', 'triple', 'dorm'];
const NAMES = { twin: 'Twin room', double: 'Double room', triple: 'Triple room', dorm: 'Bunk in a shared room' };
export const FACTS = [
  ['checkIn', 'Check-in'], ['checkOut', 'Check-out'], ['reception', 'Front desk'], ['pickup', 'Airport car'], ['payment', 'Payment'], ['cancel', 'Cancelling'],
  ['languages', 'Languages we speak'], ['parking', 'Parking'], ['children', 'Children'], ['extraBeds', 'Extra beds'], ['age', 'Age'], ['pets', 'Pets and parties'],
];
const CONTACT = [['phone', 'Phone'], ['whatsapp', 'WhatsApp'], ['line', 'LINE'], ['email', 'Email']];
const own = (o, k) => o != null && Object.hasOwn(o, k);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
export class Bad extends Error {}
const bad = (m) => { throw new Bad(m); };

/* Text as a person typed it: one line, no control characters */
const line = (v, max, name) => { if (v == null) return ''; if (typeof v !== 'string') bad(`${name}: this needs to be text.`); const s = v.replace(/[\u0000-\u001f\u007f\u2028\u2029\u200b\ufeff]+/g, ' ').replace(/\s+/g, ' ').trim(); if (s.length > max) bad(`${name}: please make it shorter (${max} letters at most).`); return s; };
export const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const plain = (s) => s.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const slots = (s) => [...new Set(s.match(/\{\w+\}/g) || [])].sort().join(' ');
const lineId = (v) => { // a phone number, a LINE ID, or a link that the LINE app made
  if (/^(\+\d{9,}|00[1-9]\d{7,}|0[1-9]\d{7,8}|66\d{9})$/.test(v.replace(/[\s().-]/g, ''))) return '+' + digits(v, 'LINE');
  if (v && !/^@?[\w.-]{1,40}$/.test(v) && !/^https:\/\/(line\.me|lin\.ee)\/[\w~@%./?=&-]{1,100}$/.test(v)) bad('LINE: write a phone number, a LINE ID, or the link from your LINE app.');
  return v;
};
const digits = (v, name) => { let d = line(v, 30, name).replace(/[\s().-]/g, '').replace(/^\+/, '').replace(/^00/, ''); if (/^0\d{8,9}$/.test(d)) d = '66' + d.slice(1); if (!/^[1-9]\d{8,14}$/.test(d)) bad(`${name}: please write the full number, for example +66 94 808 5005.`); return d; };
const UP = /^u-[a-z0-9]{20}$/;

/* The settings as they are now, in the shape the panel edits */
export function view(data = {}) {
  return {
    rooms: Object.fromEntries(ROOMS.map((k) => { const d = data.rooms?.[k] || {}; return [k, { price: own(d, 'price') ? d.price : config.rooms[k].price, closed: !!d.closed, photos: d.photos || galleries[k] }]; })),
    contact: Object.fromEntries(CONTACT.map(([k]) => [k, own(data.contact, k) ? data.contact[k] : config[k]])),
    facts: Object.fromEntries(FACTS.map(([k]) => [k, own(data.facts, k) ? data.facts[k] : config[k]])),
    hospitals: data.hospitals || config.hospitals,
    words: data.words || {},
    photos: data.photos || {},
  };
}

/* Checks what the panel sent, and keeps only what differs from the original site */
export function clean(input, before = {}) {
  if (!input || typeof input !== 'object') bad('Nothing to save.');
  const out = {}, photos = {}, words = {};

  for (const [name, p] of Object.entries(input.photos || {})) {
    if (!own(list, name) && !UP.test(name)) bad('One of the photos isn’t known. Reload the page and try again.');
    const o = {}, label = 'Photo description';
    if (p.file != null) { if (!UP.test(p.file)) bad('One of the photos isn’t known. Reload the page and try again.'); const ok = (n) => Number.isInteger(n) && n > 0 && n <= 4000; if (!ok(p.w) || !ok(p.h)) bad('One of the photos has no size. Add it again.'); Object.assign(o, { file: p.file, w: p.w, h: p.h }); }
    else if (!own(list, name)) bad('One of the photos is missing. Add it again.');
    const en = line(p.en, 300, label).replace(/\|/g, '/'), th = line(p.th, 300, label).replace(/\|/g, '/'), was = list[name];
    if (was && !o.file && (en || was[2]) === was[2] && (th || was[3]) === was[3]) continue;
    if (!en || !th) { if (!was || o.file) bad('Please describe each new photo in English and Thai. Guests who can’t see it hear the description.'); }
    photos[name] = { ...o, en: en || was[2], th: th || was[3] };
  }
  const known = (n) => own(list, n) || (UP.test(n) && own(photos, n));

  for (const k of ROOMS) {
    const r = input.rooms?.[k]; if (!r) continue; const o = {}, name = NAMES[k];
    if (r.price !== null && !(Number.isInteger(r.price) && r.price >= 1 && r.price <= 100000)) bad(`${name}: the price must be a whole number in baht, from 1 to 100,000.`);
    if (r.price !== config.rooms[k].price) o.price = r.price;
    if (r.closed === true) o.closed = true;
    const g = Array.isArray(r.photos) ? [...new Set(r.photos)] : galleries[k];
    if (!g.length) bad(`${name}: keep at least one photo.`); if (g.length > 20) bad(`${name}: 20 photos at most.`); if (!g.every((n) => typeof n === 'string' && known(n))) bad(`${name}: one of the photos isn’t known. Reload the page and try again.`);
    if (!same(g, galleries[k])) o.photos = g;
    if (Object.keys(o).length) (out.rooms ||= {})[k] = o;
  }

  const c = input.contact || {}, contact = {};
  contact.phone = digits(c.phone ?? config.phone, 'Phone'); contact.whatsapp = digits(c.whatsapp ?? config.whatsapp, 'WhatsApp');
  contact.line = lineId(line(c.line ?? config.line, 120, 'LINE'));
  contact.email = line(c.email ?? config.email, 100, 'Email'); if (contact.email && !/^[^\s@<>"'&]+@[^\s@<>"'&]+\.[^\s@<>"'&]{2,}$/.test(contact.email)) bad('Email: please check the address.');
  for (const [k] of CONTACT) if (contact[k] !== config[k]) (out.contact ||= {})[k] = contact[k];

  for (const [k, name] of FACTS) {
    if (!own(input.facts, k)) continue; const v = input.facts[k], en = line(v?.[0], 300, name), th = line(v?.[1], 300, name);
    if (!en !== !th) bad(`${name}: please fill in both languages, or empty both to hide it.`);
    const next = en ? [en, th] : null; if (!same(next, config[k])) (out.facts ||= {})[k] = next;
  }

  if (!Array.isArray(input.hospitals ?? [])) bad('Partner hospitals: please try again.');
  const h = [...new Set((input.hospitals || []).map((x) => line(x, 80, 'Partner hospitals')).filter(Boolean))]; if (h.length > 40) bad('Partner hospitals: 40 at most.');
  if (!same(h, config.hospitals)) out.hospitals = h;

  const now = Object.entries(input.words || {}); if (now.length > 1500) bad('Too many changed texts.');
  const originals = now.length ? new Map(wordList(merge({ ...out, photos })).map((w) => [w.k, w])) : null;
  for (const [k, v] of now) {
    const w = originals.get(k), old = own(before.words, k) ? before.words[k] : null; if (!w && !old) bad('One of the texts isn’t on the website any more. Reload the page and try again.');
    const name = `“${(w?.en || k).slice(0, 40)}”`, en = line(v?.[0], 2000, name), th = line(v?.[1], 2000, name), o = [w && en === w.en ? null : en || null, w && th === w.th ? null : th || null];
    if (w) for (const [i, was] of [w.en, w.th].entries()) if (o[i] && slots(o[i]) !== slots(was)) bad(`${name}: please keep ${slots(was) || 'the text free of { } brackets'}${slots(was) ? '. The website fills it in.' : '.'}`);
    if (o[0] || o[1]) words[k] = o;
  }
  if (Object.keys(words).length) out.words = words;
  if (Object.keys(photos).length) out.photos = photos;
  return out;
}

/* Settings for the page builder. Everything a person typed is made safe for HTML here. */
function merge(data) {
  const v = view(data), pair = (p) => p && p.map(esc);
  return { ...config, ...v.contact, ...Object.fromEntries(FACTS.map(([k]) => [k, own(data.facts, k) ? pair(v.facts[k]) : v.facts[k]])), hospitals: v.hospitals.map(esc),
    rooms: Object.fromEntries(Object.entries(config.rooms).map(([k, r]) => [k, { ...r, price: v.rooms[k].price, ...(v.rooms[k].closed && { closed: true }) }])) };
}
export function talk(lang, data) {
  const i = lang === 'th' ? 1 : 0, pick = (en, th) => (own(data.words, en) && data.words[en][i]) || null, t = (en, th) => { const v = pick(en); return v ? esc(v) : i ? th : en; };
  t.raw = (en, th) => pick(en) || (i ? th : en);
  t.photos = Object.fromEntries(Object.entries(data.photos || {}).map(([k, p]) => [k, { ...p, en: esc(p.en), th: esc(p.th) }]));
  t.galleries = Object.fromEntries(Object.entries(data.rooms || {}).filter(([, r]) => r.photos).map(([k, r]) => [k, r.photos]));
  return t;
}
export const page = (lang, file, data) => renderPage(lang, file, talk(lang, data), merge(data));

/* The web address of each page: / /th/ /book /th/book */
export function pageAt(path) {
  const m = /^\/(th\/)?([a-z-]*)$/.exec(path); if (!m) return null;
  const file = (m[2] || 'index') + '.html'; return m[2] === 'index' || !own(pages, file) ? null : { lang: m[1] ? 'th' : 'en', file };
}

/* Every text on the website that can be changed, with the page it is on */
const WHERE = { 'index.html': 'Home', 'getting-here.html': 'Getting here', 'travel.html': 'Travel', 'treatment.html': 'Treatment', 'teams.html': 'Teams', 'book.html': 'Booking', 'card.html': 'Thank-you card' };
export function wordList(c = merge({})) {
  const found = new Map(); let where = ''; const skip = new Set(['en-GB', ...dayNames((en) => en), ...dayNames((en) => en).map((d) => d.slice(0, 3)), ...FACTS.flatMap(([k]) => c[k]?.[0] ?? [])]);
  const t = (en, th) => { if (!found.has(en) && !skip.has(en) && !/^\d+ photos?$/.test(en) && !/<a\b/.test(en) && /\p{L}{2}|\{\w+\}/u.test(en)) found.set(en, { k: en, en: plain(en), th: plain(th), where }); return en; };
  t.raw = t; const see = (w, f) => { where = w; f(); };
  see('On every page', () => { nav(t, 'index.html'); foot(t, c); }); for (const f of Object.keys(pages)) see(WHERE[f] || f, () => pages[f](t, c)); see('Buttons and messages', () => ui(t));
  return [...found.values()];
}

/* Photos of the house that are on a page, but not in a room's own set */
const AROUND = [...new Set(Object.keys(pages).flatMap((f) => [...pages[f]((en) => en, config).body.matchAll(/data-view="([^"]*)"/g)].flatMap((m) => m[1].split(' '))))].filter((n) => !Object.values(galleries).flat().includes(n));

/* What the panel needs to draw its forms */
export function forms(data) {
  const raw = (en) => en, names = roomNames(raw), about = Object.fromEntries(roomFacts(raw).map(([k, , text, facts]) => [k, { text, facts }]));
  return { now: view(data), rooms: ROOMS.map((k) => ({ k, name: NAMES[k], per: k === 'dorm' ? 'per bed' : 'per room', words: { name: names[k], text: about[k].text, facts: about[k].facts } })),
    facts: FACTS, words: wordList(merge(data)), around: AROUND, house: Object.fromEntries(Object.entries(list).map(([k, [w, h, en, th]]) => [k, { w, h, en, th }])), phones: { phone: phoneText(view(data).contact.phone), whatsapp: phoneText(view(data).contact.whatsapp) } };
}

/* What changed between two versions, in plain words, for the history */
export function changes(a, b) {
  const x = view(a), y = view(b), out = [], baht = (n) => n === null ? '“Ask us for the price”' : `${n.toLocaleString('en-US')} baht`;
  for (const k of ROOMS) { const p = x.rooms[k], q = y.rooms[k], n = NAMES[k]; if (p.price !== q.price) out.push(`${n}: price from ${baht(p.price)} to ${baht(q.price)}`); if (p.closed !== q.closed) out.push(`${n}: ${q.closed ? 'marked full' : 'can be booked again'}`); if (!same(p.photos, q.photos)) out.push(`${n}: photos`); }
  for (const [k, n] of CONTACT) if (x.contact[k] !== y.contact[k]) out.push(`${n}: ${y.contact[k] ? (/^\d+$/.test(y.contact[k]) ? phoneText(y.contact[k]) : y.contact[k]) : 'removed'}`);
  for (const [k, n] of FACTS) if (!same(x.facts[k], y.facts[k])) out.push(`${n}: ${y.facts[k] ? y.facts[k][0] : 'hidden'}`);
  if (!same(x.hospitals, y.hospitals)) out.push('Partner hospitals');
  for (const k of new Set([...Object.keys(x.words), ...Object.keys(y.words)])) if (!same(x.words[k], y.words[k])) out.push(`Text “${plain(k).slice(0, 50)}${k.length > 50 ? '…' : ''}”`);
  for (const k of new Set([...Object.keys(x.photos), ...Object.keys(y.photos)])) if (own(list, k) && !same(x.photos[k], y.photos[k])) out.push(`Photo: ${plain(list[k][2]).slice(0, 50)}…`); else if (!own(list, k) && own(x.photos, k) && own(y.photos, k) && !same(x.photos[k], y.photos[k])) out.push('Photo description');
  return out;
}
