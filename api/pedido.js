import { leerPedido, listaPublica, idValido, json, registrar } from "./_lib/stripe.js";

/* Identificador para Meta: huella del pedido, de la que no se puede sacar el número de sesión. */
async function huella(id) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("mates-sin-lagrimas:compra:" + id));
  return "msl_" + [...new Uint8Array(h)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/* Estado del pedido para gracias-stripe.html. No devuelve ningún dato del cliente. */
export async function GET(request) {
  const id = new URL(request.url).searchParams.get("session_id");
  if (!idValido(id)) return json({ estado: "desconocido" }, 400);
  try {
    const p = await leerPedido(id);
    if (p.estado !== "pagado") return json({ estado: p.estado });
    return json({ estado: "pagado", productos: p.productos, valor: p.valor, moneda: p.moneda, medir: p.medir, idMedicion: await huella(id), archivos: listaPublica(p.archivos) });
  } catch (e) {
    registrar("pedido", e);
    return json({ estado: "error" }, 503);
  }
}
