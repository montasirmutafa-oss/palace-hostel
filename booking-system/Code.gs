/**
 * Palace Hostel booking system. It lives inside a Google Sheet you own and costs nothing.
 * SETUP.md explains how to switch it on. You don't need to edit this file.
 */
var ROOMS = ['dorm', 'twin', 'double', 'triple'];
var NAMES = {
  en: { dorm: 'Bunk in a shared room', twin: 'Twin room', double: 'Double room', triple: 'Double with extra bed' },
  th: { dorm: 'เตียงสองชั้นในห้องรวม', twin: 'ห้องเตียงคู่', double: 'ห้องเตียงใหญ่', triple: 'ห้องเตียงใหญ่ + ที่นอนเสริม' }
};
var ROOM_HEAD = ['Room', 'Name', 'How many', 'Sleeps', 'Price per night', '% off from 7 nights', '% off from 30 nights', '% off from 180 nights'];
var BOOK_HEAD = ['Number', 'Made', 'Status', 'Arrive', 'Leave', 'Nights', 'Room', 'How many', 'Guests', 'Total', 'Name', 'Email', 'WhatsApp', 'For', 'Hospital', 'Company', 'Arrival', 'Note', 'Language'];
var ASK_HEAD = ['Made', 'About', 'Name', 'Contact', 'Message'];
var COLOURS = ['#00513c', '#f8bd1c', '#f2809f', '#35832a', '#f28322', '#7cc8ec', '#4a2079'];
var ADDRESS = '589 Soi Sukhumvit 101 (Punnawithi 17), Bang Chak, Phra Khanong, Bangkok 10260';
var PHONE = '+66 94 808 5005';

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Palace Hostel')
    .addItem('Set up the sheets', 'setup')
    .addItem('Confirm the selected booking', 'confirmSelected')
    .addItem('Cancel the selected booking', 'cancelSelected').addToUi();
}

/** Makes the tabs. Safe to run again: it never touches a tab that already exists. */
function setup() {
  var ss = SpreadsheetApp.getActive();
  tab_(ss, 'Rooms', ROOM_HEAD, [['dorm', NAMES.en.dorm, 0, 1, 0, 0, 0, 0], ['twin', NAMES.en.twin, 0, 2, 0, 0, 0, 0], ['double', NAMES.en.double, 0, 2, 0, 0, 0, 0], ['triple', NAMES.en.triple, 0, 3, 0, 0, 0, 0]]);
  tab_(ss, 'Bookings', BOOK_HEAD, []);
  tab_(ss, 'Questions', ASK_HEAD, []);
  tab_(ss, 'Settings', ['Setting', 'Value'], [['Website address', ''], ['Send new bookings to', Session.getEffectiveUser().getEmail()], ['Confirm bookings automatically (yes or no)', 'no']]);
}
function tab_(ss, name, head, rows) {
  if (ss.getSheetByName(name)) return;
  var s = ss.insertSheet(name);
  s.getRange(1, 1, 1000, head.length).setNumberFormat('@');
  s.getRange(1, 1, 1, head.length).setValues([head]).setFontWeight('bold');
  s.setFrozenRows(1);
  if (rows.length) s.getRange(2, 1, rows.length, head.length).setValues(rows);
}

/* ---------- What the website asks for ---------- */
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (p.action !== 'rooms') return json_({ ok: true, name: 'Palace Hostel booking system' });
  if (!isDate_(p['in']) || !isDate_(p.out) || nights_(p['in'], p.out) < 1 || nights_(p['in'], p.out) > 730) return json_({ ok: false, error: 'dates' });
  return json_({ ok: true, rooms: free_(p['in'], p.out) });
}
function doPost(e) {
  try {
    var d = JSON.parse(e.postData.contents);
    if (d.site) return json_({ ok: false, error: 'spam' });
    if (d.type === 'enquiry') return json_(question_(d));
    if (d.type === 'booking') return json_(book_(d));
    return json_({ ok: false, error: 'type' });
  } catch (err) {
    console.error(err && err.stack || err);
    return json_({ ok: false, error: 'server' });
  }
}

