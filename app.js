const dishes = [
  {
    id: 1,
    name: 'Нигири с лососем',
    category: 'Суши',
    desc: 'Лосось, рис, васаби и соевый соус',
    price: 24,
    img: 'sushi',
    tag: 'Хит',
  },
  {
    id: 2,
    name: 'Мисо рамен',
    category: 'Горячее',
    desc: 'Насыщенный бульон, лапша, томлёная свинина, яйцо, нори',
    price: 29,
    img: 'ramen',
    tag: 'Умами',
  },
  {
    id: 3,
    name: 'Бао с уткой',
    category: 'Закуски',
    desc: 'Паровые булочки, томлёная утка, огурец и соус хойсин',
    price: 21,
    img: 'bao',
    tag: 'Авторское',
  },
  {
    id: 4,
    name: 'Вок с говядиной',
    category: 'Горячее',
    desc: 'Яичная лапша, сочная говядина, хрустящие овощи',
    price: 27,
    img: 'wok',
    tag: 'Острое',
  },
  {
    id: 5,
    name: 'Матча чизкейк',
    category: 'Десерты',
    desc: 'Нежный сливочный крем, японская матча, песочная основа',
    price: 16,
    img: 'dessert',
    tag: 'Нежное',
  },
  {
    id: 6,
    name: 'Юдзу тоник',
    category: 'Напитки',
    desc: 'Японский цитрус, тоник, лайм и мята со льдом',
    price: 13,
    img: 'drink',
    tag: '0%',
  },
];
const $ = (s) => document.querySelector(s);
const categories = ['Все', ...new Set(dishes.map((dish) => dish.category))];
let filter = 'Все';
let cart = {};
let toastTimer;
try {
  const saved = JSON.parse(localStorage.getItem('yoru-cart') || '{}');
  if (saved && typeof saved === 'object') {
    for (const dish of dishes) {
      const quantity = Number(saved[dish.id]);
      if (Number.isInteger(quantity) && quantity > 0 && quantity <= 99) {
        cart[dish.id] = quantity;
      }
    }
  }
} catch {}
const money = (n) => n.toLocaleString('ru-RU') + ' BYN';
const toast = (msg) => {
  $('#toast').textContent = msg;
  $('#toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 2200);
};
function renderMenu() {
  $('#filters').innerHTML = categories
    .map(
      (category) => `
    <button class="filter" data-filter="${category}" aria-pressed="${category === filter}">
      ${category}
    </button>`,
    )
    .join('');

  const visibleDishes =
    filter === 'Все'
      ? dishes
      : dishes.filter((dish) => dish.category === filter);

  $('#menu-grid').innerHTML = visibleDishes
    .map(
      (dish) => `
    <article class="dish">
      <div class="dish-img" role="img" aria-label="${dish.name}"
        style="background-image: url(assets/${dish.img}.webp)">
        <span class="tag">${dish.tag}</span>
      </div>
      <div class="dish-content">
        <h3>${dish.name}</h3>
        <p>${dish.desc}</p>
        <div class="dish-bottom">
          <span class="dish-price">${dish.price} <small>BYN</small></span>
          <button class="add" data-add="${dish.id}" aria-label="Добавить ${dish.name}">+</button>
        </div>
      </div>
    </article>`,
    )
    .join('');
}

function updateCart() {
  try {
    localStorage.setItem('yoru-cart', JSON.stringify(cart));
  } catch {}

  const list = dishes.filter((dish) => cart[dish.id]);
  $('#cart-count').textContent = list.reduce(
    (count, dish) => count + cart[dish.id],
    0,
  );
  $('#cart-items').innerHTML = list.length
    ? list
        .map(
          (dish) => `
      <div class="cart-entry">
        <img src="assets/${dish.img}.webp" alt="">
        <div>
          <strong>${dish.name}</strong>
          <div class="muted small">${money(dish.price * cart[dish.id])}</div>
        </div>
        <div class="qty">
          <button data-minus="${dish.id}" aria-label="Убрать ${dish.name}">−</button>
          <span>${cart[dish.id]}</span>
          <button data-plus="${dish.id}" aria-label="Добавить ${dish.name}">+</button>
        </div>
      </div>`,
        )
        .join('')
    : '<p class="cart-empty">Ваша корзина пока пуста. Выберите блюда в меню.</p>';
  $('#cart-total').textContent = money(
    list.reduce((total, dish) => total + dish.price * cart[dish.id], 0),
  );
  $('#checkout').disabled = !list.length;
}

function change(id, delta) {
  if (!dishes.some((d) => d.id === id)) return;
  cart[id] = Math.max(0, Math.min(99, (cart[id] || 0) + delta));
  if (!cart[id]) delete cart[id];
  $('#cart-result').textContent = '';
  updateCart();
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.filter) {
    filter = b.dataset.filter;
    renderMenu();
    $('#filters [aria-pressed="true"]').focus({ preventScroll: true });
  }
  if (b.dataset.add) {
    change(+b.dataset.add, 1);
    toast('Добавлено в корзину');
  }
  if (b.dataset.plus) change(+b.dataset.plus, 1);
  if (b.dataset.minus) change(+b.dataset.minus, -1);
  if (b.hasAttribute('data-book')) {
    $('#booking').showModal();
    $('#booking-result').textContent = '';
  }
  if (b.dataset.close) document.getElementById(b.dataset.close).close();
});
$('#cart-toggle').addEventListener('click', () => {
  $('#cart-result').textContent = '';
  $('#cart').showModal();
});
$('#checkout').addEventListener('click', () => {
  if (!Object.keys(cart).length) return;
  cart = {};
  updateCart();
  $('#cart-result').textContent =
    'Демо-заказ оформлен! Реальная оплата не производилась.';
  toast('Демо-заказ оформлен');
});
const date = $('input[name=date]'),
  time = $('select[name=time]');
const now = new Date();
const localDate = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, '0'),
  String(now.getDate()).padStart(2, '0'),
].join('-');
date.min = localDate;
date.value = localDate;
function updateHours() {
  const day = new Date(date.value + 'T12:00:00').getDay();
  let end = day === 5 || day === 6 ? 24 : 22;
  let opts = [];
  for (let h = 12; h <= end; h++) {
    for (const m of ['00', '30']) {
      const label = String(h % 24).padStart(2, '0') + ':' + m;
      opts.push(
        '<option ' +
          (label === '19:00' ? 'selected' : '') +
          '>' +
          label +
          '</option>',
      );
    }
  }
  time.innerHTML = opts.join('');
}
updateHours();
date.addEventListener('change', updateHours);
$('#booking-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  let booking = Object.fromEntries(fd.entries());
  try {
    localStorage.setItem('yoru-booking', JSON.stringify(booking));
  } catch {}
  $('#booking-result').textContent =
    booking.name +
    ', бронь на ' +
    booking.date.split('-').reverse().join('.') +
    ' в ' +
    booking.time +
    ' создана в демо. Ресторан не уведомляется.';
  toast('Демо-бронь создана');
});
$('#hamburger').addEventListener('click', () => {
  let open = $('#navlinks').classList.toggle('open');
  $('#hamburger').setAttribute('aria-expanded', String(open));
});
$('#navlinks').addEventListener('click', () => {
  $('#navlinks').classList.remove('open');
  $('#hamburger').setAttribute('aria-expanded', 'false');
});
for (const d of document.querySelectorAll('dialog'))
  d.addEventListener('click', (e) => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      )
        d.close();
    }
  });
renderMenu();
updateCart();
