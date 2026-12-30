// Головна сторінка: прайс, контакти і покроковий онлайн-запис.
(function () {
  const C = window.CONFIG, S = window.Slots, A = window.Api, R = C.schedule;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const grn = (n) => n.toLocaleString('uk-UA').replace(/\s/g, '\u00a0') + '\u00a0₴';
  const fmtPrice = (n) => n == null ? 'ціну уточнюю' : grn(n);
  const fmtDur = (m) => { const h = Math.floor(m / 60), mm = m % 60; return [h ? h + ' год' : '', mm ? mm + ' хв' : ''].filter(Boolean).join(' '); };
  const DOW = ['нд', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
  const MON = ['січ', 'лют', 'бер', 'квіт', 'трав', 'черв', 'лип', 'серп', 'вер', 'жовт', 'лист', 'груд'];
  const MON_FULL = ['січня', 'лютого', 'березня', 'квітня', 'травня', 'червня', 'липня', 'серпня', 'вересня', 'жовтня', 'листопада', 'грудня'];
  const DOW_FULL = ['неділя', 'понеділок', 'вівторок', 'середа', 'четвер', 'пʼятниця', 'субота'];
  const dParts = (d) => { const x = new Date(d + 'T12:00:00Z'); return { dow: x.getUTCDay(), day: x.getUTCDate(), mon: x.getUTCMonth() }; };
  const fmtDateLong = (d) => { const p = dParts(d); return p.day + ' ' + MON_FULL[p.mon] + ', ' + DOW_FULL[p.dow]; };
  const place = C.address ? C.city + ', ' + C.address : C.city;

  // ---------- Контакти з config.js ----------
  document.querySelectorAll('[data-address]').forEach(e => e.textContent = place);
  document.querySelectorAll('[data-city]').forEach(e => e.textContent = C.city);
  document.querySelectorAll('[data-address-note]').forEach(e => { e.textContent = C.addressNote || ''; e.hidden = !C.addressNote; });
  document.querySelectorAll('[data-route]').forEach(e => { e.hidden = !C.routeVideo; });
  // Відео «Як пройти»
  function routeSheet() {
    const m = document.createElement('div'); m.className = 'sheet route-sheet';
    m.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-label="Як пройти"><button class="close" type="button" aria-label="Закрити">✕</button>' +
      '<h3>Як пройти</h3><p class="p-desc">' + esc(place) + (C.addressNote ? ' · ' + esc(C.addressNote) : '') + '</p>' +
      '<video src="' + esc(C.routeVideo) + '"' + (C.routePoster ? ' poster="' + esc(C.routePoster) + '"' : '') + ' controls playsinline preload="metadata"></video>' +
      '<p class="p-desc">Коли будете на місці, напишіть або зателефонуйте мені, і я вас зустріну.</p>' +
      (C.mapUrl ? '<a class="btn" href="' + esc(C.mapUrl) + '" target="_blank" rel="noopener">Відкрити на карті</a>' : '') + '</div>';
    const close = () => { m.remove(); removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.close')) close(); });
    addEventListener('keydown', onKey);
    document.body.appendChild(m); m.querySelector('.close').focus();
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-route]')) { e.preventDefault(); routeSheet(); } });
  document.querySelectorAll('[data-map]').forEach(e => { if (C.mapUrl) e.href = C.mapUrl; else e.removeAttribute('href'); });
  document.querySelectorAll('[data-phone]').forEach(e => { if (!C.phone) { e.parentElement.hidden = true; return; } e.textContent = C.phone; e.href = 'tel:' + C.phone.replace(/[^\d+]/g, ''); });
  document.querySelectorAll('[data-ig]').forEach(e => { e.textContent = '@' + C.instagram; e.href = 'https://www.instagram.com/' + C.instagram + '/'; });
  document.querySelectorAll('[data-direct]').forEach(e => { e.href = C.directUrl; });
  document.querySelectorAll('[data-tg]').forEach(e => { if (!C.telegramUrl) { e.parentElement.hidden = true; return; } e.textContent = C.telegramLabel; e.href = C.telegramUrl; });
  $('#year').textContent = new Date().getFullYear();
  if (A.demo) $('#demo-bar').hidden = false;

  // ---------- Запис ----------
  const st = { item: null, svc: null, date: null, start: null, avail: null, loading: true, loadErr: null };
  const itemOf = (id) => { for (const sec of C.sections) for (const it of sec.items) if (it.id === id) return { sec, it }; return null; };

  const lens = C.lengths;
  const priceText = (it) => {
    const svs = C.services.filter(s => s.item === it.id), prices = svs.map(s => s.price).filter(p => p != null);
    return !prices.length ? 'ціну уточнюю' : (Math.min(...prices) === Math.max(...prices) && prices.length === svs.length) ? grn(prices[0]) : 'від ' + grn(Math.min(...prices));
  };
  function svcChips() {
    $('#st-svc').appendChild($('#len-box'));
    $('#svc-chips').innerHTML = C.sections.map(sec => '<div class="svc-cat">' + esc(sec.label) +
      (sec.id === 'hair' ? ' · <a href="test.html">не знаєте, що обрати? пройдіть тест</a>' : '') + '</div>' +
      sec.items.map(it => '<div class="svc' + (st.item === it.id ? ' on' : '') + '">' +
        '<button type="button" class="chip" data-id="' + esc(it.id) + '" aria-pressed="' + (st.item === it.id) + '">' +
        esc(it.name) + (it.sub ? ' <span>(' + esc(it.sub) + ')</span>' : '') + '<small>' + fmtDur(it.duration) + ' · <b>' + priceText(it) + '</b></small></button>' +
        '<div class="svc-f"><button type="button" class="more" data-info="' + esc(it.id) + '">Детальніше<span aria-hidden="true">›</span></button>' +
        '<button type="button" class="svc-book" data-id="' + esc(it.id) + '">' + (st.item === it.id ? 'Обрано ✓' : 'Записатися') + '</button></div></div>').join('')).join('');
    const box = $('#len-box'), found = st.item && itemOf(st.item);
    if (!found || !found.it.variants) { box.hidden = true; return; }
    box.hidden = false;
    const on = $('.svc.on'); if (on) on.appendChild(box);
    $('#len-chips').innerHTML = C.services.filter(s => s.item === st.item).map(s =>
      '<button type="button" class="chip" data-svc="' + esc(s.id) + '" aria-pressed="' + (st.svc && st.svc.id === s.id) + '">' + esc(s.variant) + '<small>' + fmtPrice(s.price) + '</small></button>').join('');
  }
  $('#svc-chips').addEventListener('click', (e) => {
    const i = e.target.closest('[data-info]'); if (i) return info(i.dataset.info);
    const b = e.target.closest('[data-id]'); if (b) selectItem(b.dataset.id);
  });

  // Опис процедури у вікні
  function info(id) {
    const { sec, it } = itemOf(id);
    const rows = it.variants
      ? it.variants.map((p, i) => ({ p, i })).filter(x => sec.id === 'scalp' || x.i > 0).map(x => '<div class="p-row"><span>' + esc(lens[x.i]) + '</span><b>' + fmtPrice(x.p) + '</b></div>').join('')
      : '<div class="p-row"><span>Вартість</span><b>' + fmtPrice(it.price) + '</b></div>';
    const m = document.createElement('div'); m.className = 'sheet';
    m.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-label="' + esc(it.name) + '"><button class="close" type="button" aria-label="Закрити">✕</button>' +
      '<p class="svc-cat">' + esc(sec.label) + '</p><h3>' + esc(it.name) + '</h3>' +
      '<p class="p-desc">' + esc(it.desc || sec.note || '') + '</p>' +
      (it.desc && sec.id !== 'hair' && sec.note ? '<p class="p-desc">' + esc(sec.note) + '</p>' : '') +
      '<p class="dur">Тривалість: ' + fmtDur(it.duration) + '</p>' + rows +
      (it.variants ? '<button type="button" class="len-help" data-lengths>Дізнайся свою довжину</button>' : '') +
      '<button class="btn" type="button" data-pick>Записатися на цю процедуру</button></div>';
    const close = () => { m.remove(); removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    m.addEventListener('click', (e) => {
      if (e.target === m || e.target.closest('.close')) close();
      if (e.target.closest('[data-pick]')) { close(); selectItem(id); }
    });
    addEventListener('keydown', onKey);
    document.body.appendChild(m); m.querySelector('.close').focus();
  }
  // Фото «Довжина волосся»
  function lengthsSheet() {
    const m = document.createElement('div'); m.className = 'sheet len-sheet';
    m.innerHTML = '<div class="sheet-in" role="dialog" aria-modal="true" aria-label="Довжина волосся"><button class="close" type="button" aria-label="Закрити">✕</button>' +
      '<h3>Довжина волосся</h3><img src="img/hair-lengths.jpg" alt="Схема: 1 довжина — до підборіддя, 2 — до плечей, 3 — до лопаток, 4 — нижче лопаток">' +
      '<div class="len-list">' + lens.slice(1).map(l => '<p>' + esc(l) + '</p>').join('') + '</div>' +
      '<p class="p-desc">Сумніваєтеся між двома довжинами? Оберіть меншу, я уточню на процедурі.</p></div>';
    const close = () => { m.remove(); removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.close')) close(); });
    addEventListener('keydown', onKey);
    document.body.appendChild(m); m.querySelector('.close').focus();
  }
  document.addEventListener('click', (e) => { if (e.target.closest('[data-lengths]')) { e.preventDefault(); lengthsSheet(); } });

  $('#len-chips').addEventListener('click', (e) => { const b = e.target.closest('[data-svc]'); if (b) selectService(b.dataset.svc); });

  function selectItem(id) {
    const f = itemOf(id); if (!f) return;
    st.item = id;
    if (f.it.variants) { st.svc = null; st.date = null; st.start = null; svcChips(); renderDates(); renderTimes(); renderForm(); setTimeout(() => $('#len-box').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50); }
    else selectService(id);
  }
  function selectService(id) {
    st.svc = C.services.find(s => s.id === id) || null;
    st.date = null; st.start = null;
    svcChips(); renderDates(); renderTimes(); renderForm();
    if (st.svc) setTimeout(() => $('#st-date').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  }

  function slotOpts() {
    return { windows: st.avail.windows, bookings: st.avail.bookings, duration: st.svc.duration, step: R.step, buffer: R.buffer, minNoticeMin: R.minNoticeMin, horizonDays: R.horizonDays };
  }
  const contactLine = () => 'Напишіть у <a href="' + esc(C.directUrl) + '" target="_blank" rel="noopener">Direct</a>, підберемо час.';

  function renderDates() {
    const box = $('#date-strip');
    $('#st-date').setAttribute('aria-disabled', String(!st.svc));
    if (!st.svc) { box.innerHTML = '<p class="bk-msg">Спершу оберіть процедуру.</p>'; return; }
    if (st.loading) { box.innerHTML = '<div class="skeleton" style="width:100%"></div>'; return; }
    if (st.loadErr) { box.innerHTML = '<p class="bk-msg">Не вдалося завантажити розклад. Оновіть сторінку або ' + contactLine() + '</p>'; return; }
    const days = S.availableDates(slotOpts());
    st.days = days;
    if (!days.length) { box.innerHTML = '<p class="bk-msg">Поки немає вільних вікон для цієї процедури. ' + contactLine() + '</p>'; return; }
    box.innerHTML = days.map(d => {
      const p = dParts(d.date);
      return '<button type="button" class="chip" data-date="' + d.date + '" aria-pressed="' + (st.date === d.date) + '"><small>' + DOW[p.dow] + '</small><b>' + p.day + '</b><small>' + MON[p.mon] + '</small></button>';
    }).join('');
  }
  $('#date-strip').addEventListener('click', (e) => {
    const b = e.target.closest('[data-date]'); if (!b) return;
    st.date = b.dataset.date; st.start = null;
    renderDates(); renderTimes(); renderForm();
    setTimeout(() => $('#st-time').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  });

  function renderTimes() {
    const box = $('#time-grid');
    $('#st-time').setAttribute('aria-disabled', String(!st.date));
    if (!st.date) { box.innerHTML = '<p class="bk-msg">Спершу оберіть дату.</p>'; return; }
    const day = (st.days || []).find(d => d.date === st.date);
    const starts = day ? day.starts : [];
    box.innerHTML = starts.map(t => '<button type="button" class="chip" data-t="' + t + '" aria-pressed="' + (st.start === t) + '">' + S.toHM(t) + '<small>до ' + S.toHM(t + st.svc.duration) + '</small></button>').join('') ||
      '<p class="bk-msg">На цю дату вже немає часу.</p>';
  }
  $('#time-grid').addEventListener('click', (e) => {
    const b = e.target.closest('[data-t]'); if (!b) return;
    st.start = +b.dataset.t;
    renderTimes(); renderForm();
    setTimeout(() => $('#st-form').scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
  });

  function renderForm() {
    const ready = st.svc && st.date && st.start != null;
    $('#st-form').setAttribute('aria-disabled', String(!ready));
    $('#summary').innerHTML = ready
      ? '<b>' + esc(st.svc.name) + '</b><br>' + fmtDateLong(st.date) + ', <b>' + S.toHM(st.start) + '–' + S.toHM(st.start + st.svc.duration) + '</b> · ' + fmtPrice(st.svc.price)
      : 'Оберіть процедуру, дату і час.';
    $('#form-err').hidden = true;
  }

  async function loadAvailability() {
    st.loading = true; st.loadErr = null; renderDates();
    try {
      const r = await A.availability();
      if (!r || r.ok === false) throw new Error(r && r.error);
      st.avail = { windows: r.windows || [], bookings: r.bookings || [] };
      renderPhotos(r.photos || []);
    } catch (e) { st.loadErr = e; }
    st.loading = false;
    renderDates(); renderTimes();
  }

  $('#st-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = e.target, err = $('#form-err');
    const name = f.name.value.trim(), phone = f.phone.value.trim();
    const showErr = (m) => { err.textContent = m; err.hidden = false; };
    if (name.length < 2) return showErr('Вкажіть, будь ласка, імʼя.');
    if (phone.replace(/\D/g, '').length < 9) return showErr('Перевірте номер телефону.');
    const net = f.cnet.value, nick = f.contact.value.trim().replace(/^@?/, '@');
    if (!net) return showErr('Оберіть, де з вами звʼязатися: Instagram чи Telegram.');
    if (nick.length < 3) return showErr('Вкажіть свій нік в ' + net + '.');
    const btn = $('#submit'); btn.disabled = true; btn.textContent = 'Записую…';
    const payload = { serviceId: st.svc.id, service: st.svc.name, duration: st.svc.duration, date: st.date, start: S.toHM(st.start), name, phone, contact: net + ': ' + nick, comment: f.comment.value.trim() };
    let r;
    try { r = await A.book(payload); } catch (ex) { r = { ok: false, error: 'Немає звʼязку із сервером. Спробуйте ще раз.' }; }
    btn.disabled = false; btn.textContent = 'Підтвердити запис';
    if (!r.ok) {
      showErr(r.error || 'Не вдалося записатися.');
      const keep = st.date; await loadAvailability();
      if (st.days && st.days.some(d => d.date === keep)) { st.date = keep; renderDates(); renderTimes(); }
      st.start = null; renderTimes();
      return;
    }
    showDone(payload);
  });

  function icsLink(p) {
    const dt = (d, m) => d.replace(/-/g, '') + 'T' + S.toHM(m).replace(':', '') + '00';
    const s = S.toMin(p.start);
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//RS//UA', 'BEGIN:VEVENT',
      'UID:' + Date.now() + '@ruslana-soloid', 'DTSTART;TZID=Europe/Kyiv:' + dt(p.date, s), 'DTEND;TZID=Europe/Kyiv:' + dt(p.date, s + p.duration),
      'SUMMARY:' + p.service + ' — ' + C.master, 'LOCATION:' + place,
      'DESCRIPTION:Перенести чи скасувати: instagram.com/' + C.instagram, 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  }

  const steps = ['#st-svc', '#st-date', '#st-time', '#st-form'];
  function showDone(p) {
    steps.forEach(s => $(s).hidden = true);
    $('#done').hidden = false;
    $('#done-text').innerHTML = '<b>' + esc(p.service) + '</b><br>' + fmtDateLong(p.date) + ', ' + p.start + '–' + S.toHM(S.toMin(p.start) + p.duration) +
      '<br>' + esc(place) + (C.addressNote ? ', ' + esc(C.addressNote) : '') +
      (C.routeVideo ? '<br><button type="button" class="route-b" data-route>▶ Як пройти: відео</button>' : '') +
      '<br><br>Руслана звʼяжеться з вами для підтвердження.';
    $('#ics').href = icsLink(p);
    $('#bk').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  $('#again').addEventListener('click', () => {
    steps.forEach(s => $(s).hidden = false);
    $('#done').hidden = true; $('#st-form').reset();
    st.item = null; st.svc = null; st.date = null; st.start = null;
    svcChips(); renderDates(); renderTimes(); renderForm();
    loadAvailability();
  });

  // ---------- Фото з кабінету майстра ----------
  function renderPhotos(list) {
    const hero = list.find(p => p.place === 'hero');
    if (hero) { $('.hero-photo').innerHTML = '<img class="hero-img" src="' + esc(hero.url) + '" alt="' + esc(C.master) + '">'; $('.hero-photo').hidden = false; }
    const works = list.filter(p => p.place === 'works');
    $('#works').hidden = !works.length;
    $('.works-grid').innerHTML = works.map(p =>
      '<figure class="work" data-full="' + esc(p.url) + '" data-cap="' + esc(p.caption || '') + '" tabindex="0" role="button" aria-label="Відкрити фото">' +
      '<img src="' + esc(p.url) + '" alt="' + esc(p.caption || 'Робота майстра') + '" loading="lazy">' +
      (p.caption ? '<figcaption>' + esc(p.caption) + '</figcaption>' : '') + '</figure>').join('');
  }
  function openPhoto(el) {
    const lb = document.createElement('div'); lb.className = 'lightbox';
    lb.innerHTML = '<figure><img src="' + esc(el.dataset.full) + '" alt="">' + (el.dataset.cap ? '<figcaption>' + esc(el.dataset.cap) + '</figcaption>' : '') + '</figure>';
    const close = () => { lb.remove(); removeEventListener('keydown', onKey); };
    const onKey = (e) => { if (e.key === 'Escape') close(); };
    lb.addEventListener('click', close); addEventListener('keydown', onKey);
    document.body.appendChild(lb);
  }
  $('.works-grid').addEventListener('click', (e) => { const w = e.target.closest('[data-full]'); if (w) openPhoto(w); });
  $('.works-grid').addEventListener('keydown', (e) => { const w = e.target.closest('[data-full]'); if (w && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); openPhoto(w); } });

  // Перехід із тесту: index.html?proc=total#booking
  const pre = new URLSearchParams(location.search).get('proc');
  svcChips(); renderForm(); loadAvailability();
  if (pre && itemOf(pre)) selectItem(pre);
})();
