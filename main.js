/* Lógica de la página. Para cambiar contenido usa config.js e i18n.js. */
(() => {
  const C = window.CONFIG;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- Idioma ---------- */
  // ?lang=es o ?lang=en fuerza el idioma para poder revisarlo.
  const forced = new URLSearchParams(location.search).get("lang");
  const lang = (forced || navigator.language || "en").toLowerCase().startsWith("es") ? "es" : "en";
  const T = window.I18N[lang];
  const t = (path) => path.split(".").reduce((o, k) => o?.[k], T) ?? `[${path}]`;

  document.documentElement.lang = lang;
  document.title = T.meta.titulo;
  const meta = (sel, v) => $(sel).setAttribute("content", v);
  meta('meta[name="description"]', T.meta.descripcion);
  meta('meta[property="og:title"]', T.meta.titulo);
  meta('meta[property="og:description"]', T.meta.descripcion);
  meta('meta[property="og:locale"]', T.meta.locale);
  $$("[data-t]").forEach((e) => (e.textContent = t(e.dataset.t)));
  $$("[data-t-aria]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.tAria)));
  $$("[data-t-title]").forEach((e) => (e.title = t(e.dataset.tTitle)));
  $$("[data-t-ph]").forEach((e) => (e.placeholder = t(e.dataset.tPh)));

  /* ---------- Utilidades ---------- */
  const el = (tag, props = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (v == null || v === false) continue;
      if (k === "class") n.className = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? "" : v);
    }
    n.append(...kids.filter((k) => k != null && k !== false));
    return n;
  };
  const icon = (id) => {
    const ns = "http://www.w3.org/2000/svg";
    const s = document.createElementNS(ns, "svg");
    const u = document.createElementNS(ns, "use");
    u.setAttribute("href", `#i-${id}`);
    s.append(u);
    return s;
  };
  const dep = (id) => T.departamentos[id];
  const video = (id) => C.videos.find((v) => v.id === id);

  // Sin número de WhatsApp, el mismo mensaje sale por correo.
  const chatUrl = (msg) =>
    C.contacto.whatsapp
      ? `https://wa.me/${C.contacto.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(msg)}`
      : `mailto:${C.contacto.correo}?subject=${encodeURIComponent(T.contacto.asunto)}&body=${encodeURIComponent(msg)}`;
  const setChat = (a, msg) => {
    a.href = chatUrl(msg);
    if (C.contacto.whatsapp) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
    return a;
  };
  $$('[data-wa="general"]').forEach((a) => setChat(a, T.contacto.general));

  /* ---------- Reproducción ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const canHover = matchMedia("(hover: hover) and (pointer: fine)");
  let paused = reduce.matches || !!navigator.connection?.saveData;
  const visible = new Set();

  const play = (v) => {
    if (!v.getAttribute("src")) v.src = v.dataset.src;
    v.play().catch(() => {}); // el navegador puede bloquearlo: queda el poster
  };
  const wants = (v) => !paused && visible.has(v) && !$("#visor").open && (v.dataset.mode === "auto" || !canHover.matches);
  const sync = (v) => (wants(v) ? play(v) : v.pause());
  const syncAll = () => loops.forEach(sync);
  const loops = new Set();

  const posters = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.poster = e.target.dataset.poster;
    posters.unobserve(e.target);
  }), { rootMargin: "400px" });
  const onScreen = new IntersectionObserver((es) => es.forEach((e) => {
    e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
    sync(e.target);
  }), { threshold: 0.5 });

  const watch = (v) => { loops.add(v); posters.observe(v); onScreen.observe(v); return v; };
  // mode "auto": se mueve al verse. mode "hover": con el cursor, o al verse en pantallas táctiles.
  const loop = (src, poster, mode) => {
    const v = el("video", { loop: true, playsinline: true, preload: "none", "aria-hidden": "true", tabindex: "-1", "data-src": src, "data-poster": poster, "data-mode": mode });
    v.muted = true;
    return watch(v);
  };

  const hero = $("#hero-video");
  const narrow = matchMedia("(max-width: 700px)").matches;
  hero.muted = true;
  hero.poster = `assets/img/hero${narrow ? "-movil" : ""}.webp`;
  Object.assign(hero.dataset, { src: `assets/video/hero${narrow ? "-movil" : ""}.mp4`, poster: hero.poster, mode: "auto" });
  watch(hero);

  const pauseBtn = $("#pause");
  const paintPause = () => {
    pauseBtn.setAttribute("aria-label", paused ? T.hero.reanudar : T.hero.pausar);
    $("use", pauseBtn).setAttribute("href", paused ? "#i-play" : "#i-pause");
  };
  pauseBtn.addEventListener("click", () => { paused = !paused; paintPause(); syncAll(); });
  reduce.addEventListener("change", () => { paused = reduce.matches; paintPause(); syncAll(); });
  paintPause();

  /* ---------- Visor ---------- */
  const visor = $("#visor");
  const open = (v) => {
    visor.setAttribute("aria-label", T.videos[v.id]);
    setChat($("#visor-wa"), dep(v.departamento).mensaje);
    visor.showModal();
    visor.focus(); // si no, el foco empieza en la X
    syncAll();
    JaraPlayer.load(v.completo, v.poster);
  };
  visor.addEventListener("close", () => { JaraPlayer.unload(); syncAll(); });
  visor.addEventListener("click", (e) => e.target === visor && visor.close());
  $("#hero-ad").addEventListener("click", () => open(video(C.portada)));
  $("#cerrar").addEventListener("click", () => visor.close());

  /* ---------- Tarjetas de video ---------- */
  const tags = (v) => el("span", { class: "tags" },
    el("span", { class: "tag" }, dep(v.departamento).nombre),
    v.concepto && el("span", { class: "tag dim" }, T.trabajos.concepto));

  const card = (v, mode) => {
    const clip = loop(v.loop, v.poster, mode);
    const b = el("button", { class: "card", type: "button", "data-dep": v.departamento, "aria-label": `${T.trabajos.ver}: ${T.videos[v.id]}`, onclick: () => open(v) },
      el("span", { class: "frame" }, clip, tags(v), el("span", { class: "time" }, v.duracion), el("span", { class: "playmark" }, icon("play"))));
    if (mode === "hover") {
      b.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && !paused && play(clip));
      b.addEventListener("pointerleave", (e) => e.pointerType === "mouse" && clip.pause());
      b.addEventListener("focus", () => !paused && b.matches(":focus-visible") && play(clip));
      b.addEventListener("blur", () => canHover.matches && clip.pause());
    }
    return b;
  };

  const rail = $("#rail");
  rail.append(...C.videos.map((v) => card(v, "auto")));
  $$("[data-move]").forEach((b) => b.addEventListener("click", () =>
    rail.scrollBy({ left: b.dataset.move * (rail.firstElementChild.offsetWidth + 20), behavior: reduce.matches ? "auto" : "smooth" })));

  $("#grid").append(...C.videos.map((v) => card(v, "hover")));

  /* ---------- Filtros ---------- */
  const chips = (box, items, onpick) => {
    const bs = items.map(([id, name]) => el("button", { class: "chip", type: "button", onclick: () => pick(id) }, name));
    const pick = (id) => {
      bs.forEach((b, i) => b.setAttribute("aria-pressed", String(items[i][0] === id)));
      onpick(id);
    };
    box.append(...bs);
    pick(items[0][0]);
  };
  const deps = C.departamentos.map((d) => [d.id, dep(d.id).nombre]);
  chips($("#filtros"), [["", T.trabajos.todo], ...deps], (id) =>
    $$("#grid .card").forEach((c) => (c.hidden = !!id && c.dataset.dep !== id)));

  /* ---------- Herramientas ---------- */
  $("#tools").append(...C.herramientas.map((h) =>
    el("li", {}, loop(h.loop, h.poster, "auto"), el("strong", { class: "display" }, h.nombre))));

  /* ---------- Departamentos: menú y bloques ---------- */
  const poster = (src) => el("img", { src, alt: "", loading: "lazy", width: 320, height: 180 });
  $("#mega").append(...C.departamentos.map((d) =>
    el("a", { href: `#dep-${d.id}` }, poster(video(d.principal).poster), el("strong", {}, dep(d.id).nombre), el("span", {}, dep(d.id).corto))));

  $("#deps").append(...C.departamentos.map((d) => {
    const x = dep(d.id);
    const a = video(d.principal);
    const b = video(d.lateral.video);
    const watchBtn = (v) => el("button", { class: "btn white", type: "button", onclick: () => open(v), "aria-label": `${T.trabajos.ver}: ${T.videos[v.id]}` }, icon("play"), T.trabajos.ver);
    return el("article", { class: "dep", id: `dep-${d.id}` },
      el("div", { class: "dep-main" },
        loop(a.loop, a.poster, "auto"),
        el("div", { class: "dep-copy" },
          el("h3", { class: "display" }, x.nombre),
          el("p", {}, x.texto),
          el("div", { class: "row" }, watchBtn(a), setChat(el("a", { class: "btn ghost" }, icon("chat"), x.cta), x.mensaje)))),
      el("div", { class: "dep-side" },
        loop(d.lateral.loop || b.loop, d.lateral.poster || b.poster, "auto"),
        el("div", { class: "dep-copy" },
          el("div", { class: "row" }, watchBtn(b)))));
  }));

  /* ---------- Pasos, YouTube, redes ---------- */
  const P = C.proceso;
  const still = (src, cls) => el("img", { src, alt: "", loading: "lazy", class: cls });
  const scene = (id, media, extra) => el("article", { class: `scene ${id}` }, ...media,
    el("div", { class: "scene-copy" }, el("div", {}, el("h3", {}, T.pasos[id][0]), el("p", {}, T.pasos[id][1])), extra));
  $("#pasos").append(
    scene("producto", [still(P.producto)]),
    scene("elenco", [el("div", { class: "cast" }, ...P.elenco.map((s) => still(s)))]),
    scene("locacion", [still(P.locacion)]),
    scene("tomas", [loop(P.tomas.loop, P.tomas.poster, "auto")]),
    scene("edicion", [el("div", { class: "timeline" }, still(P.montaje), still(P.audio, "wave"), el("i", {}))],
      el("button", { class: "btn white", type: "button", "aria-label": `${T.trabajos.ver}: ${T.videos[P.video]}`, onclick: () => open(video(P.video)) }, icon("play"), T.trabajos.ver)));

  // Solo enlaces https: un "javascript:" pegado por error en config.js no llega a la página.
  const ext = (url, name, cls) => /^https:\/\//i.test(url) && el("a", { href: url, target: "_blank", rel: "noopener noreferrer", class: cls }, name);
  const ig = C.redes.find((r) => r.nombre === "Instagram" && r.url);
  $("#yt").append(...(C.youtube.length
    ? C.youtube.map((y) => ext(y.url, y.titulo, "btn ghost")).filter(Boolean)
    : [el("span", { class: "pill" }, T.youtube.pronto), ig && ext(ig.url, T.youtube.seguir, "link")].filter(Boolean)));
  $("#redes").append(...C.redes.filter((r) => r.url).map((r) => ext(r.url, r.nombre)).filter(Boolean));
  const col = (title, ...links) => el("div", {}, el("h2", {}, title), ...links);
  const to = (href, name) => el("a", { href }, name);
  $("#foot-cols").append(
    col(T.departamentos.titulo, ...C.departamentos.map((d) => to(`#dep-${d.id}`, dep(d.id).nombre))),
    col(T.pie.pagina, to("#trabajos", T.nav.trabajos), to("#proceso", T.nav.proceso), to("#contacto", T.contacto.titulo)),
    col(T.pie.contacto, setChat(el("a", {}, "WhatsApp"), T.contacto.general), to(`mailto:${C.contacto.correo}`, T.pie.correo)));
  $("#derechos").textContent = `© ${new Date().getFullYear()} JaraVFX. ${T.pie.derechos}`;
  $("#mail").textContent = C.contacto.correo;
  $("#mail").href = `mailto:${C.contacto.correo}`;

  /* ---------- Tildes en Chorus ---------- */
  // La fuente trae Á É Í Ó Ú, pero las dibuja sin tilde. El CSS pinta la tilde sobre .ac
  $$(".display").forEach((h) => {
    const text = h.textContent;
    if (!/[áéíóú]/i.test(text)) return;
    h.setAttribute("aria-label", text);
    h.replaceChildren(...text.split(/([áéíóú])/i).map((s) => (/^[áéíóú]$/i.test(s) ? el("span", { class: "ac" }, s) : s)));
  });

  /* ---------- Contacto ---------- */
  const fan = [...C.videos.map((v) => v.poster), "assets/img/sunflower-vertical.webp"].slice(0, 5);
  $("#fan").append(...fan.map(poster));

  let tipo = deps[0][0];
  chips($("#tipos"), deps, (id) => (tipo = id));
  $("#composer").addEventListener("submit", (e) => {
    e.preventDefault();
    // Fuera caracteres de control e invisibles; después encodeURIComponent protege el enlace.
    const idea = $("#idea").value.replace(/[^\P{C}\n\u200D]/gu, "").trim().slice(0, 600).replace(/\p{Cs}/gu, "");
    const url = chatUrl(dep(tipo).mensaje + (idea ? `\n\n${idea}` : ""));
    C.contacto.whatsapp ? window.open(url, "_blank", "noopener,noreferrer") : (location.href = url);
  });

  /* ---------- Menú ---------- */
  const burger = $("#burger");
  const menu = (on) => { burger.setAttribute("aria-expanded", String(on)); document.body.classList.toggle("menu-open", on); };
  burger.addEventListener("click", () => menu(burger.getAttribute("aria-expanded") !== "true"));
  $("#nav").addEventListener("click", (e) => e.target.closest("a") && (menu(false), document.activeElement.blur()));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (document.body.classList.contains("menu-open")) { menu(false); burger.focus(); }
    else if (document.activeElement.closest?.(".drop")) document.activeElement.blur();
  });

  // Los bloques se crean con JS: si la url trae #seccion, hay que ir después.
  if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

  /* ---------- Aviso de pendientes, solo al revisar en tu computador ---------- */
  if (["localhost", "127.0.0.1", ""].includes(location.hostname)) {
    const falta = [
      !C.contacto.whatsapp && "número de WhatsApp (los botones abren un correo)",
      ...C.redes.filter((r) => !r.url).map((r) => `enlace de ${r.nombre}`),
      !C.youtube.length && "videos de YouTube",
    ].filter(Boolean);
    if (falta.length) {
      $("#review").textContent = `PENDIENTE en config.js: ${falta.join(", ")}. Este aviso no sale en la web publicada.`;
      $("#review").hidden = false;
    }
  }
})();
