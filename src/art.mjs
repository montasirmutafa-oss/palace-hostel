import { host } from './host.mjs';
// The mural on the home page, drawn in code. Each scene is 900 wide and 600 high; the road starts at y = 520.
export const C = { ink: '#1d1238', gold: '#f8c22e', gold2: '#cf8412', red: '#c8281c', red2: '#8e1710', white: '#ffffff', teal: '#0e7d78', leaf: '#1f8a4f', leaf2: '#0e5a38', teak: '#93491f', teak2: '#5f2c14', pink: '#f08bab', sky: '#9fd8f0', tile: '#474b60', tile2: '#2f3245', conc: '#e4e1ea', conc2: '#b9b4c6', blue: '#1f63c4', blue2: '#123f87', skin: '#c98a5a', skin2: '#a9683d', orange: '#f07f1c', purple: '#6b35a0' };
const r1 = (n) => Math.round(n * 10) / 10;
const el = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const rect = (x, y, w, h, fill, rx = 0, more = '') => `<rect x="${r1(x)}" y="${r1(y)}" width="${r1(w)}" height="${r1(h)}" fill="${fill}"${rx ? ` rx="${rx}"` : ''} ${more}/>`;
const circ = (x, y, r, fill, more = '') => `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const g = (x, y, inner, s = 1, more = '') => `<g transform="translate(${r1(x)} ${r1(y)})${s !== 1 ? ` scale(${s})` : ''}" ${more}>${inner}</g>`;
const flip = (inner) => `<g transform="scale(-1 1)">${inner}</g>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');

/* Kranok: the flame curl used all over Thai ornament */
const kranok = (fill = C.gold) => el('M0 0C-14-6-20-22-10-34C-4-42 6-44 8-60C16-48 18-36 12-26C20-28 24-24 24-16C18-20 12-16 10-8C8-2 4 0 0 0Z', fill);

/* A temple gable seen from the front: gold edge, green field, red heart, chofa on top */
function gable(w, h, tiers = 2) {
  let out = '';
  for (let i = 0; i < tiers; i++) {
    const s = 1 - i * 0.2, W = w * s / 2, y = -i * h * 0.3, H = h * (1 - i * 0.1);
    const shape = (k, dy = 0) => `M${r1(-W * k)} ${r1(y + dy)}Q${r1(-W * 0.34 * k)} ${r1(y - H * 0.4 * k + dy)} 0 ${r1(y - H * k + dy)}Q${r1(W * 0.34 * k)} ${r1(y - H * 0.4 * k + dy)} ${r1(W * k)} ${r1(y + dy)}Z`;
    out += el(shape(1.12, 5), C.gold2) + el(shape(1.07), C.gold) + el(shape(0.94), C.leaf) + el(shape(0.76), C.red);
    for (const m of [-1, 1]) out += `<g transform="translate(${r1(W * 1.06 * m)} ${r1(y + 4)}) scale(${m * 0.42} .42)">${kranok()}</g>`;
    if (i === tiers - 1) out += g(0, y - H * 0.34, range(3, (k) => `<g transform="scale(${1 - k * 0.3})">${el('M0-26L11-6L26 0L11 6L0 26L-11 6L-26 0L-11-6Z', [C.gold, C.red2, C.gold][k])}</g>`), h / 190)
      + el(`M-4 ${r1(y - H * 1.05)}C-5 ${r1(y - H * 1.05 - 20)} 14 ${r1(y - H * 1.05 - 24)} 6 ${r1(y - H * 1.05 - 46)}C22 ${r1(y - H * 1.05 - 26)} 14 ${r1(y - H * 1.05 - 10)} 5 ${r1(y - H * 1.05)}Z`, C.gold);
  }
  return out;
}

/* Bell-shaped golden chedi */
const chedi = (h) => { const k = h / 300; return `<g transform="scale(${r1(k * 100) / 100})">` + el('M-92 0L-84-26H84L92 0Z', C.gold2) + el('M-78-26L-70-50H70L78-26Z', C.gold) + el('M-64-50L-58-70H58L64-50Z', C.gold2)
  + el('M-56-70C-54-108-34-118-28-158H28C34-118 54-108 56-70Z', C.gold) + el('M8-70C22-100 20-124 20-158H28C34-118 54-108 56-70Z', C.gold2) + el('M-26-158V-174H26V-158Z', C.gold2)
  + range(7, (i) => el(`M${-20 + i * 2.3}-${174 + i * 9}H${20 - i * 2.3}L${18 - i * 2.3}-${183 + i * 9}H${-18 + i * 2.3}Z`, i % 2 ? C.gold2 : C.gold)) + el('M-5-237L0-300L5-237Z', C.gold) + '</g>'; };

