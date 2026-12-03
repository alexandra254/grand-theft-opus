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
G.COIN = '<img class="coinimg" src="../assets/coin.png" alt="Payam coins">';
G.coins = n => `<span class="coin">${G.fmt(n)} ${G.COIN}</span>`;
const words = s => new Set(G.norm(s).split(" ").filter(w => w.length > 2));
G.similar = (a, b) => { const na = G.norm(a), nb = G.norm(b); if (!na || !nb) return false; if (na === nb) return true; const A = words(a), W = words(b); if (!A.size || !W.size) return false; let i = 0; A.forEach(w => W.has(w) && i++); return i / Math.max(A.size, W.size) >= 0.75; };
G.toast = (html, ms = 2800) => { const t = document.createElement("div"); t.className = "toast"; t.innerHTML = html; document.body.appendChild(t); setTimeout(() => t.remove(), ms); };
G.mission = id => C.missions.find(m => m.id === id);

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
  title: () => { tone([110, 165], 1.2, "sawtooth", .05); tone([220, 330], 1, "triangle", .06, .3); }
};
// Voice lines: an optional recorded file per line (audio/vo/*.mp3). Played one at a time; text always shown.
G.voice = src => { if (!A.voice || !src) return; A.vq = A.vq.then(() => new Promise(res => { const a = new Audio(src); A.cur = a; a.onended = a.onerror = () => res(); a.play().catch(() => res()); })); };
G.stopVoice = () => { try { A.cur && A.cur.pause(); } catch (e) {} A.vq = Promise.resolve(); };
G.toggleRadio = () => { A.radio = A.radio || Object.assign(new Audio("../radio.mp3"), { loop: true, volume: .3 }); if (A.radio.paused) A.radio.play().catch(() => {}); else A.radio.pause(); return !A.radio.paused; };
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

