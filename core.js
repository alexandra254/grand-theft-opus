// Grand Theft Opus — shared core: helpers, audio, coin, characters, cinematics, map and the shared "big screen" view.
(function () {
"use strict";
const C = window.GTO_CONTENT, B = window.GTO_BACKEND;
const G = window.GTO = {};
G.FLOOR = 500; G.START = 1000;
G.esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
G.norm = s => String(s || "").toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
G.key = s => G.norm(s).replace(/ /g, "") || "x";
G.ekey = e => [...e].map(c => c.codePointAt(0).toString(16)).join("-");
G.shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
G.rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
G.fmt = n => Number(n || 0).toLocaleString();
G.COIN = '<img class="coinimg" src="assets/coin.png" alt="Payam coins">';
G.coins = n => `<span class="coin">${G.fmt(n)} ${G.COIN}</span>`;
const words = s => new Set(G.norm(s).split(" ").filter(w => w.length > 2));
G.similar = (a, b) => { const na = G.norm(a), nb = G.norm(b); if (!na || !nb) return false; if (na === nb) return true; const A = words(a), W = words(b); if (!A.size || !W.size) return false; let i = 0; A.forEach(w => W.has(w) && i++); return i / Math.max(A.size, W.size) >= 0.75; };
G.toast = (html, ms = 2800) => { const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; document.body.appendChild(t); setTimeout(() => t.remove(), ms); };
G.mission = id => C.missions.find(m => m.id === id);
// Mission pay: accuracy first. Flawless +100, each wanted star −30, each hint −25, a good decision +50. Never below 100.
G.missionPay = (m, r) => Math.max(100, (m.base || 300) + (!r.wrong && !r.hints ? 100 : 0) - 30 * (r.heat || 0) - 25 * (r.hints || 0) + (r.choice ? 50 : 0));

/* ---------- audio: optional, mutable, voice lines never overlap ---------- */
const prefs = (() => { try { return JSON.parse(localStorage.getItem("gto-audio") || "{}"); } catch (e) { return {}; } })();
const A = G.audio = { sfx: prefs.sfx ?? true, voice: prefs.voice ?? true, music: false, ctx: null, radio: null, vq: Promise.resolve(), cur: null };
A.save = () => { try { localStorage.setItem("gto-audio", JSON.stringify({ sfx: A.sfx, voice: A.voice })); } catch (e) {} };
function tone(freqs, dur = 0.25, type = "triangle", vol = 0.1, delay = 0) {
  if (!A.sfx) return;
  try {
    A.ctx = A.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = A.ctx.currentTime + delay, g = A.ctx.createGain(); g.connect(A.ctx.destination);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(f => { const o = A.ctx.createOscillator(); o.type = type; o.frequency.value = f; o.connect(g); o.start(t); o.stop(t + dur + 0.05); });
  } catch (e) {}
}
G.sfx = {
  join: () => { tone([660], .12); tone([990], .18, "triangle", .08, .08); },
  coin: () => { tone([1318], .08, "square", .05); tone([1760], .25, "square", .05, .07); },
  tick: () => tone([880], .05, "square", .03),
  bad: () => tone([180, 170], .35, "sawtooth", .05),
  dice: () => { for (let i = 0; i < 8; i++) tone([300 + Math.random() * 500], .04, "square", .03, i * .06); },
  reveal: () => { tone([196, 247], .5, "sawtooth", .06); tone([392, 494], .6, "triangle", .09, .18); },
  passed: () => [392, 523, 659, 784, 1047].forEach((f, i) => tone([f, f * 1.5], .4, "triangle", .09, i * .1)),
  failed: () => [330, 262, 196].forEach((f, i) => tone([f], .45, "sawtooth", .06, i * .22)),
  ring: () => { for (let i = 0; i < 3; i++) { tone([880, 1100], .14, "sine", .07, i * .45); tone([880, 1100], .14, "sine", .07, i * .45 + .18); } },
  siren: () => { for (let i = 0; i < 6; i++) tone([i % 2 ? 620 : 860], .22, "sawtooth", .045, i * .22); },
  radio: () => { tone([523, 659, 784], .18, "triangle", .07); tone([1047], .3, "triangle", .07, .2); },
  nice: () => [784, 988, 1175, 1568].forEach((f, i) => tone([f], .16, "square", .045, i * .06)),
  title: () => { tone([110, 165], 1.2, "sawtooth", .05); tone([220, 330], 1, "triangle", .06, .3); }
};
// Voice lines: an optional recorded file per line (audio/vo/*.mp3). Played one at a time; text always shown.
G.voice = src => { if (!A.voice || !src) return; A.vq = A.vq.then(() => new Promise(res => { const a = new Audio(src); A.cur = a; a.onended = a.onerror = () => res(); a.play().catch(() => res()); })); };
G.stopVoice = () => { try { A.cur && A.cur.pause(); } catch (e) {} A.vq = Promise.resolve(); };
G.toggleRadio = () => { A.radio = A.radio || Object.assign(new Audio("radio.mp3"), { loop: true, volume: .3 }); if (A.radio.paused) A.radio.play().catch(() => {}); else A.radio.pause(); return !A.radio.paused; };
G.audioControls = () => `<span class="row audioctl" style="gap:6px"><button class="pill" data-au="sfx" title="Sound effects">${A.sfx ? "🔊" : "🔈"} FX</button><button class="pill" data-au="voice" title="Character voices">${A.voice ? "🗣️" : "🤐"} Voices</button><button class="pill" data-au="radio" title="Payam FM">📻 ${A.radio && !A.radio.paused ? "On" : "Payam FM"}</button></span>`;
G.bindAudio = (root, redraw) => root.querySelectorAll("[data-au]").forEach(b => b.onclick = () => { const k = b.dataset.au; if (k === "radio") G.toggleRadio(); else { A[k] = !A[k]; A.save(); if (k === "voice" && !A.voice) G.stopVoice(); } redraw && redraw(); });

/* ---------- characters ---------- */
G.who = id => C.cast[id] || { name: id, role: "", color: "#888", emoji: "❔" };
G.portrait = (id, size = 64) => { const c = G.who(id); return `<span class="portrait" style="width:${size}px;height:${size}px;font-size:${size * .5}px;background:radial-gradient(circle at 35% 30%,${c.color},#1a1030 75%);box-shadow:0 0 0 3px ${c.color}55">${G.esc(c.emoji)}</span>`; };

/* ---------- cinematics overlay (title cards, calls, mission passed/failed, wanted) ---------- */
let fxLayer = null, fxTimer = null;
function layer() { if (!fxLayer) { fxLayer = document.createElement("div"); fxLayer.id = "fx"; document.body.appendChild(fxLayer); } return fxLayer; }
G.closeFx = () => { clearTimeout(fxTimer); if (fxLayer) fxLayer.innerHTML = ""; };
G.cinematic = (o, ms = 0) => {
  const L = layer(); clearTimeout(fxTimer);
  L.innerHTML = `<div class="cine ${o.cls || ""}" role="dialog" aria-live="polite"><div class="cine-in">${o.html}</div>${o.noClose ? "" : '<button class="cine-x" aria-label="Close">✕</button>'}</div>`;
  const x = L.querySelector(".cine-x"); if (x) x.onclick = () => { G.closeFx(); o.onClose && o.onClose(); };
  if (ms) fxTimer = setTimeout(() => { G.closeFx(); o.onClose && o.onClose(); }, ms);
  return L;
};
G.titleCard = (kicker, title, sub, ms = 3200) => { G.sfx.title(); G.cinematic({ cls: "title", html: `<div class="tc-k">${G.esc(kicker)}</div><div class="tc-t">${G.esc(title)}</div>${sub ? `<div class="tc-s">${G.esc(sub)}</div>` : ""}` }, ms); };
G.callCard = (whoId, lines, opts = {}) => {
  const c = G.who(whoId); G.sfx.ring();
  (lines || []).forEach((l, i) => G.voice(opts.vo && opts.vo[i]));
  const L = G.cinematic({ cls: "call", onClose: opts.onClose, noClose: !!opts.options, html: `<div class="phone"><div class="ph-top"><span class="dim">Incoming call</span><span class="blink">●</span></div>
    <div class="row" style="gap:14px;align-items:center">${G.portrait(whoId, 72)}<div><div class="ph-name">${G.esc(c.name)}</div><div class="dim" style="font-size:14px">${G.esc(c.role)}</div></div></div>
    <div class="ph-lines">${(lines || []).map((l, i) => `<p class="rise" style="animation-delay:${i * .5}s">${G.esc(l)}</p>`).join("")}</div>
    ${opts.options ? `<div class="grid" style="gap:8px">${opts.options.map((o, i) => `<button class="btn ${i ? "" : "teal"}" data-co="${i}">${G.esc(o.t)}</button>`).join("")}</div>` : `<button class="btn teal" data-co="ok" style="width:100%">Got it</button>`}</div>` });
  L.querySelectorAll("[data-co]").forEach(b => b.onclick = () => { G.closeFx(); opts.onPick && opts.onPick(b.dataset.co); opts.onClose && opts.onClose(); });
  return L;
};
G.passedCard = (title, pay, extra) => { G.sfx.passed(); setTimeout(G.sfx.coin, 900); G.cinematic({ cls: "passed", html: `<div class="mp-k">Mission passed</div><div class="tc-t" style="font-size:clamp(34px,6vw,72px)">${G.esc(title)}</div>${pay == null ? '<div class="mp-pay dim">Practice run</div>' : `<div class="mp-pay">≈ +${G.coins(pay)}</div>`}${extra ? `<div class="tc-s">${extra}</div>` : ""}` }, 3600); };
G.wantedHTML = n => `<span class="stars" aria-label="Wanted level ${n} of 5">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;


/* ---------- the navigation board: a stylised Opus1 frame using Opus1's real left menu ---------- */
const ICON = {
  calendar: '<rect x="-12" y="-10" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M-12 -3h24M-6 -14v6M6 -14v6" stroke="currentColor" stroke-width="3"/>',
  person: '<circle cx="0" cy="0" r="13" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="0" cy="-3" r="4.5" fill="currentColor"/><path d="M-8 9c2-5 5-6 8-6s6 1 8 6" fill="currentColor"/>',
  people: '<circle cx="-6" cy="-5" r="5" fill="currentColor"/><circle cx="7" cy="-4" r="4" fill="currentColor"/><path d="M-15 11c1-7 5-9 9-9s8 2 9 9zM4 11c1-5 3-7 6-7s6 2 7 7z" fill="currentColor"/>',
  gear: '<circle r="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M0 -14v5M0 9v5M-14 0h5M9 0h5M-10 -10l4 4M6 6l4 4M-10 10l4-4M6 -6l4-4" stroke="currentColor" stroke-width="4"/>',
  chart: '<path d="M-11 12V2M-3 12V-8M5 12V-2M13 12V-12" stroke="currentColor" stroke-width="5"/>',
  quilt: '<path d="M-12 -12h10v24h-10zM2 -12h10v10h-10zM2 2h10v10h-10z" fill="currentColor"/>'
};
G.icon = id => `<svg viewBox="-16 -16 32 32" aria-hidden="true">${ICON[id] || ""}</svg>`;
G.navBoard = (area, visited = {}, inner = "") => {
  const E = G.esc, g = C.nav.find(x => x.id === area) || C.nav[0];
  return `<div class="navb" role="img" aria-label="Opus1 navigation: ${E(g.label)} menu">
    <div class="nb-top"><span class="nb-burger">☰</span><span class="nb-brand">Opus City</span><span class="nb-search">🔍 Search</span></div>
    <div class="nb-body"><div class="nb-rail">${C.nav.map(x => `<span class="nb-ic ${x.id === g.id ? "on" : visited[x.id] ? "ok" : ""}" title="${E(x.label)}">${G.icon(x.icon)}</span>`).join("")}</div>
      <div class="nb-menu"><div class="nb-h">${E(g.label)}</div>${g.items.map(t => `<div class="nb-i">${E(t)}</div>`).join("")}${g.hq ? '<div class="nb-note">Set up centrally by HQ</div>' : ""}</div>
      ${inner ? `<div class="nb-city">${inner}</div>` : ""}</div></div>`;
};

/* ---------- teaching slides: real screen + numbered callouts that match the list ---------- */
G.dims = src => (C.dims || {})[src] || (/shots\/hd\//.test(src) ? [1600, 1000] : src === "shots/dash-credits.jpg" ? [750, 255] : [800, 500]);
G.slideHTML = (deck, i) => {
  const E = G.esc, D = C.teach[deck], sl = D.slides[i] || {}, marks = sl.marks || [];
  const head = `<div class="row" style="gap:8px"><span class="pill">${E(D.title)} · ${i + 1} of ${D.slides.length}</span>${sl.tag ? `<span class="tag">${E(sl.tag)}</span>` : ""}</div>`;
  if (!sl.img) return `<div class="tcard rise">${head}<h2 class="qbig">${E(sl.title)}</h2>${sl.text ? `<p class="lede big">${E(sl.text)}</p>` : ""}${sl.points ? `<ul class="tpoints">${sl.points.map((p, k) => `<li class="rise" style="animation-delay:${.2 + k * .25}s"><span>${E(p[0])}</span><div>${E(p[1])}</div></li>`).join("")}</ul>` : ""}</div>`;
  const [w, h] = G.dims(sl.img);
  return `<div class="teach rise"><div class="tleft"><div class="tshot" style="max-width:${Math.round(w * 1.25)}px"><img src="${E(sl.img)}" alt="Opus1 screen from the Hogwarts test school">${marks.map((m, k) => `<span class="mk" style="left:${m.x / w * 100}%;top:${m.y / h * 100}%;animation-delay:${.25 + k * .18}s">${m.n}</span>`).join("")}</div>${sl.nav ? G.navBoard("calendar") : ""}</div>
    <div class="tside">${head}<h2 class="qbig" style="font-size:clamp(24px,2.6vw,36px)">${E(sl.title)}</h2><p class="lede">${E(sl.text)}</p>
      ${marks.length ? `<ol class="mlist">${marks.map((m, k) => `<li class="rise" style="animation-delay:${.25 + k * .18}s"><span class="mk s">${m.n}</span><span>${E(m.t)}</span></li>`).join("")}</ol>` : ""}
</div></div>`;
};

/* ---------- timer ---------- */
G.remain = S => !S ? 0 : S.paused ? S.paused : S.endsAt ? Math.max(0, S.endsAt - B.now()) : 0;
G.timerHTML = S => {
  if (!S || (!S.endsAt && !S.paused)) return "";
  const r = G.remain(S), pct = S.dur ? Math.max(0, Math.min(100, r / S.dur * 100)) : 0;
  return `<div class="row" style="gap:12px"><div class="timer ${r < 10000 && !S.paused ? "low" : ""}" style="flex:1"><i style="width:${pct}%"></i></div><b class="disp" style="font-size:24px;min-width:52px;text-align:right">${S.paused ? "II" : Math.ceil(r / 1000)}</b></div>`;
};
G.quizItem = v => (C.quiz[v.set] || { items: [] }).items[v.i] || {};

/* ---------- the shared view, used by the Stage and by every player (o.player = answers are clickable here) ---------- */
G.top5 = (S, players) => `<div class="lb">${Object.keys(players).map(u => ({ u, c: S.coins?.[u] ?? G.START })).sort((a, b) => b.c - a.c).slice(0, 5).map((r, i) => `<div class="r rise" style="animation-delay:${i * .05}s"><span class="disp">${i + 1}</span><b>${G.esc(players[r.u].emoji)}</b><span>${G.esc(players[r.u].name)}</span>${G.coins(r.c)}</div>`).join("") || '<span class="dim">No crew yet.</span>'}</div>`;
const LET = "ABCD";
G.renderMain = (S, players, o = {}) => {
  const v = S.view || {}, ph = S.phase, n = Object.keys(players).length, E = G.esc, P = !!o.player;
  const count = (k, what) => P ? "" : `<div class="count"><b class="disp">${k || 0}</b> of ${v.tot ?? n} ${what}</div>`;
  if (ph === "lobby") return `<div class="lobbygrid"><div class="grid" style="gap:18px"><h1 class="logo">Grand Theft<small>Opus</small></h1><p class="lede">${E(C.edition)}</p>
    <div class="crew">${Object.values(players).map(p => `<span class="p ${p.on === false ? "off" : ""}"><b>${E(p.emoji)}</b>${E(p.name)}</span>`).join("") || '<span class="dim">The streets are quiet…</span>'}</div></div>
    ${o.joinBox || ""}</div>`;
  if (ph === "chapter") return `<div class="split2"><div>${G.navBoard(v.area, S.unlocked || {})}</div><div class="grid" style="gap:14px;align-content:start">
    <div class="tc-k">Chapter ${E(v.n)}</div><h2 class="qbig">${E(v.title)}</h2><p class="lede"><b>By the end:</b> ${E(v.goal)}</p>
    <div class="row" style="gap:14px"><span class="dice" data-dice="${v.dice}">🎲</span><div class="big" style="font-size:22px" data-crate>${E(v.crate)}</div></div>${G.top5(S, players)}</div></div>`;
  if (ph === "teach") return G.slideHTML(v.deck, v.i || 0);
  if (ph === "quiz" || ph === "quiz-reveal") {
    const rev = ph === "quiz-reveal", it = G.quizItem(v), Q = C.quiz[v.set], ord = v.order || (it.options || []).map((_, i) => i), mine = o.mine, open = P && !rev && mine == null;
    const hdr = `<div class="row" style="gap:8px"><span class="pill">${E(Q.title)} · ${(v.i || 0) + 1} of ${v.of}</span><span class="pill ${it.kind === "scenario" ? "scen" : ""}">${it.kind === "scenario" ? "Scenario" : "Quick check"}</span></div>`;
    const pic = it.img ? `<figure class="qpic"><img src="${E(it.img)}" alt="Opus1 screen from the Hogwarts test school" data-zoomable><figcaption class="dim">Click the screen to enlarge it</figcaption></figure>` : "";
    return `${it.img ? `<div class="qsplit">${pic}<div>` : ""}${hdr}
      <h2 class="qbig q2">${E(it.prompt)}</h2>
      <div class="qopts">${ord.map((k, j) => { const cls = rev ? (k === it.a ? "truth" : mine == k ? "wrongpick" : "gone") : mine == k ? "on" : ""; const inner = `<span class="ql">${LET[j]}</span><span class="qt">${E(it.options[k])}</span>${rev ? `<span class="qc">${(v.counts || [])[k] || 0}</span>` : ""}`;
        return open ? `<button class="qo" data-qa="${k}">${inner}</button>` : `<div class="qo ${cls}">${inner}</div>`; }).join("")}</div>
      ${rev ? `<div class="why rise"><b>Why:</b> ${E(it.why)}${it.reply ? `<div class="reply"><span class="dim">What you could say</span>${E(it.reply)}</div>` : ""}</div>` : count(v.n, "answered")}${it.img ? "</div></div>" : ""}`;
  }
  if (ph === "bluff-write") return `<div class="pill" style="justify-self:start">The Great Opus Bluff · write a convincing fake</div><h2 class="qbig">${E(v.q)}</h2><div class="row" style="font-size:22px"><b class="disp" style="font-size:40px;color:var(--teal)">${v.n || 0}</b><span class="dim">of ${n} fakes in</span></div>`;
  if (ph === "bluff-vote" || ph === "bluff-reveal") {
    const rev = ph === "bluff-reveal", order = v.order || [], gone = rev ? order.slice(0, v.rev) : [], done = rev && v.rev >= order.length, ownId = o.ownId, s = o.sel;
    return `<div class="pill" style="justify-self:start">${rev ? "The reveal" : "Find the real answer"}</div><h2 class="qbig" style="font-size:clamp(26px,3.2vw,44px)">${E(v.q)}</h2>
      <div class="sopts">${(v.opts || []).map(op => { const g = gone.includes(op.id), t = done && op.id === v.truthId;
        if (P && !rev) return `<button class="sopt pick ${s === op.id ? "on" : ""}" data-o="${E(op.id)}" ${op.id === ownId || o.locked ? "disabled" : ""}>${E(op.t)}${op.id === ownId ? " <span class='dim'>(yours)</span>" : ""}</button>`;
        return `<div class="sopt ${g ? "gone" : ""} ${t ? "truth" : ""}">${E(op.t)}${g ? `<span class="fool">fooled ${v.counts[op.id]}</span>` : ""}${t ? `<span class="stamp">THE TRUTH · ${v.counts[op.id]} found it</span>` : ""}</div>`; }).join("")}</div>
      ${!rev ? count(v.n, "votes in") : ""}`;
  }
  if (ph === "learn") return `<div class="learn"><div class="grid" style="gap:12px"><span class="tag">${E(v.tag || "Opus1")}</span><h2 class="qbig">${E(v.title)}</h2><p class="lede">${E(v.body)}</p></div><div>${v.img ? `<img src="${E(v.img)}" alt="Opus1 screen from the Hogwarts test school" style="max-width:1000px">` : G.top5(S, players)}</div></div>`;
  if (ph === "majority" || ph === "majority-reveal") {
    const rev = ph === "majority-reveal", counts = v.counts || [], max = Math.max(1, ...counts);
    return `<div class="pill" style="justify-self:start">Majority Rules · ${rev ? "the room has spoken" : "pick your favourite, then predict the room's"}</div><h2 class="qbig" style="font-size:clamp(26px,3.2vw,44px)">${E(C.majority.q)}</h2>
      ${rev ? `<div class="bars">${C.majority.options.map((op, i) => `<div class="barrow ${(v.top || []).includes(i) ? "top" : ""}"><span>${E(op.t)}</span><span class="b"><i data-w="${counts[i] / max * 100}"></i></span><span class="disp">${counts[i]}</span></div>`).join("")}</div>` : `<p class="lede">${P ? "Make your picks on the right." : ""}</p>${count(v.n, "in")}`}`;
  }
  if (ph === "missions") {
    const tot = Math.max(1, v.total || n);
    return `<div class="split2"><div>${G.navBoard(v.area, S.unlocked || {})}</div><div class="grid" style="gap:14px;align-content:start"><div class="pill" style="justify-self:start">${v.guided ? "Guided practice" : "Mission"} · self-paced on your own screen</div>
      ${(v.ids || []).map(id => { const m = G.mission(id), d = (v.done || {})[id] || 0, p = (v.prog || {})[id] || 0; return `<div><div class="row" style="justify-content:space-between;font-weight:800;font-size:19px"><span>${E(m.title)}</span><span class="disp">${d} / ${tot}</span></div><div class="timer" style="height:16px;margin-top:6px"><i style="width:${d / tot * 100}%"></i></div><div class="dim" style="font-size:13px;margin-top:4px">${p} in progress · ${m.steps.length} steps</div></div>`; }).join("")}
      ${P ? "" : `<div class="crew small">${Object.entries(players).map(([u, p]) => { const w = (v.who || {})[u], m = G.mission((v.ids || [])[0]); return `<span class="p ${w === "d" ? "done" : ""} ${p.on === false ? "off" : ""}"><b>${E(p.emoji)}</b>${E(p.name)}<i>${w === "d" ? "✅" : w != null ? `${w + 1}/${m.steps.length}` : "…"}</i></span>`; }).join("")}</div>`}
      <p class="dim">Take your time. Your host moves on when the crew is done.</p></div></div>`;
  }
  if (ph === "standings") {
    const rows = v.rows || [], st = S.streak || {}, top = rows.slice(0, 6), climb = rows.find(r => r.u === v.climb), hot = Object.entries(st).sort((a, b) => b[1] - a[1]).filter(([u]) => players[u]).slice(0, 3);
    return `<div class="standings"><div class="grid" style="gap:10px;align-content:start"><div class="tc-k">Standings</div><div class="lb big">${top.map((r, i) => `<div class="r rise" style="animation-delay:${i * .08}s"><span class="disp">${i + 1}</span><b>${E(r.emoji)}</b><span>${E(r.name)}${st[r.u] >= 2 ? ` <span class="fire">🔥${st[r.u]}</span>` : ""}</span><span class="mv ${r.move > 0 ? "up" : r.move < 0 ? "dn" : ""}">${r.move > 0 ? "▲" + r.move : r.move < 0 ? "▼" + -r.move : ""}</span>${G.coins(r.c)}</div>`).join("") || '<span class="dim">No crew yet.</span>'}</div>${rows.length > top.length ? `<div class="dim">…and ${rows.length - top.length} more chasing.</div>` : ""}</div>
      <div class="grid" style="gap:14px;align-content:start">${climb ? `<div class="card hilite"><div class="tc-k">Biggest climber</div><div class="hl-big">${E(climb.emoji)} ${E(climb.name)}</div><div class="dim">▲ ${climb.move} ${climb.move === 1 ? "place" : "places"} · +${G.fmt(climb.gain)} this chapter</div></div>` : ""}
      ${hot.length ? `<div class="card hilite"><div class="tc-k">On a streak</div>${hot.map(([u, k]) => `<div class="hl-mid">${E(players[u].emoji)} ${E(players[u].name)} <span class="fire">🔥 ${k} in a row</span></div>`).join("")}</div>` : ""}
      ${v.next ? `<div class="card"><div class="tc-k">Up next</div><div class="hl-mid">${E(v.next)}</div></div>` : ""}</div></div>`;
  }
  if (ph === "quip" || ph === "quip-result") {
    const res = ph === "quip-result", pick = P && !res && !o.locked;
    const side = s => pick ? `<button class="q pick ${o.voted === s ? "on" : ""}" data-q="${s}">${E(v[s])}</button>` : `<div class="q ${res && (s === "a" ? v.va > v.vb : v.vb > v.va) ? "win" : ""} ${o.voted === s ? "on" : ""}">${E(v[s])}${res ? `<div class="disp" style="font-size:36px;color:var(--gold);margin-top:8px">${s === "a" ? v.va : v.vb} 🗳️</div>` : ""}</div>`;
    return `<div class="pill" style="justify-self:start">Quip face-off ${(v.i || 0) + 1} of ${v.of}</div><h2 class="qbig" style="font-size:clamp(24px,3vw,40px)">${E(v.prompt)}</h2>
      <div class="vs">${side("a")}<div class="x">VS</div>${side("b")}</div>${!res ? count(v.n, "votes in · authors stay anonymous") : ""}`;
  }
  if (ph === "wager-bonus") return `<div class="split2"><div>${G.navBoard("reporting", S.unlocked || {})}</div><div class="grid" style="gap:14px;align-content:start"><h2 class="qbig">The Last Score</h2><p class="lede">One question. Wager what you dare. Nobody drops below ${G.coins(G.FLOOR)}.</p><div class="card">🚗 Getaway cars sent to <b>${v.n}</b> crew ${v.n === 1 ? "member" : "members"} who needed a boost.</div></div></div>`;
  if (ph === "wager" || ph === "wager-reveal") {
    const rev = ph === "wager-reveal", a = o.sel;
    return `<div class="pill" style="justify-self:start">The Last Score · ${rev ? "the vault opens" : "answer and wager"}</div><h2 class="qbig" style="font-size:clamp(24px,3vw,40px)">${E(C.wager.q)}</h2>
      <div class="qopts">${C.wager.options.map((t, i) => { const inner = `<span class="ql">${LET[i]}</span><span class="qt">${E(t)}</span>${rev ? `<span class="qc">${(v.counts || [])[i] || 0}</span>` : ""}`;
        return P && !rev && !o.locked ? `<button class="qo ${a == i ? "on" : ""}" data-a="${i}">${inner}</button>` : `<div class="qo ${rev ? (i === v.answer ? "truth" : a == i ? "wrongpick" : "gone") : a == i ? "on" : ""}">${inner}</div>`; }).join("")}</div>
      ${rev ? `<div class="why rise">${E(C.wager.learn)}</div>` : count(v.n, "wagers locked")}`;
  }
  if (ph === "podium") {
    const r = v.rank || [], rev = v.rev || 0;
    return `<h2 class="logo" style="font-size:clamp(40px,6vw,64px);text-align:center">Crime pays (fictionally)</h2>
      <div class="row" style="justify-content:center;align-items:flex-end;gap:16px;margin:18px 0">${[1, 0, 2].map(i => r[i] && rev >= 3 - i ? `<div class="card rise" style="text-align:center;min-width:170px;${i === 0 ? "transform:scale(1.12);border-color:var(--gold)" : ""}"><div style="font-size:52px">${E(r[i].emoji)}</div><b style="font-size:20px">${E(r[i].name)}</b><div>${G.coins(r[i].c)}</div><div class="disp" style="font-size:38px;color:${["var(--gold)", "#d6d6e0", "#e09a5a"][i]}">${i + 1}${["st", "nd", "rd"][i]}</div></div>` : r[i] ? `<div class="card" style="min-width:170px;text-align:center;opacity:.35"><div style="font-size:52px">❔</div><div class="disp" style="font-size:38px">${i + 1}</div></div>` : "").join("")}</div>
      ${rev === 0 ? `<div class="lb" style="max-width:620px;margin:0 auto">${r.slice(3).map((x, i) => `<div class="r rise" style="animation-delay:${i * .07}s"><span class="disp">${i + 4}</span><b>${E(x.emoji)}</b><span>${E(x.name)}</span>${G.coins(x.c)}</div>`).join("")}</div>` : ""}`;
  }
  if (ph === "finale") {
    const F = C.finale, ch = v.champ;
    return `<div class="finale"><div class="confetti" aria-hidden="true">${Array.from({ length: 36 }, (_, i) => `<i style="left:${(i * 2.77) % 100}%;animation-delay:${(i % 9) * .35}s;background:${["#ffc83a", "#24e3c8", "#ff5c9f", "#a78bfa", "#3ee08f"][i % 5]}"></i>`).join("")}</div>
      <div class="grid" style="gap:16px;align-content:start"><div class="tc-k">Mission complete</div><h2 class="qbig fin-t">${E(F.title)}</h2>
        ${ch ? `<div class="card hilite champ"><div class="tc-k">Champion</div><div class="hl-big">${E(ch.emoji)} ${E(ch.name)}</div><div>${G.coins(ch.c)}</div></div>` : ""}
        <div class="awards">${(v.awards || []).map(a => `<div class="card"><div class="tc-k">${E(a.t)}</div><div class="hl-mid">${E(a.emoji)} ${E(a.name)}</div><div class="dim">${E(a.d)}</div></div>`).join("")}</div>
        <div class="row" style="gap:14px;align-items:center">${G.portrait("opus", 56)}<p class="lede" style="margin:0"><b>Opus McOpusface:</b> “${E(F.line)}”</p></div></div>
      <div class="grid" style="gap:12px;align-content:start"><div class="tc-k">What you can do now</div><ul class="tpoints">${F.takeaways.map((t, k) => `<li class="rise" style="animation-delay:${.4 + k * .2}s"><span>${E(t[0])}</span><div>${E(t[1])}</div></li>`).join("")}</ul>
        <div class="dim">${v.crew || 0} crew · ${v.missions || 0} missions passed · Thanks for playing Grand Theft Opus.</div></div></div>`;
  }
  return `<div class="dim">Waiting for the host…</div>`;
};
// Plays the shared animations (dice, bars) after renderMain output is in the page.
G.afterMain = (root, S, changed) => {
  root.querySelectorAll("[data-zoomable], .tshot img").forEach(img => img.onclick = () => { const o = document.createElement("div"); o.className = "zoomov"; o.innerHTML = `<img src="${img.getAttribute("src")}" alt=""><span class="dim">Click anywhere to close</span>`; o.onclick = () => o.remove(); document.body.appendChild(o); });
  requestAnimationFrame(() => root.querySelectorAll("[data-w]").forEach(i => i.style.width = i.dataset.w + "%"));
  const d = root.querySelector("[data-dice]"), c = root.querySelector("[data-crate]"), face = () => ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][Number(d.dataset.dice) - 1] || "🎲";
  if (d && changed) { d.classList.add("roll"); if (c) c.style.visibility = "hidden"; G.sfx.dice(); setTimeout(() => { d.classList.remove("roll"); d.textContent = face(); if (c) c.style.visibility = ""; G.sfx.coin(); }, 1300); }
  else if (d) d.textContent = face();
};
// Phase-change effects, played locally on every screen. Only chapters get a title card.
G.phaseFx = (S, prevKey, key) => {
  if (prevKey == null || prevKey === key) return;
  const v = S.view || {};
  if (S.phase === "chapter") G.titleCard("Chapter " + v.n, v.title, "", 2200);
  else if (S.phase === "finale") { G.sfx.passed(); G.titleCard("Mission complete", C.finale.title, v.champ ? `Champion: ${v.champ.emoji} ${v.champ.name}` : "", 3600); }
  else if (S.phase.endsWith("reveal") || S.phase === "learn") G.sfx.reveal();
};
// Host-triggered previews: S.fx = {type, id, at}
let lastFx = 0;
G.playFx = S => {
  const f = S && S.fx; if (!f || !f.at || f.at <= lastFx) return; const first = !lastFx; lastFx = f.at; if (first && B.now() - f.at > 8000) return;
  if (f.type === "title") G.titleCard("Chapter 1", "Welcome to Opus1", "", 2200);
  if (f.type === "passed") G.passedCard("Test Mission", 550, "Preview of the mission-passed sequence.");
  if (f.type === "nice") { G.sfx.coin(); G.cinematic({ cls: "nicefx", noClose: true, html: '<div class="nice">NICE!</div>' }, 900); }
};
})();