/* Coconut palm */
const palm = (h, lean = 20, A = C.leaf, B = C.leaf2) => line(`M0 0Q${lean * 0.2} ${-h * 0.6} ${lean} ${-h}`, C.teak2, 11) + g(lean, -h, range(9, (i) => { const a = -200 + i * 27.5, L = 82 + (i % 2) * 12; return `<g transform="rotate(${a})"><path d="M0 0Q${L * 0.5} -26 ${L} 8Q${L * 0.5} -6 0 0Z" fill="${i % 2 ? A : B}"/></g>`; }) + circ(-7, 7, 7, C.gold2) + circ(6, 9, 7, C.teak));
/* Banana plant */
const banana = (s = 1) => `<g transform="scale(${s})">` + range(5, (i) => { const a = -62 + i * 31; return `<g transform="rotate(${a})"><path d="M0 0C-26-50-24-120 0-160C24-120 26-50 0 0Z" fill="${i % 2 ? C.leaf : C.leaf2}"/><path d="M0-4V-146" stroke="${i % 2 ? C.leaf2 : C.leaf}" stroke-width="3"/></g>`; }) + '</g>';
/* Frangipani tree */
const frangipani = () => line('M0 0C-4-40 4-60-6-100M-2-60C16-80 30-90 46-122M-4-80C-24-100-36-104-52-132', C.teak, 12) + [[-52, -140, 34], [-6, -150, 44], [48, -134, 38], [-28, -168, 30], [26, -170, 32]].map(([x, y, r]) => circ(x, y, r, C.leaf)).join('') + [[-60, -146], [-30, -176], [2, -150], [40, -146], [60, -126], [22, -184], [-20, -132]].map(([x, y]) => g(x, y, blossom(C.white, C.gold), 0.5)).join('');
const blossom = (p, c, n = 5) => range(n, (i) => `<ellipse cx="0" cy="-12" rx="8" ry="13" fill="${p}" transform="rotate(${i * 360 / n})"/>`) + circ(0, 0, 6, c);
const lotus = (s = 1, a = C.pink, b = '#ffd2e0') => `<g transform="scale(${s})">` + [[-58, a], [58, a], [-34, b], [34, b], [0, a]].map(([d, f]) => `<path d="M0 0C-16-18-13-42 0-58C13-42 16-18 0 0Z" fill="${f}" transform="rotate(${d})"/>`).join('') + '</g>';

/* People. o: shirt, skin, hair, hat ('ngob' | 'long' | ''), legs, sit */
function person(o = {}) {
  const { shirt = C.red, skin = C.skin, hair = C.ink, hat = '', legs = C.ink, sit = 0, arm = '' } = o;
  return (sit ? el('M-15 0C-16-14 16-14 26-6L28 0Z', legs) : rect(-11, -44, 10, 44, legs, 3) + rect(2, -44, 10, 44, legs, 3))
    + g(0, sit ? -6 : -40, el('M-16 0C-17-30-15-46 0-47C15-46 17-30 16 0Z', shirt) + arm + rect(-5, -54, 10, 12, skin, 3) + circ(0, -64, 14, skin)
    + (hat === 'ngob' ? el('M-32-66C-14-72-10-88 0-90C10-88 14-72 32-66Z', C.gold) + el('M-32-66C-12-62 12-62 32-66C12-70-12-70-32-66Z', C.gold2) : hat === 'long' ? el('M-15-62C-18-84 18-86 15-62L17-38C10-42 12-62 8-70C-2-66-12-68-14-64L-17-38Z', hair) : el('M-15-63C-17-86 18-86 15-63C10-73-6-72-15-63Z', hair)));
}

/* Rippled water */
const water = (w, y, h, a, b) => rect(-w / 2, y, w, h, a) + range(Math.ceil(h / 17), (r) => range(Math.floor(w / 96), (i) => line(`M${-w / 2 + 14 + i * 96 + (r % 2) * 46} ${y + 11 + r * 17}q11-8 22 0t22 0`, b, 3)));

