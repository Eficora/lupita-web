/* ==========================================================
   LUPITA · Ajustes de la tienda
   Este es el único archivo que necesitas cambiar a mano.
   ========================================================== */
window.LUPITA = {
  // Tu número de WhatsApp con prefijo de país, sin espacios ni "+".
  // Ejemplo: 34612345678
  whatsapp: "34627299436",

  // Precio de cada piñata, en euros.
  precio: 35,

  // Opciones de envío. "precio" se suma al de la piñata.
  envios: [
    { id: "bcn", nombre: "Envío a Barcelona ciudad", detalle: "A tu casa, el día que acordemos", precio: 6 },
    { id: "amb", nombre: "Envío a los alrededores de Barcelona", detalle: "L'Hospitalet, Badalona, Cornellà, Sant Cugat…", precio: 10 },
    { id: "gra", nombre: "Punto de encuentro en Granollers", detalle: "Quedamos contigo por WhatsApp", precio: 0 }
  ],

  // Enlaces de pago de Stripe (Payment Links), uno por cada envío.
  // Créalos en Stripe con el precio total: Barcelona 41 €, alrededores 45 €, Granollers 35 €.
  // Mientras estén vacíos, el botón de pagar lleva al cliente a WhatsApp.
  // OJO: ahora son enlaces de PRUEBA (test_). Cuando Stripe active la cuenta, cámbialos por los reales.
  pagos: {
    bcn: "https://buy.stripe.com/test_00wdR80tV1Kg0mX8CufjG00",
    amb: "https://buy.stripe.com/test_7sY00i1xZdsYedNg4WfjG01",
    gra: "https://buy.stripe.com/test_fZu5kC90r4Ws6Ll8CufjG02"
  }
};
