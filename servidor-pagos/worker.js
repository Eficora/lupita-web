/* ==========================================================
   LUPITA · Servidor de pagos (Cloudflare Worker)
   Crea un pago de Stripe con el precio correcto de cada piñata.
   - Los precios se leen de https://lupita.site/catalogo.json
     (el cliente NO puede cambiarlos).
   - La clave secreta de Stripe se guarda en Cloudflare como
     secreto con el nombre STRIPE_SECRET_KEY. Nunca va aquí.
   ========================================================== */
const WEB = "https://lupita.site";
const ORIGENES = ["https://lupita.site", "https://www.lupita.site", "https://eficora.github.io"];

function cabeceras(origen) {
  return {
    "Access-Control-Allow-Origin": ORIGENES.includes(origen) ? origen : WEB,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Content-Type": "application/json"
  };
}
const respuesta = (datos, estado, origen) => new Response(JSON.stringify(datos), { status: estado, headers: cabeceras(origen) });

export default {
  async fetch(req, env) {
    const origen = req.headers.get("Origin") || "";
    if (req.method === "OPTIONS") return new Response(null, { headers: cabeceras(origen) });
    if (req.method === "GET") return respuesta({ ok: true, servicio: "Pagos Lupita" }, 200, origen);
    if (req.method !== "POST") return respuesta({ error: "Método no permitido" }, 405, origen);
    if (!env.STRIPE_SECRET_KEY) return respuesta({ error: "Falta la clave de Stripe" }, 500, origen);

    let pedido;
    try { pedido = await req.json(); } catch { return respuesta({ error: "Pedido no válido" }, 400, origen); }

    const cat = await (await fetch(WEB + "/catalogo.json", { cf: { cacheTtl: 60 } })).json();
    const pinata = cat.pinatas.find((p) => p.id === pedido.pinata);
    const envio = cat.envios.find((e) => e.id === pedido.envio);
    if (!pinata || !envio) return respuesta({ error: "Piñata o envío no válido" }, 400, origen);

    // Tamaño (p, m o g). Si el catálogo aún no tiene tamaños, se usa el precio único.
    const tamanos = cat.tamanos || [];
    let tam = null, precio = pinata.precio;
    if (pinata.precios) {
      tam = tamanos.find((t) => t.id === (pedido.tamano || cat.tamano_inicial));
      precio = tam ? pinata.precios[tam.id] : undefined;
      if (!tam || typeof precio !== "number") return respuesta({ error: "Tamaño no válido" }, 400, origen);
    }
    const medidas = tam ? tam.medidas : "45 × 65 × 35 cm";
    const nombre = `Piñata ${pinata.nombre}` + (tam ? ` (${tam.nombre.toLowerCase()})` : "");

    const cent = (euros) => String(Math.round(euros * 100));
    const pagina = pinata.seccion === "adultos" ? "adultos.html" : "index.html";
    const f = new URLSearchParams({
      mode: "payment",
      locale: "es",
      client_reference_id: pinata.id,
      success_url: `${WEB}/gracias.html?pedido={CHECKOUT_SESSION_ID}`,
      cancel_url: `${WEB}/${pagina}`,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "eur",
      "line_items[0][price_data][unit_amount]": cent(precio),
      "line_items[0][price_data][product_data][name]": nombre,
      "line_items[0][price_data][product_data][description]": `Piñata 3D hecha a mano. ${medidas}. Sin relleno.`,
      "line_items[0][price_data][product_data][images][0]": `${WEB}/img/pinatas/jpg/${pinata.id}.jpg`,
      "phone_number_collection[enabled]": "true",
      "metadata[pinata]": pinata.nombre,
      "metadata[tamano]": tam ? tam.nombre : "única",
      "metadata[envio]": envio.nombre,
      "payment_intent_data[description]": `${nombre} · ${envio.nombre}`,
      "custom_text[submit][message]": "Te escribimos por WhatsApp en menos de 24 horas para acordar la entrega."
    });
    if (envio.precio > 0) {
      f.set("line_items[1][quantity]", "1");
      f.set("line_items[1][price_data][currency]", "eur");
      f.set("line_items[1][price_data][unit_amount]", cent(envio.precio));
      f.set("line_items[1][price_data][product_data][name]", envio.nombre);
    }
    if (envio.pide_direccion) f.set("shipping_address_collection[allowed_countries][0]", "ES");

    const r = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded" },
      body: f
    });
    const s = await r.json();
    if (!r.ok) return respuesta({ error: (s.error && s.error.message) || "Error de Stripe" }, 502, origen);
    return respuesta({ url: s.url }, 200, origen);
  }
};