/* The tuk-tuk, side on, driving right. Wheels are separate so they can turn. */
export const tuktuk = () => {
  const wheel = (x) => `<g transform="translate(${x} -21)"><g class="wheel">${circ(0, 0, 21, C.ink)}${circ(0, 0, 11, C.conc)}${range(5, (i) => `<rect x="-1.5" y="-11" width="3" height="11" fill="${C.ink}" transform="rotate(${i * 72})"/>`)}${circ(0, 0, 3.5, C.gold)}</g></g>`;
  return `<svg class="tuk" viewBox="-140 -186 290 190" aria-hidden="true">
  ${rect(-108, -84, 26, 38, C.red, 4)}${rect(-106, -72, 22, 4, C.red2)}${rect(-100, -92, 10, 8, C.ink, 2)}
  ${g(-42, -48, person({ shirt: C.white, hat: 'long', sit: 1, legs: C.teal }), 0.98)}
  ${g(40, -46, person({ shirt: C.leaf, sit: 1, arm: line('M6-26L34-20', C.skin, 8) }), 0.96)}
  ${el('M-122-34C-124-62-112-72-92-72L-76-72L-70-46H18L26-60H62C82-60 96-46 106-26L104-18H-118Z', C.blue)}
  ${el('M-122-34L-118-18H104L106-26C60-30-60-30-122-34Z', C.blue2)}
  ${g(-88, -34, kranok(), 0.44)}${g(-62, -32, flip(kranok()), 0.4)}${g(-34, -32, kranok(), 0.4)}${g(-8, -32, flip(kranok()), 0.4)}
  ${line('M-98-72L-90-150M14-46L8-150M58-60C66-90 60-120 48-148', C.gold, 6)}
  ${line('M80-44L70-84L56-88', C.ink, 5)}
  ${el('M-112-146C-108-166-90-170-20-170C40-170 62-162 72-142L68-138H-110Z', C.gold)}${el('M-112-146L-110-138H68L72-142C30-150-80-150-112-146Z', C.gold2)}
  ${range(13, (i) => `<path d="M${-108 + i * 13.6}-138h13.6l-6.8 12Z" fill="${i % 2 ? C.red : C.white}"/>`)}
  ${rect(-40, -184, 46, 15, C.white, 3)}<text x="-17" y="-172.500" font-size="12" font-weight="700" text-anchor="middle" fill="${C.red}" font-family="Anuphan,sans-serif">TAXI</text>
  ${circ(102, -40, 8, C.white)}${circ(102, -40, 4, C.gold)}
  ${line('M54-134C52-120 60-112 56-98', C.white, 5, 'stroke-dasharray="0 6"')}${circ(56, -94, 5, C.red)}
  ${wheel(-86)}${wheel(84)}</svg>`;
};

/* Airport giant (yaksha) */
const giant = (skin, coat, coat2) => rect(-52, -26, 104, 26, C.conc) + rect(-44, -36, 88, 12, C.gold2)
  + el('M-34-36L-28-96H-6L-8-36ZM34-36L28-96H6L8-36Z', coat) + rect(-38, -48, 32, 12, C.gold) + rect(6, -48, 32, 12, C.gold) + rect(-31, -76, 24, 7, C.gold) + rect(7, -76, 24, 7, C.gold)
  + el('M-46-92C-40-130-34-140 0-140C34-140 40-130 46-92L22-84L0-66L-22-84Z', C.red) + el('M-14-132H14L10-84L0-66L-10-84Z', C.gold) + line('M-44-96L-22-88L0-70L22-88L44-96', C.gold, 5)
  + el('M-40-136C-44-176-46-206-30-212H30C46-206 44-176 40-136Z', coat) + range(4, (r) => range(5 - (r % 2), (i) => circ(-24 + (r % 2) * 6 + i * 12, -150 - r * 14, 3.4, C.gold))) + el('M-34-138H34V-150H-34Z', C.gold)
  + el('M-30-212C-58-214-62-196-60-176L-34-140L-14-150L-40-178L-34-200Z', coat2) + el('M30-212C58-214 62-196 60-176L34-140L14-150L40-178L34-200Z', coat2) + el('M-64-200C-68-216-54-226-36-214ZM64-200C68-216 54-226 36-214Z', C.gold)
  + el('M-20-212C-14-200 14-200 20-212L16-224H-16Z', C.gold)
  + el('M-26-226C-32-262-24-272 0-272C24-272 32-262 26-226C18-212-18-212-26-226Z', skin) + circ(-11, -248, 8, C.white) + circ(11, -248, 8, C.white) + circ(-10, -247, 3.6, C.ink) + circ(12, -247, 3.6, C.ink)
  + line('M-22-259Q-11-268-3-256M22-259Q11-268 3-256', C.ink, 3.5) + el('M-5-241C-8-234 8-234 5-241Z', C.ink, 'opacity=".45"') + el('M-15-230C-6-224 6-224 15-230C10-218-10-218-15-230Z', C.red2) + el('M-13-229L-10-238L-7-227ZM13-229L10-238L7-227Z', C.white)
  + el('M-33-262C-44-272-40-250-28-236L-26-256ZM33-262C44-272 40-250 28-236L26-256Z', C.gold)
  + el('M-30-264H30L25-278H-25Z', C.gold) + el('M-24-278H24L19-292H-19Z', C.red) + el('M-19-292H19L14-306H-14Z', C.gold) + el('M-13-306H13L8-320H-8Z', coat) + el('M-8-320H8L0-364Z', C.gold)
  + el('M-7-150H7L10-36H-10Z', C.teak) + range(4, (i) => rect(-9, -58 - i * 24, 18, 5, C.gold)) + el('M-20-150C-20-166 20-166 20-150C20-138-20-138-20-150Z', skin) + el('M-9-160L0-184L9-160Z', C.gold);

