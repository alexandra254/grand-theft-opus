// Grand Theft Opus — game engine. Host tab (#host) runs the game; stage tab (#stage) is the shared screen;
// everyone else is a player. All rewards are fictional 🪙 coins.
(function () {
"use strict";
const C = window.GTO_CONTENT, B = window.GTO_BACKEND;
const P = new URLSearchParams(location.search);
const MODE = location.hash === "#host" ? "host" : location.hash === "#stage" ? "stage" : "player";
const LOCALQ = B.local ? "&local" : "";
let ROOM = (P.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
const app = document.getElementById("app");
const FLOOR = 500, START = 1000;

/* ---------- helpers ---------- */
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const rp = p => `rooms/${ROOM}/${p}`;
const norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
const key = s => norm(s).replace(/ /g, "") || "x";
const ekey = e => [...e].map(c => c.codePointAt(0).toString(16)).join("-");
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
function toast(msg, ms = 2600) { const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), ms); }
const fmt = n => Number(n || 0).toLocaleString();
function words(s) { return new Set(norm(s).split(" ").filter(w => w.length > 2)); }
function similar(a, b) {
  const na = norm(a), nb = norm(b); if (!na || !nb) return false; if (na === nb) return true;
  const A = words(a), Bw = words(b); if (!A.size || !Bw.size) return false;
  let inter = 0; A.forEach(w => Bw.has(w) && inter++); return inter / Math.max(A.size, Bw.size) >= 0.75;
}

/* ---------- sound (synthesised, no files) ---------- */
let AC = null, soundOn = MODE !== "host";
function tone(freqs, dur = 0.25, type = "triangle", vol = 0.12, delay = 0) {
  if (!soundOn) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + delay, g = AC.createGain(); g.connect(AC.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(f => { const o = AC.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + 0.05); });
  } catch (e) {}
}
const SFX = {
  join: () => { tone([660], .12); tone([990], .18, "triangle", .1, .08); },
  coin: () => { tone([1318], .08, "square", .06); tone([1760], .25, "square", .06, .07); },
  tick: () => tone([880], .05, "square", .04),
  reveal: () => { tone([196, 247], .5, "sawtooth", .07); tone([392, 494], .6, "triangle", .1, .18); },
  bad: () => tone([180, 170], .35, "sawtooth", .06),
  dice: () => { for (let i = 0; i < 8; i++) tone([300 + Math.random() * 500], .04, "square", .04, i * .06); },
  fanfare: () => [523, 659, 784, 1047].forEach((f, i) => tone([f, f * 1.5], .35, "triangle", .1, i * .14))
};

/* ---------- timer ---------- */
function remain(S) { if (!S) return 0; if (S.paused) return S.paused; return S.endsAt ? Math.max(0, S.endsAt - B.now()) : 0; }
function timerHTML(S) {
  if (!S || (!S.endsAt && !S.paused)) return "";
  const r = remain(S), pct = S.dur ? Math.max(0, Math.min(100, r / S.dur * 100)) : 0;
  return `<div class="row" style="gap:12px"><div class="timer" style="flex:1"><i style="width:${pct}%"></i></div><b class="disp" style="font-size:26px;min-width:52px;text-align:right">${S.paused ? "II" : Math.ceil(r / 1000)}</b></div>`;
}

/* ---------- Opus City map ---------- */
const ICON = {
  calendar: '<rect x="-12" y="-10" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M-12 -3h24M-6 -14v6M6 -14v6" stroke="currentColor" stroke-width="3"/>',
  person: '<circle cx="0" cy="-5" r="6" fill="currentColor"/><path d="M-11 12c1-8 6-11 11-11s10 3 11 11z" fill="currentColor"/>',
  people: '<circle cx="-6" cy="-5" r="5" fill="currentColor"/><circle cx="7" cy="-4" r="4" fill="currentColor"/><path d="M-15 11c1-7 5-9 9-9s8 2 9 9zM4 11c1-5 3-7 6-7s6 2 7 7z" fill="currentColor"/>',
  gear: '<circle r="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M0 -14v5M0 9v5M-14 0h5M9 0h5M-10 -10l4 4M6 6l4 4M-10 10l4-4M6 -6l4-4" stroke="currentColor" stroke-width="4"/>',
  chart: '<path d="M-11 12V2M-3 12V-8M5 12V-2M13 12V-12" stroke="currentColor" stroke-width="5"/>',
  grid: '<rect x="-12" y="-12" width="10" height="10" fill="currentColor"/><rect x="2" y="-12" width="10" height="10" fill="currentColor"/><rect x="-12" y="2" width="10" height="10" fill="currentColor"/><rect x="2" y="2" width="10" height="10" fill="currentColor"/>'
};
function mapSVG(active) {
  const D = C.districts, H = 560, ay = i => 120 + i * 70;
  const ai = D.findIndex(d => d.id === active), vault = active === "vault";
  const tgt = ai >= 0 ? ai : (vault ? D.findIndex(d => d.id === "reporting") : -1);
  const cur = tgt >= 0 ? D[tgt] : null;
  const bld = (x, w, h, c) => `<rect x="${x}" y="${470 - h}" width="${w}" height="${h}" fill="${c}"/>` + Array.from({ length: Math.floor(h / 26) }, (_, r) => Array.from({ length: Math.floor(w / 18) }, (_, k) => `<rect x="${x + 6 + k * 18}" y="${470 - h + 10 + r * 26}" width="8" height="12" fill="${(r + k) % 3 ? "#ffd86b" : "#3a2a5c"}" opacity=".8"/>`).join("")).join("");
  return `<svg viewBox="0 0 1000 ${H}" role="img" aria-label="Opus City map">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a4a"/><stop offset=".7" stop-color="#ff6a6a"/><stop offset="1" stop-color="#ffb35c"/></linearGradient></defs>
  <rect width="1000" height="${H}" rx="22" fill="#1a1030"/>
  <rect x="200" y="96" width="780" height="420" rx="16" fill="url(#sky)"/>
  <circle cx="820" cy="300" r="70" fill="#ffd36b" opacity=".85"/>
  ${bld(230, 90, 150, "#2a1846")}${bld(330, 70, 230, "#24143e")}${bld(410, 110, 180, "#2e1a4f")}${bld(530, 80, 280, "#1f1236")}${bld(620, 120, 160, "#2a1846")}${bld(750, 60, 210, "#24143e")}${bld(820, 130, 140, "#2e1a4f")}
  <rect x="200" y="470" width="780" height="46" fill="#120a22"/>
  <text x="590" y="${vault ? 160 : 150}" text-anchor="middle" font-family="Anton" font-size="${vault ? 44 : 50}" fill="#fff" stroke="#1a0f2c" stroke-width="2" paint-order="stroke">${esc(vault ? "McOpusface's Vault" : cur ? cur.name : "Opus City")}</text>
  <text x="590" y="190" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#fff5e8">${esc(vault ? "Top floor of Reporting Tower" : cur ? cur.note : "")}</text>
  <!-- highway = search bar -->
  <rect x="20" y="20" width="960" height="56" rx="14" fill="#2a2140"/>
  <path d="M40 48H960" stroke="#ffc83a" stroke-width="3" stroke-dasharray="22 16"/>
  <rect x="560" y="30" width="300" height="36" rx="10" fill="#fff"/><text x="578" y="54" font-family="Inter" font-size="18" fill="#777">Search highway…</text>
  <text x="40" y="56" font-family="Anton" font-size="22" fill="#ffc83a">OPUS CITY</text>
  <!-- avenue = left menu -->
  <rect x="20" y="96" width="160" height="440" rx="14" fill="#231a36"/>
  ${D.map((d, i) => `<g transform="translate(100 ${ay(i)})" style="color:${i === tgt ? "#140d22" : d.locked ? "#6f6390" : "#fff5e8"}">
    <rect x="-70" y="-28" width="140" height="56" rx="12" fill="${i === tgt ? "#24e3c8" : "#2f2449"}" stroke="${i === tgt ? "#fff" : "#3a2d57"}" stroke-width="2"/>
    <g transform="translate(-42 0)">${ICON[d.icon]}</g>
    <text x="-20" y="-3" font-family="Inter" font-weight="800" font-size="13" fill="currentColor">${esc(d.name.replace(/^The | Downtown| Tower| Plaza/g, ""))}</text>
    <text x="-20" y="14" font-family="Inter" font-size="11" fill="currentColor" opacity=".75">${d.locked ? "🔒 HQ only" : "district " + (i + 1)}</text></g>`).join("")}
  ${tgt >= 0 ? `<g class="car" transform="translate(184 ${ay(tgt)})"><text font-size="34" y="12">🏎️</text></g>` : ""}
  </svg>`;
}

