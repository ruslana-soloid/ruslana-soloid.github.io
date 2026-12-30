/**
 * Сервер сайту Руслани Солоід: онлайн-запис, кабінет майстра, замовлення догляду.
 * Працює всередині Google Таблиці (Розширення → Apps Script). Інструкція — SETUP.md.
 *
 * Аркуші створюються самі: «Вікна», «Записи», «Фото», «Замовлення».
 * Кожен запис клієнта стає подією в Google Календарі майстра.
 * Кожне замовлення — рядок в аркуші «Замовлення» + лист на пошту (і Telegram, якщо налаштовано).
 *
 * Властивості скрипта (Налаштування проєкту → Властивості скрипта):
 *   ADMIN_PASSWORD   — пароль кабінету майстра (обовʼязково)
 *   NOTIFY_EMAIL     — куди слати листи про записи й замовлення (необовʼязково, за замовчуванням власник)
 *   TG_TOKEN, TG_CHAT — бот і чат Telegram для сповіщень (необовʼязково)
 *   CALENDAR_ID      — ID календаря для записів (необовʼязково, за замовчуванням основний)
 *   WORK_WORDS       — слова на початку назви події, які означають «я працюю» (за замовчуванням: Робота,Працюю,Прийом,Вікно)
 *
 * Синхронізація з Google Календарем (в обидва боки):
 *   • подія «Робота 10:00–18:00» у календарі → ці години відкриваються для запису на сайті;
 *   • будь-яка інша подія (особиста справа, «Відпустка» на весь день) → цей час на сайті зайнятий;
 *   • запис із сайту → подія в календарі; видалили подію в календарі → запис скасовано, час знову вільний;
 *     перенесли подію в календарі → запис переноситься на новий час.
 *   ORDERS_TO_CALENDAR — 'true', щоб замовлення теж зʼявлялися в календарі подією на день замовлення
 */

const TZ = 'Europe/Kyiv';
const RULES = { step: 30, buffer: 15, minNoticeMin: 180, horizonDays: 60, maxDuration: 480 };
const SHEETS = {
  windows: ['id', 'date', 'start', 'end'],
  bookings: ['id', 'date', 'start', 'end', 'serviceId', 'service', 'duration', 'name', 'phone', 'contact', 'comment', 'status', 'created', 'eventId'],
  photos: ['id', 'url', 'caption', 'place', 'order', 'fileId'],
  orders: ['id', 'created', 'lastName', 'firstName', 'phone', 'delivery', 'city', 'branch', 'items', 'total', 'comment', 'status']
};
const NAMES = { windows: 'Вікна', bookings: 'Записи', photos: 'Фото', orders: 'Замовлення' };
const PROPS = PropertiesService.getScriptProperties();

// ---------- Вхід ----------
function doGet(e) {
  const action = (e && e.parameter && e.parameter.action) || '';
  try {
    if (action === 'availability') return json(availability());
    return json({ ok: true, hello: 'Сервер сайту працює' });
  } catch (err) { return json({ ok: false, error: String(err.message || err) }); }
}

function doPost(e) {
  let b;
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json({ ok: false, error: 'Некоректний запит' }); }
  try {
    if (b.action === 'book') return json(withLock(() => book(b, false)));
    if (b.action === 'order') return json(withLock(() => order(b)));
    const pw = PROPS.getProperty('ADMIN_PASSWORD');
    if (!pw) return json({ ok: false, error: 'Пароль кабінету ще не задано (властивість ADMIN_PASSWORD).' });
    if (String(b.password || '') !== pw) return json({ ok: false, error: 'Невірний пароль' });
    return json(withLock(() => adminAction(b)));
  } catch (err) { return json({ ok: false, error: String(err.message || err) }); }
}

function json(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function withLock(fn) {
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) return { ok: false, error: 'Сервер зайнятий, спробуйте ще раз.' };
  try { return fn(); } finally { lock.releaseLock(); }
}

