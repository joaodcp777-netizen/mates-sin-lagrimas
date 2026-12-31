import { PRECIOS, EXTRAS } from "./_lib/config.js";
import { stripe, modo, json, registrar } from "./_lib/stripe.js";

const ORIGENES = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"];

/* Solo letras, números y signos sencillos; máximo 100 caracteres. Sin "@": nunca un email. */
function limpiar(v) {
  if (typeof v !== "string") return "";
  return v.slice(0, 300).replace(/[^\p{L}\p{N} _.|/:()[\]-]/gu, "-").trim().slice(0, 100);
}

/* Nunca cobrar un importe distinto del que anuncia la página: importe, euros y nunca IVA sumado aparte ("unspecified" = Auto de la cuenta, que en EUR lo incluye).
   Se consulta una vez por instancia y se recuerda. */
const verificados = new Map();
async function precioCorrecto(codigo, m) {
  const id = PRECIOS[codigo][m];
  if (!id) return false;
  if (!verificados.has(id)) {
    const p = await stripe("GET", "/prices/" + id);
    const bien = p.active && p.unit_amount === PRECIOS[codigo].centimos && p.currency === "eur" && p.tax_behavior !== "exclusive";
    if (!bien) {
      console.error("crear-sesion: revisar en Stripe el precio de " + codigo + " (activo, importe, EUR, IVA incluido)");
      return false;
    }
    verificados.set(id, true);
  }
  return true;
}

export async function POST(request) {
  try {
    const aqui = new URL(request.url);
    const origen = request.headers.get("origin");
    if (origen) {
      let host = "";
      try { host = new URL(origen).host; } catch {}
      if (host !== aqui.host) return json({ error: "origen" }, 403);
    }
    if (!(request.headers.get("content-type") || "").startsWith("application/json")) return json({ error: "formato" }, 415);
    const texto = await request.text();
    if (texto.length > 4000) return json({ error: "formato" }, 413);
    let datos;
    try { datos = JSON.parse(texto); } catch { return json({ error: "formato" }, 400); }

    const producto = datos && datos.producto;
    if (typeof producto !== "string" || !Object.hasOwn(EXTRAS, producto)) return json({ error: "producto" }, 400);

    const m = modo();
    const publica = process.env.STRIPE_PUBLISHABLE_KEY || "";
    if (!publica.startsWith(m === "live" ? "pk_live_" : "pk_test_")) throw new Error("STRIPE_PUBLISHABLE_KEY no corresponde a la clave secreta");
    /* Extras elegidos en la página: solo códigos, y solo los de la lista de este producto. */
    const pedidos = datos.extras === undefined ? [] : datos.extras;
    if (!Array.isArray(pedidos) || pedidos.length > 10 || !pedidos.every((c) => EXTRAS[producto].includes(c))) return json({ error: "extras" }, 400);
    const lineas = [producto, ...EXTRAS[producto].filter((c) => pedidos.includes(c))];

    const buenos = await Promise.all(lineas.map((c) => precioCorrecto(c, m)));
    if (!buenos.every(Boolean)) throw new Error("precio no disponible: " + lineas.filter((c, i) => !buenos[i]).join());

    const o = datos.origen && typeof datos.origen === "object" ? datos.origen : {};
    const sck = (typeof o.sck === "string" && /^[a-z0-9-]{1,60}$/.test(o.sck) && o.sck) || "directo";

    const base = {
      mode: "payment",
      ui_mode: "embedded_page",
      "managed_payments[enabled]": "true",
      locale: "es",
      return_url: (aqui.hostname === "localhost" ? aqui.origin : "https://" + aqui.host) + "/gracias-stripe.html?session_id={CHECKOUT_SESSION_ID}",
      client_reference_id: sck,
      "metadata[tienda]": "mates-sin-lagrimas",
      "metadata[producto]": producto,
      "metadata[sck]": sck,
    };
    if (lineas.length > 1) base["metadata[extras]"] = lineas.slice(1).join(",");
    lineas.forEach((c, i) => {
      base["line_items[" + i + "][price]"] = PRECIOS[c][m];
      base["line_items[" + i + "][quantity]"] = "1";
    });
    for (const k of ORIGENES) {
      const v = limpiar(o[k]);
      if (v) base["metadata[" + k + "]"] = v;
    }

    /* Aspecto: si Stripe lo rechaza, se cobra igual sin él. Los extras nunca se quitan solos. */
    const opcional = {
      "branding_settings[font_family]": "nunito",
      "branding_settings[border_style]": "rounded",
      "branding_settings[background_color]": "#FFFFFF",
      "branding_settings[button_color]": "#FFC93C",
    };

    let sesion;
    try {
      sesion = await stripe("POST", "/checkout/sessions", { ...base, ...opcional });
    } catch (e) {
      if (e.estado !== 400) throw e;
      registrar("crear-sesion: reintento sin aspecto", e);
      sesion = await stripe("POST", "/checkout/sessions", base);
    }

    if (!sesion.client_secret) throw new Error("sesión sin client_secret");

    return json({ clientSecret: sesion.client_secret, clavePublica: publica });
  } catch (e) {
    registrar("crear-sesion", e);
    return json({ error: "no_disponible" }, 503);
  }
}
