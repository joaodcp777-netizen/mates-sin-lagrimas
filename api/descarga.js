import { get } from "@vercel/blob";
import { ARCHIVOS } from "./_lib/config.js";
import { leerPedido, idValido, registrar } from "./_lib/stripe.js";

function aviso(texto, estado) {
  return new Response(
    '<!DOCTYPE html><html lang="es-ES"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Descarga · Mates Sin Lágrimas</title><body style="font:600 1.1rem/1.5 system-ui,sans-serif;color:#2B2A4C;background:#FFF7E6;max-width:32rem;margin:3rem auto;padding:0 20px"><p>' + texto + "</p>",
    { status: estado, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" } }
  );
}

/* Se entrega en flujo (stream): así no aplica el límite de 4,5 MB por respuesta. */
export async function GET(request) {
  const q = new URL(request.url).searchParams;
  const id = q.get("session_id"), cual = q.get("archivo") || "";
  if (!idValido(id) || !Object.hasOwn(ARCHIVOS, cual)) return aviso("Este enlace de descarga no es válido.", 400);
  try {
    const p = await leerPedido(id);
    if (p.estado === "reembolsado") return aviso("Este pedido se ha reembolsado y ya no permite descargas.", 403);
    if (!p.archivos.includes(cual)) return aviso("Este archivo no está incluido en tu pedido o el pago aún no se ha confirmado.", 403);

    const r = await get("entregas/" + ARCHIVOS[cual].archivo, { access: "private" });
    if (!r || r.statusCode !== 200) throw new Error("falta en el Blob: " + ARCHIVOS[cual].archivo);
    return new Response(r.stream, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="' + ARCHIVOS[cual].archivo + '"',
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
        "X-Robots-Tag": "noindex",
      },
    });
  } catch (e) {
    registrar("descarga", e);
    return aviso("No hemos podido preparar la descarga. Inténtalo de nuevo en unos minutos.", 503);
  }
}