// ---------- Таблиця ----------
function sheet(key) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMES[key]);
  if (!sh) {
    sh = ss.insertSheet(NAMES[key]);
    sh.getRange(1, 1, 1, SHEETS[key].length).setValues([SHEETS[key]]).setFontWeight('bold');
    sh.getRange('A:Z').setNumberFormat('@');
    sh.setFrozenRows(1);
  }
  return sh;
}
function cell(v) {
  if (v instanceof Date) return Utilities.formatDate(v, TZ, v.getHours() || v.getMinutes() ? 'HH:mm' : 'yyyy-MM-dd');
  return v;
}
function rows(key) {
  const sh = sheet(key), vals = sh.getDataRange().getValues(), head = SHEETS[key];
  return vals.slice(1).filter(r => r[0] !== '').map((r, i) => {
    const o = { _row: i + 2 };
    head.forEach((h, j) => { o[h] = cell(r[j]); });
    return o;
  });
}
function append(key, o) { sheet(key).appendRow(SHEETS[key].map(h => o[h] == null ? '' : String(o[h]))); }
function update(key, row, patch) {
  const sh = sheet(key), head = SHEETS[key];
  Object.keys(patch).forEach(k => { const j = head.indexOf(k); if (j >= 0) sh.getRange(row, j + 1).setValue(String(patch[k])); });
}
function strip(o) { const c = Object.assign({}, o); delete c._row; delete c.eventId; delete c.fileId; return c; }
function uid() { return Utilities.getUuid().slice(0, 8); }