/* ---------- Opus City map ---------- */
const ICON = {
  calendar: '<rect x="-12" y="-10" width="24" height="22" rx="3" fill="none" stroke="currentColor" stroke-width="3"/><path d="M-12 -3h24M-6 -14v6M6 -14v6" stroke="currentColor" stroke-width="3"/>',
  person: '<circle cx="0" cy="-5" r="6" fill="currentColor"/><path d="M-11 12c1-8 6-11 11-11s10 3 11 11z" fill="currentColor"/>',
  people: '<circle cx="-6" cy="-5" r="5" fill="currentColor"/><circle cx="7" cy="-4" r="4" fill="currentColor"/><path d="M-15 11c1-7 5-9 9-9s8 2 9 9zM4 11c1-5 3-7 6-7s6 2 7 7z" fill="currentColor"/>',
  gear: '<circle r="6" fill="none" stroke="currentColor" stroke-width="4"/><path d="M0 -14v5M0 9v5M-14 0h5M9 0h5M-10 -10l4 4M6 6l4 4M-10 10l4-4M6 -6l4-4" stroke="currentColor" stroke-width="4"/>',
  chart: '<path d="M-11 12V2M-3 12V-8M5 12V-2M13 12V-12" stroke="currentColor" stroke-width="5"/>',
  swap: '<path d="M-12 -5h20l-5-5M12 5h-20l5 5" fill="none" stroke="currentColor" stroke-width="3.5"/>'
};
G.mapSVG = (active, unlocked = {}, done = {}) => {
  const D = C.districts, ay = i => 120 + i * 70, tgt = D.findIndex(d => d.id === active), cur = D[tgt];
  const bld = (x, w, h, c) => `<rect x="${x}" y="${470 - h}" width="${w}" height="${h}" fill="${c}"/>` + Array.from({ length: Math.floor(h / 26) }, (_, r) => Array.from({ length: Math.floor(w / 18) }, (_, k) => `<rect x="${x + 6 + k * 18}" y="${470 - h + 10 + r * 26}" width="8" height="12" fill="${(r + k) % 3 ? "#ffd86b" : "#3a2a5c"}" opacity=".8"/>`).join("")).join("");
  return `<svg viewBox="0 0 1000 560" role="img" aria-label="Opus City map"><defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b1a4a"/><stop offset=".7" stop-color="#ff6a6a"/><stop offset="1" stop-color="#ffb35c"/></linearGradient></defs>
  <rect width="1000" height="560" rx="22" fill="#1a1030"/><rect x="200" y="96" width="780" height="420" rx="16" fill="url(#sky)"/><circle cx="820" cy="300" r="70" fill="#ffd36b" opacity=".85"/>
  ${bld(230, 90, 150, "#2a1846")}${bld(330, 70, 230, "#24143e")}${bld(410, 110, 180, "#2e1a4f")}${bld(530, 80, 280, "#1f1236")}${bld(620, 120, 160, "#2a1846")}${bld(750, 60, 210, "#24143e")}${bld(820, 130, 140, "#2e1a4f")}
  <rect x="200" y="470" width="780" height="46" fill="#120a22"/>
  <text x="590" y="150" text-anchor="middle" font-family="Anton,Impact" font-size="50" fill="#fff" stroke="#1a0f2c" stroke-width="2" paint-order="stroke">${G.esc(cur ? cur.name : "Opus City")}</text>
  <text x="590" y="188" text-anchor="middle" font-family="Inter" font-weight="800" font-size="20" fill="#fff5e8">${G.esc(cur ? cur.area : "")}</text>
  <rect x="20" y="20" width="960" height="56" rx="14" fill="#2a2140"/><path d="M40 48H960" stroke="#ffc83a" stroke-width="3" stroke-dasharray="22 16"/>
  <rect x="560" y="30" width="300" height="36" rx="10" fill="#fff"/><text x="578" y="54" font-family="Inter" font-size="18" fill="#777">Search Highway…</text>
  <text x="40" y="56" font-family="Anton,Impact" font-size="22" fill="#ffc83a">OPUS CITY</text>
  <rect x="20" y="96" width="160" height="440" rx="14" fill="#231a36"/>
  ${D.map((d, i) => { const on = i === tgt, ok = done[d.id], lock = d.soon; return `<g transform="translate(100 ${ay(i)})" style="color:${on ? "#140d22" : lock ? "#6f6390" : "#fff5e8"}">
    <rect x="-70" y="-28" width="140" height="56" rx="12" fill="${on ? "#24e3c8" : ok ? "#2f4a3e" : "#2f2449"}" stroke="${on ? "#fff" : ok ? "#3ee08f" : "#3a2d57"}" stroke-width="2"/><g transform="translate(-42 0)">${ICON[d.icon] || ""}</g>
    <text x="-20" y="-3" font-family="Inter" font-weight="800" font-size="12.5" fill="currentColor">${G.esc(d.name.replace(/^The /, ""))}</text>
    <text x="-20" y="14" font-family="Inter" font-size="10.5" fill="currentColor" opacity=".8">${lock ? "🚧 coming soon" : ok ? "✓ unlocked" : unlocked[d.id] ? "open" : "locked"}</text></g>`; }).join("")}
  ${tgt >= 0 ? `<g transform="translate(184 ${ay(tgt)})"><text font-size="34" y="12">🏎️</text></g>` : ""}</svg>`;
};

/* ---------- timer ---------- */
G.remain = S => !S ? 0 : S.paused ? S.paused : S.endsAt ? Math.max(0, S.endsAt - B.now()) : 0;
G.timerHTML = S => {
  if (!S || (!S.endsAt && !S.paused)) return "";
  const r = G.remain(S), pct = S.dur ? Math.max(0, Math.min(100, r / S.dur * 100)) : 0;
  return `<div class="row" style="gap:12px"><div class="timer" style="flex:1"><i style="width:${pct}%"></i></div><b class="disp" style="font-size:24px;min-width:52px;text-align:right">${S.paused ? "II" : Math.ceil(r / 1000)}</b></div>`;
};

