// Turns the places and hospitals in places.mjs into cards with a photo and a route.
import { existsSync, readFileSync } from 'node:fs';
import { places, hospitals, legsJson, mapsLink, ST, LINES, RIVER, HOME } from './places.mjs';
import outline from './outline.mjs';

export const photos = existsSync('src/photos.json') ? JSON.parse(readFileSync('src/photos.json')) : {};
/* Everything the maps need, written once to js/map.js */
export const mapData = () => `window.PHmap=${JSON.stringify({ st: Object.fromEntries(Object.entries(ST).map(([k, v]) => [k, v.slice(0, 4)])), lines: LINES, river: RIVER, home: HOME, outline })};\n`;

const has = (id) => existsSync(`images/places/${id}-640.webp`);
const DAY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const picture = (p, t, i) => has(p.id)
  ? `<img loading="lazy" src="images/places/${p.id}-640.webp" srcset="images/places/${p.id}-640.webp 640w, images/places/${p.id}-1120.webp 1120w" sizes="(max-width: 40rem) 92vw, (max-width: 70rem) 46vw, 24rem" width="640" height="480" alt="${photos[p.id]?.alt ? t(...photos[p.id].alt) : t(...p.name)}">`
  : `<span class="nopic ${DAY[i % 7]}" aria-hidden="true" lang="th">${p.name[1]}</span>`;
const first = (p, t) => p.way[0].via ? [{ c: 'walk', h: ['Walk to BTS Punnawithi (E11)', 'เดินไป BTS ปุณณวิถี (E11)'], p: ['About 10 minutes from our door.', 'ราว 10 นาทีจากที่พัก'] }]
  : p.way[0].c === 'air' ? [{ c: 'cab', h: ['Go to the airport', 'ไปสนามบิน'], p: ['Suvarnabhumi is about 15 km from us.', 'สุวรรณภูมิห่างจากเราราว 15 กม.'] }] : [];
/* The short version of a route, one coloured sign for each leg */
const hop = (s, t) => { const n = /\d+( to \d+)?/.exec(s.h[0])?.[0], min = n && /minute/.test(s.h[0]) ? ` ${n.replace(' to ', '–')} ${t('min', 'นาที')}` : ''; return s.via ? `${{ bts: 'BTS', silom: 'BTS', gold: 'BTS', mrt: 'MRT', yellow: 'MRT' }[s.c]} ${t(ST[s.via.at(-1)][2], ST[s.via.at(-1)][3])}` : s.c === 'walk' ? t('Walk', 'เดิน') + min : s.c === 'cab' ? (/shuttle/i.test(s.h[0]) ? t('Shuttle', 'รถรับส่ง') : /^Car/.test(s.h[0]) ? t('Car', 'รถ') : t('Taxi', 'แท็กซี่') + min) : { boat: t('Boat', 'เรือ'), rail: t('Train', 'รถไฟ'), bus: t('Bus', 'รถบัส'), air: t('Fly', 'เครื่องบิน') }[s.c]; };
export const howLong = (p, t) => typeof p.time === 'number' ? t(`About ${p.time} minutes`, `ราว ${p.time} นาที`) : t(...p.time);

const steps = (p, t) => `<ol>${[...first(p, t), ...p.way].map((s) => `<li class="${s.c}"><h4>${t(...s.h)}</h4>${t(...s.p) ? `<p>${t(...s.p)}</p>` : ''}</li>`).join('')}</ol>`;
export function card(p, t, i, level = 'h3') {
  const hosp = p.area === 'hospital', c = photos[p.id];
  return `<article class="spot" id="${p.id}" data-spot data-area="${p.area}" data-kind="${hosp ? '' : p.kind}" data-at="${p.lat},${p.lng}" data-legs='${legsJson(p)}' data-thai="${p.name[1]}" data-name="${p.name[0]}">
<div class="shot">${picture(p, t, i)}</div><div class="spot-in"><${level}>${t(...p.name)}</${level}><p class="far-is">${howLong(p, t)}</p>
${hosp ? `<p>${t(...p.kind)}<br><span class="where">${p.address}</span></p>` : `<p>${t(...p.say)}</p>${p.tip ? `<p class="tip">${t(...p.tip)}</p>` : ''}`}
<p class="hops" aria-hidden="true">${p.way.map((s) => `<span class="${s.c}">${hop(s, t)}</span>`).join('')}</p>
<details class="way-there"><summary class="btn">${t('Show the way', 'ดูเส้นทาง')}<span class="vh">: ${t(...p.name)}</span></summary><div class="route">${steps(p, t)}
<p class="actions"><a class="btn" target="_blank" rel="noopener" href="${mapsLink(p)}">${t('Open in Google Maps', 'เปิดใน Google Maps')}</a><button class="btn line" type="button" data-tell>${t('Show the driver', 'แสดงให้คนขับดู')}</button>${hosp ? `<button class="btn line" type="button" data-stay="${p.name[0]}">${t('Book a room for this visit', 'จองห้องสำหรับการรักษานี้')}</button><button class="btn line" type="button" data-discount="${p.name[0]}">${t('Ask about a discount', 'สอบถามส่วนลด')}</button>` : ''}</p>
${hosp && (p.phone || p.site) ? `<p>${p.phone ? `<a href="tel:${p.phone.replace(/\s/g, '')}">${p.phone}</a>` : ''}${p.phone && p.site ? '<br>' : ''}${p.site ? `<a target="_blank" rel="noopener" href="${p.site}">${t('The hospital’s own directions', 'เส้นทางจากเว็บไซต์โรงพยาบาล')}</a>` : ''}</p>` : ''}</div></details>
${c ? `<p class="by">${t('Photo:', 'ภาพ:')} <a target="_blank" rel="noopener" href="${c.page}">${c.by}</a>, ${c.licenceUrl ? `<a target="_blank" rel="noopener license" href="${c.licenceUrl}">${c.licence}</a>` : c.licence}</p>` : ''}</div></article>`;
}
export const atlas = (t, both) => `<figure class="atlas" data-atlas>${both ? `<div class="chips" role="group" aria-label="${t('Map', 'แผนที่')}"><button type="button" data-show="bangkok" aria-pressed="true">${t('Bangkok', 'กรุงเทพฯ')}</button><button type="button" data-show="thailand" aria-pressed="false">${t('Thailand', 'ประเทศไทย')}</button></div>` : ''}<svg data-map viewBox="0 0 560 520" role="img" aria-label="${t('Map of the places on this page. Each one is also in the list below.', 'แผนที่สถานที่ในหน้านี้ มีรายการทั้งหมดด้านล่าง')}"></svg><figcaption>${t('Tap a flower to see the way there. Positions are approximate.', 'แตะดอกไม้เพื่อดูเส้นทาง ตำแหน่งโดยประมาณ')}</figcaption></figure>`;
export { places, hospitals };