// ---------- Час ----------
function toMin(hm) { const m = /^(\d{1,2}):(\d{2})/.exec(String(hm || '')); return m ? (+m[1]) * 60 + (+m[2]) : NaN; }
function toHM(m) { return ('0' + Math.floor(m / 60)).slice(-2) + ':' + ('0' + (m % 60)).slice(-2); }
function nowKyiv() { const d = new Date(); return { date: Utilities.formatDate(d, TZ, 'yyyy-MM-dd'), min: toMin(Utilities.formatDate(d, TZ, 'HH:mm')) }; }
function addDays(ds, n) { const d = new Date(ds + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function overlaps(s, e, b) { return s < toMin(b.end) + RULES.buffer && toMin(b.start) < e + RULES.buffer; }

// ---------- Google Календар ----------
function calendar() {
  const id = PROPS.getProperty('CALENDAR_ID');
  return id ? CalendarApp.getCalendarById(id) : CalendarApp.getDefaultCalendar();
}
function workWords() {
  return (PROPS.getProperty('WORK_WORDS') || 'Робота,Працюю,Прийом,Вікно').split(',').map(w => w.trim().toLowerCase()).filter(Boolean);
}
// Читає календар на горизонт запису: робочі вікна, зайнятий час, і звіряє записи сайту з подіями.
// Результат кешується на 60 с, щоб сайт відкривався швидко.
function calSync(force) {
  const cache = CacheService.getScriptCache();
  if (!force) { const c = cache.get('cal'); if (c) return JSON.parse(c); }
  const res = { windows: [], busy: [] };
  try {
    const today = nowKyiv().date, from = new Date(today + 'T00:00:00Z'), to = new Date(addDays(today, RULES.horizonDays + 1) + 'T23:59:00Z');
    from.setUTCHours(from.getUTCHours() - 3);
    const evs = calendar().getEvents(from, to), words = workWords(), byId = {};
    const fmt = (d, f) => Utilities.formatDate(d, TZ, f);
    evs.forEach(ev => {
      const eid = ev.getId(); byId[eid] = ev;
      const title = String(ev.getTitle() || '').trim().toLowerCase();
      const isWork = words.some(w => title.indexOf(w) === 0);
      // день за днем (подія може тривати кілька днів)
      let ds = ev.isAllDayEvent() ? fmt(ev.getAllDayStartDate(), 'yyyy-MM-dd') : fmt(ev.getStartTime(), 'yyyy-MM-dd');
      const endD = ev.isAllDayEvent() ? addDays(fmt(ev.getAllDayEndDate(), 'yyyy-MM-dd'), -1) : fmt(new Date(ev.getEndTime().getTime() - 60000), 'yyyy-MM-dd');
      for (let n = 0; ds <= endD && n < 62; n++, ds = addDays(ds, 1)) {
        let s = 0, e = 24 * 60;
        if (!ev.isAllDayEvent()) {
          if (ds === fmt(ev.getStartTime(), 'yyyy-MM-dd')) s = toMin(fmt(ev.getStartTime(), 'HH:mm'));
          if (ds === fmt(ev.getEndTime(), 'yyyy-MM-dd')) e = toMin(fmt(ev.getEndTime(), 'HH:mm'));
        }
        if (e <= s) continue;
        if (isWork) { if (!ev.isAllDayEvent()) res.windows.push({ id: 'cal-' + n + '-' + eid, date: ds, start: toHM(s), end: toHM(Math.min(e, 23 * 60 + 59)), source: 'calendar' }); }
        else res.busy.push({ date: ds, start: toHM(s), end: toHM(Math.min(e, 23 * 60 + 59)), _eid: eid });
      }
    });
    // Звірка записів сайту з календарем
    const siteIds = {};
    rows('bookings').forEach(b => {
      if (!b.eventId) return;
      siteIds[b.eventId] = 1;
      if (b.status === 'cancelled' || b.date < today) return;
      const ev = byId[b.eventId];
      if (!ev) { // подію видалили в календарі → скасовуємо запис
        try { const again = CalendarApp.getEventById(b.eventId); if (again) return; } catch (err) { /* немає */ }
        update('bookings', b._row, { status: 'cancelled' });
        return;
      }
      const d = fmt(ev.getStartTime(), 'yyyy-MM-dd'), st = fmt(ev.getStartTime(), 'HH:mm'), en = fmt(ev.getEndTime(), 'HH:mm');
      if (d !== b.date || st !== b.start || en !== b.end) update('bookings', b._row, { date: d, start: st, end: en });
    });
    res.busy = res.busy.filter(x => !siteIds[x._eid]).map(x => ({ date: x.date, start: x.start, end: x.end }));
    res.ok = true;
  } catch (err) { res.error = String(err.message || err); }
  try { cache.put('cal', JSON.stringify(res), 60); } catch (err) { /* завеликий — без кешу */ }
  return res;
}
function calReset() { try { CacheService.getScriptCache().remove('cal'); } catch (err) { /* ок */ } }
function allWindows() { return rows('windows').map(w => Object.assign({}, w, { source: 'site' })).concat(calSync().windows); }
function busyList() { return rows('bookings').filter(b => b.status !== 'cancelled').concat(calSync().busy); }

// ---------- Публічне ----------
function availability() {
  const today = nowKyiv().date, last = addDays(today, RULES.horizonDays);
  const cal = calSync();
  return {
    ok: true,
    windows: allWindows().filter(w => w.date >= today && w.date <= last).map(w => ({ date: w.date, start: w.start, end: w.end })),
    bookings: busyList().filter(b => b.date >= today).map(b => ({ date: b.date, start: b.start, end: b.end })),
    photos: publicPhotos()
  };
}

function clean(s, n) { return String(s == null ? '' : s).replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, n); }

function book(b, byAdmin) {
  const p = {
    date: clean(b.date, 10), start: clean(b.start, 5), serviceId: clean(b.serviceId, 60), service: clean(b.service, 160),
    duration: Math.round(+b.duration || 0), name: clean(b.name, 60), phone: clean(b.phone, 20), contact: clean(b.contact, 60), comment: clean(b.comment, 400)
  };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.date) || isNaN(toMin(p.start))) return { ok: false, error: 'Некоректна дата або час' };
  if (!(p.duration > 0 && p.duration <= RULES.maxDuration)) return { ok: false, error: 'Некоректна тривалість' };
  if (!byAdmin && (p.name.length < 2 || p.phone.replace(/\D/g, '').length < 9)) return { ok: false, error: 'Вкажіть імʼя і телефон' };
  const s = toMin(p.start), e = s + p.duration, now = nowKyiv();
  if (!(byAdmin && b.force)) {
    if (p.date < now.date || (p.date === now.date && s < now.min + (byAdmin ? 0 : RULES.minNoticeMin))) return { ok: false, error: 'Цей час уже минув.' };
    calSync(true);
    const inWin = allWindows().some(w => w.date === p.date && toMin(w.start) <= s && e <= toMin(w.end));
    if (!inWin && !byAdmin) return { ok: false, error: 'На цей час майстер не працює.' };
    if (busyList().some(x => x.date === p.date && overlaps(s, e, x))) return { ok: false, error: 'Цей час щойно зайняли. Оберіть, будь ласка, інший.' };
  }
  const rec = Object.assign(p, { id: uid(), end: toHM(e), status: 'active', created: new Date().toISOString() });
  rec.eventId = calendarEvent(rec);
  calReset();
  append('bookings', rec);
  if (!byAdmin) notify('Новий запис: ' + rec.service,
    rec.name + ', ' + rec.phone + (rec.contact ? ', ' + rec.contact : '') + '\n' + rec.date + ' ' + rec.start + '–' + rec.end + '\n' + rec.service + (rec.comment ? '\nКоментар: ' + rec.comment : ''));
  return { ok: true, id: rec.id };
}

