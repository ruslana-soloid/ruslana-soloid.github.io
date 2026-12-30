// Магазин домашнього догляду: каталог, кошик, оформлення замовлення.
(function () {
  const C = window.CONFIG, A = window.Api;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const grn = (n) => n.toLocaleString('uk-UA').replace(/\s/g, '\u00a0') + '\u00a0₴';
  const KEY = 'rs-cart-v1';
  // Кожен обʼєм — окремий варіант товару: ключ кошика `${id}@${i}`.
  const P = C.products.map(p => ({ ...p, opts: p.options && p.options.length ? p.options : [{ volume: p.volume, price: p.price }] }));
  const V = {};
  P.forEach(p => p.opts.forEach((o, i) => { V[p.id + '@' + i] = { p, o }; }));
  const sel = {};
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }
  for (const k in cart) if (!V[k] || V[k].o.price == null) delete cart[k];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* приватний режим */ } };

  $('#year').textContent = new Date().getFullYear();
  if (A.demo) $('#demo-bar').hidden = false;
  if (P.some(p => p.example)) { $('#ex-note').hidden = false; $('#ex-note').textContent = C.shopNote; }

  // Заглушка фото: флакон у кольорах сайту
  const bottle = '<svg viewBox="0 0 120 150" aria-hidden="true"><ellipse cx="60" cy="140" rx="34" ry="6" fill="#00000018"/><rect x="34" y="44" width="52" height="94" rx="14" fill="#f3ece0"/><rect x="34" y="44" width="16" height="94" rx="8" fill="#ffffff80"/><rect x="48" y="22" width="24" height="24" rx="4" fill="#6c7857"/><rect x="44" y="78" width="32" height="28" rx="3" fill="#95a178"/></svg>';

  // Вкладки: спочатку бренд, у ньому — тип засобу. Пошук іде по всіх брендах.
  const brandOf = (p) => norm0(String(p.brand || '').split('·')[0]);
  function norm0(s) { return String(s).toLowerCase().replace(/[^a-z0-9а-яіїєґ]+/g, ''); }
  const BRANDS = (C.shopBrands || []).filter(b => P.some(p => brandOf(p) === b.id));
  const CATS_ALL = C.shopCats || [];
  let curBrand = BRANDS.length ? BRANDS[0].id : 'all', curCat = 'all';
  try {
    const [hb, hc] = decodeURIComponent(location.hash.slice(1)).split('/');
    if (BRANDS.some(b => b.id === hb)) curBrand = hb;
    if (hc && CATS_ALL.some(c => c.id === hc)) curCat = hc;
  } catch (e) { /* ігноруємо */ }
  const inBrand = (p) => curBrand === 'all' || brandOf(p) === curBrand;
  const catsOf = () => CATS_ALL.filter(c => P.some(p => inBrand(p) && [].concat(p.cat || []).includes(c.id)));
  const setHash = () => { try { history.replaceState(null, '', location.pathname + '#' + curBrand + (curCat !== 'all' ? '/' + curCat : '')); } catch (x) { /* file:// */ } };
  function tabs() {
    const searching = !!(typeof query !== 'undefined' && query.trim());
    const bt = $('#brand-tabs');
    if (bt) {
      bt.hidden = BRANDS.length < 2;
      bt.innerHTML = BRANDS.map(b => '<button type="button" role="tab" class="brand-b' + (!searching && b.id === curBrand ? ' on' : '') + '" aria-selected="' + (!searching && b.id === curBrand) + '" data-brand="' + esc(b.id) + '">' + esc(b.name) + '<small>' + P.filter(p => brandOf(p) === b.id).length + '</small></button>').join('');
    }
    const el = $('#cat-tabs'); if (!el) return;
    const cats = catsOf();
    if (curCat !== 'all' && !cats.some(c => c.id === curCat)) curCat = 'all';
    el.hidden = searching || !cats.length;
    el.innerHTML = [{ id: 'all', name: 'Усі' }].concat(cats).map(c =>
      '<button type="button" role="tab" class="cat-b' + (c.id === curCat ? ' on' : '') + '" aria-selected="' + (c.id === curCat) + '" data-cat="' + esc(c.id) + '">' + esc(c.name) + '</button>').join('');
  }
  const inCat = (p) => curCat === 'all' || [].concat(p.cat || []).includes(curCat);

  // Пошук: без регістру, апострофів і з транслітом (можна писати «момо» або «momo»)
  const TR = { а:'a',б:'b',в:'v',г:'h',ґ:'g',д:'d',е:'e',є:'ie',ж:'zh',з:'z',и:'y',і:'i',ї:'i',й:'i',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ь:'',ю:'iu',я:'ia',ы:'y',э:'e',ё:'e',ъ:'' };
  const norm = (s) => String(s || '').toLowerCase().replace(/[ʼ'’`"«»]/g, '').replace(/[^0-9a-zа-яіїєґёыэъ]+/g, ' ').trim();
  const lat = (s) => s.replace(/[а-яіїєґёыэъ]/g, ch => TR[ch] ?? ch).replace(/kh/g, 'h').replace(/y/g, 'i');
  const catName = (id) => (CATS_ALL.find(c => c.id === id) || {}).name || '';
  P.forEach(p => {
    const t = norm([p.name, p.brand, p.desc, p.opts.map(o => o.volume).join(' '), [].concat(p.cat || []).map(catName).join(' ')].join(' '));
    p._q = ' ' + t + ' ' + lat(t);
  });
  let query = '';
  // слово шукаємо з початку слів у тексті; закінчення відкидаємо («лупа» знайде «лупою»)
  const stem = (w) => w.length >= 4 ? w.replace(/[аеєиіїоуюяьйaeiouy]+$/, '') || w : w;
  const words = () => norm(query).split(' ').filter(Boolean).map(stem);
  const inQuery = (p) => words().every(w => p._q.includes(' ' + w) || p._q.includes(' ' + lat(w)));

  function grid() {
    const list = query.trim() ? P.filter(inQuery) : P.filter(p => inBrand(p) && inCat(p));
    const em = $('#shop-empty');
    if (em) {
      em.hidden = !!list.length;
      if (!list.length) em.innerHTML = 'Нічого не знайдено' + (query ? ' за запитом «' + esc(query.trim()) + '»' : '') + '. Спробуйте інше слово або <a href="' + esc(C.directUrl) + '" target="_blank" rel="noopener">напишіть мені в Direct</a>: підберу засіб.';
    }
    $('#prod-grid').innerHTML = list.map(p => {
      const si = sel[p.id] || 0, o = p.opts[si], k = p.id + '@' + si, q = cart[k] || 0;
      const multi = p.opts.length > 1;
      return '<article class="prod">' +
        '<div class="prod-img">' + (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy">' : bottle) + '</div>' +
        '<div class="prod-body"><p class="prod-brand">' + esc(p.brand) + (!multi && o.volume ? ' · ' + esc(o.volume) : '') + '</p>' +
        '<h3>' + esc(p.name) + '</h3><p class="prod-desc">' + esc(p.desc) + '</p>' +
        (multi ? '<div class="vol" role="group" aria-label="Обʼєм">' + p.opts.map((x, i) =>
          '<button type="button" class="vol-b' + (i === si ? ' on' : '') + '" data-vol="' + esc(p.id) + '" data-i="' + i + '" aria-pressed="' + (i === si) + '">' + esc(x.volume) + '</button>').join('') + '</div>' : '') +
        (o.price == null
          ? '<div class="prod-foot"><b class="prod-ask">Ціну уточнюйте</b><a class="btn sm ghost" href="' + esc(C.directUrl) + '" target="_blank" rel="noopener">Запитати</a>'
          : '<div class="prod-foot"><b>' + grn(o.price) + '</b>' +
            (q ? qtyCtl(k, q) : '<button class="btn sm" type="button" data-add="' + esc(k) + '">У кошик</button>')) +
        '</div></div></article>';
    }).join('');
  }
  const qtyCtl = (id, q) => '<span class="qty"><button type="button" data-dec="' + esc(id) + '" aria-label="Менше">−</button><b>' + q + '</b><button type="button" data-inc="' + esc(id) + '" aria-label="Більше">+</button></span>';

  const items = () => Object.keys(V).filter(k => cart[k]).map(k => { const { p, o } = V[k]; return { id: k, name: p.name + (o.volume ? ', ' + o.volume : ''), price: o.price, qty: cart[k] }; });
  const total = () => items().reduce((a, x) => a + x.price * x.qty, 0);

  function cartView() {
    const list = items(), n = list.reduce((a, x) => a + x.qty, 0);
    document.querySelectorAll('[data-count]').forEach(e => e.textContent = n);
    $('#bar-sum').textContent = grn(total());
    $('#cart-bar').hidden = !n;
    $('#order-form').hidden = !n;
    $('#cart-list').innerHTML = n
      ? list.map(x => '<div class="c-row"><span>' + esc(x.name) + '<small>' + grn(x.price) + '</small></span>' + qtyCtl(x.id, x.qty) + '<b>' + grn(x.price * x.qty) + '</b></div>').join('') +
        '<div class="c-total"><span>Разом</span><b>' + grn(total()) + '</b></div>'
      : '<p class="bk-msg">Кошик порожній. Додайте засоби з каталогу вище.</p>';
  }
  function setQty(id, q) { if (q <= 0) delete cart[id]; else cart[id] = Math.min(99, q); save(); grid(); cartView(); }

  document.addEventListener('click', (e) => {
    const cb = e.target.closest('[data-cat]');
    if (cb) { curCat = cb.dataset.cat; setHash(); tabs(); grid(); return; }
    const bb = e.target.closest('[data-brand]');
    if (bb) { curBrand = bb.dataset.brand; curCat = 'all'; if (query) { query = ''; const q = $('#shop-q'); if (q) q.value = ''; } setHash(); tabs(); grid(); return; }
    const vb = e.target.closest('[data-vol]');
    if (vb) { sel[vb.dataset.vol] = +vb.dataset.i; grid(); return; }
    const a = e.target.closest('[data-add]'), i = e.target.closest('[data-inc]'), d = e.target.closest('[data-dec]');
    if (a) setQty(a.dataset.add, 1);
    if (i) setQty(i.dataset.inc, (cart[i.dataset.inc] || 0) + 1);
    if (d) setQty(d.dataset.dec, (cart[d.dataset.dec] || 0) - 1);
  });

  const f = $('#order-form');
  f.addEventListener('change', (e) => { if (e.target.name === 'delivery') $('#np-fields').hidden = f.delivery.value !== 'np'; });
  f.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('#order-err'), show = (m) => { err.textContent = m; err.hidden = false; };
    err.hidden = true;
    const v = (n) => f[n].value.trim();
    if (v('lastName').length < 2) return show('Вкажіть, будь ласка, прізвище.');
    if (v('firstName').length < 2) return show('Вкажіть, будь ласка, імʼя.');
    if (v('phone').replace(/\D/g, '').length < 9) return show('Перевірте номер телефону.');
    const np = f.delivery.value === 'np';
    if (np && v('city').length < 2) return show('Вкажіть місто для Нової пошти.');
    if (np && !v('branch')) return show('Вкажіть відділення або поштомат Нової пошти.');
    const o = { lastName: v('lastName'), firstName: v('firstName'), phone: v('phone'), delivery: np ? 'np' : 'pickup', city: np ? v('city') : 'Дніпро', branch: np ? v('branch') : C.pickup, comment: v('comment'), items: items() };
    const btn = $('#order-btn'); btn.disabled = true; btn.textContent = 'Надсилаю…';
    let r;
    try { r = await A.order(o); } catch (ex) { r = { ok: false, error: 'Немає звʼязку із сервером. Спробуйте ще раз.' }; }
    btn.disabled = false; btn.textContent = 'Оформити замовлення';
    if (!r.ok) return show(r.error || 'Не вдалося оформити замовлення.');
    const sum = total();
    $('#order-done-text').innerHTML = 'Номер замовлення <b>' + esc(r.id) + '</b> · ' + grn(sum) + '<br>' +
      (np ? 'Нова пошта: ' + esc(o.city) + ', ' + esc(o.branch) : esc(C.pickup)) + '<br><br>Руслана звʼяжеться з вами для підтвердження й оплати.';
    cart = {}; save(); grid(); cartView();
    $('#cart-list').hidden = true; f.hidden = true; $('#order-done').hidden = false;
    $('#cart').scrollIntoView({ behavior: 'smooth' });
  });

  const qi = $('#shop-q');
  if (qi) qi.addEventListener('input', () => {
    query = qi.value;
    tabs(); grid();
  });

  tabs(); grid(); cartView();
})();
