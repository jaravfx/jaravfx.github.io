/* Reproductor propio. main.js lo abre con JaraPlayer.load(archivo, poster) y lo cierra con JaraPlayer.unload(). */
window.JaraPlayer = (() => {
  const box = document.querySelector("#player");
  const $ = (s) => box.querySelector(s);
  const v = $("#visor-video"), seek = $("#pl-seek"), vol = $("#pl-vol"), speed = $("#pl-speed"), rate = $("#pl-rate");
  const preview = $("#pl-preview"), pv = $("#pl-preview video"), track = $(".pl-track");
  const touch = matchMedia("(hover: none)");
  const say = (b, key) => b.setAttribute("aria-label", window.I18N[document.documentElement.lang].reproductor[key]);
  const clock = (s) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
  let src = "", left = false, dragging = false, timer;

  /* Los controles se esconden solos mientras el video corre */
  const busy = () => v.paused || dragging || !rate.hidden || box.querySelector(".pl-bar:hover") || box.querySelector(".pl-bar :focus-visible");
  const hide = () => (busy() ? wake() : box.classList.add("idle"));
  const wake = () => { box.classList.remove("idle"); clearTimeout(timer); timer = setTimeout(hide, 2200); };

  const paint = () => {
    const d = v.duration || 0, now = dragging ? +seek.value : v.currentTime;
    box.style.setProperty("--p", d ? (now / d) * 100 : 0);
    if (!dragging) seek.value = now;
    $("time").textContent = `${left ? "-" + clock(d - now) : clock(now)} / ${clock(d)}`;
    seek.setAttribute("aria-valuetext", `${clock(now)} / ${clock(d)}`);
    let end = 0;
    for (let i = 0; i < v.buffered.length; i++) if (v.buffered.start(i) <= now + 0.1) end = Math.max(end, v.buffered.end(i));
    box.style.setProperty("--b", d ? (end / d) * 100 : 0);
  };
  const loop = () => { paint(); if (!v.paused && !v.ended) requestAnimationFrame(loop); };
  const toggle = () => (v.paused ? v.play().catch(() => {}) : v.pause());
  const state = () => { box.classList.toggle("playing", !v.paused); say($("#pl-play"), v.paused ? "reproducir" : "pausar"); wake(); };

  v.addEventListener("play", () => { state(); loop(); });
  v.addEventListener("pause", () => { state(); paint(); });
  v.addEventListener("loadedmetadata", () => { seek.max = v.duration; paint(); });
  ["progress", "seeked", "timeupdate"].forEach((e) => v.addEventListener(e, paint));
  ["waiting", "seeking"].forEach((e) => v.addEventListener(e, () => box.classList.add("loading")));
  ["playing", "canplay", "seeked", "error", "emptied"].forEach((e) => v.addEventListener(e, () => box.classList.remove("loading")));

  /* Con cursor, el clic pausa. En pantalla táctil, el toque muestra u oculta los controles. */
  v.addEventListener("click", () => {
    if (!rate.hidden) return menu(false);
    if (!touch.matches) return toggle();
    if (box.classList.contains("idle")) wake(); else if (!v.paused) box.classList.add("idle");
  });
  v.addEventListener("dblclick", () => !touch.matches && full());
  box.addEventListener("pointermove", (e) => e.pointerType === "mouse" && wake());
  box.addEventListener("focusin", wake);
  $("#pl-play").addEventListener("click", toggle);

  /* Barra y vista previa */
  const peek = (x) => {
    const r = track.getBoundingClientRect(), k = Math.min(1, Math.max(0, (x - r.left) / r.width));
    if (!v.duration) return;
    if (!pv.getAttribute("src")) pv.src = src;
    preview.hidden = false;
    const w = preview.offsetWidth;
    preview.style.left = `${Math.min(r.width - w, Math.max(0, k * r.width - w / 2))}px`;
    $("#pl-preview span").textContent = clock(k * v.duration);
    preview.want = k * v.duration;
    if (!pv.seeking && pv.readyState) pv.currentTime = preview.want;
  };
  // Al terminar un salto va al último punto pedido, así no se acumulan.
  const chase = () => { if (!preview.hidden && Math.abs(pv.currentTime - preview.want) > 0.3) pv.currentTime = preview.want; };
  pv.addEventListener("seeked", chase);
  pv.addEventListener("loadedmetadata", chase);
  track.addEventListener("pointermove", (e) => (e.pointerType === "mouse" || dragging) && peek(e.clientX));
  track.addEventListener("pointerleave", () => !dragging && (preview.hidden = true));
  seek.addEventListener("pointerdown", (e) => { dragging = true; peek(e.clientX); });
  const drop = () => { if (!dragging) return; dragging = false; preview.hidden = true; v.currentTime = +seek.value; paint(); };
  seek.addEventListener("input", () => (dragging ? paint() : (v.currentTime = +seek.value)));
  ["pointerup", "pointercancel"].forEach((e) => addEventListener(e, drop));

  /* Velocidad */
  const menu = (on) => { rate.hidden = !on; $("#pl-rate-btn").setAttribute("aria-expanded", on); if (on) speed.focus({ focusVisible: false }); wake(); };
  const setRate = (r) => {
    v.playbackRate = speed.value = r;
    speed.style.setProperty("--v", ((r - 0.25) / 1.5) * 100);
    $("#pl-rate-btn").textContent = `${r}×`;
    rate.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", +b.value === +r));
  };
  for (let r = 0.25; r <= 1.75; r += 0.25) {
    const b = document.createElement("button");
    b.type = "button"; b.value = r; b.textContent = r; b.tabIndex = -1;
    b.addEventListener("click", () => setRate(r));
    $(".pl-steps").append(b);
  }
  speed.addEventListener("input", () => setRate(+speed.value));
  $("#pl-rate-btn").addEventListener("click", () => menu(rate.hidden));
  box.addEventListener("pointerdown", (e) => !rate.hidden && e.target !== v && !e.target.closest("#pl-rate, #pl-rate-btn") && menu(false));

  /* Volumen */
  const sound = () => {
    const off = v.muted || !v.volume;
    box.classList.toggle("muted", off);
    vol.value = off ? 0 : v.volume;
    vol.style.setProperty("--v", vol.value * 100);
    say($("#pl-mute"), off ? "activarSonido" : "silenciar");
  };
  const mute = () => { if (v.muted || !v.volume) { v.muted = false; v.volume ||= 1; } else v.muted = true; };
  v.addEventListener("volumechange", sound);
  vol.addEventListener("input", () => { v.muted = false; v.volume = +vol.value; });
  $("#pl-mute").addEventListener("click", mute);

  $("#pl-time").addEventListener("click", () => { left = !left; paint(); });

  /* Pantalla completa. El iPhone solo la permite con su propio reproductor. */
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
    else v.webkitEnterFullscreen?.();
  };
  $("#pl-full").addEventListener("click", full);
  document.addEventListener("fullscreenchange", () => {
    const on = document.fullscreenElement === box;
    box.classList.toggle("full", on);
    say($("#pl-full"), on ? "salirCompleta" : "completa");
  });

  /* Teclado */
  const dialog = box.closest("dialog");
  dialog.addEventListener("cancel", (e) => { if (!rate.hidden) { e.preventDefault(); menu(false); $("#pl-rate-btn").focus(); } });
  dialog.addEventListener("keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key.toLowerCase(), range = e.target.type === "range" && e.target !== seek;
    const jump = { arrowleft: -5, arrowright: 5 }[k];
    if (jump && !range) v.currentTime = Math.min(v.duration || 0, Math.max(0, v.currentTime + jump));
    else if (k === "k" || (k === " " && !e.target.closest("button, a"))) toggle();
    else if (k === "m") mute();
    else if (k === "f") full();
    else return;
    e.preventDefault(); wake();
  });

  return {
    load(file, poster) {
      src = file; v.poster = poster; v.src = file;
      pv.removeAttribute("src"); preview.hidden = true; menu(false); setRate(1); sound(); say($("#pl-full"), "completa"); state(); paint();
      v.play().catch(() => {});
    },
    unload() {
      clearTimeout(timer); v.pause();
      [v, pv].forEach((x) => { x.removeAttribute("src"); x.load(); });
    },
  };
})();
