// Grand Theft Opus — player view (default) and Stage view (#stage). Every player sees the full game on their own screen.
(function () {
"use strict";
const C = window.GTO_CONTENT, B = window.GTO_BACKEND, G = window.GTO, E_ = G.esc;
const app = document.getElementById("app");
const P = new URLSearchParams(location.search);
const LOCALQ = B.local ? "&local" : "";
let ROOM = (P.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
const PRACTICE = P.get("practice") || "";
const rp = p => `rooms/${ROOM}/${p}`;
const rank = (S, players, uid) => Object.keys(players).map(u => ({ u, c: S?.coins?.[u] ?? G.START })).sort((a, b) => b.c - a.c).findIndex(x => x.u === uid) + 1;
const named = v => { const o = {}; Object.entries(v || {}).forEach(([u, p]) => { if (p && p.name) o[u] = p; }); return o; }; // ignore half-written records
const phaseKey = S => S ? [S.phase, S.step, S.view?.i ?? "", S.view?.qi ?? "", S.view?.rev ?? ""].join(":") : "";
function joinBox(compact) {
  const url = location.origin + location.pathname + `?room=${ROOM}${LOCALQ}`;
  return `<div class="joincard"><div><div style="font-weight:800">Join on your own computer</div><div class="code">${E_(ROOM)}</div><div class="joinlink light"><code>${E_(url)}</code><button class="btn sm" data-copyjoin="${E_(url)}">Copy</button></div>${compact ? "" : `<details style="margin-top:8px"><summary class="dim" style="font-size:13px">Show QR code</summary><div id="qr"></div></details>`}</div></div>`;
}
function bindJoinBox(root) {
  root.querySelectorAll("[data-copyjoin]").forEach(b => b.onclick = () => navigator.clipboard.writeText(b.dataset.copyjoin).then(() => G.toast("Link copied"), () => {}));
  const q = root.querySelector("#qr"); if (q && window.QRCode && !q.firstChild) new QRCode(q, { text: location.origin + location.pathname + `?room=${ROOM}${LOCALQ}`, width: 170, height: 170 });
}

/* ================= STAGE ================= */
window.GTO_STAGE = async function () {
  const me = await B.init(), meta = (await B.get(rp("meta"))) || {}, HOST = meta.host === me;
  let S = null, players = {}, prevKey = null, lastHTML = "", lastN = 0, connected = true;
  // Host remote: in the host's own browser the Stage drives the game through the host tab (same browser, no server).
  const remote = HOST && "BroadcastChannel" in window ? new BroadcastChannel("gto-remote-" + ROOM) : null;
  let hb = { at: 0, label: "Next ▶", paused: false };
  const send = cmd => remote && remote.postMessage({ cmd });
  if (remote) {
    remote.onmessage = e => { if (e.data && e.data.hb) { hb = Object.assign({ at: Date.now() }, e.data); paintRemote(); } };
    setInterval(() => { remote.postMessage({ tick: 1 }); paintRemote(); }, 1000);
    window.addEventListener("keydown", e => {
      if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "") || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key === " " || e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "back" : /^p$/i.test(e.key) ? "pause" : /^t$/i.test(e.key) ? "ext" : /^h$/i.test(e.key) ? "hide" : "";
      if (k === "hide") { document.body.classList.toggle("noremote"); return; }
      if (k) { e.preventDefault(); send(k); }
    });
  }
  function paintRemote() {
    if (!remote) return; let r = document.getElementById("remote");
    if (!r) { r = document.createElement("div"); r.id = "remote"; document.body.appendChild(r); r.onclick = e => { const c = e.target.closest("[data-rc]"); if (!c) return; if (c.dataset.rc === "openhost") window.open(location.pathname + `?room=${ROOM}${LOCALQ}#host`, "gto-host-" + ROOM); else send(c.dataset.rc); }; }
    const live = Date.now() - hb.at < 8000;
    const html = live ? `<button class="btn go" data-rc="next">${G.esc(hb.label)}</button><button class="btn sm" data-rc="pause">${hb.paused ? "Resume" : "Pause"}</button><button class="btn sm" data-rc="ext">+30 s</button><span class="dim rk">H hides this</span>`
      : `<span class="warn">Can't reach the host controls.</span><button class="btn sm" data-rc="openhost">Open host controls</button>`;
    if (r.dataset.h !== html) { r.innerHTML = html; r.dataset.h = html; }
  }
  B.onConnected(c => { connected = c; draw(); });
  B.on(rp("state"), v => { S = v; draw(); G.playFx(S); });
  B.on(rp("players"), v => { players = named(v); const n = Object.keys(players).length; if (n > lastN && S && S.phase === "lobby") G.sfx.join(); lastN = n; draw(); });
  setInterval(() => { const t = document.getElementById("stimer"); if (t && S) { t.innerHTML = G.timerHTML(S); const r = G.remain(S); if (r > 0 && r < 5500 && !S.paused) G.sfx.tick(); } }, 1000);
  function draw() {
    if (!S) { app.innerHTML = `<div class="wrap"><h1 class="logo">Grand Theft<small>Opus</small></h1><p class="dim">Waiting for the host…</p></div>`; return; }
    const key = phaseKey(S), changed = key !== prevKey;
    const html = `<div class="stage"><div class="sbar"><h1 class="logo">Grand Theft<small>Opus</small></h1><div class="row">${S.phase !== "lobby" ? `<span class="pill joinmini">Joining late? <b>${E_(location.host + location.pathname.replace(/\/$/, ""))}/?room=${E_(ROOM)}</b></span>` : ""}<span class="pill"><i class="dot ${connected ? "on" : ""}"></i>${Object.values(players).filter(p => p.on !== false).length} crew</span>${G.audioControls()}</div></div>
      <div class="smain"><div id="stimer" style="margin-bottom:12px">${G.timerHTML(S)}</div>${G.renderMain(S, players, { joinBox: joinBox(false) })}</div>
      <div class="footnote">All characters and screens are fictional demo content from Payam's Opus1 test school. Coins have no real value. Payam FM: original Payam piano theme · piano samples: Salamander Grand Piano V3 by Alexander Holm, CC BY 3.0.</div></div>`;
    if (html !== lastHTML || changed) { app.innerHTML = html; lastHTML = html; G.bindAudio(app, () => { lastHTML = ""; draw(); }); bindJoinBox(app); G.afterMain(app, S, changed); }
    G.phaseFx(S, prevKey, key); prevKey = key;
  }
  draw();
};

/* ================= PLAYER ================= */
window.GTO_PLAYER = async function () {
  if (!ROOM) return askRoom();
  app.innerHTML = `<div class="pbody"><h1 class="logo" style="font-size:48px">Grand Theft<small>Opus</small></h1><div class="card"><span class="dot"></span> Connecting to room <b>${E_(ROOM)}</b>…</div></div>`;
  const me = await B.init();
  const meta = await B.get(rp("meta"));
  if (!meta) return fail(`No room called <b>${E_(ROOM)}</b>. Check the link or the code your host shared.`, true);
  if (meta.ended) return fail(`Room <b>${E_(ROOM)}</b> has ended. Ask your host for the new link.`, true);
  let S = null, players = {}, claims = {}, myPriv = {}, myInputs = {}, connected = true, joined = false, prevKey = null;
  let pick = { name: "", emoji: "" }, sel = {}, lastNoteAt = 0;
  let lastHead = null, lastMain = null, lastDock = null, dockKey = null, drafts = {};
  let lastPainted = null;
  let practiceStarted = false;
  let MR = { rate: "", incl: false, a: {}, sent: false };
  let PM = { picks: {}, locked: false, res: null, practice: false, say: "" }, reacted = {}, fileOpen = false;
  const WORKPH = ["quiz", "bluff-write", "bluff-vote", "majority", "missions", "quip", "wager", "price", "myrate"];
  let M = null; // active mission: {id, m, step, wrong, hints, heat, start, practice, zoom, fb, hint, danger, choiceOk}
  const inp = (f, val) => B.set(rp(`inputs/${me}/${f}`), val);
  B.onConnected(c => { connected = c; paintHead(); });
  B.on(rp("state"), v => { S = v; const k = phaseKey(S); if (k !== prevKey) { sel = {}; } draw(); G.playFx(S); if (joined) G.phaseFx(S, prevKey, k); prevKey = k; });
  let stopPres = null, wasReq = null;
  B.on(rp("players"), v => {
    players = named(v); const was = joined; joined = !!players[me];
    if (joined && !stopPres) stopPres = B.presence(rp(`players/${me}`)); // tells the host when this tab closes or drops
    if (was && !joined) { if (stopPres) { stopPres(); stopPres = null; } G.toast("The host removed you from this game. You can join again with a new alias.", 6000); drawJoin(true); }
    draw();
  });
  B.on(rp("claims"), v => { claims = v || {}; if (!joined) drawJoin(); });
  B.on(`rooms/${ROOM}/private/${me}`, v => {
    myPriv = v || {}; const l = myPriv.last;
    if (l && l.at > lastNoteAt && joined) { if (lastNoteAt) { G.toast(`<b>${l.d > 0 ? "+" : ""}${G.fmt(l.d)}</b> ${G.COIN} · ${E_(l.why)}`, 3600); if (l.d > 0) G.sfx.coin(); else if (l.d < 0) G.sfx.bad(); } lastNoteAt = l.at; }
    draw();
  });
  B.on(rp(`inputs/${me}`), v => {
    myInputs = v || {};
    if (!joined && wasReq && !myInputs.rejoin) setTimeout(() => { if (!joined && !myInputs.rejoin) G.toast("Your host didn't approve that rejoin. Check it's your alias, or join as someone new.", 6000); }, 2500);
    wasReq = myInputs.rejoin || null;
    if (!joined) drawJoin(true); else draw();
  });
  const tickTimer = () => { const t = document.getElementById("ptimer"); if (t && S) t.innerHTML = G.timerHTML(S); };
  setInterval(tickTimer, 1000);

  /* ---- layout: header + main (what the Stage shows) + dock (your actions) ---- */
  function shell() { if (!document.getElementById("pdock")) { app.innerHTML = `<div class="pwrap"><div id="phd"></div><div class="pgrid"><main id="pmain" class="pmain"></main><aside id="pdock" class="pdock"></aside></div></div>`; lastHead = lastMain = lastDock = null; } }
  function head() {
    const p = players[me]; if (!p) return "";
    return `<div class="ph"><div class="me"><span>${E_(p.emoji)}</span>${E_(p.name)}${meta.test ? ' <span class="pill testbadge">TEST</span>' : ""}</div><div class="row" style="gap:8px"><span class="pill"><i class="dot ${connected ? "on" : ""}"></i>${connected ? "Live" : "Reconnecting…"}</span><span class="pill">#${rank(S, players, me)}</span>${G.coins(S?.coins?.[me] ?? G.START)}${G.audioControls()}</div></div>`;
  }
  function paintHead() { const h = head(); if (h !== lastHead && document.getElementById("phd")) { document.getElementById("phd").innerHTML = h; lastHead = h; G.bindAudio(document.getElementById("phd"), () => { lastHead = null; paintHead(); }); } }
  function paint(main, dock, changed) {
    shell(); paintHead();
    if (main !== lastMain || changed) { const m = document.getElementById("pmain"); m.innerHTML = main; lastMain = main; bindJoinBox(m); G.afterMain(m, S, changed); bindMain(m); }
    const key = phaseKey(S);
    if (key !== dockKey) { drafts = {}; dockKey = key; } // new question: start with empty boxes
    if (dock !== lastDock) {
      const d = document.getElementById("pdock"), had = document.activeElement && document.activeElement.id;
      d.querySelectorAll("input.txt,textarea.txt").forEach(el => { if (el.value) drafts[el.id] = el.value; });
      d.innerHTML = dock; lastDock = dock;
      d.querySelectorAll("input.txt,textarea.txt").forEach(el => { if (drafts[el.id] && !el.value) el.value = drafts[el.id]; el.addEventListener("input", () => { drafts[el.id] = el.value; }); if (el.id === had) el.focus(); });
      bind();
    }
    tickTimer();
  }
  const waitCard = (msg, sub = "") => `<div class="card dockcard"><div style="font-size:40px">👀</div><b style="font-size:20px">${E_(msg)}</b>${sub ? `<p class="dim">${E_(sub)}</p>` : ""}${lastDelta()}</div>`;
  function lastDelta() { const l = myPriv.last; if (!l || !S || B.now() - l.at > 60000) return ""; return `<div style="margin-top:10px"><div class="delta ${l.d >= 0 ? "up" : "dn"}">${l.d >= 0 ? "+" : ""}${G.fmt(l.d)} ${G.COIN}</div><div class="dim">${E_(l.why)}</div></div>`; }
  function chips(cur, locked, fmt) { return `<div class="chips">${[1, 2, 3].map(c => `<button data-c="${c}" class="${cur == c ? "on" : ""}" ${locked ? "disabled" : ""}>${c}×<br><span style="font-size:12px;font-weight:600">${fmt(c)}</span></button>`).join("")}</div>`; }

  function draw() {
    if (PRACTICE && !practiceStarted) { practiceStarted = true; startMission(PRACTICE, true); }
    if (!joined) return drawJoin();
    if (!S) return paint(`<div class="dim">Waiting for the host…</div>`, waitCard("Waiting for the host"), false);
    const v = S.view || {}, ph = S.phase, changed = phaseKey(S) !== lastPainted; lastPainted = phaseKey(S);
    let d = "";
    if (ph === "lobby") {
      const qp = myPriv.qp, done = myInputs.qa;
      d = `<div class="card dockcard"><b style="font-size:20px">You're in. 🎉</b><p class="dim" style="margin:6px 0 0">Warm-up quip while the crew arrives. Answers stay anonymous and come back later for a vote.</p></div>
        ${qp != null ? `<div class="card grid" style="margin-top:12px"><b>${E_(C.quipPrompts[qp])}</b>${done ? `<div class="pill" style="justify-self:start">✅ “${E_(done)}”</div><button class="btn ghost" id="qedit">Change it</button>` : `<textarea class="txt" id="qa" maxlength="90" placeholder="Keep it harmless and silly — about things, not people."></textarea><button class="btn go" id="qsend">Submit quip</button>`}</div>` : ""}`;
    } else if (ph === "chapter" || ph === "teach") {
      const c = chap();
      d = `<div class="card dockcard" style="text-align:left"><span class="dim">Chapter ${E_(c.n)} objective</span><b style="font-size:19px;display:block;margin-top:4px">${E_(c.goal)}</b>${ph === "teach" ? `<p class="dim" style="margin:10px 0 0">Your host walks through each screen. Match the numbers on the screenshot to the list.</p>` : ""}${lastDelta()}</div>`;
    } else if (ph === "quiz" || ph === "quiz-reveal") {
      const it = G.quizItem(v), f = `q_${v.set}_${v.i}`, mine = myInputs[f], rev = ph === "quiz-reveal", ord = v.order || [], letter = mine == null ? "" : "ABCD"[ord.indexOf(Number(mine))];
      d = `<div class="card dockcard" style="text-align:left"><span class="dim">${it.kind === "scenario" ? "Scenario" : "Quick check"} · question ${(v.i || 0) + 1} of ${v.of}</span>
        ${!rev ? (mine == null ? `<b style="font-size:19px;display:block;margin-top:6px">Choose an answer on the left.</b><p class="dim" style="margin:6px 0 0">Accuracy is what counts. Fast answers earn only a tiny bonus.</p>` : `<b style="font-size:19px;display:block;margin-top:6px">✅ Locked in: ${letter}</b><p class="dim" style="margin:6px 0 0">Waiting for the reveal.</p>`)
          : mine == null ? `<b style="font-size:19px;display:block;margin-top:6px">No answer this time.</b>` : Number(mine) === it.a ? `<b style="font-size:22px;display:block;margin-top:6px;color:var(--good)">Correct!</b>` : `<b style="font-size:22px;display:block;margin-top:6px;color:var(--pink)">Not this time.</b><p class="dim" style="margin:6px 0 0">The right answer is highlighted, with the reason underneath.</p>`}
        ${rev ? lastDelta() : ""}</div>`;
    } else if (ph === "bluff-write") {
      const f = "b" + v.qi, mine = myInputs[f];
      d = `<div class="card grid"><div class="pill" style="justify-self:start">The Great Opus Bluff</div><b>${E_(v.q)}</b>${mine ? `<div class="card" style="background:#24e3c815">✅ Your fake: “${E_(mine)}”</div><button class="btn ghost" id="bedit">Rewrite it</button>` : `<input class="txt" id="bluff-${v.qi}" maxlength="80" placeholder="Write a believable fake answer" autocomplete="off"><button class="btn go" id="bsend">Lock in my fake</button><p class="dim" style="margin:0;font-size:13px">Fool people to earn coins. Write the truth by accident? Bonus, then write another.</p>`}</div>`;
    } else if (ph === "bluff-vote") {
      const own = String(myPriv.own || "").split(":"), ownId = own[0] == String(v.qi) ? own[1] : "", voted = myInputs["v" + v.qi], s = sel.v || voted, chip = sel.c || myInputs["c" + v.qi] || 1;
      d = `<div class="grid"><b>${s ? "Your pick is highlighted." : "Pick the real answer on the left."}</b>
        <div class="dim" style="font-size:13px">Confidence wager</div>${chips(chip, voted, c => c === 1 ? "safe" : `win ${300 * c} / risk ${150 * (c - 1)}`)}
        ${voted ? '<div class="pill" style="justify-self:center">✅ Locked in</div>' : `<button class="btn go" id="vsend" ${s ? "" : "disabled"}>Lock in</button>`}</div>`;
    } else if (ph === "majority") {
      const fav = sel.f ?? myInputs.mf, pred = sel.p ?? myInputs.mp, chip = sel.c || myInputs.mc || 1, locked = myInputs.mp != null;
      d = `<div class="grid"><div class="dim">1 · Your favourite (free)</div>${C.majority.options.map((o, i) => `<button class="opt ${fav == i ? "on" : ""}" data-f="${i}" ${locked ? "disabled" : ""}>${E_(o.t)}</button>`).join("")}
        ${fav != null ? `<div class="dim" style="margin-top:6px">2 · Predict the room's top pick</div>${C.majority.options.map((o, i) => `<button class="opt ${pred == i ? "on" : ""}" data-p="${i}" ${locked ? "disabled" : ""}>${E_(o.t)}</button>`).join("")}${chips(chip, locked, c => c === 1 ? "safe" : `win ${250 * c} / risk ${100 * (c - 1)}`)}
        ${locked ? '<div class="pill" style="justify-self:center">✅ Locked in</div>' : `<button class="btn go" id="msend" ${pred != null ? "" : "disabled"}>Lock in</button>`}` : ""}</div>`;
    } else if (ph === "missions") {
      d = `<div class="grid"><div class="pill" style="justify-self:start">Your missions</div><p class="dim" style="margin:0;font-size:14px">Real Opus1 screens from the Hogwarts test school. Only you see your clicks. Take your time.</p>
        ${(v.ids || []).map(id => { const m = G.mission(id), done = myInputs["ms_" + id]; return `<button class="card mcard ${done ? "done" : ""}" data-m="${E_(id)}"><div class="row" style="justify-content:space-between"><b style="font-size:18px">${done ? "✅ " : "🎯 "}${E_(m.title)}</b><span class="pill">${m.steps.length} steps</span></div><div class="dim" style="margin-top:4px;font-size:14px">${E_(m.brief)}</div><div class="row" style="margin-top:8px"><span class="btn ${done ? "" : "go"} sm">${done ? "Play again (practice)" : "Start mission ▶"}</span></div></button>`; }).join("")}
        ${badgeRow()}</div>`;
    } else if (ph === "quip") {
      const mine = myPriv.qmine === v.i, voted = myInputs["qv" + v.i];
      d = `<div class="card dockcard">${mine ? "🤫 One of these is yours. Sit back — your identity stays secret." : voted ? "✅ Vote in" : "<b>Tap the funnier answer on the left.</b>"}</div>`;
    } else if (ph === "wager") {
      const coins = S.coins?.[me] ?? G.START, max = Math.max(0, coins - G.FLOOR), locked = myInputs.ha != null, a = sel.a ?? myInputs.ha, w = sel.w ?? myInputs.hw ?? Math.floor(max / 2 / 50) * 50;
      d = `<div class="grid"><b>${a != null ? "Answer chosen. Now set your wager." : "Choose an answer on the left."}</b>
        <div class="card grid" style="gap:6px"><div class="row" style="justify-content:space-between"><b>Wager</b><span id="wv">${G.coins(w)}</span></div><input type="range" id="hw" min="0" max="${max}" step="50" value="${Math.min(w, max)}" ${locked ? "disabled" : ""} style="width:100%;accent-color:#ffc83a"><div class="dim" style="font-size:13px">Right answer doubles it. You never drop below ${G.FLOOR}.</div></div>
        ${locked ? '<div class="pill" style="justify-self:center">✅ Locked in</div>' : `<button class="btn go" id="hsend" ${a != null ? "" : "disabled"}>Lock in</button>`}</div>`;
    } else if (ph === "standings") {
      const rows = v.rows || [], i = rows.findIndex(r => r.u === me), r = rows[i] || {}, st = (S.streak || {})[me];
      d = `<div class="card dockcard"><div class="dim">Your position</div><div class="disp" style="font-size:64px;line-height:1;color:var(--gold)">#${i + 1}</div><div>${G.coins(r.c ?? S.coins?.[me] ?? G.START)}</div>
        ${r.move > 0 ? `<div class="mv up" style="margin-top:6px">▲ ${r.move} ${r.move === 1 ? "place" : "places"}</div>` : r.move < 0 ? `<div class="mv dn" style="margin-top:6px">▼ ${-r.move}</div>` : ""}${st ? `<div class="pill" style="margin-top:8px">🔥 ${st} right in a row</div>` : ""}${i > 0 && rows[i - 1] ? `<p class="dim" style="margin:10px 0 0">${G.fmt(rows[i - 1].c - r.c)} coins behind #${i}.</p>` : i === 0 ? `<p class="dim" style="margin:10px 0 0">You're in the lead. Hold it.</p>` : ""}</div>`;
    } else if (ph === "finale") {
      const m = (v.me || {})[me] || {}, pct = m.asked ? Math.round(m.right / m.asked * 100) : 0;
      d = `<div class="card dockcard"><div style="font-size:54px">${E_(players[me].emoji)}</div><b style="font-size:24px">You finished #${rank(S, players, me)} of ${Object.keys(players).length}</b><div>${G.coins(S.coins?.[me] ?? G.START)}</div>
        <div class="mystats"><div><b class="disp">${m.right || 0}/${m.asked || 0}</b><span>right (${pct}%)</span></div><div><b class="disp">${m.best || 0}</b><span>best streak</span></div><div><b class="disp">${Object.keys((S.badges || {})[me] || {}).length}/${C.missions.length}</b><span>missions</span></div></div>
        ${badgeRow()}<p class="dim">Thanks for playing. See you in Opus City.</p></div>`;
    } else if (ph === "podium") d = `<div class="card dockcard"><div style="font-size:54px">${E_(players[me].emoji)}</div><b style="font-size:24px">You finished #${rank(S, players, me)}</b><div>${G.coins(S.coins?.[me] ?? G.START)}</div>${badgeRow()}<p class="dim">Thanks for playing Grand Theft Opus.</p></div>`;
    else if (ph === "aura") {
      const a = myPriv.aura || {};
      d = `<div class="card dockcard aurame"><div class="tc-k">Your secret Aura</div><div class="disp aurabig">${G.fmt(a.total || 0)}</div><div class="dim">#${a.rank || "–"} of ${a.of || "–"} in the room · never counted in coins</div>
        <div class="aurawhy">${Object.entries(a.why || {}).sort((x, y) => y[1] - x[1]).map(([k, n]) => `<div class="row" style="justify-content:space-between"><span>${E_(k)}</span><b>+${n}</b></div>`).join("") || '<span class="dim">Aura comes from clean clicks and right answers.</span>'}</div></div>`;
    } else if (ph === "awards") {
      const mine = (v.list || []).slice(0, (v.i ?? -1) + 1).filter(a => a.u === me);
      d = `<div class="card dockcard"><div class="tc-k">Your awards so far</div>${mine.length ? mine.map(a => `<div class="awmine rise"><b>${E_(a.t)}</b><span class="dim">${E_(a.d)}</span></div>`).join("") : '<p class="dim">Yours is coming. Everyone gets one.</p>'}</div>`;
    } else if (ph === "myrate") {
      d = `<div class="card dockcard" style="text-align:left"><span class="dim">Chapter 7 · Your school's prices</span><b style="font-size:19px;display:block;margin-top:4px">Type your school's 50-minute price on the left. It stays on your screen.</b>${lastDelta()}</div>`;
    } else if (ph === "cast" || ph === "price" || ph === "price-results") {
      d = `<div class="card dockcard" style="text-align:left"><span class="dim">Chapter 7 · The Big Score</span><b style="font-size:19px;display:block;margin-top:4px">${ph === "cast" ? "Meet the family on the left. Everyone your host introduces goes into your Family file." : ph === "price" ? "Price the family on the left: one preset per child, then lock it in." : "Results on the left."}</b>${famBtn()}${lastDelta()}</div>`;
    }
    else d = waitCard("Watch the reveal");
    if (ph === "quiz-reveal") { const it = G.quizItem(v), f = `q_${v.set}_${v.i}`, mine = myInputs[f], key = phaseKey(S);
      if (it.who && mine != null && !reacted[key]) { reacted[key] = 1; if (Number(mine) === it.a) { if (it.good) G.cameo(it.who, it.good, null, true); } else if (it.react && it.react[mine]) G.cameo(it.who, it.react[mine], null, false); } }
    if (WORKPH.includes(ph)) d += helpCard();
    if (ph !== "cast" && ph !== "price" && ph !== "price-results" && famShown().length) d += `<div style="margin-top:10px">${famBtn()}</div>`;
    d = `<div id="ptimer" style="margin-bottom:10px"></div>` + d;
    paint(G.renderMain(S, players, mainOpts(v, ph)), d, changed);
  }
  function badgeRow() { const b = (S?.badges || {})[me] || {}; const got = C.missions.filter(x => b[x.id]); return got.length ? `<div class="row" style="gap:6px;margin-top:6px">${got.map(x => `<span class="pill badge">🏅 ${E_(x.title)}</span>`).join("")}</div>` : ""; }
  function chap() { for (let i = S.step; i >= 0; i--) if (C.script[i].t === "chapter") return C.script[i]; return { n: "", goal: "" }; }
  // What the shared view needs to make answers clickable right where they're shown (no duplicate answer lists).
  function mainOpts(v, ph) {
    const o = { player: true };
    if (ph === "quiz" || ph === "quiz-reveal") o.mine = myInputs[`q_${v.set}_${v.i}`];
    if (ph === "bluff-vote") { const own = String(myPriv.own || "").split(":"), voted = myInputs["v" + v.qi]; o.ownId = own[0] == String(v.qi) ? own[1] : ""; o.sel = sel.v || voted; o.locked = !!voted; }
    if (ph === "quip" || ph === "quip-result") { o.voted = myInputs["qv" + v.i]; o.locked = myPriv.qmine === v.i || !!o.voted; }
    if (ph === "wager" || ph === "wager-reveal") { o.sel = sel.a ?? myInputs.ha; o.locked = myInputs.ha != null; }
    if (ph === "myrate") o.myrateHTML = myrateHTML();
    if (ph === "price") { if (myInputs.pm_lock && !PM.locked && !PM.practice) { PM.locked = true; try { PM.picks = JSON.parse(myInputs.pm_lock); } catch (e) {} PM.res = C.price.grade(PM.picks); } o.priceHTML = G.priceMachineHTML(PM.picks, PM.locked, PM.res, PM.say); }
    return o;
  }
  function bindMain(m) {
    const v = (S && S.view) || {};
    m.querySelectorAll("[data-qa]").forEach(b => b.onclick = () => { G.sfx.tick(); inp(`q_${v.set}_${v.i}`, Number(b.dataset.qa)); });
    m.querySelectorAll("[data-o]").forEach(b => b.onclick = () => { sel.v = b.dataset.o; draw(); });
    m.querySelectorAll("[data-q]").forEach(b => b.onclick = () => inp("qv" + v.i, b.dataset.q));
    m.querySelectorAll("[data-a]").forEach(b => b.onclick = () => { sel.a = Number(b.dataset.a); draw(); });
    m.querySelectorAll("[data-pk]").forEach(b => b.onclick = () => {
      const k = b.dataset.pk, pv = b.dataset.pv;
      if (pv === "__stack") { const r = C.price.roast.stack; PM.say = `“${E_(r[0])}”<br><span class="dim">${E_(r[1])}</span>`; G.sfx.bad(); draw(); return; }
      G.sfx.tick(); PM.picks[k] = pv; PM.say = ""; if (!PM.practice) inp("pm", JSON.stringify(PM.picks)); draw();
    });
    const lk = m.querySelector("#pmlock"); if (lk) lk.onclick = () => {
      const r = C.price.grade(PM.picks); PM.res = r; PM.locked = true;
      const t = r.right ? C.price.win : C.price.roast[r.mistakes[0]] || C.price.roast.none; PM.say = `“${E_(t[0])}”<br><span class="dim">${E_(t[1])}</span>`;
      if (r.right) { G.sfx.nice(); G.cameo("slayla", t[0], null, true); } else G.cameo("slayla", t[0], t[1], false);
      if (!PM.practice) inp("pm_lock", JSON.stringify(PM.picks)); draw();
    };
    const ag = m.querySelector("#pmagain"); if (ag) ag.onclick = () => { PM = { picks: {}, locked: false, res: null, practice: true, say: "Practice round. This one isn't scored." }; draw(); };
  }
  function bind() {
    const v = (S && S.view) || {}, $ = id => document.getElementById(id), d = document.getElementById("pdock");
    if ($("qsend")) { const go = () => { const t = $("qa").value.trim(); if (t) { delete drafts.qa; inp("qa", t.slice(0, 90)); } }; $("qsend").onclick = go; }
    if ($("qedit")) $("qedit").onclick = () => inp("qa", null);
    const bx = $("bluff-" + v.qi);
    if ($("bsend") && bx) { const go = () => { const t = bx.value.trim(); if (t) { delete drafts[bx.id]; inp("b" + v.qi, t.slice(0, 80)); } }; $("bsend").onclick = go; bx.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } }; }
    if ($("bedit")) $("bedit").onclick = () => inp("b" + v.qi, null);
    d.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { sel.c = Number(b.dataset.c); draw(); });
    if ($("vsend")) $("vsend").onclick = () => B.update(rp(`inputs/${me}`), { ["c" + v.qi]: sel.c || 1, ["v" + v.qi]: sel.v });
    d.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { sel.f = Number(b.dataset.f); draw(); });
    d.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { sel.p = Number(b.dataset.p); draw(); });
    if ($("msend")) $("msend").onclick = () => B.update(rp(`inputs/${me}`), { mf: sel.f ?? myInputs.mf, mc: sel.c || 1, mp: sel.p });
    if ($("hw")) $("hw").oninput = e => { sel.w = Number(e.target.value); $("wv").innerHTML = G.coins(sel.w); };
    if ($("hsend")) $("hsend").onclick = () => B.update(rp(`inputs/${me}`), { hw: sel.w ?? Number($("hw").value), ha: sel.a });
    d.querySelectorAll("[data-m]").forEach(b => b.onclick = () => startMission(b.dataset.m, !!myInputs["ms_" + b.dataset.m]));
  }

  /* ================= MISSIONS: full-screen Opus1 simulator ================= */
  // Correct click → green box + NICE! → the real resulting screen, with the next objective. No Continue button.
  // Wrong click → a note along the bottom (controls stay usable); consequence screens get a "Put it back" button.
  const mkey = id => `gto-m-${ROOM}-${me}-${id}`; // localStorage: survives closing and reopening the tab
  // Your school's prices: the rate never leaves this screen; only "done" and how many checks were right are sent.
  const money_ = v => "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function mrOptions(pl, k, i) {
    const M = C.myrate, alt = { s3a: ["s3", "s2a", "ach"], s2: ["s2a", "none", "s3"] }[k] || ["none", "ach", "s3"], vals = [...new Set([k].concat(alt).map(x => M.at(pl, x)))];
    const ord = vals.map((v, j) => [v, (j * 7 + i * 3 + Math.round(pl)) % 5]).sort((a, b) => a[1] - b[1]).map(x => x[0]); return ord;
  }
  function myrateHTML() {
    const M = C.myrate, n = parseFloat(String(MR.rate).replace(/[^0-9.]/g, "")), ok = n >= 20 && n <= 400, pl = ok ? M.plan(n, MR.incl) : 0;
    const head = `<div class="card mrcard"><div class="tc-k">${E_(M.title)} · only on your screen</div><label class="mrin"><b>${E_(M.ask)}</b>
      <span class="mrrow"><span class="mrdollar">$</span><input id="mrrate" inputmode="decimal" autocomplete="off" placeholder="100.00" value="${E_(MR.rate)}" ${MR.sent ? "disabled" : ""}></span></label>
      <div class="seg" role="group"><button class="chip ${MR.incl ? "" : "on"}" data-mri="0" ${MR.sent ? "disabled" : ""}>Before the card fee</button><button class="chip ${MR.incl ? "on" : ""}" data-mri="1" ${MR.sent ? "disabled" : ""}>Card fee included (as in Opus1)</button></div>
      <span class="dim" style="font-size:13px">${E_(M.help)}</span></div>`;
    if (!ok) return `<div class="mrwrap">${head}<p class="dim">Type your price to see your school's table.</p></div>`;
    const base = MR.incl ? M.at(pl, "ach") : n;
    const table = `<div class="card"><div class="tc-k">Every preset at your school · per 50-minute lesson</div><p class="dim" style="margin:2px 0 8px">Tuition ${money_(base)} · Opus1 plan price ${money_(pl)} (card fee included)</p><table class="mrtab">${M.rows.map(([k, l]) => `<tr><td>${E_(l)}</td><td>${money_(M.at(pl, k))}</td></tr>`).join("")}</table></div>`;
    const qs = M.checks.map(([k, q], i) => { const right = M.at(pl, k), picked = MR.a[i];
      return `<div class="card mrq"><b>${i + 1}. ${E_(q)}</b><div class="mropts">${mrOptions(pl, k, i).map(v => `<button class="chip ${picked === v ? (MR.sent ? (v === right ? "good" : "bad") : "on") : (MR.sent && v === right ? "good" : "")}" data-mra="${i}" data-v="${v}" ${MR.sent ? "disabled" : ""}>${money_(v)}</button>`).join("")}</div>
        ${MR.sent ? `<span class="dim">${picked === right ? "✅ Right." : `The answer: ${money_(right)}.`} ${k === "s3a" ? "3 students + ACH = 10% off the tuition." : "2 students by card = 5% off the price with the card fee."}</span>` : ""}</div>`; }).join("");
    const all = M.checks.every((_, i) => MR.a[i] != null);
    return `<div class="mrwrap">${head}${table}${qs}${MR.sent ? `<div class="pill" style="justify-self:start">✅ Sent: your host sees “done”, never your prices.</div>` : `<button class="btn go" id="mrsend" ${all ? "" : "disabled"}>Check my answers</button>`}</div>`;
  }
  document.addEventListener("input", e => { if (e.target.id === "mrrate") { MR.rate = e.target.value; const pos = e.target.selectionStart; draw(); const el = document.getElementById("mrrate"); if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (x) {} } } });
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-mri],[data-mra],#mrsend"); if (!t || MR.sent) return;
    if (t.dataset.mri != null) { MR.incl = t.dataset.mri === "1"; MR.a = {}; }
    else if (t.dataset.mra != null) MR.a[t.dataset.mra] = Number(t.dataset.v);
    else { const M = C.myrate, n = parseFloat(String(MR.rate).replace(/[^0-9.]/g, "")), pl = M.plan(n, MR.incl), right = M.checks.filter(([k], i) => MR.a[i] === M.at(pl, k)).length;
      MR.sent = true; inp("mr", JSON.stringify({ right })); if (right === 2) { G.sfx.nice(); G.cameo("karen", "In writing, with the right prices. Thank you!", null, true); } else G.cameo("karen", "Hmm. Let's check that table again.", null, false); }
    draw();
  });
  function helpCard() {
    const asked = myInputs.help, done = asked && (myPriv.helped || 0) >= asked;
    return `<div class="helpbox">${asked && !done ? `<b>✋ Your host knows you'd like help.</b><span class="dim">They'll be with you shortly.</span><button class="btn ghost sm" id="phelpx">Never mind</button>` : `${done ? `<span class="dim">👍 Your host is on it.</span>` : ""}<button class="btn ghost sm" id="phelp">✋ Ask for help</button><span class="dim" style="font-size:12px">Only your host sees this.</span>`}</div>`;
  }
  function famShown() {
    const ci = C.script.findIndex(x => x.t === "cast"); if (ci < 0 || !S || S.step < ci) return [];
    const F = C.families.bachtalk, v = S.view || {};
    if (S.step === ci && (v.stage || 0) < 2) return F.members.filter(m => (v.shown || []).includes(m.id));
    return F.members.concat([{ id: "slayla", name: "Slayla Bachtalk", role: "Age 13 · Beginner · 50 min", file: F.boss.file, color: "#ff3d8b" }]);
  }
  function famBtn() { const n = famShown().length; return n ? `<button class="btn ghost sm famb" data-fam="1">📁 Family file (${n})</button>` : ""; }
  function drawFile() {
    let o = document.getElementById("famfile"); if (!fileOpen) { if (o) o.remove(); return; }
    if (!o) { o = document.createElement("div"); o.id = "famfile"; o.className = "famfile"; document.body.appendChild(o); o.onclick = e => { if (e.target === o || e.target.closest("[data-famx]")) { fileOpen = false; drawFile(); } }; }
    const F = C.families.bachtalk;
    o.innerHTML = `<div class="ffbox"><div class="row" style="justify-content:space-between"><b class="disp" style="font-size:24px">📁 ${E_(F.title)} · Family file</b><button class="pill" data-famx>✕ Close</button></div>
      <div class="ffgrid">${famShown().map(m => `<div class="ffcard" style="border-color:${m.color}"><div class="fface">${G.face(m.id)}</div><div><b style="color:${m.color}">${E_(m.name)}</b><div class="dim">${E_(m.role || "")}</div><dl>${Object.entries(m.file || {}).map(([k, x]) => `<dt>${E_(k)}</dt><dd>${E_(x)}</dd>`).join("")}</dl></div></div>`).join("")}</div>
      <div class="ffrules"><b>Discounts in 3 rules</b><ol>${C.price.rules.map(r => `<li><b>${E_(r[0])}.</b> ${E_(r[1])}</li>`).join("")}</ol></div></div>`;
  }
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("[data-fam],#phelp,#phelpx"); if (!t) return;
    if (t.dataset.fam) { fileOpen = true; drawFile(); }
    else if (t.id === "phelp") { inp("help", B.now()); G.toast("Your host has been told. Only they can see it.", 3000); }
    else inp("help", null);
  });
  function startMission(id, practice) {
    const m = G.mission(id); if (!m) return;
    let saved = null; if (!practice) { try { saved = JSON.parse(localStorage.getItem(mkey(id)) || "null"); } catch (e) {} }
    M = Object.assign({ id, m, step: 0, wrong: 0, hints: 0, heat: 0, start: Date.now(), practice, zoom: 1, note: null, hint: false, danger: null, choiceOk: 1, busy: false, undo: null, tags: [], ws: 0, typed: {} }, saved || {}, { m, practice, busy: false, undo: null, danger: null, typed: {} });
    if (!practice) inp("mp_" + id, M.step);
    renderMission();
  }
  const persist = () => { if (M && !M.practice) try { localStorage.setItem(mkey(M.id), JSON.stringify({ step: M.step, wrong: M.wrong, hints: M.hints, heat: M.heat, start: M.start, choiceOk: M.choiceOk, tags: M.tags, ws: M.ws })); } catch (e) {} };
  function closeMission() { M = null; const o = document.getElementById("mov"); if (o) o.remove(); document.body.classList.remove("inmission"); }
  function addHeat(n) { if (n) M.heat = Math.min(5, M.heat + n); }
  function renderMission() {
    if (!M) return; const m = M.m, s = m.steps[M.step];
    let o = document.getElementById("mov"); if (!o) { o = document.createElement("div"); o.id = "mov"; o.className = "mov"; document.body.appendChild(o); document.body.classList.add("inmission"); }
    const nat = (C.dims || {})[s.img] || [800, 500], pc = (b) => `left:${b[0] / nat[0] * 100}%;top:${b[1] / nat[1] * 100}%;width:${(b[2] - b[0]) / nat[0] * 100}%;height:${(b[3] - b[1]) / nat[1] * 100}%`;
    const typeIn = s.type ? s.type.fields.map((f, i) => `<input class="tfield" id="tf${i}" style="${pc(f.box)}" placeholder="${E_(f.label)}" value="${E_(M.typed[i] || "")}" autocomplete="off" spellcheck="false" aria-label="${E_(f.label)}">`).join("") : "";
    const body = s.img ? `<div class="mstage" id="mstage"><div class="mwrap" id="mwrap"><img id="mimg" src="${E_(M.undo || s.img)}" alt="Opus1 screen from the Hogwarts test school" draggable="false">${typeIn}${M.hint && !M.undo ? '<div class="hl" id="mhl"></div>' : ""}<div class="hlok" id="mhlok" hidden></div></div></div>`
      : `<div class="mstage center"><div class="choice"><b style="font-size:22px">${E_(s.choice.prompt)}</b>${s.choice.options.map((x, i) => `<button class="opt big" data-choice="${i}" ${M.busy ? "disabled" : ""}>${E_(x.t)}</button>`).join("")}</div></div>`;
    o.innerHTML = `<div class="mhud"><div class="mtitle"><span class="disp">${E_(m.title)}</span><span class="dim">${M.practice ? "Practice · " : ""}Step ${M.step + 1} of ${m.steps.length}</span></div>
      <div class="mobj"><span class="dim">${s.spot ? "🔎 Spot it" : s.choice ? "Decide" : "Objective"}</span><b>${E_(s.prompt || (s.choice || s.type).prompt)}</b>${s.type ? `<button class="btn go sm" id="tcheck" style="margin-top:6px;justify-self:start">Check the names ✓</button>` : ""}</div>
      <div class="row" style="gap:6px">${G.wantedHTML(M.heat)}${famShown().length ? `<button class="pill" data-fam="1">📁 Family</button>` : ""}<button class="pill" id="mhelp">${myInputs.help && !((myPriv.helped || 0) >= myInputs.help) ? "✋ Help asked" : "✋ Help"}</button>${s.img ? `<button class="pill" data-z="-" title="Zoom out">−</button><button class="pill" data-z="fit" title="Fit to screen">Fit</button><button class="pill" data-z="+" title="Zoom in">+</button><button class="pill" id="mhint" ${M.hint ? "disabled" : ""}>💡 Hint</button>` : ""}<button class="pill" id="mexit">✕ Exit</button></div></div>
      <div class="mprog">${m.steps.map((_, i) => `<i class="${i < M.step ? "on" : ""}"></i>`).join("")}</div>
      ${m.brief ? `<div class="mbrief"><b>Brief</b> ${E_(m.brief)}</div>` : ""}
      ${body}
      ${M.note ? `<div class="mnote ${M.note.kind}"><div style="flex:1">${M.note.title ? `<b>${E_(M.note.title)}</b> ` : ""}${E_(M.note.text)}</div>${M.undo ? '<button class="btn teal" id="mundo">↩ Put it back</button>' : ""}</div>` : ""}
      ${M.danger ? dangerHTML(M.danger) : ""}
      <div class="nice" id="mnice" hidden>NICE!</div>`;
    bindMission(); if (s.img) fitImage(); G.decorateDates(o);
    const nx = m.steps[M.step + 1]; if (nx && nx.img) { const pre = new Image(); pre.src = nx.img; } // next screen ready for the transition
  }
  function dangerHTML(w) { return `<div class="danger"><div class="dbox"><div class="row" style="gap:14px;align-items:center">${G.portrait("opus", 56)}<div><b>Opus McOpusface</b><p style="margin:4px 0 0;font-size:18px">“${E_(w.danger.line)}”</p></div></div><p class="dim">This one has real consequences in Opus1. Sure?</p><div class="row"><button class="btn teal" id="dback">Back off</button><button class="btn" id="dgo">Do it anyway (see what happens)</button></div></div></div>`; }
  const place = (el, b, nw, nh) => Object.assign(el.style, { left: b[0] / nw * 100 + "%", top: b[1] / nh * 100 + "%", width: (b[2] - b[0]) / nw * 100 + "%", height: (b[3] - b[1]) / nh * 100 + "%" });
  function fitImage() {
    const img = document.getElementById("mimg"), stage = document.getElementById("mstage"); if (!img || !stage) return;
    const apply = () => {
      // Never stretch past 1.25× the capture's real size (until high-resolution captures exist); zoom is the player's choice.
      const cs = getComputedStyle(stage), ph = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom), nw = img.naturalWidth || 800, nh = img.naturalHeight || 500, fit = Math.min((stage.clientWidth - 8) / nw, (stage.clientHeight - ph - 4) / nh, 1.25);
      img.style.width = Math.round(nw * fit * M.zoom) + "px";
      const hl = document.getElementById("mhl"), t = M.m.steps[M.step].target; if (hl && t) place(hl, t, nw, nh);
    };
    if (img.complete && img.naturalWidth) apply(); else img.onload = apply;
  }
  window.addEventListener("resize", () => { if (M) fitImage(); });
  function stepDone(tip) {
    if (M.busy) return; M.busy = true; G.sfx.nice();
    const s = M.m.steps[M.step];
    if (s.good) G.cameo(s.good.who, s.good.line, null, true);
    const tg = s.tag || (s.type && s.type.tag); if (tg && M.wrong === (M.ws || 0) && !M.hint && !M.tags.includes(tg)) M.tags.push(tg);
    const img = document.getElementById("mimg"), ok = document.getElementById("mhlok");
    if (ok && img && s.target) { place(ok, s.target, img.naturalWidth || 800, img.naturalHeight || 500); ok.hidden = false; }
    const hl = document.getElementById("mhl"); if (hl) hl.remove();
    const nn = document.querySelector("#mov .mnote"); if (nn) nn.remove();
    document.getElementById("mnice").hidden = false;
    const text = tip || s.tip || "";
    setTimeout(() => {
      if (!M) return; M.busy = false; M.hint = false; M.step++; M.ws = M.wrong; M.typed = {}; persist();
      if (M.step >= M.m.steps.length) return finish(text);
      M.note = text ? { kind: "tip", text } : null;
      if (!M.practice) inp("mp_" + M.id, M.step);
      renderMission();
      const k = M.step; if (text) setTimeout(() => { if (M && M.step === k && M.note && M.note.kind === "tip") { M.note = null; const e = document.querySelector("#mov .mnote.tip"); if (e) e.remove(); } }, 7000);
    }, 1050);
  }
  function finish(tip) {
    const m = M.m, flawless = !M.wrong && !M.hints, hasChoice = m.steps.some(x => x.choice), choice = hasChoice && M.choiceOk ? 1 : 0;
    const est = G.missionPay(m, { wrong: M.wrong, hints: M.hints, heat: M.heat, choice });
    if (!M.practice) { inp("ms_" + M.id, ["done", Date.now() - M.start, M.wrong, M.hints, M.heat, choice, (M.tags || []).join(",")].join("|")); try { localStorage.removeItem(mkey(M.id)); } catch (e) {} }
    const practice = M.practice;
    closeMission();
    G.passedCard(m.title, practice ? null : est, [tip && E_(tip), m.after && `<span class="dim">${E_(m.after)}</span>`, flawless && "<b>Flawless!</b>", PRACTICE && "<span class='dim'>Practice run: not scored.</span>"].filter(Boolean).join("<br>"));
    draw();
  }
  function bindMission() {
    const $ = id => document.getElementById(id), s = M.m.steps[M.step];
    $("mexit").onclick = () => { persist(); closeMission(); if (!PRACTICE) draw(); };
    if ($("mundo")) $("mundo").onclick = () => { M.undo = null; M.note = null; renderMission(); };
    if ($("mhint")) $("mhint").onclick = () => { if (M.hint) return; M.hints++; M.hint = true; M.note = { kind: "info", title: "Hint:", text: s.hint }; persist(); renderMission(); };
    document.querySelectorAll("[data-z]").forEach(b => b.onclick = () => { const z = b.dataset.z; M.zoom = z === "fit" ? 1 : Math.max(1, Math.min(3, M.zoom * (z === "+" ? 1.3 : 1 / 1.3))); fitImage(); });
    if ($("dback")) $("dback").onclick = () => { const w = M.danger; M.danger = null; M.wrong++; M.note = { kind: "tip", title: "Good instinct.", text: w.fb }; persist(); renderMission(); };
    if ($("dgo")) $("dgo").onclick = () => { const w = M.danger; M.danger = null; M.wrong++; addHeat(2); if (w.who) G.cameo(w.who, w.line, null, false); else G.sfx.bad(); M.note = { kind: "bad", title: "Here's what that does.", text: w.fb }; if (w.img) M.undo = w.img; persist(); renderMission(); };
    document.querySelectorAll("[data-choice]").forEach(b => b.onclick = () => { const x = s.choice.options[Number(b.dataset.choice)]; if (x.ok) stepDone(x.fb); else { M.choiceOk = 0; M.wrong++; M.note = { kind: "bad", title: "Not quite.", text: x.fb }; if (x.who) G.cameo(x.who, x.line, null, false); else G.sfx.bad(); persist(); renderMission(); } });
    if ($("mhelp")) $("mhelp").onclick = () => { if (myInputs.help && !((myPriv.helped || 0) >= myInputs.help)) { inp("help", null); } else { inp("help", B.now()); G.toast("Your host has been told. Only they can see it.", 3000); } setTimeout(renderMission, 300); };
    if ($("tcheck")) $("tcheck").onclick = () => {
      const T = s.type, bad = [];
      T.fields.forEach((f, i) => { const val = ($("tf" + i).value || "").normalize("NFC").trim(); M.typed[i] = $("tf" + i).value; if (val !== f.answer.normalize("NFC")) bad.push(f.label); });
      if (!bad.length) { M.note = null; if (T.good) G.cameo(T.who, T.good, null, true); stepDone("Names entered exactly as the family wrote them."); return; }
      M.wrong++; G.cameo(T.who, T.line, null, false); M.note = { kind: "bad", title: "Check the spelling.", text: `Not exact yet: ${bad.join(", ")}. Accents, hyphens and capitals all count.` }; persist(); renderMission();
    };
    document.querySelectorAll(".tfield").forEach((el, i) => el.oninput = () => { M.typed[i] = el.value; });
    const img = $("mimg");
    if (img) img.onclick = e => {
      if (M.busy || M.undo || M.danger) return;
      const r = img.getBoundingClientRect(), nw = img.naturalWidth || 800, nh = img.naturalHeight || 500, x = (e.clientX - r.left) / r.width * nw, y = (e.clientY - r.top) / r.height * nh, pad = 5;
      const inb = b => b && x >= b[0] - pad && x <= b[2] + pad && y >= b[1] - pad && y <= b[3] + pad;
      if (inb(s.target)) return stepDone();
      const w = (s.wrong || []).find(q => inb(q.box));
      if (!w) { const st = $("mstage"); st.classList.add("shake"); setTimeout(() => st.classList.remove("shake"), 320); M.note = { kind: "info", text: "Nothing to click there. Look again, or take a hint." }; renderMission(); return; }
      if (w.neutral) { M.note = { kind: "info", text: w.fb }; renderMission(); return; }
      if (w.danger) { M.danger = w; G.sfx.bad(); renderMission(); return; }
      M.wrong++; addHeat(w.lvl || 0); if (w.who) G.cameo(w.who, w.line, null, false); else G.sfx.bad();
      M.note = { kind: "bad", title: (w.lvl || 0) >= 2 ? "Wrong turn." : "Not that one.", text: w.fb }; if (w.img) M.undo = w.img; persist(); renderMission();
    };
  }
  /* ---- join ---- */
  function drawJoin(full) {
    const taken = claims.names || {}, takenE = claims.emoji || {};
    const req = myInputs.rejoin && players[myInputs.rejoin];
    if (req) { // waiting for the host to approve a rejoin from this device
      lastHead = lastMain = lastDock = null;
      app.innerHTML = `<div class="pbody grid" style="gap:16px"><h1 class="logo" style="font-size:48px">Grand Theft<small>Opus</small></h1><div class="card grid" style="text-align:center"><div style="font-size:54px">${E_(req.emoji)}</div><b style="font-size:22px">Rejoining as ${E_(req.name)}</b><p class="lede" style="margin:0 auto">Your host needs to approve it. Pop a message in Zoom chat: <b>“Rejoin ${E_(req.name)}”</b>.</p><p class="dim" style="margin:0">Your coins and badges come with you.</p><button class="btn ghost" id="rjcancel">Cancel</button></div></div>`;
      document.getElementById("rjcancel").onclick = () => inp("rejoin", null);
      return;
    }
    const rjN = app.querySelectorAll("[data-rj]").length;
    if (!full && document.getElementById("nm") && rjN === Object.keys(players).length) {
      app.querySelectorAll("[data-n]").forEach(b => { const t = !!taken[G.key(b.dataset.n)]; b.classList.toggle("taken", t); b.disabled = t; });
      app.querySelectorAll("[data-e]").forEach(b => { const t = !!takenE[G.ekey(b.dataset.e)]; b.classList.toggle("taken", t); b.disabled = t; b.classList.toggle("on", pick.emoji === b.dataset.e); });
      return;
    }
    lastHead = lastMain = lastDock = null;
    app.innerHTML = `<div class="joinpage"><div class="grid" style="gap:16px"><h1 class="logo" style="font-size:clamp(44px,6vw,72px)">Grand Theft<small>Opus</small></h1>
      <div class="row"><span class="pill">Room <b class="disp" style="font-size:20px">${E_(ROOM)}</b></span><span class="pill"><i class="dot ${connected ? "on" : ""}"></i>${connected ? "Connected" : "Connecting…"}</span>${meta.test ? '<span class="pill testbadge">TEST ROOM</span>' : ""}</div>
      <p class="lede" style="margin:0">Pick an alias and an emoji. No real names: you're anonymous here. Then hit Join.</p></div>
      <div class="card grid"><b>1 · Your alias</b><input class="txt" id="nm" maxlength="22" placeholder="Pick one below or invent your own" value="${E_(pick.name)}" autocomplete="off">
        <div class="names">${C.names.map(n => `<button data-n="${E_(n)}" class="${taken[G.key(n)] ? "taken" : ""}" ${taken[G.key(n)] ? "disabled" : ""}>${E_(n)}</button>`).join("")}</div></div>
      <div class="card grid"><b>2 · Your emoji</b><div class="emo">${C.emoji.map(e => { const t = takenE[G.ekey(e)]; return `<button data-e="${E_(e)}" class="${pick.emoji === e ? "on" : ""} ${t ? "taken" : ""}" ${t ? "disabled" : ""} aria-label="emoji ${E_(e)}">${E_(e)}</button>`; }).join("")}</div></div>
      <button class="btn go" id="join" style="font-size:20px">Join room ${E_(ROOM)} ▶</button>
      ${Object.keys(players).length ? `<details class="card"><summary><b>Already playing on another device? Rejoin</b></summary><p class="dim" style="margin:8px 0">Tap your alias. Your host approves it, and your coins carry over. (Same computer and browser? Just reopen the link: you're back automatically.)</p><div class="names">${Object.entries(players).sort((a, b) => (a[1].on === false ? 0 : 1) - (b[1].on === false ? 0 : 1)).map(([u, p]) => `<button data-rj="${E_(u)}">${E_(p.emoji)} ${E_(p.name)}${p.on === false ? ' <span class="dim">· offline</span>' : ""}</button>`).join("")}</div></details>` : ""}
      <p class="footnote">Best on a laptop or desktop. Participation is optional and anonymous. Coins are fictional.</p></div>`;
    const nm = document.getElementById("nm");
    nm.oninput = () => pick.name = nm.value; nm.onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); join(); } };
    app.querySelectorAll("[data-n]").forEach(b => b.onclick = () => { pick.name = b.dataset.n; nm.value = b.dataset.n; });
    app.querySelectorAll("[data-e]").forEach(b => b.onclick = () => { pick.emoji = b.dataset.e; drawJoin(); });
    document.getElementById("join").onclick = join;
    app.querySelectorAll("[data-rj]").forEach(b => b.onclick = () => inp("rejoin", b.dataset.rj));
  }
  async function join() {
    const name = pick.name.trim().slice(0, 22), emoji = pick.emoji;
    if (name.length < 2) return G.toast("Choose an alias first"); if (!emoji) return G.toast("Choose an emoji");
    const btn = document.getElementById("join"); if (btn) { btn.disabled = true; btn.textContent = "Joining…"; }
    try {
      const nk = G.key(name), ek = G.ekey(emoji);
      if (!(await B.claim(rp(`claims/names/${nk}`), me))) { G.toast("That alias was just taken — pick another"); return drawJoin(true); }
      if (!(await B.claim(rp(`claims/emoji/${ek}`), me))) { await B.remove(rp(`claims/names/${nk}`)); G.toast("That emoji was just taken — pick another"); pick.emoji = ""; return drawJoin(true); }
      await B.set(rp(`players/${me}`), { name, emoji, joined: B.now() }); G.sfx.join();
    } catch (e) { G.toast("Couldn't join: " + E_(e.message || e) + ". Check your connection and try again.", 6000); drawJoin(true); }
  }
  draw();
};

function fail(msg, retry) {
  app.innerHTML = `<div class="pbody"><h1 class="logo" style="font-size:48px">Grand Theft<small>Opus</small></h1><div class="card grid">${msg}<div class="row">${retry ? '<button class="btn go" onclick="location.reload()">Try again</button>' : ""}<a class="btn" href="?${LOCALQ.slice(1)}">Enter a different code</a></div></div></div>`;
}
window.GTO_FAIL = fail;
function askRoom() {
  app.innerHTML = `<div class="pbody grid" style="gap:16px"><h1 class="logo" style="font-size:58px">Grand Theft<small>Opus</small></h1>
    <div class="card grid"><b>Enter the 4-letter room code from your host</b><input class="txt" id="rc" maxlength="4" style="text-transform:uppercase;font:400 40px Anton;letter-spacing:.2em;text-align:center" autocomplete="off"><button class="btn go" id="go">Let's go ▶</button></div>
    <p class="footnote">Hosting today? <a href="?${LOCALQ.slice(1)}#host" style="color:var(--teal)">Open host controls</a></p></div>`;
  const go = () => { const c = document.getElementById("rc").value.toUpperCase().replace(/[^A-Z]/g, ""); if (c.length === 4) location.search = "?room=" + c + LOCALQ; else G.toast("Room codes are 4 letters"); };
  document.getElementById("go").onclick = go; document.getElementById("rc").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); go(); } };
}
})();
