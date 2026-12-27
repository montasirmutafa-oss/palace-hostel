// Every word on the site. Each line is t('English', 'ไทย').
import countries from './countries.json' with { type: 'json' };
import { scenes, tuktuk, skyline, viaduct, train, planeSvg, pieces as a, icon, C } from './art.mjs';
import { card, atlas, places, hospitals } from './travel.mjs';
import { photo, album, file as photoFile } from './house.mjs';
import { phoneText } from './phone.mjs';

export const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
export const dayNames = (t) => [t('Sunday', 'วันอาทิตย์'), t('Monday', 'วันจันทร์'), t('Tuesday', 'วันอังคาร'), t('Wednesday', 'วันพุธ'), t('Thursday', 'วันพฤหัสบดี'), t('Friday', 'วันศุกร์'), t('Saturday', 'วันเสาร์')];
const TH = ['อาทิตย์', 'จันทร์', 'อังคาร', 'พุธ', 'พฤหัสบดี', 'ศุกร์', 'เสาร์'];

const field = (id, label, input, more = '') => `<p class="field ${more}"><label for="${id}">${label}</label>${input}</p>`;
export const roomNames = (t) => ({ twin: t('Twin room', 'ห้องเตียงคู่'), double: t('Double room', 'ห้องเตียงใหญ่'), triple: t('Triple room', 'ห้องสำหรับ 3 คน'), dorm: t('Bunk in a shared room', 'เตียงสองชั้นในห้องรวม') });
// The photos of each room. The first is on the door.
export const galleries = {
  twin: ['twin-stripe', 'twin-navy', 'twin-beds'],
  double: ['double-desk', 'double-balcony', 'double-bed', 'double', 'double-223', 'desk'],
  triple: ['triple-beds', 'triple-towels'],
  dorm: ['dorm-white', 'dorm', 'dorm-six'],
};
// Key, photos, the words, the facts
export const roomFacts = (t, g = { ...galleries, ...t.galleries }) => [
  ['twin', g.twin, t('Two separate beds with a small table between them. Towels and drinking water are in the room when you arrive.', 'เตียงเดี่ยวสองเตียง มีโต๊ะเล็กคั่นกลาง มีผ้าเช็ดตัวและน้ำดื่มพร้อมในห้อง'), t('Sleeps 2. Own bathroom, air-conditioning, TV, small fridge.', 'พักได้ 2 คน มีห้องน้ำในตัว แอร์ ทีวี และตู้เย็นเล็ก')],
  ['double', g.double, t('One large bed in a wooden frame, with a desk for two. Some of these rooms open onto a balcony, and some have a wardrobe.', 'เตียงใหญ่หนึ่งเตียง โครงไม้ มีโต๊ะนั่งได้สองคน บางห้องมีระเบียง บางห้องมีตู้เสื้อผ้า'), t('Sleeps 2. Own bathroom, air-conditioning, TV, desk, fridge.', 'พักได้ 2 คน มีห้องน้ำในตัว แอร์ ทีวี โต๊ะ และตู้เย็น')],
  ['triple', g.triple, t('A large bed and a single bed. Useful when someone is staying with a patient, or for a small family.', 'เตียงใหญ่หนึ่งเตียงและเตียงเดี่ยวหนึ่งเตียง เหมาะกับผู้ดูแลผู้ป่วยหรือครอบครัวเล็ก'), t('Sleeps 3. Own bathroom, air-conditioning, TV, small fridge.', 'พักได้ 3 คน มีห้องน้ำในตัว แอร์ ทีวี และตู้เย็นเล็ก')],
  ['dorm', g.dorm, t('Your own bed, upper or lower, and a desk to share. The cheapest way to stay. There’s a room for men and a room for women, so tell us which one you’d like.', 'เตียงของคุณเอง เลือกชั้นบนหรือล่างได้ มีโต๊ะใช้ร่วมกัน ราคาประหยัดที่สุด มีห้องชายล้วนและห้องหญิงล้วน แจ้งเราได้ว่าต้องการห้องไหน'), t('One bed each. Bathroom in the room, air-conditioning, TV.', 'คนละ 1 เตียง มีห้องน้ำในห้อง แอร์ และทีวี')],
];
/* Every country's phone code. Each line of countries.json is: country, code, the 0 (or other digits) people dial first
   inside the country, 1 if a bigger country has the same code, the most digits a mobile number has, the English and Thai name, and its place in the Thai alphabet. */
const OFTEN = ['BD', 'TH', 'IN', 'ID', 'MY', 'SG', 'MM', 'CN', 'GB', 'US'];
const countryList = {}; // made once for each language
const countryOptions = (l) => countryList[l] ||= (() => {
  const name = l === 'th' ? 6 : 5, one = (c) => `<option value="${c[0]}"${c[2] === '0' ? '' : ` data-t="${c[2]}"`}${c[3] ? ' data-s' : ''}${c[4] === 10 ? '' : ` data-n="${c[4]}"`}>${c[name].replace(/&/g, '&amp;')} (+${c[1]})</option>`;
  const sorted = l === 'th' ? [...countries].sort((a, b) => a[7] - b[7]) : countries;
  return [OFTEN.map((k) => one(countries.find((c) => c[0] === k))).join(''), sorted.map(one).join('')];
})();
const contact = (t, id) => `<div class="row reach">${field(id + '-email', t('Email', 'อีเมล'), `<input type="email" id="${id}-email" maxlength="100" autocomplete="email" placeholder="name@example.com">`)}${field(id + '-cc', t('Country', 'ประเทศ'), `<select id="${id}-cc" autocomplete="country"><option value="">${t('Choose a country', 'เลือกประเทศ')}</option><optgroup label="${t('Often chosen', 'เลือกบ่อย')}">${countryOptions(t.lang)[0]}</optgroup><optgroup label="${t('All countries', 'ทุกประเทศ')}">${countryOptions(t.lang)[1]}</optgroup></select>`)}${field(id + '-wa', t('WhatsApp number', 'เบอร์ WhatsApp'), `<input type="tel" id="${id}-wa" maxlength="22" autocomplete="tel" placeholder="+880 1XXX XXXXXX">`)}</div>`;
const leaves = '<i class="leaf l" aria-hidden="true"></i><i class="leaf r" aria-hidden="true"></i>';
const lotusRow = `<i class="fringe" aria-hidden="true"></i>`;
const enquiry = (t, kind, extra, button) => `<form class="ask stack" data-ask="${kind}" novalidate>${extra}
  <div class="row">${field('a-name', t('Your name', 'ชื่อของคุณ'), '<input id="a-name" autocomplete="name" required>')}${field('a-contact', t('WhatsApp number or email', 'เบอร์ WhatsApp หรืออีเมล'), '<input id="a-contact" required>')}</div>
  <p class="trap"><label for="a-site">Website</label><input id="a-site" tabindex="-1" autocomplete="off"></p>
  <p class="err" role="alert"></p>
  <p class="actions"><button class="btn" type="submit">${button}</button><button class="btn line" type="button" data-copy-ask>${t('Copy the message', 'คัดลอกข้อความ')}</button></p><p class="ok" role="status"></p></form>`;

