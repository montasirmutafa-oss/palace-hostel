// Turns the words, photos and settings into a finished page. Used by build.mjs, and by the
// website itself when something has been changed in the admin panel.
import { pages, ui } from './pages.mjs';
import { phoneText, phoneLocal, lineOf } from './phone.mjs';
export { pages, ui };

export const publicConfig = (config) => ({ ...Object.fromEntries(['url', 'phone', 'whatsapp', 'bookingSystem', 'pricesAreReal', 'rooms', 'longStay'].map((k) => [k, config[k]])), phoneText: phoneText(config.phone), phoneLocal: phoneLocal(config.phone) });
export const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const year = new Date().getUTCFullYear();

export const nav = (t, file) => {
  const link = (href, label) => `<a href="${href}"${href === file ? ' aria-current="page"' : ''}>${label}</a>`;
  return `<a class="skip" href="#main">${t('Skip to content', 'ข้ามไปยังเนื้อหา')}</a>
<header class="head"><div class="wrap"><a class="sign" href="index.html">Palace Hostel</a>
<nav aria-label="${t('Main', 'เมนูหลัก')}"><div class="links" id="links">${link('index.html#rooms', t('Rooms', 'ห้องพัก'))}${link('getting-here.html', t('Getting here', 'การเดินทาง'))}${link('travel.html', t('Travel', 'ที่เที่ยว'))}${link('treatment.html', t('Treatment', 'มารักษาตัว'))}${link('teams.html', t('Teams', 'ทีมและบริษัท'))}<a data-lang lang="${t('th', 'en')}" href="${t('th/' + file, '../' + file)}">${t('ไทย', 'English')}</a></div><a class="btn" href="book.html">${t('Book', 'จอง')}</a></nav>
<button class="menu" type="button" aria-expanded="false" aria-controls="links" aria-label="${t('Menu', 'เมนู')}"><i></i><i></i><i></i></button></div><div class="thread" aria-hidden="true"></div></header>`;
};
const lineItem = (v) => { const { href, text } = lineOf(v); return href ? `<li><a href="${href.replace(/&/g, '&amp;')}" target="_blank" rel="noopener">${text}</a></li>` : `<li><span>${text}</span></li>`; };
export const foot = (t, config) => `<footer class="foot"><i class="fringe" aria-hidden="true"></i><div class="wrap cols">
<div class="stack"><a class="sign" href="index.html">Palace Hostel</a><p>${t('589 Soi Sukhumvit 101 (Punnawithi 17), Bang Chak, Phra Khanong, Bangkok 10260', '589 ซอยสุขุมวิท 101 (ปุณณวิถี 17) แขวงบางจาก เขตพระโขนง กรุงเทพฯ 10260')}</p><p lang="th">${t('แล้วพบกันใหม่', 'แล้วพบกันใหม่')}</p></div>
<div><h2>${t('Plan your stay', 'วางแผนการพัก')}</h2><ul><li><a href="book.html">${t('Book a room', 'จองห้อง')}</a></li><li><a href="getting-here.html">${t('From the airport', 'จากสนามบิน')}</a></li><li><a href="travel.html">${t('Places to see', 'ที่เที่ยว')}</a></li><li><a href="treatment.html">${t('Coming for treatment', 'มารักษาตัว')}</a></li><li><a href="treatment.html#hospitals">${t('Hospitals near us', 'โรงพยาบาลใกล้เรา')}</a></li><li><a href="teams.html">${t('Bringing a team', 'พาทีมมาพัก')}</a></li></ul></div>
<div><h2>${t('Talk to us', 'ติดต่อเรา')}</h2><ul><li><a href="tel:+${config.phone}">${phoneText(config.phone)}</a></li><li><a href="https://wa.me/${config.whatsapp}" target="_blank" rel="noopener">WhatsApp: ${phoneText(config.whatsapp)}</a></li>${config.line ? lineItem(config.line) : ''}${config.email ? `<li><a href="mailto:${config.email}">${config.email}</a></li>` : ''}</ul></div>
</div></footer>`;
const jsonld = (config) => `<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@type': 'Hostel', name: 'Palace Hostel', telephone: '+' + config.phone, ...(config.email && { email: config.email }), ...(config.url && { url: config.url, image: config.url + '/images/share.jpg' }), address: { '@type': 'PostalAddress', streetAddress: '589 Soi Sukhumvit 101 (Punnawithi 17)', addressLocality: 'Phra Khanong, Bangkok', postalCode: '10260', addressCountry: 'TH' }, checkinTime: '14:00', checkoutTime: '12:00', petsAllowed: false, photo: config.url ? ['front', 'double-desk', 'triple-beds', 'dorm-white'].map((n) => `${config.url}/images/${n}-1290.webp`) : undefined, amenityFeature: [{ '@type': 'LocationFeatureSpecification', name: 'Free breakfast', value: true }, { '@type': 'LocationFeatureSpecification', name: 'Wi-Fi', value: true }] })}</script>`;

export function renderPage(lang, file, t, config) {
  t.lang = lang; const up = lang === 'th' ? '../' : '', p = pages[file](t, config), at = (l) => `${config.url}/${l === 'th' ? 'th/' : ''}${file === 'index.html' ? '' : file}`;
  let html = `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="format-detection" content="telephone=no,email=no,address=no"><title>${p.title}</title>
<meta name="description" content="${p.desc}">${p.noindex ? '<meta name="robots" content="noindex">' : ''}<meta name="theme-color" content="#ffffff">
<meta property="og:title" content="${p.title}"><meta property="og:description" content="${p.desc}"><meta property="og:type" content="website">${config.url ? `<meta property="og:url" content="${at(lang)}"><meta property="og:image" content="${config.url}/images/share.jpg"><meta name="twitter:card" content="summary_large_image"><link rel="canonical" href="${at(lang)}"><link rel="alternate" hreflang="en" href="${at('en')}"><link rel="alternate" hreflang="th" href="${at('th')}">` : ''}
<link rel="icon" href="images/icon.svg" type="image/svg+xml"><link rel="preload" href="fonts/chonburi-${lang === 'th' ? 'thai' : 'latin'}-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css"><script>document.documentElement.classList.add('js')</script></head>
<body>${nav(t, file)}
<main id="main">${p.body}</main>
${foot(t, config)}${file === 'index.html' ? jsonld(config) : ''}
<script>window.PH=${json({ config: publicConfig(config), ui: ui(t.raw || t), lang, hosted: false })}</script>${/data-spot/.test(p.body) ? '<script src="js/map.js"></script>' : ''}<script src="js/site.js"></script></body></html>`;
  if (up) html = html.replace(/(["\s,])((?:images|css|js|fonts)\/)/g, `$1${up}$2`);
  return html;
}