/* =====================================================================
   HOST ENGINE
   ===================================================================== */
async function runHost() {
  const me = await B.init();
  // resume or create a room
  let saved = null; try { saved = localStorage.getItem("gto-host-room"); } catch (e) {}
  if (!ROOM && saved) { const m = await B.get(`rooms/${saved}/meta`); if (m && m.host === me) ROOM = saved; }
  if (!ROOM) {
    const L = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    for (let i = 0; i < 20 && !ROOM; i++) {
      const code = Array.from({ length: 4 }, () => L[rnd(0, L.length - 1)]).join("");
      const m = await B.get(`rooms/${code}/meta`);
      if (!m) { ROOM = code; await B.set(rp("meta"), { host: me, created: B.now() }); }
    }
  }
  try { localStorage.setItem("gto-host-room", ROOM); } catch (e) {}
  const meta = await B.get(rp("meta"));
  if (!meta || meta.host !== me) { app.innerHTML = `<div class="ctl"><h2>Room ${esc(ROOM)} belongs to another host.</h2><a class="btn" href="?${LOCALQ.slice(1)}#host">Start a new room</a></div>`; return; }

  let S = (await B.get(rp("state"))) || { phase: "lobby", step: 0, coins: {}, view: {}, endsAt: 0, dur: 0 };
  let E = (await B.get(`rooms/${ROOM}/private/${me}/engine`)) || { shown: {}, struck: {}, truthHit: {}, opts: {}, awarded: {}, pairs: [], qp: {}, order: [], roomBonus: false };
  let players = {}, inputs = {};
  S.coins = S.coins || {}; S.view = S.view || {};
  E = Object.assign({ shown: {}, struck: {}, truthHit: {}, opts: {}, awarded: {}, pairs: [], qp: {}, order: [], roomBonus: false }, E);
  E.order = Object.values(E.order || {}); E.pairs = Object.values(E.pairs || {});
  let lastS = "", lastE = "";
  const save = () => { const js = JSON.stringify(S), je = JSON.stringify(E); if (js !== lastS) { lastS = js; B.set(rp("state"), S); } if (je !== lastE) { lastE = je; B.set(`rooms/${ROOM}/private/${me}/engine`, E); } };
  const priv = {};
  function note(uid, d, why) { priv[`${uid}/last`] = { d, why, at: B.now() }; }
  function flushPriv() { if (Object.keys(priv).length) { B.update(rp("private"), Object.assign({}, priv)); Object.keys(priv).forEach(k => delete priv[k]); } }
  function add(uid, d, why) {
    if (!players[uid]) return;
    const cur = S.coins[uid] ?? START; const nv = Math.max(FLOOR, cur + d);
    S.coins[uid] = nv; note(uid, nv - cur, why);
  }
  const active = () => Object.keys(players).filter(u => !players[u].left);
  function setTimer(sec) { S.dur = sec * 1000; S.endsAt = B.now() + S.dur; S.paused = 0; }
  function clearTimer() { S.endsAt = 0; S.paused = 0; S.dur = 0; }

  B.on(rp("players"), v => {
    players = v || {};
    Object.keys(players).forEach(u => {
      if (S.coins[u] == null) S.coins[u] = START;
      if (E.qp[u] == null) { E.order.push(u); const i = E.order.length - 1; E.qp[u] = Math.floor(i / 2) % C.quipPrompts.length; B.set(`rooms/${ROOM}/private/${u}/qp`, E.qp[u]); }
    });
    save(); render();
  });
  B.on(rp("inputs"), v => { inputs = v || {}; onInputs(); render(); });

  function goStep(i) {
    if (i >= C.script.length) return;
    S.step = i; clearTimer(); const s = C.script[i];
    if (s.t === "lobby") { S.phase = "lobby"; S.view = {}; }
    if (s.t === "map") {
      const d = rnd(1, 6); S.phase = "map"; S.view = { to: s.to, dice: d, crate: "" };
      if (d <= 2) S.view.crate = "Quiet streets. No crates this time.";
      else if (d <= 4) { S.view.crate = "Coin drop! Everyone +50 🪙"; active().forEach(u => add(u, 50, "Coin drop")); }
      else if (d === 5) { const u = shuffle(active())[0]; if (u) { add(u, 300, "Golden crate!"); S.view.crate = `Golden crate for ${players[u].emoji} ${players[u].name}: +300 🪙`; } }
      else { S.view.crate = "Mystery crates for everyone! Check your phone."; active().forEach(u => add(u, rnd(0, 6) * 50, "Mystery crate")); }
    }
    if (s.t === "bluff") { const q = C.bluffs[s.q]; S.phase = "bluff-write"; S.view = { qi: s.q, q: q.q, n: 0 }; setTimer(50); }
    if (s.t === "majority") { S.phase = "majority"; S.view = { q: C.majority.q, opts: C.majority.options.map(o => o.t), n: 0 }; setTimer(40); }
    if (s.t === "missions") { S.phase = "missions"; S.view = { done: { m1: 0, m2: 0 }, total: active().length, unlocked: false }; setTimer(360); }
    if (s.t === "quip") { buildPairs(); if (!E.pairs.length) return goStep(i + 1); startPair(0); }
    if (s.t === "heist") {
      S.phase = "heist-bonus";
      const ranked = active().sort((a, b) => (S.coins[a] || 0) - (S.coins[b] || 0));
      const n = Math.floor(ranked.length / 3); const lucky = ranked.slice(0, n);
      lucky.forEach(u => add(u, rnd(2, 6) * 50, "Getaway car bonus"));
      S.view = { n: lucky.length };
    }
    if (s.t === "podium") { S.phase = "podium"; S.view = { rev: 0, rank: rankList() }; }
    flushPriv(); save(); render();
  }
  function rankList() { return active().map(u => ({ u, name: players[u].name, emoji: players[u].emoji, c: S.coins[u] || START })).sort((a, b) => b.c - a.c); }

  function onInputs() {
    const ph = S.phase, qi = S.view.qi;
    if (ph === "bluff-write") {
      const q = C.bluffs[qi], re = new RegExp(q.truthRe, "i"); E.truthHit[qi] = E.truthHit[qi] || {};
      Object.entries(inputs).forEach(([u, inp]) => {
        const b = inp && inp["b" + qi]; if (!b) return;
        if (re.test(b) || similar(b, q.truth)) {
          if (!E.truthHit[qi][u]) { E.truthHit[qi][u] = 1; add(u, 150, "Too close to the truth! Write another fake."); }
          else note(u, 0, "Still too close to the truth. Try another fake.");
          B.set(rp(`inputs/${u}/b${qi}`), null);
        }
      });
      S.view.n = active().filter(u => inputs[u] && inputs[u]["b" + qi]).length;
      flushPriv(); save();
      if (S.view.n >= active().length && active().length) next(ph);
    } else if (ph === "bluff-vote") {
      S.view.n = active().filter(u => inputs[u] && inputs[u]["v" + qi]).length; save();
      if (S.view.n >= active().length && active().length) next(ph);
    } else if (ph === "majority") {
      S.view.n = active().filter(u => inputs[u] && inputs[u].mp != null).length; save();
      if (S.view.n >= active().length && active().length) next(ph);
    } else if (ph === "missions") {
      const done = { m1: 0, m2: 0 };
      active().forEach(u => {
        ["m1", "m2"].forEach(m => {
          const v = inputs[u] && inputs[u][m]; if (!v) return; done[m]++;
          const k = u + m; if (E.awarded[k]) return; E.awarded[k] = 1;
          const [, ms, wrong, hints] = String(v).split("|").map(Number);
          let pts = Math.max(200, 400 - 50 * (hints || 0)); if (!wrong && !hints) pts += 150;
          if ((ms || 0) < 4000) pts = 100;
          add(u, pts, (!wrong && !hints) ? "Mission complete — flawless! +150 bonus" : "Mission complete");
        });
      });
      S.view.done = done; S.view.total = active().length;
      if (!E.roomBonus && S.view.total && done.m1 / S.view.total >= 0.75) { E.roomBonus = true; S.view.unlocked = true; active().forEach(u => add(u, 100, "Room unlocked Reporting Tower")); }
      flushPriv(); save();
    } else if (ph === "quip") {
      const i = S.view.i, pr = E.pairs[i]; if (!pr) return;
      const voters = active().filter(u => u !== pr.a && u !== pr.b);
      S.view.n = voters.filter(u => inputs[u] && inputs[u]["qv" + i]).length; save();
      if (voters.length && S.view.n >= voters.length) next(ph);
    } else if (ph === "heist") {
      S.view.n = active().filter(u => inputs[u] && inputs[u].ha != null).length; save();
      if (S.view.n >= active().length && active().length) next(ph);
    }
  }

  function buildOptions() {
    const qi = S.view.qi, q = C.bluffs[qi]; const struck = E.struck[qi] || {};
    const subs = active().map(u => ({ u, t: (inputs[u] && inputs[u]["b" + qi] || "").trim() })).filter(x => x.t && !struck[x.u]);
    const groups = [];
    subs.forEach(s => { const g = groups.find(g => similar(g.t, s.t)); if (g) g.authors.push(s.u); else groups.push({ t: s.t, authors: [s.u] }); });
    groups.forEach(g => g.pri = Math.min(...g.authors.map(a => E.shown[a] || 0)) + Math.random() * .5);
    groups.sort((a, b) => a.pri - b.pri);
    let picked = groups.slice(0, 5);
    shuffle(q.house).forEach(h => { if (picked.length < 3) picked.push({ t: h, authors: [] }); });
    picked.forEach(g => g.authors.forEach(a => E.shown[a] = (E.shown[a] || 0) + 1));
    const all = shuffle([...picked.map(g => ({ t: g.t, authors: g.authors })), { t: q.truth, authors: [], truth: true }]).map((o, i) => Object.assign(o, { id: "o" + i }));
    E.opts[qi] = all;
    const unshown = subs.filter(s => !picked.some(g => g.authors.includes(s.u))).map(s => s.u);
    E.unshown = unshown;
    S.view = { qi, q: q.q, opts: all.map(o => ({ id: o.id, t: o.t })), n: 0 };
    all.forEach(o => o.authors.forEach(a => B.set(`rooms/${ROOM}/private/${a}/own`, qi + ":" + o.id)));
  }
  function scoreBluff() {
    const qi = S.view.qi, opts = E.opts[qi], counts = {}; opts.forEach(o => counts[o.id] = 0);
    const fooledPts = {};
    active().forEach(u => {
      const v = inputs[u] && inputs[u]["v" + qi]; if (!v) return; const o = opts.find(x => x.id === v); if (!o) return;
      counts[o.id]++; const chip = Math.min(3, Math.max(1, Number(inputs[u]["c" + qi]) || 1));
      if (o.truth) add(u, 300 * chip, `Found the truth${chip > 1 ? " ×" + chip : ""}!`);
      else { add(u, -150 * (chip - 1), "Fooled! The truth was elsewhere."); o.authors.forEach(a => { if (a !== u) fooledPts[a] = (fooledPts[a] || 0) + 100; }); }
    });
    Object.entries(fooledPts).forEach(([a, p]) => add(a, Math.min(400, p), `Your fake fooled ${p / 100} ${p === 100 ? "person" : "people"}!`));
    (E.unshown || []).forEach(u => add(u, 50, "Cutting room floor bonus"));
    const order = opts.filter(o => !o.truth).sort((a, b) => counts[a.id] - counts[b.id]).map(o => o.id);
    S.view.counts = counts; S.view.order = order; S.view.truthId = opts.find(o => o.truth).id; S.view.rev = 0;
  }
  function scoreMajority() {
    const n = C.majority.options.length, counts = Array(n).fill(0);
    active().forEach(u => { const f = inputs[u] && inputs[u].mf; if (f != null && f < n) counts[f]++; });
    const max = Math.max(...counts), top = counts.map((c, i) => c === max ? i : -1).filter(i => i >= 0);
    active().forEach(u => {
      const inp = inputs[u] || {}; if (inp.mp == null) return; const chip = Math.min(3, Math.max(1, Number(inp.mc) || 1));
      if (top.includes(Number(inp.mp))) add(u, 250 * chip, `You read the room${chip > 1 ? " ×" + chip : ""}!`); else add(u, -100 * (chip - 1), "The room disagreed.");
    });
    S.view.counts = counts; S.view.top = top;
  }
  function buildPairs() {
    const by = {};
    active().forEach(u => { const t = inputs[u] && inputs[u].qa; if (t) (by[E.qp[u]] = by[E.qp[u]] || []).push({ u, t }); });
    const pairs = []; let hi = 0;
    Object.entries(by).forEach(([p, arr]) => {
      arr = shuffle(arr);
      for (let k = 0; k < arr.length; k += 2) {
        const a = arr[k], b = arr[k + 1] || { u: "house", t: C.quipHouse[hi++ % C.quipHouse.length] };
        pairs.push({ p: Number(p), a: a.u, at: a.t, b: b.u, bt: b.t });
      }
    });
    E.pairs = shuffle(pairs).slice(0, 6);
    E.pairs.forEach((pr, i) => [pr.a, pr.b].forEach(u => { if (u !== "house") B.set(`rooms/${ROOM}/private/${u}/qmine`, i); }));
  }
  function startPair(i) { const pr = E.pairs[i]; S.phase = "quip"; S.view = { i, of: E.pairs.length, prompt: C.quipPrompts[pr.p], a: pr.at, b: pr.bt, n: 0 }; setTimer(20); }
  function scorePair() {
    const i = S.view.i, pr = E.pairs[i]; let a = 0, b = 0;
    active().forEach(u => { const v = inputs[u] && inputs[u]["qv" + i]; if (v === "a") a++; if (v === "b") b++; });
    if (pr.a !== "house") add(pr.a, a * 25 + (a > b ? 200 : a === b ? 100 : 0), a > b ? "Your quip won the face-off!" : "Votes for your quip");
    if (pr.b !== "house") add(pr.b, b * 25 + (b > a ? 200 : a === b ? 100 : 0), b > a ? "Your quip won the face-off!" : "Votes for your quip");
    S.phase = "quip-result"; S.view = Object.assign(S.view, { va: a, vb: b }); clearTimer();
  }
  function scoreHeist() {
    const h = C.heist, counts = h.options.map(() => 0);
    active().forEach(u => {
      const inp = inputs[u] || {}; if (inp.ha == null) return; const a = Number(inp.ha); counts[a] = (counts[a] || 0) + 1;
      const cur = S.coins[u] || START; const w = Math.max(0, Math.min(cur - FLOOR, Math.floor(Number(inp.hw) || 0)));
      if (a === h.answer) add(u, w, w ? "Heist pulled off! Wager doubled." : "Right answer — but you wagered nothing!"); else add(u, -w, w ? "Heist foiled. Wager lost." : "Wrong answer, but you played it safe.");
    });
    S.view = { counts, answer: h.answer, learn: h.learn };
  }

  let lastManual = 0;
  function next(expect) {
    if (expect === "manual") { if (Date.now() - lastManual < 700) return; lastManual = Date.now(); }
    else if (expect && expect !== S.phase) return;
    const ph = S.phase;
    if (ph === "bluff-write") { buildOptions(); S.phase = "bluff-vote"; setTimer(30); }
    else if (ph === "bluff-vote") { scoreBluff(); S.phase = "bluff-reveal"; clearTimer(); }
    else if (ph === "bluff-reveal") { if (S.view.rev < S.view.order.length) S.view.rev++; else { S.phase = "learn"; S.view = Object.assign({}, C.bluffs[S.view.qi].learn); } }
    else if (ph === "majority") { scoreMajority(); S.phase = "majority-reveal"; clearTimer(); }
    else if (ph === "majority-reveal") { const o = C.majority.options[S.view.top[0]]; S.phase = "learn"; S.view = { title: o.t, body: o.learn, tag: "Majority Rules winner" }; }
    else if (ph === "quip") { scorePair(); }
    else if (ph === "quip-result") { if (S.view.i + 1 < E.pairs.length) startPair(S.view.i + 1); else return goStep(S.step + 1); }
    else if (ph === "heist-bonus") { S.phase = "heist"; S.view = { q: C.heist.q, opts: C.heist.options, n: 0 }; setTimer(40); }
    else if (ph === "heist") { scoreHeist(); S.phase = "heist-reveal"; clearTimer(); }
    else if (ph === "podium") { S.view.rev = Math.min((S.view.rev || 0) + 1, 4); }
    else return goStep(S.step + 1);
    flushPriv(); save(); render();
  }
  function togglePause() { if (S.paused) { S.endsAt = B.now() + S.paused; S.paused = 0; } else if (S.endsAt) { S.paused = remain(S); S.endsAt = 0; } save(); render(); }
  function extend() { if (S.paused) S.paused += 30000; else if (S.endsAt) { S.endsAt += 30000; S.dur += 30000; } save(); render(); }

  setInterval(() => {
    if (S.endsAt && !S.paused && B.now() >= S.endsAt && ["bluff-write", "bluff-vote", "majority", "missions", "quip", "heist"].includes(S.phase)) next(S.phase);
    const t = document.getElementById("htimer"); if (t) t.innerHTML = timerHTML(S);
  }, 500);

  const base = location.origin + location.pathname;
  const joinURL = `${base}?room=${ROOM}${LOCALQ}`, stageURL = `${base}?room=${ROOM}${LOCALQ}#stage`;
  function render() {
    const st = C.script[S.step] || {}; const ph = S.phase, qi = S.view.qi;
    const subs = ph === "bluff-write" ? active().map(u => ({ u, t: inputs[u] && inputs[u]["b" + qi] })).filter(x => x.t) : [];
    const struck = (E.struck[qi] || {});
    app.innerHTML = `<div class="ctl grid">
      <div class="row" style="justify-content:space-between"><h1 class="logo" style="font-size:34px">Host controls</h1><span class="pill">Room <b class="disp" style="font-size:22px">${esc(ROOM)}</b></span></div>
      <div class="card grid" style="gap:8px">
        <div class="dim">Share <b>only the Stage window</b> in your meeting. Keep this tab private and open.</div>
        <div class="row"><a class="btn teal" href="${esc(stageURL)}" target="_blank" rel="noopener">Open Stage ↗</a><button class="btn" id="cpy">Copy player link</button><span class="dim" style="font-size:13px;word-break:break-all">${esc(joinURL)}</span></div>
      </div>
      <div class="card grid" style="gap:12px">
        <div class="row" style="justify-content:space-between"><b>Step ${S.step + 1} of ${C.script.length}: ${esc(st.t)} · <span class="dim">${esc(ph)}</span></b><span class="pill">${active().length} players</span></div>
        <div id="htimer">${timerHTML(S)}</div>
        <button class="btn go bigbtn" id="next">${nextLabel()}</button>
        <div class="row"><button class="btn" id="pause">${S.paused ? "Resume" : "Pause"}</button><button class="btn" id="ext">+30 s</button><button class="btn ghost" id="skip">Skip step ⏭</button><button class="btn ghost" id="back">⏮ Back a step</button></div>
      </div>
      ${ph === "bluff-write" ? `<div class="card"><b>Moderation</b> <span class="dim">— strike anything inappropriate before voting. Strikes are silent.</span>
        <table>${subs.map(s => `<tr><td>${esc(players[s.u]?.emoji)} </td><td style="${struck[s.u] ? "text-decoration:line-through;opacity:.5" : ""}">${esc(s.t)}</td><td style="text-align:right"><button class="btn" data-strike="${esc(s.u)}" style="min-height:36px;padding:4px 10px">${struck[s.u] ? "Restore" : "Strike"}</button></td></tr>`).join("") || `<tr><td class="dim">Waiting for fakes…</td></tr>`}</table></div>` : ""}
      ${ph === "lobby" ? `<div class="card"><b>Quip answers in so far:</b> ${active().filter(u => inputs[u] && inputs[u].qa).length} / ${active().length}
        <table>${active().filter(u => inputs[u] && inputs[u].qa).map(u => `<tr><td>${esc(players[u].emoji)}</td><td>${esc(inputs[u].qa)}</td><td style="text-align:right"><button class="btn" data-qstrike="${esc(u)}" style="min-height:36px;padding:4px 10px">Remove</button></td></tr>`).join("")}</table></div>` : ""}
      <div class="card"><b>Players</b><table>${rankList().map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.emoji)} ${esc(r.name)}</td><td class="coin" style="text-align:right">${fmt(r.c)} 🪙</td><td style="text-align:right"><button class="btn ghost" data-kick="${esc(r.u)}" style="min-height:32px;padding:2px 8px;font-size:12px">Remove</button></td></tr>`).join("") || `<tr><td class="dim">Nobody yet.</td></tr>`}</table></div>
      <p class="footnote">Edition: ${esc(C.edition)} · Closing this tab pauses the game; reopen this link to resume.</p></div>`;
    document.getElementById("next").onclick = () => next("manual");
    document.getElementById("pause").onclick = togglePause;
    document.getElementById("ext").onclick = extend;
    document.getElementById("skip").onclick = () => goStep(S.step + 1);
    document.getElementById("back").onclick = () => goStep(Math.max(0, S.step - 1));
    document.getElementById("cpy").onclick = () => navigator.clipboard.writeText(joinURL).then(() => toast("Player link copied"), () => toast(joinURL, 6000));
    app.querySelectorAll("[data-strike]").forEach(b => b.onclick = () => { const u = b.dataset.strike; E.struck[qi] = E.struck[qi] || {}; E.struck[qi][u] = !E.struck[qi][u]; save(); render(); });
    app.querySelectorAll("[data-qstrike]").forEach(b => b.onclick = () => { B.set(rp(`inputs/${b.dataset.qstrike}/qa`), null); });
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = async () => { const u = b.dataset.kick, p = players[u]; if (!p) return; await B.remove(rp(`claims/names/${key(p.name)}`)); await B.remove(rp(`claims/emoji/${ekey(p.emoji)}`)); await B.remove(rp(`players/${u}`)); delete S.coins[u]; save(); });
  }
  function nextLabel() {
    return ({ lobby: "Start the game ▶", map: "Continue ▶", "bluff-write": "Close fakes, start voting ▶", "bluff-vote": "Close voting, reveal ▶", "bluff-reveal": (S.view.rev < (S.view.order || []).length ? "Reveal next answer ▶" : "Show the real feature ▶"), learn: "Continue ▶", majority: "Close voting, reveal ▶", "majority-reveal": "Show the winner's feature ▶", missions: "End missions ▶", quip: "Close voting ▶", "quip-result": "Next face-off ▶", "heist-bonus": "Start the heist ▶", heist: "Lock in wagers, reveal ▶", "heist-reveal": "To the podium ▶", podium: "Reveal next place ▶" })[S.phase] || "Next ▶";
  }
  save(); render();
}

/* =====================================================================
   SHARED VIEW STATE (stage + player)
   ===================================================================== */
let S = null, players = {}, myPriv = {}, myInputs = {}, me = null;
function rank(uid) { const r = Object.keys(players).map(u => ({ u, c: (S && S.coins && S.coins[u]) || START })).sort((a, b) => b.c - a.c); return r.findIndex(x => x.u === uid) + 1; }

/* ---------------- STAGE ---------------- */
async function runStage() {
  await B.init();
  let lastPhaseKey = "", lastPlayers = 0, radio = null;
  B.on(rp("state"), v => { S = v; draw(); });
  B.on(rp("players"), v => { players = v || {}; const n = Object.keys(players).length; if (n > lastPlayers && S && S.phase === "lobby") SFX.join(); lastPlayers = n; draw(); });
  setInterval(() => { const t = document.getElementById("stimer"); if (t && S) { t.innerHTML = timerHTML(S); const r = remain(S); if (r > 0 && r < 5500 && !S.paused) SFX.tick(); } }, 1000);
  const joinURL = location.origin + location.pathname + `?room=${ROOM}${LOCALQ}`;
  function top5() { return `<div class="lb">${Object.keys(players).map(u => ({ u, c: S.coins?.[u] ?? START })).sort((a, b) => b.c - a.c).slice(0, 5).map((r, i) => `<div class="r rise" style="animation-delay:${i * .06}s"><span class="disp">${i + 1}</span><b>${esc(players[r.u].emoji)}</b><span>${esc(players[r.u].name)}</span><span class="coin">${fmt(r.c)} 🪙</span></div>`).join("")}</div>`; }
  function draw() {
    if (!S) { app.innerHTML = `<div class="wrap"><h1 class="logo">Grand Theft<small>Opus</small></h1><p class="dim">Waiting for the host…</p></div>`; return; }
    const v = S.view || {}, ph = S.phase, n = Object.keys(players).length;
    const k = ph + ":" + S.step + ":" + (v.rev ?? "") + ":" + (v.i ?? "");
    const changed = k !== lastPhaseKey; lastPhaseKey = k;
    let body = "";
    if (ph === "lobby") {
      body = `<div class="lobbygrid"><div class="grid" style="gap:22px"><h1 class="logo">Grand Theft<small>Opus</small></h1><p style="font-size:22px;max-width:30ch" class="dim">Pick a name and an emoji. No real names, no cameras, no pressure.</p>
        <div class="crew">${Object.values(players).map(p => `<span class="p"><b>${esc(p.emoji)}</b>${esc(p.name)}</span>`).join("") || `<span class="dim">The streets are quiet…</span>`}</div></div>
        <div class="joincard"><div id="qr"></div><div><div style="font-weight:800">Join on your phone or a new tab</div><div class="code">${esc(ROOM)}</div><div style="font-size:14px;word-break:break-all">${esc(joinURL)}</div></div></div></div>`;
    } else if (ph === "map") {
      body = `<div class="grid" style="grid-template-columns:minmax(0,2.2fr) minmax(0,1fr);gap:24px;align-items:center"><div class="mapwrap">${mapSVG(v.to)}</div>
        <div class="grid" style="gap:16px"><div><span class="dice ${changed ? "roll" : ""}" id="dice">🎲</span></div><div class="big" id="crate" style="font-size:30px">${changed ? "" : esc(v.crate)}</div>${top5()}</div></div>`;
      if (changed) { SFX.dice(); setTimeout(() => { const d = document.getElementById("dice"), c = document.getElementById("crate"); if (d) { d.classList.remove("roll"); d.textContent = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][v.dice - 1]; } if (c) c.textContent = v.crate; SFX.coin(); }, 1500); }
    } else if (ph === "bluff-write") {
      body = `<div class="pill" style="justify-self:start">The Great Opus Bluff · write a convincing fake</div><h2 class="qbig">${esc(v.q)}</h2><div class="row" style="font-size:24px"><b class="disp" style="font-size:44px;color:var(--teal)">${v.n || 0}</b><span class="dim">of ${n} fakes in</span></div>`;
    } else if (ph === "bluff-vote" || ph === "bluff-reveal") {
      const rev = ph === "bluff-reveal", order = v.order || [], gone = rev ? order.slice(0, v.rev) : [], done = rev && v.rev >= order.length;
      body = `<div class="pill" style="justify-self:start">${rev ? "The reveal" : "Find the real answer · wager on your phone"}</div><h2 class="qbig" style="font-size:clamp(28px,3.4vw,48px)">${esc(v.q)}</h2>
        <div class="sopts">${(v.opts || []).map(o => { const g = gone.includes(o.id), t = done && o.id === v.truthId; return `<div class="sopt ${g ? "gone" : ""} ${t ? "truth" : ""}">${esc(o.t)}${g ? `<span class="fool">fooled ${v.counts[o.id]}</span>` : ""}${t ? `<span class="stamp">THE TRUTH · ${v.counts[o.id]} found it</span>` : ""}</div>`; }).join("")}</div>
        ${!rev ? `<div class="row" style="font-size:22px;margin-top:14px"><b class="disp" style="font-size:36px;color:var(--teal)">${v.n || 0}</b><span class="dim">of ${n} votes in</span></div>` : ""}`;
      if (rev && changed) (done ? SFX.reveal : SFX.bad)();
    } else if (ph === "learn") {
      body = `<div class="learn"><div class="grid" style="gap:14px"><span class="tag">${esc(v.tag || "Opus1")}</span><h2 class="qbig">${esc(v.title)}</h2><p style="font-size:22px;max-width:40ch">${esc(v.body)}</p></div>
        <div>${v.img ? `<img src="${esc(v.img)}" alt="Opus1 screen from the Hogwarts test school">` : v.swatch ? `<div class="grid" style="gap:10px;background:#fff;color:#222;padding:20px;border-radius:14px"><div style="background:#dedcfb;border-left:4px solid #8b80e8;padding:16px;border-radius:6px"><b>Teacher Break</b> · paid · not bookable</div><div style="background:#e9e9e9;border-left:4px solid #999;padding:16px;border-radius:6px"><b>Unavailable</b> · grey</div><div style="font-size:13px;color:#666">Illustration of the colours, not a screenshot.</div></div>` : top5()}</div></div>`;
      if (changed) SFX.reveal();
    } else if (ph === "majority" || ph === "majority-reveal") {
      const rev = ph === "majority-reveal", counts = v.counts || [], max = Math.max(1, ...counts);
      body = `<div class="pill" style="justify-self:start">Majority Rules · ${rev ? "the room has spoken" : "pick your favourite, then predict the room's"}</div><h2 class="qbig" style="font-size:clamp(28px,3.4vw,48px)">${esc(v.q || C.majority.q)}</h2>
        <div class="bars">${C.majority.options.map((o, i) => `<div class="barrow ${rev && (v.top || []).includes(i) ? "top" : ""}"><span>${esc(o.t)}</span><span class="b"><i data-w="${rev ? counts[i] / max * 100 : 0}"></i></span><span class="disp">${rev ? counts[i] : ""}</span></div>`).join("")}</div>
        ${!rev ? `<div class="row" style="font-size:22px;margin-top:14px"><b class="disp" style="font-size:36px;color:var(--teal)">${v.n || 0}</b><span class="dim">of ${n} in</span></div>` : ""}`;
      if (rev && changed) SFX.fanfare();
    } else if (ph === "missions") {
      const tot = Math.max(1, v.total || n), d1 = v.done?.m1 || 0, d2 = v.done?.m2 || 0;
      body = `<div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:28px;align-items:center"><div class="mapwrap">${mapSVG(v.unlocked ? "reporting" : "calendar")}</div>
        <div class="grid" style="gap:18px"><div class="pill" style="justify-self:start">Hogwarts missions · play on your own device</div>
        ${C.missions.map((m, i) => { const d = i ? d2 : d1; return `<div><div class="row" style="justify-content:space-between;font-size:22px;font-weight:800"><span>${esc(m.title)}</span><span class="disp">${d} / ${tot}</span></div><div class="timer" style="height:18px;margin-top:6px"><i style="width:${d / tot * 100}%"></i></div></div>`; }).join("")}
        <div class="card" style="font-size:18px">${v.unlocked ? "🔓 <b>Reporting Tower unlocked!</b> Room bonus: everyone +100 🪙" : `🔒 Reporting Tower unlocks when 75% of the room finishes <b>${esc(C.missions[0].title)}</b>.`}</div></div></div>`;
    } else if (ph === "quip" || ph === "quip-result") {
      const res = ph === "quip-result";
      body = `<div class="pill" style="justify-self:start">Quip face-off ${(v.i || 0) + 1} of ${v.of}</div><h2 class="qbig" style="font-size:clamp(26px,3vw,44px)">${esc(v.prompt)}</h2>
        <div class="vs"><div class="q ${res && v.va > v.vb ? "win" : ""}">${esc(v.a)}${res ? `<div class="disp" style="font-size:40px;color:var(--gold);margin-top:10px">${v.va} 🗳️</div>` : ""}</div><div class="x">VS</div><div class="q ${res && v.vb > v.va ? "win" : ""}">${esc(v.b)}${res ? `<div class="disp" style="font-size:40px;color:var(--gold);margin-top:10px">${v.vb} 🗳️</div>` : ""}</div></div>
        ${!res ? `<div class="dim" style="font-size:20px;margin-top:14px">Vote on your phone · ${v.n || 0} in · authors stay anonymous</div>` : ""}`;
      if (res && changed) SFX.fanfare();
    } else if (ph === "heist-bonus") {
      body = `<div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:28px;align-items:center"><div class="mapwrap">${mapSVG("vault")}</div><div class="grid" style="gap:14px"><h2 class="qbig">The Big Heist</h2><p style="font-size:22px">One question. Wager as much as you dare. You can never drop below ${FLOOR} 🪙.</p><div class="card" style="font-size:20px">🚗 Getaway cars dispatched to <b>${v.n}</b> crew ${v.n === 1 ? "member" : "members"} who needed a boost.</div></div></div>`;
      if (changed) SFX.dice();
    } else if (ph === "heist" || ph === "heist-reveal") {
      const rev = ph === "heist-reveal", opts = C.heist.options;
      body = `<div class="pill" style="justify-self:start">The Big Heist · ${rev ? "the vault opens" : "answer and wager on your phone"}</div><h2 class="qbig" style="font-size:clamp(26px,3vw,44px)">${esc(C.heist.q)}</h2>
        <div class="sopts">${opts.map((o, i) => `<div class="sopt ${rev ? (i === v.answer ? "truth" : "gone") : ""}">${esc(o)}${rev ? `<span class="fool" style="color:${i === v.answer ? "var(--good)" : "var(--pink)"}">${(v.counts || [])[i] || 0}</span>` : ""}</div>`).join("")}</div>
        ${rev ? `<p style="font-size:20px;margin-top:16px">${esc(v.learn)}</p>` : `<div class="dim" style="font-size:20px;margin-top:14px">${v.n || 0} of ${n} wagers locked</div>`}`;
      if (rev && changed) SFX.reveal();
    } else if (ph === "podium") {
      const r = v.rank || [], rev = v.rev || 0;
      const shown = rev === 0 ? r.slice(3) : r.slice(Math.max(0, 3 - rev));
      body = `<h2 class="logo" style="font-size:64px;text-align:center">Crime pays (fictionally)</h2>
        <div class="row" style="justify-content:center;align-items:flex-end;gap:18px;margin:20px 0">${[1, 0, 2].map(i => r[i] && rev >= 3 - i ? `<div class="card rise" style="text-align:center;min-width:180px;${i === 0 ? "transform:scale(1.15);border-color:var(--gold)" : ""}"><div style="font-size:56px">${esc(r[i].emoji)}</div><b style="font-size:22px">${esc(r[i].name)}</b><div class="coin" style="font-size:22px">${fmt(r[i].c)} 🪙</div><div class="disp" style="font-size:40px;color:${["var(--gold)", "#d6d6e0", "#e09a5a"][i]}">${i + 1}${["st", "nd", "rd"][i]}</div></div>` : r[i] ? `<div class="card" style="min-width:180px;text-align:center;opacity:.35"><div style="font-size:56px">❔</div><div class="disp" style="font-size:40px">${i + 1}</div></div>` : "").join("")}</div>
        ${rev === 0 ? `<div class="lb" style="max-width:640px;margin:0 auto">${shown.map((x, i) => `<div class="r rise" style="animation-delay:${i * .08}s"><span class="disp">${i + 4}</span><b>${esc(x.emoji)}</b><span>${esc(x.name)}</span><span class="coin">${fmt(x.c)} 🪙</span></div>`).join("")}</div>` : ""}`;
      if (changed) (rev >= 3 ? SFX.fanfare : SFX.reveal)();
    }
    app.innerHTML = `<div class="stage"><div class="sbar"><h1 class="logo">Grand Theft<small>Opus</small></h1><div class="row"><span class="pill">Room <b class="disp" style="font-size:20px">${esc(ROOM)}</b></span><span class="pill">${n} crew</span><button class="pill" id="snd">${soundOn ? "🔊" : "🔈"}</button><button class="pill" id="rad">📻 Radio Payam FM${radio && !radio.paused ? " · on" : ""}</button></div></div>
      <div class="smain"><div id="stimer" style="margin-bottom:14px">${timerHTML(S)}</div>${body}</div>
      <div class="footnote">All characters and screens are fictional demo content from Payam's Opus1 test school. Coins have no real value. Radio: original Payam piano theme · piano samples: Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0.</div></div>`;
    document.getElementById("snd").onclick = () => { soundOn = !soundOn; draw(); };
    document.getElementById("rad").onclick = () => { radio = radio || Object.assign(new Audio("../radio.mp3"), { loop: true, volume: .35 }); if (radio.paused) radio.play().catch(() => toast("Click again to start the radio")); else radio.pause(); draw(); };
    requestAnimationFrame(() => app.querySelectorAll("[data-w]").forEach(i => i.style.width = i.dataset.w + "%"));
    if (ph === "lobby" && window.QRCode) { const q = document.getElementById("qr"); if (q && !q.firstChild) new QRCode(q, { text: joinURL, width: 180, height: 180 }); }
  }
  draw();
}