const plane = () => el('M-120 4C-120-14-100-18-60-18H70C100-18 122-4 124 4C122 12 100 16 70 16H-90C-108 16-120 14-120 4Z', C.white) + el('M-120 2L-140-46H-112L-78-16Z', C.purple) + el('M-120 4C-100 20 80 18 124 4C122 12 100 16 70 16H-90C-108 16-120 14-120 4Z', C.gold) + el('M-6 4L-52 52H-24L40 6Z', C.conc2) + el('M10-16L-14-50H8L44-16Z', C.conc) + range(8, (i) => circ(-60 + i * 17, -5, 4, C.blue)) + el('M96-10H112C106-14 102-15 96-15Z', C.blue2);

const spiritHouse = () => rect(-5, -70, 10, 70, C.white) + rect(-20, -6, 40, 6, C.conc2) + rect(-34, -78, 68, 9, C.red) + rect(-22, -112, 44, 34, C.white) + rect(-9, -106, 18, 28, C.red) + g(0, -110, gable(66, 44, 2)) + line('M-34-74C-20-58-10-58 0-70C10-58 20-58 34-74', C.white, 5, 'stroke-dasharray="0 7"') + g(-26, -78, lotus(0.26)) + g(26, -78, lotus(0.26));

/* Palace Hostel itself, from the photographs: charcoal tile, white balconies, blue awning */
function hostel(night = false) {
  const W = 340, fl = 5, fh = 62, base = -126, wall = night ? '#c9c2dd' : C.white, glass = night ? C.gold : '#7fb6cf';
  let s = rect(-W / 2, base - fl * fh - 14, W, fl * fh + 14, C.tile) + rect(-W / 2 - 6, base - fl * fh - 22, W + 12, 10, C.conc2);
  for (let c = 0; c < 4; c++) for (let f = 0; f < fl; f++) {
    const x = -W / 2 + 16 + c * 82, y = base - (f + 1) * fh + 4, lit = !night || (c * 3 + f * 5) % 7 < 5;
    s += rect(x, y, 58, fh - 8, wall) + rect(x + 6, y + 7, 20, 41, lit ? glass : C.tile2) + rect(x + 30, y + 7, 15, 26, lit ? glass : C.tile2) + rect(x + 34, y + 36, 19, 13, C.conc2, 2) + circ(x + 43, y + 42, 4.5, C.tile)
      + rect(x - 2, y + 31, 62, 3, C.ink) + range(9, (i) => rect(x + i * 7, y + 31, 2, 22, C.ink));
  }
  s += range(12, (i) => rect(-W / 2, base - 8 - i * 27, W, 1.6, C.tile2, 0, 'opacity=".7"'));
  s += rect(-W / 2, base, W, 126, C.tile2) + rect(-W / 2 - 26, base - 8, W + 52, 10, C.conc);
  s += el(`M${-W / 2 - 20} ${base + 2}H${W / 2 + 20}L${W / 2 + 34} ${base + 36}H${-W / 2 - 34}Z`, C.blue) + range(24, (i) => el(`M${-W / 2 - 34 + i * 17} ${base + 36}h17a8.500 9 0 0 1-17 0Z`, i % 2 ? C.white : C.blue));
  s += rect(-150, base + 52, 74, 74, night ? C.gold : '#d9a35f') + rect(-146, base + 56, 66, 70, night ? '#ffdf87' : C.teak) + rect(-114, base + 56, 2, 70, C.teak2);
  s += rect(56, base + 48, 104, 44, '#24504e') + `<text x="108" y="${base + 77}" text-anchor="middle" font-family="Damion,cursive" font-size="24" fill="#fff">Palace Hostel</text>`;
  s += line(`M${-W / 2 - 24} ${base + 6}Q-100 ${base + 34} 0 ${base + 8}T${W / 2 + 24} ${base + 6}`, C.white, 1.5) + range(17, (i) => { const x = -W / 2 - 14 + i * 22.5; return el(`M${x} ${base + 15 + Math.sin(i * 0.8) * 6}h11l-5.500 13Z`, [C.red, C.gold, C.white, C.pink][i % 4]); });
  return s;
}
const table = () => rect(-52, -40, 104, 6, C.teak) + line('M-42-34L-30 0M42-34L30 0', C.ink, 4);
const bowl = (x, f = C.white) => g(x, -40, el('M-13-13H13C12-3 7 0 0 0C-7 0-12-3-13-13Z', f) + el('M-11-13C-8-20 8-20 11-13Z', C.gold) + line('M-4-23q-4-6 0-11t0-11M5-23q-4-6 0-11', C.white, 2, 'opacity=".9"'));

