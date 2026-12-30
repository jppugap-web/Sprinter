{
  const D = window.DATOS, F = window.FOTOS || [], T = window.TEXTOS, Z = window.ZONAS, L = window.IDIOMAS;
  const $ = id => document.getElementById(id), todos = (s, r = document) => [...r.querySelectorAll(s)];
  const nuevo = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
  const memoria = { lee(k) { try { return localStorage.getItem("camper-" + k); } catch { return null; } }, guarda(k, v) { try { localStorage.setItem("camper-" + k, v); } catch {} } };

  const REGION = { es: "es-CL", en: "en-GB", de: "de-DE", fr: "fr-FR" };
  const NOMBRE_IDIOMA = { es: "Español", en: "English", de: "Deutsch", fr: "Français" };
  const MONEDA_DE = { es: "CLP", en: "EUR", de: "EUR", fr: "EUR" };
  const NUMERADAS = 6; // las zonas que aparecen con número en el plano
  const tasas = { ...D.tasas }, fechaTasas = { valor: D.tasas.fecha, enVivo: false };
  const monedas = Object.keys(D.tasas).filter(k => k !== "fecha");

  // Idioma: ?lang=de en el enlace manda; luego lo que eligió la persona; luego su navegador.
  const pedido = new URLSearchParams(location.search).get("lang");
  let idioma = [pedido, memoria.lee("idioma"), (navigator.language || "es").slice(0, 2)].find(x => L.includes(x)) || "en";
  let moneda = monedas.includes(memoria.lee("moneda")) ? memoria.lee("moneda") : null;

  const i = () => L.indexOf(idioma);
  const t = k => T[k][i()];
  const de = fila => fila[i()];
  const actual = () => moneda || MONEDA_DE[idioma];

  /* ---------- Precio ---------- */
  const dinero = (n, m) => {
    if (m === "CLP") return (idioma === "es" ? "$" : "CLP\u00a0") + new Intl.NumberFormat("es-CL").format(n);
    const s = new Intl.NumberFormat(REGION[idioma], { useGrouping: "always" }).format(n);
    return m === "USD" ? "US$" + (idioma === "fr" || idioma === "de" ? "\u00a0" : "") + s : m === "GBP" ? "£" + s : idioma === "en" ? "€" + s : s + "\u00a0€";
  };
  function precio() {
    const m = actual();
    if (m === D.monedaPrecio) return dinero(D.precio, m);
    const paso = m === "CLP" ? 100000 : 100;
    return "≈\u00a0" + dinero(Math.round(D.precio / tasas[D.monedaPrecio] * tasas[m] / paso) * paso, m);
  }
  function pintaPrecio() {
    todos("[data-precio]").forEach(e => e.textContent = precio());
    todos("#monedas button").forEach(b => b.setAttribute("aria-pressed", b.textContent === actual()));
    $("base").textContent = dinero(D.precio, D.monedaPrecio);
    const [a, m, d] = fechaTasas.valor.split("-").map(Number);
    const fecha = new Date(a, m - 1, d).toLocaleDateString(REGION[idioma], { day: "numeric", month: "long", year: "numeric" });
    $("notaTasa").replaceChildren(`${t("notaTasa")} ${fecha}. `);
    if (fechaTasas.enVivo) $("notaTasa").append(nuevo("a", { href: "https://www.exchangerate-api.com", textContent: "Rates By Exchange Rate API" }));
  }

  /* ---------- Medidas ---------- */
  function pintaMedidas() {
    const M = D.medidas, mm = new Intl.NumberFormat(REGION[idioma], { useGrouping: "always" }), m = new Intl.NumberFormat(REGION[idioma], { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    $("medidas").replaceChildren(...[["mLargo", M.largo], ["mAncho", M.ancho], ["mAnchoEspejos", M.anchoEspejos], ["mAlto", M.alto], ["mEjes", M.ejes]].map(([k, v]) =>
      nuevo("div", {}, nuevo("dt", { textContent: t(k) }), nuevo("dd", {}, m.format(Math.round(v / 10) / 100) + "\u00a0m", nuevo("small", { textContent: mm.format(v) + "\u00a0mm" })))));
  }

  /* ---------- Zonas y fotos ---------- */
  const fotosDe = z => F.filter(f => f.zona === z);
  const nombreZona = id => { const z = Z.find(z => z.id === id); return z ? de(z.n) : ""; };
  const boton = (lista, n, grande) => {
    const f = lista[n], b = nuevo("button", { type: "button", className: "foto", onclick: () => abreVisor(lista, n) }, nuevo("img", { src: grande ? f.src : f.mini, alt: nombreZona(f.zona), loading: "lazy" }));
    b.setAttribute("aria-label", `${t("ampliar")}: ${nombreZona(f.zona)}`); return b;
  };
  const lista = z => nuevo("ul", {}, ...z.items.map(it => {
    if (Array.isArray(it)) return nuevo("li", { textContent: de(it) });
    const barra = nuevo("i"); barra.style.setProperty("--w", it.litros / 110 * 100 + "%");
    return nuevo("li", {}, nuevo("b", {}, nuevo("span", { textContent: de(it.t) }), nuevo("span", { textContent: it.litros + " L" })), barra);
  }));
  function pintaZonas() {
    const con = Z.slice(0, NUMERADAS), sin = Z.slice(NUMERADAS);
    $("leyenda").replaceChildren(...con.map((z, n) => nuevo("li", {}, nuevo("a", { href: "#" + z.id }, nuevo("span", { className: "n", textContent: n + 1 }), de(z.n)))));
    $("zonas").replaceChildren(...con.map((z, n) => {
      const fs = fotosDe(z.id);
      return nuevo("article", { className: "zona", id: z.id },
        nuevo("div", { className: "imagenes" + (fs.length === 2 ? " dos" : "") }, ...fs.map((_, k) => boton(fs, k, k === 0))),
        nuevo("div", {}, nuevo("h3", {}, nuevo("span", { className: "n", textContent: n + 1 }), de(z.n)), lista(z)));
    }));
    $("tecnica").replaceChildren(...sin.map(z => nuevo("div", {}, nuevo("h3", { textContent: de(z.n) }), lista(z))));
    const fuera = fotosDe("exterior").filter(f => f.src !== D.portada && !f.src.endsWith("exterior-02.webp"));
    $("grilla").replaceChildren(...fuera.map((_, k) => boton(fuera, k)));
  }

  const visor = $("visor"), tira = $("tira");
  const lugar = () => Math.round(tira.scrollLeft / tira.clientWidth);
  const ir = (n, suave = true) => tira.scrollTo({ left: n * tira.clientWidth, behavior: suave && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant" });
  function cuenta() {
    const n = lugar(), total = tira.children.length;
    $("cuenta").textContent = `${n + 1} / ${total}`; $("previa").disabled = n === 0; $("proxima").disabled = n === total - 1;
  }
  function abreVisor(fotos, n) {
    tira.replaceChildren(...fotos.map(f => nuevo("figure", {}, nuevo("img", { src: f.src, alt: nombreZona(f.zona), loading: "lazy" }))));
    visor.showModal(); ir(n, false); cuenta();
  }
  tira.addEventListener("scroll", cuenta, { passive: true });
  $("previa").onclick = () => ir(lugar() - 1); $("proxima").onclick = () => ir(lugar() + 1); $("cerrar").onclick = () => visor.close();
  visor.addEventListener("keydown", e => { if (e.key === "ArrowLeft") { e.preventDefault(); ir(lugar() - 1); } if (e.key === "ArrowRight") { e.preventDefault(); ir(lugar() + 1); } });

  /* ---------- Video ---------- */
  function pintaVideos() {
    $("video").hidden = !D.videos.length; todos('nav a[href="#video"]').forEach(a => a.hidden = !D.videos.length);
    if (todos("#videos video, #videos iframe").length) return; // no cortar un video en marcha al cambiar de idioma
    $("videos").replaceChildren(...D.videos.map(v => {
      const id = v.youtube && encodeURIComponent(v.youtube), b = nuevo("button", { type: "button", className: "pantalla" });
      const imagen = v.portada || (id && `https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
      if (imagen) b.append(nuevo("img", { src: imagen, alt: "", loading: "lazy" }));
      const s = nuevo("span", { className: "boton" }); s.innerHTML = '<svg viewBox="0 0 22 26" aria-hidden="true"><path d="M1 1l20 12L1 25Z"/></svg>'; s.append(t("reproducir")); b.append(s);
      b.onclick = () => {
        const p = nuevo("div", { className: "pantalla" });
        if (id) p.append(nuevo("iframe", { src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&hl=${idioma}`, title: t("tVideos"), allow: "autoplay; encrypted-media; fullscreen; picture-in-picture", allowFullscreen: true, referrerPolicy: "strict-origin-when-cross-origin" }));
        else { const m = nuevo("video", { src: v.archivo, controls: true, playsInline: true }); p.append(m); m.play().catch(() => {}); }
        b.replaceWith(p);
      };
      return b;
    }));
  }

  /* ---------- Contacto ---------- */
  function pintaContacto() {
    $("ubicacion").hidden = !D.ubicacion; $("ubicacion").textContent = `${t("seVisita")} ${D.ubicacion}.`;
    const partes = [];
    if (D.whatsapp) partes.push(nuevo("a", { className: "boton", href: `https://wa.me/${D.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(t("hola"))}`, target: "_blank", rel: "noopener", textContent: t("porWhatsapp") }));
    if (D.email) partes.push(nuevo("a", { href: "mailto:" + D.email, textContent: D.email }));
    $("directo").replaceChildren(...partes);
  }
  const form = $("formulario"), estado = $("estado"), REVISAR = [["nombre", "errNombre"], ["email", "errEmail"]];
  const avisa = (txt, mal = false) => { estado.textContent = txt; estado.classList.toggle("mal", mal); };
  const marca = (campo, txt) => { $("e-" + campo).textContent = txt; const c = $("f-" + campo); txt ? c.setAttribute("aria-invalid", "true") : c.removeAttribute("aria-invalid"); };
  REVISAR.forEach(([c]) => $("f-" + c).addEventListener("input", () => marca(c, "")));
  form.addEventListener("submit", async e => {
    e.preventDefault(); avisa("");
    $("f-nombre").value = $("f-nombre").value.trim();
    const malos = REVISAR.filter(([c, err]) => { const mal = !$("f-" + c).checkValidity(); marca(c, mal ? t(err) : ""); return mal; });
    if (malos.length) return $("f-" + malos[0][0]).focus();
    if (!D.formulario) return avisa(t("sinConectar"), true);
    const datos = Object.fromEntries(new FormData(form));
    Object.assign(datos, { idioma, precio_visto: precio(), _subject: `Sprinter camper: ${datos.motivo} de ${datos.nombre}` });
    const b = $("enviar"); b.disabled = true; b.textContent = t("enviando");
    try {
      const r = await fetch(D.formulario, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(datos) });
      if (!r.ok) throw new Error(r.status);
      form.reset(); avisa(t("enviado"));
    } catch { avisa(t("errorEnvio"), true); }
    b.disabled = false; b.textContent = t("enviar");
  });

  /* ---------- Instagram ---------- */
  const PUB = window.PUBLICACIONES || [], enlacePub = c => `https://www.instagram.com/p/${encodeURIComponent(c)}/`;
  function pintaInstagram() {
    $("instagram").hidden = !PUB.length;
    $("publicaciones").replaceChildren(...PUB.map(p => {
      const [a, m] = p.fecha.split("-").map(Number), fecha = new Date(a, m - 1, 1).toLocaleDateString(REGION[idioma], { month: "long", year: "numeric" });
      return nuevo("li", {}, nuevo("a", { href: enlacePub(p.codigo), target: "_blank", rel: "noopener" }, nuevo("b", { textContent: de(p.t) }), nuevo("span", { textContent: `${t(p.tipo)}, ${fecha}` })));
    }));
  }
  // La destacada se muestra dentro de la página, pero solo en el sitio propio: otras páginas lo bloquean.
  if (D.instagram && PUB.length && self === top) {
    const marco = nuevo("iframe", { src: enlacePub(D.instagram) + "embed/", title: "Instagram", loading: "lazy", allowFullscreen: true });
    $("insertoInstagram").append(marco); $("instagram").classList.add("con-inserto");
    addEventListener("message", e => { // Instagram avisa el alto que necesita
      if (e.origin !== "https://www.instagram.com" || e.source !== marco.contentWindow) return;
      try { const m = typeof e.data === "string" ? JSON.parse(e.data) : e.data, alto = m.type === "MEASURE" && Number(m.details.height); if (alto > 200 && alto < 2000) marco.style.height = alto + "px"; } catch {}
    });
  }

  /* ---------- Todo junto ---------- */
  function pinta() {
    document.documentElement.lang = idioma;
    document.title = t("modelo");
    todos("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
    todos("[data-km]").forEach(e => e.textContent = new Intl.NumberFormat(REGION[idioma]).format(45500));
    todos("#idiomas button").forEach(b => b.setAttribute("aria-pressed", b.lang === idioma));
    $("idiomas").setAttribute("aria-label", t("idioma")); $("monedas").setAttribute("aria-label", t("verEn")); $("arriba").setAttribute("aria-label", t("arriba")); $("arriba").title = t("arriba");
    REVISAR.forEach(([c]) => marca(c, "")); avisa("");
    pintaPrecio(); pintaMedidas(); pintaZonas(); pintaVideos(); pintaInstagram(); pintaContacto();
  }
  const arriba = $("arriba");
  arriba.onclick = () => { scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "instant" : "smooth" }); $("marca").focus({ preventScroll: true }); };
  const alBajar = () => arriba.hidden = scrollY < 300;
  addEventListener("scroll", alBajar, { passive: true }); alBajar();

  $("marca").textContent = D.nombre;
  if (D.portada) $("fotoPortada").src = D.portada;
  $("idiomas").replaceChildren(...L.map(l => nuevo("button", { type: "button", lang: l, textContent: NOMBRE_IDIOMA[l], onclick: () => { idioma = l; memoria.guarda("idioma", l); pinta(); } })));
  $("monedas").replaceChildren(...["EUR", "GBP", "USD", "CLP"].filter(m => monedas.includes(m)).map(m => nuevo("button", { type: "button", textContent: m, onclick: () => { moneda = m; memoria.guarda("moneda", m); pintaPrecio(); } })));
  pinta();

  // Tipo de cambio del día. Si no responde, quedan los valores de datos.js.
  fetch("https://open.er-api.com/v6/latest/USD").then(r => r.json()).then(r => {
    if (r.result !== "success" || !monedas.every(m => r.rates[m] > 0)) return;
    monedas.forEach(m => tasas[m] = r.rates[m]);
    fechaTasas.valor = new Date(r.time_last_update_unix * 1000).toISOString().slice(0, 10); fechaTasas.enVivo = true; pintaPrecio();
  }).catch(() => {});

  // Ficha para buscadores
  document.head.append(nuevo("script", { type: "application/ld+json", textContent: JSON.stringify({ "@context": "https://schema.org", "@type": "Vehicle", name: T.modelo[0], brand: "Mercedes-Benz", model: "Sprinter 316 CDI", vehicleModelDate: "2018", fuelType: "Diesel", mileageFromOdometer: { "@type": "QuantitativeValue", value: 45500, unitCode: "KMT" }, offers: { "@type": "Offer", price: D.precio, priceCurrency: D.monedaPrecio, itemCondition: "https://schema.org/UsedCondition" } }) }));
}
