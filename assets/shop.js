// Магазин домашнього догляду: каталог, кошик, оформлення замовлення.
(function () {
  const C = window.CONFIG, A = window.Api;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const grn = (n) => n.toLocaleString('uk-UA').replace(/\s/g, '\u00a0') + '\u00a0₴';
  const KEY = 'rs-cart-v1';
  const P = C.products;
  let cart = {};
  try { cart = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) { cart = {}; }
  for (const id in cart) if (!P.some(p => p.id === id)) delete cart[id];
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* приватний режим */ } };

  $('#year').textContent = new Date().getFullYear();
  if (A.demo) $('#demo-bar').hidden = false;
  if (P.some(p => p.example)) { $('#ex-note').hidden = false; $('#ex-note').textContent = C.shopNote; }

  // Заглушка фото: флакон у кольорах сайту
  const bottle = '<svg viewBox="0 0 120 150" aria-hidden="true"><ellipse cx="60" cy="140" rx="34" ry="6" fill="#00000018"/><rect x="34" y="44" width="52" height="94" rx="14" fill="#f3ece0"/><rect x="34" y="44" width="16" height="94" rx="8" fill="#ffffff80"/><rect x="48" y="22" width="24" height="24" rx="4" fill="#6c7857"/><rect x="44" y="78" width="32" height="28" rx="3" fill="#95a178"/></svg>';

  function grid() {
    $('#prod-grid').innerHTML = P.map(p => {
      const q = cart[p.id] || 0;
      return '<article class="prod">' +
        '<div class="prod-img">' + (p.img ? '<img src="' + esc(p.img) + '" alt="' + esc(p.name) + '" loading="lazy">' : bottle) + '</div>' +
        '<div class="prod-body"><p class="prod-brand">' + esc(p.brand) + (p.volume ? ' · ' + esc(p.volume) : '') + '</p>' +
        '<h3>' + esc(p.name) + '</h3><p class="prod-desc">' + esc(p.desc) + '</p>' +
        '<div class="prod-foot"><b>' + grn(p.price) + '</b>' +
        (q ? qtyCtl(p.id, q) : '<button class="btn sm" type="button" data-add="' + esc(p.id) + '">У кошик</button>') +
        '</div></div></article>';
    }).join('');
  }
  const qtyCtl = (id, q) => '<span class="qty"><button type="button" data-dec="' + esc(id) + '" aria-label="Менше">−</button><b>' + q + '</b><button type="button" data-inc="' + esc(id) + '" aria-label="Більше">+</button></span>';

  const items = () => P.filter(p => cart[p.id]).map(p => ({ id: p.id, name: p.name + (p.volume ? ', ' + p.volume : ''), price: p.price, qty: cart[p.id] }));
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

  grid(); cartView();
})();