const boat = (hull, inner) => inner + el('M-140-30C-120-16-100-8-60-8H64C100-8 124-20 148-42C142-8 120 12 80 12H-80C-116 12-132-8-140-30Z', hull) + el('M-136-24C-116-12-100-6-60-6H64C100-6 122-16 145-36', 'none', `stroke="${C.gold}" stroke-width="4"`);
const fruit = (list) => list.map(([x, y, r, f]) => circ(x, y, r, f)).join('');

/* Wat Arun: one great prang and its small ones, patterned with flowers of broken porcelain */
const prang = (h, k = 1) => { const tier = (y, w, hh, f) => el(`M${-w} ${y}L${-w * 0.88} ${y - hh}H${w * 0.88}L${w} ${y}Z`, f); let s = '', y = 0, w = 118 * k; const n = 7;
  for (let i = 0; i < n; i++) { const hh = h * 0.075; s += tier(y, w, hh, i % 2 ? C.conc2 : C.white) + range(Math.max(3, Math.floor(w / (12 * k))), (j) => circ(-w * 0.8 + j * (w * 1.6 / (Math.max(3, Math.floor(w / (12 * k))) - 1)), y - hh / 2, 3.4 * k, [C.red, C.teal, C.gold, C.leaf][(i + j) % 4])); y -= hh; w *= 0.8; }
  s += el(`M${-w} ${y}C${-w * 1.16} ${y - h * 0.2} ${-w * 0.5} ${y - h * 0.34} 0 ${y - h * 0.36}C${w * 0.5} ${y - h * 0.34} ${w * 1.16} ${y - h * 0.2} ${w} ${y}Z`, C.white) + el(`M${w * 0.2} ${y}C${w * 0.6} ${y - h * 0.18} ${w * 0.3} ${y - h * 0.32} 0 ${y - h * 0.36}C${w * 0.5} ${y - h * 0.34} ${w * 1.16} ${y - h * 0.2} ${w} ${y}Z`, C.conc2);
  s += range(6, (i) => rect(-w * (0.96 - i * 0.1), y - h * 0.05 * (i + 1), w * 2 * (0.96 - i * 0.1), 3 * k, i % 2 ? C.red : C.teal)) + el(`M${-4 * k} ${y - h * 0.355}L0 ${y - h * 0.47}L${4 * k} ${y - h * 0.355}Z`, C.gold); return s; };

const krathong = (s = 1) => `<g transform="scale(${s})">` + `<ellipse cx="0" cy="26" rx="58" ry="8" fill="${C.gold}" opacity=".35"/>` + el('M-46 0C-40 24 40 24 46 0Z', C.leaf2) + range(9, (i) => `<path d="M0 4L-8-20L0-30L8-20Z" transform="translate(${-40 + i * 10} ${6 - Math.sin(i / 8 * 3.14) * -3})" fill="${i % 2 ? C.leaf : '#3fae6d'}"/>`) + g(-18, -12, blossom(C.gold, C.orange, 7), 0.8) + g(18, -12, blossom(C.pink, C.gold, 7), 0.8) + rect(-3, -48, 6, 32, C.white) + line('M-10-14L-16-50M10-14L16-50', C.teak, 2) + el('M0-48C-7-58-1-64 0-74C2-64 8-58 0-48Z', C.gold) + circ(0, -60, 17, C.gold, 'opacity=".28"') + '</g>';
const lantern = (f = C.gold) => el('M-16-22H16L20 14C12 22-12 22-20 14Z', f) + el('M-16-22H16V-27H-16Z', C.red) + line('M0-42V-27', C.white, 2) + line('M-8 18V36M0 20V42M8 18V36', C.red, 2.500);

const sala = () => rect(-190, -14, 380, 14, C.conc) + rect(-178, -24, 356, 11, C.teak2) + [-160, -64, 64, 160].map((x) => rect(x - 7, -172, 14, 150, C.teak) + rect(x - 11, -178, 22, 9, C.gold) + rect(x - 10, -34, 20, 10, C.gold)).join('')
  + rect(-184, -188, 368, 12, C.gold) + range(23, (i) => el(`M${-184 + i * 16}-176h16l-8 13Z`, i % 2 ? C.red : C.gold)) + g(0, -186, gable(392, 176, 3));