/* ---------- the shared "big screen" view, used by the Stage and by every player ---------- */
G.top5 = (S, players) => `<div class="lb">${Object.keys(players).map(u => ({ u, c: S.coins?.[u] ?? G.START })).sort((a, b) => b.c - a.c).slice(0, 5).map((r, i) => `<div class="r rise" style="animation-delay:${i * .05}s"><span class="disp">${i + 1}</span><b>${G.esc(players[r.u].emoji)}</b><span>${G.esc(players[r.u].name)}</span>${G.coins(r.c)}</div>`).join("") || '<span class="dim">No crew yet.</span>'}</div>`;
G.renderMain = (S, players, o = {}) => {
  const v = S.view || {}, ph = S.phase, n = Object.keys(players).length, E = G.esc;
  if (ph === "lobby") return `<div class="lobbygrid"><div class="grid" style="gap:18px"><h1 class="logo">Grand Theft<small>Opus</small></h1><p class="lede">${E(C.edition)}</p>
    <div class="crew">${Object.values(players).map(p => `<span class="p"><b>${E(p.emoji)}</b>${E(p.name)}</span>`).join("") || '<span class="dim">The streets are quiet…</span>'}</div></div>
    ${o.joinBox || ""}</div>`;
  if (ph === "cine") { const c = C.cine[v.id] || {}; return `<div class="grid" style="gap:18px;max-width:900px"><div class="tc-k">${E(c.kicker)}</div><h2 class="qbig">${E(c.title)}</h2><p class="lede">${E(c.sub)}</p>${c.call ? `<div class="card row" style="gap:16px;align-items:flex-start">${G.portrait(c.call.who, 64)}<div><b>${E(G.who(c.call.who).name)}</b>${c.call.lines.map(l => `<p style="margin:6px 0">${E(l)}</p>`).join("")}</div></div>` : ""}</div>`; }
  if (ph === "map") return `<div class="split2"><div class="mapwrap">${G.mapSVG(v.to, S.unlocked || {}, S.unlocked || {})}</div><div class="grid" style="gap:14px"><div class="radio"><b>📻 Payam FM</b><p>${E(v.radio || "")}</p><span class="dim">— Chopin Broccoli</span></div><div><span class="dice" data-dice="${v.dice}">🎲</span></div><div class="big" style="font-size:26px" data-crate>${E(v.crate)}</div>${G.top5(S, players)}</div></div>`;
  if (ph === "rapid" || ph === "rapid-reveal") {
    const rev = ph === "rapid-reveal", it = v.item || {}, frame = { opus: "Inside Opus1", family: "Talking to a family", money: "Money matters" }[it.ctx] || "";
    return `<div class="pill" style="justify-self:start">${E(v.title)} · ${(v.i || 0) + 1} of ${v.of}</div><div class="stroop ctx-${E(it.ctx)}"><span class="ctxlbl">${E(frame)}</span><span class="word">${E(it.word)}</span></div><h2 class="qbig" style="font-size:clamp(24px,3vw,40px)">${E(it.prompt)}</h2>
      <div class="sopts">${(it.options || []).map((t, i) => `<div class="sopt ${rev ? (i === v.a ? "truth" : "gone") : ""}">${E(t)}${rev ? `<span class="fool" style="color:${i === v.a ? "var(--good)" : "var(--pink)"}">${(v.counts || [])[i] || 0}</span>` : ""}</div>`).join("")}</div>
      ${rev ? `<p class="lede" style="margin-top:12px">${E(v.why)}</p>` : `<div class="dim" style="margin-top:10px">${v.n || 0} of ${n} answered</div>`}`;
  }
  if (ph === "bluff-write") return `<div class="pill" style="justify-self:start">The Great Opus Bluff · write a convincing fake</div><h2 class="qbig">${E(v.q)}</h2><div class="row" style="font-size:22px"><b class="disp" style="font-size:40px;color:var(--teal)">${v.n || 0}</b><span class="dim">of ${n} fakes in</span></div>`;
  if (ph === "bluff-vote" || ph === "bluff-reveal") {
    const rev = ph === "bluff-reveal", order = v.order || [], gone = rev ? order.slice(0, v.rev) : [], done = rev && v.rev >= order.length;
    return `<div class="pill" style="justify-self:start">${rev ? "The reveal" : "Find the real answer · wager on your device"}</div><h2 class="qbig" style="font-size:clamp(26px,3.2vw,44px)">${E(v.q)}</h2>
      <div class="sopts">${(v.opts || []).map(op => { const g = gone.includes(op.id), t = done && op.id === v.truthId; return `<div class="sopt ${g ? "gone" : ""} ${t ? "truth" : ""}">${E(op.t)}${g ? `<span class="fool">fooled ${v.counts[op.id]}</span>` : ""}${t ? `<span class="stamp">THE TRUTH · ${v.counts[op.id]} found it</span>` : ""}</div>`; }).join("")}</div>
      ${!rev ? `<div class="dim" style="margin-top:12px">${v.n || 0} of ${n} votes in</div>` : ""}`;
  }
  if (ph === "learn") return `<div class="learn"><div class="grid" style="gap:12px"><span class="tag">${E(v.tag || "Opus1")}</span><h2 class="qbig">${E(v.title)}</h2><p class="lede">${E(v.body)}</p></div><div>${v.img ? `<img src="${E(v.img)}" alt="Opus1 screen from the Hogwarts test school">` : G.top5(S, players)}</div></div>`;
  if (ph === "majority" || ph === "majority-reveal") {
    const rev = ph === "majority-reveal", counts = v.counts || [], max = Math.max(1, ...counts);
    return `<div class="pill" style="justify-self:start">Majority Rules · ${rev ? "the room has spoken" : "pick your favourite, then predict the room's"}</div><h2 class="qbig" style="font-size:clamp(26px,3.2vw,44px)">${E(C.majority.q)}</h2>
      <div class="bars">${C.majority.options.map((op, i) => `<div class="barrow ${rev && (v.top || []).includes(i) ? "top" : ""}"><span>${E(op.t)}</span><span class="b"><i data-w="${rev ? counts[i] / max * 100 : 0}"></i></span><span class="disp">${rev ? counts[i] : ""}</span></div>`).join("")}</div>${!rev ? `<div class="dim" style="margin-top:10px">${v.n || 0} of ${n} in</div>` : ""}`;
  }
  if (ph === "missions") {
    const tot = Math.max(1, v.total || n);
    return `<div class="split2"><div class="mapwrap">${G.mapSVG(v.district, S.unlocked || {}, S.unlocked || {})}</div><div class="grid" style="gap:14px"><div class="pill" style="justify-self:start">Hogwarts missions · real Opus1 screens</div>
      ${(v.ids || []).map(id => { const m = G.mission(id), d = (v.done || {})[id] || 0, p = (v.prog || {})[id] || 0; return `<div><div class="row" style="justify-content:space-between;font-weight:800;font-size:19px"><span>${E(m.title)}</span><span class="disp">${d} / ${tot}</span></div><div class="timer" style="height:16px;margin-top:6px"><i style="width:${d / tot * 100}%"></i></div><div class="dim" style="font-size:13px;margin-top:4px">${p} in progress · ${m.steps.length} steps</div></div>`; }).join("")}
      <div class="card" style="font-size:16px">${(S.unlocked || {})[v.district] ? `🔓 <b>${E((C.districts.find(d => d.id === v.district) || {}).name)} unlocked!</b> Room bonus paid.` : `🔒 The district unlocks when 60% of the crew completes a mission here.`}</div></div></div>`;
  }
  if (ph === "quip" || ph === "quip-result") {
    const res = ph === "quip-result";
    return `<div class="pill" style="justify-self:start">Quip face-off ${(v.i || 0) + 1} of ${v.of}</div><h2 class="qbig" style="font-size:clamp(24px,3vw,40px)">${E(v.prompt)}</h2>
      <div class="vs"><div class="q ${res && v.va > v.vb ? "win" : ""}">${E(v.a)}${res ? `<div class="disp" style="font-size:36px;color:var(--gold);margin-top:8px">${v.va} 🗳️</div>` : ""}</div><div class="x">VS</div><div class="q ${res && v.vb > v.va ? "win" : ""}">${E(v.b)}${res ? `<div class="disp" style="font-size:36px;color:var(--gold);margin-top:8px">${v.vb} 🗳️</div>` : ""}</div></div>${!res ? `<div class="dim" style="margin-top:10px">${v.n || 0} votes in · authors stay anonymous</div>` : ""}`;
  }
  if (ph === "wager-bonus") return `<div class="split2"><div class="mapwrap">${G.mapSVG("cityhall", S.unlocked || {}, S.unlocked || {})}</div><div class="grid" style="gap:14px"><h2 class="qbig">The Last Score</h2><p class="lede">One question. Wager what you dare. Nobody drops below ${G.coins(G.FLOOR)}.</p><div class="card">🚗 Getaway cars sent to <b>${v.n}</b> crew ${v.n === 1 ? "member" : "members"} who needed a boost.</div></div></div>`;
  if (ph === "wager" || ph === "wager-reveal") {
    const rev = ph === "wager-reveal";
    return `<div class="pill" style="justify-self:start">The Last Score · ${rev ? "the vault opens" : "answer and wager"}</div><h2 class="qbig" style="font-size:clamp(24px,3vw,40px)">${E(C.wager.q)}</h2>
      <div class="sopts">${C.wager.options.map((t, i) => `<div class="sopt ${rev ? (i === v.answer ? "truth" : "gone") : ""}">${E(t)}${rev ? `<span class="fool" style="color:${i === v.answer ? "var(--good)" : "var(--pink)"}">${(v.counts || [])[i] || 0}</span>` : ""}</div>`).join("")}</div>${rev ? `<p class="lede">${E(C.wager.learn)}</p>` : `<div class="dim" style="margin-top:10px">${v.n || 0} of ${n} wagers locked</div>`}`;
  }
  if (ph === "podium") {
    const r = v.rank || [], rev = v.rev || 0;
    return `<h2 class="logo" style="font-size:clamp(40px,6vw,64px);text-align:center">Crime pays (fictionally)</h2>
      <div class="row" style="justify-content:center;align-items:flex-end;gap:16px;margin:18px 0">${[1, 0, 2].map(i => r[i] && rev >= 3 - i ? `<div class="card rise" style="text-align:center;min-width:170px;${i === 0 ? "transform:scale(1.12);border-color:var(--gold)" : ""}"><div style="font-size:52px">${E(r[i].emoji)}</div><b style="font-size:20px">${E(r[i].name)}</b><div>${G.coins(r[i].c)}</div><div class="disp" style="font-size:38px;color:${["var(--gold)", "#d6d6e0", "#e09a5a"][i]}">${i + 1}${["st", "nd", "rd"][i]}</div></div>` : r[i] ? `<div class="card" style="min-width:170px;text-align:center;opacity:.35"><div style="font-size:52px">❔</div><div class="disp" style="font-size:38px">${i + 1}</div></div>` : "").join("")}</div>
      ${rev === 0 ? `<div class="lb" style="max-width:620px;margin:0 auto">${r.slice(3).map((x, i) => `<div class="r rise" style="animation-delay:${i * .07}s"><span class="disp">${i + 4}</span><b>${E(x.emoji)}</b><span>${E(x.name)}</span>${G.coins(x.c)}</div>`).join("")}</div>` : ""}`;
  }
  return `<div class="dim">Waiting for the host…</div>`;
};
// Plays the shared animations (dice, bars) after renderMain output is in the page.
G.afterMain = (root, S, changed) => {
  requestAnimationFrame(() => root.querySelectorAll("[data-w]").forEach(i => i.style.width = i.dataset.w + "%"));
  const d = root.querySelector("[data-dice]"), c = root.querySelector("[data-crate]");
  if (d && changed) { d.classList.add("roll"); if (c) c.style.visibility = "hidden"; G.sfx.dice(); setTimeout(() => { d.classList.remove("roll"); d.textContent = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][Number(d.dataset.dice) - 1] || "🎲"; if (c) c.style.visibility = ""; G.sfx.radio(); }, 1400); }
  else if (d) d.textContent = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"][Number(d.dataset.dice) - 1] || "🎲";
};
// Phase-change cinematics, played locally on every screen.
G.phaseFx = (S, prevKey, key) => {
  if (prevKey == null || prevKey === key) return;
  const v = S.view || {};
  if (S.phase === "cine" && C.cine[v.id]) { const c = C.cine[v.id]; G.titleCard(c.kicker, c.title, c.sub, 3600); }
  else if (S.phase === "missions") { const m = G.mission((v.ids || [])[0]); const d = C.districts.find(x => x.id === v.district); G.titleCard(d ? d.name : "Missions", (v.ids || []).map(id => G.mission(id).title).join(" · "), "Missions are live. Play them on your own device.", 2800); }
  else if (S.phase === "rapid" && v.i === 0) G.titleCard("Rapid round", v.title, C.rapid[v.set] ? C.rapid[v.set].sub : "", 2400);
  else if (S.phase.endsWith("reveal") || S.phase === "learn") G.sfx.reveal();
};
// Host-triggered effects (test previews and live cues): S.fx = {type, id, at}
let lastFx = 0;
G.playFx = S => {
  const f = S && S.fx; if (!f || !f.at || f.at <= lastFx) return; const first = !lastFx; lastFx = f.at; if (first && B.now() - f.at > 8000) return;
  if (f.type === "call") G.callCard(f.id, f.lines || [G.who(f.id).role]);
  if (f.type === "title") { const c = C.cine[f.id]; if (c) G.titleCard(c.kicker, c.title, c.sub); }
  if (f.type === "passed") G.passedCard("Test Mission", 550, "Preview of the mission-passed sequence.");
  if (f.type === "wanted") { G.sfx.siren(); G.cinematic({ cls: "wanted", html: `<div class="mp-k" style="color:var(--bad)">Wanted level</div>${G.wantedHTML(5)}<div class="tc-s">Preview of the five-star sequence.</div>` }, 3000); }
  if (f.type === "radio") { G.sfx.radio(); G.toast(`📻 <b>Payam FM</b> · ${G.esc(f.lines ? f.lines[0] : C.radio[0])}`, 5000); }
};
})();
