// ============================================================
//  НАЛАШТУВАННЯ САЙТУ. Усе, що змінюється, — тут.
//  Руслана Солоід, трихореабілітолог, Дніпро (instagram.com/ruslana.soloid).
//  ⚠️ Поля з позначкою [УТОЧНИТИ] ще не підтверджені майстром.
// ============================================================
window.CONFIG = {
  // Адреса веб-застосунку Google Apps Script (див. SETUP.md).
  // Поки порожньо — сайт працює в ДЕМО-режимі: вікна, записи й замовлення
  // зберігаються лише в браузері, пароль кабінету: demo
  API_URL: '',

  brand: 'Ruslana Soloid',
  master: 'Руслана Солоід',
  role: 'трихореабілітолог',
  city: 'Дніпро',
  address: '',            // [УТОЧНИТИ] адреса студії; якщо порожньо — показується лише місто
  mapUrl: '',
  phone: '',              // [УТОЧНИТИ] якщо порожньо — рядок не показується
  instagram: 'ruslana.soloid',
  directUrl: 'https://ig.me/m/ruslana.soloid',
  telegramUrl: '',        // [УТОЧНИТИ] якщо порожньо — рядок не показується
  telegramLabel: '',

  schedule: {
    step: 30,          // крок початку процедури, хв
    buffer: 15,        // перерва між клієнтами, хв
    minNoticeMin: 180, // не пізніше ніж за стільки хвилин до початку
    horizonDays: 60    // на скільки днів уперед можна записатися
  },

  // ПРАЙС. price — ціна в гривнях (null — «ціну уточнюю»), duration — тривалість у хвилинах.
  // variants — варіанти за довжиною волосся, у кожного своя ціна.
  // Тривалості позначені [УТОЧНИТИ]: за ними сайт рахує вільні години.
  lengths: ['Чоловіки', '1 довжина (до підборіддя)', '2 довжина (до плечей)', '3 довжина (до лопаток)', '4 довжина (нижче лопаток)'],
  sections: [
    { id: 'consult', label: 'Консультація', note: 'Огляд шкіри голови та волосся за допомогою трихоскопа, рекомендації щодо відновлення волосся та реабілітації шкіри голови, аналіз і підбір домашнього догляду.', items: [
      { id: 'consult-first', name: 'Первинна консультація', price: 700, duration: 60 },          // [УТОЧНИТИ] тривалість
      { id: 'consult-repeat', name: 'Повторна консультація', price: 500, duration: 45 },         // [УТОЧНИТИ]
      { id: 'consult-online', name: 'Онлайн консультація', sub: 'підбір домашнього догляду', price: 500, duration: 40 } // [УТОЧНИТИ]
    ] },
    { id: 'scalp', label: 'Реабілітація шкіри голови', note: 'Процедури включають озонотерапію та SPA-догляд за волоссям.', items: [
      { id: 'scalp-stim', name: 'Стимулююча та очищувальна процедура + SPA-догляд', duration: 120, // [УТОЧНИТИ]
        desc: 'Очищує від надлишку себуму (пілінг), стимулює ріст нового волосся (кровообіг, мікроциркуляція), має «антиейдж» ефект, блокує випадіння волосся (пригнічує роботу ферменту 5-α-редуктази), знімає напругу мʼязів шкіри голови.',
        variants: [2000, 2500, 2900, 3400, 3900] },
      { id: 'scalp-calm', name: 'Очищувальна та заспокійлива процедура + SPA-догляд', duration: 120, // [УТОЧНИТИ]
        desc: 'Допоможе при себорейному дерматиті, себореї, себопсоріазі, псоріазі, надлишку шкірного сала, лупі, сальних бляшках, сухості й чутливості шкіри.',
        variants: [2000, 2500, 2900, 3400, 3900] }
    ] },
    { id: 'hair', label: 'Відновлення волосся', note: 'Ціни уточнюються. Не знаєте, що обрати? Пройдіть короткий тест.', items: [
      { id: 'total', name: 'Тотальна реконструкція', duration: 180, desc: 'Для сильно пошкодженого, тьмяного, пористого волосся.', variants: [null, null, null, null, null] },
      { id: 'amino', name: 'Амінокислотна реконструкція', duration: 150, desc: 'Для ламкого, тьмяного, сухого, пошкодженого волосся.', variants: [null, null, null, null, null] },
      { id: 'butter', name: 'Butter Glow', duration: 120, desc: 'Олійне обгортання для ламкого волосся з посіченими кінчиками.', variants: [null, null, null, null, null] },
      { id: 'botox', name: 'Холодний ботокс', duration: 150, desc: 'Для всіх типів волосся: густина, щільність, блиск, стійкість кольору.', variants: [null, null, null, null, null] },
      { id: 'smooth', name: 'Smooth Control', duration: 150, desc: 'Контроль пухнастості без шкоди для структури волосся.', variants: [null, null, null, null, null] },
      { id: 'boost', name: 'Active Boost', duration: 120, desc: 'SPA-кератин для сухого та пошкодженого волосся.', variants: [null, null, null, null, null] },
      { id: 'molecular', name: 'Molecular Cocktail', duration: 120, desc: 'Detox-догляд, особливо для блондинок: виводить залишки важких металів.', variants: [null, null, null, null, null] },
      { id: 'choco', name: 'Шоколадне обгортання', duration: 90, desc: 'Пʼять олій для кучерявого, пористого й сухого волосся.', variants: [null, null, null, null, null] }
    ] }
  ],

  // МАГАЗИН ДОМАШНЬОГО ДОГЛЯДУ.
  // img — шлях до фото в папці img/shop (квадратне або вертикальне, JPG).
  // Один обʼєм: volume + price. Кілька обʼємів: options: [{ volume, price }, …] (перший — за замовчуванням).
  shopNote: '',
  pickup: 'Самовивіз у Дніпрі',
  // Вкладки магазину. У товару cat: 'shampoo' або кілька: ['heat', 'leave'].
  shopCats: [
    { id: 'shampoo', name: 'Шампуні' },
    { id: 'balm', name: 'Бальзами' },
    { id: 'mask', name: 'Маски' },
    { id: 'heat', name: 'Термозахист' },
    { id: 'leave', name: 'Незмивний догляд' },
    { id: 'scalp', name: 'Шкіра голови' },
    { id: 'style', name: 'Стайлінг' }
  ],
  products: [
    { id: 'dv-calming-sh', cat: 'shampoo', name: 'Naturaltech CALMING шампунь', brand: 'Davines', options: [{ volume: '250 мл', price: 930 }, { volume: '100 мл', price: 620 }], img: 'img/shop/davines-calming-shampoo.jpg',
      desc: 'Заспокійливий шампунь для чутливої шкіри голови, схильної до свербіння й подразнення. Мʼяко очищує, знімає стягнутість і повертає комфорт.' },
    { id: 'dv-renewing-sh', cat: 'shampoo', name: 'Naturaltech RENEWING шампунь', brand: 'Davines', options: [{ volume: '250 мл', price: 930 }, { volume: '100 мл', price: 620 }], img: 'img/shop/davines-renewing-shampoo.jpg',
      desc: 'Відновлювальний шампунь для всіх типів волосся: подовжує життєвий цикл волосся, робить його мʼякшим, гладким і блискучим. Без сульфатів і парабенів.' },
    { id: 'dv-replumping-sh', cat: 'shampoo', name: 'Naturaltech REPLUMPING шампунь', brand: 'Davines', options: [{ volume: '250 мл', price: 930 }, { volume: '100 мл', price: 620 }], img: 'img/shop/davines-replumping-shampoo.jpg',
      desc: 'Зволожувальний шампунь для ущільнення тонкого, ослабленого волосся, схильного до ламкості. Додає обʼєму, еластичності й полегшує розчісування.' },
    { id: 'dv-purifying-sh', cat: 'shampoo', name: 'Naturaltech PURIFYING шампунь', brand: 'Davines', options: [{ volume: '250 мл', price: 930 }, { volume: '100 мл', price: 620 }], img: 'img/shop/davines-purifying-shampoo.jpg',
      desc: 'Очищувальний шампунь проти сухої та жирної лупи. Делікатно прибирає відмерлі клітини й надлишок себуму, освіжає шкіру голови.' },
    { id: 'dv-energizing-sh', cat: 'shampoo', name: 'Naturaltech ENERGIZING шампунь', brand: 'Davines', options: [{ volume: '250 мл', price: 930 }, { volume: '100 мл', price: 620 }], img: 'img/shop/davines-energizing-shampoo.jpg',
      desc: 'Стимулюючий шампунь для ослабленої шкіри голови та волосся, схильного до випадіння. Посилює мікроциркуляцію, додає силу й природний обʼєм.' },
    { id: 'dv-oi-sh', cat: 'shampoo', name: 'OI шампунь', brand: 'Davines', volume: '280 мл', price: 1085, img: 'img/shop/davines-oi-shampoo.jpg',
      desc: 'Делікатний шампунь для щоденного догляду всіх типів волосся. Дарує мʼякість, блиск і шовковистість; олія аннато захищає волосся від зовнішніх факторів.' },
    { id: 'dv-momo-sh', cat: 'shampoo', name: 'MOMO шампунь', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 950, img: 'img/shop/davines-momo-shampoo.jpg',
      desc: 'Делікатний зволожувальний шампунь для сухого, зневодненого й тьмяного волосся. Відновлює баланс вологи без обтяження, робить волосся мʼяким, слухняним і блискучим.' },
    { id: 'dv-solu-sh', cat: 'shampoo', name: 'SOLU шампунь', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 950, img: 'img/shop/davines-solu-shampoo.jpg',
      desc: 'Шампунь для інтенсивного очищення всіх типів волосся. Прибирає залишки стайлінгу, сухих шампунів і надлишок себуму, повертає свіжість і легкість. Підходить як підготовка перед процедурами чи фарбуванням.' },
    { id: 'dv-minu-sh', cat: 'shampoo', name: 'MINU шампунь', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 950, img: 'img/shop/davines-minu-shampoo.jpg',
      desc: 'Шампунь для фарбованого волосся: делікатно очищує, зберігає яскравість кольору й природний блиск. Захищає від тьмяності та мінералів жорсткої води, не обтяжує.' },
    { id: 'dv-melu-sh', cat: 'shampoo', name: 'MELU шампунь', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 950, img: 'img/shop/davines-melu-shampoo.jpg',
      desc: 'Зміцнювальний шампунь проти ламкості для довгого й пошкодженого волосся. Підтримує еластичність, робить волосся мʼяким і гладким, зменшує ламкість під час розчісування та укладки.' },
    { id: 'dv-dede-sh', cat: 'shampoo', name: 'DEDE шампунь', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 950, img: 'img/shop/davines-dede-shampoo.jpg',
      desc: 'Ультрамʼякий шампунь для щоденного миття всіх типів волосся, натурального й фарбованого. Делікатно очищує, не порушуючи баланс шкіри голови, дарує мʼякість і блиск без обтяження.' },
    { id: 'dv-nounou-sh', cat: 'shampoo', name: 'NOUNOU шампунь', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 950, img: 'img/shop/davines-nounou-shampoo.jpg',
      desc: 'Живильний шампунь для сухого, пошкодженого й ламкого волосся після фарбування, освітлення чи хімічних процедур. Мʼяко очищує, зберігає вологу, повертає мʼякість, гладкість і еластичність.' },
    // [УТОЧНИТИ] обʼєм і ціну SU; price: null — на сайті «Ціну уточнюйте» і кнопка в Direct.
    { id: 'dv-su-wash', cat: 'shampoo', name: 'SU шампунь-гель для волосся і тіла', brand: 'Davines · Essential Haircare', volume: '', price: null, img: 'img/shop/davines-su-wash.jpg',
      desc: 'Зволожувальний засіб після сонця для волосся й тіла. Мʼяко змиває сіль, хлор і сонцезахисні засоби після моря чи басейну, не пересушує, повертає свіжість і комфорт.' },
    // [УТОЧНИТИ] ціну 50 мл.
    { id: 'dv-oi-milk', cat: ['heat', 'leave'], name: 'OI All In One Milk — молочко для волосся', brand: 'Davines', options: [{ volume: '135 мл', price: 1320 }, { volume: '50 мл', price: null }], img: 'img/shop/davines-oi-milk.jpg',
      desc: 'Універсальне незмивне молочко для всіх типів волосся: зволожує, дарує мʼякість і гладкість, полегшує розчісування. Олія аннато захищає від високих температур, додає блиску й стає основою для укладки.' },
    // [УТОЧНИТИ] ціну 50 мл.
    { id: 'dv-oi-cond', cat: 'balm', name: 'OI кондиціонер', brand: 'Davines', options: [{ volume: '250 мл', price: 1320 }, { volume: '50 мл', price: null }], img: 'img/shop/davines-oi-conditioner.jpg',
      desc: 'Кондиціонер для мʼякості, гладкості й сяйва всіх типів волосся. Інтенсивно зволожує, полегшує розчісування, захищає від зовнішніх факторів завдяки олії аннато. Не обтяжує.' },
    // [УТОЧНИТИ] ціну 50 мл.
    { id: 'dv-oi-butter', cat: 'mask', name: 'OI Hair Butter — маска-батер', brand: 'Davines', options: [{ volume: '250 мл', price: 1550 }, { volume: '50 мл', price: null }], img: 'img/shop/davines-oi-hair-butter.jpg',
      desc: 'Інтенсивна поживна маска для глибокого відновлення сухого й пошкодженого волосся. Олія аннато живить, покращує еластичність, розгладжує й полегшує розчісування — шовковистість без обтяження.' },
    // [УТОЧНИТИ] ціну 50 мл.
    { id: 'dv-oi-oil', cat: ['leave', 'heat'], name: 'OI Oil — олійка для волосся', brand: 'Davines', options: [{ volume: '135 мл', price: 2015 }, { volume: '50 мл', price: null }], img: 'img/shop/davines-oi-oil.jpg',
      desc: 'Легка багатофункціональна олійка для всіх типів волосся: дарує мʼякість, блиск і гладкість, прибирає пухнастість, полегшує розчісування. Захищає від зовнішніх факторів і термічного впливу, не обтяжує.' },
    { id: 'dv-renaissance', cat: 'mask', name: 'The Renaissance Circle — маска', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-renaissance-circle.jpg',
      desc: 'Відновлювальна маска для дуже пошкодженого волосся з жовтою глиною й маслом бабасу. Живить, повертає блиск і мʼякість. Для волосся після частої укладки феном, плойкою чи хімічних процедур.' },
    { id: 'dv-oi-luster', cat: 'leave', name: 'OI Liquid Luster — засіб для екстраблиску', brand: 'Davines', volume: '100 мл', price: 700, img: 'img/shop/davines-oi-liquid-luster.jpg',
      desc: 'Невагомий засіб, схожий на воду, що миттєво дарує волоссю сильний глянцевий блиск. Робить волосся мʼяким і шовковистим, полегшує розчісування, сушіння феном і укладку.' },
    { id: 'dv-quickfix', cat: 'mask', name: 'The Quick Fix Circle — маска', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-quick-fix-circle.jpg',
      desc: 'Маска швидкої дії (3 хвилини) з червоною глиною та гіалуроновою кислотою. Миттєво зволожує й розгладжує, розплутує волосся, робить його мʼяким, шовковистим і слухняним.' },
    { id: 'dv-spotlight', cat: 'mask', name: 'The Spotlight Circle — маска', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-spotlight-circle.jpg',
      desc: 'Маска для екстраблиску з олією моринги. Миттєво дарує сяйво й гладкість, підсилює природний чи косметичний колір, зволожує без обтяження. Ідеальна для тьмяного волосся перед важливою подією.' },
    { id: 'dv-restless', cat: 'mask', name: 'The Restless Circle — маска', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-restless-circle.jpg',
      desc: 'Невидима маска проти ламкості з екстрактом насіння чіа для всіх типів волосся. Додає обʼєму й еластичності, захищає від тугих резинок і затискачів. Можна носити під час тренувань і буденних справ.' },
    { id: 'dv-letitgo', cat: 'mask', name: 'The Let It Go Circle — маска', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-let-it-go-circle.jpg',
      desc: 'Розслаблювальна маска для волосся й шкіри голови з сірою глиною та олією брахмі. Миттєво заспокоює, відновлює водний баланс, полегшує розчісування. Приємний аромат допомагає зняти стрес.' },
    { id: 'dv-purity', cat: 'mask', name: 'The Purity Circle — маска-детокс', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-purity-circle.jpg',
      desc: 'Детокс-маска для волосся й шкіри голови з бамбуковим вугіллям і екстрактом чаю матча. Глибоко очищує від забруднень і важких металів, має антиоксидантну дію. Для мешканців великих міст.' },
    { id: 'dv-wakeup', cat: 'mask', name: 'The Wake-Up Circle — маска-антистрес', brand: 'Davines · The Circle Chronicles', volume: '50 мл', price: 435, img: 'img/shop/davines-wake-up-circle.jpg',
      desc: 'Антистресова маска для волосся й шкіри голови з фіолетовою глиною та ашвагандою. Повертає сяйво й обʼєм тьмяному волоссю, відновлює тонус і зволоження шкіри голови. Для подорожей і після насичених вечорів.' },
    // [УТОЧНИТИ] ціну VOLU.
    { id: 'dv-volu-sh', cat: 'shampoo', name: 'VOLU шампунь для обʼєму', brand: 'Davines · Essential Haircare', volume: '250 мл', price: null, img: 'img/shop/davines-volu-shampoo.jpg',
      desc: 'Легкий шампунь для обʼєму тонкого й нормального волосся. Дбайливо очищує волосся й шкіру голови, не обтяжує, дарує легкість і обʼєм уже після миття, зміцнює структуру по всій довжині.' },
    { id: 'dv-volu-cond', cat: 'balm', name: 'VOLU кондиціонер для обʼєму', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-volu-conditioner.jpg',
      desc: 'Легкий кондиціонер швидкої дії для обʼєму тонкого волосся без обтяження. Помʼякшує, полегшує розчісування, додає блиску й робить волосся повітряним і слухняним.' },
    { id: 'dv-melu-spray', cat: 'heat', name: 'MELU термозахисний спрей', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1290, img: 'img/shop/davines-melu-spray.jpg',
      desc: 'Спрей проти ламкості для довгого й пошкодженого волосся. Захищає від фена, праски та зовнішніх факторів, зменшує ламкість, дарує мʼякість, гладкість і блиск без обтяження.' },
    { id: 'dv-nounou-mask', cat: 'mask', name: 'NOUNOU маска', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1335, img: 'img/shop/davines-nounou-mask.jpg',
      desc: 'Інтенсивна живильна маска швидкої дії для сухого, пошкодженого й хімічно обробленого волосся. Відновлює після фарбування, освітлення й термовпливу, зменшує ламкість, дарує мʼякість і блиск.' },
    { id: 'dv-momo-cond', cat: 'balm', name: 'MOMO кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-momo-conditioner.jpg',
      desc: 'Зволожувальний кондиціонер швидкої дії для сухого й зневодненого волосся. Миттєво помʼякшує, підтримує баланс вологи, дарує гладкість і блиск без обтяження, полегшує розчісування й укладку.' },
    { id: 'dv-love-mask', cat: 'mask', name: 'LOVE Smoothing маска', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1335, img: 'img/shop/davines-love-smoothing-mask.jpg',
      desc: 'Маска швидкої дії для неслухняного, пухнастого й хвилястого волосся. Миттєво розгладжує, дарує мʼякість і блиск без обтяження, контролює пухнастість навіть у вологу погоду, полегшує укладку.' },
    { id: 'dv-love-curl', cat: 'leave', name: 'LOVE CURL крем для локонів', brand: 'Davines · Essential Haircare', volume: '150 мл', price: 1290, img: 'img/shop/davines-love-curl-cream.jpg',
      desc: 'Незмивний живильний крем для кучерявого й хвилястого волосся. Формує пружні, чіткі локони, контролює пухнастість, зволожує й дарує блиск без обтяження та склеювання. Для густого й пористого волосся.' },
    { id: 'dv-momo-serum', cat: 'heat', name: 'MOMO зволожувальна сироватка', brand: 'Davines · Essential Haircare', volume: '150 мл', price: 1290, img: 'img/shop/davines-momo-serum.jpg',
      desc: 'Легка сироватка для глибокого зволоження сухого й зневодненого волосся. Розгладжує кутикулу, дарує мʼякість і блиск без обтяження, полегшує розчісування. Термозахист до 230°C під час укладки.' },
    { id: 'dv-melu-serum', cat: 'leave', name: 'MELU сироватка проти посічених кінчиків', brand: 'Davines · Essential Haircare', volume: '150 мл', price: 1290, img: 'img/shop/davines-melu-serum.jpg',
      desc: 'Легка сироватка для довгого й пошкодженого волосся проти ламкості та посічених кінчиків. Зміцнює, дарує мʼякість, гладкість і блиск без обтяження, зменшує видимість посічених кінчиків.' },
    { id: 'dv-love-perfector', cat: 'heat', name: 'LOVE Smoothing термозахисна сироватка', brand: 'Davines · Essential Haircare', volume: '150 мл', price: 1290, img: 'img/shop/davines-love-smoothing-perfector.jpg',
      desc: 'Зволожувальна сироватка для гладкості неслухняного, пухнастого й хвилястого волосся. Контролює пухнастість, дарує мʼякість і блиск без обтяження, полегшує укладку. Термозахист до 230°C.' },
    { id: 'dv-minu-milk', cat: 'heat', name: 'MINU молочко-термозахист', brand: 'Davines · Essential Haircare', volume: '150 мл', price: 1290, img: 'img/shop/davines-minu-milk.jpg',
      desc: 'Легке незмивне молочко для фарбованого волосся. Зволожує, підтримує мʼякість, блиск і насиченість кольору без обтяження. Захищає від термоукладки й УФ-променів, зберігає яскравість кольору.' },
    { id: 'dv-love-curl-cond', cat: 'balm', name: 'LOVE CURL кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-love-curl-conditioner.jpg',
      desc: 'Живильний кондиціонер швидкої дії для хвилястого й кучерявого волосся. Підкреслює форму локонів, розплутує, зменшує пухнастість, зволожує без обтяження, дарує мʼякість, пружність і блиск.' },
    { id: 'dv-melu-cond', cat: 'balm', name: 'MELU кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-melu-conditioner.jpg',
      desc: 'Кондиціонер швидкої дії проти ламкості для довгого й пошкодженого волосся. Інтенсивно живить, захищає від пошкоджень під час розчісування й укладки, дарує мʼякість, гладкість і блиск, допомагає зберегти довжину.' },
    { id: 'dv-dede-mist', cat: 'heat', name: 'DEDE незмивний спрей-кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1290, img: 'img/shop/davines-dede-mist.jpg',
      desc: 'Легкий незмивний кондиціонер-спрей без силіконів для всіх типів волосся. Миттєво помʼякшує, полегшує розчісування, дарує блиск без обтяження, контролює пухнастість. Термозахист до 230°C.' },
    { id: 'dv-love-cond', cat: 'balm', name: 'LOVE Smoothing кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-love-smoothing-conditioner.jpg',
      desc: 'Кондиціонер швидкої дії для неслухняного, пористого й пухнастого волосся. Інтенсивно помʼякшує, контролює пухнастість до 72 годин, полегшує розчісування, дарує гладкість і блиск без обтяження.' },
    { id: 'dv-love-curl-mask', cat: 'mask', name: 'LOVE CURL маска', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1335, img: 'img/shop/davines-love-curl-mask.jpg',
      desc: 'Інтенсивна живильна маска для кучерявого й хвилястого волосся. Глибоко зволожує, відновлює локони, підтримує пружність і еластичність, контролює пухнастість і підкреслює природну форму кучерів.' },
    { id: 'dv-minu-mask', cat: 'mask', name: 'MINU маска', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1335, img: 'img/shop/davines-minu-mask.jpg',
      desc: 'Живильна маска швидкої дії для фарбованого волосся. Глибоко зволожує, зберігає яскравість і насиченість кольору між фарбуваннями, зменшує ламкість, дарує мʼякість і блиск без обтяження.' },
    { id: 'dv-minu-cond', cat: 'balm', name: 'MINU кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-minu-conditioner.jpg',
      desc: 'Кондиціонер швидкої дії для фарбованого волосся. Підтримує яскравість і насиченість кольору, захищає від вимивання й тьмяності, миттєво помʼякшує та полегшує розчісування без обтяження.' },
    { id: 'dv-love-milk', cat: ['heat', 'leave'], name: 'LOVE Smoothing молочко', brand: 'Davines · Essential Haircare', volume: '150 мл', price: 1290, img: 'img/shop/davines-love-smoothing-milk.jpg',
      desc: 'Легке молочко для гладкості неслухняного, пухнастого й хвилястого волосся, особливо тонкого та середнього. Розгладжує, контролює пухнастість, дарує мʼякість і блиск без обтяження. Термозахист до 230°C.' },
    { id: 'dv-nounou-cond', cat: 'balm', name: 'NOUNOU кондиціонер', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1010, img: 'img/shop/davines-nounou-conditioner.jpg',
      desc: 'Живильний кондиціонер швидкої дії для фарбованого, освітленого й пошкодженого волосся. Швидко розплутує, зменшує сухість, повертає гладкість і шовковистість, дарує мʼякість і блиск без обтяження.' },
    { id: 'dv-volu-spray', cat: ['heat', 'leave'], name: 'VOLU спрей для обʼєму', brand: 'Davines · Essential Haircare', volume: '250 мл', price: 1290, img: 'img/shop/davines-volu-spray.jpg',
      desc: 'Невагомий спрей для тонкого й нормального волосся. Піднімає пасма від коренів і тримає обʼєм до 72 годин без обтяження та склеювання, зберігає мʼякість і блиск. Термозахист до 230°C.' },
    { id: 'dv-solu-scrub', cat: ['shampoo', 'scalp'], name: 'SOLU скраб з морською сіллю', brand: 'Davines · Essential Haircare', options: [{ volume: '75 мл', price: 585 }, { volume: '250 мл', price: null }], img: 'img/shop/davines-solu-scrub.jpg', // [УТОЧНИТИ] ціну 250 мл
      desc: 'Скраб-шампунь для глибокого очищення шкіри голови й волосся. Морська сіль і частинки жожоба делікатно відлущують, видаляють залишки засобів для укладки й забруднення. Волосся легке й розсипчасте, шкіра голови свіжа.' },
    { id: 'dv-love-curl-cowash', cat: 'shampoo', name: 'LOVE CURL очищувальний крем (Co-wash)', brand: 'Davines · Essential Haircare', volume: '500 мл', price: 1590, img: 'img/shop/davines-love-curl-cowash.jpg',
      desc: 'Делікатний очищувальний крем для кучерявого й хвилястого волосся: очищення і кондиціонування в одному засобі. Мʼяко очищає, не пересушує, приборкує пухнастість, робить кучері мʼякими, пружними й блискучими. Можна використовувати замість шампуню кожне третє миття.' },
    { id: 'dv-renewing-cond', cat: 'balm', name: 'RENEWING кондиціонер', brand: 'Davines · Naturaltech', options: [{ volume: '250 мл', price: 1165 }, { volume: '60 мл', price: null }], img: 'img/shop/davines-renewing-conditioner.jpg', // [УТОЧНИТИ] ціну 60 мл
      desc: 'Відновлювальний кондиціонер для всіх типів волосся і шкіри голови, подовжує життєвий цикл волосся. Інтенсивно зволожує й живить, стимулює шкіру голови, робить волосся мʼяким, еластичним і блискучим без обтяження.' },
    { id: 'dv-energizing-gel', cat: 'scalp', name: 'ENERGIZING гель проти випадіння', brand: 'Davines · Naturaltech', volume: '150 мл', price: 1240, img: 'img/shop/davines-energizing-gel.jpg',
      desc: 'Енергетичний гель для ослабленої шкіри голови й тонкого волосся, схильного до випадіння. Живить і стимулює шкіру голови, активізує мікроциркуляцію, зміцнює волосяні фолікули. Легка текстура швидко вбирається й не обтяжує.' },
    { id: 'dv-replumping-cond', cat: 'balm', name: 'REPLUMPING кондиціонер', brand: 'Davines · Naturaltech', options: [{ volume: '150 мл', price: 930 }, { volume: '60 мл', price: null }], img: 'img/shop/davines-replumping-conditioner.jpg', // [УТОЧНИТИ] ціну 60 мл
      desc: 'Зволожувальний кондиціонер для ущільнення тонкого, ослабленого й ламкого волосся. Робить пасма щільнішими й еластичнішими, утримує вологу, полегшує розчісування, дарує природний блиск.' },
    { id: 'dv-wellbeing-cond', cat: 'balm', name: 'WELL-BEING кондиціонер', brand: 'Davines · Naturaltech', volume: '60 мл', price: 620, img: 'img/shop/davines-well-being-conditioner.jpg',
      desc: 'Зволожувальний кондиціонер для всіх типів волосся. Дбайливо помʼякшує, підтримує природний гідробаланс, зменшує сухість, робить волосся слухняним і гладким без обтяження. Зручний формат для подорожей і знайомства з лінійкою.' },
    { id: 'dv-calming-superactive', cat: 'scalp', name: 'CALMING Superactive сироватка', brand: 'Davines · Naturaltech', volume: '100 мл', price: 1860, img: 'img/shop/davines-calming-superactive.jpg',
      desc: 'Заспокійлива суперактивна сироватка для чутливої та подразненої шкіри голови. Миттєво знімає неприємні відчуття, зменшує свербіж і подразнення, дає тривале заспокоєння. Легка формула швидко вбирається.' },
    { id: 'dv-rebalancing-sh', cat: ['shampoo', 'scalp'], name: 'REBALANCING шампунь', brand: 'Davines · Naturaltech', volume: '100 мл', price: 620, img: 'img/shop/davines-rebalancing-shampoo.jpg',
      desc: 'Балансувальний шампунь для жирної шкіри голови. Нормалізує вироблення себуму, мʼяко очищає від надлишку жиру й залишків стайлінгу, не пересушуючи. Зменшує жирний блиск і дарує відчуття свіжості після кожного миття.' },
    { id: 'dv-purifying-gel', cat: 'scalp', name: 'PURIFYING гель проти лупи', brand: 'Davines · Naturaltech', volume: '150 мл', price: 1165, img: 'img/shop/davines-purifying-gel.jpg',
      desc: 'Очищувальний гель для шкіри голови з сухою або жирною лупою. Зменшує лущення, свербіж і дискомфорт, відновлює здоровий баланс шкіри голови. Рослинні екстракти й ефірні олії заспокоюють і тонізують.' },
    { id: 'dv-nourishing-pak', cat: 'mask', name: 'NOURISHING Hair Building Pak маска', brand: 'Davines · Naturaltech', volume: '60 мл', price: 620, img: 'img/shop/davines-nourishing-pak.jpg',
      desc: 'Живильна маска для реструктуризації сухого й пошкодженого волосся після фарбування, термо- та механічного впливу. Відновлює структуру по довжині, підвищує щільність і еластичність, робить пасма міцними, гладкими й живими.' },
    { id: 'dv-nourishing-cond', cat: 'balm', name: 'NOURISHING кондиціонер «Вегетаріанське диво»', brand: 'Davines · Naturaltech', volume: '60 мл', price: null, img: 'img/shop/davines-nourishing-vegetarian-conditioner.jpg', // [УТОЧНИТИ] ціну
      desc: 'Живильний зволожувальний кондиціонер для сухого, ослабленого й ламкого волосся. Швидко повертає мʼякість і еластичність, робить волосся слухняним і гладким, значно полегшує розчісування.' },
    { id: 'dv-mi-primer', cat: ['style', 'heat'], name: 'More Inside BLOW DRY PRIMER', brand: 'Davines · More Inside', volume: '100 мл', price: 700, img: 'img/shop/davines-more-inside-blow-dry-primer.jpg',
      desc: 'Спрей-праймер для підготовки волосся до укладки феном. Дає обʼєм, щільність і легку текстуру, скорочує час сушіння, захищає від температури й вологи, зберігає мʼякість і рухливість волосся.' },
    { id: 'dv-mi-curl-serum', cat: ['style', 'leave'], name: 'More Inside CURL BUILDING SERUM', brand: 'Davines · More Inside', volume: '250 мл', price: 930, img: 'img/shop/davines-more-inside-curl-serum.jpg',
      desc: 'Сироватка для чітких, пружних і еластичних локонів без ефекту жорсткості. Підкреслює природну форму завитків, дає довготривалу рухливу фіксацію, контролює пухнастість, дарує блиск і мʼякість без обтяження.' },
    { id: 'dv-mi-shimmer', cat: 'style', name: 'More Inside SHIMMERING MIST', brand: 'Davines · More Inside', volume: '200 мл', price: 885, img: 'img/shop/davines-more-inside-shimmering-mist.jpg',
      desc: 'Мерехтливий спрей для екстраблиску й завершення укладки. Легка формула миттєво підкреслює сяйво, не обтяжує й не залишає жирного ефекту. Фінальний штрих для будь-якої укладки — від природної до святкової.' },
    { id: 'dv-mi-relaxing', cat: ['style', 'leave'], name: 'More Inside RELAXING MOISTURIZING Fluid', brand: 'Davines · More Inside', volume: '125 мл', price: 775, img: 'img/shop/davines-more-inside-relaxing-fluid.jpg',
      desc: 'Розгладжувальний зволожувальний флюїд для гладких, контрольованих укладок із природним виглядом. Зволожує, приборкує пухнастість, полегшує укладку, зберігає мʼякість, рухливість і природний блиск без обтяження.' },
    { id: 'dv-mi-strong-gel', cat: 'style', name: 'More Inside STRONG HOLD CREAM Gel', brand: 'Davines · More Inside', volume: '125 мл', price: 775, img: 'img/shop/davines-more-inside-strong-hold-gel.jpg',
      desc: 'Крем-гель для чітких, стійких укладок із глянцевим фінішем. Поєднує фіксацію гелю та мʼякість крему: формує зачіску, підкреслює текстуру, дарує блиск без жорсткості. Для гладких укладок і ефекту «мокрого волосся».' },
    { id: 'dv-mi-dry-sh', cat: ['style', 'shampoo'], name: 'More Inside INVISIBLE DRY SHAMPOO', brand: 'Davines · More Inside', volume: '250 мл', price: 1240, img: 'img/shop/davines-more-inside-dry-shampoo.jpg',
      desc: 'Сухий шампунь для швидкого очищення без води. Миттєво освіжає зачіску, поглинає надлишок себуму, додає легкий обʼєм і текстуру. Не залишає видимих слідів і продовжує свіжість укладки між миттям.' },
    { id: 'dv-detox-sh', cat: ['shampoo', 'scalp'], name: 'DETOXIFYING шампунь-скраб', brand: 'Davines · Naturaltech', volume: '100 мл', price: 620, img: 'img/shop/davines-detoxifying-scrub-shampoo.jpg',
      desc: 'Детокс шампунь-скраб для атонічної шкіри голови, схильної до накопичення забруднень. Мʼякі частинки делікатно відлущують, видаляють надлишок себуму й залишки стайлінгу, активізують мікроциркуляцію. Волосся легке й свіже.' }
  ]
};

// Плоский список процедур для запису (кожна довжина — окремий варіант). Не редагувати.
window.CONFIG.services = window.CONFIG.sections.flatMap(sec => sec.items.flatMap(it => {
  if (!it.variants) return [{ id: it.id, item: it.id, cat: sec.label, name: it.name, price: it.price, duration: it.duration }];
  return it.variants.map((p, i) => ({ id: it.id + '-' + i, item: it.id, cat: sec.label, name: it.name + ' · ' + window.CONFIG.lengths[i], variant: window.CONFIG.lengths[i], price: p, duration: it.duration }))
    .filter((s, i) => sec.id === 'scalp' || i > 0); // «Чоловіки» — лише для процедур шкіри голови
}));
