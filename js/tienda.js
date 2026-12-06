/* Lupita · lógica de la tienda */
function iniciar(CAT) {
  const C = window.LUPITA;
  const $ = (id) => document.getElementById(id);
  const eur = (n) => (n ? n.toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " €" : "Gratis");
  const MED = "45 × 65 × 35 cm";

  // El catálogo (precios, envíos y piñatas) está en catalogo.json
  const PEQUES = CAT.pinatas.filter((p) => p.seccion === "peques").map((p) => [p.id, p.nombre, p.categoria, p.frase]);
  const ADULTOS = CAT.pinatas.filter((p) => p.seccion === "adultos").map((p) => [p.id, p.nombre, p.categoria, p.frase]);
  const PRECIO = Object.fromEntries(CAT.pinatas.map((p) => [p.id, p.precio]));
  const ENVIOS = CAT.envios;
  const MINIMO = Math.min(...CAT.pinatas.map((p) => p.precio));
  const desdeTxt = (n) => (CAT.pinatas.some((p) => p.precio !== n) ? "desde " : "") + (n ? n.toLocaleString("es-ES") + " €" : "Gratis");
  const COL_P = ["#FFE7A0", "#C9F0EE", "#FFD3E4"];
  const COL_A = ["#3B1F48", "#4A2553", "#341A40"];
  const TODAS = [...PEQUES.map((p) => [...p, "p"]), ...ADULTOS.map((p) => [...p, "a"])];

  let mayor = false, actual = null, envio = ENVIOS[0].id, pendiente = null;
  try { mayor = localStorage.getItem("lupita-18") === "1"; } catch (e) {}
  const filtro = { p: "Todas", a: "Todas" };

  const color = (lista, s, tipo) => {
    const i = lista.findIndex((q) => q[0] === s);
    return (tipo === "p" ? COL_P : COL_A)[i % 3];
  };
  const esPicante = (c) => c === "Picantes +18";

  function chips(id, lista, k) {
    const cats = ["Todas", ...new Set(lista.map((p) => p[2]))];
    $(id).innerHTML = cats.map((c) =>
      `<button type="button" class="chip" data-f="${k}" data-c="${c}" aria-pressed="${filtro[k] === c}">${c}</button>`).join("");
  }
  function grid(id, lista, k) {
    $(id).innerHTML = lista.filter((p) => filtro[k] === "Todas" || p[2] === filtro[k]).map(([s, n, c, f]) => {
      const oculta = esPicante(c) && !mayor;
      return `<article class="card">
        ${esPicante(c) ? '<span class="tag18">+18</span>' : ""}
        <div class="bola${oculta ? " velo" : ""}" style="--c:${color(lista, s, k)}"><img src="img/pinatas/${s}.webp" alt="Piñata ${n}" loading="lazy" width="600" height="600"></div>
        <span class="pega">${eur(PRECIO[s])}</span>
        <h3>${n}</h3>
        <div class="med">${MED}</div>
        <p class="frase">${f}</p>
        <button type="button" class="btn full" data-abrir="${s}">${oculta ? "Ver (+18)" : "La quiero"}</button>
      </article>`;
    }).join("");
  }
  function pintar() {
    if ($("gP")) { chips("fP", PEQUES, "p"); grid("gP", PEQUES, "p"); }
    if ($("gA")) { chips("fA", ADULTOS, "a"); grid("gA", ADULTOS, "a"); }
  }
  const PAGINA = document.body.dataset.pagina;

  // Tabla de envíos
  if ($("tablaEnvios")) $("tablaEnvios").innerHTML = `<tr><td>Piñata en 3D<small>${MED}, sin relleno</small></td><td class="p">${desdeTxt(MINIMO)}</td></tr>` +
    ENVIOS.map((e) => `<tr><td>${e.nombre}<small>${e.detalle}</small></td><td class="p">${e.precio ? "+ " + eur(e.precio) : "Gratis"}</td></tr>`).join("");
  document.querySelectorAll("[data-precio]").forEach((el) => {
    const m = el.closest("[data-abrir]");
    if (!el.closest("#ficha")) el.textContent = m && PRECIO[m.dataset.abrir] ? eur(PRECIO[m.dataset.abrir]) : desdeTxt(MINIMO);
  });

  // Ficha
  const body = document.body;
  function abrir(s) {
    const p = TODAS.find((q) => q[0] === s);
    if (esPicante(p[2]) && !mayor) { pendiente = s; $("puerta").classList.add("on"); body.classList.add("edad"); $("si18").focus(); return; }
    actual = { s, n: p[1] };
    const lista = p[4] === "p" ? PEQUES : ADULTOS;
    $("fBola").style.setProperty("--c", color(lista, s, p[4]));
    $("fImg").src = `img/pinatas/${s}.webp`; $("fImg").alt = "Piñata " + p[1];
    $("fNombre").textContent = p[1];
    document.querySelectorAll("#ficha [data-precio]").forEach((el) => (el.textContent = eur(PRECIO[s]))); $("fFrase").textContent = p[3];
    $("avisoPago").textContent = "Pago seguro con tarjeta, Apple Pay o Google Pay. ¿Prefieres Bizum? Pide por WhatsApp.";
    pintarFicha();
    body.classList.add("abierta"); $("ficha").setAttribute("aria-hidden", "false");
    $("cerrar").focus();
  }
  function cerrar() {
    body.classList.remove("abierta", "edad"); $("puerta").classList.remove("on");
    $("ficha").setAttribute("aria-hidden", "true");
  }
  function pintarFicha() {
    $("opcEnvio").innerHTML = ENVIOS.map((e) =>
      `<button type="button" class="envio" role="radio" aria-checked="${envio === e.id}" data-envio="${e.id}"><i class="pto"></i><span>${e.nombre}<small>${e.detalle}</small></span><em>${e.precio ? "+ " + eur(e.precio) : "Gratis"}</em></button>`).join("");
    const e = ENVIOS.find((x) => x.id === envio), pr = PRECIO[actual.s];
    $("rEnvio").textContent = eur(e.precio);
    $("rTotal").textContent = eur(pr + e.precio);
    const msg = `¡Hola Lupita! Quiero la piñata ${actual.n} (${MED}).\nEntrega: ${e.nombre} (${eur(e.precio)})\nTotal: ${eur(pr + e.precio)}`;
    $("fWa").href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
  }
  async function pagar() {
    const aviso = $("avisoPago"), boton = $("pagar");
    if (!C.pagosApi) { aviso.textContent = "El pago con tarjeta llega muy pronto. De momento, pide por WhatsApp y te mandamos el Bizum."; return; }
    boton.disabled = true; boton.textContent = "Abriendo el pago seguro…";
    try {
      const r = await fetch(C.pagosApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pinata: actual.s, envio }) });
      const d = await r.json();
      if (!r.ok || !d.url) throw new Error(d.error || "Error");
      window.location.href = d.url;
    } catch (err) {
      aviso.textContent = "Uy, el pago no se pudo abrir. Inténtalo otra vez o pide por WhatsApp.";
      boton.disabled = false; boton.textContent = "Pagar con tarjeta";
    }
  }
  window.addEventListener("pageshow", () => { if ($("pagar")) { $("pagar").disabled = false; $("pagar").textContent = "Pagar con tarjeta"; } });

  // Personalizada
  let fotos = [];
  if ($("pForm")) {
  function miniaturas() {
    $("mini").innerHTML = "";
    fotos.forEach((f) => { const i = document.createElement("img"); i.alt = f.name; i.src = URL.createObjectURL(f); $("mini").appendChild(i); });
    $("subirTxt").textContent = fotos.length ? `${fotos.length} ${fotos.length > 1 ? "fotos elegidas" : "foto elegida"}. Pulsa para cambiar.` : "Pulsa aquí o arrastra tus fotos";
  }
  $("pFotos").addEventListener("change", (e) => { fotos = [...e.target.files].filter((f) => f.type.startsWith("image/")).slice(0, 5); miniaturas(); });
  $("pForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const r = $("pResp"), n = $("pNombre").value.trim(), t = $("pTel").value.trim();
    const falta = [!fotos.length && "al menos una foto", !n && "tu nombre", !t && "tu WhatsApp", !$("pAcepto").checked && "aceptar la política de privacidad"].filter(Boolean);
    r.style.display = "block";
    if (falta.length) { r.className = "resp err"; r.textContent = "Falta: " + falta.join(", ") + "."; return; }
    const fe = $("pFecha").value;
    const msg = `¡Hola Lupita! Quiero presupuesto para una piñata personalizada.\nNombre: ${n}\nWhatsApp: ${t}\nTamaño: ${$("pTam").value}` +
      (fe ? `\nFecha: ${fe.split("-").reverse().join("/")}` : "") +
      `\nIdea: ${$("pIdea").value.trim() || "ver fotos"}\nTe envío ${fotos.length} ${fotos.length > 1 ? "fotos" : "foto"} en este chat.`;
    r.className = "resp"; r.innerHTML = "";
    r.append(`¡Genial, ${n}! Último paso: envíanos el mensaje y añade tus fotos en el chat. Te contestamos con el precio en menos de 24 horas.`);
    const a = document.createElement("a"); a.className = "btn full"; a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Enviar por WhatsApp"; r.append(a);
  });
  const hoy = new Date(); hoy.setDate(hoy.getDate() + 3);
  $("pFecha").min = `${hoy.getFullYear()}-${String(hoy.getMonth() + 1).padStart(2, "0")}-${String(hoy.getDate()).padStart(2, "0")}`;
  }

  // WhatsApp general
  document.querySelectorAll("[data-wa]").forEach((a) => (a.href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent("¡Hola Lupita! Tengo una pregunta.")}`));
  const num = C.whatsapp.replace(/^34/, "").replace(/(\d{3})(\d{3})(\d{3})/, "$1 $2 $3");
  document.querySelectorAll("[data-wa-num]").forEach((el) => (el.textContent = num));

  // Eventos
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button,a"); if (!b) return;
    if (b.dataset.f) { filtro[b.dataset.f] = b.dataset.c; pintar(); }
    else if (b.dataset.abrir) abrir(b.dataset.abrir);
    else if (b.dataset.envio) { envio = b.dataset.envio; pintarFicha(); }
    else if (b.id === "pagar") pagar();
    else if (b.id === "cerrar" || b.id === "no18") cerrar();
    else if (b.id === "si18") {
      mayor = true; try { localStorage.setItem("lupita-18", "1"); } catch (err) {}
      $("puerta").classList.remove("on"); body.classList.remove("edad"); pintar();
      const s = pendiente; pendiente = null; if (s) abrir(s);
    }
    else if (b.id === "menuB") { const n = $("menu"); const on = n.classList.toggle("on"); b.setAttribute("aria-expanded", on); }
    else if (b.closest("#menu")) $("menu").classList.remove("on");
  });
  $("veloFondo").addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrar(); });

  // Confeti de la portada
  const cols = ["#E8186F", "#FFC928", "#00A6A6", "#FF7A1A", "#7A3FD1"];
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if ($("confeti")) $("confeti").innerHTML = Array.from({ length: 22 }, (_, i) => {
    const w = rnd() > .5 ? 10 : 18, h = w === 10 ? 10 : 6, izq = rnd() < .5;
    return `<span class="${izq ? "l" : ""}" style="left:${(izq ? rnd() * 3.5 : 94 + rnd() * 4).toFixed(1)}%;top:${(rnd() * 92).toFixed(1)}%;width:${w}px;height:${h}px;background:${cols[i % 5]};border-radius:${w === 10 ? "50%" : "3px"};transform:rotate(${Math.round(rnd() * 180)}deg)"></span>`;
  }).join("");

  pintar();
  // Página de adultos: pedir la edad al entrar
  if (PAGINA === "adultos" && !mayor) { $("puerta").classList.add("on"); body.classList.add("edad"); $("si18").focus(); }
}

fetch("catalogo.json", { cache: "no-cache" })
  .then((r) => r.json())
  .then(iniciar)
  .catch(() => { document.body.insertAdjacentHTML("afterbegin", '<p style="background:#FFC928;padding:10px;text-align:center;margin:0">No se pudo cargar el catálogo. Recarga la página o escríbenos por WhatsApp.</p>'); });