function calendarEvent(r) {
  try {
    const cal = calendar();
    const [y, m, d] = r.date.split('-').map(Number), s = toMin(r.start), e = toMin(r.end);
    const start = new Date(Date.UTC(y, m - 1, d, 0, 0)), end = new Date(start);
    // час Києва → UTC з урахуванням літнього/зимового часу
    const off = (dt) => { const z = Utilities.formatDate(dt, TZ, 'Z'); return (z[0] === '-' ? -1 : 1) * (+z.slice(1, 3) * 60 + +z.slice(3, 5)); };
    start.setUTCMinutes(s - off(start)); end.setUTCMinutes(e - off(end));
    const ev = cal.createEvent(r.service + ' — ' + r.name, start, end, {
      description: 'Телефон: ' + r.phone + (r.contact ? '\nКонтакт: ' + r.contact : '') + (r.comment ? '\nКоментар: ' + r.comment : '') + '\nЗапис із сайту'
    });
    return ev.getId();
  } catch (err) { return ''; }
}

function order(b) {
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 50).map(x => ({ id: clean(x.id, 40), name: clean(x.name, 160), price: Math.max(0, Math.round(+x.price || 0)), qty: Math.max(1, Math.min(99, Math.round(+x.qty || 1))) }));
  const o = {
    lastName: clean(b.lastName, 60), firstName: clean(b.firstName, 60), phone: clean(b.phone, 20),
    delivery: b.delivery === 'np' ? 'np' : 'pickup', city: clean(b.city, 60), branch: clean(b.branch, 80), comment: clean(b.comment, 400)
  };
  if (!items.length) return { ok: false, error: 'Кошик порожній' };
  if (o.lastName.length < 2 || o.firstName.length < 2 || o.phone.replace(/\D/g, '').length < 9) return { ok: false, error: 'Вкажіть прізвище, імʼя і телефон' };
  if (o.delivery === 'np' && (o.city.length < 2 || !o.branch)) return { ok: false, error: 'Вкажіть місто і відділення Нової пошти' };
  const total = items.reduce((a, x) => a + x.price * x.qty, 0);
  const id = 'Z-' + (1001 + rows('orders').length);
  const rec = Object.assign(o, { id, created: new Date().toISOString(), items: JSON.stringify(items), total, status: 'new' });
  append('orders', rec);
  const where = o.delivery === 'np' ? 'Нова пошта: ' + o.city + ', ' + o.branch : 'Самовивіз, Дніпро';
  const text = o.lastName + ' ' + o.firstName + ', ' + o.phone + '\n' + where + '\n\n' + items.map(x => '• ' + x.name + ' × ' + x.qty + ' = ' + x.price * x.qty + ' грн').join('\n') + '\nРазом: ' + total + ' грн' + (o.comment ? '\nКоментар: ' + o.comment : '');
  notify('Нове замовлення ' + id + ' · ' + total + ' грн', text);
  if (PROPS.getProperty('ORDERS_TO_CALENDAR') === 'true') {
    try { (PROPS.getProperty('CALENDAR_ID') ? CalendarApp.getCalendarById(PROPS.getProperty('CALENDAR_ID')) : CalendarApp.getDefaultCalendar()).createAllDayEvent('Замовлення ' + id + ' · ' + o.lastName, new Date(), { description: text }); } catch (err) { /* необовʼязково */ }
  }
  return { ok: true, id };
}

function notify(subject, text) {
  try { MailApp.sendEmail(PROPS.getProperty('NOTIFY_EMAIL') || Session.getEffectiveUser().getEmail(), subject, text); } catch (err) { /* ліміт пошти */ }
  const t = PROPS.getProperty('TG_TOKEN'), c = PROPS.getProperty('TG_CHAT');
  if (t && c) {
    try { UrlFetchApp.fetch('https://api.telegram.org/bot' + t + '/sendMessage', { method: 'post', payload: { chat_id: c, text: subject + '\n\n' + text }, muteHttpExceptions: true }); } catch (err) { /* ок */ }
  }
}