function book_(d) {
  var b = {
    ref: /^PH-[A-Z0-9]{5}$/.test(d.ref || '') ? d.ref : newRef_(), 'in': d['in'], out: d.out, room: String(d.room), guests: Math.floor(Number(d.guests)),
    name: line_(d.name, 60), email: line_(d.email, 100).toLowerCase(), wa: String(d.wa || '').replace(/\D/g, '').slice(0, 15),
    why: line_(d.why, 20), hospital: line_(d.hospital, 80), company: line_(d.company, 80), flight: line_(d.flight, 60), note: String(d.note || '').slice(0, 500), lang: d.lang === 'th' ? 'th' : 'en'
  };
  if (!isDate_(b['in']) || !isDate_(b.out) || b['in'] < today_()) return { ok: false, error: 'dates' };
  b.nights = nights_(b['in'], b.out);
  if (b.nights < 1 || b.nights > 730) return { ok: false, error: 'dates' };
  if (ROOMS.indexOf(b.room) < 0 || !(b.guests >= 1 && b.guests <= 60)) return { ok: false, error: 'room' };
  if (!b.name || /https?:|www\./i.test(b.name) || (!b.email && !b.wa) || (b.email && !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(b.email)) || (b.wa && b.wa.length < 8)) return { ok: false, error: 'details' };

  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var old = findRef_(b.ref);
    if (old && old.email === b.email && old.wa === b.wa) { // the same booking, sent twice
      var sent = JSON.parse(CacheService.getScriptCache().get('sent:' + b.ref) || '{}');
      return { ok: true, ref: b.ref, status: old.status, emailed: !!sent.emailed, whatsapped: !!sent.whatsapped };
    }
    if (old) b.ref = newRef_();
    if (busy_('g:' + (b.email || b.wa), 5) || busy_('all', 80)) return { ok: false, error: 'busy' };
    var r = free_(b['in'], b.out)[b.room];
    b.units = b.room === 'dorm' ? b.guests : Math.ceil(b.guests / r.sleeps);
    if (r.left < b.units) return { ok: false, error: 'full' };
    var off = 0;
    r.longStay.some(function (s) { if (b.nights >= s[0]) { off = s[1]; return true; } });
    b.total = Math.round(r.price * (1 - off / 100)) * b.units * b.nights;
    b.status = b.total > 0 && /^y/i.test(setting_('Confirm bookings automatically (yes or no)')) ? 'Confirmed' : 'Request';
    append_('Bookings', [b.ref, stamp_(), b.status, b['in'], b.out, b.nights, b.room, b.units, b.guests, b.total || '', b.name, b.email, b.wa, b.why, b.hospital, b.company, b.flight, b.note, b.lang]);
    SpreadsheetApp.flush();
  } finally { lock.releaseLock(); }

  var sent = send_(b);
  attempt_(function () { CacheService.getScriptCache().put('sent:' + b.ref, JSON.stringify(sent), 21600); });
  attempt_(function () { tellHostel_(b); });
  return { ok: true, ref: b.ref, status: b.status, total: b.total, emailed: sent.emailed, whatsapped: sent.whatsapped };
}
/** Sends the letter to whichever of the two the guest gave. */
function send_(b) {
  return { emailed: !!b.email && attempt_(function () { sendCard_(b); }), whatsapped: !!b.wa && attempt_(function () { return whatsapp_(b); }) };
}

function question_(d) {
  var name = line_(d.name, 60), contact = line_(d.contact, 100), text = String(d.text || '').slice(0, 1500);
  if (!name || !contact || !text) return { ok: false, error: 'details' };
  if (busy_('q:' + contact, 5) || busy_('all', 80)) return { ok: false, error: 'busy' };
  append_('Questions', [stamp_(), d.kind === 'team' ? 'Team' : 'Treatment', name, contact, text]);
  attempt_(function () { MailApp.sendEmail({ to: owner_(), subject: 'New question from ' + name, body: text + '\n\nReply to: ' + contact, name: 'Palace Hostel website' }); });
  return { ok: true };
}

/* ---------- Which rooms are free ---------- */
function free_(from, to) {
  var out = {}, taken = {}, n = nights_(from, to);
  ROOMS.forEach(function (r) { taken[r] = []; for (var i = 0; i < n; i++) taken[r].push(0); });
  rows_('Bookings').forEach(function (b) {
    var room = String(b[6]).trim().toLowerCase(), a = date_(b[3]), z = date_(b[4]);
    if (!taken[room] || !/^(request|confirmed)/i.test(String(b[2]).trim()) || !a || !z) return;
    for (var i = Math.max(0, nights_(from, a)); i < Math.min(n, nights_(from, z)); i++) taken[room][i] += Number(b[7]) || 1;
  });
  rows_('Rooms').forEach(function (r) {
    var k = String(r[0]).trim().toLowerCase(); if (!taken[k]) return;
    out[k] = { price: num_(r[4]), sleeps: num_(r[3]) || 1, left: Math.max(0, num_(r[2]) - Math.max.apply(null, taken[k])), longStay: [[180, num_(r[7])], [30, num_(r[6])], [7, num_(r[5])]].filter(function (s) { return s[1] > 0 && s[1] < 100; }) };
  });
  ROOMS.forEach(function (k) { if (!out[k]) out[k] = { price: 0, sleeps: 1, left: 0, longStay: [] }; });
  return out;
}