const svg = (name, inner) => `<svg class="scene" data-scene="${name}" viewBox="0 0 900 600" aria-hidden="true"><g transform="translate(450 520)">${inner}</g></svg>`;

export const scenes = {
  welcome: (words) => svg('welcome', `<circle class="disc" cx="0" cy="-196" r="268"/>` + g(-300, 0, palm(214, -24)) + g(-196, 0, chedi(318)) + g(306, 0, palm(190, 24))
    + g(170, 0, rect(-150, -150, 300, 150, C.white) + rect(-162, -14, 324, 14, C.conc2) + [-132, -88, 88, 132].map((x) => rect(x - 8, -150, 16, 138, C.gold) + rect(x - 11, -152, 22, 8, C.red)).join('') + el('M-34-14V-96C-34-112-14-118 0-140C14-118 34-112 34-96V-14Z', C.gold) + el('M-24-14V-92C-24-104-10-108 0-124C10-108 24-104 24-92V-14Z', C.red) + [-60, 60].map((x) => rect(x - 11, -98, 22, 48, C.red) + rect(x - 8, -95, 16, 42, C.gold)).join('') + g(0, -150, gable(344, 150, 3)), 0.78)
    + g(-268, 0, banana(0.56)) + g(268, 0, banana(0.5)) + g(-128, 0, lotus(0.55)) + g(112, 0, lotus(0.5)) + g(0, 0, host(words))),
  airport: svg('airport', el('M-430 0V-96Q-215-210 0-150T430-110V0Z', C.conc) + range(13, (i) => line(`M${-420 + i * 70} 0V${-100 - Math.sin(i / 3.4) * 40}`, C.conc2, 5)) + line('M-430-96Q-215-210 0-150T430-110', C.white, 12) + rect(-430, -46, 860, 46, '#7fb6cf', 0, 'opacity=".55"')
    + g(322, 0, rect(-13, -300, 26, 300, C.conc) + el('M-36-300L-28-344H28L36-300Z', C.blue2) + rect(-32, -352, 64, 9, C.white) + line('M0-352V-388', C.white, 4)) + g(-132, 0, giant('#2f9e62', C.blue, C.blue2), 1.12) + g(132, 0, giant(C.white, C.leaf, C.leaf2), 1.12)),
  breakfast: svg('breakfast', g(40, 0, hostel()) + g(-352, 0, frangipani(), 1.05) + g(-222, 0, spiritHouse(), 1.5) + g(322, 0, banana(0.8)) + g(-68, 0, person({ shirt: C.orange, sit: 1, hat: 'long' }), 1) + g(64, 0, flip(person({ shirt: C.teal, sit: 1, skin: C.skin2 })), 1) + g(0, 0, table() + bowl(-28) + bowl(24, C.sky) + rect(-6, -52, 9, 12, C.red, 2))),
  doctor: svg('doctor', rect(-230, -330, 330, 330, C.conc) + rect(-242, -340, 354, 13, C.teal) + rect(100, -210, 190, 210, C.conc2) + rect(96, -218, 206, 11, C.teal) + range(5, (f) => range(6, (c) => rect(-212 + c * 52, -306 + f * 48, 34, 28, '#7fb6cf', 3))) + range(3, (f) => range(4, (c) => rect(116 + c * 43, -190 + f * 46, 28, 28, '#7fb6cf', 3))) + circ(-66, -382, 40, C.teal) + rect(-74, -406, 16, 48, C.white, 2) + rect(-90, -390, 48, 16, C.white, 2)
    + rect(-112, -66, 94, 66, C.teal) + rect(-104, -58, 37, 58, C.sky) + rect(-63, -58, 37, 58, C.sky) + el('M-140-66H10L22-84H-152Z', C.gold) + g(322, 0, frangipani(), 1.1) + g(-316, 0, palm(230, 14))
    + g(140, 0, person({ shirt: C.white, legs: C.teal, arm: line('M10-32L24-14', C.white, 9) }), 1.25) + g(196, 0, person({ shirt: C.purple, hat: 'long', skin: C.skin2, legs: C.purple }), 1.2) + g(240, 0, person({ shirt: C.gold, hair: '#e9e5f0' }), 1.14)
    + g(-196, 0, `<ellipse cx="0" cy="-5" rx="62" ry="12" fill="${C.teal}"/>` + g(-26, -8, lotus(0.6)) + g(20, -6, lotus(0.75)))),
  market: svg('market', g(-280, -70, palm(270, 30, '#5cc37c', '#3fa862')) + g(300, -70, palm(230, -34, '#5cc37c', '#3fa862')) + g(150, -66, [-104, -40, 40, 104].map((x) => rect(x - 5, -60, 10, 96, C.teak2)).join('') + rect(-126, -72, 252, 14, C.teak) + rect(-102, -170, 204, 100, C.teak) + range(12, (i) => rect(-100 + i * 17, -170, 2.500, 100, C.teak2)) + rect(-26, -148, 52, 76, C.ink) + rect(-84, -144, 38, 36, C.gold) + rect(46, -144, 38, 36, C.gold) + g(0, -168, gable(268, 150, 1)) + range(9, (i) => el(`M${-100 + i * 25}-72v14l8 6Z`, C.gold)))
    + water(1100, -74, 90, '#0f6f8c', '#4fb3cf')
    + g(-190, -14, boat(C.teak, g(-24, -12, person({ shirt: C.blue, hat: 'ngob', sit: 1, legs: C.red, arm: line('M8-26L36-10', C.skin, 8) }), 1.16) + fruit([[34, -20, 12, C.gold], [54, -20, 12, C.orange], [74, -20, 12, C.gold], [44, -37, 12, C.orange], [64, -37, 12, C.red], [54, -53, 11, C.gold]]) + g(-86, -20, lotus(0.55)) + g(-68, -20, lotus(0.45))))
    + g(150, 0, boat(C.teal, g(20, -12, person({ shirt: C.pink, hat: 'ngob', sit: 1, legs: C.purple }), 1.16) + fruit([[-88, -18, 15, C.leaf], [-60, -18, 15, C.leaf], [-32, -18, 15, C.leaf], [-74, -40, 15, '#7cc24a'], [-46, -40, 15, C.leaf]]) + g(80, -30, bowl(0)) + line('M56-14V-128', C.teak2, 4) + el('M-2-124C10-164 102-164 114-124Z', C.red) + el('M38-126C42-152 70-152 74-126Z', C.gold)), 0.98)),
  team: svg('team', g(-10, 0, sala(), 1.06) + g(-330, 0, palm(230, -18)) + g(334, 0, frangipani(), 1.05)
    + g(0, -26, rect(-52, -128, 104, 66, C.white) + rect(-56, -132, 112, 6, C.teak2) + line('M-36-76V-96M-14-76V-108M8-76V-90M30-76V-116', C.red, 9) + line('M-32-62L-40 0M32-62L40 0', C.teak2, 4)) + g(76, -26, person({ shirt: C.red, arm: line('M-8-32L-30-48', C.skin, 8) }), 1.1)
    + [[-142, C.blue, ''], [-104, C.gold, 'long'], [-66, C.leaf, ''], [118, C.pink, 'long'], [152, C.teal, '']].map(([x, f, hat], i) => g(x, -26, person({ shirt: f, hat, sit: 1, skin: i % 2 ? C.skin : C.skin2 }), 0.95)).join('')
    + g(-236, 0, rect(-66, -86, 132, 68, C.white, 12) + rect(-66, -50, 132, 14, C.red) + range(3, (i) => rect(-54 + i * 38, -76, 32, 22, '#7fb6cf', 3)) + circ(-36, -16, 16, C.ink) + circ(36, -16, 16, C.ink) + circ(-36, -16, 7, C.conc) + circ(36, -16, 7, C.conc))),
  river: svg('river', g(20, -66, g(-176, 0, prang(225, 0.5)) + g(176, 0, prang(225, 0.5)) + g(0, 0, prang(432, 1))) + range(5, (i) => g(-380 + i * 30, -66, circ(0, -22, 26, i % 2 ? C.leaf : C.leaf2))) + range(5, (i) => g(270 + i * 30, -66, circ(0, -22, 26, i % 2 ? C.leaf : C.leaf2)))
    + water(1100, -74, 90, '#17579f', '#74b4e6')
    + g(20, -4, el('M-236-34C-190-16-140-10-90-10H90C150-10 190-30 226-96C216-26 176 14 96 14H-110C-170 14-214-6-236-34Z', C.teak) + el('M-232-30C-190-12-140-6-90-6H90C150-6 190-24 222-84', 'none', `stroke="${C.gold}" stroke-width="5"`) + line('M-150-14V-74M-60-14V-76M30-14V-74M104-18V-72', C.gold, 5) + el('M-170-72C-120-92 80-92 126-70L122-62H-168Z', C.leaf) + range(18, (i) => el(`M${-166 + i * 16}-63h16l-8 11Z`, i % 2 ? C.white : C.red))
      + [[-120, C.pink, 'long'], [-84, C.gold, ''], [-22, C.white, 'long'], [16, C.red, '']].map(([x, f, h]) => g(x, -10, person({ shirt: f, hat: h, sit: 1 }), 0.74)).join('') + g(-196, -22, person({ shirt: C.blue }), 0.86)
      + line('M214-84C206-66 214-52 204-34', C.pink, 8) + line('M220-88C216-68 226-54 218-36', C.gold, 8) + line('M208-80C196-62 200-46 190-32', C.leaf, 8) + circ(216, -88, 9, C.white))),
  home: svg('home', circ(-150, -400, 74, '#fff3c9') + circ(-150, -400, 100, '#fff3c9', 'opacity=".16"') + g(130, 0, hostel(true), 0.98) + [[-300, -330], [-250, -250], [-60, -300], [-40, -210], [-350, -210]].map(([x, y], i) => g(x, y, lantern([C.gold, C.orange, C.pink][i % 3]), 0.9)).join('')
    + g(-326, 0, banana(0.7)) + g(-206, 0, rect(-420, -58, 566, 58, '#241a6b') + rect(-420, -62, 566, 6, C.conc2) + range(6, (i) => line(`M${-172 + i * 52} ${-14 - (i % 2) * 24}q11-8 22 0t22 0`, '#6d5fd0', 3)) + g(-120, -30, krathong(0.72)) + g(-22, -20, krathong(0.95)) + g(66, -36, krathong(0.62))) + g(-34, 0, person({ shirt: C.pink, hat: 'long', legs: C.purple, arm: line('M-8-32L-26-22', C.skin, 8) }), 1.05) + g(2, 0, person({ shirt: C.white, legs: C.blue2, skin: C.skin2 }), 1.12)),
};

