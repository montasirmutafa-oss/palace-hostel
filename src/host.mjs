// The host who greets guests on the home page, drawn in code like the mural.
// She stands with her feet at 0,0 and is about 430 high. The resting drawing is the wai itself,
// so she still greets people when animation is off. css/site.css moves the joints: .ua .fa .hd (arm, forearm, hand), .top, .nod, .looks, .hey.
const SKIN = '#cf9363', SHADE = '#b0733f', HAIR = '#1d1238', GOLD = '#f8c22e', GOLD2 = '#cf8412', SILK = '#5b1a52', SILK2 = '#7d2a6d', CREAM = '#fff4d8', CREAM2 = '#eed7a4', RED = '#c8281c';
const el = (d, fill, more = '') => `<path d="${d}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w = 2, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const at = (x, y, inner, more = '') => `<g transform="translate(${x} ${y})${more}">${inner}</g>`;
const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
const both = (inner) => inner + `<g transform="scale(-1 1)">${inner}</g>`;
/* Four-petal silk motif, the same family as the lattice behind the story */
const motif = (x, y, s, f = GOLD) => at(x, y, range(4, (i) => `<path d="M0-1.500C-4-4-3-8 0-10C3-8 4-4 0-1.500Z" fill="${f}" transform="rotate(${i * 90})"/>`), ` scale(${s})`);
const frangipani = (s) => `<g transform="scale(${s})">${range(5, (i) => `<path d="M0 0C-9-5-10-17-1-21C8-19 9-8 0 0Z" fill="#fff" stroke="#d9c9a0" stroke-width=".8" transform="rotate(${i * 72})"/>`)}${dot(0, 0, 5.5, GOLD)}</g>`;

/* One arm, drawn hanging straight down from the shoulder. Each joint turns around its own 0,0. */
const arm = () => `<g class="ua">${el('M-12-9C-6-13 10-12 13-1C14 20 13 46 11 68C10 80-10 80-11 68C-13 46-14 16-12-9Z', CREAM)}${line('M8 14C9 34 8 50 6 66', CREAM2, 2.5)}`
  + at(0, 68, `<g class="fa">${el('M-11-2C-9-12 9-12 11-2L8.500 62H-8Z', CREAM)}${line('M7 4L5.500 56', CREAM2, 2.5)}${el('M-9.500 57H9.500V68H-9.500Z', GOLD)}${line('M-9 62.500H9', RED, 2)}`
    + at(0, 68, `<g class="hd">${el('M-7.500-2H7C8.500 14 8.500 32 7.500 46C7 50 3 49 0 42C-4 34-7 26-8.500 15C-9 8-8.500 2-7.500-2Z', SKIN)}${line('M-3 12C-1 20 1 28 4 36', SHADE, 1.5)}${line('M7.500 2C8.500 16 8.500 32 7.600 45', SHADE, 1.2)}</g>`) + '</g>') + '</g>';

export const host = (words) => {
  const skirt = el('M-34-240C-46-222-51-200-51-176L-47-14H47L51-176C51-200 46-222 34-240Z', SILK)
    + range(6, (r) => range(5, (c) => { const x = -36 + c * 18 + (r % 2 ? 9 : 0), y = -208 + r * 24; return Math.abs(x) < 42 ? motif(x, y, 0.62) : ''; }))
    + el('M-14-238L-19-14H15L13-238Z', SILK2) + range(3, (i) => line(`M${-8 + i * 8}-234L${-10 + i * 8.5}-60`, SILK, 1.6)) + line('M-14-238L-19-14M13-238L15-14', GOLD, 2.2)
    + el('M-48.500-60L-47-14H47L48.500-60Z', RED) + el('M-48.700-64H48.700V-57H-48.700ZM-47.300-22H47.300L47-13H-47Z', GOLD) + range(8, (i) => motif(-41 + i * 11.7, -39, 0.95)) + range(12, (i) => dot(-43 + i * 7.8, -17.5, 1.5, RED));
  const feet = both(el('M4-14H32C36-4 34 1 24 1H12C4 1 2-6 4-14Z', SKIN) + el('M3-7C10-13 26-13 34-7L34 2H3Z', GOLD) + line('M6-6C14-10 24-10 31-6', RED, 1.8));
  /* Her sash takes the colour of the day (--f) */
  const tail = el('M30-318C54-322 64-306 65-286C69-230 72-170 70-104H38C40-170 40-240 30-318Z', 'var(--f)') + line('M52-304C57-240 59-180 58-110M43-300C48-240 50-180 49-110', 'var(--on)', 1.4, 'opacity=".35"') + el('M37.600-118H70.300L70-104H38Z', GOLD) + range(6, (i) => line(`M${41 + i * 5.2}-104V-95`, GOLD, 2.4));
  const torso = el('M-13-336C-26-330-46-326-50-310C-50-290-37-268-35-236H35C37-268 50-290 50-310C46-326 26-330 13-336Z', CREAM) + line('M-31-262C-32-252-33-246-33-240M31-262C32-252 33-246 33-240', CREAM2, 2.5)
    + el('M14-335C28-331 46-327 50-311C32-292-4-262-35-240L-36-262C-24-278-2-306 14-335Z', 'var(--f)') + line('M22-331C6-300-18-272-35.500-255M34-327C16-298-10-270-35-247', 'var(--on)', 1.4, 'opacity=".4"') + line('M14-335C-2-306-24-278-36-262M50-311C32-292-4-262-35-240', GOLD, 4.5)
    + el('M-37-246H37L38-228H-38Z', GOLD) + line('M-37-237H37', GOLD2, 2) + at(0, -237, dot(0, 0, 12, GOLD2) + dot(0, 0, 9.5, GOLD) + dot(0, 0, 5, RED));
  const neck = el('M-11-356H11V-330H-11Z', SHADE) + el('M-14-342C-7-337 7-337 14-342L18-328C8-320-8-320-18-328Z', CREAM) + line('M-14-342C-7-337 7-337 14-342', GOLD, 2.6) + line('M-17-329C-8-319 8-319 17-329', GOLD, 4.5) + dot(0, -320, 4.5, RED);
  const eye = (m) => `<g transform="translate(${13.5 * m} -386)"><g class="open"><ellipse cx="0" cy="0" rx="3.700" ry="4.200" fill="${HAIR}"/>${dot(1.2, -1.5, 1.2, '#fff')}${line('M-6.500-1.500C-4-5.800 4-5.800 6.500-1.500', HAIR, 2.4)}</g><g class="shut">${line('M-6.500-1C-4 4 4 4 6.500-1', HAIR, 2.6)}</g></g>`;
  const head = el('M-33-392C-37-436 37-436 33-392C33-384 31-376 27-371H-27C-31-376-33-384-33-392Z', HAIR) + at(0, -434, `<ellipse cx="0" cy="0" rx="21" ry="17" fill="${HAIR}"/>` + line('M-14 9C-6 13 6 13 14 9', GOLD, 5) + line('M-12-4C-6-10 6-10 12-4', '#3a2a63', 2))
    + both(el('M27-390C33-393 36-386 33-379C31-374 28-374 26-377Z', SKIN) + dot(30, -371, 3.6, GOLD) + el('M30-368L33.500-359L30-355L26.500-359Z', GOLD))
    + el('M-28-394C-29-420 29-420 28-394C29-372 17-347 0-346C-17-347-29-372-28-394Z', SKIN)
    + el('M-30-388C-30-406-20-414 3-416C-6-408-20-404-26-388C-27-384-29-384-30-388ZM30-388C31-406 20-416 3-416C8-407 21-403 26-388C27-384 29-384 30-388Z', HAIR)
    + `<g class="looks">${both(line('M7.500-396.500C11-399.500 17-399.500 21-395', HAIR, 2.2))}${eye(-1)}${eye(1)}${line('M-1.500-382C-4-376-3-373 1.500-373.500', SHADE, 1.8)}${el('M-9.500-366.500C-4-364 4-364 9.500-366.500C6-356.500-6-356.500-9.500-366.500Z', '#b3261e')}${line('M-12-368C-11-366.500-10.500-366.200-9.500-366.500M12-368C11-366.500 10.500-366.200 9.500-366.500', SHADE, 1.6)}${both(`<ellipse cx="18" cy="-372" rx="5" ry="3" fill="#e0705a" opacity=".4"/>`)}</g>`
    + at(29, -414, frangipani(0.72)) + at(38, -400, frangipani(0.5));
  const say = `<g transform="translate(66 -396)"><g class="hey">${el('M0 0L34-22V10Z', '#fff')}<rect x="26" y="-56" width="212" height="88" rx="16" fill="#fff"/><text x="132" y="-15" text-anchor="middle" font-family="Chonburi,serif" font-size="37" fill="${HAIR}">${words[0]}</text><text x="132" y="16" text-anchor="middle" font-family="Anuphan,sans-serif" font-weight="600" font-size="22" fill="${HAIR}">${words[1]}</text></g></g>`;
  return `<g class="host" data-host><ellipse cx="6" cy="2" rx="86" ry="9" fill="${HAIR}" opacity=".22"/><g class="dip">${feet}${tail}${skirt}<g class="top">${torso}${neck}<g transform="translate(0 6)"><g class="nod">${head}</g></g>`
    + `<g class="pair">${both(at(41, -312, arm()))}</g></g></g>${say}</g>`;
};
