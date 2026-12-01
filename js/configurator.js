import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { t, getLang } from './i18n.js';
import { cart, toast } from './cart.js';

// Dimensions et prix (à ajuster à vos coûts réels)
const MM = 350;                 // taille d'un caisson : 350 mm
const U = MM / 1000;            // taille d'un caisson en mètres (3D)
const BASE = 6000;              // prix d'un caisson vide, en DA
const PLINTH = 1200;            // prix du socle, par colonne, en DA
const MAX = 4;                  // nombre maximum de caissons par dimension

const TYPE = {
  shelf:  { add: 0,    label: { fr: 'Étagère', ar: 'رف' } },
  drawer: { add: 2500, label: { fr: 'Tiroirs', ar: 'أدراج' } },
  door:   { add: 2000, label: { fr: 'Portes', ar: 'أبواب' } },
  empty:  { add: 0,    label: { fr: 'Vide', ar: 'فارغ' } },
};
const CYCLE = ['shelf', 'drawer', 'door', 'empty'];

const FINISH = {
  chene:      { mult: 1,    color: 0xc8a27a, label: { fr: 'Chêne clair', ar: 'بلوط فاتح' } },
  noyer:      { mult: 1.15, color: 0x6b4a32, label: { fr: 'Noyer', ar: 'جوز' } },
  blanc:      { mult: 1.3,  color: 0xf2f0eb, label: { fr: 'Blanc laqué', ar: 'أبيض لامع' } },
  anthracite: { mult: 1.3,  color: 0x3a3d42, label: { fr: 'Anthracite', ar: 'أنثراسيت' } },
};

// État conservé entre les affichages de la page
let state = { cols: 3, rows: 2, finish: 'chene', plinth: false, cells: {} };

let host = null;
let renderer = null, scene = null, camera = null, controls = null, group = null;
let raf = 0, ro = null;

const cellKey = (c, r) => `${c},${r}`;
const cellType = (c, r) => state.cells[cellKey(c, r)] || 'shelf';
const money = (n) => `${new Intl.NumberFormat(getLang() === 'ar' ? 'ar-DZ' : 'fr-DZ').format(n)} DA`;

function moduleCount() {
  let n = 0;
  for (let r = 0; r < state.rows; r++)
    for (let c = 0; c < state.cols; c++) if (cellType(c, r) !== 'empty') n++;
  return n;
}

// Prix en temps réel : chaque caisson non vide + type, multiplié par la finition, + socle
function price() {
  const mult = FINISH[state.finish].mult;
  let total = 0;
  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      const type = cellType(c, r);
      if (type === 'empty') continue;
      total += (BASE + TYPE[type].add) * mult;
    }
  }
  if (!moduleCount()) return 0;
  if (state.plinth) total += PLINTH * state.cols;
  return Math.round(total / 100) * 100;
}

function gridHTML() {
  const lang = getLang();
  const out = [];
  // Ligne du haut = rangée la plus haute
  for (let r = state.rows - 1; r >= 0; r--) {
    for (let c = 0; c < state.cols; c++) {
      const type = cellType(c, r);
      out.push(`<button type="button" class="cell ${type}" data-cell="${c},${r}">${TYPE[type].label[lang]}</button>`);
    }
  }
  return out.join('');
}

function controlsHTML() {
  const lang = getLang();
  return `
    <h1>${t('configurator_title')}</h1>
    <p class="muted">${t('cfg_intro')}</p>

    <label class="field">${t('cfg_cols')} <span data-label="cols"></span>
      <input type="range" min="1" max="${MAX}" step="1" value="${state.cols}" data-dim="cols">
    </label>
    <label class="field">${t('cfg_rows')} <span data-label="rows"></span>
      <input type="range" min="1" max="${MAX}" step="1" value="${state.rows}" data-dim="rows">
    </label>

    <div class="field-label">${t('cfg_finish')}</div>
    <div class="chips">
      ${Object.keys(FINISH).map((k) => `
        <button type="button" class="chip ${state.finish === k ? 'on' : ''}" data-finish="${k}">${FINISH[k].label[lang]}</button>`).join('')}
    </div>

    <label class="check">
      <input type="checkbox" data-plinth ${state.plinth ? 'checked' : ''}>
      ${t('cfg_plinth')} (+${money(PLINTH)} / ${t('col')})
    </label>

    <div class="field-label">${t('cfg_click_hint')}</div>
    <div class="grid" data-grid style="grid-template-columns:repeat(${state.cols},1fr)">${gridHTML()}</div>
  `;
}

