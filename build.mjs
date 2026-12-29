// Builds the website. Run: node build.mjs            (the real site, into this folder)
//                     node build.mjs --hosted DIR    (a one-file preview)
// It also gathers the files that go online in dist/.
import { mkdirSync, writeFileSync, cpSync, existsSync, rmSync } from 'node:fs';
import { pages, ui, nav, foot, json, publicConfig, renderPage } from './src/render.mjs';
import { pieces as a } from './src/art.mjs';
import { mapData } from './src/travel.mjs';
import config from './src/config.mjs';

const hosted = process.argv.indexOf('--hosted') > 0 ? process.argv[process.argv.indexOf('--hosted') + 1] : '';
const T = { en: (en) => en, th: (_, th) => th };
writeFileSync('js/map.js', mapData());
writeFileSync('images/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#4a2079"/><g transform="translate(32 47) scale(.52)">${a.lotus(1)}</g></svg>`);

if (!hosted) {
  for (const lang of ['en', 'th']) {
    const t = T[lang], up = lang === 'th' ? '../' : ''; if (up) mkdirSync('th', { recursive: true });
    for (const file of Object.keys(pages)) writeFileSync(up ? `th/${file}` : file, renderPage(lang, file, t, config));
  }
  const u = config.url; writeFileSync('robots.txt', `User-agent: *\nAllow: /\n${u ? `Sitemap: ${u}/sitemap.xml\n` : ''}`);
  if (u) writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'th/'].flatMap((l) => Object.keys(pages).filter((f) => f !== 'card.html').map((f) => `<url><loc>${u}/${l}${f === 'index.html' ? '' : f}</loc></url>`)).join('')}</urlset>\n`);
  writeFileSync('404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found, Palace Hostel</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;padding:2rem;background:#4a2079;color:#fff;font:1.2rem/1.5 system-ui,sans-serif}a{color:#ffce45}</style></head><body><h1>Mai pen rai. It’s all right.</h1><p>This page doesn’t exist, but the hostel does.</p><p><a href="${u ? u + '/' : './'}">Go to the start</a></p></body></html>`);
  // Only these addresses run code. Pictures, styles and scripts go straight to the visitor.
  const paths = Object.keys(pages).map((f) => f.replace('.html', '')).filter((f) => f !== 'index');
  rmSync('dist', { recursive: true, force: true }); mkdirSync('dist');
  for (const f of [...Object.keys(pages), '404.html', 'robots.txt', 'sitemap.xml', 'css', 'js', 'fonts', 'images', 'th', 'admin']) if (existsSync(f)) cpSync(f, `dist/${f}`, { recursive: true });
  cpSync('sender/Code.gs', 'dist/admin/sender.txt'); // the panel shows it, ready to copy
  writeFileSync('dist/_routes.json', JSON.stringify({ version: 1, include: ['/', '/th/', ...paths.flatMap((f) => [`/${f}`, `/th/${f}`]), '/admin', '/admin/*', '/api/book', '/api/letter', '/api/whatsapp', '/images/u-*'], exclude: ['/admin/panel.css', '/admin/panel.js'] }, null, 1));
  console.log(`Built ${Object.keys(pages).length} pages in English and Thai.${config.url ? '' : ' Tip: set url in src/config.mjs before you put the site online.'}`);
} else {
  if (existsSync(hosted)) rmSync(hosted, { recursive: true }); mkdirSync(hosted, { recursive: true });
  for (const d of ['css', 'js', 'fonts', 'images']) cpSync(d, `${hosted}/${d}`, { recursive: true });
  const link = (html, lang) => html.replace(/href="(?:\.\.\/|th\/)?(\w[\w-]*)\.html(?:#([\w-]+))?"/g, (m, f, h) => { const other = /href="(\.\.|th)\//.test(m), l = other ? (lang === 'en' ? 'th' : 'en') : lang; return `href="#${h && !other ? h : (l === 'th' ? 'th-' : '') + f}"`; });
  const tpl = ['en', 'th'].flatMap((lang) => Object.entries(pages).map(([file, page]) => { const p = page(T[lang], config), id = (lang === 'th' ? 'th-' : '') + file.replace('.html', ''); return `<template id="view-${id}" data-title="${p.title}" data-lang="${lang}"><div class="view">${link(nav(T[lang], file) + `<main id="main">${p.body}</main>` + foot(T[lang], config), lang)}</div></template>`; })).join('\n');
  const p = pages['index.html'](T.en, config);
  writeFileSync(`${hosted}/index.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Palace Hostel Bangkok</title>
<meta name="claude:search" content="Website for Palace Hostel, a low-cost hostel on Soi Sukhumvit 101 in Bangkok: a Thai host who welcomes guests with a wai, a scrolling story in the Thai colours of the week, rooms, airport routes, a travel guide with photos and directions to places across Bangkok and Thailand, hospitals with routes, team stays, online booking and a thank-you letter that opens from an envelope. English and Thai.">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${p.desc}">
<link rel="stylesheet" href="css/site.css"><script>document.documentElement.classList.add('js')</script></head>
<body><div id="app">${link(nav(T.en, 'index.html') + `<main id="main">${p.body}</main>` + foot(T.en, config), 'en')}</div>
${tpl}
<script>window.PHwords=${json({ en: ui(T.en), th: ui(T.th) })};window.PH={config:${json({ ...publicConfig(config), bookingSystem: '' })},ui:window.PHwords.en,lang:'en',hosted:true}</script>
<script>${HOST()}</script><script src="js/map.js"></script><script src="js/site.js"></script></body></html>`);
  console.log('Built the preview in ' + hosted);
}
// In the preview every page lives in one file, so this swaps them and restarts the script for each.
function HOST() { return `(()=>{const app=document.getElementById('app');
window.PHroute=()=>{const h=decodeURIComponent(location.hash.slice(1));let t=document.getElementById('view-'+(h||'index'));let spot='';
if(!t){const here=document.getElementById(h);if(here){here.scrollIntoView();return}const lang=PH.lang==='th'?'th-':'';const host=[...document.querySelectorAll('template')].find(x=>x.dataset.lang===PH.lang&&x.content.getElementById(h));t=host||document.getElementById('view-'+lang+'index');spot=host?h:''}
app.replaceChildren(t.content.cloneNode(true));document.title=t.dataset.title;document.documentElement.lang=t.dataset.lang;PH.lang=t.dataset.lang;PH.ui=PHwords[t.dataset.lang];scrollTo({top:0,behavior:'instant'});
window.PHboot();if(spot)requestAnimationFrame(()=>document.getElementById(spot)?.scrollIntoView({behavior:'instant'}))};
addEventListener('hashchange',()=>PHroute());})()`; }
