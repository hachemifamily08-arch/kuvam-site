import { t, getLang, setLang } from './i18n.js';
import { CATEGORIES, PRODUCTS, WILAYAS, CONTACT } from './data.js';
import { cart, toast } from './cart.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const footer = document.getElementById('footer');
const cartLink = document.getElementById('cartLink');
const langBtn = document.getElementById('langBtn');

// Textes propres à la mise en page (le reste vient de i18n.js)
const TX = {
  fr: {
    new: 'Nouveautés', shop_now: 'Découvrir la collection', by_cat: 'Acheter par univers',
    why_1: 'Fabriqué à la main à Blida', why_2: 'Livraison dans toute l’Algérie', why_3: 'Paiement à la livraison',
    categories: 'Univers', sort: 'Trier', sort_default: 'Pertinence', sort_asc: 'Prix croissant', sort_desc: 'Prix décroissant',
    results: 'produits', back: 'Retour à la boutique',
    d_details: 'Détails', d_delivery: 'Livraison', d_payment: 'Paiement', d_returns: 'Retours',
    d_details_txt: 'Pièce unique réalisée à la main. Les dimensions et finitions peuvent légèrement varier.',
    d_delivery_txt: 'Livraison dans toutes les wilayas. Délai indicatif de 3 à 7 jours ouvrés.',
    d_payment_txt: 'Paiement à la livraison. Le montant est réglé au livreur à la réception.',
    d_returns_txt: 'Retour accepté sous 7 jours si le produit n’a pas été utilisé.',
  },
  ar: {
    new: 'الجديد', shop_now: 'اكتشف المجموعة', by_cat: 'تسوّق حسب الفئة',
    why_1: 'مصنوع يدويًا في البليدة', why_2: 'توصيل إلى كل ولايات الجزائر', why_3: 'الدفع عند الاستلام',
    categories: 'الفئات', sort: 'ترتيب', sort_default: 'الأكثر صلة', sort_asc: 'السعر: من الأقل', sort_desc: 'السعر: من الأعلى',
    results: 'منتجات', back: 'العودة إلى المتجر',
    d_details: 'التفاصيل', d_delivery: 'التوصيل', d_payment: 'الدفع', d_returns: 'الإرجاع',
    d_details_txt: 'قطعة فريدة مصنوعة يدويًا. قد تختلف الأبعاد والتشطيب قليلًا.',
    d_delivery_txt: 'التوصيل إلى كل الولايات. المدة التقريبية من 3 إلى 7 أيام عمل.',
    d_payment_txt: 'الدفع عند الاستلام. يُدفع المبلغ للمندوب عند الاستلام.',
    d_returns_txt: 'الإرجاع مقبول خلال 7 أيام إذا لم يُستخدم المنتج.',
  },
};
const tx = (k) => (TX[getLang()] ?? TX.fr)[k] ?? k;

const L = (o) => o[getLang()] ?? o.fr;
const money = (n) => `${new Intl.NumberFormat(getLang() === 'ar' ? 'ar-DZ' : 'fr-DZ').format(n)} DA`;
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

let current = '';
let sortBy = 'default';

const NAV = [
  ['', 'nav_home'],
  ['catalogue', 'nav_catalog'],
  ['contact', 'nav_contact'],
];

function productCard(p) {
  return `
    <a class="card" href="#/produit/${p.id}">
      <div class="tile" style="background:${p.color}"><span>${L(p.name).charAt(0)}</span></div>
      <h3>${L(p.name)}</h3>
      <p class="price">${money(p.price)}</p>
    </a>`;
}