/* Far skyline: tinted by the day, so it takes the current text colour */
export const skyline = () => { let s = '', x = 0, i = 0; while (x < 5200) { const k = (i * 7919) % 13, w = 60 + (k * 37) % 70, h = 90 + (k * 53) % 210; s += i % 6 === 3 ? `<g transform="translate(${x + 60} 0) scale(.82)"><path d="M-70 0L-60-40H60L70 0ZM-52-40C-50-90-30-100-24-150H24C30-100 50-90 52-40ZM-14-150H14L3-230L0-280L-3-230Z"/></g>` : i % 6 === 5 ? `<g transform="translate(${x + 80} 0)"><path d="M-80 0V-46Q-30-66 0-128Q30-66 80-46V0Z"/><path d="M-58-60Q-20-84 0-150Q20-84 58-60Z"/></g>` : `<path d="M${x} 0V${-h}h${w * 0.6}v${-(k * 5)}h${w * 0.25}V0Z"/>`; x += i % 6 === 3 || i % 6 === 5 ? 150 : w + 12; i++; } return `<svg class="far" viewBox="0 -400 5200 400" aria-hidden="true"><g fill="currentColor">${s}</g></svg>`; };

/* Skytrain on its viaduct */
export const viaduct = () => `<svg class="viaduct" viewBox="0 -300 2600 300" aria-hidden="true">${range(14, (i) => `<path d="M${i * 200 + 84} 0V-186H${i * 200 + 66}L${i * 200 + 60}-206H${i * 200 + 140}L${i * 200 + 134}-186H${i * 200 + 116}V0Z" fill="${C.conc2}"/>`)}<rect y="-222" width="2600" height="22" fill="${C.conc}"/><rect y="-228" width="2600" height="6" fill="${C.conc2}"/></svg>`;
export const train = () => `<svg class="train" viewBox="0 0 640 62" aria-hidden="true">${range(4, (i) => `<g transform="translate(${i * 158} 0)">${i === 3 ? el('M0 4H118C140 4 152 26 156 54H0Z', C.white) : rect(0, 4, 154, 50, C.white, 5)}${rect(0, 38, i === 3 ? 152 : 154, 8, C.blue)}${rect(0, 46, i === 3 ? 155 : 154, 5, C.red)}${range(4, (j) => rect(10 + j * 36, 14, 26, 18, C.tile2, 3))}</g>`)}</svg>`;

export const pieces = { lotus, blossom, kranok, krathong, lantern, spiritHouse, gable, person, giant, palm, banana, chedi, plane, hostel, sala, g, circ, line, rect, el };
export const icon = (inner, box = '-60 -120 120 124', cls = 'pic') => `<svg class="${cls}" viewBox="${box}" aria-hidden="true">${inner}</svg>`;
export const planeSvg = () => `<svg class="plane" viewBox="-145 -60 275 116" aria-hidden="true">${plane()}</svg>`;
