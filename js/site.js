/* Palace Hostel. Settings come from src/config.mjs, words from src/pages.mjs. */
(() => {
'use strict';
const { config: C, hosted } = window.PH;
let U = window.PH.ui, lang = window.PH.lang;
const DAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
const FIELD = ['#00513c', '#f8bd1c', '#f2809f', '#35832a', '#f28322', '#7cc8ec', '#4a2079'];
const DARK = [1, 0, 0, 1, 0, 0, 1];
const INK = '#1d1238', GOLD = '#ffce45';
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const fill = (s, o) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
const make = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const store = { get(k, box = sessionStorage) { try { return JSON.parse(box.getItem(k)); } catch { return null; } }, set(k, v, box = sessionStorage) { try { box.setItem(k, JSON.stringify(v)); } catch { /* private mode */ } } };
const local = () => { try { return localStorage; } catch { return sessionStorage; } };

/* Dates are plain 'YYYY-MM-DD' strings, counted in UTC so no time zone can shift them */
const ms = (d) => Date.parse(d + 'T00:00:00Z');
const plus = (d, n) => new Date(ms(d) + n * 864e5).toISOString().slice(0, 10);
const dow = (d) => new Date(ms(d)).getUTCDay();
const nightsOf = (a, b) => a && b ? Math.round((ms(b) - ms(a)) / 864e5) : 0;
const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
const isDate = (d) => /^\d{4}-\d\d-\d\d$/.test(d || '') && !isNaN(ms(d)) && new Date(ms(d)).toISOString().slice(0, 10) === d;
const show = (d, o = { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) => new Intl.DateTimeFormat(U.locale, { timeZone: 'UTC', ...o }).format(ms(d)).replace(',', '');
const baht = (n) => '฿' + Math.round(n).toLocaleString('en-US');
const safe = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); // for words put into a drawing
const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const nightText = (n) => count(n, U.night, U.nights), guestText = (n) => count(n, U.guest, U.guests);

/* The booking being made. Kept for this visit only, so a reload loses nothing. */
const draft = Object.assign({ in: '', out: '', guests: 1, room: '', why: 'holiday', hospital: '', company: '', name: '', email: '', wa: '', flight: '', note: '', cc: '', step: 0 }, store.get('ph-draft'));
const keep = () => store.set('ph-draft', draft);

const unitsFor = (room, guests) => room === 'dorm' ? guests : Math.ceil(guests / C.rooms[room].sleeps);
function quote(room, guests, nights) {
  const units = unitsFor(room, guests), price = C.rooms[room].price || 0, off = (C.longStay.find(([n]) => nights >= n) || [0, 0])[1];
  const each = Math.round(price * (1 - off / 100));
  return { units, price, ask: !price, off, each, total: each * units * nights, real: C.pricesAreReal, closed: !!C.rooms[room].closed };
}
const priceLines = (el, q, room, nights) => { if (q.ask) return el.replaceChildren(U.askPrice); el.replaceChildren(`${fill(U.aNight, { p: baht(q.each) })} ${room === 'dorm' ? U.bed : U.room}`); if (nights) el.append(make('br'), fill(U.total, { p: baht(q.total) })); if (q.off) el.append(make('small', { textContent: fill(U.off, { n: q.off }) })); if (!q.real) el.append(make('small', { textContent: U.example })); };

/* ---------- Drawing: flower lattice, garland, card ---------- */
const lattices = {};
function lattice(day, size = 92) {
  if (lattices[day + size]) return lattices[day + size];
  const c = make('canvas', { width: size, height: size }), x = c.getContext('2d'), s = size / 92;
  x.fillStyle = FIELD[day]; x.fillRect(0, 0, size, size);
  x.globalAlpha = DARK[day] ? .13 : .16; x.fillStyle = DARK[day] ? '#fff' : (day === 1 ? '#b86a00' : '#7a1030'); if (day === 5) x.fillStyle = '#1c5f9c';
  const flower = (cx, cy, r) => { for (let i = 0; i < 4; i++) { x.save(); x.translate(cx, cy); x.rotate(i * Math.PI / 2); x.beginPath(); x.moveTo(0, -r * .16); x.bezierCurveTo(-r * .62, -r * .4, -r * .42, -r * .8, 0, -r); x.bezierCurveTo(r * .42, -r * .8, r * .62, -r * .4, 0, -r * .16); x.fill(); x.restore(); } };
  flower(46 * s, 46 * s, 22 * s); for (const [a, b] of [[0, 0], [92, 0], [0, 92], [92, 92]]) flower(a * s, b * s, 22 * s);
  for (let i = 1; i < 8; i++) if (i !== 4) for (const [a, b] of [[i * 11.5, 46 - Math.abs(i * 11.5 - 46)], [i * 11.5, 46 + Math.abs(i * 11.5 - 46)]]) { const near = Math.min(Math.hypot(a - 46, b), Math.hypot(a - 46, b - 92), Math.hypot(a, b - 46), Math.hypot(a - 92, b - 46)); x.beginPath(); x.arc(a * s, b * s, (near < 4 ? 4.2 : 2.3) * s, 0, 7); x.fill(); }
  return lattices[day + size] = c;
}
function bud(x, X, Y, r, a) { x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = '#fff'; x.strokeStyle = 'rgba(29,18,56,.28)'; x.lineWidth = Math.max(.6, r * .09); x.beginPath(); x.moveTo(0, r); x.bezierCurveTo(-r * .75, r * .5, -r * .5, -r * .7, 0, -r); x.bezierCurveTo(r * .5, -r * .7, r * .75, r * .5, 0, r); x.fill(); x.stroke(); x.restore(); }
function bloom(x, X, Y, r, color, a = 0) {
  x.save(); x.translate(X, Y); x.rotate(a); x.fillStyle = color; x.strokeStyle = 'rgba(29,18,56,.45)'; x.lineWidth = Math.max(.8, r * .06);
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 8; i++) { x.save(); x.rotate((i + ring * .5) * Math.PI / 4); x.beginPath(); x.ellipse(0, -r * (ring ? .4 : .66), r * .24, r * (ring ? .3 : .36), 0, 0, 7); x.fill(); x.stroke(); x.restore(); }
  x.beginPath(); x.arc(0, 0, r * .24, 0, 7); x.fillStyle = color === FIELD[1] ? '#c4201d' : GOLD; x.fill(); x.restore();
}
/* One flower per night, then per week, then per month, so a year still fits */
const flowersFor = (nights, start) => { const by = nights <= 45 ? 'night' : nights <= 200 ? 'week' : 'month', n = by === 'night' ? nights : Math.round(nights / (by === 'week' ? 7 : 30.4)); return { by, days: Array.from({ length: Math.max(0, n) }, (_, i) => ((start || 0) + i) % 7) }; };
function garland(x, cx, cy, R, days, { ribbon = 0, grow = 1, tail = 1 } = {}) {
  const ry = R * 1.08, at = (t, k = 1) => [cx + Math.sin(t) * R * k, cy - Math.cos(t) * ry * k];
  const n = Math.round(R * .42);
  for (const k of [.915, 1.085, 1]) for (let i = 0; i < n; i++) { const t = (i + (k === 1 ? .5 : 0)) / n * Math.PI * 2, [X, Y] = at(t, k); bud(x, X, Y, R * .075, t + (k < 1 ? Math.PI : k > 1 ? 0 : Math.PI / 2)); }
  /* the fall: ribbon, then three strings ending in flowers */
  const by = cy + ry, L = R * .82 * tail; x.lineCap = 'round';
  x.strokeStyle = FIELD[ribbon]; x.lineWidth = R * .075;
  for (const m of [-1, 1]) { x.beginPath(); x.moveTo(cx, by); x.bezierCurveTo(cx + m * R * .1, by + L * .3, cx + m * R * .36, by + L * .32, cx + m * R * .27, by + L * .92); x.stroke(); }
  for (const [dx, k] of [[-R * .13, .78], [R * .13, .78], [0, 1]]) { const m = Math.round(L * k / (R * .1)); for (let i = 0; i < m; i++) bud(x, cx + dx * Math.sin(Math.min(1, i / 3) * 1.57), by + R * .12 + i * R * .085, R * .055, Math.PI); const ey = by + R * .16 + m * R * .085; bloom(x, cx + dx, ey, R * .085, dx ? GOLD : '#c4201d'); }
  x.fillStyle = FIELD[ribbon]; x.strokeStyle = 'rgba(29,18,56,.4)'; x.lineWidth = 1.5;
  for (const m of [-1, 1]) { x.beginPath(); x.moveTo(cx, by); x.bezierCurveTo(cx + m * R * .12, by - R * .2, cx + m * R * .42, by - R * .18, cx + m * R * .36, by + R * .02); x.bezierCurveTo(cx + m * R * .36, by + R * .14, cx + m * R * .12, by + R * .1, cx, by); x.fill(); x.stroke(); }
  const N = days.length, size = Math.min(R * .2, N ? Math.PI * R / N * 1.02 : 0), full = grow * N;
  days.forEach((d, i) => { const g = clamp(full - i); if (!g) return; const t = Math.PI + (i + .5) / N * Math.PI * 2, [X, Y] = at(t); bloom(x, X, Y, Math.max(size, R * .07) * (1 - Math.pow(1 - g, 3)), FIELD[d], t); });
  bloom(x, cx, by, R * .14, '#fff');
}
function fit(canvas) { const b = canvas.getBoundingClientRect(), k = Math.min(devicePixelRatio || 1, 2); if (!b.width) return null; canvas.width = Math.round(b.width * k); canvas.height = Math.round(b.height * k); const x = canvas.getContext('2d'); x.scale(k, k); return [x, b.width, b.height]; }
function livingGarland(canvas, signal) {
  let days = [], ribbon = 0, from = 0, start = 0, raf = 0;
  const paint = (now) => { const f = fit(canvas); if (!f) return; const [x, w, h] = f, R = Math.min(w * .38, h * .283), k = calm ? 1 : clamp((now - start) / 900), done = days.length ? clamp((from + (days.length - from) * k) / days.length) : 1; garland(x, w / 2, R * 1.35, R, days, { ribbon, grow: done }); if (k < 1) raf = requestAnimationFrame(paint); };
  const go = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(paint); };
  addEventListener('resize', go, { signal }); signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  return (d, r = 0) => { from = Math.min(days.length, d.length); if (from === d.length) from = 0; days = d; ribbon = r; start = performance.now(); go(); };
}

