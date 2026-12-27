// Builds the website. Run: node build.mjs            (the real site, into this folder)
//                     node build.mjs --hosted DIR    (a one-file preview)
import { mkdirSync, writeFileSync, cpSync, existsSync, rmSync } from 'node:fs';
import { pages, ui } from './src/pages.mjs';
import { pieces as a } from './src/art.mjs';
import { mapData } from './src/travel.mjs';
import config from './src/config.mjs';

const hosted = process.argv.indexOf('--hosted') > 0 ? process.argv[process.argv.indexOf('--hosted') + 1] : '';
const T = { en: (en) => en, th: (_, th) => th };
const publicConfig = Object.fromEntries(['url', 'phone', 'whatsapp', 'bookingSystem', 'pricesAreReal', 'longStayIsReal', 'rooms', 'longStay'].map((k) => [k, config[k]]));
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const year = new Date().getUTCFullYear();

const nav = (t, file) => {
  const link = (href, label) => `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<a class="skip" href="#main">${t('Skip to content', 'ข้ามไปยังเนื้อหา')}</a>
<header class="head"><div class="wrap"><a class="sign" href="index.html">Palace Hostel</a>
<nav aria-label="${t('Main', 'เมนูหลัก')}"><div class="links" id="links">${link('index.html#rooms', t('Rooms', 'ห้องพัก'))}${link('getting-here.html', t('Getting here', 'การเดินทาง'))}${link('travel.html', t('Travel', 'ที่เที่ยว'))}${link('treatment.html', t('Treatment', 'มารักษาตัว'))}${link('teams.html', t('Teams', 'ทีมและบริษัท'))}<a data-lang lang="${t('th', 'en')}" href="${t('th/' + file, '../' + file)}">${t('ไทย', 'English')}</a></div><a class="btn" href="book.html">${t('Book', 'จอง')}</a></nav>
<button class="menu" type="button" aria-expanded="false" aria-controls="links" aria-label="${t('Menu', 'เมนู')}"><i></i><i></i><i></i></button></div><div class="thread" aria-hidden="true"></div></header>`;
};
const foot = (t) => `<footer class="foot"><i class="fringe" aria-hidden="true"></i><div class="wrap cols">
<div class="stack"><a class="sign" href="index.html">Palace Hostel</a><p>${t('589 Soi Sukhumvit 101 (Punnawithi 17), Bang Chak, Phra Khanong, Bangkok 10260', '589 ซอยสุขุมวิท 101 (ปุณณวิถี 17) แขวงบางจาก เขตพระโขนง กรุงเทพฯ 10260')}</p><p lang="th">${t('แล้วพบกันใหม่', 'แล้วพบกันใหม่')}</p></div>
<div><h2>${t('Plan your stay', 'วางแผนการพัก')}</h2><ul><li><a href="book.html">${t('Book a room', 'จองห้อง')}</a></li><li><a href="getting-here.html">${t('From the airport', 'จากสนามบิน')}</a></li><li><a href="travel.html">${t('Places to see', 'ที่เที่ยว')}</a></li><li><a href="treatment.html">${t('Coming for treatment', 'มารักษาตัว')}</a></li><li><a href="treatment.html#hospitals">${t('Hospitals near us', 'โรงพยาบาลใกล้เรา')}</a></li><li><a href="teams.html">${t('Bringing a team', 'พาทีมมาพัก')}</a></li></ul></div>
<div><h2>${t('Talk to us', 'ติดต่อเรา')}</h2><ul><li><a href="tel:+${config.phone}">+66 94 808 5005</a></li><li><a href="https://wa.me/${config.whatsapp}" target="_blank" rel="noopener">WhatsApp</a></li>${config.line ? `<li><a href="https://line.me/R/ti/p/${encodeURIComponent(config.line)}" target="_blank" rel="noopener">LINE</a></li>` : ''}${config.email ? `<li><a href="mailto:${config.email}">${config.email}</a></li>` : ''}</ul></div>
</div></footer>`;
const jsonld = () => `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@type': 'Hostel', name: 'Palace Hostel', telephone: '+' + config.phone, ...(config.url && { url: config.url, image: config.url + '/images/share.jpg' }), address: { '@type': 'PostalAddress', streetAddress: '589 Soi Sukhumvit 101 (Punnawithi 17)', addressLocality: 'Phra Khanong, Bangkok', postalCode: '10260', addressCountry: 'TH' }, checkinTime: '14:00', checkoutTime: '12:00', petsAllowed: false, photo: config.url ? ['front', 'double-desk', 'triple-beds', 'dorm-white'].map((n) => `${config.url}/images/${n}-1290.webp`) : undefined, amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Free breakfast', value: true }, { '@type': 'LocationFeatureSpecification', name: 'Wi-Fi', value: true }] })}</script>`;