// ---------- Кабінет ----------
function adminAction(b) {
  const a = b.action;
  if (a === 'addWindows') {
    (b.items || []).slice(0, 60).forEach(w => {
      if (/^\d{4}-\d{2}-\d{2}$/.test(w.date) && toMin(w.end) > toMin(w.start)) append('windows', { id: uid(), date: w.date, start: w.start, end: w.end });
    });
  } else if (a === 'deleteWindow') {
    if (String(b.id).indexOf('cal-') === 0) return { ok: false, error: 'Це вікно з Google Календаря — змініть або видаліть подію там.' };
    const w = rows('windows').find(x => x.id === b.id); if (w) sheet('windows').deleteRow(w._row);
  } else if (a === 'cancelBooking') {
    const x = rows('bookings').find(r => r.id === b.id);
    if (x) {
      update('bookings', x._row, { status: 'cancelled' });
      try { if (x.eventId) { const ev = CalendarApp.getEventById(x.eventId); if (ev) ev.deleteEvent(); } } catch (err) { /* подію вже видалено */ }
      calReset();
    }
  } else if (a === 'addBooking') {
    const r = book(b, true); if (!r.ok) return r;
  } else if (a === 'setOrderStatus') {
    const allowed = ['new', 'confirmed', 'sent', 'done', 'cancelled'];
    const o = rows('orders').find(x => x.id === b.id); if (o && allowed.indexOf(b.status) >= 0) update('orders', o._row, { status: b.status });
  } else if (a === 'uploadPhoto') {
    const m = /^data:(image\/\w+);base64,(.+)$/.exec(String(b.data || ''));
    if (!m) return { ok: false, error: 'Некоректне фото' };
    const folder = photoFolder();
    const file = folder.createFile(Utilities.newBlob(Utilities.base64Decode(m[2]), m[1], 'photo-' + Date.now() + '.jpg'));
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    const place = b.place === 'hero' ? 'hero' : 'works';
    if (place === 'hero') rows('photos').filter(p => p.place === 'hero').reverse().forEach(p => removePhoto(p));
    const order = Math.max(0, ...rows('photos').map(p => +p.order || 0)) + 1;
    append('photos', { id: uid(), url: 'https://lh3.googleusercontent.com/d/' + file.getId(), caption: clean(b.caption, 80), place, order, fileId: file.getId() });
  } else if (a === 'deletePhoto') {
    const p = rows('photos').find(x => x.id === b.id); if (p) removePhoto(p);
  } else if (a === 'captionPhoto') {
    const p = rows('photos').find(x => x.id === b.id); if (p) update('photos', p._row, { caption: clean(b.caption, 80) });
  } else if (a === 'movePhoto') {
    const list = rows('photos').filter(p => p.place === 'works').sort((x, y) => x.order - y.order);
    const i = list.findIndex(p => p.id === b.id), j = i + (b.dir < 0 ? -1 : 1);
    if (i >= 0 && list[j]) { update('photos', list[i]._row, { order: list[j].order }); update('photos', list[j]._row, { order: list[i].order }); }
  } else if (a === 'adminList') {
    calSync(true);
  } else {
    return { ok: false, error: 'Невідома дія' };
  }
  const from = addDays(nowKyiv().date, -30);
  return {
    ok: true,
    windows: allWindows().filter(w => w.date >= from).map(strip),
    calendar: (() => { const c = calSync(); return { ok: !!c.ok, error: c.error || '' }; })(),
    bookings: rows('bookings').filter(x => x.date >= from).map(strip),
    photos: publicPhotos(),
    orders: rows('orders').slice(-200).map(o => { const c = strip(o); try { c.items = JSON.parse(o.items); } catch (err) { c.items = []; } c.total = +o.total || 0; return c; })
  };
}

function removePhoto(p) {
  try { if (p.fileId) DriveApp.getFileById(p.fileId).setTrashed(true); } catch (err) { /* ок */ }
  sheet('photos').deleteRow(p._row);
}
function photoFolder() {
  const id = PROPS.getProperty('PHOTO_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (err) { /* створимо нову */ } }
  const f = DriveApp.createFolder('Фото сайту Руслана Солоід');
  PROPS.setProperty('PHOTO_FOLDER', f.getId());
  return f;
}
function publicPhotos() {
  return rows('photos').sort((a, b) => a.order - b.order).map(p => ({ id: p.id, url: p.url, caption: p.caption, place: p.place, order: +p.order }));
}

// Запустіть один раз вручну: створить аркуші й попросить дозволи.
function setup() {
  Object.keys(SHEETS).forEach(sheet);
  calendar().getEvents(new Date(), new Date(Date.now() + 86400000));
  photoFolder();
  MailApp.getRemainingDailyQuota();
}