/* The host on the home page: she raises her hands, bows, and says hello. A tap makes her do it again. */
const thaiVoice = () => window.speechSynthesis?.getVoices().find((v) => /^th/i.test(v.lang));
const speak = (text) => { const v = thaiVoice(); if (v) { speechSynthesis.cancel(); speechSynthesis.speak(Object.assign(new SpeechSynthesisUtterance(text), { voice: v, lang: v.lang, rate: .85 })); } };
function greeter(hero) {
  const host = $('[data-host]', hero), turn = (a) => `rotate(${a}deg)`, down = (y) => `translateY(${y}px)`; let busy = [];
  const bow = (first) => {
    host.classList.add('met'); if (calm || !host.animate) return; busy.forEach((a) => a.cancel()); busy = [];
    const T = first ? 3900 : 3200, up = first ? .34 : .36, low = up + .16, hold = low + .15, back = hold + .19;
    const run = (sel, frames) => $$(sel, host).forEach((n) => busy.push(n.animate(frames.map(([offset, v]) => ({ offset, easing: 'cubic-bezier(.45,0,.25,1)', ...(typeof v === 'number' ? { opacity: v } : { transform: v }) })), T)));
    /* shoulder, elbow, wrist: from hanging, or from the last wai, out to the sides and up to the chin */
    [['.ua', -9, -34, -13], ['.fa', 12, 112, 148.5], ['.hd', 0, 58, 42.5]].forEach(([sel, rest, mid, wai]) => run(sel, first ? [[0, turn(rest)], [.09, turn(rest)], [.22, turn(mid)], [up, turn(wai)], [1, turn(wai)]] : [[0, turn(wai)], [.16, turn(mid + (sel === '.fa' ? -34 : 0))], [up, turn(wai)], [1, turn(wai)]]));
    [['.dip', 'scaleY(1)', 'scaleY(.972)'], ['.nod', down(0), down(12)], ['.looks', down(0), down(8)], ['.pair', down(0), down(-5)]].forEach(([sel, a, b]) => run(sel, [[0, a], [up, a], [low, b], [hold, b], [back, a], [1, a]]));
    run('.open', [[0, 1], [up + .03, 1], [up + .08, 0], [hold + .05, 0], [hold + .1, 1], [1, 1]]); run('.shut', [[0, 0], [up + .03, 0], [up + .08, 1], [hold + .05, 1], [hold + .1, 0], [1, 0]]);
    run('.hey', [[0, first ? 'scale(0)' : 'scale(1)'], [low - .04, first ? 'scale(0)' : 'scale(1)'], [low + .06, 'scale(1.07)'], [low + .11, 'scale(1)'], [1, 'scale(1)']]);
  };
  const again = () => { bow(); speak('สวัสดีค่ะ'); };
  $('svg.scene', hero).removeAttribute('aria-hidden'); host.setAttribute('role', 'button'); host.setAttribute('tabindex', 0); host.setAttribute('aria-label', U.greet);
  host.addEventListener('click', again); host.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); again(); } });
  const arrive = () => bow(true); if (document.hidden) document.addEventListener('visibilitychange', arrive, { once: true }); else arrive();
  thaiVoice(); return bow;
}

/* ---------- The story ---------- */
function tale(root, signal) {
  const sec = $('.tale', root); if (!sec) return;
  const now = today(), d0 = dow(now), hero = $('.beat.today', sec);
  hero.classList.add(DAYS[d0]);
  $('[data-now]', hero).textContent = d0 ? fill(U.now, { day: U.days[d0], colour: U.colours[d0] }) : U.nowSun;
  const qi = $('#q-in', sec), qo = $('#q-out', sec);
  const inDay = draft.in >= now ? draft.in : plus(now, 1);
  qi.min = now; qi.value = inDay; qo.min = plus(inDay, 1); qo.value = draft.out > inDay ? draft.out : plus(inDay, 2); $('#q-guests', sec).value = Math.min(8, draft.guests);
  qi.addEventListener('change', () => { if (!isDate(qi.value)) return; qo.min = plus(qi.value, 1); if (qo.value <= qi.value) qo.value = plus(qi.value, 2); });
  const qf = $('[data-quick]', sec), more = $('[data-more]', qf), qe = $('#q-email', qf), qw = $('#q-wa', qf), qc = $('#q-cc', qf), qerr = $('#q-err', qf), qgo = $('[data-quick-go]', qf);
  /* "Book now" asks where to send the letter. With an email or a WhatsApp number in, it becomes "See rooms". */
  const label = () => { qgo.textContent = !more.hidden && !reach(qe.value, qw.value) ? U.seeRooms : U.bookNow; }, unfold = () => { more.hidden = false; qf.classList.add('open'); };
  qe.value = draft.email; qw.value = draft.wa;
  const typed = () => { draft.email = qe.value; draft.wa = qw.value; draft.cc = qc.value; keep(); qerr.textContent = ''; label(); };
  for (const el of [qe, qw]) el.addEventListener('input', () => { el.removeAttribute('aria-invalid'); typed(); });
  const tidyNumber = countryBox(qc, qw, typed);
  /* On a tablet the form opens as its own panel. Inside the story, scrolling to reach a box under the
     keyboard would move the story on and fade the form away. The panel ends where the keyboard begins. */
  const panel = () => {
    const spot = document.createComment('form'), at = scrollY, vv = window.visualViewport, head = make('h2', { id: 'q-h', tabIndex: -1, textContent: U.bookH }), close = make('button', { type: 'button', className: 'btn', textContent: U.close }), d = make('dialog', { className: 'sheet bookpanel' }, make('div', { className: 'bar ' + DAYS[d0] }, head, close)), bar = d.firstChild;
    const show = () => { const el = document.activeElement; if (el.matches('input,select') && d.contains(el)) d.scrollTop += el.getBoundingClientRect().top - d.getBoundingClientRect().top - Math.max(getComputedStyle(bar).position === 'sticky' ? bar.offsetHeight + 44 : 44, d.clientHeight * .36); };
    const fit = (e) => { if (vv.scale > 1.05) return; d.style.setProperty('--vh', vv.height + 'px'); d.style.setProperty('--vt', vv.offsetTop + 'px'); if (e?.type === 'resize') show(); };
    d.setAttribute('aria-labelledby', 'q-h'); qf.replaceWith(spot); d.append(qf); document.body.append(d);
    close.onclick = () => d.close(); d.onclick = (e) => { if (e.target === d) d.close(); }; d.addEventListener('focusin', show);
    vv?.addEventListener('resize', fit); vv?.addEventListener('scroll', fit); signal.addEventListener('abort', () => d.close(), { once: true });
    d.onclose = () => { vv?.removeEventListener('resize', fit); vv?.removeEventListener('scroll', fit); more.hidden = true; qf.classList.remove('open'); qerr.textContent = ''; label(); spot.replaceWith(qf); d.remove(); if (qf.isConnected) scrollTo({ top: at, behavior: 'instant' }); qgo.focus({ preventScroll: true }); };
    if (vv) fit(); d.showModal(); head.focus({ preventScroll: true });
  };
  /* A phone goes straight to the booking page, the same one as "Book" at the top, with any dates that were on show. */
  const small = matchMedia('(max-width:35.99rem), (pointer:coarse) and (max-height:35.99rem)');
  qf.addEventListener('submit', (e) => {
    e.preventDefault(); qerr.textContent = '';
    if (more.hidden && small.matches) {
      const seen = { in: qi.value, out: qo.value, guests: +$('#q-guests', qf).value };
      if (qi.getClientRects().length && Object.keys(seen).some((k) => seen[k] !== draft[k])) { Object.assign(draft, seen, { step: 0 }); keep(); }
      go('book.html'); return;
    }
    if (more.hidden) { unfold(); label(); if (!matchMedia('(min-width:56rem) and (pointer:fine)').matches) { panel(); return; } (reach(qe.value, qw.value) ? qe : qgo).focus({ preventScroll: true }); return; }
    tidyNumber(); const miss = reach(qe.value, qw.value); if (miss) { const el = { wa: qw, cc: qc, email: qe }[miss[1]]; qerr.textContent = U.e[miss[0]]; el.setAttribute('aria-invalid', true); el.focus({ preventScroll: true }); return; }
    Object.assign(draft, { in: qi.value, out: qo.value, guests: +$('#q-guests', qf).value, step: qi.value >= now && qo.value > qi.value ? 1 : 0 }); keep(); go('book.html');
  });
  const bow = greeter(hero);
  if (calm) return;
  sec.classList.add('pinned');
  const stage = $('.stage', sec), cv = $('canvas', stage), x = cv.getContext('2d'), beats = $$('.beat', stage), scenes = beats.map((b) => $('.scene', b)), says = beats.map((b) => $('.say', b));
  const far = $('.far', stage), rail = $('.rail', stage), train = $('.train', stage), plane = $('.plane', stage), tuk = $('.tuk', stage), road = $('.road', stage), pills = $$('.stops button', stage);
  const order = [d0, 0, 1, 2, 3, 4, 5, 6], last = beats.length - 1;
  let W = 0, H = 0, K = 1, tukAt = 0, pats = {}, pos = 0, active = -1, raf = 0, mouse = null, wide = true;
  const span = () => sec.offsetHeight - stage.offsetHeight;
  const toBeat = (i) => scrollTo({ top: sec.offsetTop - parseFloat(getComputedStyle(stage).top) + span() * i / last, behavior: 'smooth' });
  const paint = () => {
    raf = 0; if (!W) return;
    const raw = clamp((scrollY - sec.offsetTop + parseFloat(getComputedStyle(stage).top)) / span()) * last, i = Math.min(last - 1, Math.floor(raw)), t = clamp((raw - i - .24) / .56); pos = i + t * t * (3 - 2 * t);
    const f = pos - i, tx = tukAt, ty = H * .9;
    const flood = (d) => { x.fillStyle = pats[d] ||= x.createPattern(lattice(d), 'repeat'); x.save(); x.translate(-(pos * 60) % 92, 0); x.fillRect(-92, 0, W + 184, H); x.restore(); };
    x.setTransform(K, 0, 0, K, 0, 0); flood(order[i]);
    if (f > 0) { const r = f * Math.hypot(Math.max(tx, W - tx), ty) * 1.05; x.save(); x.beginPath(); x.arc(tx, ty, r, 0, 7); x.clip(); flood(order[i + 1]); x.restore(); if (f < 1) for (const [k, c, w] of [[0, GOLD, 7], [13, '#fff', 3]]) { x.beginPath(); x.arc(tx, ty, r + k, 0, 7); x.strokeStyle = c; x.lineWidth = w; x.stroke(); } }
    if (mouse) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const ox = -(pos * 60) % 46, gx = Math.round((mouse[0] - ox) / 46) + a, gy = Math.round(mouse[1] / 46) + b; if ((gx + gy) % 2) continue; const X = gx * 46 + ox, Y = gy * 46, q = 1 - Math.hypot(X - mouse[0], Y - mouse[1]) / 110; if (q > 0 && Y < H * .84) { x.globalAlpha = q; bloom(x, X, Y, 9 + q * 7, '#fff', Math.PI / 8); x.globalAlpha = 1; } }
    beats.forEach((b, n) => { const d = n - pos, a = Math.abs(d), s = scenes[n], y = says[n]; const on = a < 1.25; s.style.display = on ? '' : 'none'; if (on) s.style.transform = `${wide ? '' : 'translateX(-50%) '}translate3d(${d * W * (wide ? 1.05 : 1.5)}px,0,0)`; const o = clamp(1 - a * 2.6); y.style.opacity = o; y.style.transform = `translate3d(${d * 90}px,0,0)`; y.style.pointerEvents = o > .6 ? '' : 'none'; });
    far.style.transform = `translate3d(${-pos * W * .14}px,0,0)`;
    rail.style.transform = `translate3d(${(1.42 - pos) * W * .9}px,0,0)`; train.style.transform = `translate3d(${(pos - 1) * rail.clientWidth * .8 - 200}px,0,0)`; rail.style.visibility = pos > .3 && pos < 5 ? '' : 'hidden';
    const land = clamp(pos / 1.15); plane.style.transform = `translate3d(${W * (-.3 + land * (wide ? .92 : .95))}px,${H * (.02 + land * (wide ? .1 : .4))}px,0) rotate(${8 - land * 8}deg)`; plane.style.visibility = pos > 0.02 && pos < 1.9 ? '' : 'hidden'; plane.style.opacity = clamp((1.9 - pos) * 2);
    tuk.style.setProperty('--spin', pos * 1700 + 'deg'); road.style.setProperty('--dash', -pos * W * 1.4 + 'px');
    const near = Math.round(pos); if (near !== active) { if (!near && active > 0) bow(); active = near; pills.forEach((p, n) => n === near ? p.setAttribute('aria-current', 'step') : p.removeAttribute('aria-current')); }
  };
  const ask = () => { raf ||= requestAnimationFrame(paint); };
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; K = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * K; cv.height = H * K; pats = {}; wide = matchMedia('(min-width:56rem)').matches; const b = tuk.getBoundingClientRect(); tukAt = b.left + b.width / 2 - stage.getBoundingClientRect().left; ask(); };
  addEventListener('scroll', ask, { passive: true, signal }); new ResizeObserver(size).observe(stage); size();
  stage.addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; const b = stage.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; ask(); }, { passive: true });
  stage.addEventListener('pointerleave', () => { mouse = null; ask(); });
  stage.addEventListener('focusin', (e) => { const n = beats.indexOf(e.target.closest('.beat')); stage.scrollLeft = stage.scrollTop = 0; if (n >= 0 && Math.abs(n - pos) > .3) toBeat(n); });
  pills.forEach((p) => p.addEventListener('click', () => toBeat(+p.dataset.go)));
}

