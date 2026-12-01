const STORAGE_KEY = 'kuvam_cart';

function load() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

let items = load();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new Event('cart:change'));
}

export const cart = {
  items: () => items,

  add(item) {
    // Les produits du catalogue se regroupent par id ; les meubles configurés restent séparés.
    const existing = item.custom ? null : items.find((i) => i.id === item.id);
    if (existing) {
      existing.qty += 1;
    } else {
      items.push({ ...item, key: crypto.randomUUID(), qty: item.qty || 1 });
    }
    save();
  },

  setQty(key, qty) {
    const line = items.find((i) => i.key === key);
    if (!line) return;
    line.qty = Math.min(99, Math.max(1, Math.round(qty)));
    save();
  },

  remove(key) {
    items = items.filter((i) => i.key !== key);
    save();
  },

  clear() {
    items = [];
    save();
  },

  total: () => items.reduce((sum, i) => sum + i.price * i.qty, 0),
  count: () => items.reduce((sum, i) => sum + i.qty, 0),
};

export function toast(message) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(el._hide);
  el._hide = setTimeout(() => el.classList.remove('show'), 2200);
}