writeFileSync('js/map.js', mapData());
writeFileSync('images/icon.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="10" fill="#4a2079"/><g transform="translate(32 47) scale(.52)">${a.lotus(1)}</g></svg>`);

if (!hosted) {
  for (const lang of ['en', 'th']) {
    const t = T[lang], up = lang === 'th' ? '../' : ''; if (up) mkdirSync('th', { recursive: true });
    for (const [file, page] of Object.entries(pages)) {
      const p = page(t, config), at = (l) => `${config.url}/${l === 'th' ? 'th/' : ''}${file === 'index.html' ? '' : file}`;
      let html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${p.title}</title>
<meta name="description" content="${p.desc}">${p.noindex ? '<meta name="robots" content="noindex">' : ''}<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:type" content="website">${config.url ? `<meta property="og:url" content="${at(lang)}"><meta property="og:image" content="${config.url}/images/share.jpg"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${at(lang)}"><link rel="alternate" hreflang="en" href="${at('en')}"><link rel="alternate" hreflang="th" href="${at('th')}">` : ''}
<link rel="icon" href="images/icon.svg" type="image/svg+xml"><link rel="preload" href="fonts/chonburi-${lang === 'th' ? 'thai' : 'latin'}-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css"><script>document.documentElement.classList.add('js')</script></head>
<body>${nav(t, file)}
<main id="main">${p.body}</main>
${foot(t)}${file === 'index.html' ? jsonld() : ''}
<script>window.PH=${json({ config: publicConfig, ui: ui(t), lang, hosted: false })}</script>${/data-spot/.test(p.body) ? '<script src="js/map.js"></script>' : ''}<script src="js/site.js"></script></body></html>`;
      if (up) html = html.replace(/(["\s,])((?:images|css|js|fonts)\/)/g, `$1${up}$2`);
      writeFileSync(up ? `th/${file}` : file, html);
    }
  }
  const u = config.url; writeFileSync('robots.txt', `User-agent: *\nAllow: /\n${u ? `Sitemap: ${u}/sitemap.xml\n` : ''}`);
  if (u) writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['', 'th/'].flatMap((l) => Object.keys(pages).filter((f) => f !== 'card.html').map((f) => `<url><loc>${u}/${l}${f === 'index.html' ? '' : f}</loc></url>`)).join('')}</urlset>\n`);
  writeFileSync('404.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Page not found, Palace Hostel</title><style>body{margin:0;min-height:100vh;display:grid;place-content:center;gap:1rem;padding:2rem;background:#4a2079;color:#fff;font:1.2rem/1.5 system-ui,sans-serif}a{color:#ffce45}</style></head><body><h1>Mai pen rai. It’s all right.</h1><p>This page doesn’t exist, but the hostel does.</p><p><a href="${u ? u + '/' : './'}">Go to the start</a></p></body></html>`);
  console.log(`Built ${Object.keys(pages).length} pages in English and Thai.${config.url ? '' : ' Tip: set url in src/config.mjs before you put the site online.'}`);
} else {
  if (existsSync(hosted)) rmSync(hosted, { recursive: true }); mkdirSync(hosted, { recursive: true });
  for (const d of ['css', 'js', 'fonts', 'images']) cpSync(d, `${hosted}/${d}`, { recursive: true });
  const link = (html, lang) => html.replace(/href="(?:\.\.\/|th\/)?(\w[\w-]*)\.html(?:#([\w-]+))?"/g, (m, f, h) => { const other = /href="(\.\.|th)\//.test(m), l = other ? (lang === 'en' ? 'th' : 'en') : lang; return `href="#${h && !other ? h : (l === 'th' ? 'th-' : '') + f}"`; });
  const tpl = ['en', 'th'].flatMap((lang) => Object.entries(pages).map(([file, page]) => { const p = page(T[lang], config), id = (lang === 'th' ? 'th-' : '') + file.replace('.html', ''); return `<template id="view-${id}" data-title="${p.title}" data-lang="${lang}"><div class="view">${link(nav(T[lang], file) + `<main id="main">${p.body}</main>` + foot(T[lang]), lang)}</div></template>`; })).join('\n');
  const p = pages['index.html'](T.en, config);
  writeFileSync(`${hosted}/index.html`, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><title>Palace Hostel Bangkok</title>
<meta name="claude:search" content="Website for Palace Hostel, a low-cost hostel on Soi Sukhumvit 101 in Bangkok: a Thai host who welcomes guests with a wai, a scrolling story in the Thai colours of the week, rooms, airport routes, a travel guide with photos and directions to places across Bangkok and Thailand, hospitals with routes, team stays, online booking and a thank-you letter that opens from an envelope. English and Thai.">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="description" content="${p.desc}">
<link rel="stylesheet" href="css/site.css"><script>document.documentElement.classList.add('js')</script></head>
<body><div id="app">${link(nav(T.en, 'index.html') + `<main id="main">${p.body}</main>` + foot(T.en), 'en')}</div>
${tpl}
<script>window.PHwords=${json({ en: ui(T.en), th: ui(T.th) })};window.PH={config:${json(publicConfig)},ui:window.PHwords.en,lang:'en',hosted:true}</script>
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