/* ---------- Home: nights, doors, words ---------- */
const LENGTHS = [1, 2, 3, 4, 5, 6, 7, 10, 14, 21, 30, 45, 60, 75, 90, 120, 150, 180, 210, 240, 300, 365];
function nightsPart(root, signal) {
  const s = $('#len', root); if (!s) return;
  const draw = livingGarland($('[data-malai]', root), signal), start = plus(today(), 1);
  const room = () => $('[name=len-room]:checked', root).value;
  const set = (grow = true) => { const n = LENGTHS[s.value], fl = flowersFor(n, dow(start)), text = n === 365 ? U.year : n >= 60 ? fill(U.months, { n: Math.round(n / 30) }) : nightText(n); $('[data-len-text]', root).textContent = text; s.setAttribute('aria-valuetext', text); $('[data-len-note]', root).textContent = `${U.each[fl.by]} ${U.lens[n < 2 ? 0 : n < 7 ? 1 : n < 14 ? 2 : n < 60 ? 3 : 4]}`; priceLines($('[data-len-cost]', root), quote(room(), 1, n), room(), n); if (grow) draw(fl.days, dow(start)); };
  s.addEventListener('input', () => set()); $$('[name=len-room]', root).forEach((r) => r.addEventListener('change', () => set(false)));
  $('[data-len-book]', root).addEventListener('click', () => { Object.assign(draft, { in: start, out: plus(start, LENGTHS[s.value]), room: room(), step: 0 }); keep(); go('book.html'); });
  set();
}
function roomsPart(root) {
  const doors = $$('[data-door]', root);
  if (doors.length) { const open = (d) => d.classList.add('open'); if (calm || !window.IntersectionObserver) doors.forEach(open); else { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { setTimeout(open, 120, e.target); io.unobserve(e.target); } }), { threshold: .3 }); doors.forEach((d) => io.observe(d)); } }
  $$('[data-price]', root).forEach((p) => { const q = quote(p.dataset.price, 1, 1); priceLines(p, q, p.dataset.price, 0); if (q.closed) p.append(make('small', { textContent: U.closed })); });
  $$('[data-room]', root).forEach((b) => b.addEventListener('click', () => { Object.assign(draft, { room: b.dataset.room, step: 0 }); keep(); go('book.html'); }));
  $$('[data-view]', root).forEach((b) => b.addEventListener('click', () => viewer(b)));
  thaiVoice();
  const words = $$('[data-word]', root);
  words.forEach((w) => w.addEventListener('click', () => { words.forEach((o) => o.setAttribute('aria-expanded', o === w)); speak(w.dataset.word); }));
}
function viewer(btn) {
  const dir = $('img', btn).getAttribute('src').replace(/[^/]+$/, ''), list = btn.dataset.view.split(' '), alts = btn.dataset.alts.split('|'); let i = 0;
  const pic = make('img'), cap = make('p'), nr = make('span'), close = make('button', { type: 'button', textContent: U.close }), nav = make('div', { className: 'bar' }, cap);
  cap.setAttribute('aria-live', 'polite');
  const set = (n) => { i = (n + list.length) % list.length; pic.src = `${dir}${list[i]}-1290.webp`; pic.alt = ''; cap.textContent = alts[i]; nr.textContent = list.length > 1 ? `${i + 1} / ${list.length}` : ''; };
  if (list.length > 1) nav.append(make('div', { className: 'turn' }, make('button', { type: 'button', textContent: U.prev, onclick: () => set(i - 1) }), make('button', { type: 'button', textContent: U.nextP, onclick: () => set(i + 1) })));
  const d = make('dialog', { className: 'viewer' }, make('div', { className: 'bar' }, nr, close), pic, nav); d.setAttribute('aria-label', alts[0]);
  close.onclick = () => d.close(); d.onclose = () => d.remove();
  d.onkeydown = (e) => { if (list.length > 1 && /^Arrow(Left|Right)$/.test(e.key)) set(i + (e.key === 'ArrowRight' ? 1 : -1)); };
  let from = 0, swiped = 0; pic.draggable = false; pic.onpointerdown = (e) => { from = e.clientX; }; pic.onpointerup = (e) => { const by = e.clientX - from; if (list.length > 1 && Math.abs(by) > 40) { swiped = Date.now(); set(i + (by < 0 ? 1 : -1)); } };
  pic.onclick = () => { if (Date.now() - swiped > 400) d.close(); };
  document.body.append(d); set(0); d.showModal();
}

/* ---------- Copying, WhatsApp ---------- */
const wa = (to, text) => `https://wa.me/${to}?text=${encodeURIComponent(text)}`;
const openLink = (href) => { const a = make('a', { href, target: '_blank', rel: 'noopener' }); document.body.append(a); a.click(); a.remove(); };
async function copy(text) {
  try { await navigator.clipboard.writeText(text); return true; } catch { /* older browsers */ }
  const t = make('textarea', { value: text }); t.style.cssText = 'position:fixed;opacity:0'; (document.querySelector('dialog[open]') || document.body).append(t); t.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { /* refused */ } t.remove(); return ok;
}
const post = async (body) => { const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 30000); try { const r = await fetch(C.bookingSystem, { method: 'POST', headers: { 'content-type': 'application/json', 'x-palace': '1' }, body: JSON.stringify(body), signal: ctl.signal }); return await r.json(); } finally { clearTimeout(t); } };

/* ---------- The way here ---------- */
function wayPart(root, signal) {
  const map = $('.map', root); if (!map) return;
  const LEGS = { 'bkk-taxi': ['bkk-taxi'], 'bkk-train': ['arl', 'bts', 'walk'], 'dmk-taxi': ['dmk-taxi'], 'dmk-train': ['dmk-bus', 'bts-north', 'bts', 'walk'] }, MIN = { 'bkk-taxi': 30, 'bkk-train': 90, 'dmk-taxi': 65, 'dmk-train': 105 };
  const pick = (n) => $(`[name=${n}]:checked`, root).value, mover = $('.mover', map), t = $('#land', root), say = $('[data-land]', root); let raf = 0;
  const key = () => `${pick('port')}-${pick('mode')}`;
  const time = () => { const [h, m] = (t.value || '14:00').split(':').map(Number), at = h * 60 + m, end = (at + 60 + MIN[key()]) % 1440, ready = (at + 60) % 1440, late = pick('mode') === 'train' && (ready > 1410 || ready < 330); say.textContent = (late ? U.land.late : fill(U.land[pick('mode')], { a: new Date(2020, 0, 1, 0, Math.round(end / 5) * 5).toLocaleTimeString(lang === 'th' ? 'th-TH' : [], { hour: 'numeric', minute: '2-digit' }) })) + (end >= 1380 || end < 360 ? ` ${U.land.desk}` : ''); };
  const set = () => {
    const k = key(), legs = LEGS[k].map((l) => $(`[data-line="${l}"]`, map));
    $$('[data-route]', root).forEach((r) => { r.hidden = r.dataset.route !== k; }); $$('.lines path', map).forEach((p) => p.classList.toggle('on', legs.includes(p)));
    const g = $('[data-gmap]', root); g.href = `https://www.google.com/maps/dir/?api=1&origin=${pick('port') === 'bkk' ? 'Suvarnabhumi+Airport' : 'Don+Mueang+International+Airport'}&destination=Palace+Hostel+589+Soi+Sukhumvit+101+Bangkok&travelmode=${pick('mode') === 'taxi' ? 'driving' : 'transit'}`;
    time(); cancelAnimationFrame(raf);
    const lens = legs.map((p) => p.getTotalLength()), all = lens.reduce((a, b) => a + b, 0), t0 = performance.now(), T = 5200;
    const step = (now) => { let d = (calm ? 1 : clamp((now - t0) / T)) * all, i = 0; while (i < legs.length - 1 && d > lens[i]) d -= lens[i++]; const p = legs[i].getPointAtLength(d); mover.setAttribute('transform', `translate(${p.x} ${p.y})`); if (!calm && now - t0 < T + 1800) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  };
  signal.addEventListener('abort', () => cancelAnimationFrame(raf));
  $$('[name=port],[name=mode]', root).forEach((r) => r.addEventListener('change', set)); t.addEventListener('input', time);
  const done = store.get('ph-way', local()) || {};
  $$('[data-route]', root).forEach((r) => $$('li', r).forEach((li, i) => { const id = `${r.dataset.route}${i}`, b = make('button', { type: 'button', className: 'tick', textContent: U.done }), mark = () => { li.classList.toggle('done', !!done[id]); b.setAttribute('aria-pressed', !!done[id]); }; b.setAttribute('aria-label', `${U.done}: ${$('h3', li).textContent}`); b.onclick = () => { done[id] = !done[id]; store.set('ph-way', done, local()); mark(); }; mark(); li.append(b); }));
  const addr = $('.addr', root);
  $('[data-copy-address]', root).addEventListener('click', async (e) => { const b = e.currentTarget, was = b.textContent; b.textContent = await copy(addr.innerText.replace(/\n+/g, ' ') + ' โทร ' + C.phoneLocal) ? U.copiedA : U.noCopy; setTimeout(() => { b.textContent = was; }, 2600); });
  $('[data-driver]', root).addEventListener('click', () => { const p = make('p', { lang: 'th' }); p.innerHTML = addr.innerHTML; const close = make('button', { type: 'button', className: 'btn', textContent: U.close }), d = make('dialog', { className: 'drive mon' }, p, make('div', { className: 'actions' }, make('a', { className: 'btn', href: 'tel:+' + C.phone, textContent: `${U.call} ${C.phoneLocal}` }), close)); d.setAttribute('aria-label', 'Palace Hostel'); close.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); });
  set();
}

