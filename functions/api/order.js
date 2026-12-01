// Cloudflare Pages Function : reçoit une commande et la stocke.
// Route : POST /api/order
// Binding optionnel : un KV namespace nommé ORDERS (voir README).

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8' },
  });

const str = (v, max) => String(v ?? '').trim().slice(0, max);

export async function onRequestPost({ request, env }) {
  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'bad_json' }, 400);
  }

  const c = body.customer || {};
  const customer = {
    name: str(c.name, 120),
    phone: str(c.phone, 20),
    wilaya: str(c.wilaya, 60),
    address: str(c.address, 300),
  };
  if (!customer.name || !/^0[5-7][0-9]{8}$/.test(customer.phone) || !customer.wilaya || !customer.address) {
    return json({ ok: false, error: 'missing_fields' }, 400);
  }

  const items = Array.isArray(body.items) ? body.items.slice(0, 50) : [];
  if (!items.length) return json({ ok: false, error: 'empty_cart' }, 400);

  const id = `KV-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;

  const order = {
    id,
    createdAt: new Date().toISOString(),
    customer,
    payment: body.payment === 'online' ? 'online' : 'cod',
    // TODO : recalculer le total côté serveur à partir du catalogue avant mise en production
    total: Math.max(0, Number(body.total) || 0),
    items: items.map((i) => ({
      id: str(i.id, 64),
      name: str(i.name, 200),
      price: Math.max(0, Number(i.price) || 0),
      qty: Math.min(99, Math.max(1, Math.round(Number(i.qty) || 1))),
      config: i.config && typeof i.config === 'object' ? i.config : null,
    })),
  };

  if (env.ORDERS) {
    await env.ORDERS.put(id, JSON.stringify(order));
  } else {
    console.log('ORDER', JSON.stringify(order));
  }

  return json({ ok: true, id });
}
