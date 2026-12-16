// Grand Theft Opus — the screenshot magnifier. Opens on this screen only (nothing is sent to the game),
// 100–300 %, drag to move, trackpad pinch / ctrl-wheel / two-finger touch, +/− buttons and keys, numbered
// markers that stay on their spot, and tap-a-marker to zoom straight to it. While it's open, keys and clicks
// can't reach the game controls, so zooming never advances the game.
(function () {
"use strict";
const G = window.GTO, C = window.GTO_CONTENT, E = G.esc;
const MAXZ = 3, MINZ = 1;
let Z = null; // {src, w, h, marks, s0, z, tx, ty, el, port, cont, mk, srcEl, timer}

function marksFor(src, root) {
  // Teaching slide marks come from the content, so they stay exact at every zoom.
  for (const D of Object.values(C.teach)) for (const sl of D.slides) if (sl.img === src && sl.marks && root && root.closest && root.closest(".teach")) {
    const t = root.closest(".teach").querySelector(".tside .qbig"); if (!t || t.textContent.trim() === String(sl.title).trim()) return sl.marks;
  }
  return [];
}
function fit() { const r = Z.port.getBoundingClientRect(); Z.pw = r.width; Z.ph = r.height; Z.s0 = Math.min(r.width / Z.w, r.height / Z.h); }
function clamp() {
  const s = Z.s0 * Z.z, W = Z.w * s, H = Z.h * s;
  Z.tx = W <= Z.pw ? (Z.pw - W) / 2 : Math.min(0, Math.max(Z.pw - W, Z.tx));
  Z.ty = H <= Z.ph ? (Z.ph - H) / 2 : Math.min(0, Math.max(Z.ph - H, Z.ty));
}
function apply(anim) {
  clamp(); const s = Z.s0 * Z.z;
  Z.cont.style.transition = anim ? "transform .35s ease" : "none";
  Z.cont.style.transform = `translate(${Z.tx}px,${Z.ty}px) scale(${s})`;
  Z.mk.style.transition = anim ? "transform .35s ease" : "none";
  Z.mk.querySelectorAll("[data-zm]").forEach(b => { const m = Z.marks[+b.dataset.zm]; b.style.left = (Z.tx + m.x * s) + "px"; b.style.top = (Z.ty + m.y * s) + "px"; });
  Z.el.querySelector("#zvpct").textContent = Math.round(Z.z * 100) + "%";
  Z.el.querySelector("#zvminus").disabled = Z.z <= MINZ + .001; Z.el.querySelector("#zvplus").disabled = Z.z >= MAXZ - .001;
}
// Zoom to z, keeping the screen point (px, py) still.
function zoomAt(z, px, py, anim) {
  z = Math.max(MINZ, Math.min(MAXZ, z)); if (px == null) { px = Z.pw / 2; py = Z.ph / 2; }
  const s1 = Z.s0 * Z.z, s2 = Z.s0 * z; Z.tx = px - (px - Z.tx) * s2 / s1; Z.ty = py - (py - Z.ty) * s2 / s1; Z.z = z; apply(anim);
}
function focusMark(i) {
  const m = Z.marks[i]; if (!m) return; Z.z = 2.5; const s = Z.s0 * Z.z; Z.tx = Z.pw / 2 - m.x * s; Z.ty = Z.ph / 2 - m.y * s; apply(true);
  Z.el.querySelectorAll("[data-zl]").forEach(b => b.classList.toggle("on", +b.dataset.zl === i));
}
function close() {
  if (!Z) return; clearInterval(Z.timer); window.removeEventListener("keydown", Z.keys, true); window.removeEventListener("resize", Z.resize);
  Z.el.remove(); document.body.classList.remove("zvopen"); Z = null;
}
G.zoomOpen = (img, markIndex) => {
  close();
  const src = img.getAttribute("src"), [w, h] = [img.naturalWidth || G.dims(src)[0], img.naturalHeight || G.dims(src)[1]], marks = marksFor(src, img);
  const el = document.createElement("div"); el.className = "zv"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", "Screenshot magnifier");
  el.innerHTML = `<div class="zvbar"><b>🔍 Magnifier</b><span class="dim zvtip">Drag to move · pinch, scroll with Ctrl, or +/− to zoom · only on your screen</span>
      <div class="zvctl"><button class="zvb" id="zvminus" title="Zoom out (−)">−</button><span id="zvpct">100%</span><button class="zvb" id="zvplus" title="Zoom in (+)">+</button>
      <button class="zvb" id="zvreset" title="Back to 100% (0)">Reset</button><button class="zvb zvx" id="zvclose" title="Close (Esc)">✕ Close</button></div></div>
    <div class="zvport" id="zvport"><div class="zvcont" id="zvcont" style="width:${w}px;height:${h}px"><img src="${E(src)}" alt="" draggable="false" style="width:${w}px;height:${h}px">${G.dateSpans ? G.dateSpans(src) : ""}</div>
      <div class="zvmk" id="zvmk">${marks.map((m, i) => `<button class="mk zvm" data-zm="${i}" title="${E(m.t)}">${m.n}</button>`).join("")}</div></div>
    ${marks.length ? `<div class="zvlist">${marks.map((m, i) => `<button data-zl="${i}"><span class="mk s">${m.n}</span>${E(m.t)}</button>`).join("")}<button data-zl="-1" class="zvall">Whole screen</button></div>` : ""}`;
  document.body.appendChild(el); document.body.classList.add("zvopen");
  Z = { src, w, h, marks, z: 1, tx: 0, ty: 0, el, srcEl: img, port: el.querySelector("#zvport"), cont: el.querySelector("#zvcont"), mk: el.querySelector("#zvmk") };
  fit(); apply(false);
  const $ = id => el.querySelector("#" + id);
  $("zvplus").onclick = () => zoomAt(Z.z + .5, null, null, true); $("zvminus").onclick = () => zoomAt(Z.z - .5, null, null, true);
  $("zvreset").onclick = () => { Z.z = 1; apply(true); el.querySelectorAll("[data-zl]").forEach(b => b.classList.remove("on")); };
  $("zvclose").onclick = close;
  el.querySelectorAll("[data-zm],[data-zl]").forEach(b => b.onclick = e => { e.stopPropagation(); const i = +(b.dataset.zm ?? b.dataset.zl); if (i < 0) $("zvreset").onclick(); else focusMark(i); });
  // Drag to pan (mouse, pen or one finger); two fingers pinch.
  const port = Z.port, pts = new Map(); let last = null, pinch = null;
  port.addEventListener("pointerdown", e => { if (e.target.closest("[data-zm]")) return; port.setPointerCapture(e.pointerId); pts.set(e.pointerId, { x: e.clientX, y: e.clientY }); last = { x: e.clientX, y: e.clientY }; port.classList.add("grab");
    if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z: Z.z }; } });
  port.addEventListener("pointermove", e => { if (!Z || !pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2 && pinch) { const [a, b] = [...pts.values()], r = port.getBoundingClientRect(); zoomAt(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
    Z.tx += e.clientX - last.x; Z.ty += e.clientY - last.y; last = { x: e.clientX, y: e.clientY }; apply(false); });
  const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) port.classList.remove("grab"); const p = [...pts.values()][0]; if (p) last = p; };
  port.addEventListener("pointerup", up); port.addEventListener("pointercancel", up);
  // Trackpad pinch arrives as Ctrl+wheel (Chrome, Edge, Firefox; Safari on recent macOS); a plain two-finger scroll pans.
  port.addEventListener("wheel", e => { e.preventDefault(); const r = port.getBoundingClientRect();
    if (e.ctrlKey || e.metaKey) zoomAt(Z.z * Math.exp(-e.deltaY * .01), e.clientX - r.left, e.clientY - r.top); else { Z.tx -= e.deltaX; Z.ty -= e.deltaY; apply(false); } }, { passive: false });
  // Safari's own pinch events.
  let g0 = 1; port.addEventListener("gesturestart", e => { e.preventDefault(); g0 = Z.z; });
  port.addEventListener("gesturechange", e => { e.preventDefault(); const r = port.getBoundingClientRect(); zoomAt(g0 * e.scale, (e.clientX || r.left + Z.pw / 2) - r.left, (e.clientY || r.top + Z.ph / 2) - r.top); });
  port.addEventListener("gestureend", e => e.preventDefault());
  port.addEventListener("dblclick", e => { const r = port.getBoundingClientRect(); zoomAt(Z.z >= MAXZ - .01 ? 1 : Z.z + 1, e.clientX - r.left, e.clientY - r.top, true); });
  // Keys stay inside the magnifier: arrows and space never reach the game.
  Z.keys = e => { if (!Z) return; const k = e.key; e.stopImmediatePropagation();
    if (k === "Escape") close(); else if (k === "+" || k === "=") zoomAt(Z.z + .5, null, null, true); else if (k === "-" || k === "_") zoomAt(Z.z - .5, null, null, true); else if (k === "0") $("zvreset").onclick();
    else if (k.startsWith("Arrow")) { Z.tx += k === "ArrowLeft" ? 80 : k === "ArrowRight" ? -80 : 0; Z.ty += k === "ArrowUp" ? 80 : k === "ArrowDown" ? -80 : 0; apply(true); }
    else if (/^[1-9]$/.test(k)) focusMark(Z.marks.findIndex(m => String(m.n) === k));
    else return; e.preventDefault(); };
  window.addEventListener("keydown", Z.keys, true);
  Z.resize = () => { if (!Z) return; const c = { x: (Z.pw / 2 - Z.tx) / (Z.s0 * Z.z), y: (Z.ph / 2 - Z.ty) / (Z.s0 * Z.z) }; fit(); const s = Z.s0 * Z.z; Z.tx = Z.pw / 2 - c.x * s; Z.ty = Z.ph / 2 - c.y * s; apply(false); };
  window.addEventListener("resize", Z.resize);
  // If the game moves on (the slide changes underneath), the magnifier closes by itself.
  Z.timer = setInterval(() => { if (Z && !Z.srcEl.isConnected) close(); }, 400);
  if (markIndex != null && markIndex >= 0) setTimeout(() => focusMark(markIndex), 30);
  el.querySelector("#zvclose").focus();
};
G.zoomClose = close;
G.zoomIsOpen = () => !!Z;

// Wire every enlargeable screenshot in a freshly drawn view.
G.zoomBind = root => {
  root.querySelectorAll("[data-zoomable], .tshot img, .learn img").forEach(img => { img.onclick = e => { e.stopPropagation(); G.zoomOpen(img); }; img.style.cursor = "zoom-in"; img.title = "Click to magnify"; });
  root.querySelectorAll(".tshot").forEach(sh => {
    const img = sh.querySelector("img"); if (!img) return;
    sh.querySelectorAll(".mk").forEach((m, i) => { m.style.cursor = "zoom-in"; m.style.pointerEvents = "auto"; m.title = "Zoom to this spot"; m.onclick = e => { e.stopPropagation(); G.zoomOpen(img, i); }; });
    const list = sh.closest(".teach") && sh.closest(".teach").querySelectorAll(".mlist li");
    (list || []).forEach((li, i) => { li.style.cursor = "zoom-in"; li.title = "Zoom to this spot"; li.onclick = () => G.zoomOpen(img, i); });
  });
};
})();