/* ---------- The thank-you letter by email ---------- */
function cardLink_(b) {
  var site = setting_('Website address').replace(/\/+$/, '');
  return /^https:\/\//.test(site) ? site + (b.lang === 'th' ? '/th' : '') + '/card.html#b=' + Utilities.base64EncodeWebSafe(JSON.stringify({ n: b.name, a: b['in'], z: b.out, r: b.room, g: b.guests, f: b.ref }), Utilities.Charset.UTF_8).replace(/=+$/, '') : '';
}
function sendCard_(b) {
  var th = b.lang === 'th', sure = b.status === 'Confirmed', site = setting_('Website address').replace(/\/+$/, '');
  var day = new Date(b['in'] + 'T00:00:00Z').getUTCDay(), light = [1, 2, 4, 5].indexOf(day) >= 0, ink = light ? '#1d1238' : '#ffffff';
  var link = cardLink_(b);
  var rows = [[th ? 'หมายเลขการจอง' : 'Booking number', b.ref], [th ? 'เข้าพัก' : 'Arrive', long_(b['in'], th)], [th ? 'ออก' : 'Leave', long_(b.out, th)], [th ? 'ห้อง' : 'Room', NAMES[b.lang][b.room] + (b.units > 1 ? ' x ' + b.units : '')], [th ? 'ผู้เข้าพัก' : 'Guests', b.guests], [th ? 'ยอดรวม' : 'Total', b.total ? b.total.toLocaleString('en-US') + (th ? ' บาท' : ' baht') : (th ? 'เราจะยืนยันราคาให้' : 'We’ll confirm the price')], [th ? 'อาหารเช้า' : 'Breakfast', th ? 'รวมทุกเช้า' : 'Included every morning']];
  var say = sure ? (th ? 'จองเรียบร้อยแล้ว แล้วพบกัน' : 'You’re booked. We look forward to meeting you.') : (th ? 'เราได้รับคำขอจองแล้ว และจะยืนยันเร็ว ๆ นี้' : 'We have your request and will confirm it soon.');
  /* the garland: one flower for each night, seven to a row, then one for each week or month */
  var per = b.nights <= 28 ? 1 : b.nights <= 196 ? 7 : 30.4, count = Math.max(1, Math.round(b.nights / per)), flowers = '';
  for (var i = 0; i < count; i++) flowers += (i % 7 ? '' : (i ? '</tr><tr>' : '<tr>')) + '<td style="padding:3px"><div style="width:26px;height:26px;border-radius:16px;border:3px solid #ffffff;background:' + COLOURS[(day + i) % 7] + '">&nbsp;</div></td>';
  var button = link ? '<p style="margin:26px 0 0"><a href="' + esc_(link) + '" style="display:inline-block;background:' + (light ? '#1d1238' : '#ffce45') + ';color:' + (light ? '#ffffff' : '#1d1238') + ';padding:13px 24px;border-radius:7px;font-weight:bold;text-decoration:none">' + (th ? 'เปิดจดหมายของฉัน' : 'Open my letter') + '</a></p>' : '';
  var html = '<div style="background:#ffffff;padding:20px 8px"><table role="presentation" align="center" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;font-family:Arial,sans-serif;font-size:16px;line-height:1.5"><tr><td align="center" style="background:' + COLOURS[day] + ';color:' + ink + ';padding:40px 28px;border-radius:10px 10px 0 0">'
    + '<p style="margin:0;font-size:22px">ขอบคุณ</p><h1 style="margin:6px 0 16px;font-family:Georgia,serif;font-size:32px;line-height:1.2;color:' + ink + '">' + (th ? 'ขอบคุณ คุณ' : 'Thank you, ') + esc_(b.name) + '</h1>'
    + '<table role="presentation" cellpadding="0" cellspacing="0">' + flowers + '</tr></table><p style="margin:16px 0 0;font-size:18px">' + esc_(say) + '</p>' + button + '</td></tr>'
    + '<tr><td style="background:#f6f3fb;color:#1d1238;padding:24px 28px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + rows.map(function (r) { return '<tr><td style="padding:7px 12px 7px 0;font-weight:bold;vertical-align:top;width:38%">' + esc_(r[0]) + '</td><td style="padding:7px 0">' + esc_(r[1]) + '</td></tr>'; }).join('') + '</table></td></tr>'
    + '<tr><td style="background:#1d1238;color:#ffffff;padding:22px 28px;border-radius:0 0 10px 10px"><strong>Palace Hostel</strong><br>' + esc_(ADDRESS) + '<br>' + PHONE + (site ? '<br><a style="color:#ffce45" href="' + esc_(site + (th ? '/th' : '') + '/getting-here.html') + '">' + (th ? 'เส้นทางจากสนามบิน' : 'The way from the airport') + '</a>' : '') + '</td></tr></table></div>';
  var plain = (th ? 'ขอบคุณ คุณ' : 'Thank you, ') + b.name + '\n' + say + '\n\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\n\nPalace Hostel\n' + ADDRESS + '\n' + PHONE + (link ? '\n\n' + link : '');
  var mail = { to: b.email, replyTo: owner_(), name: 'Palace Hostel', subject: sure ? (th ? 'จองแล้ว: Palace Hostel ' : 'You’re booked at Palace Hostel, ') + b.ref : (th ? 'ได้รับคำขอจองแล้ว: Palace Hostel ' : 'We have your booking request, ') + b.ref, body: plain, htmlBody: html };
  if (sure) mail.attachments = [Utilities.newBlob(ics_(b), 'text/calendar', 'palace-hostel.ics')];
  MailApp.sendEmail(mail);
}
function ics_(b) { return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Palace Hostel//EN', 'BEGIN:VEVENT', 'UID:' + b.ref + '@palace-hostel', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + b['in'].replace(/-/g, ''), 'DTEND;VALUE=DATE:' + b.out.replace(/-/g, ''), 'SUMMARY:Palace Hostel\\, Bangkok (' + b.ref + ')', 'LOCATION:' + ADDRESS.replace(/,/g, '\\,'), 'END:VEVENT', 'END:VCALENDAR'].join('\r\n'); }
function tellHostel_(b) {
  var mail = { to: owner_(), name: 'Palace Hostel website', subject: (b.status === 'Confirmed' ? 'New booking ' : 'Please confirm booking ') + b.ref, body: [b.name, b['in'] + ' to ' + b.out + ' (' + b.nights + ' nights)', NAMES.en[b.room] + ' x ' + b.units + ', ' + b.guests + ' guests', 'Total: ' + (b.total || 'price not set'), b.email && 'Email: ' + b.email, b.wa && 'WhatsApp: https://wa.me/' + b.wa, b.hospital && 'Hospital: ' + b.hospital, b.company && 'Company: ' + b.company, b.flight && 'Arrival: ' + b.flight, b.note && 'Note: ' + b.note, '', b.status === 'Confirmed' ? '' : 'To confirm: open the sheet, click the row, then choose Palace Hostel > Confirm the selected booking.'].filter(function (x) { return x; }).join('\n') };
  if (b.email) mail.replyTo = b.email;
  MailApp.sendEmail(mail);
}

/** Sends the letter on WhatsApp too, once you have a WhatsApp Business (Cloud API) account. See SETUP.md, part 3. */
function whatsapp_(b) {
  var p = PropertiesService.getScriptProperties(), token = p.getProperty('WA_TOKEN'), id = p.getProperty('WA_PHONE_ID'), template = p.getProperty('WA_TEMPLATE');
  if (!token || !id || !template) return false;
  var r = UrlFetchApp.fetch('https://graph.facebook.com/' + (p.getProperty('WA_VERSION') || 'v24.0') + '/' + id + '/messages', { method: 'post', contentType: 'application/json', muteHttpExceptions: true, headers: { Authorization: 'Bearer ' + token }, payload: JSON.stringify({ messaging_product: 'whatsapp', to: b.wa, type: 'template', template: { name: template, language: { code: p.getProperty('WA_LANG') || 'en' }, components: [{ type: 'body', parameters: [b.name, b.ref + (b.status === 'Confirmed' ? ' (confirmed)' : ' (waiting for us to confirm)'), long_(b['in'], false), long_(b.out, false), NAMES.en[b.room], cardLink_(b) || PHONE].map(function (t) { return { type: 'text', text: String(t) }; }) }] } }) });
  if (r.getResponseCode() >= 300) { console.error('WhatsApp: ' + r.getContentText()); return false; }
  return true;
}

/* ---------- The menu in the sheet ---------- */
function confirmSelected() { change_('Confirmed'); }
function cancelSelected() { change_('Cancelled'); }
function change_(status) {
  var s = SpreadsheetApp.getActiveSheet(), ui = SpreadsheetApp.getUi(), row = s.getActiveRange().getRow();
  if (s.getName() !== 'Bookings' || row < 2 || !s.getRange(row, 1).getValue()) { ui.alert('Open the Bookings tab and click a booking first.'); return; }
  var v = s.getRange(row, 1, 1, BOOK_HEAD.length).getValues()[0], b = fromRow_(v);
  if (status === 'Cancelled' && ui.alert('Cancel ' + b.ref + ' for ' + b.name + '? The room becomes free again. No email is sent.', ui.ButtonSet.YES_NO) !== ui.Button.YES) return;
  s.getRange(row, 3).setValue(status); b.status = status;
  if (status === 'Confirmed') { var sent = send_(b), to = [sent.emailed && b.email, sent.whatsapped && 'WhatsApp +' + b.wa].filter(Boolean).join(' and '); ui.alert(to ? b.ref + ' is confirmed. We sent the letter to ' + to + '.' : b.ref + ' is confirmed, but no letter was sent. Please tell the guest yourself' + (b.wa ? ': https://wa.me/' + b.wa : '.')); }
}

/* ---------- Small helpers ---------- */
function fromRow_(v) { return { ref: String(v[0]), status: String(v[2]), 'in': date_(v[3]), out: date_(v[4]), nights: nights_(date_(v[3]), date_(v[4])), room: String(v[6]).trim().toLowerCase(), units: Number(v[7]) || 1, guests: Number(v[8]) || 1, total: num_(v[9]), name: String(v[10]), email: String(v[11]).trim().toLowerCase(), wa: String(v[12]).replace(/\D/g, ''), lang: v[18] === 'th' ? 'th' : 'en' }; }
function findRef_(ref) { var hit = null; rows_('Bookings').forEach(function (v) { if (String(v[0]) === ref) hit = fromRow_(v); }); return hit; }
function rows_(name) { var s = SpreadsheetApp.getActive().getSheetByName(name), n = s ? s.getLastRow() : 0; return n < 2 ? [] : s.getRange(2, 1, n - 1, s.getLastColumn()).getValues(); }
function append_(name, row) { SpreadsheetApp.getActive().getSheetByName(name).appendRow(row.map(safe_)); }
function safe_(v) { return typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? "'" + v : v; } // a guest's text must never run as a formula
function setting_(k) { var v = ''; rows_('Settings').forEach(function (r) { if (r[0] === k) v = String(r[1]).trim(); }); return v; }
function owner_() { return setting_('Send new bookings to') || Session.getEffectiveUser().getEmail(); }
function busy_(key, max) { var c = CacheService.getScriptCache(), k = key.slice(0, 200), n = Number(c.get(k)) || 0; if (n >= max) return true; c.put(k, String(n + 1), 3600); return false; }
function attempt_(f) { try { return f() !== false; } catch (err) { console.error(err && err.stack || err); return false; } }
function newRef_() { var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', s = 'PH-'; for (var i = 0; i < 5; i++) s += a.charAt(Math.floor(Math.random() * a.length)); return s; }
function isDate_(d) { return /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(Date.parse(d + 'T00:00:00Z')) && new Date(d + 'T00:00:00Z').toISOString().slice(0, 10) === d; }
function date_(v) { if (Object.prototype.toString.call(v) === '[object Date]') return Utilities.formatDate(v, SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'yyyy-MM-dd'); v = String(v).trim(); return isDate_(v) ? v : ''; }
function nights_(a, b) { return Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / 864e5); }
function today_() { return Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd'); }
function stamp_() { return Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm'); }
function long_(d, th) { var x = new Date(d + 'T00:00:00Z'), D = th ? ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัสบดี', 'วันศุกร์', 'วันเสาร์'] : ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], M = th ? ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'] : ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']; return D[x.getUTCDay()] + ' ' + x.getUTCDate() + ' ' + M[x.getUTCMonth()] + ' ' + (x.getUTCFullYear() + (th ? 543 : 0)); }
function num_(v) { var n = Number(String(v).replace(/[,%฿\s]/g, '')); return n > 0 ? n : 0; }
function line_(v, max) { return String(v == null ? '' : v).replace(/[\r\n\t]+/g, ' ').trim().slice(0, max); }
function esc_(v) { return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
