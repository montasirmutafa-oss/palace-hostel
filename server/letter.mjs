// The letters: what they say, and how they look in an email.
// The drawing of the letter itself is on the website. The email links to it.
import config from '../src/config.mjs';
import { roomNames } from '../src/pages.mjs';
import { phoneText } from '../src/phone.mjs';
import { talk, view, esc } from './content.mjs';

const COLOURS = ['#00513c', '#f8bd1c', '#f2809f', '#35832a', '#f28322', '#7cc8ec', '#4a2079'], INK = '#1d1238', GOLD = '#ffce45';
const ADDRESS = ['589 Soi Sukhumvit 101 (Punnawithi 17), Bang Chak, Phra Khanong, Bangkok 10260', '589 ซอยสุขุมวิท 101 (ปุณณวิถี 17) แขวงบางจาก เขตพระโขนง กรุงเทพฯ 10260'];
export const nightsOf = (a, z) => Math.round((Date.parse(z) - Date.parse(a)) / 864e5);
const styles = {}, day = (d, lang, o = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) => (styles[lang + JSON.stringify(o)] ||= new Intl.DateTimeFormat(lang === 'th' ? 'th-TH' : 'en-GB', { timeZone: 'UTC', ...o })).format(new Date(d + 'T00:00:00Z')).replace(',', '');
const base64url = (s) => btoa(String.fromCharCode(...new TextEncoder().encode(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const cardLink = (b) => `${config.url}${b.lang === 'th' ? '/th' : ''}/card#b=${base64url(JSON.stringify({ n: b.name, a: b.arrive, z: b.leave, r: b.room, g: b.guests, f: b.ref }))}`;

/* Everything a letter needs, in the guest's language */
function parts(b, data) {
  const th = b.lang === 'th', t = (en, t2) => th ? t2 : en, v = view(data), n = nightsOf(b.arrive, b.leave), fact = (k) => v.facts[k]?.[th ? 1 : 0], room = roomNames(talk(b.lang, data).raw)[b.room], sure = b.status === 'Confirmed';
  return { t, n, sure, contact: v.contact, room, link: cardLink(b),
    say: sure ? t('You’re booked. We look forward to meeting you.', 'จองเรียบร้อยแล้ว แล้วพบกัน') : t('We have your booking request. We’ll confirm it soon.', 'เราได้รับคำขอจองแล้ว และจะยืนยันเร็ว\u00a0ๆ\u00a0นี้'),
    rows: [[t('Booking number', 'หมายเลขการจอง'), b.ref], [t('Arrive', 'เข้าพัก'), day(b.arrive, b.lang) + (fact('checkIn') ? t('. ', ' ') + fact('checkIn') : '')], [t('Leave', 'ออก'), day(b.leave, b.lang) + (fact('checkOut') ? t('. ', ' ') + fact('checkOut') : '')], [t('Room', 'ห้อง'), room + (b.units > 1 ? ` x ${b.units}` : '')], [t('Nights', 'จำนวนคืน'), String(n)], [t('Guests', 'ผู้เข้าพัก'), String(b.guests)],
      [t('Total', 'ยอดรวม'), b.total ? `${b.total.toLocaleString('en-US')} ${t('baht', 'บาท')}` : t('We’ll tell you the price', 'เราจะแจ้งราคาให้')], [t('Breakfast', 'อาหารเช้า'), t('Free every morning', 'ฟรีทุกเช้า')], fact('payment') && [t('Payment', 'การชำระเงิน'), fact('payment')]].filter(Boolean) };
}
const title = (b) => b.lang === 'th' ? `ขอบคุณ คุณ${b.name}` : `Thank you, ${b.name}`;
const ics = (b) => ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Palace Hostel//EN', 'BEGIN:VEVENT', `UID:${b.ref}@palace-hostel`, `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART;VALUE=DATE:${b.arrive.replace(/-/g, '')}`, `DTEND;VALUE=DATE:${b.leave.replace(/-/g, '')}`, `SUMMARY:Palace Hostel\\, Bangkok (${b.ref})`, `LOCATION:${ADDRESS[0].replace(/,/g, '\\,')}`, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');

/* The thank-you letter by email */
export function guestMail(b, data) {
  const { t, n, sure, say, rows, link, contact } = parts(b, data), d = new Date(b.arrive + 'T00:00:00Z').getUTCDay(), light = [1, 2, 4, 5].includes(d), ink = light ? INK : '#ffffff', home = config.url + (b.lang === 'th' ? '/th' : ''), address = ADDRESS[t(0, 1)];
  /* the garland: one flower for each night, seven to a row, then one for each week or month */
  const per = n <= 28 ? 1 : n <= 196 ? 7 : 30.4, flowers = Array.from({ length: Math.max(1, Math.round(n / per)) }, (_, i) => `${i % 7 ? '' : i ? '</tr><tr>' : '<tr>'}<td style="padding:3px"><div style="width:26px;height:26px;border-radius:16px;border:3px solid #ffffff;background:${COLOURS[(d + i) % 7]}">&nbsp;</div></td>`).join('');
  const html = `<div lang="${b.lang}" style="background:#ffffff;padding:20px 8px"><table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;font-family:Arial,sans-serif;font-size:16px;line-height:1.5"><tr><td align="center" style="background:${COLOURS[d]};color:${ink};padding:40px 28px;border-radius:10px 10px 0 0">`
    + `<p style="margin:0;font-size:22px">${t('ขอบคุณ', 'Palace Hostel')}</p><h1 style="margin:6px 0 16px;font-family:Georgia,serif;font-size:32px;line-height:1.2;color:${ink}">${esc(title(b))}</h1><table role="presentation" cellpadding="0" cellspacing="0">${flowers}</tr></table><p style="margin:16px 0 0;font-size:18px">${esc(say)}</p>`
    + `<p style="margin:26px 0 0"><a href="${esc(link)}" style="display:inline-block;background:${light ? INK : GOLD};color:${light ? '#ffffff' : INK};padding:13px 24px;border-radius:7px;font-weight:bold;text-decoration:none">${t('Open my letter', 'เปิดจดหมายของฉัน')}</a></p></td></tr>`
    + `<tr><td style="background:#f6f3fb;color:${INK};padding:24px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows.map(([k, v]) => `<tr><td style="padding:7px 12px 7px 0;font-weight:bold;vertical-align:top;width:38%">${esc(k)}</td><td style="padding:7px 0;vertical-align:top">${esc(v)}</td></tr>`).join('')}</table></td></tr>`
    + `<tr><td style="background:${INK};color:#ffffff;padding:22px 28px;border-radius:0 0 10px 10px"><strong>Palace Hostel</strong><br>${esc(address)}<br><a style="color:${GOLD}" href="tel:+${contact.phone}">${phoneText(contact.phone)}</a><br><a style="color:${GOLD}" href="https://wa.me/${contact.whatsapp}">WhatsApp ${phoneText(contact.whatsapp)}</a><br><a style="color:${GOLD}" href="${home}/getting-here">${t('The way from the airport', 'เส้นทางจากสนามบิน')}</a></td></tr></table></div>`;
  const text = [title(b), say, '', ...rows.map((r) => r.join(': ')), '', 'Palace Hostel', address, phoneText(contact.phone), `WhatsApp ${phoneText(contact.whatsapp)}`, '', `${t('Open my letter', 'เปิดจดหมายของฉัน')}: ${link}`].join('\n');
  return { to: b.email, ...(contact.email && { replyTo: contact.email }), subject: sure ? t(`You’re booked at Palace Hostel, ${b.ref}`, `จองแล้ว: Palace Hostel ${b.ref}`) : t(`Thank you for your booking request, ${b.ref}`, `ขอบคุณสำหรับคำขอจอง ${b.ref}`), text, html, ...(sure && { ics: ics(b) }) };
}

/* The same letter as a WhatsApp message. Without the link, it is what stands under the photo of the letter. */
export function guestChat(b, data, linked = true) {
  const { t, say, link, room, n } = parts(b, data), o = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' };
  return [title(b) + (b.lang === 'th' ? '' : ' / ขอบคุณ'), say, '', `${t('Booking number', 'หมายเลขการจอง')}: ${b.ref}`, `${day(b.arrive, b.lang, o)} – ${day(b.leave, b.lang, o)} (${n} ${t(n === 1 ? 'night' : 'nights', 'คืน')})`, `${room}${b.units > 1 ? ` x ${b.units}` : ''}`, b.total && `${t('Total', 'ยอดรวม')}: ${b.total.toLocaleString('en-US')} ${t('baht', 'บาท')}`, linked && '', linked && `${t('Your letter', 'จดหมายของคุณ')}: ${link}`].filter((x) => x || x === '').join('\n');
}

/* Tells the hostel about a new booking */
export function hostelMail(b, data) {
  const { room, n } = parts({ ...b, lang: 'en' }, data), m = b.more;
  return { to: view(data).contact.email, ...(b.email && { replyTo: b.email }), subject: `New booking ${b.ref}: ${b.name}, ${day(b.arrive, 'en', { day: 'numeric', month: 'short' })}`,
    text: [b.name, `${day(b.arrive, 'en')} to ${day(b.leave, 'en')} (${n} ${n === 1 ? 'night' : 'nights'})`, `${room}${b.units > 1 ? ` x ${b.units}` : ''}, ${b.guests} ${b.guests === 1 ? 'guest' : 'guests'}`, `Total: ${b.total ? `${b.total.toLocaleString('en-US')} baht` : 'no price set'}`, b.email && `Email: ${b.email}`, b.wa && `WhatsApp: https://wa.me/${b.wa}`, m.why === 'treatment' && `Hospital: ${m.hospital || 'not chosen yet'}`, m.why === 'work' && m.company && `Company: ${m.company}`, m.flight && `Arrival: ${m.flight}`, m.note && `Note: ${m.note}`, b.lang === 'th' && 'This guest used the Thai pages.', '', `Confirm it here: ${config.url}/admin/`].filter((x) => x || x === '').join('\n') };
}
