import { PRECIOS, ARCHIVOS, ENTREGA } from "./config.js";

const API = "https://api.stripe.com/v1";
const VERSION = "2026-12-16.endive";
const HORAS_COMPRA_RECIENTE = 25; /* una sesión de Stripe dura como mucho 24 h */

export function claveSecreta() {
  const k = process.env.STRIPE_SECRET_KEY || "";
  if (!/^(sk|rk)_(test|live)_/.test(k)) throw new Error("falta STRIPE_SECRET_KEY");
  return k;
}
export const modo = () => (/^(sk|rk)_live_/.test(claveSecreta()) ? "live" : "prueba");

/* Llamada a la API de Stripe. Nunca se registra la respuesta: puede llevar datos del cliente. */
export async function stripe(metodo, ruta, parametros) {
  const cuerpo = new URLSearchParams(parametros || {});
  const get = metodo === "GET";
  const r = await fetch(API + ruta + (get && cuerpo.size ? "?" + cuerpo : ""), {
    method: metodo,
    headers: {
      Authorization: "Bearer " + claveSecreta(),
      "Stripe-Version": VERSION,
      ...(get ? {} : { "Content-Type": "application/x-www-form-urlencoded" }),
    },
    body: get ? undefined : cuerpo.toString(),
    signal: AbortSignal.timeout(10000),
  });
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) {
    const e = new Error("stripe " + r.status);
    e.estado = r.status;
    e.codigo = (datos.error && datos.error.code) || "";
    e.parametro = (datos.error && datos.error.param) || "";
    throw e;
  }
  return datos;
}

export function registrar(donde, e) {
  console.error(donde, e.message, e.codigo || "", e.parametro || "");
}

export function json(datos, estado = 200) {
  return Response.json(datos, {
    status: estado,
    headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex" },
  });
}

export const idValido = (id) => typeof id === "string" && /^cs_(test|live)_[A-Za-z0-9]{10,240}$/.test(id);

/* Lee el pedido en Stripe y decide a qué da derecho.
   estado: pagado | pendiente | abierto | caducado | reembolsado | desconocido */
export async function leerPedido(id) {
  let s;
  try {
    const p = new URLSearchParams();
    p.append("expand[]", "line_items");
    p.append("expand[]", "payment_intent.latest_charge");
    s = await stripe("GET", "/checkout/sessions/" + id, p);
  } catch (e) {
    if (e.estado === 404) return { estado: "desconocido", archivos: [], productos: [] };
    throw e;
  }

  const m = modo();
  const codigoDe = {};
  for (const c of Object.keys(PRECIOS)) if (PRECIOS[c][m]) codigoDe[PRECIOS[c][m]] = c;
  const productos = [];
  for (const l of (s.line_items && s.line_items.data) || []) {
    const c = l.quantity > 0 && l.price && codigoDe[l.price.id];
    if (c && !productos.includes(c)) productos.push(c);
  }

  let estado;
  if (!productos.length) estado = "desconocido"; /* venta de otra cosa en la misma cuenta */
  else if (s.status === "open") estado = "abierto";
  else if (s.status === "expired") estado = "caducado";
  else if (s.payment_status !== "paid") estado = "pendiente";
  else {
    const cargo = s.payment_intent && s.payment_intent.latest_charge;
    if (!cargo || typeof cargo !== "object") throw new Error("pedido pagado sin cargo legible");
    estado = cargo.refunded ? "reembolsado" : "pagado";
  }

  const archivos = [];
  if (estado === "pagado") {
    for (const c of productos) for (const a of ENTREGA[c]) if (!archivos.includes(a)) archivos.push(a);
  }
  return {
    estado,
    productos,
    archivos,
    valor: s.amount_total / 100,
    moneda: String(s.currency || "").toUpperCase(),
    /* el píxel solo mide compras reales y recientes */
    medir: estado === "pagado" && s.livemode === true && Date.now() / 1000 - s.created < HORAS_COMPRA_RECIENTE * 3600,
  };
}

export const listaPublica = (ids) => ids.map((id) => ({ id, nombre: ARCHIVOS[id].nombre }));