export const pages = {
  'index.html': (t, c) => {
    const names = dayNames(t);
    const beat = (day, scene, body) => `<div class="beat ${day}">${scene}<div class="say">${body}</div></div>`;
    const daily = (i, h, p, link = '') => beat(DAYS[i], scenes[['airport', 'breakfast', 'doctor', 'market', 'team', 'river', 'home'][i]], `<p class="thai" lang="th">วัน${TH[i]}</p><h2>${h}</h2><p class="lead">${p}</p>${link}`);
    return {
      title: t('Palace Hostel, Bangkok: low-cost rooms near BTS Punnawithi', 'Palace Hostel กรุงเทพฯ ห้องพักราคาประหยัด ใกล้ BTS ปุณณวิถี'),
      desc: t('Low-cost rooms on Soi Sukhumvit 101, Bangkok, about 15 km from Suvarnabhumi Airport. Breakfast included. Stay from one night to a year for a holiday, hospital treatment or a team trip.', 'ห้องพักราคาประหยัดในซอยสุขุมวิท 101 ห่างจากสนามบินสุวรรณภูมิราว 15 กม. รวมอาหารเช้า พักได้ตั้งแต่ 1 คืนถึง 1 ปี'),
      body: `
<section class="tale" aria-label="${t('A week in Bangkok', 'หนึ่งสัปดาห์ในกรุงเทพฯ')}"><div class="stage" id="top">
  <canvas aria-hidden="true"></canvas>
  <div class="back" aria-hidden="true">${skyline()}<div class="rail">${viaduct()}${train()}</div>${planeSvg()}</div>
  ${beat('today', scenes.welcome(['สวัสดีค่ะ', t('Sawasdee kha', 'ยินดีต้อนรับ')]), `<h1>${t('Welcome to Your 2nd&nbsp;Home', 'ยินดีต้อนรับสู่บ้านหลังที่สองของคุณ')}</h1>
    <p class="colour">${t('Every day in Bangkok has its own colour', '<span>กรุงเทพฯ มีสีประจำวัน</span> <span>ทุกวันไม่ซ้ำกัน</span>')}</p>
    <p class="now" data-now></p>
    <form class="quick" data-quick>
      ${field('q-in', t('Arrive', 'เข้าพัก'), '<input type="date" id="q-in">')}${field('q-out', t('Leave', 'ออก'), '<input type="date" id="q-out">')}
      ${field('q-guests', t('Guests', 'ผู้เข้าพัก'), `<select id="q-guests">${[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `<option>${n}</option>`).join('')}</select>`)}
      <div class="more" data-more hidden><p>${t('Where should we send your thank-you letter? One is enough.', 'ให้ส่งจดหมายขอบคุณไปที่ไหน กรอกอย่างเดียวก็ได้')}</p>${contact(t, 'q')}</div>
      <p class="err" id="q-err" role="alert"></p>
      <button class="btn" type="submit" data-quick-go>${t('Book now', 'จองเลย')}</button></form>`)}
  ${daily(0, t('On Sunday you land', 'วันอาทิตย์ คุณมาถึง'), t('Giants guard the airport, dressed for battle. Nod as you pass. We are about 15 km away, by taxi or by train.', 'ยักษ์เฝ้าสนามบินรออยู่ ทักทายสักหน่อย แล้วนั่งแท็กซี่หรือรถไฟฟ้ามาหาเรา ระยะทางราว 15 กม.'), `<p><a class="btn" href="getting-here.html">${t('See the way from the airport', 'ดูเส้นทางจากสนามบิน')}</a></p>`)}
  ${daily(1, t('On Monday, breakfast is on us', 'วันจันทร์ อาหารเช้าเราดูแล'), t('It is included every morning, however long you stay. Take it on the terrace and watch the soi wake up.', 'มีให้ทุกเช้า ไม่ว่าจะพักนานแค่ไหน นั่งที่ระเบียงแล้วดูซอยค่อย ๆ ตื่น'))}
  ${daily(2, t('On Tuesday you see the doctor', 'วันอังคาร คุณไปหาหมอ'), t('We have signed agreements with several hospitals. Tell us where you are being treated, and we will ask about a discount for you.', 'เรามีข้อตกลงกับโรงพยาบาลหลายแห่ง บอกเราว่าคุณรักษาที่ไหน แล้วเราจะสอบถามส่วนลดให้'), `<p><a class="btn" href="treatment.html">${t('Coming for treatment', 'มารักษาตัว')}</a></p>`)}
  ${daily(3, t('On Wednesday you get happily lost', 'วันพุธ หลงทางให้สนุก'), t('Lunch comes by boat at a floating market. Point at something you can’t name, then say aroi. It means delicious.', 'ที่ตลาดน้ำ มื้อเที่ยงพายเรือมาหาคุณ ชี้สิ่งที่ไม่รู้จักชื่อ ชิมแล้วบอกว่าอร่อย'), `<p><a class="btn" href="travel.html">${t('See where to go', 'ดูที่เที่ยว')}</a></p>`)}
  ${daily(4, t('On Thursday your team arrives', 'วันพฤหัสฯ ทีมของคุณมาถึง'), t('For a holiday, a seminar, a training course or a project. Send one message and we will plan beds for everyone.', 'มาเที่ยว สัมมนา อบรม หรือทำโครงการ ส่งข้อความเดียว เราจัดเตียงให้ทุกคน'), `<p><a class="btn" href="teams.html">${t('Bring a team', 'พาทีมมาพัก')}</a></p>`)}
  ${daily(5, t('Friday belongs to the river', 'วันศุกร์เป็นของแม่น้ำ'), t('Take a boat along the Chao Phraya and get to Wat Arun before sunset. Its towers are covered in pieces of old porcelain.', 'ล่องเรือแม่น้ำเจ้าพระยา ไปให้ถึงวัดอรุณก่อนพระอาทิตย์ตก พระปรางค์ประดับด้วยเศษกระเบื้องเคลือบโบราณ'), `<p><a class="btn" href="travel.html#wat-arun">${t('See the way to Wat Arun', 'ดูเส้นทางไปวัดอรุณ')}</a></p>`)}
  ${daily(6, t('By Saturday it feels like home', 'ถึงวันเสาร์ ที่นี่ก็เหมือนบ้าน'), t('On the full moon of Loy Krathong, people float candles on the water and let the old year go. Some guests leave after a night. Some stay for a year.', 'คืนวันเพ็ญลอยกระทง ผู้คนลอยแสงเทียนไปกับสายน้ำ แขกบางคนพักคืนเดียว บางคนอยู่เป็นปี'), `<p><a class="btn" href="book.html">${t('Book your stay', 'จองที่พัก')}</a></p>`)}
  <div class="road" aria-hidden="true"></div>${tuktuk()}
  <nav class="stops" aria-label="${t('Days of the story', 'วันในเรื่อง')}"><button type="button" data-go="0">${t('Start', 'เริ่ม')}</button>${names.map((n, i) => `<button type="button" class="${DAYS[i]}" data-go="${i + 1}" aria-label="${n}"><span>${t(n.slice(0, 3), ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'][i])}</span></button>`).join('')}<a href="#nights">${t('Skip', 'ข้าม')}</a></nav>
</div></section>

<section class="band sat" id="nights">${lotusRow}<div class="wrap split">
  <div class="stack">
    <h2>${t('How many flowers will you need?', 'คุณจะใช้ดอกไม้กี่ดอก')}</h2>
    <p class="lead">${t('In Thailand a guest is welcomed with a phuang malai, a garland of jasmine. Yours gets one flower for every night, in the colour of that day.', 'คนไทยต้อนรับแขกด้วยพวงมาลัย พวงมาลัยของคุณจะมีดอกไม้หนึ่งดอกต่อหนึ่งคืน ตามสีประจำวัน')}</p>
    <p class="big" data-len-text aria-live="polite">${t('7 nights', '7 คืน')}</p>
    <label for="len">${t('Drag to choose how long you’ll stay', 'เลื่อนเพื่อเลือกจำนวนคืน')}</label>
    <input type="range" id="len" min="0" max="21" value="6">
    <p data-len-note></p>
    <fieldset class="chips"><legend>${t('Where you’ll sleep', 'ห้องที่จะพัก')}</legend>${Object.entries(roomNames(t)).map(([k, n], i) => `<label><input type="radio" name="len-room" value="${k}"${i === 3 ? ' checked' : ''}><span>${n}</span></label>`).join('')}</fieldset>
    <p class="cost" data-len-cost></p>
    <p class="actions"><button class="btn" type="button" data-len-book>${t('Book this stay', 'จองตามนี้')}</button></p>
  </div>
  <canvas class="malai" data-malai role="img" aria-label="${t('A flower garland with one flower for each night', 'พวงมาลัย หนึ่งดอกต่อหนึ่งคืน')}"></canvas>
</div></section>

<section class="band rooms fri" id="rooms">${lotusRow}<div class="wrap">
  <div class="intro"><h2>${t('Four doors, four ways to sleep', 'สี่บานประตู สี่แบบห้องพัก')}</h2><p class="lead">${t('Behind each one is a real photo from the hostel. Rooms differ a little, so tell us if you need a desk or a balcony. Breakfast is free with every one.', 'หลังประตูคือภาพถ่ายห้องจริง แต่ละห้องต่างกันเล็กน้อย หากต้องการโต๊ะหรือระเบียง บอกเราได้ ทุกห้องรวมอาหารเช้าฟรี')}</p></div>
  <div class="doors">${roomFacts(t).map(([k, [first, ...more], p, facts]) => `
    <article class="room"><div class="door" data-door>${photo(t, first, { more, extra: `<span class="count" aria-hidden="true">${t(more.length ? `${more.length + 1} photos` : '1 photo', `${more.length + 1} ภาพ`)}</span>` })}${leaves}</div>
      <div class="about"><h3>${roomNames(t)[k]}</h3><p>${p}</p><p class="facts">${facts}</p><p class="cost" data-price="${k}"></p><p><button class="btn" type="button" data-room="${k}">${t('Choose this room', 'เลือกห้องนี้')}</button></p></div></article>`).join('')}
  </div>
</div></section>

<section class="band sun" id="look">${lotusRow}<div class="wrap">
  <div class="intro"><h2>${t('Come in and look around', 'เชิญเข้ามาดูข้างใน')}</h2><p class="lead">${t('From the street up to a balcony. These are real photos of the hostel. Tap one to see it larger.', 'จากถนนหน้าตึกขึ้นไปถึงระเบียงห้อง ภาพถ่ายจริงทั้งหมด แตะเพื่อดูภาพใหญ่')}</p></div>
  ${album(t, 'walk', [['front', t('Look for the blue awning', 'มองหากันสาดสีน้ำเงิน')], ['entrance', t('Come in here', 'เข้าทางนี้')], ['food', t('Rice, basil, egg', 'กะเพราไข่ดาว')], ['terrace-front', t('Sit on the terrace', 'นั่งเล่นที่ระเบียง')], ['balcony', t('A balcony room', 'ห้องมีระเบียง')], ['view', t('And the view', 'และวิว')]], '(max-width: 48rem) 92vw, 46vw', ['skyline', 'terrace'])}
</div></section>

<section class="band" id="out"><div class="wrap">
  <div class="intro"><h2>${t('From our door to the rest of Thailand', 'จากหน้าประตูเรา ไปทั่วเมืองไทย')}</h2><p class="lead">${t(`Temples, markets, islands and forests. We’ve written out the way to ${places.length} of them, one train at a time.`, `วัด ตลาด เกาะ และป่า เราเขียนเส้นทางไว้ ${places.length} แห่ง ทีละขบวน`)}</p></div>
  <div class="spots four">${['wat-arun', 'chinatown', 'ayutthaya', 'phi-phi'].map((id, i) => card(places.find((p) => p.id === id), t, i)).join('')}</div>
  <p class="actions after"><a class="btn" href="travel.html">${t(`See all ${places.length} places`, `ดูทั้ง ${places.length} แห่ง`)}</a></p>
</div></section>

<section class="paths" aria-label="${t('Why are you coming?', 'คุณมาทำอะไร')}">
  <a class="path tue" href="treatment.html">${icon(a.g(0, -8, a.lotus(1.5)), '-80 -104 160 112')}<h2>${t('For treatment', 'มารักษาตัว')}</h2><p>${t('A quiet room before and after hospital, with a bed for whoever comes with you.', 'ห้องเงียบ ๆ ก่อนและหลังไปโรงพยาบาล มีที่นอนให้คนที่มาด้วย')}</p></a>
  <a class="path mon" href="travel.html">${icon(a.g(-42, 0, a.giant('#2f9e62', C.blue, C.blue2)) + a.g(46, 0, a.giant(C.white, C.leaf, C.leaf2), 0.82), '-116 -372 232 376')}<h2>${t('For a holiday', 'มาเที่ยว')}</h2><p>${t('Fifteen kilometres from the airport and a train ride from the river. See where to go, and how to get there.', 'ห่างสนามบิน 15 กม. นั่งรถไฟฟ้าต่อไปถึงแม่น้ำ ดูที่เที่ยวพร้อมเส้นทาง')}</p></a>
  <a class="path wed" href="teams.html">${icon(a.g(0, 0, a.sala()), '-222 -420 444 424')}<h2>${t('With a team', 'มากับทีม')}</h2><p>${t('Seminars, training, projects and staff trips. Tell us how many, and we will do the counting.', 'สัมมนา อบรม โครงการ หรือเที่ยวบริษัท บอกจำนวนคน ที่เหลือเราคำนวณให้')}</p></a>
</section>

<section class="band" id="words"><div class="wrap">
  <div class="intro"><h2>${t('Five words that open doors', 'ห้าคำที่เปิดทุกประตู')}</h2><p class="lead">${t('Tap one to see when to use it. End with khrap if you’re a man and kha if you’re a woman.', 'แตะเพื่อดูวิธีใช้ ลงท้ายด้วยครับหรือค่ะ')}</p></div>
  <div class="words">${[['สวัสดี', 'sa-wat-dee', t('Hello, and goodbye', 'ทักทายและบอกลา'), t('Say it with your palms pressed together at your chest. This is a wai. If someone gives you one, give one back.', 'พูดพร้อมพนมมือไหว้ที่อก เมื่อมีคนไหว้ ให้รับไหว้')], ['ขอบคุณ', 'khop khun', t('Thank you', 'แสดงความขอบคุณ'), t('Use it everywhere: for the driver, the noodle seller and whoever holds the door.', 'ใช้ได้ทุกที่ ทั้งกับคนขับรถ คนขายก๋วยเตี๋ยว และคนที่เปิดประตูให้')], ['อร่อย', 'a-roi', t('Delicious', 'ชมอาหาร'), t('The best tip a cook can get. Say it twice for a second helping.', 'คำชมที่แม่ครัวชอบที่สุด พูดสองครั้งอาจได้เพิ่มอีกจาน')], ['เท่าไร', 'thao-rai', t('How much?', 'ถามราคา'), t('For markets and motorbike taxis. Ask before you ride, and smile while you ask.', 'ใช้ที่ตลาดและกับวินมอเตอร์ไซค์ ถามก่อนขึ้น และยิ้มไปด้วย')], ['ไม่เป็นไร', 'mai pen rai', t('It’s all right', 'ไม่ต้องกังวล'), t('For spilled coffee, late trains and sudden rain. You will hear it every day.', 'ใช้ตอนกาแฟหก รถไฟมาช้า หรือฝนตกกะทันหัน')]].map(([th, say, en, use], i) => `<button type="button" class="word ${DAYS[(i + 1) % 7]}" aria-expanded="${i === 0}" data-word="${th}"><span class="th" lang="th">${th}</span><b>${say}</b><span>${en}</span><span class="use">${use}</span></button>`).join('')}</div>
</div></section>

<section class="band place mon" id="place">${lotusRow}<div class="wrap">
  <h2>${t('Good to know before you come', 'ข้อมูลก่อนเข้าพัก')}</h2>
  <div class="pairs">${[
    [t('Arriving and leaving', 'มาถึงและเดินทางกลับ'), [['checkIn', t('Check-in', 'เช็กอิน')], ['checkOut', t('Check-out', 'เช็กเอาต์')], ['reception', t('Front desk', 'แผนกต้อนรับ')], [t('Your bags', 'กระเป๋า'), t('Leave them with us before check-in or after check-out', 'ฝากไว้กับเราได้ก่อนเช็กอินและหลังเช็กเอาต์')], ['pickup', t('Airport car', 'รถรับจากสนามบิน')], ['payment', t('Payment', 'การชำระเงิน')], ['cancel', t('Cancelling', 'การยกเลิก')]]],
    [t('Free with your room', 'รวมอยู่ในค่าห้อง'), [[t('Breakfast', 'อาหารเช้า'), t('Every morning, however long you stay', 'ทุกเช้า ไม่ว่าจะพักนานแค่ไหน')], [t('Wi-Fi', 'Wi-Fi'), t('In every room. The password is on the card in your room.', 'มีทุกห้อง รหัสอยู่บนการ์ดในห้อง')], [t('Towels', 'ผ้าเช็ดตัว'), t('Towels, bed linen and toiletries', 'ผ้าเช็ดตัว ผ้าปูที่นอน และของใช้ในห้องน้ำ')], [t('Cleaning', 'ทำความสะอาด'), t('Every day', 'ทุกวัน')], [t('Television', 'ทีวี'), t('Flat screen with cable channels', 'จอแบน มีช่องเคเบิล')]]],
    [t('In the house', 'ในบ้านของเรา'), [[t('Length of stay', 'ระยะเวลาพัก'), t('One night to a year, or longer', 'ตั้งแต่ 1 คืนถึง 1 ปี หรือนานกว่านั้น')], [t('Laundry', 'ซักผ้า'), t('Two coin washing machines by the terrace', 'เครื่องซักผ้าหยอดเหรียญสองเครื่อง ใกล้ระเบียง')], [t('Kitchen things', 'ของใช้ในครัว'), t('A microwave, dishes and cutlery you can use', 'มีไมโครเวฟ จาน และช้อนส้อมให้ใช้')], ['languages', t('We speak', 'เราพูดภาษา')], [t('Safety', 'ความปลอดภัย'), t('CCTV in the shared areas, and fire extinguishers', 'กล้องวงจรปิดในพื้นที่ส่วนกลาง และถังดับเพลิง')], ['parking', t('Parking', 'ที่จอดรถ')]]],
    [t('House rules', 'กติกาของบ้าน'), [['children', t('Children', 'เด็ก')], ['extraBeds', t('Extra beds', 'เตียงเสริม')], ['age', t('Age', 'อายุ')], [t('ID', 'เอกสาร'), t('Bring your passport, or your Thai ID card', 'นำหนังสือเดินทางหรือบัตรประชาชนมาด้วย')], [t('Smoking', 'สูบบุหรี่'), t('Not allowed anywhere in the hostel', 'ห้ามสูบทั้งอาคาร')], ['pets', t('Pets and parties', 'สัตว์เลี้ยงและปาร์ตี้')]]],
  ].map(([h, rows]) => `<div><h3>${h}</h3><dl>${rows.map(([a, b]) => (b && !(a in c) ? [a, b] : c[a] ? [b, t(...c[a])] : null)).filter(Boolean).map(([q, v]) => `<div><dt>${q}</dt><dd>${v}</dd></div>`).join('')}</dl></div>`).join('')}</div>
  <p class="shoes">${t('One Thai custom to remember: at a temple or in someone’s home, leave your shoes at the door.', 'ธรรมเนียมไทยข้อหนึ่งที่ควรจำ เข้าวัดหรือบ้านคนไทย ถอดรองเท้าที่ประตู')}</p>
  ${album(t, 'shots three', [['terrace-tables'], ['bathroom'], ['lobby']], '(max-width: 48rem) 46vw, 30vw')}
</div></section>` };
  },

  'getting-here.html': (t, c) => {
    const step = (cls, where, what, facts) => `<li class="${cls}"><h3>${where}</h3><p>${what}</p>${facts ? `<p class="facts">${facts}</p>` : ''}</li>`;
    const last = [step('walk', t('Walk to Palace Hostel', 'เดินมา Palace Hostel'), t('Follow Soi Sukhumvit 101 to number 589. With heavy bags, take a motorbike taxi or a taxi and show the driver our address.', 'เดินตามซอยสุขุมวิท 101 มาที่เลขที่ 589 หากมีกระเป๋าหนัก นั่งวินมอเตอร์ไซค์หรือแท็กซี่ แล้วแสดงที่อยู่ให้คนขับ'), t('About 12 minutes on foot', 'เดินราว 12 นาที'))];
    const taxiEnd = step('home', t('Stop at number 589', 'ลงที่เลขที่ 589'), t('Look for the dark grey building with white balconies and a blue awning.', 'มองหาตึกสีเทาเข้ม ระเบียงสีขาว กันสาดสีน้ำเงิน'), '');
    const route = (id, head, sum, steps) => `<section class="route" data-route="${id}" aria-label="${head}"><p class="dist">${sum}</p><ol>${steps.join('')}</ol></section>`;
    const stop = (x, y, name, side = 1, big = 0) => `<circle cx="${x}" cy="${y}" r="${big ? 9 : 6.5}" class="stop"/><text x="${x + side * (big ? 16 : 13)}" y="${y + 5}" text-anchor="${side > 0 ? 'start' : 'end'}"${big ? ' class="b"' : ''}>${name}</text>`;
    return {
      title: t('From the airport to Palace Hostel', 'จากสนามบินถึง Palace Hostel'),
      desc: t('Step-by-step routes from Suvarnabhumi (BKK) and Don Mueang (DMK) airports to Palace Hostel on Soi Sukhumvit 101, by taxi or by train.', 'เส้นทางทีละขั้นจากสนามบินสุวรรณภูมิและดอนเมืองมา Palace Hostel ซอยสุขุมวิท 101'),
      body: `
<section class="band top sun">${lotusRow}<div class="wrap way">
  <div class="stack">
    <h1>${t('From the airport to your bed', 'จากสนามบินถึงเตียงของคุณ')}</h1>
    <fieldset class="chips"><legend>${t('Where do you land?', 'ลงเครื่องที่ไหน')}</legend><label><input type="radio" name="port" value="bkk" id="p-bkk" checked><span>${t('Suvarnabhumi (BKK)', 'สุวรรณภูมิ (BKK)')}</span></label><label><input type="radio" name="port" value="dmk" id="p-dmk"><span>${t('Don Mueang (DMK)', 'ดอนเมือง (DMK)')}</span></label></fieldset>
    <fieldset class="chips"><legend>${t('How would you like to travel?', 'อยากเดินทางแบบไหน')}</legend><label><input type="radio" name="mode" value="taxi" id="m-taxi" checked><span>${t('Taxi, the easiest', 'แท็กซี่ ง่ายที่สุด')}</span></label><label><input type="radio" name="mode" value="train" id="m-train"><span>${t('Train, the cheapest', 'รถไฟฟ้า ถูกที่สุด')}</span></label></fieldset>
    <div class="land"><label for="land">${t('What time do you land?', 'ลงเครื่องกี่โมง')}</label><input type="time" id="land" value="14:00"><p data-land role="status"></p></div>
  </div>
  <figure class="map"><svg viewBox="0 0 450 440" role="img" aria-label="${t('Simple route map. Not to scale.', 'แผนผังเส้นทางอย่างง่าย ไม่ตามมาตราส่วน')}">
    <g class="lines"><path data-line="dmk-bus" d="M70 62C66 92 84 108 104 130" class="bus"/><path data-line="bts-north" d="M104 130L140 198" class="bts"/><path data-line="bts" d="M140 198L152 238L218 292L272 346" class="bts"/><path data-line="arl" d="M384 264C300 264 250 198 140 198" class="arl"/><path data-line="walk" d="M272 346L312 392" class="foot"/>
    <path data-line="bkk-taxi" d="M384 264C396 350 372 390 312 392" class="cab"/><path data-line="dmk-taxi" d="M70 62C250 62 300 190 312 392" class="cab"/></g>
    <g class="names">${stop(104, 130, t('Mo Chit', 'หมอชิต'), 1)}${stop(140, 198, t('Phaya Thai', 'พญาไท'), -1)}${stop(152, 238, t('Siam', 'สยาม'), -1)}${stop(218, 292, t('Asok', 'อโศก'), -1)}${stop(272, 346, t('Punnawithi', 'ปุณณวิถี'), -1)}<circle cx="70" cy="62" r="10" class="stop"/><text x="50" y="36" class="b">${t('Don Mueang Airport', 'สนามบินดอนเมือง')}</text><circle cx="384" cy="264" r="10" class="stop"/><text x="442" y="216" text-anchor="end" class="b">${t('Suvarnabhumi', 'สนามบิน')}</text><text x="442" y="239" text-anchor="end" class="b">${t('Airport', 'สุวรรณภูมิ')}</text></g>
    <g transform="translate(312 394)"><path d="M-17 0V-24L0-40L17-24V0Z" class="house"/></g><text x="312" y="424" text-anchor="middle" class="b">Palace Hostel</text>
    <g class="mover"><circle r="16"/><path d="M-8 4V-6Q0-11 8-6V4ZM-5 8h2M3 8h2"/></g></svg><figcaption>${t('A simple plan, not to scale', 'แผนผังอย่างง่าย ไม่ตามมาตราส่วน')}</figcaption></figure>
</div></section>
<section class="band"><div class="wrap way">
  <div class="routes">
    <h2 data-route-title>${t('Your steps', 'ขั้นตอนของคุณ')}</h2><p>${t('Tick each step as you go. Your phone keeps your place.', 'ติ๊กแต่ละขั้นเมื่อผ่านแล้ว โทรศัพท์จะจำตำแหน่งให้')}</p>
    ${route('bkk-taxi', t('Suvarnabhumi by taxi', 'สุวรรณภูมิ โดยแท็กซี่'), t('About 15 km. Usually 20 to 40 minutes.', 'ราว 15 กม. ปกติ 20 ถึง 40 นาที'), [
      step('air', t('Go down to level 1', 'ลงไปชั้น 1'), t('Follow the signs for Public Taxi. The queue is outside, between gates 4 and 7. Ignore anyone who offers you a car inside the hall.', 'ตามป้าย Public Taxi แถวอยู่ด้านนอกระหว่างประตู 4 ถึง 7 อย่าไปกับคนที่มาเสนอรถในอาคาร'), ''),
      step('cab', t('Take a ticket from the machine', 'กดบัตรคิวจากตู้'), t('It shows a lane number. Your taxi is waiting there.', 'บัตรจะบอกหมายเลขช่องที่รถจอดรอ'), ''),
      step('cab', t('Show the driver our address', 'แสดงที่อยู่ให้คนขับ'), t('Use the Thai address on this page, and ask for the meter: “meter, khrap” or “meter, kha”.', 'ใช้ที่อยู่ภาษาไทยในหน้านี้ และขอให้กดมิเตอร์'), t('Meter from 35 baht, plus a 50 baht airport fee and any tolls', 'มิเตอร์เริ่ม 35 บาท บวกค่าธรรมเนียมสนามบิน 50 บาท และค่าทางด่วน')), taxiEnd])}
    ${route('bkk-train', t('Suvarnabhumi by train', 'สุวรรณภูมิ โดยรถไฟฟ้า'), t('About an hour and a half. Roughly 62 to 110 baht each.', 'ราวหนึ่งชั่วโมงครึ่ง คนละประมาณ 62 ถึง 110 บาท'), [
      step('air', t('Go down to the Airport Rail Link', 'ลงไปที่แอร์พอร์ต เรล ลิงก์'), t('It’s in the basement. Buy a token to Phaya Thai, the last stop.', 'อยู่ชั้นใต้ดิน ซื้อเหรียญไปพญาไท สถานีสุดท้าย'), t('45 baht, about 30 minutes. Trains run from about 5:30 am to midnight.', '45 บาท ราว 30 นาที เปิดประมาณ 05.30 น. ถึงเที่ยงคืน')),
      step('arl', t('Change at Phaya Thai', 'เปลี่ยนขบวนที่พญาไท'), t('Walk over the footbridge to the BTS and buy a new ticket to Punnawithi. The two trains don’t share tickets.', 'เดินข้ามสะพานเชื่อมไป BTS แล้วซื้อตั๋วใหม่ไปปุณณวิถี ตั๋วสองระบบใช้ร่วมกันไม่ได้'), t('17 to 65 baht by distance', '17 ถึง 65 บาทตามระยะทาง')),
      step('bts', t('Ride to Punnawithi, station E11', 'นั่งไปปุณณวิถี สถานี E11'), t('Take the light green Sukhumvit Line towards Kheha. You stay on the same train.', 'สายสุขุมวิทสีเขียวอ่อน มุ่งหน้าเคหะฯ ไม่ต้องเปลี่ยนขบวน'), t('About 30 minutes', 'ราว 30 นาที')), ...last])}
    ${route('dmk-taxi', t('Don Mueang by taxi', 'ดอนเมือง โดยแท็กซี่'), t('Right across the city. Allow 45 to 90 minutes, longer at rush hour.', 'ข้ามเมืองพอดี เผื่อเวลา 45 ถึง 90 นาที ช่วงเร่งด่วนนานกว่านี้'), [
      step('air', t('Find the official taxi counter', 'ไปที่จุดเรียกแท็กซี่ทางการ'), t('Follow the Taxi signs from arrivals and take a queue ticket.', 'ตามป้าย Taxi จากผู้โดยสารขาเข้า แล้วรับบัตรคิว'), ''),
      step('cab', t('Show the driver our address', 'แสดงที่อยู่ให้คนขับ'), t('Use the Thai address on this page and ask for the meter. The expressway is quicker, and you pay the tolls.', 'ใช้ที่อยู่ภาษาไทยในหน้านี้ ขอให้กดมิเตอร์ ขึ้นทางด่วนจะเร็วกว่า โดยผู้โดยสารจ่ายค่าผ่านทาง'), t('Meter from 35 baht, plus an airport fee and tolls', 'มิเตอร์เริ่ม 35 บาท บวกค่าธรรมเนียมสนามบินและค่าทางด่วน')), taxiEnd])}
    ${route('dmk-train', t('Don Mueang by bus and train', 'ดอนเมือง โดยรถบัสและรถไฟฟ้า'), t('About an hour and a half to two hours. Roughly 47 to 95 baht each.', 'ราวหนึ่งชั่วโมงครึ่งถึงสองชั่วโมง คนละประมาณ 47 ถึง 95 บาท'), [
      step('air', t('Catch the A1 bus outside arrivals', 'ขึ้นรถบัส A1 หน้าอาคารผู้โดยสาร'), t('It stops outside the terminal doors. Pay on board and ride to BTS Mo Chit.', 'จอดหน้าประตูอาคาร จ่ายเงินบนรถ แล้วลงที่ BTS หมอชิต'), t('30 baht. Runs from about 6 am to midnight.', '30 บาท ให้บริการประมาณ 06.00 น. ถึงเที่ยงคืน')),
      step('bts', t('Take the BTS from Mo Chit to Punnawithi', 'นั่ง BTS จากหมอชิตไปปุณณวิถี'), t('Take the light green Sukhumvit Line towards Kheha. You don’t need to change.', 'สายสุขุมวิทสีเขียวอ่อน มุ่งหน้าเคหะฯ ไม่ต้องเปลี่ยนขบวน'), t('17 to 65 baht, about 45 minutes', '17 ถึง 65 บาท ราว 45 นาที')), ...last])}
    <p class="small">${t('Fares and times are a guide, checked in December 2026. New BTS fares of 17 to 45 baht are expected from 1 January 2027. Trains can be disrupted, so look at the signs at the station.', 'ค่าโดยสารและเวลาเป็นค่าประมาณ ตรวจสอบเมื่อธันวาคม 2569 คาดว่า BTS จะใช้ค่าโดยสารใหม่ 17 ถึง 45 บาทตั้งแต่ 1 มกราคม 2570 โปรดดูประกาศที่สถานี')}</p>
  </div>
  <div class="driver" id="driver">
    <p class="addr" lang="th">พาเลส โฮสเทล<br>589 ซอยสุขุมวิท 101<br>(ปุณณวิถี 17)<br>แขวงบางจาก เขตพระโขนง<br>กรุงเทพฯ 10260</p>
    <p lang="en">Palace Hostel, 589 Soi Sukhumvit 101 (Punnawithi 17), Bang Chak, Phra Khanong, Bangkok 10260</p>
    <p class="actions"><button class="btn" type="button" data-driver>${t('Show the driver', 'แสดงให้คนขับดู')}</button><button class="btn line" type="button" data-copy-address>${t('Copy the address', 'คัดลอกที่อยู่')}</button></p>
    <p><a data-gmap target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&amp;origin=Suvarnabhumi+Airport&amp;destination=Palace+Hostel+589+Soi+Sukhumvit+101+Bangkok&amp;travelmode=driving">${t('Open this route in Google Maps', 'เปิดเส้นทางนี้ใน Google Maps')}</a></p>
    <p>${t('Lost? Call us:', 'หลงทาง โทรหาเรา:')} <a href="tel:+66948085005">+66 94 808 5005</a></p>
  </div>
</div></section>
<section class="band thu" id="here">${lotusRow}<div class="wrap split top-align">
  <div class="stack"><h2>${t('You’re here when you see this', 'เห็นตึกนี้ ถึงแล้ว')}</h2>
    <p class="lead">${t('A dark grey building, five floors high, with white balconies and a blue awning. The way in is under the white sign.', 'ตึกสีเทาเข้มสูงห้าชั้น ระเบียงสีขาว กันสาดสีน้ำเงิน ทางเข้าอยู่ใต้ป้ายสีขาว')}</p>
    ${c.pickup ? `<h3 class="gap">${t('Would you like to be met?', 'อยากให้มีรถไปรับไหม')}</h3><p>${t('We can arrange a car from the airport for around 700 baht. Send us your flight number before you fly, and we’ll confirm the price. A taxi with a meter usually costs less if you don’t mind the queue.', 'เราจัดรถไปรับที่สนามบินได้ ราคาราว 700 บาท ส่งหมายเลขเที่ยวบินมาก่อนขึ้นเครื่อง แล้วเราจะยืนยันราคาให้ หากไม่รีบ แท็กซี่มิเตอร์มักถูกกว่า')}</p>
    <p class="actions"><a class="btn" target="_blank" rel="noopener" href="https://wa.me/${c.whatsapp}?text=${encodeURIComponent((t.raw || t)('Hello Palace Hostel. Can a car meet me at the airport? My flight is: ', 'สวัสดี Palace Hostel อยากให้มีรถไปรับที่สนามบิน เที่ยวบินคือ '))}">${t('Ask for a car on WhatsApp', 'ขอรถทาง WhatsApp')}</a></p>` : ''}
    <h3 class="gap">${t('Close to our door', 'ใกล้ประตูเรา')}</h3>
    <dl class="near">${[['190 m', t('Cash machine', 'ตู้ ATM')], ['530 m', t('Wat Dhammamongkol, a temple with a very tall pagoda', 'วัดธรรมมงคล มีเจดีย์สูงมาก')], ['570 m', t('Mini Big C, for snacks and toothpaste', 'มินิบิ๊กซี ซื้อของใช้และขนม')], ['600 m', t('BTS Punnawithi', 'BTS ปุณณวิถี')], ['810 m', t('101 The Third Place, a mall with food and shops', '101 เดอะเธิร์ดเพลส ห้างร้านและของกิน')]].map(([d, n]) => `<div><dt>${t(d, d.replace('m', 'ม.'))}</dt><dd>${n}</dd></div>`).join('')}</dl>
    <p class="small">${t('Distances are in a straight line. The walk is a little longer.', 'ระยะทางวัดเป็นเส้นตรง เดินจริงไกลกว่านี้เล็กน้อย')}</p></div>
  ${album(t, 'arrive', [['entrance'], ['street']], '(max-width: 56rem) 92vw, 46vw')}
</div></section>` };
  },

  'travel.html': (t) => {
    const group = (area, h, lead) => { const list = places.filter((p) => p.area === area); return `<section class="group" id="${area === 'day' ? 'day-trips' : area === 'far' ? 'further' : 'in-bangkok'}" data-group><div class="intro"><h2>${h}</h2><p class="lead">${lead}</p></div><div class="spots">${list.map((p, i) => card(p, t, i)).join('')}</div></section>`; };
    return {
      title: t('Places to see in Bangkok and Thailand, and how to get there', 'ที่เที่ยวกรุงเทพฯ และทั่วไทย พร้อมเส้นทาง'),
      desc: t(`${places.length} sights in Bangkok and across Thailand, each with a photo and step-by-step directions from Palace Hostel near BTS Punnawithi.`, `ที่เที่ยว ${places.length} แห่งในกรุงเทพฯ และทั่วไทย พร้อมภาพและเส้นทางจาก Palace Hostel ใกล้ BTS ปุณณวิถี`),
      body: `
<section class="band top sun">${lotusRow}<div class="wrap split top-align">
  <div class="stack"><h1>${t('Where shall we send you today?', 'วันนี้ไปไหนดี')}</h1>
    <p class="lead">${t(`${places.length} of the best-loved places in Bangkok and Thailand. Every route starts at our front door.`, `${places.length} สถานที่ยอดนิยมในกรุงเทพฯ และทั่วไทย ทุกเส้นทางเริ่มจากหน้าประตูเรา`)}</p>
    <form class="sift" data-sift role="search"><p class="field"><label for="s-word">${t('Look for a place', 'ค้นหาสถานที่')}</label><input type="search" id="s-word" autocomplete="off" placeholder="${t('Wat Arun, beach, market…', 'วัดอรุณ ทะเล ตลาด…')}"></p>
    <fieldset class="chips"><legend>${t('What do you feel like?', 'อยากไปแบบไหน')}</legend>${[['', t('Everything', 'ทั้งหมด')], ['temple', t('Temples', 'วัด')], ['food', t('Markets and food', 'ตลาดและของกิน')], ['sea', t('Beaches and islands', 'ทะเลและเกาะ')], ['green', t('Parks and nature', 'สวนและธรรมชาติ')], ['past', t('History', 'ประวัติศาสตร์')], ['city', t('City life', 'ชีวิตในเมือง')]].map(([v, l], i) => `<label><input type="radio" name="kind" value="${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset><p role="status" data-found></p></form>
    <p class="actions jumps"><a class="btn line" href="#in-bangkok">${t('Bangkok', 'กรุงเทพฯ')}</a><a class="btn line" href="#day-trips">${t('Short trips', 'ทริปใกล้ ๆ')}</a><a class="btn line" href="#further">${t('Across Thailand', 'ทั่วไทย')}</a></p></div>
  ${atlas(t, true)}
</div></section>
<div class="band groups"><div class="wrap">
  ${group('bangkok', t('In Bangkok', 'ในกรุงเทพฯ'), t('Most of these are one or two trains away. Buy a new ticket when you change between the BTS and the MRT.', 'ส่วนใหญ่นั่งรถไฟฟ้าหนึ่งหรือสองต่อ เปลี่ยนระหว่าง BTS กับ MRT ต้องซื้อตั๋วใหม่'))}
  ${group('day', t('A day or a night away', 'ไปวันเดียว หรือค้างหนึ่งคืน'), t('Leave after breakfast and tell us when you’ll be back. We’re happy to help you find the right bus or train.', 'ออกหลังอาหารเช้าได้เลย ให้เราช่วยหารถบัสหรือรถไฟได้'))}
  ${group('far', t('Across Thailand', 'ทั่วไทย'), t('Mountains in the north, islands in the south. Travel light and come back to us before your flight home.', 'ภูเขาทางเหนือ เกาะทางใต้ เดินทางตัวเบา แล้วกลับมาพักกับเราก่อนบินกลับ'))}
  <p class="lead" data-none hidden>${t('Nothing matches that. Try another word, or choose Everything.', 'ไม่พบสถานที่ ลองคำอื่น หรือเลือก ทั้งหมด')}</p>
  <div class="after stack narrow"><p>${t('Thailand has far more than this. The <a target="_blank" rel="noopener" href="https://www.tourismthailand.org/Destinations">Tourism Authority of Thailand</a> lists every province.', 'เมืองไทยยังมีอีกมาก ดูทุกจังหวัดได้ที่ <a target="_blank" rel="noopener" href="https://www.tourismthailand.org/Destinations">การท่องเที่ยวแห่งประเทศไทย</a>')}</p>
  <p class="small">${t('Times are from our door on an ordinary day, checked in December 2026. Opening days, boats and buses change, so check before a long trip. We’ve left out places near the land border with Cambodia. See your government’s travel advice before going there. The photos are from Wikimedia Commons, cropped to fit. The photographer and licence are under each one.', 'เวลานับจากหน้าประตูเราในวันปกติ ตรวจสอบเมื่อธันวาคม 2569 วันเปิด เรือ และรถอาจเปลี่ยน โปรดเช็กก่อนเดินทางไกล เราไม่ได้ใส่สถานที่ใกล้ชายแดนไทย-กัมพูชา โปรดดูคำแนะนำการเดินทางก่อนไป ภาพจาก Wikimedia Commons ตัดขอบให้พอดี ชื่อช่างภาพและสัญญาอนุญาตอยู่ใต้ภาพ')}</p>
  <p class="actions"><a class="btn" href="book.html">${t('Book your stay', 'จองที่พัก')}</a></p></div>
</div></div>` };
  },

  'treatment.html': (t, c) => ({
    title: t('Coming to Bangkok for treatment', 'มารักษาตัวที่กรุงเทพฯ'),
    desc: t('Low-cost rooms in Bangkok for patients and the people who travel with them, with agreements with several hospitals and breakfast included.', 'ห้องพักราคาประหยัดสำหรับผู้ป่วยและผู้ดูแล มีข้อตกลงกับโรงพยาบาลหลายแห่ง รวมอาหารเช้า'),
    body: `
<section class="hero tue">${lotusRow}<div class="wrap split"><div class="stack"><h1>${t('A home to come back to after hospital', 'บ้านให้กลับมา หลังไปโรงพยาบาล')}</h1>
  <p class="lead">${t('We have signed agreements with several hospitals, so we may be able to arrange a discount on your treatment. Stay close by for the check-up, the operation and the weeks after.', 'เรามีข้อตกลงกับโรงพยาบาลหลายแห่ง จึงอาจช่วยขอส่วนลดค่ารักษาให้คุณได้ พักกับเราตั้งแต่วันตรวจ วันผ่าตัด จนถึงช่วงพักฟื้น')}</p>
  <p class="actions"><a class="btn" href="#ask">${t('Ask about your hospital', 'สอบถามเรื่องโรงพยาบาล')}</a></p></div>${scenes.doctor}</div></section>
<section class="band"><div class="wrap">
  <h2>${t('How the discount works', 'ขั้นตอนขอส่วนลด')}</h2>
  <ol class="string"><li><h3>${t('Tell us the hospital', 'บอกชื่อโรงพยาบาล')}</h3><p>${t('And roughly when you’re coming. You don’t need to tell us your illness.', 'และช่วงเวลาที่จะมา ไม่จำเป็นต้องบอกอาการป่วย')}</p></li><li><h3>${t('We check with them', 'เราตรวจสอบให้')}</h3><p>${t('If it’s one of our partners, we ask what they can offer you. The hospital decides.', 'หากเป็นพันธมิตรของเรา เราจะสอบถามส่วนลดให้ โดยโรงพยาบาลเป็นผู้พิจารณา')}</p></li><li><h3>${t('You book your room', 'คุณจองห้อง')}</h3><p>${t('For as many nights as your doctor suggests. You can stay longer if plans change.', 'ตามจำนวนคืนที่แพทย์แนะนำ และพักต่อได้หากแผนเปลี่ยน')}</p></li></ol>
  ${c.hospitals.length ? `<h3>${t('Our partner hospitals', 'โรงพยาบาลพันธมิตร')}</h3><ul class="plain">${c.hospitals.map((h) => `<li>${h}</li>`).join('')}</ul>` : ''}
</div></section>
<section class="band fri">${lotusRow}<div class="wrap split top-align"><div class="stack"><h2>${t('What helps while you recover', 'สิ่งที่ช่วยระหว่างพักฟื้น')}</h2>
  <ul class="ticks"><li>${t('A bed for the person who comes with you, in the same room', 'มีที่นอนให้คนที่มาด้วยในห้องเดียวกัน')}</li><li>${t('A small fridge in private rooms, for medicine that must stay cold', 'ห้องส่วนตัวมีตู้เย็นเล็ก สำหรับยาที่ต้องแช่เย็น')}</li><li>${t('Breakfast every morning, so you can take pills with food', 'อาหารเช้าทุกวัน กินยาหลังอาหารได้สะดวก')}</li>${c.languages ? `<li>${t('A front desk that speaks', 'แผนกต้อนรับพูดภาษา')}${t(' ', '')}${t(...c.languages)}</li>` : ''}</ul>
  <p>${t('If stairs are hard for you, tell us before you book, so we can say honestly whether we have a room that suits you.', 'หากขึ้นลงบันไดลำบาก แจ้งเราก่อนจอง เราจะบอกตามจริงว่ามีห้องที่เหมาะหรือไม่')}</p>
  <div class="panel stack"><h2>${t('In an emergency, call 1669', 'เหตุฉุกเฉิน โทร 1669')}</h2><p>${t(`It’s the ambulance number everywhere in Thailand. Then call us on ${phoneText(c.phone)}, and we’ll help you explain in Thai.`, `หมายเลขรถพยาบาลทั่วประเทศไทย จากนั้นโทรหาเราที่ ${phoneText(c.phone)}`)}</p><p><a class="btn" href="#hospitals">${t('Hospitals near us', 'โรงพยาบาลใกล้เรา')}</a></p></div></div>
  <div class="stack">${album(t, 'one', [['triple-beds', t('The triple room: a double bed for you, a single for whoever comes along', 'ห้องสำหรับ 3 คน มีเตียงใหญ่และเตียงเดี่ยวให้คนที่มาด้วย')], ['double-desk'], ['bathroom-tall']], '(max-width: 56rem) 92vw, 46vw')}</div></div></section>
<section class="band" id="hospitals"><div class="wrap">
  <div class="split top-align hosp-top"><div class="stack"><h2>${t('Hospitals in Bangkok, and the way from here', 'โรงพยาบาลในกรุงเทพฯ และเส้นทางจากเรา')}</h2><p class="lead">${t(`${hospitals.length} well-known hospitals, with the shortest trip first.`, `${hospitals.length} โรงพยาบาลที่รู้จักกันดี เรียงจากเวลาเดินทางสั้นที่สุด`)}</p><p>${t('This list helps you plan. It isn’t a list of our partners, so ask us which of them can offer you a discount.', 'รายชื่อนี้ช่วยวางแผน ไม่ใช่รายชื่อพันธมิตร สอบถามเราได้ว่าที่ไหนมีส่วนลด')}</p><p class="small">${t('Shuttle times change. Ask the hospital before your appointment, and allow extra time in the morning rush. The photos are from Wikimedia Commons, cropped to fit.', 'เวลารถรับส่งอาจเปลี่ยน โปรดสอบถามโรงพยาบาลก่อนวันนัด และเผื่อเวลาช่วงเช้า ภาพจาก Wikimedia Commons ตัดขอบให้พอดี')}</p></div>${atlas(t)}</div>
  <div class="spots">${hospitals.map((h, i) => card(h, t, i)).join('')}</div>
</div></section>
<section class="band thu" id="ask">${lotusRow}<div class="wrap narrow"><h2>${t('Ask about your hospital', 'สอบถามเรื่องโรงพยาบาล')}</h2>
  ${enquiry(t, 'treatment', `<div class="row">${field('a-hospital', t('Which hospital?', 'โรงพยาบาลไหน'), `<input id="a-hospital" placeholder="${t('Leave empty if you haven’t chosen', 'เว้นว่างได้หากยังไม่เลือก')}">`)}${field('a-when', t('When are you coming?', 'จะมาเมื่อไร'), '<input type="date" id="a-when">')}</div>${field('a-people', t('How many of you will stay?', 'พักกี่คน'), '<select id="a-people"><option>1</option><option selected>2</option><option>3</option><option>4</option><option>5</option><option>6</option></select>')}`, t('Send on WhatsApp', 'ส่งทาง WhatsApp'))}
  <p class="small">${t('Please don’t send medical records or test results here. Share those with the hospital only.', 'โปรดอย่าส่งประวัติการรักษาหรือผลตรวจที่นี่ ให้ส่งกับโรงพยาบาลโดยตรง')}</p></div></section>` }),

  'teams.html': (t) => ({
    title: t('Team trips, seminars and training', 'ทริปบริษัท สัมมนา และอบรม'),
    desc: t('Low-cost beds in Bangkok for company trips, seminars, training courses and project teams, with breakfast included.', 'ที่พักราคาประหยัดสำหรับทริปบริษัท สัมมนา อบรม และทีมโครงการ รวมอาหารเช้า'),
    body: `
<section class="hero thu">${lotusRow}<div class="wrap split"><div class="stack"><h1>${t('Bring the whole team', 'พามาทั้งทีม')}</h1><p class="lead">${t('For a staff holiday, a seminar, a training course, or a project that takes months. Everyone gets a bed and breakfast at a low price.', 'เที่ยวประจำปี สัมมนา อบรม หรือโครงการที่ใช้เวลาหลายเดือน ทุกคนมีเตียงและอาหารเช้าในราคาประหยัด')}</p><p class="actions"><a class="btn" href="#plan">${t('Plan the beds', 'วางแผนที่พัก')}</a></p></div>${scenes.team}</div></section>
<section class="band" id="plan"><div class="wrap"><div class="intro"><h2>${t('Plan the beds', 'วางแผนที่พัก')}</h2><p class="lead">${t('Move the sliders. We’ll work out the rooms and write the message for you.', 'เลื่อนเพื่อปรับจำนวน เราจะคำนวณห้องและเขียนข้อความให้')}</p></div>
  ${enquiry(t, 'team', `<div class="split top-align"><div class="stack">
    <p class="field"><label for="g-people">${t('People', 'จำนวนคน')} <output data-out="g-people">12</output></label><input type="range" id="g-people" min="4" max="60" value="12"></p>
    <p class="field"><label for="g-nights">${t('Nights', 'จำนวนคืน')} <output data-out="g-nights">3</output></label><input type="range" id="g-nights" min="1" max="60" value="3"></p>
    <p class="field"><label for="g-bunks">${t('How many are happy in bunks?', 'กี่คนที่นอนเตียงสองชั้นได้')} <output data-out="g-bunks">6</output></label><input type="range" id="g-bunks" min="0" max="12" value="6"></p>
    <fieldset class="chips"><legend>${t('What is the trip for?', 'มาทำอะไร')}</legend>${[['holiday', t('Holiday', 'เที่ยว')], ['seminar', t('Seminar', 'สัมมนา')], ['training', t('Training', 'อบรม')], ['project', t('Project', 'โครงการ')]].map(([v, l], i) => `<label><input type="radio" name="g-for" value="${l}" id="g-${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset>
    <fieldset class="chips"><legend>${t('Ask us about', 'อยากให้เราช่วยเรื่อง')}</legend>${[['meet', t('A room to meet in', 'ห้องประชุม')], ['ride', t('Airport transport', 'รถรับส่งสนามบิน')], ['meals', t('Lunch and dinner', 'มื้อกลางวันและเย็น')], ['bill', t('A company invoice', 'ใบแจ้งหนี้บริษัท')]].map(([v, l]) => `<label><input type="checkbox" name="g-need" value="${l}" id="g-${v}"><span>${l}</span></label>`).join('')}</fieldset></div>
    <div class="panel stack mon"><h3>${t('Your plan', 'แผนของคุณ')}</h3><div class="crowd" data-crowd aria-hidden="true"></div><p class="big" data-plan></p><p class="cost" data-plan-cost></p></div></div>
    <div class="row">${field('g-company', t('Company or group', 'บริษัทหรือกลุ่ม'), '<input id="g-company" autocomplete="organization">')}${field('g-when', t('Arriving around', 'มาถึงประมาณ'), '<input type="date" id="g-when">')}</div>`, t('Send on WhatsApp', 'ส่งทาง WhatsApp'))}
</div></section>
<section class="band wed">${lotusRow}<div class="wrap"><div class="intro"><h2>${t('Where your team sleeps and eats', 'ที่นอนและที่กินของทีม')}</h2><p class="lead">${t('Bunks in shared rooms, twins and doubles with their own door, and one long terrace for breakfast together.', 'เตียงสองชั้นในห้องรวม ห้องเตียงคู่และเตียงใหญ่แบบส่วนตัว และระเบียงยาวให้นั่งกินมื้อเช้าด้วยกัน')}</p></div>
  ${album(t, 'shots three', [['dorm-white'], ['twin-beds'], ['terrace-front']], '(max-width: 48rem) 46vw, 30vw')}
</div></section>` }),

  'book.html': (t) => ({
    title: t('Book your stay', 'จองที่พัก'),
    desc: t('Book a room at Palace Hostel, Bangkok, from one night to a year. Nothing to pay on this website.', 'จองห้องที่ Palace Hostel กรุงเทพฯ ตั้งแต่ 1 คืนถึง 1 ปี ไม่ต้องชำระเงินบนเว็บไซต์นี้'),
    body: `
<section class="book-top sat">${lotusRow}<div class="wrap"><h1>${t('Book your stay', 'จองที่พัก')}</h1><ol class="beads" aria-label="${t('Steps', 'ขั้นตอน')}">${[t('Dates', 'วันที่'), t('Room', 'ห้อง'), t('Letter', 'จดหมาย')].map((l, i) => `<li><button type="button" data-step="${i}">${l}</button></li>`).join('')}</ol></div></section>
<section class="band slim"><div class="wrap book">
  <form id="book" novalidate>
    <div class="pane" data-pane="0"><h2 tabindex="-1">${t('When are you coming?', 'จะมาเมื่อไร')}</h2>
      <div class="row">${field('b-in', t('Arrive', 'เข้าพัก'), `<input type="date" id="b-in"><span class="blank" aria-hidden="true">${t('Choose a day', 'เลือกวัน')}</span>`)}${field('b-out', t('Leave', 'ออก'), `<input type="date" id="b-out"><span class="blank" aria-hidden="true">${t('Choose a day', 'เลือกวัน')}</span>`)}</div>
      <div class="chips quicklen" role="group" aria-label="${t('Length of stay', 'ระยะเวลา')}">${[[1, t('1 night', '1 คืน')], [7, t('1 week', '1 สัปดาห์')], [30, t('1 month', '1 เดือน')], [90, t('3 months', '3 เดือน')], [365, t('1 year', '1 ปี')]].map(([n, l]) => `<button type="button" data-nights="${n}">${l}</button>`).join('')}</div>
      <div class="cal" data-cal aria-hidden="true"></div>
      <h3 class="gap">${t('Where should we send your thank-you letter?', 'ให้ส่งจดหมายขอบคุณไปที่ไหน')}</h3><p>${t('Your email, your WhatsApp number, or both. We use them for this booking and nothing else.', 'อีเมล เบอร์ WhatsApp หรือทั้งสองอย่าง เราใช้เพื่อการจองนี้เท่านั้น')}</p>
      ${contact(t, 'b')}</div>
    <div class="pane" data-pane="1"><h2 tabindex="-1">${t('Which room?', 'ห้องแบบไหน')}</h2>
      <div class="row"><div class="field"><span id="gl">${t('Guests', 'ผู้เข้าพัก')}</span><div class="step" role="group" aria-labelledby="gl"><button type="button" data-g="-1" aria-label="${t('One fewer', 'ลดหนึ่งคน')}">−</button><output id="b-guests">1</output><button type="button" data-g="1" aria-label="${t('One more', 'เพิ่มหนึ่งคน')}">+</button></div></div></div>
      <div class="picks">${roomFacts(t).map(([k, [first], , facts]) => `<label class="pick"><input type="radio" name="room" value="${k}" id="b-${k}"><span><img src="images/${photoFile(t, first)}-640.webp" width="640" height="480" alt=""><b>${roomNames(t)[k]}</b><small>${facts}</small><em data-pick-price="${k}"></em></span></label>`).join('')}</div>
      <div class="confirm" data-confirm hidden><h3 data-confirm-room></h3><p data-confirm-dates></p>
      ${field('b-name', t('Your name, for the letter and the booking', 'ชื่อของคุณ สำหรับจดหมายและการจอง'), '<input id="b-name" maxlength="60" autocomplete="name">')}
      <details class="extras"><summary>${t('Treatment, a team, a late flight? Tell us more', 'มารักษาตัว มากับทีม หรือมาถึงดึก บอกเราเพิ่มได้')}</summary>
      <fieldset class="chips"><legend>${t('What brings you to Bangkok?', 'มากรุงเทพฯ เพื่ออะไร')}</legend>${[['holiday', t('Holiday', 'เที่ยว')], ['treatment', t('Hospital treatment', 'รักษาตัว')], ['work', t('Work or a team', 'ทำงานหรือมากับทีม')], ['other', t('Something else', 'อื่น ๆ')]].map(([v, l], i) => `<label><input type="radio" name="why" value="${v}" id="w-${v}"${i ? '' : ' checked'}><span>${l}</span></label>`).join('')}</fieldset>
      <div data-if="treatment">${field('b-hospital', t('Which hospital? We’ll check for a partner discount.', 'โรงพยาบาลไหน เราจะตรวจสอบส่วนลดให้'), '<input id="b-hospital" maxlength="80">')}</div>
      <div data-if="work">${field('b-company', t('Company (optional)', 'บริษัท (ไม่บังคับ)'), '<input id="b-company" maxlength="80" autocomplete="organization">')}</div>
      ${field('b-flight', t('Flight or arrival time', 'เที่ยวบินหรือเวลาถึง'), '<input id="b-flight" maxlength="60">')}
      ${field('b-note', t('Anything else we should know?', 'มีอะไรอยากแจ้งเราไหม'), '<textarea id="b-note" rows="3" maxlength="500"></textarea>')}</details>
      <p class="trap"><label for="b-site">Website</label><input id="b-site" tabindex="-1" autocomplete="off"></p><p data-how></p></div></div>
    <p class="err" id="b-err" role="alert"></p>
    <p class="actions nav-row"><button type="button" class="btn line" data-back>${t('Back', 'ย้อนกลับ')}</button><button type="submit" class="btn" data-next>${t('See rooms', 'ดูห้องพัก')}</button><a class="btn" data-send hidden target="_blank" rel="noopener" href="#">${t('Send my booking on WhatsApp', 'ส่งการจองทาง WhatsApp')}</a></p>
  </form>
  <aside class="sum sat" aria-label="${t('Your stay', 'การเข้าพักของคุณ')}"><canvas class="malai" data-sum-malai aria-hidden="true"></canvas><div class="stack"><p class="big" data-sum-nights></p><p data-sum-lines></p><p class="cost" data-sum-cost></p></div></aside>
</div></section>` }),

  'card.html': (t) => ({
    title: t('Your thank-you card', 'การ์ดขอบคุณของคุณ'), noindex: true,
    desc: t('A thank-you card from Palace Hostel, Bangkok.', 'การ์ดขอบคุณจาก Palace Hostel กรุงเทพฯ'),
    body: `
<section class="band thanks sat">${lotusRow}<div class="wrap" data-empty><h1>${t('No card here yet', 'ยังไม่มีการ์ด')}</h1><p class="lead">${t('Your thank-you card appears here after you book.', 'การ์ดขอบคุณจะอยู่ที่นี่หลังจากคุณจอง')}</p><p><a class="btn" href="book.html">${t('Book your stay', 'จองที่พัก')}</a></p></div>
<div class="wrap split card-page" data-full hidden>
  <div class="stack card-top"><h1 data-card-title></h1><p class="lead" data-card-state role="status"></p><p class="actions" data-again hidden><a class="btn" data-hostel-wa target="_blank" rel="noopener" href="#">${t('Send my booking on WhatsApp', 'ส่งการจองทาง WhatsApp')}</a></p><p><button class="btn line" type="button" data-replay>${t('Open the envelope again', 'เปิดซองอีกครั้ง')}</button></p></div>
  <canvas id="card" width="1080" height="1350" role="img"></canvas>
  <div class="stack card-rest"><h2 class="h3">${t('Keep your card', 'เก็บการ์ดไว้')}</h2>
    <p class="actions"><a class="btn" data-self-wa target="_blank" rel="noopener" href="#">${t('Send it to my WhatsApp', 'ส่งเข้า WhatsApp ของฉัน')}</a><a class="btn line" data-self-mail href="#">${t('Email it to me', 'ส่งเข้าอีเมลของฉัน')}</a><button class="btn line" type="button" data-save>${t('Save the picture', 'บันทึกรูป')}</button><button class="btn line" type="button" data-share hidden>${t('Share the picture', 'แชร์รูป')}</button></p><p class="ok" data-card-note role="status"></p>
    <h2 class="h3">${t('Which day of the week were you born?', 'คุณเกิดวันอะไร')}</h2><p>${t('Many Thais know theirs, and its colour is said to bring luck. Pick yours and we’ll tie your ribbon in it. By tradition Sunday is red. Ours is bottle green.', 'เลือกวันเกิดของคุณ แล้วเราจะผูกริบบิ้นเป็นสีประจำวันให้ ตามธรรมเนียมวันอาทิตย์คือสีแดง ส่วนของเราเป็นสีเขียวขวด')}</p>
    <div class="born" role="group">${dayNames(t).map((n, i) => `<button type="button" class="${DAYS[i]}" data-born="${i}">${n}</button>`).join('')}</div>
    <h2 class="h3">${t('Next', 'ขั้นต่อไป')}</h2><ul class="plain"><li><a href="getting-here.html">${t('See the way from the airport', 'ดูเส้นทางจากสนามบิน')}</a></li><li><a href="travel.html">${t('Choose where to go first', 'เลือกที่เที่ยวแรก')}</a></li><li><a data-gcal target="_blank" rel="noopener" href="#">${t('Add your stay to Google Calendar', 'เพิ่มลง Google Calendar')}</a></li></ul></div>
</div></section>` }),
};

/* Words used by the scripts */
export const ui = (t) => ({
  days: dayNames(t), rooms: roomNames(t), locale: t('en-GB', 'th-TH'),
  now: t('Today is {day}. Its colour is {colour}.', 'วันนี้{day} สีประจำวันคือ{colour}'),
  greet: t('Say sawasdee to our host', 'สวัสดีเจ้าบ้าน'),
  nowSun: t('Today is Sunday. At Palace Hostel, Sunday is bottle green.', 'วันนี้วันอาทิตย์ ที่ Palace Hostel วันอาทิตย์คือสีเขียวขวด'),
  colours: [t('bottle green', 'สีเขียวขวด'), t('yellow', 'สีเหลือง'), t('pink', 'สีชมพู'), t('green', 'สีเขียว'), t('orange', 'สีส้ม'), t('pale blue', 'สีฟ้า'), t('purple', 'สีม่วง')],
  night: t('night', 'คืน'), nights: t('nights', 'คืน'), guest: t('guest', 'คน'), guests: t('guests', 'คน'), months: t('{n} months', '{n} เดือน'), year: t('A whole year', 'หนึ่งปีเต็ม'),
  each: { night: t('Each flower is one night.', 'ดอกละหนึ่งคืน'), week: t('Each flower is one week.', 'ดอกละหนึ่งสัปดาห์'), month: t('Each flower is one month.', 'ดอกละหนึ่งเดือน') },
  lens: [t('Time for a shower, a good sleep and the next flight.', 'อาบน้ำ นอนเต็มอิ่ม แล้วบินต่อ'), t('Enough for the river, a market and one more bowl of noodles.', 'พอสำหรับแม่น้ำ ตลาด และก๋วยเตี๋ยวอีกชาม'), t('A full week: every colour, once.', 'ครบสัปดาห์ ได้ทุกสี'), t('Long enough for the noodle seller to know your order.', 'นานพอให้คนขายก๋วยเตี๋ยวจำเมนูของคุณได้'), t('You’re a neighbour now. Check that your visa covers the whole stay.', 'คุณเป็นเพื่อนบ้านแล้ว อย่าลืมตรวจสอบวีซ่าให้ครอบคลุม')],
  aNight: t('{p} a night', 'คืนละ {p}'), bed: t('per bed', 'ต่อเตียง'), room: t('per room', 'ต่อห้อง'), total: t('{p} in all', 'รวม {p}'), off: t('{n}% less for a longer stay', 'พักนาน ลด {n}%'), askPrice: t('Ask us for the price', 'สอบถามราคาได้'), example: t('Guide price. We’ll confirm it when you book.', 'ราคาโดยประมาณ เราจะยืนยันเมื่อคุณจอง'),
  need: t('{n} rooms for {g} guests', '{n} ห้อง สำหรับ {g} คน'), needBeds: t('{n} beds', '{n} เตียง'), left: t('{n} left', 'เหลือ {n}'), full: t('Full on these dates', 'เต็มในช่วงนี้'), closed: t('Full at the moment', 'ขณะนี้ห้องเต็ม'), free: t('Checking which rooms are free…', 'กำลังตรวจสอบห้องว่าง…'),
  arrive: t('Arrive', 'เข้าพัก'), leave: t('Leave', 'ออก'), sleeping: t('Room', 'ห้อง'), guestsL: t('Guests', 'ผู้เข้าพัก'), nameL: t('Name', 'ชื่อ'), emailL: t('Email', 'อีเมล'), waL: 'WhatsApp', flightL: t('Arrival', 'เวลาถึง'), noteL: t('Note', 'หมายเหตุ'), hospitalL: t('Hospital', 'โรงพยาบาล'), companyL: t('Company', 'บริษัท'), refL: t('Booking number', 'หมายเลขการจอง'), totalL: t('Total', 'ยอดรวม'), change: t('Change', 'แก้ไข'),
  e: { in: t('Choose the day you arrive.', 'เลือกวันเข้าพัก'), past: t('That arrival day has passed. Choose today or later.', 'วันเข้าพักผ่านไปแล้ว เลือกวันนี้หรือหลังจากนี้'), out: t('Your leaving day must be after you arrive.', 'วันออกต้องอยู่หลังวันเข้าพัก'), room: t('Choose a room.', 'เลือกห้อง'), full: t('That room is full on these dates. Choose another room or other dates.', 'ห้องนี้เต็มในช่วงที่เลือก เลือกห้องอื่นหรือวันอื่น'), name: t('Add your name.', 'ใส่ชื่อของคุณ'), reach: t('Add your email or your WhatsApp number.', 'ใส่อีเมลหรือเบอร์ WhatsApp'), email: t('Check your email address. It should look like name@example.com.', 'ตรวจสอบอีเมล ตัวอย่าง name@example.com'), cc: t('Choose the country of your WhatsApp number.', 'เลือกประเทศของเบอร์ WhatsApp'), wa: t('Check your WhatsApp number. It looks too short or too long.', 'ตรวจสอบเบอร์ WhatsApp ดูเหมือนสั้นหรือยาวเกินไป'), contact: t('Add a WhatsApp number or an email, so we can reply.', 'ใส่เบอร์ WhatsApp หรืออีเมล เพื่อให้เราตอบกลับ'), net: t('We couldn’t reach the booking system, so nothing is booked yet. Try again, or send your booking on WhatsApp.', 'ติดต่อระบบจองไม่ได้ ยังไม่มีการจอง ลองอีกครั้งหรือส่งทาง WhatsApp') },
  how: { wa: t('You pay nothing on this website. After your letter opens, press one button to send the booking to us.', 'ไม่ต้องชำระเงินบนเว็บไซต์นี้ เมื่อจดหมายเปิดแล้ว กดหนึ่งปุ่มเพื่อส่งการจองให้เรา'), live: t('You pay nothing on this website. Your letter goes out as soon as you confirm.', 'ไม่ต้องชำระเงินบนเว็บไซต์นี้ เราส่งจดหมายทันทีที่คุณยืนยัน') },
  pick: t('Choose your dates', 'เลือกวันที่'), bookNow: t('Book now', 'จองเลย'), seeRooms: t('See rooms', 'ดูห้องพัก'), confirm: t('Confirm', 'ยืนยัน'), confirmR: t('Confirm: {room}', 'ยืนยัน: {room}'), chooseRoom: t('Choose a room, and the Confirm button appears here.', 'เลือกห้อง แล้วปุ่มยืนยันจะแสดงที่นี่'),
  hello: t('Hello Palace Hostel, I’d like to book:', 'สวัสดี Palace Hostel ต้องการจองที่พัก:'), ask: t('Hello Palace Hostel,', 'สวัสดี Palace Hostel'), askT: t('I’m coming to Bangkok for hospital treatment and would like to ask about a partner discount.', 'จะมารักษาตัวที่กรุงเทพฯ และขอสอบถามส่วนลดโรงพยาบาลพันธมิตร'), askG: t('We’d like to bring a group.', 'ต้องการพากลุ่มมาพัก'), purpose: t('For', 'เพื่อ'), alsoAsk: t('Please tell us about', 'ขอทราบเรื่อง'), people: t('People', 'จำนวนคน'), contactL: t('Contact', 'ติดต่อ'), undecided: t('not chosen yet', 'ยังไม่ได้เลือก'),
  copied: t('Copied. Paste it into any chat with us.', 'คัดลอกแล้ว วางในแชตกับเราได้เลย'), copiedA: t('Address copied', 'คัดลอกที่อยู่แล้ว'), noCopy: t('Your browser blocked copying.', 'เบราว์เซอร์ไม่อนุญาตให้คัดลอก'), sent: t('Sent. We’ll reply to the contact you gave us.', 'ส่งแล้ว เราจะติดต่อกลับ'), opened: t('Your message is ready in WhatsApp. Press send there.', 'ข้อความพร้อมใน WhatsApp แล้ว กดส่งได้เลย'),
  planBunks: t('{n} bunks', 'เตียงสองชั้น {n} เตียง'), planTwins: t('{n} twin rooms', 'ห้องเตียงคู่ {n} ห้อง'), planTwin: t('1 twin room', 'ห้องเตียงคู่ 1 ห้อง'), and: t(' and ', ' และ '),
  card: { thanks: t('Thank you', 'ขอบคุณ'), title: t('Thank you, {name}', 'ขอบคุณ คุณ{name}'), wait: t('One step left. Send your booking to us on WhatsApp, and we’ll reply to confirm it.', 'เหลืออีกขั้นเดียว ส่งการจองให้เราทาง WhatsApp แล้วเราจะตอบยืนยัน'), demo: t('This is a preview of the website, so nothing was booked or sent.', 'นี่คือตัวอย่างเว็บไซต์ จึงยังไม่มีการจองหรือส่งข้อความ'), ok: t('You’re booked.', 'จองเรียบร้อยแล้ว'), asked: t('We have your request and will confirm it soon.', 'เราได้รับคำขอแล้วและจะยืนยันเร็ว ๆ นี้'), toBoth: t('Your letter has gone to {email} and to your WhatsApp.', 'เราส่งจดหมายไปที่ {email} และ WhatsApp ของคุณแล้ว'), toMail: t('Your letter has gone to {email}.', 'เราส่งจดหมายไปที่ {email} แล้ว'), toWa: t('Your letter has gone to your WhatsApp.', 'เราส่งจดหมายไปที่ WhatsApp ของคุณแล้ว'), toNone: t('We couldn’t send the letter just now, so save it below.', 'ตอนนี้ส่งจดหมายไม่ได้ โปรดบันทึกไว้ด้านล่าง'), see: t('See you on {day}', 'แล้วพบกัน{day}'), request: t('Booking request', 'คำขอจอง'), booked: t('Booked', 'จองแล้ว'), view: t('See my card:', 'ดูการ์ด:'), mail: t('My stay at Palace Hostel, Bangkok', 'การเข้าพักที่ Palace Hostel กรุงเทพฯ'), saved: t('Saved to your downloads.', 'บันทึกแล้ว'), notSaved: t('The picture wasn’t saved. Take a screenshot instead.', 'บันทึกรูปไม่ได้ ลองจับภาพหน้าจอแทน'), alt: t('Thank-you card with a flower garland for {name}, {nights}', 'การ์ดขอบคุณพร้อมพวงมาลัยสำหรับ {name} {nights}') },
  post: { soon: t('We’ll confirm it soon.', 'เราจะยืนยันเร็ว ๆ นี้'), sealing: t('Booking your room…', 'กำลังจองห้องของคุณ…'), here: t('A letter for you', 'มีจดหมายถึงคุณ'), skip: t('Skip', 'ข้าม'), to: t('For', 'ถึง'), h: { ok: t('You’re booked, {name}', 'จองแล้ว คุณ{name}'), asked: t('We have your request, {name}', 'ได้รับคำขอแล้ว คุณ{name}'), wa: t('One step left, {name}', 'เหลืออีกขั้นเดียว คุณ{name}'), demo: t('Thank you, {name}', 'ขอบคุณ คุณ{name}'), see: t('A letter for {name}', 'จดหมายถึงคุณ{name}') }, waSay: t('Send your booking to us on WhatsApp, and we’ll reply to confirm it.', 'ส่งการจองให้เราทาง WhatsApp แล้วเราจะตอบยืนยัน'), sent: t('Sent', 'ส่งแล้ว'), notSent: t('Not sent. Send it yourself', 'ส่งไม่ได้ ส่งเองได้ที่นี่'), ready: t('Send it to myself', 'ส่งให้ตัวเอง'), demo: t('Not sent, this is a preview', 'ไม่ได้ส่ง นี่คือตัวอย่าง'), hostel: t('Send my booking on WhatsApp', 'ส่งการจองทาง WhatsApp'), keep: t('Keep my letter', 'เก็บจดหมายไว้') },
  spot: { found: t('{n} places', '{n} แห่ง'), one: t('1 place', '1 แห่ง'), way: t('The way from our door', 'เส้นทางจากหน้าประตูเรา'), take: t('Please take me to', 'กรุณาพาไปที่'), home: 'Palace Hostel' },
  land: { taxi: t('If the airport takes an hour, you could be at our door around {a}.', 'หากใช้เวลาในสนามบินหนึ่งชั่วโมง คุณจะถึงประมาณ {a}'), train: t('If the airport takes an hour, you could be at our door around {a}.', 'หากใช้เวลาในสนามบินหนึ่งชั่วโมง คุณจะถึงประมาณ {a}'), desk: t('Our front desk is open all night. Tell us your arrival time, so we expect you.', 'แผนกต้อนรับเปิดตลอดคืน บอกเวลาที่จะมาถึง เราจะได้รอรับ'), late: t('The trains and buses may have stopped by then. Take a taxi at this hour.', 'รถไฟฟ้าและรถบัสอาจหยุดให้บริการแล้ว แนะนำให้นั่งแท็กซี่') },
  done: t('Done', 'ผ่านแล้ว'), close: t('Close', 'ปิด'), bookH: t('Book your stay', 'จองที่พัก'), prev: t('Previous', 'ก่อนหน้า'), nextP: t('Next', 'ถัดไป'), listen: t('Listen', 'ฟังเสียง'), call: t('Call', 'โทร'),
});