/* ---------- Questions about treatment and teams ---------- */
function askPart(root) {
  const f = $('[data-ask]', root); if (!f) return;
  const kind = f.dataset.ask, v = (id) => $('#' + id, f)?.value.trim() || '', err = $('.err', f), ok = $('.ok', f);
  /* what someone has typed survives a reload */
  const saved = 'ph-ask-' + kind, fields = $$('input,select', f), had = store.get(saved) || {};
  fields.forEach((e) => { if (e.id in had) { if (/checkbox|radio/.test(e.type)) e.checked = had[e.id]; else e.value = had[e.id]; } });
  f.addEventListener('input', () => store.set(saved, Object.fromEntries(fields.map((e) => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.value]))));
  const plan = () => { const p = +v('g-people'), b = Math.min(p, +v('g-bunks')), tw = Math.ceil((p - b) / 2); return { p, b, tw, n: +v('g-nights'), text: [b && fill(U.planBunks, { n: b }), tw && (tw === 1 ? U.planTwin : fill(U.planTwins, { n: tw }))].filter(Boolean).join(U.and) }; };
  if (kind === 'team') {
    const bunks = $('#g-bunks', f);
    const set = () => { bunks.max = v('g-people'); if (had['g-bunks']) { bunks.value = had['g-bunks']; delete had['g-bunks']; } const q = plan(), a = quote('dorm', 1, q.n), c = quote('twin', 2, q.n); $$('[data-out]', f).forEach((o) => { o.textContent = v(o.dataset.out); }); $('[data-plan]', f).textContent = q.text; $('[data-crowd]', f).replaceChildren(...Array.from({ length: q.p }, (_, i) => make('i', { className: i < q.b ? 'bunk' : 'priv' }))); const el = $('[data-plan-cost]', f); el.replaceChildren(fill(U.total, { p: baht((a.each * q.b + c.each * q.tw) * q.n) })); if (a.off) el.append(make('small', { textContent: fill(U.off, { n: a.off }) })); if (!a.real) el.append(make('small', { textContent: U.example })); };
    $$('input[type=range]', f).forEach((r) => r.addEventListener('input', set)); set();
  }
  $$('input[type=date]', f).forEach((d) => { d.min = today(); });
  const text = () => {
    const when = isDate(v('a-when') || v('g-when')) ? show(v('a-when') || v('g-when')) : '', rows = kind === 'team'
      ? [U.askG, [U.companyL, v('g-company')], [U.people, v('g-people')], [U.nights, v('g-nights')], [U.purpose, $('[name=g-for]:checked', f).value], [U.sleeping, plan().text], [U.arrive, when], [U.alsoAsk, $$('[name=g-need]:checked', f).map((c) => c.value).join(', ')]]
      : [U.askT, [U.hospitalL, v('a-hospital') || U.undecided], [U.arrive, when], [U.people, v('a-people')]];
    return [U.ask, ...rows.concat([[U.nameL, v('a-name')], [U.contactL, v('a-contact')]]).filter((r) => typeof r === 'string' || r[1]).map((r) => typeof r === 'string' ? r : `${r[0]}: ${r[1]}`)].join('\n');
  };
  const valid = () => { for (const [id, m] of [['a-name', U.e.name], ['a-contact', U.e.contact]]) { const el = $('#' + id, f), bad = !el.value.trim(); el.setAttribute('aria-invalid', bad); if (bad) { err.textContent = m; el.focus(); return false; } } err.textContent = ''; return true; };
  f.addEventListener('submit', (e) => {
    e.preventDefault(); ok.textContent = ''; if (!valid()) return;
    openLink(wa(C.whatsapp, text())); ok.textContent = U.opened;
  });
  $('[data-copy-ask]', f).addEventListener('click', async () => { if (valid()) ok.textContent = await copy(text()) ? U.copied : U.noCopy; });
}

/* ---------- Booking ---------- */
const newRef = () => { const a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; return 'PH-' + Array.from(crypto.getRandomValues(new Uint8Array(5)), (n) => a[n % a.length]).join(''); };
const phone = (s) => { const t = s.replace(/[\s().-]/g, '').replace(/^00/, '+'); return /^\+\d{8,15}$/.test(t) ? t.slice(1) : ''; };
const mailOk = (s) => /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]{2,}$/.test(s.trim());
/* An email or a WhatsApp number, or both. Returns what is wrong, or null. */
const noNumber = (s) => /^\s*(\+\s*\d{0,3}\s*)?$/.test(s); // empty, or only the code that choosing a country puts there
const reach = (mail, num) => !mail.trim() && noNumber(num) ? ['reach', 'email'] : mail.trim() && !mailOk(mail) ? ['email', 'email'] : noNumber(num) || phone(num) ? null : /^\s*(\+|00)/.test(num) ? ['wa', 'wa'] : ['cc', 'cc'];
/* Choosing a country puts its code into the WhatsApp number, without the 0 people dial at home.
   A number that already has a code chooses the country. */
const dialCode = (o) => (/\(\+(\d+)\)$/.exec(o?.textContent || '') || [])[1] || '';
const withCode = (num, o) => {
  let d = num.replace(/[\s().-]/g, '').replace(/^00/, '+'); const c = dialCode(o), zero = o?.dataset.t ?? '0'; if (!c) return d;
  if (d[0] === '+') { if (!d.startsWith('+' + c)) return d; d = d.slice(c.length + 1); }
  else if (d.startsWith(c) && d.length > +(o.dataset.n || 10) + zero.length) d = d.slice(c.length);
  return `+${c} ${zero && d.startsWith(zero) ? d.slice(zero.length) : d}`;
};
const countryBox = (sel, num, changed) => {
  const codeOf = (s) => { const d = s.replace(/[\s().-]/g, '').replace(/^00/, '+'); return [4, 3, 2, 1].map((n) => d[0] === '+' && d.length > n && [...sel.options].find((o) => !('s' in o.dataset) && dialCode(o) === d.slice(1, n + 1))).find(Boolean); };
  const follow = () => { const o = codeOf(num.value); if (o && dialCode(o) !== dialCode(sel.selectedOptions[0])) sel.value = o.value; };
  const tidy = () => { const v = noNumber(num.value) ? num.value : withCode(num.value, sel.selectedOptions[0]); if (v !== num.value) num.value = v; changed(); };
  sel.value = draft.cc; if (sel.selectedIndex < 0) sel.value = ''; follow();
  sel.addEventListener('change', () => {
    const c = dialCode(sel.selectedOptions[0]), own = codeOf(num.value), rest = own ? num.value.replace(/[\s().-]/g, '').replace(/^00/, '+').slice(dialCode(own).length + 1) : num.value.replace(/^\s*\+\s*/, '');
    if (c) num.value = rest.trim() ? withCode(rest, sel.selectedOptions[0]) : `+${c} `; else if (noNumber(num.value)) num.value = '';
    sel.removeAttribute('aria-invalid'); num.removeAttribute('aria-invalid'); changed(); if (c) { num.focus({ preventScroll: true }); num.setSelectionRange(num.value.length, num.value.length); }
  });
  num.addEventListener('input', () => { follow(); sel.removeAttribute('aria-invalid'); }); num.addEventListener('change', tidy);
  return tidy;
};
const encode = (o) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decode = (s) => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0))));
const cardData = (b) => encode({ n: b.name, a: b.in, z: b.out, r: b.room, g: b.guests, f: b.ref });
const siteUrl = () => C.url ? `${C.url}/${lang === 'th' ? 'th/' : ''}` : hosted || !/^https/.test(location.protocol) ? '' : location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
const cardUrl = (b) => siteUrl() ? `${siteUrl()}card.html#b=${cardData(b)}` : '';
const bookingText = (b) => { const n = nightsOf(b.in, b.out), q = quote(b.room, b.guests, n); return [U.hello, `${U.refL}: ${b.ref}`, `${U.arrive}: ${show(b.in)}`, `${U.leave}: ${show(b.out)} (${nightText(n)})`, `${U.sleeping}: ${U.rooms[b.room]}${q.units > 1 ? ` x ${q.units}` : ''}`, `${U.guestsL}: ${b.guests}`, q.real && !q.ask && `${U.totalL}: ${baht(q.total)}`, `${U.nameL}: ${b.name}`, b.email && `${U.emailL}: ${b.email}`, b.wa && `${U.waL}: ${b.wa.replace(/^(\d)/, '+$1')}`, b.why === 'treatment' && `${U.hospitalL}: ${b.hospital || U.undecided}`, b.why === 'work' && b.company && `${U.companyL}: ${b.company}`, b.flight && `${U.flightL}: ${b.flight}`, b.note && `${U.noteL}: ${b.note}`, cardUrl(b) && `${U.card.view} ${cardUrl(b)}`].filter(Boolean).join('\n'); };