/* ---------------- PLAYER ---------------- */
async function runPlayer() {
  if (!ROOM) return askRoom();
  me = await B.init();
  const meta = await B.get(rp("meta"));
  if (!meta) { app.innerHTML = `<div class="pbody"><h1 class="logo" style="font-size:54px">Grand Theft<small>Opus</small></h1><div class="card">No room called <b>${esc(ROOM)}</b>. Check the code on the big screen.</div><p><a class="btn" href="?${LOCALQ.slice(1)}">Try another code</a></p></div>`; return; }
  let claims = {}, joined = false, pick = { name: "", emoji: "" }, local = { mission: null, mstep: 0, wrong: 0, hints: 0, start: 0, shown: null, ok: false, after: false, sel: {}, };
  let lastNoteAt = 0;
  B.on(rp("state"), v => { const prev = S && S.phase + S.step + (S.view && S.view.i); S = v; const now = S && S.phase + S.step + (S.view && S.view.i); if (prev !== now) local.sel = {}; draw(); });
  B.on(rp("players"), v => { players = v || {}; joined = !!players[me]; draw(); });
  B.on(rp("claims"), v => { claims = v || {}; if (!joined) draw(); });
  B.on(`rooms/${ROOM}/private/${me}`, v => {
    myPriv = v || {};
    const l = myPriv.last; if (l && l.at > lastNoteAt && joined) { if (lastNoteAt) { toast(`${l.d > 0 ? "+" : ""}${fmt(l.d)} 🪙 · ${l.why}`, 3600); if (l.d > 0) SFX.coin(); else if (l.d < 0) SFX.bad(); } lastNoteAt = l.at; }
    draw();
  });
  B.on(rp(`inputs/${me}`), v => { myInputs = v || {}; draw(); });
  const inp = (f, val) => B.set(rp(`inputs/${me}/${f}`), val);

  function header() {
    const p = players[me]; if (!p) return "";
    return `<div class="ph"><div class="me"><span>${esc(p.emoji)}</span>${esc(p.name)}</div><div class="row" style="gap:8px"><span class="pill">#${rank(me)}</span><span class="coin" style="font-size:20px">${fmt(S?.coins?.[me] ?? START)} 🪙</span></div></div>`;
  }
  function wait(msg, sub = "") { return `<div class="card" style="text-align:center;padding:30px"><div style="font-size:54px">👀</div><div class="big" style="font-size:30px">${esc(msg)}</div><p class="dim">${esc(sub)}</p></div>`; }
  function lastDelta() { const l = myPriv.last; if (!l || !S || l.at < (S._t || 0)) return ""; return `<div style="text-align:center;margin-top:14px"><div class="delta ${l.d >= 0 ? "up" : "dn"}">${l.d >= 0 ? "+" : ""}${fmt(l.d)} 🪙</div><div class="dim">${esc(l.why)}</div></div>`; }

  function draw() {
    if (!joined) return drawJoin();
    if (!S) return paint(header(), wait("Waiting for the host"));
    const v = S.view || {}, ph = S.phase; let h = "";
    if (ph === "lobby") {
      const qp = myPriv.qp, done = myInputs.qa;
      h = `<div class="card grid rise"><div class="big" style="font-size:30px">You're in! 🎉</div><p class="dim" style="margin:0">While the crew gathers, a warm-up quip. Answers stay anonymous and come back later for a vote.</p></div>
        ${qp != null ? `<div class="card grid" style="margin-top:12px"><b>${esc(C.quipPrompts[qp])}</b>${done ? `<div class="pill" style="justify-self:start">✅ Submitted: “${esc(done)}”</div><button class="btn ghost" id="qedit">Change it</button>` : `<textarea class="txt" id="qa" maxlength="90" placeholder="Keep it harmless and silly — about things, not people."></textarea><button class="btn go" id="qsend">Submit quip</button>`}</div>` : ""}`;
    } else if (ph === "map") h = wait("Eyes on the big screen", "The city dice are rolling…") + lastDelta();
    else if (ph === "bluff-write") {
      const f = "b" + v.qi, mine = myInputs[f];
      h = `<div class="card grid"><div class="pill" style="justify-self:start">The Great Opus Bluff</div><b style="font-size:20px">${esc(v.q)}</b>${mine ? `<div class="card" style="background:#24e3c815">✅ Your fake: “${esc(mine)}”</div><button class="btn ghost" id="bedit">Rewrite it</button>` : `<input class="txt" id="bluff" maxlength="80" placeholder="Write a believable fake answer" autocomplete="off"><button class="btn go" id="bsend">Lock in my fake</button><p class="dim" style="margin:0;font-size:14px">Fool people to earn 🪙. Accidentally write the truth? You get a bonus and write another.</p>`}</div>`;
    } else if (ph === "bluff-vote") {
      const own = String(myPriv.own || "").split(":"), ownId = own[0] == String(v.qi) ? own[1] : "";
      const voted = myInputs["v" + v.qi], sel = local.sel.v || voted, chip = local.sel.c || myInputs["c" + v.qi] || 1;
      h = `<div class="grid"><b style="font-size:18px">${esc(v.q)}</b>${(v.opts || []).map(o => `<button class="opt ${sel === o.id ? "on" : ""} ${o.id === ownId ? "own" : ""}" data-o="${esc(o.id)}" ${o.id === ownId || voted ? "disabled" : ""}>${esc(o.t)}${o.id === ownId ? " <span class='dim'>(yours)</span>" : ""}</button>`).join("")}
        <div class="dim" style="font-size:14px">Confidence wager</div><div class="chips">${[1, 2, 3].map(c => `<button data-c="${c}" class="${chip == c ? "on" : ""}" ${voted ? "disabled" : ""}>${c}×<br><span style="font-size:12px;font-weight:600">${c === 1 ? "safe" : "win " + (300 * c) + " / risk " + (150 * (c - 1))}</span></button>`).join("")}</div>
        ${voted ? `<div class="pill" style="justify-self:center">✅ Locked in</div>` : `<button class="btn go" id="vsend" ${sel ? "" : "disabled"}>Lock in</button>`}</div>`;
    } else if (ph === "bluff-reveal" || ph === "learn" || ph === "majority-reveal" || ph === "quip-result" || ph === "heist-reveal") h = wait("Watch the reveal") + lastDelta();
    else if (ph === "majority") {
      const fav = local.sel.f ?? myInputs.mf, pred = local.sel.p ?? myInputs.mp, chip = local.sel.c || myInputs.mc || 1, locked = myInputs.mp != null;
      h = `<div class="grid"><b style="font-size:18px">${esc(v.q)}</b><div class="dim">1 · Your favourite (free)</div>
        ${v.opts.map((o, i) => `<button class="opt ${fav == i ? "on" : ""}" data-f="${i}" ${locked ? "disabled" : ""}>${esc(o)}</button>`).join("")}
        ${fav != null ? `<div class="dim" style="margin-top:8px">2 · Predict the room's top pick</div>${v.opts.map((o, i) => `<button class="opt ${pred == i ? "on" : ""}" data-p="${i}" ${locked ? "disabled" : ""}>${esc(o)}</button>`).join("")}
        <div class="chips">${[1, 2, 3].map(c => `<button data-c="${c}" class="${chip == c ? "on" : ""}" ${locked ? "disabled" : ""}>${c}×<br><span style="font-size:12px;font-weight:600">${c === 1 ? "safe" : "win " + 250 * c + " / risk " + 100 * (c - 1)}</span></button>`).join("")}</div>
        ${locked ? `<div class="pill" style="justify-self:center">✅ Locked in</div>` : `<button class="btn go" id="msend" ${pred != null ? "" : "disabled"}>Lock in</button>`}` : ""}</div>`;
    } else if (ph === "missions") h = drawMissions();
    else if (ph === "quip") {
      const mine = myPriv.qmine === v.i, voted = myInputs["qv" + v.i];
      h = `<div class="grid"><b style="font-size:18px">${esc(v.prompt)}</b>${mine ? `<div class="card" style="text-align:center">🤫 One of these is yours. Sit back — your identity stays secret.</div>` : ""}
        ${["a", "b"].map(s => `<button class="opt ${voted === s ? "on" : ""}" data-q="${s}" ${mine || voted ? "disabled" : ""} style="min-height:80px;font-size:18px">${esc(v[s])}</button>`).join("")}
        ${voted ? `<div class="pill" style="justify-self:center">✅ Vote in</div>` : ""}</div>`;
    } else if (ph === "heist-bonus") h = wait("The vault is in sight…", "Getaway cars are on their way to the crew members who need a boost.") + lastDelta();
    else if (ph === "heist") {
      const coins = S.coins?.[me] ?? START, max = Math.max(0, coins - FLOOR), locked = myInputs.ha != null;
      const a = local.sel.a ?? myInputs.ha, w = local.sel.w ?? myInputs.hw ?? Math.floor(max / 2 / 50) * 50;
      h = `<div class="grid"><b style="font-size:18px">${esc(C.heist.q)}</b>${C.heist.options.map((o, i) => `<button class="opt ${a == i ? "on" : ""}" data-a="${i}" ${locked ? "disabled" : ""}>${esc(o)}</button>`).join("")}
        <div class="card grid" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Wager</b><span class="coin" id="wv">${fmt(w)} 🪙</span></div><input type="range" id="hw" min="0" max="${max}" step="50" value="${Math.min(w, max)}" ${locked ? "disabled" : ""} style="width:100%;accent-color:#ffc83a"><div class="dim" style="font-size:13px">Right answer doubles your wager. You never drop below ${FLOOR} 🪙.</div></div>
        ${locked ? `<div class="pill" style="justify-self:center">✅ Locked in</div>` : `<button class="btn go" id="hsend" ${a != null ? "" : "disabled"}>Lock in</button>`}</div>`;
    } else if (ph === "podium") h = `<div class="card" style="text-align:center;padding:30px"><div style="font-size:60px">${esc(players[me].emoji)}</div><div class="big">You finished #${rank(me)}</div><div class="coin" style="font-size:28px">${fmt(S.coins?.[me] ?? START)} 🪙</div><p class="dim">Thanks for playing Grand Theft Opus.</p></div>`;
    paint(header(), h);
  }
  // Only touch the DOM that changed, so a text box being typed in is never replaced by someone else's update.
  let lastHead = null, lastBody = null; const drafts = {};
  function paint(hd, body) {
    if (!document.getElementById("pb")) { app.innerHTML = '<div id="phd"></div><div class="pbody" id="pb"></div>'; lastHead = lastBody = null; }
    if (hd !== lastHead) { document.getElementById("phd").innerHTML = hd; lastHead = hd; }
    if (body !== lastBody) {
      const pb = document.getElementById("pb"), had = document.activeElement && document.activeElement.id;
      pb.querySelectorAll("input.txt,textarea.txt").forEach(el => { if (el.value) drafts[el.id] = el.value; });
      pb.innerHTML = body; lastBody = body;
      pb.querySelectorAll("input.txt,textarea.txt").forEach(el => { if (drafts[el.id] && !el.value) el.value = drafts[el.id]; el.addEventListener("input", () => { drafts[el.id] = el.value; }); if (el.id === had) el.focus(); });
      bind();
    }
  }
  const clearDraft = id => { delete drafts[id]; };
  function bind() {
    const v = (S && S.view) || {}, $ = id => document.getElementById(id);
    if ($("qsend")) $("qsend").onclick = () => { const t = $("qa").value.trim(); if (t) { clearDraft("qa"); inp("qa", t.slice(0, 90)); } };
    if ($("qedit")) $("qedit").onclick = () => inp("qa", null);
    if ($("bsend")) { const go = () => { const t = $("bluff").value.trim(); if (t) { clearDraft("bluff"); inp("b" + v.qi, t.slice(0, 80)); } }; $("bsend").onclick = go; $("bluff").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } }; }
    if ($("bedit")) $("bedit").onclick = () => inp("b" + v.qi, null);
    app.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { local.sel.v = b.dataset.o; draw(); });
    app.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { local.sel.c = Number(b.dataset.c); draw(); });
    if ($("vsend")) $("vsend").onclick = () => { B.update(rp(`inputs/${me}`), { ["c" + v.qi]: local.sel.c || 1, ["v" + v.qi]: local.sel.v }); };
    app.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { local.sel.f = Number(b.dataset.f); draw(); });
    app.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { local.sel.p = Number(b.dataset.p); draw(); });
    if ($("msend")) $("msend").onclick = () => B.update(rp(`inputs/${me}`), { mf: local.sel.f ?? myInputs.mf, mc: local.sel.c || 1, mp: local.sel.p });
    app.querySelectorAll("[data-q]").forEach(b => b.onclick = () => inp("qv" + v.i, b.dataset.q));
    app.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { local.sel.a = Number(b.dataset.a); draw(); });
    if ($("hw")) $("hw").oninput = e => { local.sel.w = Number(e.target.value); $("wv").textContent = fmt(local.sel.w) + " 🪙"; };
    if ($("hsend")) $("hsend").onclick = () => B.update(rp(`inputs/${me}`), { hw: local.sel.w ?? Number($("hw").value), ha: local.sel.a });
    bindMission();
  }

  /* ---- missions ---- */
  function drawMissions() {
    const M = C.missions;
    if (!local.mission) {
      return `<div class="grid"><div class="pill" style="justify-self:start">Hogwarts missions · real Opus1 screens</div><p class="dim" style="margin:0">Only you see your clicks. Wrong turns are private and retries are free.</p>
        ${M.map((m, i) => { const done = myInputs[m.id], locked = i > 0 && !myInputs[M[i - 1].id]; return `<button class="card" data-m="${m.id}" ${locked ? "disabled" : ""} style="text-align:left;border-width:2px;${done ? "border-color:var(--good)" : ""};opacity:${locked ? .5 : 1}"><div class="row" style="justify-content:space-between"><b style="font-size:20px">${done ? "✅ " : locked ? "🔒 " : "🎯 "}${esc(m.title)}</b><span class="pill">${m.steps.length} steps</span></div><div class="dim" style="margin-top:6px">${esc(locked ? "Finish the previous mission to unlock." : m.brief)}</div></button>`; }).join("")}</div>`;
    }
    const m = M.find(x => x.id === local.mission);
    if (local.after) return `<div class="grid"><div class="big" style="font-size:30px;color:var(--good)">Mission complete!</div><div class="shot"><img src="${esc(m.after.img)}" alt="Opus1 screen"></div><p>${esc(m.after.text)}</p><button class="btn go" id="mback">Back to missions</button></div>`;
    const s = m.steps[local.mstep], showImg = local.shown ? local.shown.img : s.img;
    return `<div class="grid" style="gap:10px"><div class="row" style="justify-content:space-between"><b>${esc(m.title)}</b><button class="btn ghost" id="mexit" style="min-height:38px;padding:6px 12px">✕</button></div>
      <div class="mprog">${m.steps.map((_, i) => `<i class="${i < local.mstep ? "on" : ""}"></i>`).join("")}</div>
      ${local.mstep === 0 ? `<div class="card" style="font-size:15px">${esc(m.brief)}</div>` : ""}
      <div style="font-size:19px;font-weight:800">${esc(s.prompt)}</div>
      <div class="shot" id="shot"><img src="${esc(showImg)}" alt="Opus1 screen from the Hogwarts test school" draggable="false">${local.hint ? box(s.target, "hl") : ""}${local.ok ? `<div class="ok">NICE!</div>` : ""}</div>
      ${local.shown ? `<div class="card" style="border-color:var(--bad)">${esc(local.shown.fb)}</div><button class="btn" id="mretry">Try again</button>` : `<div class="row"><button class="btn ghost" id="mhint">💡 Hint (−50 🪙)</button><span class="dim" style="font-size:13px">Tap the screen where you'd click.</span></div>`}</div>`;
  }
  function box(b, cls) { return `<div class="${cls}" style="left:${b[0] / 8}%;top:${b[1] / 5}%;width:${(b[2] - b[0]) / 8}%;height:${(b[3] - b[1]) / 5}%"></div>`; }
  function bindMission() {
    const $ = id => document.getElementById(id);
    app.querySelectorAll("[data-m]").forEach(b => b.onclick = () => { if (myInputs[b.dataset.m]) { toast("Already done — nice work!"); return; } Object.assign(local, { mission: b.dataset.m, mstep: 0, wrong: 0, hints: 0, start: Date.now(), shown: null, hint: false, after: false }); draw(); });
    if ($("mexit")) $("mexit").onclick = () => { local.mission = null; draw(); };
    if ($("mback")) $("mback").onclick = () => { local.mission = null; local.after = false; draw(); };
    if ($("mretry")) $("mretry").onclick = () => { local.shown = null; draw(); };
    if ($("mhint")) $("mhint").onclick = () => { if (!local.hint) { local.hints++; local.hint = true; const m = C.missions.find(x => x.id === local.mission); toast("💡 " + m.steps[local.mstep].hint, 4000); } draw(); };
    const shot = $("shot");
    if (shot && !local.shown && !local.ok) shot.onclick = e => {
      const r = shot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 800, y = (e.clientY - r.top) / r.height * 500;
      const m = C.missions.find(q => q.id === local.mission), s = m.steps[local.mstep], pad = 6;
      const inb = b => x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad;
      if (inb(s.target)) {
        local.ok = true; local.hint = false; SFX.coin(); draw();
        setTimeout(() => { local.ok = false; local.mstep++; if (local.mstep >= m.steps.length) { local.after = true; inp(m.id, ["done", Date.now() - local.start, local.wrong, local.hints].join("|")); } draw(); }, 650);
        return;
      }
      local.wrong++; SFX.bad();
      const w = (s.wrong || []).find(q => inb(q.box));
      if (w) { local.shown = { img: w.img || s.img, fb: w.fb }; draw(); }
      else { shot.style.animation = "shake .3s"; setTimeout(() => shot.style.animation = "", 320); toast("Nothing useful there. Look again — or take a hint."); }
    };
  }

  /* ---- join ---- */
  function drawJoin(full) {
    const taken = claims.names || {}, takenE = claims.emoji || {};
    if (!full && document.getElementById("nm")) {
      app.querySelectorAll("[data-n]").forEach(b => { const t = !!taken[key(b.dataset.n)]; b.classList.toggle("taken", t); b.disabled = t; });
      app.querySelectorAll("[data-e]").forEach(b => { const t = !!takenE[ekey(b.dataset.e)]; b.classList.toggle("taken", t); b.disabled = t; b.classList.toggle("on", pick.emoji === b.dataset.e); });
      return;
    }
    lastHead = lastBody = null;
    app.innerHTML = `<div class="pbody grid" style="gap:16px"><h1 class="logo" style="font-size:54px">Grand Theft<small>Opus</small></h1>
      <div class="card grid"><b>1 · Your alias</b><input class="txt" id="nm" maxlength="22" placeholder="Pick one below or invent your own" value="${esc(pick.name)}" autocomplete="off">
        <div class="names">${C.names.map(n => `<button data-n="${esc(n)}" class="${taken[key(n)] ? "taken" : ""}" ${taken[key(n)] ? "disabled" : ""}>${esc(n)}</button>`).join("")}</div>
        <div class="dim" style="font-size:13px">No real names please — you're anonymous here.</div></div>
      <div class="card grid"><b>2 · Your emoji</b><div class="emo">${C.emoji.map(e => { const t = takenE[ekey(e)]; return `<button data-e="${esc(e)}" class="${pick.emoji === e ? "on" : ""} ${t ? "taken" : ""}" ${t ? "disabled" : ""} aria-label="emoji ${esc(e)}">${esc(e)}</button>`; }).join("")}</div></div>
      <button class="btn go" id="join" style="font-size:20px">Join room ${esc(ROOM)} ▶</button>
      <p class="footnote">Participation is optional and anonymous. Coins are fictional.</p></div>`;
    const nm = document.getElementById("nm");
    nm.oninput = () => pick.name = nm.value;
    app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { pick.name = b.dataset.n; nm.value = b.dataset.n; });
    app.querySelectorAll("[data-e]").forEach(b => b.onclick = () => { pick.emoji = b.dataset.e; drawJoin(); });
    document.getElementById("join").onclick = join;
  }
  async function join() {
    const name = pick.name.trim().slice(0, 22), emoji = pick.emoji;
    if (name.length < 2) return toast("Choose an alias first");
    if (!emoji) return toast("Choose an emoji");
    const nk = key(name), ek = ekey(emoji);
    if (!(await B.claim(rp(`claims/names/${nk}`), me))) { toast("That alias was just taken — pick another"); return drawJoin(true); }
    if (!(await B.claim(rp(`claims/emoji/${ek}`), me))) { await B.remove(rp(`claims/names/${nk}`)); toast("That emoji was just taken — pick another"); pick.emoji = ""; return drawJoin(true); }
    await B.set(rp(`players/${me}`), { name, emoji, joined: B.now() });
    SFX.join();
  }
  draw();
}

