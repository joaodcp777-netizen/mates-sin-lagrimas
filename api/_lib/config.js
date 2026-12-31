/* =====================================================================
   CONFIGURACIÓN DE LA TIENDA: lo único que hay que tocar.
   Este repositorio es PÚBLICO: aquí van solo IDs de precio (no son
   secretos). Las claves van en variables de entorno de Vercel.
   ===================================================================== */

/* Precio en céntimos, IVA incluido. Si Stripe dice otra cosa, no se cobra. */
export const PRECIOS = {
  /*              ID real (live)                             ID de prueba (sandbox)   céntimos */
  curso1:    { live: "price_1Ur5daL4dkQYeEUDdbenB7u5", prueba: "price_1UsoyrL4dkQYeEUDqFKXzscs", centimos: 700 },
  curso2:    { live: "price_1Ur5dbL4dkQYeEUDQjJYyDWL", prueba: "price_1UsozIL4dkQYeEUDAsVlVVTM", centimos: 700 },
  curso3:    { live: "price_1Ur5ddL4dkQYeEUDCABuhXd4", prueba: "price_1UsoziL4dkQYeEUD0OmgsyFS", centimos: 700 },
  pack:      { live: "price_1Ur5deL4dkQYeEUD48u6r6Ja", prueba: "price_1Usp0BL4dkQYeEUDYruDe8Fr", centimos: 1700 },

  /* EXTRAS: pegar aquí el ID "price_..." cuando exista. Vacío = no se ofrece.
     Un ID que ya haya vendido no se borra ni se cambia: sin él, quien lo compró pierde la descarga. */
  tarjetas:  { live: "price_1UsoAhL4dkQYeEUD7ikWfJ6X", prueba: "price_1Usp0dL4dkQYeEUDKmXpApNd", centimos: 490 },   /* Tarjetas de Cálculo */
  problemas: { live: "price_1UsoBYL4dkQYeEUDEBlkx1uR", prueba: "price_1Usp14L4dkQYeEUDt5wCC3iH", centimos: 490 },   /* Problemas Paso a Paso */
  pack10:    { live: "price_1UsoCML4dkQYeEUDkxXJpHeU", prueba: "price_1Usp1VL4dkQYeEUDaPw70NAG", centimos: 1000 },  /* Los otros dos cursos (entrega el pack) */
};

/* Lo que se puede comprar desde la página y los extras de cada compra. */
export const EXTRAS = {
  curso1: ["pack10", "tarjetas"],
  curso2: ["pack10", "tarjetas"],
  curso3: ["pack10", "tarjetas"],
  pack:   ["problemas", "tarjetas"],
};

/* Archivos: nombre exacto dentro del Blob privado, en la carpeta "entregas/". */
export const ARCHIVOS = {
  "cuaderno-1":     { archivo: "cuaderno-1-primaria.pdf",     nombre: "Cuaderno de 1º de Primaria" },
  "solucionario-1": { archivo: "solucionario-1-primaria.pdf", nombre: "Solucionario de 1º" },
  "cuaderno-2":     { archivo: "cuaderno-2-primaria.pdf",     nombre: "Cuaderno de 2º de Primaria" },
  "solucionario-2": { archivo: "solucionario-2-primaria.pdf", nombre: "Solucionario de 2º" },
  "cuaderno-3":     { archivo: "cuaderno-3-primaria.pdf",     nombre: "Cuaderno de 3º de Primaria" },
  "solucionario-3": { archivo: "solucionario-3-primaria.pdf", nombre: "Solucionario de 3º" },
  "guia":           { archivo: "guia-familias.pdf",           nombre: "Guía para familias" },
  "hoja":           { archivo: "hoja-seguimiento.pdf",        nombre: "Hoja de seguimiento" },
  "bonus-1":        { archivo: "bonus-1-fichas-de-refuerzo.pdf",          nombre: "40 fichas de refuerzo extra" },
  "bonus-1-sol":    { archivo: "bonus-1-solucionario.pdf",                nombre: "Solucionario de las fichas de refuerzo" },
  "bonus-2":        { archivo: "bonus-2-posters-de-trucos.pdf",           nombre: "10 pósters de trucos" },
  "bonus-3":        { archivo: "bonus-3-que-decir-cuando-se-bloquea.pdf", nombre: "Qué decir cuando se bloquea" },
  "bonus-4":        { archivo: "bonus-4-calendario-90-dias.pdf",          nombre: "Calendario de práctica de 90 días" },
  "bonus-5":        { archivo: "bonus-5-certificados-de-logro.pdf",       nombre: "Certificados de logro" },
  "bonus-6":        { archivo: "bonus-6-juegos-de-mates.pdf",             nombre: "Juegos de mates imprimibles" },
  "tarjetas":       { archivo: "tarjetas-de-calculo.pdf",                 nombre: "Tarjetas de Cálculo" },
  "problemas":      { archivo: "problemas-paso-a-paso.pdf",               nombre: "Problemas Paso a Paso" },
};

const PACK = [
  "cuaderno-1", "solucionario-1", "cuaderno-2", "solucionario-2", "cuaderno-3", "solucionario-3",
  "guia", "hoja",
  "bonus-1", "bonus-1-sol", "bonus-2", "bonus-3", "bonus-4", "bonus-5", "bonus-6",
];

/* Qué entrega cada compra (igual que hoy en Hotmart). */
export const ENTREGA = {
  curso1: ["cuaderno-1", "solucionario-1", "guia", "hoja"],
  curso2: ["cuaderno-2", "solucionario-2", "guia", "hoja"],
  curso3: ["cuaderno-3", "solucionario-3", "guia", "hoja"],
  pack: PACK,
  pack10: PACK,
  tarjetas: ["tarjetas"],
  problemas: ["problemas"],
};