function bookPart(root, signal) {
  const f = $('#book', root); if (!f) return;
  const panes = $$('.pane', f), beads = $$('[data-step]', root), err = $('#b-err', f), next = $('[data-next]', f), send = $('[data-send]', f), back = $('[data-back]', f), sure = $('[data-confirm]', f), hint = make('p', { className: 'hint', textContent: U.chooseRoom }), draw = livingGarland($('[data-sum-malai]', root), signal);
  const now = today(), I = $('#b-in', f), O = $('#b-out', f), cal = $('[data-cal]', f);
  if (draft.in && draft.in < now) Object.assign(draft, { in: '', out: '', step: 0 });
  if (!draft.ref || draft.used) { draft.ref = newRef(); draft.used = false; }
  let month = (draft.in || now).slice(0, 7), sig = '', busy = false;
  const TEXT = ['hospital', 'company', 'name', 'email', 'wa', 'flight', 'note'];
  TEXT.forEach((k) => { const el = $('#b-' + k, f); el.value = draft[k]; el.addEventListener('input', () => { draft[k] = el.value; el.removeAttribute('aria-invalid'); keep(); }); });
  const tidyNumber = countryBox($('#b-cc', f), $('#b-wa', f), () => { draft.wa = $('#b-wa', f).value; draft.cc = $('#b-cc', f).value; keep(); });
  const n = () => Math.max(0, nightsOf(draft.in, draft.out)); next.after(hint); $('[data-how]', f).textContent = U.how;
  if (draft.hospital || draft.company || draft.flight || draft.note || draft.why !== 'holiday') $('.extras', f).open = true;

  const drawCal = () => {
    const two = [0, 1].map((k) => { const [y, m] = month.split('-').map(Number); return new Date(Date.UTC(y, m - 1 + k, 1)).toISOString().slice(0, 10); });
    cal.replaceChildren(...two.map((first, k) => {
      const cap = make('div', { className: 'cap' }), shift = (s) => { const [y, m] = month.split('-').map(Number); month = new Date(Date.UTC(y, m - 1 + s, 1)).toISOString().slice(0, 7); drawCal(); }, btn = (t, s, off) => make('button', { type: 'button', textContent: t, tabIndex: -1, disabled: off, onclick: () => shift(s) });
      cap.append(k ? make('span') : btn('‹', -1, month <= now.slice(0, 7)), show(first, { month: 'long', year: 'numeric' }), k || innerWidth < 704 ? btn('›', 1, false) : make('span'));
      const tb = make('tbody'), size = new Date(Date.UTC(+first.slice(0, 4), +first.slice(5, 7), 0)).getUTCDate(); let tr = make('tr'); for (let i = 0; i < dow(first); i++) tr.append(make('td'));
      for (let d = 0; d < size; d++) { const day = plus(first, d), b = make('button', { type: 'button', textContent: d + 1, tabIndex: -1, disabled: day < now, onclick: () => { if (!draft.in || draft.out || day <= draft.in) Object.assign(draft, { in: day, out: '' }); else draft.out = day; sync(); } }); if (draft.in && day >= draft.in && (day < draft.out || day === draft.in)) b.className = `in ${DAYS[dow(day)]}`; if (day === draft.in) b.classList.add('a'); if (day === draft.out) b.className = 'z'; tr.append(make('td', {}, b)); if (dow(day) === 6) { tb.append(tr); tr = make('tr'); } }
      if (tr.children.length) tb.append(tr);
      const head = make('tr'); DAYS.forEach((c, i) => head.append(make('th', { className: c }, show(plus('2023-01-01', i), { weekday: lang === 'th' ? 'narrow' : 'short' }), make('span'))));
      return make('div', { className: 'month' }, cap, make('table', {}, make('thead', {}, head), tb));
    }));
  };
  const buttons = () => { const s = draft.step || 0; back.hidden = !s; next.textContent = s ? U.confirm : U.seeRooms; next.hidden = s === 1 && !draft.room; hint.hidden = !(s === 1 && !draft.room); };
  const sum = () => {
    const k = n(), q = draft.room && k ? quote(draft.room, draft.guests, k) : null;
    $('[data-sum-nights]', root).textContent = k ? nightText(k) : U.pick;
    const lines = $('[data-sum-lines]', root); lines.replaceChildren(); [draft.in && draft.out && `${show(draft.in)} – ${show(draft.out)}`, draft.room && U.rooms[draft.room], q && q.units > 1 && (draft.room === 'dorm' ? fill(U.needBeds, { n: q.units }) : fill(U.need, { n: q.units, g: draft.guests })), guestText(draft.guests)].filter(Boolean).forEach((l, i) => { if (i) lines.append(make('br')); lines.append(l); });
    const cost = $('[data-sum-cost]', root); if (q) priceLines(cost, q, draft.room, k); else cost.replaceChildren();
    const s = `${draft.in}|${draft.out}`; if (s !== sig) { sig = s; draw(k ? flowersFor(k, dow(draft.in)).days : [], draft.in ? dow(draft.in) : 0); }
    sure.hidden = !draft.room; if (draft.room && k) { $('[data-confirm-room]', f).textContent = `${U.rooms[draft.room]}${q.units > 1 ? ` x ${q.units}` : ''}`; $('[data-confirm-dates]', f).textContent = `${show(draft.in)} – ${show(draft.out)}, ${nightText(k)}, ${guestText(draft.guests)}`; } buttons();
    $$('[data-pick-price]', f).forEach((e) => { const r = e.dataset.pickPrice, p = quote(r, draft.guests, k || 1), t = p.closed ? U.closed : ''; e.textContent = [p.ask ? U.askPrice : `${fill(U.aNight, { p: baht(p.each) })} ${r === 'dorm' ? U.bed : U.room}`, t].filter(Boolean).join('. '); e.closest('.pick').classList.toggle('off', p.closed); });
  };
  const sync = () => { I.value = draft.in; O.value = draft.out; for (const el of [I, O]) el.parentNode.toggleAttribute('data-empty', !el.value); I.min = now; O.min = plus(draft.in || now, 1); $$('[data-nights]', f).forEach((b) => b.setAttribute('aria-pressed', +b.dataset.nights === n())); $('#b-guests', f).textContent = draft.guests; $$('[name=room]', f).forEach((r) => { r.checked = r.value === draft.room; }); $$('[name=why]', f).forEach((r) => { r.checked = r.value === draft.why; }); $$('[data-if]', f).forEach((d) => { d.hidden = d.dataset.if !== draft.why; }); err.textContent = ''; drawCal(); sum(); keep(); };
  I.addEventListener('change', () => { draft.in = isDate(I.value) ? I.value : ''; if (draft.in && draft.out <= draft.in) draft.out = plus(draft.in, 1); if (draft.in) month = draft.in.slice(0, 7); sync(); });
  O.addEventListener('change', () => { draft.out = isDate(O.value) ? O.value : ''; sync(); });
  /* An iPhone offers today as the leaving day, even when it is too early */
  O.addEventListener('blur', () => { const first = plus(draft.in || now, 1); if (draft.out && draft.out < first) { draft.out = first; sync(); } });
  $$('[data-nights]', f).forEach((b) => b.addEventListener('click', () => { draft.in ||= plus(now, 1); draft.out = plus(draft.in, +b.dataset.nights); sync(); }));
  $$('[data-g]', f).forEach((b) => b.addEventListener('click', () => { draft.guests = clamp(draft.guests + +b.dataset.g, 1, 60); sync(); }));
  $$('[name=room]', f).forEach((r) => { r.addEventListener('change', () => { draft.room = r.value; sync(); }); r.addEventListener('click', (e) => { if (e.detail) setTimeout(() => sure.scrollIntoView({ block: 'center' }), 80); }); }); $$('[name=why]', f).forEach((r) => r.addEventListener('change', () => { draft.why = r.value; sync(); }));

  const bad = (m, id) => { err.textContent = m; const el = id && $('#' + id, f); if (el) { el.setAttribute('aria-invalid', true); el.focus(); } return false; };
  const check = (s) => {
    $$('[aria-invalid]', f).forEach((e) => e.removeAttribute('aria-invalid'));
    if (s === 0) { if (!isDate(draft.in)) return bad(U.e.in, 'b-in'); if (draft.in < now) return bad(U.e.past, 'b-in'); if (!isDate(draft.out) || n() < 1) return bad(U.e.out, 'b-out'); tidyNumber(); const miss = reach(draft.email, draft.wa); return miss ? bad(U.e[miss[0]], 'b-' + miss[1]) : true; }
    if (s === 1) { if (!C.rooms[draft.room]) return bad(U.e.room); return C.rooms[draft.room].closed ? bad(U.e.full) : draft.name.trim() ? true : bad(U.e.name, 'b-name'); }
    return true;
  };
  const to = (s, focus = true) => { if (s && !check(0)) s = 0; draft.step = s; keep(); panes.forEach((p, i) => p.classList.toggle('on', i === s)); beads.forEach((b, i) => { b.removeAttribute('aria-current'); if (i === s) b.setAttribute('aria-current', 'step'); b.parentNode.classList.toggle('done', i < s); b.disabled = i > s; }); send.hidden = true; buttons(); if (focus) { $('h2', panes[s]).focus({ preventScroll: true }); const top = $('.book-top', root).offsetTop; if (scrollY > top + 40 || innerWidth < 960) scrollTo({ top: Math.max(0, f.getBoundingClientRect().top + scrollY - 90) }); } };
  const booking = () => ({ ...draft, name: draft.name.trim().slice(0, 60), email: draft.email.trim(), wa: phone(draft.wa) });
  const done = (extra) => { const b = { ...booking(), ...extra }; store.set('ph-card', b); memoryCard = b; draft.used = true; draft.step = 0; keep(); return b; };
  const leave = (b) => go('card.html', `b=${cardData(b)}`);
  back.addEventListener('click', () => { err.textContent = ''; to(0); }); beads.forEach((b, i) => b.addEventListener('click', () => { err.textContent = ''; to(i); }));
  send.addEventListener('click', () => { setTimeout(() => letter(done({ state: 'wa', opened: true }), { after: leave }), 400); });
  f.addEventListener('submit', async (e) => {
    e.preventDefault(); if (busy || !check(draft.step)) return; err.textContent = ''; if (!draft.step) return to(1);
    if (!C.bookingSystem) { beads[2].setAttribute('aria-current', 'step'); letter(done({ state: hosted ? 'demo' : 'wa' }), { after: leave }); return; }
    busy = true; next.setAttribute('aria-disabled', true); const b = booking();
    const answer = post({ type: 'booking', lang, ref: b.ref, in: b.in, out: b.out, room: b.room, guests: b.guests, why: b.why, hospital: b.why === 'treatment' ? b.hospital : '', company: b.why === 'work' ? b.company : '', name: b.name, email: b.email, wa: b.wa, flight: b.flight, note: b.note, total: quote(b.room, b.guests, nightsOf(b.in, b.out)).total, site: $('#b-site', f).value }).then((r) => { if (!r.ok) throw r; /* until the hostel has been told by email, the guest still has to send the booking on WhatsApp */ const b = done({ ref: r.ref, state: !r.told ? 'wa' : r.status === 'Confirmed' ? 'ok' : 'asked', emailed: r.emailed, photo: !!r.photo }); if (r.photo) { store.set('ph-photo', { ref: b.ref, key: r.photo }); handIn(b); } return b; });
    answer.catch(() => {}); // letter() reports it once the envelope has landed
    try { await letter(b, { wait: answer, after: leave }); }
    catch (r) { if (r?.error === 'full') { C.rooms[b.room].closed = true; sum(); bad(U.e.full); } else if (r?.error === 'price') bad(U.e.price); else { err.textContent = U.e.net; send.href = wa(C.whatsapp, bookingText(b)); send.hidden = false; } }
    finally { busy = false; next.removeAttribute('aria-disabled'); }
  });
  sync(); to(Math.min(1, draft.step || 0), false); err.textContent = '';
}

