// Runs before each page on the website. It puts the changes made in the admin panel onto the page.
// If the panel's database can't be reached, the page that was built with the site is shown instead.
import { page, pageAt } from '../server/content.mjs';
import { admin } from '../server/admin.mjs';
import { book } from '../server/book.mjs';
import { picture, heardOnWhatsApp } from '../server/whatsapp.mjs';

const SAFE = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'strict-origin-when-cross-origin' };
const PANEL = { ...SAFE, 'referrer-policy': 'no-referrer', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', 'x-frame-options': 'DENY',
  'content-security-policy': "default-src 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' blob:; connect-src 'self'; form-action 'none'; base-uri 'none'; frame-ancestors 'none'" };
let made = { version: -1, pages: new Map() };   // finished pages, kept until the next change

const soon = (p, ms) => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error('slow database')), ms))]);
async function changed(env, at) {
  const { version } = await soon(env.DB.prepare('SELECT version FROM site WHERE id = 1').first(), 1500); if (!version) return null;
  if (made.version !== version) { const s = await soon(env.DB.prepare('SELECT version, data FROM site WHERE id = 1').first(), 1500); made = { version: s.version, data: JSON.parse(s.data), pages: new Map() }; }
  const now = made; if (!Object.keys(now.data).length) return null;
  const key = `${at.lang}/${at.file}`;
  if (!now.pages.has(key)) { const html = page(at.lang, at.file, now.data), sum = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(html)); now.pages.set(key, { html, tag: `W/"${[...new Uint8Array(sum, 0, 8)].map((b) => b.toString(16).padStart(2, '0')).join('')}"` }); }
  return now.pages.get(key);
}

export async function onRequest(context) {
  const { request, env, next } = context, url = new URL(request.url), look = request.method === 'GET' || request.method === 'HEAD';
  if (url.pathname === '/api/book') return book(context, url);
  if (url.pathname === '/api/letter') return picture(context, url);
  if (url.pathname === '/api/whatsapp') return heardOnWhatsApp(context);
  if (url.pathname.startsWith('/admin/api/')) return admin(context, url);
  if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) { const r = await next(), out = new Response(r.body, r); for (const [k, v] of Object.entries(PANEL)) out.headers.set(k, v); return out; }

  const photo = /^\/images\/(u-[a-z0-9]{20}-(?:640|1290))\.webp$/.exec(url.pathname);
  if (photo && look) {
    const { value, metadata } = env.PHOTOS ? await env.PHOTOS.getWithMetadata(photo[1], 'stream') : {}; if (!value) return new Response('Not found', { status: 404 });
    return new Response(request.method === 'HEAD' ? null : value, { headers: { ...SAFE, 'content-type': metadata.type, 'cache-control': 'public, max-age=31536000, immutable' } });
  }

  const at = look && env.DB && pageAt(url.pathname);
  if (at) {
    try {
      const p = await changed(env, at);
      if (p) { const headers = { ...SAFE, 'cache-control': 'public, max-age=0, must-revalidate', etag: p.tag }; return request.headers.get('if-none-match') === p.tag ? new Response(null, { status: 304, headers }) : new Response(request.method === 'HEAD' ? null : p.html, { headers: { ...headers, 'content-type': 'text/html; charset=utf-8' } }); }
    } catch (e) { console.error('showing the built page', e); }
  }
  return next();
}