function updateDynamic() {
  if (!host) return;
  host.querySelector('[data-label="cols"]').textContent = `${state.cols} (${state.cols * MM} mm)`;
  host.querySelector('[data-label="rows"]').textContent = `${state.rows} (${state.rows * MM} mm)`;

  const grid = host.querySelector('[data-grid]');
  grid.style.gridTemplateColumns = `repeat(${state.cols},1fr)`;
  grid.innerHTML = gridHTML();

  const p = price();
  host.querySelector('[data-quote]').textContent = p ? money(p) : '—';
  const btn = host.querySelector('[data-add-cfg]');
  btn.disabled = !p;
  btn.textContent = t('add_cart');
  host.querySelector('[data-dims]').textContent =
    `${state.cols * MM} × ${state.rows * MM} × ${MM} mm · ${moduleCount()} ${t('modules')}`;

  buildModules();
}

function refresh(full) {
  if (!host) return;
  if (full) host.querySelector('.cfg-controls').innerHTML = controlsHTML();
  updateDynamic();
}

function onClick(e) {
  const cell = e.target.closest('[data-cell]');
  if (cell) {
    const [c, r] = cell.dataset.cell.split(',').map(Number);
    const i = CYCLE.indexOf(cellType(c, r));
    state.cells[cellKey(c, r)] = CYCLE[(i + 1) % CYCLE.length];
    updateDynamic();
    return;
  }
  const chip = e.target.closest('[data-finish]');
  if (chip) {
    state.finish = chip.dataset.finish;
    refresh(true);
    return;
  }
  const add = e.target.closest('[data-add-cfg]');
  if (add && !add.disabled) addToCart();
}

function onInput(e) {
  const el = e.target;
  if (el.dataset.dim) {
    state[el.dataset.dim] = Number(el.value);
    updateDynamic();
  } else if (el.hasAttribute('data-plinth')) {
    state.plinth = el.checked;
    updateDynamic();
  }
}

function addToCart() {
  const p = price();
  if (!p) return;
  const W = state.cols * MM, H = state.rows * MM;
  const name = getLang() === 'ar' ? `أثاث معياري ${W}×${H} مم` : `Meuble modulable ${W}×${H} mm`;
  cart.add({
    id: 'cfg',
    name,
    price: p,
    custom: true,
    config: { cols: state.cols, rows: state.rows, finish: state.finish, plinth: state.plinth, cells: { ...state.cells } },
  });
  toast(t('added'));
}

/* ---------- 3D ---------- */

