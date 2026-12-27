// Palace Hostel: sends the website's letters from this Google account.
// It can only send email, and only for the first website that connects to it.
function doPost(e) {
  try {
    var ask = JSON.parse(e.postData.contents), store = PropertiesService.getScriptProperties(), key = store.getProperty('key');
    if (!/^[0-9a-f]{64}$/.test(ask.key) || (key && key !== ask.key)) return answer({ ok: false, error: 'key' });
    if (!key) store.setProperty('key', ask.key);
    var sent = ask.mails.slice(0, 5).map(function (m) {
      try {
        var mail = { to: m.to, subject: m.subject, body: m.text, name: 'Palace Hostel' };
        if (m.html) mail.htmlBody = m.html;
        if (m.replyTo) mail.replyTo = m.replyTo;
        if (m.ics) mail.attachments = [Utilities.newBlob(m.ics, 'text/calendar', 'palace-hostel.ics')];
        MailApp.sendEmail(mail);
        return true;
      } catch (err) { console.error(err); return false; }
    });
    return answer({ ok: true, sent: sent, left: MailApp.getRemainingDailyQuota() });
  } catch (err) { console.error(err); return answer({ ok: false, error: 'script' }); }
}
function doGet() { return answer({ ok: true, name: 'Palace Hostel letters' }); }
function answer(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