/* ---------- Thank-you card ---------- */
let memoryCard = null;
function readCard() {
  const mine = memoryCard || store.get('ph-card'), m = /[#&]b=([\w-]+)/.exec(location.hash);
  if (m) try { const o = decode(m[1]); if (typeof o.n === 'string' && isDate(o.a) && isDate(o.z) && o.z > o.a && C.rooms[o.r]) { if (mine && mine.ref === o.f) return mine; return { name: o.n.slice(0, 60), in: o.a, out: o.z, room: o.r, guests: clamp(Math.round(+o.g) || 1, 1, 60), ref: String(o.f || '').replace(/[^\w-]/g, '').slice(0, 12), visitor: true }; } } catch { /* not a card */ }
  return m ? null : mine;
}
async function drawCard(cv, b, ribbon) {
  const face = lang === 'th' ? 'ขอบคุณ' : 'Thank you ขอบคุณ';
  await Promise.all(['400 80px Chonburi', '600 36px Anuphan', '400 60px Damion'].map((f) => document.fonts.load(f, face + b.name).catch(() => 0)));
  const x = cv.getContext('2d'), W = 1080, H = 1350, d = dow(b.in), on = DARK[d] ? '#fff' : INK, n = nightsOf(b.in, b.out);
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = x.createPattern(lattice(d, 120), 'repeat'); x.fillRect(0, 0, W, H);
  x.strokeStyle = DARK[d] ? GOLD : INK; x.lineWidth = 6; x.strokeRect(34, 34, W - 68, H - 68); x.lineWidth = 2; x.strokeRect(48, 48, W - 96, H - 96);
  for (const [X, Y] of [[41, 41], [W - 41, 41], [41, H - 41], [W - 41, H - 41]]) { x.fillStyle = FIELD[d]; x.beginPath(); x.arc(X, Y, 34, 0, 7); x.fill(); bloom(x, X, Y, 30, DARK[d] ? GOLD : '#fff', Math.PI / 8); }
  const cx = W / 2, cy = 440, R = 318; x.fillStyle = FIELD[d]; x.beginPath(); x.ellipse(cx, cy, R, R * 1.08, 0, 0, 7); x.fill();
  garland(x, cx, cy, R, flowersFor(n, d).days, { ribbon, tail: .78 });
  x.textAlign = 'center'; x.fillStyle = on; const put = (t, y, font, max = 480) => { let s = parseInt(font.match(/(\d+)px/)[1]); do { x.font = font.replace(/\d+px/, s + 'px'); s -= 2; } while (x.measureText(t).width > max && s > 20); x.fillText(t, cx, y); };
  put(lang === 'th' ? 'ขอบคุณ' : U.card.thanks, 372, '400 82px Chonburi, serif');
  const name = b.name || ''; x.font = '400 58px Chonburi, serif'; const words = name.split(/\s+/); if (x.measureText(name).width > 470 && words.length > 1) { const mid = Math.ceil(words.length / 2); put(words.slice(0, mid).join(' '), 458, '400 58px Chonburi, serif'); put(words.slice(mid).join(' '), 526, '400 58px Chonburi, serif'); } else put(name, 472, '400 64px Chonburi, serif');
  if (lang !== 'th') put('ขอบคุณ', 594, '400 46px Chonburi, serif', 300);
  x.fillStyle = FIELD[d]; x.fillRect(90, 1054, W - 180, 224); x.fillStyle = on;
  put(`${show(b.in, { weekday: 'short', day: 'numeric', month: 'short' })} – ${show(b.out)}`, 1100, '700 42px Anuphan, sans-serif', 860);
  put(`${nightText(n)}, ${U.rooms[b.room]}, ${guestText(b.guests)}`, 1150, '500 34px Anuphan, sans-serif', 860);
  put('Palace Hostel', 1222, '400 66px Damion, cursive', 600); put(`${b.ref ? b.ref + '   ' : ''}${C.phoneText}`, 1268, '500 28px Anuphan, sans-serif', 860);
  cv.setAttribute('aria-label', fill(U.card.alt, { name, nights: nightText(n) }));
}
/* The hostel's WhatsApp answers the guest with a photo of the letter. This hands that photo in, out of sight.
   If the guest leaves the page too soon, the next page with the letter does it. */
async function handIn(b) {
  const job = store.get('ph-photo'); if (job?.ref !== b.ref) return;
  const cv = make('canvas', { width: 1080, height: 1350 }); await drawCard(cv, b, dow(b.in)); const pic = await new Promise((r) => cv.toBlob(r, 'image/jpeg', .88)); if (!pic) return;
  for (const t of [0, 2000, 8000]) { await wait_(t); try { const r = await fetch(`${C.bookingSystem.replace(/book$/, 'letter')}?ref=${b.ref}`, { method: 'POST', headers: { 'content-type': 'image/jpeg', 'x-palace': '1', 'x-letter': job.key }, body: pic }); if (r.ok || r.status < 500) return store.set('ph-photo', null); } catch { /* try again */ } }
}
function cardPart(root) {
  const cv = $('#card', root); if (!cv) return;
  const b = readCard(); $('[data-empty]', root).hidden = !!b; $('[data-full]', root).hidden = !b; if (!b) return;
  const T = U.card, note = $('[data-card-note]', root); let born = dow(b.in);
  $('[data-card-title]', root).textContent = fill(T.title, { name: b.name }).replace('Thank you', 'Thank\u00a0you');
  $('[data-card-state]', root).textContent = stateText(b);
  if (!b.visitor && (b.state === 'wa' || (b.photo && b.wa))) { const a = $('[data-hostel-wa]', root); $('[data-again]', root).hidden = false; a.href = wa(C.whatsapp, bookingText(b)); if (b.state !== 'wa') a.textContent = U.post.getWa; } if (b.photo && !b.visitor && !hosted) handIn(b);
  const words = cardWords(b), self = selfLinks(b); $('[data-self-wa]', root).href = self.wa; $('[data-self-mail]', root).href = self.mail;
  $('[data-gcal]', root).href = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Palace Hostel, Bangkok')}&dates=${b.in.replace(/-/g, '')}/${b.out.replace(/-/g, '')}&location=${encodeURIComponent('Palace Hostel, 589 Soi Sukhumvit 101, Bangkok 10260')}&details=${encodeURIComponent(words)}`;
  const paint = () => { $$('[data-born]', root).forEach((e) => e.setAttribute('aria-pressed', +e.dataset.born === born && paint.chosen)); return drawCard(cv, b, born); };
  $$('[data-born]', root).forEach((e) => e.addEventListener('click', () => { born = +e.dataset.born; paint.chosen = true; paint(); }));
  const blob = () => new Promise((r) => cv.toBlob(r, 'image/png')), file = `palace-hostel-${b.ref || 'card'}.png`;
  $('[data-save]', root).addEventListener('click', async () => {
    const pic = await blob(); note.textContent = '';
    if (hosted) { try { const dl = await window.claude.use('downloads'); await dl.save({ filename: file, data: pic }); note.textContent = T.saved; } catch { note.textContent = T.notSaved; } return; }
    const a = make('a', { href: URL.createObjectURL(pic), download: file }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); note.textContent = T.saved;
  });
  const share = $('[data-share]', root); if (!hosted && navigator.canShare?.({ files: [new File([], 'a.png', { type: 'image/png' })] })) { share.hidden = false; share.addEventListener('click', async () => { try { await navigator.share({ files: [new File([await blob()], file, { type: 'image/png' })], text: 'Palace Hostel, Bangkok' }); } catch { /* closed */ } }); }
  paint(); $('[data-replay]', root).addEventListener('click', () => letter(b));
  if (store.get('ph-seen') !== b.ref) letter(b);
}
const withPhoto = (b, text) => b.photo && (b.wa || b.state === 'wa') ? `${text.trim()} ${b.state === 'wa' ? U.post.photo : U.post.photoToo}` : text;
const stateText = (b) => {
  const T = U.card; if (b.visitor) return fill(T.see, { day: show(b.in, { weekday: 'long', day: 'numeric', month: 'long' }) }); if (b.state === 'demo') return T.demo; if (b.state === 'wa') return b.opened ? U.opened : withPhoto(b, T.wait);
  return withPhoto(b, `${b.state === 'ok' ? T.ok : T.asked} ${sentText(b)}`);
};
const sentText = (b) => b.emailed ? fill(U.card.toMail, { email: b.email }) : b.email ? U.card.toNone : '';
const cardWords = (b) => { const T = U.card, link = cardUrl(b), status = b.visitor || b.state === 'demo' ? '' : b.state === 'ok' ? T.booked : T.request; return [`${fill(T.title, { name: b.name })} / ขอบคุณ`, 'Palace Hostel, Bangkok', status && `${status}: ${b.ref}`, `${show(b.in)} – ${show(b.out)} (${nightText(nightsOf(b.in, b.out))})`, `${U.rooms[b.room]}, ${guestText(b.guests)}`, '589 Soi Sukhumvit 101 (Punnawithi 17), Bangkok 10260', C.phoneText, link && `${T.view} ${link}`].filter(Boolean).join('\n'); };
const selfLinks = (b) => { const w = cardWords(b); return { wa: wa(b.wa || '', w), mail: `mailto:${encodeURIComponent(b.email || '').replace('%40', '@')}?subject=${encodeURIComponent(U.card.mail)}&body=${encodeURIComponent(w.replace(/\n/g, '\r\n'))}` }; };

/* ---------- The envelope ---------- */
const tag = (s) => { const t = make('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const petals = (r, f, c = GOLD) => `<g stroke="${INK}" stroke-width="${r * .06}">${Array.from({ length: 8 }, (_, i) => `<ellipse cy="${-r * .62}" rx="${r * .27}" ry="${r * .38}" fill="${f}" transform="rotate(${i * 45})"/>`).join('')}<circle r="${r * .3}" fill="${c}"/></g>`;
const stripes = (id, w = 16) => `<defs><pattern id="${id}" width="${w * 11.2}" height="400" patternUnits="userSpaceOnUse" patternTransform="skewX(-38)">${FIELD.map((c, i) => `<rect x="${i * w * 1.6}" width="${w}" height="400" fill="${c}"/>`).join('')}</pattern></defs>`;
const mini = (id) => `<svg viewBox="0 0 60 40" aria-hidden="true">${stripes(id, 4)}<rect width="60" height="40" rx="3" fill="url(#${id})"/><rect x="3.5" y="3.500" width="53" height="33" fill="#fff"/><path d="M4 4L30 22 56 4" fill="none" stroke="${INK}" stroke-width="1.500"/></svg>`;
const SIGN = { wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.700 13.600L3 21l4.600-1.200A9 9 0 1 0 12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 8c-1.500 2.500 3.500 8 7 7l.500-2-2.300-1-1 1c-1.200-.4-2-1.300-2.400-2.400l1-1L10.800 7.500z" fill="currentColor"/></svg>', mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6.500L21 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>' };
const wait_ = (t) => new Promise((r) => setTimeout(r, t));
async function letter(b, { wait, after } = {}) {
  const P = U.post, day = dow(b.in), pat = lattice(day).toDataURL(), kind = () => b.visitor ? 'see' : b.state;
  const d = make('dialog', { className: 'post' }); d.setAttribute('aria-labelledby', 'post-h');
  d.innerHTML = `<div class="post-in"><div class="cell"></div><div class="copy stack"><h2 id="post-h" tabindex="-1"></h2><p class="lead" data-say></p><p data-hostel-row hidden><a class="btn" data-hostel target="_blank" rel="noopener" href="#"></a></p><ul class="sends" hidden></ul><p><button type="button" class="btn" data-keep></button></p></div></div>
<div class="mail" aria-hidden="true"><div class="back-in" style="background-image:url(${pat})"></div><div class="slot"></div>
<svg class="pocket" viewBox="0 0 500 320">${stripes('s1')}<path d="M0 6L250 172 500 6V312Q500 320 492 320H8Q0 320 0 312Z" fill="#fff"/><path d="M0 6L16 16.600V304H484V16.600L500 6V312Q500 320 492 320H8Q0 320 0 312Z" fill="url(#s1)"/><path d="M16 304L226 150Q250 134 274 150L484 304Z" fill="#fff"/><path d="M0 6L250 172 500 6M16 304L226 150Q250 134 274 150L484 304" fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/></svg>
<div class="flap"><svg viewBox="0 0 500 214">${stripes('s2')}<path d="M0 0H500L266 184Q250 196 234 184Z" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M0 0H500L478 17H22Z" fill="url(#s2)"/><g transform="translate(250 178)">${petals(34, '#fff')}</g></svg><i style="background-image:url(${pat})"></i></div>
<div class="face"><svg viewBox="0 0 500 320">${stripes('s3')}<rect width="500" height="320" rx="8" fill="#fff"/><path fill="url(#s3)" fill-rule="evenodd" d="M8 0H492Q500 0 500 8V312Q500 320 492 320H8Q0 320 0 312V8Q0 0 8 0ZM16 16V304H484V16Z"/><g transform="translate(384 36)"><rect width="80" height="94" fill="#fff" stroke="${INK}" stroke-width="5" stroke-linecap="round" stroke-dasharray=".1 8.700"/><rect x="8" y="8" width="64" height="78" fill="${FIELD[day]}"/><g transform="translate(40 47)">${petals(25, DARK[day] ? '#fff' : '#fff', DARK[day] ? GOLD : '#c4201d')}</g></g><g fill="none" stroke="${INK}" stroke-width="2" opacity=".75"><circle cx="336" cy="82" r="36"/><circle cx="336" cy="82" r="29"/><path d="M372 66q12-7 24 0t24 0 24 0M374 78q12-7 24 0t24 0 24 0M374 90q12-7 24 0t24 0 24 0"/></g><g font-family="Anuphan,sans-serif" font-weight="700" font-size="10" text-anchor="middle" fill="${INK}"><text x="336" y="80">BANGKOK</text><text x="336" y="93">10260</text></g></svg><p><span data-to></span><b></b><span data-when></span></p></div></div>
<p class="post-say" role="status"></p><button type="button" class="btn line skip-it"></button>`;
  $('[data-to]', d).textContent = P.to; $('.skip-it', d).textContent = P.skip;
  $('.face b', d).textContent = b.name; $('[data-when]', d).textContent = `${show(b.in, { day: 'numeric', month: 'long', year: 'numeric' })}`; $('[data-keep]', d).textContent = P.keep;
  const cell = $('.cell', d), mail = $('.mail', d), slot = $('.slot', d), pocket = $('.pocket', d), flap = $('.flap', d), inside = $('.back-in', d), face = $('.face', d), say = $('.post-say', d), copyBox = $('.copy', d), sends = $('.sends', d), cv = make('canvas', { className: 'letter', width: 1080, height: 1350 }); cv.setAttribute('role', 'img');
  let quick = calm, open = true, pending = !!wait, failed = null; const running = new Set();
  const run = (el, frames, duration, easing = 'ease-in-out') => { if (!open) return; const a = el.animate(frames, { duration: quick ? 1 : duration, easing, fill: 'forwards' }); running.add(a); return a.finished.catch(() => 0).finally(() => running.delete(a)); };
  const pause = async (t) => { for (let i = 0; i < t && !quick && open; i += 50) await wait_(50); };
  const hurry = () => { if (pending) return; quick = true; running.forEach((a) => a.finish()); };
  const closed = new Promise((r) => { d.onclose = () => { open = false; running.forEach((a) => a.cancel()); d.remove(); r(); }; });
  d.oncancel = (e) => { if (pending) e.preventDefault(); };
  $('.skip-it', d).onclick = hurry; mail.onclick = hurry; $('[data-keep]', d).onclick = () => d.close();
  document.body.append(d); d.showModal(); say.textContent = wait ? P.sealing : P.here; $('.skip-it', d).hidden = pending;

  /* 1. The envelope lands, address side up, and waits there while the booking is made */
  slot.style.visibility = 'hidden';
  await run(mail, [{ transform: 'translateY(-90vh) rotate(-14deg)' }, { transform: 'translateY(0) rotate(2deg)', offset: .8 }, { transform: 'translateY(0) rotate(0)' }], 850, 'cubic-bezier(.3,.9,.4,1)');
  if (wait) { try { b = await wait; } catch (e) { failed = e || {}; } pending = false; }
  if (failed) { d.close(); await closed; throw failed; }
  store.set('ph-seen', b.ref); if (!open) { after?.(b); return; }
  $('.skip-it', d).hidden = false; say.textContent = P.here; const drawn = drawCard(cv, b, day);

  /* 2. What the letter says next to it */
  const T = U.card, self = selfLinks(b), told = b.state === 'ok' || b.state === 'asked', list = b.visitor ? [] : [['wa', 'WhatsApp', !told && b.wa && '+' + b.wa], ['mail', U.emailL, b.email, b.emailed]].filter((r) => r[2]);
  $('#post-h', d).textContent = fill(P.h[kind()], { name: b.name }); $('[data-say]', d).textContent = kind() === 'wa' && !b.opened ? withPhoto(b, P.waSay) : kind() === 'ok' ? withPhoto(b, sentText(b)) : kind() === 'asked' ? withPhoto(b, `${P.soon} ${sentText(b)}`) : stateText(b); sends.hidden = !list.length;
  const rows = list.map(([k, name, to, sent]) => { const st = make('span', { className: 'st' }), li = make('li', {}, make('span', { className: 'ic', innerHTML: SIGN[k] }), make('b', { textContent: name }), make('span', { className: 'to', textContent: to }), st); sends.append(li); return { li, fly: !told || sent, land() { li.classList.add('in'); if (b.state === 'demo') st.textContent = P.demo; else if (sent) { li.classList.add('sent'); st.textContent = P.sent; } else if (k === 'wa') st.textContent = P.withIt; else st.append(make('a', { href: self[k], target: '_blank', rel: 'noopener', textContent: told ? P.notSent : P.ready })); } }; });
  if ((b.state === 'wa' || (told && b.wa)) && !b.visitor) { const h = $('[data-hostel]', d); $('[data-hostel-row]', d).hidden = false; h.textContent = told ? P.getWa : P.hostel; h.href = wa(C.whatsapp, bookingText(b)); $('[data-keep]', d).classList.add('line'); }
  await drawn; await pause(550);

  /* 3. Turn it over, lift the flap, slide the letter out */
  if (!calm && open) {
    await run(mail, [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], 220, 'ease-in'); face.hidden = true; await run(mail, [{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], 240, 'ease-out'); mail.getAnimations().forEach((a) => a.cancel()); await pause(300);
    const R = cell.getBoundingClientRect(), S = slot.getBoundingClientRect(), E = pocket.getBoundingClientRect(), k = E.width * .86 / R.width, x = E.left + E.width * .07 - R.left, y0 = E.top + E.height * .05 - R.top, y1 = E.bottom - E.height * .07 - R.height * k - R.top;
    Object.assign(cv.style, { position: 'absolute', left: R.left - S.left + 'px', top: R.top - S.top + 'px', width: R.width + 'px', transformOrigin: '0 0', transform: `translate(${x}px,${y0}px) scale(${k})` }); slot.style.clipPath = `inset(-100vh -100vw ${S.bottom - E.bottom + 3}px -100vw)`; slot.append(cv);
    await run(flap, [{ transform: 'scaleY(1)' }, { transform: 'scaleY(0)' }], 260, 'ease-in'); flap.classList.add('up'); slot.style.visibility = ''; await run(flap, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(-1)' }], 280, 'ease-out');
    await run(cv, [{ transform: `translate(${x}px,${y0}px) scale(${k})` }, { transform: `translate(${x}px,${y1}px) scale(${k})` }], 950, 'cubic-bezier(.4,0,.2,1)'); slot.style.clipPath = ''; say.textContent = '';
    const drop = [{ transform: 'none' }, { transform: 'translateY(110vh) rotate(4deg)' }];
    await Promise.all([run(cv, [{ transform: `translate(${x}px,${y1}px) scale(${k})` }, { transform: 'none' }], 800, 'cubic-bezier(.3,0,.1,1)'), run(inside, drop, 750, 'ease-in'), run(pocket, drop, 750, 'ease-in'), run(flap, [{ transform: 'scaleY(-1)' }, { transform: 'translateY(110vh) scaleY(-1)' }], 750, 'ease-in')]);
  }
  cv.removeAttribute('style'); cv.getAnimations().forEach((a) => a.cancel()); cell.append(cv); mail.remove(); d.classList.add('open'); $('.skip-it', d).remove(); say.textContent = '';
  $('#post-h', d).focus({ preventScroll: true });

  /* 4. One small envelope for each place it goes to */
  if (open && !calm) await pause(500);
  await Promise.all(rows.map(async (r, i) => {
    if (open && !quick && r.fly) {
      await pause(i * 380); const from = cv.getBoundingClientRect(), to = $('.ic', r.li).getBoundingClientRect(), e = make('i', { className: 'fly', innerHTML: mini('m' + i) }); d.append(e);
      const w = Math.min(150, from.width * .4), fx = from.left + from.width / 2 - w / 2, fy = from.top + from.height * .5, tx = to.left + to.width / 2 - w / 2, ty = to.top + to.height / 2 - w / 3; e.style.width = w + 'px';
      await run(e, [{ transform: `translate(${fx}px,${fy}px) scale(.2)`, opacity: 0 }, { transform: `translate(${fx}px,${fy - 60}px) scale(1) rotate(-8deg)`, opacity: 1, offset: .25 }, { transform: `translate(${(fx + tx) / 2}px,${Math.min(fy, ty) - 110}px) scale(.8) rotate(10deg)`, opacity: 1, offset: .62 }, { transform: `translate(${tx}px,${ty}px) scale(.22) rotate(0)`, opacity: 1 }], 1500, 'cubic-bezier(.45,.05,.35,1)'); e.remove();
    }
    if (open) r.land();
  }));
  await closed; after?.(b);
}

/* ---------- Places and hospitals: maps, filters, the way there ---------- */
const flower = `<g class="fl">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-6" rx="4" ry="5.500" transform="rotate(${a})"/>`).join('')}<circle r="3.200"/></g>`;
/* Fits [latitude, longitude] points into a W x H picture */
function project(pts, W, H, pad, span) {
  let [a, z] = [Math.min(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[0]))], [l, r] = [Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[1]))]; const q = .972, k = Math.min((W - pad[1] * 2) / Math.max((r - l) * q, span), (H - pad[0] * 2) / Math.max(z - a, span)), mx = (l + r) / 2, my = (a + z) / 2;
  return ([lat, lng]) => [W / 2 + (lng - mx) * q * k, H / 2 - (lat - my) * k];
}
const pathOf = (pts) => 'M' + pts.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L');
const soft = (pts) => { let s = `M${pts[0].map((v) => v.toFixed(1)).join(' ')}`; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c; s += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, ...c].map((v) => v.toFixed(1)).join(' ')}`; } return s; };
const ground = (M, at, bkk) => bkk ? `<path class="river" d="${soft(M.river.map(at))}"/><g class="net">${Object.values(M.lines).map((l) => `<path d="${pathOf(l.map((k) => at(M.st[k])))}"/>`).join('')}</g>` : `<path class="land-shape" d="${M.outline.map((r) => pathOf(r.map(([x, y]) => at([y, x]))) + 'Z').join('')}"/>`;
const house = (x, y) => `<g transform="translate(${x} ${y})"><path d="M-13 9V-6L0-19 13-6V9Z" class="house"/></g>`;
function drawWay(svg, spot) {
  const M = window.PHmap, W = 560, H = 460, bkk = /bangkok|hospital/.test(spot.dataset.area), legs = JSON.parse(spot.dataset.legs).map(([c, pts]) => [c, pts.map((p) => typeof p === 'string' ? M.st[p] : p)]), end = spot.dataset.at.split(',').map(Number), all = legs.flatMap((l) => l[1]).concat([end]);
  const at = project(all, W, H, [64, 96], bkk ? .03 : 1), [hx, hy] = at(M.home), [ex, ey] = at(end), used = [[hx - 16, hy - 22, hx + 16, hy + 12], [ex - 14, ey - 14, ex + 14, ey + 14]], names = [];
  const name = (p, text, big) => { const [x, y] = at(p), w = text.length * (big ? 10.4 : 9.2) + 6, h = 22, hit = (b) => used.filter((u) => b[0] < u[2] && b[2] > u[0] && b[1] < u[3] && b[3] > u[1]).length + (b[0] < 2 || b[2] > W - 2 || b[1] < 2 || b[3] > H - 2 ? 3 : 0); const c = [[x + 21, y + 6, 'start'], [x - 21, y + 6, 'end'], [x, y - 24, 'middle'], [x, y + 32, 'middle'], [x + 13, y + 25, 'start'], [x - 13, y - 14, 'end'], [x + 13, y - 14, 'start'], [x - 13, y + 25, 'end']].map(([X, Y, a]) => { const l = a === 'start' ? X : a === 'end' ? X - w : X - w / 2; return [X, Y, a, [l, Y - 17, l + w, Y - 17 + h]]; }).sort((m, n) => hit(m[3]) - hit(n[3]))[0]; used.push(c[3]); names.push(`<text x="${c[0].toFixed(1)}" y="${c[1].toFixed(1)}" text-anchor="${c[2]}"${big ? ' class="b"' : ''}>${safe(text)}</text>`); };
  const lines = legs.map(([c, pts]) => { const q = pts.map(at); if (c !== 'air') return `<path class="${c}" d="${pathOf(q)}"/>`; const [a, z] = q, mx = (a[0] + z[0]) / 2 + (z[1] - a[1]) * .16, my = (a[1] + z[1]) / 2 - (z[0] - a[0]) * .16; return `<path class="air" d="M${a[0]} ${a[1]}Q${mx} ${my} ${z[0]} ${z[1]}"/>`; });
  name(M.home, 'Palace Hostel', 1); name(end, svg.dataset.name, 1);
  const seen = new Set(), dots = []; if (bkk) legs.forEach(([c, pts]) => { if (/walk|cab|boat/.test(c)) return; for (const p of [pts[0], pts.at(-1)]) { const [x, y] = at(p), key = `${Math.round(x / 14)}|${Math.round(y / 14)}`; if (seen.has(key)) continue; seen.add(key); dots.push(`<circle class="stop" cx="${x}" cy="${y}" r="7"/>`); used.push([x - 9, y - 9, x + 9, y + 9]); name(p, p[lang === 'th' ? 3 : 2]); } }); else legs.slice(0, -1).forEach(([, pts]) => { const [x, y] = at(pts.at(-1)); if (Math.hypot(x - hx, y - hy) > 20) dots.push(`<circle class="stop" cx="${x}" cy="${y}" r="6"/>`); });
  svg.innerHTML = `${ground(M, at, bkk)}<g class="legs">${lines.join('')}</g>${dots.join('')}${house(hx, hy)}<g class="pin on" transform="translate(${ex} ${ey}) scale(1.500)">${flower}</g>${names.join('')}<g class="mover"><circle r="11"/><circle r="4"/></g>`;
  const paths = $$('.legs path', svg), lens = paths.map((p) => p.getTotalLength()), sumL = lens.reduce((a, b) => a + b, 0), mover = $('.mover', svg), t0 = performance.now(), T = clamp(1600 + paths.length * 700, 2400, 5200);
  const place = (q) => { let v = q * sumL, i = 0; while (i < paths.length - 1 && v > lens[i]) v -= lens[i++]; const p = paths[i].getPointAtLength(v); mover.setAttribute('transform', `translate(${p.x} ${p.y})`); };
  const step = (now) => { if (!svg.isConnected) return; const t = ((now - t0) % (T + 1500)) / T; place(clamp(t)); if (now - t0 < (T + 1500) * 3) requestAnimationFrame(step); }; if (calm) mover.remove(); else requestAnimationFrame(step);
}
function sheet(spot) {
  const h = $('h3', spot).textContent, thai = spot.dataset.thai, svg = tag('<svg viewBox="0 0 560 460" aria-hidden="true"></svg>'), text = $('.way-there .route', spot).cloneNode(true), close = make('button', { type: 'button', className: 'btn', textContent: U.close }), head = make('h2', { textContent: h, tabIndex: -1 });
  svg.dataset.name = h; const title = make('div', {}, head); if (lang !== 'th') title.append(make('p', { lang: 'th', textContent: thai }));
  const pic = $('.shot img', spot), left = make('figure', { className: 'map-box' }, document.importNode(svg, true)); if (pic) { const i = pic.cloneNode(); i.removeAttribute('loading'); i.sizes = '34rem'; left.append(i); }
  const d = make('dialog', { className: 'sheet' }, make('div', { className: 'bar' }, title, close), make('div', { className: 'cols' }, left, make('div', {}, make('p', { className: 'dist', textContent: $('.far-is', spot).textContent }), text))); d.setAttribute('aria-label', h);
  close.onclick = () => d.close(); d.onclose = () => d.remove(); d.onclick = (e) => { if (e.target === d) d.close(); }; document.body.append(d); d.showModal(); head.focus({ preventScroll: true }); drawWay($('svg', left), spot);
}
function spotsPart(root, signal) {
  const spots = $$('[data-spot]', root); if (!spots.length) return;
  const drive = (thai) => { const p = make('p', { lang: 'th' }, make('small', { textContent: 'กรุณาพาไปที่' }), make('br'), thai), close = make('button', { type: 'button', className: 'btn', textContent: U.close }), d = make('dialog', { className: 'drive mon' }, p, make('div', { className: 'actions' }, close)); d.setAttribute('aria-label', thai); close.onclick = () => d.close(); d.onclose = () => d.remove(); document.body.append(d); d.showModal(); };
  root.addEventListener('click', (e) => {
    const spot = e.target.closest('[data-spot]'), b = e.target.closest('button'); if (e.target.closest('.way-there > summary') || (spot && e.target.closest('.shot'))) { e.preventDefault(); sheet(spot); return; } if (!b) return;
    if ('tell' in b.dataset) drive((spot || spots.find((s) => $('h3', s).textContent === $('h2', b.closest('dialog')).textContent)).dataset.thai);
    if (b.dataset.stay) { Object.assign(draft, { why: 'treatment', hospital: b.dataset.stay, step: 0 }); keep(); go('book.html'); b.closest('dialog')?.close(); }
    if (b.dataset.discount) { b.closest('dialog')?.close(); const i = $('#a-hospital', root); i.value = b.dataset.discount; i.dispatchEvent(new Event('input', { bubbles: true })); $('#ask', root).scrollIntoView(); $('#a-name', root).focus({ preventScroll: true }); }
  }, { signal });
  const atlas = $('[data-atlas]', root); let pins = [], mode = 'bangkok';
  const paint = () => {
    if (!atlas) return; const M = window.PHmap, svg = $('[data-map]', atlas), W = 560, H = 520, bkk = mode === 'bangkok', shown = spots.filter((s) => (/bangkok|hospital/.test(s.dataset.area)) === bkk), at = bkk ? project([M.home, ...shown.map((s) => s.dataset.at.split(',').map(Number))], W, H, [34, 30], .1) : project([[5.7, 97.4], [20.4, 105.6]], W, H, [8, 8], 5);
    pins = shown.map((s) => { const q = s.dataset.at.split(',').map(Number), [x, y] = at(q); return { s, x, y }; }).filter((p) => p.y < H - 8 && p.y > 8 && p.x > 8 && p.x < W - 8);
    for (let n = 0; n < 80; n++) for (let i = 0; i < pins.length; i++) for (let j = 0; j < i; j++) { const a = pins[i], b = pins[j], dx = a.x - b.x || .1, dy = a.y - b.y || .1, dd = Math.hypot(dx, dy); if (dd < 25) { const m = (25 - dd) / 2 / dd; a.x += dx * m; a.y += dy * m; b.x -= dx * m; b.y -= dy * m; } }
    const [hx, hy] = at(M.home); svg.innerHTML = `${ground(M, at, bkk)}${house(hx, hy)}<text x="${bkk ? hx + 14 : hx + 18}" y="${bkk ? hy + 30 : hy + 4}" text-anchor="${bkk ? 'end' : 'start'}" class="b">Palace Hostel</text>${pins.map((p, i) => `<g class="pin" data-i="${i}" transform="translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})">${flower}</g>`).join('')}<g class="tip"></g>`; dim();
  };
  const dim = () => { if (atlas) $$('.pin', atlas).forEach((g) => g.classList.toggle('off', pins[g.dataset.i].s.hidden)); };
  if (atlas) {
    const svg = $('[data-map]', atlas), near = (e, max) => { const b = svg.getBoundingClientRect(), k = 560 / b.width, x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k; return pins.filter((p) => !p.s.hidden).map((p) => [Math.hypot(p.x - x, p.y - y), p]).filter((p) => p[0] < max).sort((a, b) => a[0] - b[0])[0]?.[1]; }; let hot = null;
    const point = (p) => { if (p === hot) return; hot = p; $$('.pin', svg).forEach((g) => g.classList.toggle('on', pins[g.dataset.i] === p)); const tip = $('.tip', svg); if (!tip) return; svg.style.cursor = p ? 'pointer' : ''; tip.innerHTML = p ? `<text x="${p.x}" y="${p.y > 50 ? p.y - 20 : p.y + 34}" text-anchor="${p.x < 130 ? 'start' : p.x > 430 ? 'end' : 'middle'}" class="b"></text>` : ''; if (p) tip.firstChild.textContent = $('h3', p.s).textContent; };
    svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') point(near(e, 26)); }); svg.addEventListener('pointerleave', () => point(null)); svg.addEventListener('click', (e) => { const p = near(e, 34); if (p) sheet(p.s); });
    $$('[data-show]', atlas).forEach((b) => b.addEventListener('click', () => { mode = b.dataset.show; $$('[data-show]', atlas).forEach((o) => o.setAttribute('aria-pressed', o === b)); paint(); }));
    paint();
  }
  const sift = $('[data-sift]', root); if (!sift) return;
  const word = $('#s-word', sift), sieve = () => {
    const w = word.value.trim().toLowerCase(), k = $('[name=kind]:checked', sift).value; let n = 0;
    spots.forEach((s) => { s.hidden = !((!k || s.dataset.kind.split(' ').includes(k)) && (!w || `${s.dataset.name} ${s.dataset.thai} ${$('.spot-in', s).textContent}`.toLowerCase().includes(w))); if (!s.hidden) n++; });
    $$('[data-group]', root).forEach((g) => { g.hidden = !$$('[data-spot]', g).some((s) => !s.hidden); }); $('[data-none]', root).hidden = n > 0; $('[data-found]', sift).textContent = k || w ? (n === 1 ? U.spot.one : fill(U.spot.found, { n })) : ''; dim();
  };
  sift.addEventListener('submit', (e) => { e.preventDefault(); $('.groups', root).scrollIntoView(); }); sift.addEventListener('input', sieve); sieve();
}

/* ---------- Start each page ---------- */
let ctl = null;
function start(root) {
  ctl?.abort(); ctl = new AbortController(); const { signal } = ctl;
  for (const part of [tale, nightsPart, roomsPart, wayPart, askPart, spotsPart, bookPart, cardPart]) try { part(root, signal); } catch (e) { console.error(e); }
  const thread = $('.thread'), move = () => { const all = document.documentElement.scrollHeight - innerHeight; thread.style.setProperty('--go', (all > 0 ? clamp(scrollY / all) * 100 : 0) + '%'); };
  addEventListener('scroll', move, { passive: true, signal }); move();
}
function header() {
  const head = $('.head'), menu = $('.menu'), shut = () => { head.classList.remove('open'); menu.setAttribute('aria-expanded', false); };
  menu.addEventListener('click', () => menu.setAttribute('aria-expanded', head.classList.toggle('open')));
  head.addEventListener('click', (e) => { if (e.target.closest('.links a')) shut(); });
  head.addEventListener('keydown', (e) => { if (e.key === 'Escape' && head.classList.contains('open')) { shut(); menu.focus(); } });
}
function go(page, hash = '') {
  if (!hosted) { location.href = page + (hash ? '#' + hash : ''); return; }
  const name = (lang === 'th' ? 'th-' : '') + page.replace('.html', ''); if (location.hash === '#' + name) window.PHroute(); else location.hash = name;
}
window.PHboot = () => { U = window.PH.ui; lang = window.PH.lang; header(); start(document); };
if (hosted) window.PHroute(); else { window.PHboot(); addEventListener('hashchange', () => { if ($('#card') && /b=/.test(location.hash)) location.reload(); }); }
})();