const views = {
  '': () => `
    <section class="hero">
      <div>
        <p class="eyebrow">${tx('new')}</p>
        <h1>${t('hero_title')}</h1>
        <p>${t('hero_sub')}</p>
        <a class="btn" href="#/catalogue">${tx('shop_now')}</a>
      </div>
      <div class="hero-art" aria-hidden="true">
        <span class="arch"></span><span class="disc"></span><span class="block"></span>
      </div>
    </section>

    <section class="tiles">
      ${CATEGORIES.map((c, i) => `<a class="tile-cat t${i % 3}" href="#/catalogue/${c.id}">${L(c.name)}</a>`).join('')}
    </section>

    <section>
      <div class="section-head"><h2>${tx('new')}</h2><a href="#/catalogue">${t('see_all')}</a></div>
      <div class="grid-products">${PRODUCTS.slice(0, 4).map(productCard).join('')}</div>
    </section>

    <section class="why">
      <div><h3>${tx('why_1')}</h3></div>
      <div><h3>${tx('why_2')}</h3></div>
      <div><h3>${tx('why_3')}</h3></div>
    </section>`,

  catalogue: (catId) => {
    const cat = CATEGORIES.find((c) => c.id === catId);
    let list = PRODUCTS.filter((p) => !catId || p.cat === catId);
    if (sortBy === 'asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'desc') list = [...list].sort((a, b) => b.price - a.price);

    return `
      <div class="page-head">
        <div>
          <p class="eyebrow">${tx('categories')}</p>
          <h1>${cat ? L(cat.name) : t('nav_catalog')}</h1>
        </div>
        <p class="muted">${list.length} ${tx('results')}</p>
      </div>
      <div class="shop">
        <aside class="filters">
          <h3>${tx('categories')}</h3>
          <ul>
            <li><a class="${!cat ? 'on' : ''}" href="#/catalogue">${t('all')}</a></li>
            ${CATEGORIES.map((c) => `<li><a class="${catId === c.id ? 'on' : ''}" href="#/catalogue/${c.id}">${L(c.name)}</a></li>`).join('')}
          </ul>
        </aside>
        <div>
          <div class="toolbar">
            <label>${tx('sort')}
              <select data-sort>
                <option value="default" ${sortBy === 'default' ? 'selected' : ''}>${tx('sort_default')}</option>
                <option value="asc" ${sortBy === 'asc' ? 'selected' : ''}>${tx('sort_asc')}</option>
                <option value="desc" ${sortBy === 'desc' ? 'selected' : ''}>${tx('sort_desc')}</option>
              </select>
            </label>
          </div>
          <div class="grid-products">
            ${list.length ? list.map(productCard).join('') : `<p class="muted">${t('no_products')}</p>`}
          </div>
        </div>
      </div>`;
  },

  produit: (id) => {
    const p = findProduct(id);
    if (!p) return `<p>${t('not_found')}</p>`;
    return `
      <a class="small muted" href="#/catalogue">← ${tx('back')}</a>
      <div class="product">
        <div class="tile big" style="background:${p.color}"><span>${L(p.name).charAt(0)}</span></div>
        <div class="product-info">
          <h1>${L(p.name)}</h1>
          <p class="price big">${money(p.price)}</p>
          <p class="desc">${L(p.desc)}</p>
          <button type="button" class="btn" data-add="${p.id}">${t('add_cart')}</button>
          <div class="accordion">
            <details open><summary>${tx('d_details')}</summary><p>${tx('d_details_txt')}</p></details>
            <details><summary>${tx('d_delivery')}</summary><p>${tx('d_delivery_txt')}</p></details>
            <details><summary>${tx('d_payment')}</summary><p>${tx('d_payment_txt')}</p></details>
            <details><summary>${tx('d_returns')}</summary><p>${tx('d_returns_txt')}</p></details>
          </div>
        </div>
      </div>`;
  },

  panier: () => {
    if (!cart.count()) {
      return `
        <h1 class="page-title">${t('cart')}</h1>
        <p>${t('empty_cart')}</p>
        <a class="btn" href="#/catalogue">${t('continue_shopping')}</a>`;
    }
    return `
      <h1 class="page-title">${t('cart')}</h1>
      <div class="cart-list">
        ${cart.items().map((i) => `
          <div class="line">
            <div class="line-info"><strong>${i.name}</strong><span class="muted small">${money(i.price)}</span></div>
            <input type="number" min="1" max="99" value="${i.qty}" data-qty="${i.key}" aria-label="${t('qty')}">
            <strong>${money(i.price * i.qty)}</strong>
            <button type="button" class="link" data-remove="${i.key}">${t('remove')}</button>
          </div>`).join('')}
      </div>
      <div class="summary"><span>${t('total')}</span><strong>${money(cart.total())}</strong></div>
      <a class="btn" href="#/commande">${t('checkout')}</a>`;
  },

  commande: () => {
    if (!cart.count()) return `<h1 class="page-title">${t('checkout')}</h1><p>${t('empty_cart')}</p>`;
    return `
      <h1 class="page-title">${t('checkout')}</h1>
      <form id="orderForm" class="form" novalidate>
        <label>${t('name')}<input name="name" required autocomplete="name"></label>
        <label>${t('phone')}<input name="phone" required inputmode="tel" pattern="0[5-7][0-9]{8}" placeholder="05XXXXXXXX"></label>
        <label>${t('wilaya')}
          <select name="wilaya" required>
            <option value="">${t('select_wilaya')}</option>
            ${WILAYAS.map((w) => `<option value="${w}">${w}</option>`).join('')}
          </select>
        </label>
        <label>${t('address')}<textarea name="address" rows="3" required></textarea></label>
        <fieldset>
          <legend>${t('payment')}</legend>
          <label class="radio"><input type="radio" name="payment" value="cod" checked> ${t('cod')}</label>
          <label class="radio disabled"><input type="radio" name="payment" value="online" disabled> ${t('online')}</label>
        </fieldset>
        <div class="summary"><span>${t('total')}</span><strong>${money(cart.total())}</strong></div>
        <button type="submit" class="btn">${t('place_order')}</button>
        <p class="form-msg" id="formMsg" role="alert"></p>
      </form>`;
  },

  contact: () => `
    <h1 class="page-title">${t('contact_title')}</h1>
    <p>${t('contact_text')}</p>
    <p><strong>${CONTACT.city}</strong><br>${CONTACT.phone}<br>${CONTACT.email}</p>`,
};

async function onOrderSubmit(e) {
  e.preventDefault();
  const form = e.target;
  const msg = form.querySelector('#formMsg');
  msg.textContent = '';

  if (!form.reportValidity()) return;
  const fd = new FormData(form);

  const payload = {
    customer: {
      name: fd.get('name'),
      phone: fd.get('phone'),
      wilaya: fd.get('wilaya'),
      address: fd.get('address'),
    },
    items: cart.items().map((i) => ({ id: i.id, name: i.name, price: i.price, qty: i.qty })),
    total: cart.total(),
    payment: fd.get('payment') || 'cod',
  };

  try {
    const res = await fetch('/api/order', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error(data.error || 'order_failed');
    cart.clear();
    app.innerHTML = `
      <section class="thanks">
        <h1>${t('order_ok')}</h1>
        <p>${t('order_ref')} <strong>${data.id}</strong></p>
        <a class="btn" href="#/">${t('nav_home')}</a>
      </section>`;
    window.scrollTo(0, 0);
  } catch {
    msg.textContent = t('order_err');
  }
}

function updateCartCount() {
  cartLink.textContent = `${t('cart')} (${cart.count()})`;
}

function renderShell() {
  document.querySelector('.logo').textContent = t('brand');
  document.title = t('brand');
  nav.innerHTML = NAV.map(([view, key]) =>
    `<a href="#/${view}" class="${current === view ? 'on' : ''}">${t(key)}</a>`).join('');
  footer.textContent = `© ${new Date().getFullYear()} ${t('brand')} · ${CONTACT.city}`;
  langBtn.textContent = getLang() === 'fr' ? 'عربي' : 'Français';
  updateCartCount();
}

function route() {
  const [, view = '', arg] = (location.hash || '#/').split('/');
  current = views[view] ? view : '';

  if (current === 'produit') app.innerHTML = views.produit(arg);
  else if (current === 'catalogue') app.innerHTML = views.catalogue(arg);
  else app.innerHTML = views[current]();

  renderShell();
  window.scrollTo(0, 0);
}

/* ---------- événements ---------- */

document.addEventListener('click', (e) => {
  const add = e.target.closest('[data-add]');
  if (add) {
    const p = findProduct(add.dataset.add);
    if (p) {
      cart.add({ id: p.id, name: L(p.name), price: p.price });
      toast(t('added'));
    }
    return;
  }
  const rm = e.target.closest('[data-remove]');
  if (rm) cart.remove(rm.dataset.remove);
});

document.addEventListener('change', (e) => {
  if (e.target.dataset && e.target.dataset.qty) {
    cart.setQty(e.target.dataset.qty, Number(e.target.value) || 1);
  }
  if (e.target.dataset && e.target.hasAttribute('data-sort')) {
    sortBy = e.target.value;
    route();
  }
});

document.addEventListener('submit', (e) => {
  if (e.target.id === 'orderForm') onOrderSubmit(e);
});

langBtn.addEventListener('click', () => {
  setLang(getLang() === 'fr' ? 'ar' : 'fr');
  route();
});

window.addEventListener('hashchange', route);
window.addEventListener('cart:change', () => {
  updateCartCount();
  if (current === 'panier') route();
});

route();
