/* Lupita · lógica de la tienda */
function iniciar(CAT) {
  const C = window.LUPITA;
  const $ = (id) => document.getElementById(id);
  const eur = (n) => (n ? n.toLocaleString("es-ES", { maximumFractionDigits: 2 }) + " €" : "Gratis");
  const TAM = CAT.tamanos;
  const tamPor = (id) => TAM.find((t) => t.id === id) || TAM[0];

  // El catálogo (precios, envíos y piñatas) está en catalogo.json
  const PEQUES = CAT.pinatas.filter((p) => p.seccion === "peques").map((p) => [p.id, p.nombre, p.categoria, p.frase]);
  const ADULTOS = CAT.pinatas.filter((p) => p.seccion === "adultos").map((p) => [p.id, p.nombre, p.categoria, p.frase]);
  // precio de una piñata en un tamaño (p, m o g)
  const precioDe = (s, t) => { const p = CAT.pinatas.find((q) => q.id === s); return p.precios ? p.precios[t] : p.precio; };
  const preciosDe = (s) => TAM.map((t) => precioDe(s, t.id)).filter((n) => n != null);
  const PRECIO = Object.fromEntries(CAT.pinatas.map((p) => [p.id, Math.min(...preciosDe(p.id))]));
  const FOTOS = Object.fromEntries(CAT.pinatas.map((p) => [p.id, [`img/pinatas/${p.id}.webp`, ...(p.fotos || []).map((f) => "img/pinatas/" + f)]]));
  const ENVIOS = CAT.envios;
  const MINIMO = Math.min(...Object.values(PRECIO));
  const desdeTxt = (n) => (CAT.pinatas.some((p) => preciosDe(p.id).some((x) => x !== n)) ? "desde " : "") + (n ? n.toLocaleString("es-ES") + " €" : "Gratis");
  const COL_P = ["#FFE7A0", "#C9F0EE", "#FFD3E4"];
  const COL_A = ["#3B1F48", "#4A2553", "#341A40"];
  const TODAS = [...PEQUES.map((p) => [...p, "p"]), ...ADULTOS.map((p) => [...p, "a"])];

  let mayor = false, actual = null, envio = ENVIOS[0].id, pendiente = null, tam = CAT.tamano_inicial || TAM[0].id, fotoN = 0;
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
        <span class="pega">${preciosDe(s).length > 1 ? "desde " : ""}${eur(PRECIO[s])}</span>
        <h3>${n}</h3>
        <div class="med">${TAM.length} tamaños${FOTOS[s].length > 1 ? ` · ${FOTOS[s].length} fotos` : ""}</div>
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
  if ($("tablaEnvios")) $("tablaEnvios").innerHTML =     TAM.map((t) => `<tr><td>Tamaño ${t.nombre.toLowerCase()}<small>${t.medidas}</small></td><td class="p">${desdeTxt(Math.min(...CAT.pinatas.map((q) => precioDe(q.id, t.id)).filter((n) => n != null)))}</td></tr>`).join("") +
    ENVIOS.map((e) => `<tr><td>${e.nombre}<small>${e.detalle}</small></td><td class="p">${e.precio ? "+ " + eur(e.precio) : "Gratis"}</td></tr>`).join("");
  document.querySelectorAll("[data-precio]").forEach((el) => {
    const m = el.closest("[data-abrir]");
    if (!el.closest("#ficha")) el.textContent = m && PRECIO[m.dataset.abrir] ? (preciosDe(m.dataset.abrir).length > 1 ? "desde " : "") + eur(PRECIO[m.dataset.abrir]) : desdeTxt(MINIMO);
  });

  // Ficha
  const body = document.body;
  function abrir(s) {
    const p = TODAS.find((q) => q[0] === s);
    if (esPicante(p[2]) && !mayor) { pendiente = s; $("puerta").classList.add("on"); body.classList.add("edad"); $("si18").focus(); return; }
    actual = { s, n: p[1] };
    const lista = p[4] === "p" ? PEQUES : ADULTOS;
    $("fBola").style.setProperty("--c", color(lista, s, p[4]));
    if (precioDe(s, tam) == null) tam = TAM.find((t) => precioDe(s, t.id) != null).id;
    fotoN = 0; verFoto();
    $("fMinis").innerHTML = FOTOS[s].length > 1 ? FOTOS[s].map((f, i) =>
      `<button type="button" data-foto="${i}" aria-label="Ver foto ${i + 1}"><img src="${f}" alt="" loading="lazy"></button>`).join("") : "";
    $("fNombre").textContent = p[1];
    $("fFrase").textContent = p[3];
    $("avisoPago").textContent = "Pago seguro con Stripe: tarjeta, Apple Pay o Google Pay.";
    pintarFicha();
    body.classList.add("abierta"); $("ficha").setAttribute("aria-hidden", "false");
    $("cerrar").focus();
  }
  // Fotos de la piñata: la principal y la galería a pantalla completa
  function verFoto() {
    const f = FOTOS[actual.s], real = fotoN > 0;
    $("fImg").src = f[fotoN]; $("fImg").alt = `Piñata ${actual.n}, foto ${fotoN + 1} de ${f.length}`;
    $("fBola").classList.toggle("real", real);
    $("fMinis").querySelectorAll("button").forEach((b, i) => b.setAttribute("aria-current", i === fotoN));
    if ($("galeria").classList.contains("on")) {
      $("gImg").src = f[fotoN]; $("gImg").alt = $("fImg").alt;
      $("gCuenta").textContent = `${fotoN + 1} / ${f.length}`;
      $("gAnt").hidden = $("gSig").hidden = f.length < 2;
    }
  }
  function moverFoto(d) { const n = FOTOS[actual.s].length; fotoN = (fotoN + d + n) % n; verFoto(); }
  function abrirGaleria() { $("galeria").classList.add("on"); $("galeria").setAttribute("aria-hidden", "false"); verFoto(); $("gCerrar").focus(); }
  function cerrarGaleria() { $("galeria").classList.remove("on"); $("galeria").setAttribute("aria-hidden", "true"); }
  // Dibujo a escala: la piñata en sus 3 tamaños junto a un niño de 4 años y una hoja oficio (1 unidad = 1 cm)
  function comparar() {
    const SUELO = 122, NINO = 105, HOJA = [21.6, 33];
    const med = (t) => t.medidas.replace(" cm", "").split(" × ").map(Number);
    const lista = TAM.filter((t) => precioDe(actual.s, t.id) != null);
    let x = 4, out = "";
    const txt = (cx, y, t, cls = "") => `<text x="${cx}" y="${y}" text-anchor="middle" class="${cls}">${t}</text>`;
    // niño
    const nx = x + 14;
    out += `<g class="nino"><circle cx="${nx}" cy="${SUELO - NINO + 9}" r="9"/><rect x="${nx - 11}" y="${SUELO - NINO + 19}" width="22" height="44" rx="8"/>` +
      `<rect x="${nx - 18}" y="${SUELO - NINO + 22}" width="7" height="36" rx="3.5"/><rect x="${nx + 11}" y="${SUELO - NINO + 22}" width="7" height="36" rx="3.5"/>` +
      `<rect x="${nx - 10}" y="${SUELO - 46}" width="9" height="46" rx="4"/><rect x="${nx + 1}" y="${SUELO - 46}" width="9" height="46" rx="4"/></g>` +
      txt(nx, SUELO + 9, "Niño 4 años") + txt(nx, SUELO + 16, "1,05 m", "s");
    x += 36;
    // hoja oficio
    out += `<rect class="hoja" x="${x}" y="${SUELO - HOJA[1]}" width="${HOJA[0]}" height="${HOJA[1]}" rx="1"/>` +
      `<path class="hoja-l" d="M${x + 4} ${SUELO - 27}h13M${x + 4} ${SUELO - 22}h13M${x + 4} ${SUELO - 17}h9"/>` +
      txt(x + HOJA[0] / 2, SUELO + 9, "Hoja oficio") + txt(x + HOJA[0] / 2, SUELO + 16, "22 × 33 cm", "s");
    x += HOJA[0] + 7;
    // piñatas
    lista.forEach((t) => {
      const [an, al] = med(t), on = t.id === tam;
      out += `<g class="pz${on ? " on" : ""}" data-tam="${t.id}"><rect class="caja" x="${x}" y="${SUELO - al}" width="${an}" height="${al}" rx="3"/>` +
        `<image href="${FOTOS[actual.s][0]}" x="${x}" y="${SUELO - al}" width="${an}" height="${al}" preserveAspectRatio="xMidYMax meet"/></g>` +
        txt(x + an / 2, SUELO + 9, t.nombre, on ? "on" : "") + txt(x + an / 2, SUELO + 16, `${al} cm alto`, "s");
      x += an + 6;
    });
    const W = x - 2;
    $("fCompara").innerHTML = `<svg viewBox="0 0 ${W} 142" role="img" aria-label="Comparación de tamaños: la piñata ${tamPor(tam).nombre.toLowerCase()} mide ${med(tamPor(tam))[1]} cm de alto; un niño de 4 años mide unos 105 cm y una hoja oficio 33 cm.">` +
      `<line class="suelo" x1="0" y1="${SUELO}" x2="${W}" y2="${SUELO}"/>${out}</svg>` +
      `<figcaption>Dibujo a escala. Toca un tamaño para elegirlo.</figcaption>`;
  }
  function cerrar() {
    cerrarGaleria();
    body.classList.remove("abierta", "edad"); $("puerta").classList.remove("on");
    $("ficha").setAttribute("aria-hidden", "true");
  }
  function pintarFicha() {
    $("opcTam").innerHTML = TAM.filter((t) => precioDe(actual.s, t.id) != null).map((t) =>
      `<button type="button" class="tam" role="radio" aria-checked="${tam === t.id}" data-tam="${t.id}"><b>${t.nombre}</b><small>${t.medidas}</small><em>${eur(precioDe(actual.s, t.id))}</em></button>`).join("");
    const T = tamPor(tam), [an, al, fo] = T.medidas.replace(" cm", "").split(" × ");
    $("fMedidas").innerHTML = `<span><b>${an} cm</b>ancho</span><span><b>${al} cm</b>alto</span><span><b>${fo} cm</b>fondo</span>`;
    document.querySelectorAll("#ficha [data-precio]").forEach((el) => (el.textContent = eur(precioDe(actual.s, tam))));
    comparar();
    $("opcEnvio").innerHTML = ENVIOS.map((e) =>
      `<button type="button" class="envio" role="radio" aria-checked="${envio === e.id}" data-envio="${e.id}"><i class="pto"></i><span>${e.nombre}<small>${e.detalle}</small></span><em>${e.precio ? "+ " + eur(e.precio) : "Gratis"}</em></button>`).join("");
    const e = ENVIOS.find((x) => x.id === envio), pr = precioDe(actual.s, tam);
    $("rEnvio").textContent = eur(e.precio);
    $("rTotal").textContent = eur(pr + e.precio);
    const msg = `¡Hola Lupita! Quiero la piñata ${actual.n}, tamaño ${T.nombre.toLowerCase()} (${T.medidas}).\nEntrega: ${e.nombre} (${eur(e.precio)})\nTotal: ${eur(pr + e.precio)}`;
    $("fWa").href = `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
  }
  async function pagar() {
    const aviso = $("avisoPago"), boton = $("pagar");
    if (!C.pagosApi) { aviso.textContent = "El pago con tarjeta llega muy pronto. De momento, pide por WhatsApp."; return; }
    boton.disabled = true; boton.textContent = "Abriendo el pago seguro…";
    try {
      const r = await fetch(C.pagosApi, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ pinata: actual.s, tamano: tam, envio }) });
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
    const g = e.target.closest && e.target.closest("#fCompara [data-tam]");
    if (g) { tam = g.dataset.tam; pintarFicha(); return; }
    const b = e.target.closest("button,a"); if (!b) return;
    if (b.dataset.f) { filtro[b.dataset.f] = b.dataset.c; pintar(); }
    else if (b.dataset.abrir) abrir(b.dataset.abrir);
    else if (b.dataset.envio) { envio = b.dataset.envio; pintarFicha(); }
    else if (b.dataset.tam) { tam = b.dataset.tam; pintarFicha(); }
    else if (b.dataset.foto) { fotoN = +b.dataset.foto; verFoto(); }
    else if (b.id === "fBolaBtn") abrirGaleria();
    else if (b.id === "gAnt") moverFoto(-1);
    else if (b.id === "gSig") moverFoto(1);
    else if (b.id === "gCerrar") { cerrarGaleria(); $("fBolaBtn").focus(); }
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
  document.addEventListener("keydown", (e) => {
    const g = $("galeria").classList.contains("on");
    if (e.key === "Escape") { if (g) { cerrarGaleria(); $("fBolaBtn").focus(); } else cerrar(); }
    else if (g && e.key === "ArrowLeft") moverFoto(-1);
    else if (g && e.key === "ArrowRight") moverFoto(1);
  });
  $("galeria").addEventListener("click", (e) => { if (e.target.id === "galeria") cerrarGaleria(); });
  // deslizar con el dedo en la galería
  let x0 = null;
  $("galeria").addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  $("galeria").addEventListener("touchend", (e) => { if (x0 == null) return; const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 40) moverFoto(d < 0 ? 1 : -1); x0 = null; });

  // Confeti de la portada: cae sin parar, despacito
  const cols = ["#E8186F", "#FFC928", "#00A6A6", "#FF7A1A", "#7A3FD1", "#FF9EC4"];
  let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  if ($("confeti")) $("confeti").innerHTML = Array.from({ length: 42 }, (_, i) => {
    const forma = i % 3, w = forma === 0 ? 10 : forma === 1 ? 16 : 7, h = forma === 0 ? 10 : forma === 1 ? 7 : 18;
    const dur = 7 + rnd() * 7;
    return `<span class="${i % 2 ? "x" : ""}" style="left:${(rnd() * 100).toFixed(1)}%;width:${w}px;height:${h}px;background:${cols[i % cols.length]};` +
      `border-radius:${forma === 0 ? "50%" : "2px"};--d:${dur.toFixed(1)}s;--r:${Math.round(rnd() * 360)}deg;--v:${Math.round(40 + rnd() * 60) * (rnd() < .5 ? -1 : 1)}px;animation-delay:-${(rnd() * dur).toFixed(1)}s"></span>`;
  }).join("");

  pintar();
  // Página de adultos: pedir la edad al entrar
  if (PAGINA === "adultos" && !mayor) { $("puerta").classList.add("on"); body.classList.add("edad"); $("si18").focus(); }
}

fetch("catalogo.json", { cache: "no-cache" })
  .then((r) => r.json())
  .then(iniciar)
  .catch(() => { document.body.insertAdjacentHTML("afterbegin", '<p style="background:#FFC928;padding:10px;text-align:center;margin:0">No se pudo cargar el catálogo. Recarga la página o escríbenos por WhatsApp.</p>'); });