function askRoom() {
  app.innerHTML = `<div class="pbody grid" style="gap:16px"><h1 class="logo" style="font-size:58px">Grand Theft<small>Opus</small></h1>
    <div class="card grid"><b>Enter the room code from the big screen</b><input class="txt" id="rc" maxlength="4" style="text-transform:uppercase;font:400 40px Anton;letter-spacing:.2em;text-align:center" autocomplete="off"><button class="btn go" id="go">Let's go ▶</button></div>
    <p class="footnote">Hosting today? <a href="?${LOCALQ.slice(1)}#host" style="color:var(--teal)">Open host controls</a></p></div>`;
  const go = () => { const c = document.getElementById("rc").value.toUpperCase().replace(/[^A-Z]/g, ""); if (c.length === 4) location.search = "?room=" + c + LOCALQ; };
  document.getElementById("go").onclick = go; document.getElementById("rc").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
}

window.addEventListener("hashchange", () => location.reload());
(MODE === "host" ? runHost : MODE === "stage" ? runStage : runPlayer)().catch(err => {
  console.error(err);
  app.innerHTML = `<div class="pbody"><h1 class="logo" style="font-size:48px">Grand Theft<small>Opus</small></h1><div class="card">Couldn't connect to the game server. Check your connection and reload.<br><span class="dim" style="font-size:12px">${esc(err && err.message)}</span></div></div>`;
});
})();
