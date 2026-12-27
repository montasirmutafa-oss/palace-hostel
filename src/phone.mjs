// 66948085005 is written +66 94 808 5005, or 094 808 5005 inside Thailand.
const thai = (d) => /^66(\d{2})(\d{3})(\d{4})$/.exec(d || '');
export const phoneText = (d) => { const m = thai(d); return m ? `+66 ${m[1]} ${m[2]} ${m[3]}` : '+' + d; };
export const phoneLocal = (d) => { const m = thai(d); return m ? `0${m[1]} ${m[2]} ${m[3]}` : '+' + d; };
// LINE can't open a chat from a phone number, so a number is shown as text for guests to add.
export const lineOf = (v) => /^https:/.test(v) ? { href: v, text: 'LINE' } : v[0] === '@' ? { href: 'https://line.me/R/ti/p/' + encodeURIComponent(v), text: 'LINE: ' + v } : { text: 'LINE: ' + (v[0] === '+' ? phoneText(v.slice(1)) : v) };