function resize(el) {
  if (!renderer) return;
  const w = el.clientWidth || 400;
  const h = el.clientHeight || 380;
  renderer.setSize(w, h);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function buildModules() {
  if (!group) return;
  group.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
  });
  group.clear();

  const finishColor = FINISH[state.finish].color;
  const bodyMat = new THREE.MeshStandardMaterial({ color: finishColor, roughness: 0.7 });
  const frontMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(finishColor).offsetHSL(0, 0, 0.06),
    roughness: 0.45,
  });
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x9a9790, metalness: 0.6, roughness: 0.3 });

  const lift = state.plinth ? 0.08 : 0;
  const offX = ((state.cols - 1) / 2) * U;

  if (state.plinth) {
    const pl = new THREE.Mesh(
      new THREE.BoxGeometry(state.cols * U * 0.98, 0.08, U * 0.85),
      new THREE.MeshStandardMaterial({ color: 0x2b2b2b })
    );
    pl.position.set(0, 0.04, 0);
    group.add(pl);
  }

  for (let r = 0; r < state.rows; r++) {
    for (let c = 0; c < state.cols; c++) {
      const type = cellType(c, r);
      if (type === 'empty') continue;

      const x = c * U - offX;
      const y = lift + r * U + U / 2;
      const fz = U * 0.49 + 0.01; // face avant
      const s = U * 0.9;          // zone de façade
      const gap = 0.012;

      const body = new THREE.Mesh(new THREE.BoxGeometry(U * 0.98, U * 0.98, U * 0.98), bodyMat);
      body.position.set(x, y, 0);
      group.add(body);

      const panel = (px, py, w, h) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), frontMat);
        m.position.set(px, py, fz);
        group.add(m);
      };
      const handle = (px, py, w, h) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.02), handleMat);
        m.position.set(px, py, fz + 0.02);
        group.add(m);
      };

      if (type === 'drawer') {
        const ph = (s - gap * 2) / 3;
        for (let k = 0; k < 3; k++) {
          const py = y - s / 2 + ph / 2 + k * (ph + gap);
          panel(x, py, s, ph);
          handle(x, py + ph / 2 - 0.035, 0.08, 0.012);
        }
      } else if (type === 'door') {
        const pw = (s - gap) / 2;
        for (const side of [-1, 1]) {
          const px = x + side * (pw / 2 + gap / 2);
          panel(px, y, pw, s);
          handle(x + side * (gap / 2 + 0.03), y, 0.012, 0.09);
        }
      }
      // 'shelf' : caisson fermé sans façade, aspect étagère
    }
  }

  if (controls) controls.target.set(0, lift + (state.rows * U) / 2, 0);
}

function initScene(el) {
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch {
    renderer = null;
    el.innerHTML = `<p class="muted">${t('no_webgl')}</p>`;
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  el.appendChild(renderer.domElement);

  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(2.6, 1.9, 3.2);

  controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;

  scene.add(new THREE.HemisphereLight(0xffffff, 0x9c9585, 2));
  const sun = new THREE.DirectionalLight(0xffffff, 1.4);
  sun.position.set(3, 5, 4);
  scene.add(sun);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 12),
    new THREE.MeshStandardMaterial({ color: 0xe9e3d8 })
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);

  group = new THREE.Group();
  scene.add(group);

  ro = new ResizeObserver(() => resize(el));
  ro.observe(el);
  resize(el);
  buildModules();
  animate();
}

function animate() {
  raf = requestAnimationFrame(animate);
  controls.update();
  renderer.render(scene, camera);
}

/* ---------- cycle de vie ---------- */

export function unmountConfigurator() {
  cancelAnimationFrame(raf);
  raf = 0;
  if (ro) { ro.disconnect(); ro = null; }
  if (controls) { controls.dispose(); controls = null; }
  if (group) {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
    group = null;
  }
  if (renderer) { renderer.dispose(); renderer = null; }
  scene = null;
  camera = null;
  host = null;
}

export function mountConfigurator(el) {
  unmountConfigurator();
  host = el;
  host.innerHTML = `
    <div class="cfg-controls"></div>
    <aside class="cfg-preview">
      <div class="three" data-three></div>
      <div class="quote"><span>${t('price_live')}</span><strong data-quote></strong></div>
      <p class="muted small" data-dims></p>
      <button type="button" class="btn block" data-add-cfg></button>
    </aside>`;
  host.addEventListener('click', onClick);
  host.addEventListener('input', onInput);
  host.addEventListener('change', onInput);

  host.querySelector('.cfg-controls').innerHTML = controlsHTML();
  initScene(host.querySelector('[data-three]'));
  updateDynamic();
}
