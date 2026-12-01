import { t, getLang, setLang } from './i18n.js';
import { CATEGORIES, PRODUCTS, WILAYAS, CONTACT } from './data.js';
import { cart, toast } from './cart.js';
import { mountConfigurator, unmountConfigurator } from './configurator.js';

const app = document.getElementById('app');
const nav = document.getElementById('nav');
const footer = document.getElementById('footer');
const cartLink = document.getElementById('cartLink');
const langBtn = document.getElementById('langBtn');

const L = (o) => o[getLang()] ?? o.fr;
const money = (n) => `${new Intl.NumberFormat(getLang() === 'ar' ? 'ar-DZ' : 'fr-DZ').format(n)} DA`;
const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

const NAV = [
  ['', 'nav_home'],
  ['catalogue', 'nav_catalog'],
  ['configurateur', 'nav_config'],
  ['contact', 'nav_contact'],
];

let current = '';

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
      <h1>${t('hero_title')}</h1>
      <p>${t('hero_sub')}</p>
      <div class="actions">
        <a class="btn" href="#/configurateur">${t('hero_cta')}</a>
        <a class="btn ghost" href="#/catalogue">${t('shop_cats')}</a>
      </div>
    </section>
    <section class="cats">
      ${CATEGORIES.map((c) => `<a class="cat" href="#/catalogue/${c.id}">${L(c.name)}</a>`).join('')}
    </section>
    <section>
      <div class="row"><h2>${t('featured')}</h2><a href="#/catalogue">${t('see_all')} →</a></div>
      <div class="grid-products">${PRODUCTS.slice(0, 4).map(productCard).join('')}</div>
    </section>`,

  catalogue: (catId) => {
    const cat = CATEGORIES.find((c) => c.id === catId);
    const list = PRODUCTS.filter((p) => !catId || p.cat === catId);
    return `
      <h1>${cat ? L(cat.name) : t('nav_catalog')}</h1>
      <div class="chips">
        <a class="chip ${!cat ? 'on' : ''}" href="#/catalogue">${t('all')}</a>
        ${CATEGORIES.map((c) => `<a class="chip ${catId === c.id ? 'on' : ''}" href="#/catalogue/${c.id}">${L(c.name)}</a>`).join('')}
      </div>
      <div class="grid-products">
        ${list.length ? list.map(productCard).join('') : `<p class="muted">${t('no_products')}</p>`}
      </div>`;
  },

  produit: (id) => {
    const p = findProduct(id);
    if (!p) return `<p>${t('not_found')}</p>`;
    return `
      <div class="product">
        <div class="tile big" style="background:${p.color}"><span>${L(p.name).charAt(0)}</span></div>
        <div>
          <h1>${L(p.name)}</h1>
          <p class="price big">${money(p.price)}</p>
          <p>${L(p.desc)}</p>
          <button type="button" class="btn" data-add="${p.id}">${t('add_cart')}</button>
          <p class="muted small">${t('delivery_note')}</p>
        </div>
      </div>`;
  },

  configurateur: () => '<section class="cfg"></section>',

  panier: () => {
    if (!cart.count()) {
      return `
        <h1>${t('cart')}</h1>
        <p>${t('empty_cart')}</p>
        <a class="btn" href="#/catalogue">${t('continue_shopping')}</a>`;
    }
    return `
      <h1>${t('cart')}</h1>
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
    if (!cart.count()) return `<h1>${t('checkout')}</h1><p>${t('empty_cart')}</p>`;
    return `
      <h1>${t('checkout')}</h1>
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
    <h1>${t('contact_title')}</h1>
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
    items: cart.items().map((i) => ({
      id: i.id, name: i.name, price: i.price, qty: i.qty, config: i.config ?? null,
    })),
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

function renderShell() {
  document.querySelector('.logo').textContent = t('brand');
  document.title = t('brand');
  nav.innerHTML = NAV.map(([view, key]) =>
    `<a href="#/${view}" class="${current === view ? 'on' : ''}">${t(key)}</a>`).join('');
  footer.textContent = `© ${new Date().getFullYear()} ${t('brand')} · ${CONTACT.city}`;
  langBtn.textContent = getLang() === 'fr' ? 'عربي' : 'Français';
  updateCartCount();
}

function updateCartCount() {
  cartLink.textContent = `${t('cart')} (${cart.count()})`;
}

function route() {
  const [, view = '', arg] = (location.hash || '#/').split('/');
  unmountConfigurator();
  current = views[view] ? view : '';

  if (current === 'configurateur') {
    app.innerHTML = views.configurateur();
    mountConfigurator(app.querySelector('.cfg'));
  } else if (current === 'produit') {
    app.innerHTML = views.produit(arg);
  } else if (current === 'catalogue') {
    app.innerHTML = views.catalogue(arg);
  } else {
    app.innerHTML = views[current]();
  }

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
