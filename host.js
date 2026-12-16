// Grand Theft Opus — host engine (#host). Only the host's browser runs the game and writes scores.
(function () {
"use strict";
const C = window.GTO_CONTENT, B = window.GTO_BACKEND, G = window.GTO, E_ = G.esc;
const app = document.getElementById("app");
const LOCALQ = B.local ? "&local" : "";
const rp = (R, p) => `rooms/${R}/${p}`;

async function newRoom(me, test) {
  const L = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  for (let i = 0; i < 30; i++) {
    const code = Array.from({ length: 4 }, () => L[G.rnd(0, L.length - 1)]).join("");
    if (!(await B.get(`rooms/${code}/meta`))) { await B.set(`rooms/${code}/meta`, { host: me, created: B.now(), test: !!test }); return code; }
  }
  throw new Error("Couldn't find a free room code. Try again.");
}

window.GTO_HOST = async function runHost() {
  const me = await B.init();
  const P = new URLSearchParams(location.search);
  let ROOM = (P.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
  if (!ROOM && !new URLSearchParams(location.search).has("new")) { try { ROOM = localStorage.getItem("gto-host-room") || ""; } catch (e) {} if (ROOM) { const m = await B.get(`rooms/${ROOM}/meta`); if (!m || m.host !== me || m.ended) ROOM = ""; } }
  if (!ROOM) ROOM = await newRoom(me, false);
  try { localStorage.setItem("gto-host-room", ROOM); } catch (e) {}
  const meta = await B.get(rp(ROOM, "meta"));
  if (!meta || meta.host !== me) { app.innerHTML = `<div class="ctl"><div class="card">Room ${E_(ROOM)} belongs to another host (or another browser). <a class="btn" href="?${LOCALQ.slice(1)}#host">Start a new room</a></div></div>`; return; }
  const TEST = !!meta.test;
  // Two views of the host tab: "setup" (private: links, phone pairing, testing tools) and "present" (the Stage you share, with the control bar).
  let MODE = (() => { try { return sessionStorage.getItem("gto-mode-" + ROOM); } catch (e) { return ""; } })() || "setup";
  const setMode = m => { MODE = m; try { sessionStorage.setItem("gto-mode-" + ROOM, m); } catch (e) {} lastMainHTML = ""; lastBar = ""; app.innerHTML = ""; render(); };
  let lastMainHTML = "", lastBar = "", prevKey = null;
  history.replaceState(null, "", `?room=${ROOM}${LOCALQ}#host`);

  let S = (await B.get(rp(ROOM, "state"))) || { phase: "lobby", step: 0, coins: {}, view: {}, endsAt: 0, dur: 0, paused: 0 };
  let E = (await B.get(`rooms/${ROOM}/private/${me}/engine`)) || {};
  E = Object.assign({ shown: {}, struck: {}, truthHit: {}, opts: {}, awarded: {}, pairs: [], qp: {}, order: [], rt: {}, unshown: [], remotes: {}, helped: {}, aura: {}, auraWhy: {} }, E);
  if (!E.rk) E.rk = Array.from(crypto.getRandomValues(new Uint8Array(12)), b => "abcdefghjkmnpqrstuvwxyz23456789"[b % 31]).join(""); // the phone-remote pairing key (host-private)
  E.order = Object.values(E.order || {}); E.pairs = Object.values(E.pairs || {}); E.unshown = Object.values(E.unshown || {});
  S.coins = S.coins || {}; S.view = S.view || {}; S.unlocked = S.unlocked || {}; S.badges = S.badges || {}; S.away = S.away || {};
  if (!S.gdate) { const t = new Date(); S.gdate = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; }
  G.setGameDate(S.gdate);
  E.streak = E.streak || {};
  let players = {}, inputs = {}, connected = true, ready = false;
  let lastS = "", lastE = "";
  const save = () => { const js = JSON.stringify(S), je = JSON.stringify(E); if (js !== lastS) { lastS = js; B.set(rp(ROOM, "state"), S); } if (je !== lastE) { lastE = je; B.set(`rooms/${ROOM}/private/${me}/engine`, E); } };
  const priv = {};
  const note = (u, d, why) => { priv[`${u}/last`] = { d, why, at: B.now() }; };
  const flush = () => { if (Object.keys(priv).length) { B.update(rp(ROOM, "private"), Object.assign({}, priv)); Object.keys(priv).forEach(k => delete priv[k]); } };
  // Secret Aura: never shown during the game, never changes coins or the podium. Revealed (privately) at the end.
  function aura(u, pts, why) { if (!players[u] || !pts) return; E.aura[u] = (E.aura[u] || 0) + pts; const w = E.auraWhy[u] = E.auraWhy[u] || {}; w[why] = (w[why] || 0) + pts; }
  function add(u, d, why) { if (!players[u]) return; const cur = S.coins[u] ?? G.START, nv = Math.max(G.FLOOR, cur + d); S.coins[u] = nv; note(u, nv - cur, why); }
  // Everyone with a record keeps their coins and can be scored. "present" = online and not set aside: the only
  // players the game waits for. A player who drops out never blocks the room; when they come back they count again.
  const active = () => Object.keys(players);
  const online = u => !!players[u] && players[u].on !== false;
  const present = () => active().filter(u => online(u) && !S.away[u]);
  const setTimer = sec => { S.dur = sec * 1000; S.endsAt = B.now() + S.dur; S.paused = 0; };
  const clearTimer = () => { S.endsAt = 0; S.paused = 0; S.dur = 0; };
  const rankList = () => active().map(u => ({ u, name: players[u].name, emoji: players[u].emoji, c: S.coins[u] ?? G.START })).sort((a, b) => b.c - a.c);
  const inp = (u, f) => inputs[u] && inputs[u][f];

  B.onConnected(c => { connected = c; render(); });
  const wasOn = {};
  B.on(rp(ROOM, "players"), v => {
    players = {}; Object.entries(v || {}).forEach(([u, p]) => { if (p && p.name && !(E.remotes || {})[u]) players[u] = p; }); // ignore half-written records; your phone remote never counts as a player
    Object.keys(players).forEach(u => { const on = online(u); if (on && wasOn[u] === false && S.away[u]) delete S.away[u]; wasOn[u] = on; }); // back online: counted again
    Object.keys(S.away).forEach(u => { if (!players[u]) delete S.away[u]; });
    Object.keys(players).forEach(u => { if (S.coins[u] == null) S.coins[u] = G.START; if (E.qp[u] == null) { E.order.push(u); E.qp[u] = Math.floor((E.order.length - 1) / 2) % C.quipPrompts.length; B.set(`rooms/${ROOM}/private/${u}/qp`, E.qp[u]); } });
    if (ready) onInputs(); // someone left: the room may no longer be waiting for anybody
    save(); render();
  });
  let lastIn = {}; const lastCmd = {}, lastAct = {};
  B.on(rp(ROOM, "inputs"), v => {
    inputs = v || {};
    // Phone remote: a device that opened the private pairing link becomes a remote; its commands drive the game.
    Object.entries(inputs).forEach(([u, x]) => {
      if (!x) return; // a phone that also joined as a player in this room can still become the remote
      if (x.pair && x.pair === E.rk && !E.remotes[u]) { E.remotes[u] = B.now(); if (players[u]) { delete players[u]; delete S.away[u]; } save(); G.toast("📱 Phone remote connected"); pushRemote(); if (MODE === "setup") render(); }
      const c = x.cmd; if (E.remotes[u] && c && c.n && c.n !== lastCmd[u]) { const first = lastCmd[u] === undefined; lastCmd[u] = c.n; if (!first || B.now() - (c.at || 0) < 4000) runCmd(c); }
    });
    Object.keys(inputs).forEach(u => { if (players[u]) { const j = JSON.stringify(Object.assign({}, inputs[u], { help: 0 })); if (lastIn[u] !== undefined && j !== lastIn[u]) lastAct[u] = B.now(); } });
    Object.keys(S.away).forEach(u => { const j = JSON.stringify(inputs[u] || null); if (lastIn[u] !== undefined && j !== lastIn[u]) delete S.away[u]; }); // a set-aside player who answers is back
    lastIn = {}; Object.keys(inputs).forEach(u => lastIn[u] = players[u] ? JSON.stringify(Object.assign({}, inputs[u], { help: 0 })) : "");
    if (ready) onInputs(); render();
  });

  /* ---------- running order ---------- */
  function goStep(i) {
    if (i < 0 || i >= C.script.length) return;
    // Coins as they stood when this step began, so "Restart this step" can roll back its awards instead of paying twice.
    if (!E.snap || E.snap.step !== i) E.snap = { step: i, coins: Object.assign({}, S.coins), streak: Object.assign({}, E.streak), stats: JSON.parse(JSON.stringify(E.stats || {})) };
    S.step = i; clearTimer(); const s = C.script[i]; S.fx = null; E.phaseAt = B.now();
    if (s.t === "lobby") { S.phase = "lobby"; S.view = {}; }
    if (s.t === "chapter" || s.t === "wager") E.chapSnap = Object.assign({}, S.coins); // standings measure the climb from here
    if (s.t === "chapter") {
      // One small supply crate per chapter (25–100): fun, never decisive. Paid once even if the step is replayed.
      const d = G.rnd(1, 6); S.phase = "chapter"; S.view = { n: s.n, title: s.title, goal: s.goal, area: s.area, dice: d, crate: "" };
      S.unlocked[s.area] = true; E.crates = E.crates || {};
      if (E.crates[s.n]) S.view.crate = "Crate already collected.";
      else { E.crates[s.n] = 1; const amt = d <= 2 ? 25 : d <= 4 ? 50 : d === 5 ? 75 : 100; S.view.crate = `Supply crate: everyone +${amt}`; active().forEach(u => add(u, amt, "Supply crate")); }
    }
    if (s.t === "teach") { S.phase = "teach"; S.view = { deck: s.deck, i: 0, of: C.teach[s.deck].slides.length }; }
    if (s.t === "quiz") startQuiz(s.set, 0);
    if (s.t === "bluff") { const q = C.bluffs[s.q]; S.phase = "bluff-write"; S.view = { qi: s.q, q: q.q, n: 0 }; setTimer(50); }
    if (s.t === "majority") { S.phase = "majority"; S.view = { n: 0 }; setTimer(40); }
    if (s.t === "missions") { const m = G.mission(s.ids[0]); S.phase = "missions"; S.view = { ids: s.ids, area: m.area, guided: !!m.guided, done: {}, prog: {}, who: {}, total: present().length }; } // self-paced: the host ends it
    if (s.t === "quip") { buildPairs(); if (!E.pairs.length) return goStep(i + 1); startPair(0); }
    if (s.t === "wager") { S.phase = "wager-bonus"; const ranked = active().sort((a, b) => (S.coins[a] || 0) - (S.coins[b] || 0)), lucky = ranked.slice(0, Math.floor(ranked.length / 3)); lucky.forEach(u => add(u, G.rnd(2, 6) * 50, "Getaway car bonus")); S.view = { n: lucky.length }; }
    if (s.t === "podium") { S.phase = "podium"; S.view = { rev: 0, rank: rankList() }; }
    if (s.t === "cast") { S.phase = "cast"; S.view = { fam: s.fam, stage: 0, spot: "", shown: [] }; }
    if (s.t === "price") { S.phase = "price"; S.view = { n: 0, start: B.now() }; }
    if (s.t === "myrate") { S.phase = "myrate"; S.view = { n: 0 }; }
    if (s.t === "aura") { S.phase = "aura"; S.view = auraView(); }
    if (s.t === "awards") { S.phase = "awards"; S.view = { i: -1, list: awardList() }; }
    if (s.t === "finale") { S.phase = "finale"; S.view = finaleView(); }
    flush(); save(); render();
  }
  // Checks (30 s) and scenarios (60 s). Options are shuffled per question; accuracy matters far more than speed.
  const qf = v => `q_${v.set}_${v.i}`;
  function startQuiz(set, i) {
    const Q = C.quiz[set], it = Q.items[i]; S.phase = "quiz";
    S.view = { set, i, of: Q.items.length, order: G.shuffle(it.options.map((_, k) => k)), n: 0, start: B.now() };
    E.rt = {}; setTimer(it.kind === "scenario" ? 60 : 30);
  }
  function scoreQuiz() {
    const v = S.view, it = G.quizItem(v), f = qf(v), counts = it.options.map(() => 0), lim = Math.max(1, S.dur || 30000);
    // Streak: 3 right in a row +25, 4 +50, 5+ +75. A miss resets it; being offline or set aside doesn't.
    const here = new Set(present()); E.stats = E.stats || {};
    const stat = u => (E.stats[u] = E.stats[u] || { right: 0, asked: 0, best: 0 });
    active().forEach(u => { const a = inp(u, f); if (a != null || here.has(u)) stat(u).asked++; if (a == null) { if (here.has(u)) { E.streak[u] = 0; note(u, 0, "No answer this time. Read the why."); } return; } counts[a] = (counts[a] || 0) + 1;
      if (Number(a) === it.a) { aura(u, E.lastMiss && E.lastMiss[u] ? 12 : 8, E.lastMiss && E.lastMiss[u] ? "Bounced back after a miss" : "Right answers"); if (E.lastMiss) delete E.lastMiss[u]; const dt = (E.rt[u] || B.now()) - v.start, k = E.streak[u] = (E.streak[u] || 0) + 1, sx = stat(u); sx.right++; sx.best = Math.max(sx.best, k); const bonus = k >= 3 ? 25 * Math.min(3, k - 2) : 0;
        add(u, 150 + Math.max(0, Math.round(20 * (1 - dt / lim))) + bonus, bonus ? `Right answer · 🔥 ${k} in a row (+${bonus})` : "Right answer"); }
      else { E.streak[u] = 0; (E.lastMiss = E.lastMiss || {})[u] = 1; note(u, 0, "Not this time. Read the why."); } });
    S.streak = Object.fromEntries(Object.entries(E.streak).filter(([, k]) => k >= 2));
    S.phase = "quiz-reveal"; S.view = Object.assign({}, v, { counts }); clearTimer();
  }

  const stat = u => { E.stats = E.stats || {}; return (E.stats[u] = E.stats[u] || { right: 0, asked: 0, best: 0 }); };
  function onInputs() {
    const ph = S.phase, v = S.view, here = present(), all = here.length; v.tot = all;
    if (ph === "quiz") { const f = qf(v); active().forEach(u => { if (inp(u, f) != null && !E.rt[u]) E.rt[u] = B.now(); }); v.n = here.filter(u => inp(u, f) != null).length; save(); if (all && v.n >= all) next(ph); }
    else if (ph === "bluff-write") {
      const q = C.bluffs[v.qi], re = new RegExp(q.truthRe, "i"); E.truthHit[v.qi] = E.truthHit[v.qi] || {};
      active().forEach(u => { const b = inp(u, "b" + v.qi); if (!b) return; if (re.test(b) || G.similar(b, q.truth)) { if (!E.truthHit[v.qi][u]) { E.truthHit[v.qi][u] = 1; add(u, 150, "Too close to the truth! Bonus — now write another fake."); } else note(u, 0, "Still too close to the truth. Try another fake."); B.set(rp(ROOM, `inputs/${u}/b${v.qi}`), null); } });
      v.n = here.filter(u => inp(u, "b" + v.qi)).length; flush(); save(); if (all && v.n >= all) next(ph);
    } else if (ph === "bluff-vote") { v.n = here.filter(u => inp(u, "v" + v.qi)).length; save(); if (all && v.n >= all) next(ph); }
    else if (ph === "majority") { v.n = here.filter(u => inp(u, "mp") != null).length; save(); if (all && v.n >= all) next(ph); }
    else if (ph === "missions") {
      const done = {}, prog = {}, who = {};
      (v.ids || []).forEach(id => {
        done[id] = 0; prog[id] = 0;
        active().forEach(u => {
          const r = inp(u, "ms_" + id); if (inp(u, "mp_" + id) != null && !r) { prog[id]++; who[u] = Number(inp(u, "mp_" + id)) || 0; }
          if (r) who[u] = "d";
          if (!r) return; done[id]++;
          const k = u + "|" + id; if (E.awarded[k]) return; E.awarded[k] = 1;
          const m = G.mission(id), [, ms, wrong, hints, heat, choice] = String(r).split("|").map(Number);
          let pts = G.missionPay(m, { wrong, hints, heat, choice }); if ((ms || 0) < 3000) pts = 50;
          add(u, pts, `Mission passed: ${m.title}${!wrong && !hints ? " · flawless bonus" : ""}${heat ? ` · heat −${30 * heat}` : ""}`);
          aura(u, 10, "Missions passed"); if (!wrong) aura(u, 15, "Clean missions, no wrong clicks"); if (!heat) aura(u, 8, "Risky buttons avoided");
          const ex = String(r).split("|")[6] || ""; ex.split(",").filter(Boolean).forEach(t => { const [k, n] = t.split(":"); const A = C.auraTags[k]; if (A) aura(u, A.pts * (Number(n) || 1), A.why); });
          E.mstats = E.mstats || {}; (E.mstats[u] = E.mstats[u] || {})[id] = { wrong, hints, heat, tags: ex };
          S.badges[u] = S.badges[u] || {}; S.badges[u][id] = 1;
        });
      });
      v.done = done; v.prog = prog; v.who = who; v.total = all;
      flush(); save();
    } else if (ph === "quip") { const pr = E.pairs[v.i]; if (!pr) return; const voters = here.filter(u => u !== pr.a && u !== pr.b); v.tot = voters.length; v.n = voters.filter(u => inp(u, "qv" + v.i)).length; save(); if (voters.length && v.n >= voters.length) next(ph); }
    else if (ph === "wager") { v.n = here.filter(u => inp(u, "ha") != null).length; save(); if (all && v.n >= all) next(ph); }
    else if (ph === "myrate") {
      // Each player checks their own school's prices. Only "done" and the score reach the host: never their rate.
      E.mrDone = E.mrDone || {};
      active().forEach(u => { const r = inp(u, "mr"); if (!r || E.mrDone[u]) return; E.mrDone[u] = 1; let k = 0; try { k = JSON.parse(r).right || 0; } catch (e) {}
        stat(u).asked += 2; stat(u).right += k; if (k) { add(u, 150 * k, k === 2 ? "Your school's prices: both right!" : "Your school's prices: 1 of 2 right"); aura(u, 10 * k, "Knows their own school's prices"); } else note(u, 0, "Check your table: the answers are on your screen."); });
      v.tot = here.length; v.n = here.filter(u => inp(u, "mr")).length; flush(); save();
    }
    else if (ph === "price") {
      // Each player locks in their own picks; the first lock is scored once. Right first time: full coins and Aura.
      E.priceDone = E.priceDone || {};
      active().forEach(u => { const L = inp(u, "pm_lock"); if (!L || E.priceDone[u]) return; E.priceDone[u] = 1; const r = C.price.grade(L);
        stat(u).asked++; if (r.right) { stat(u).right++; add(u, r.first ? 400 : 200, r.first ? "Price Machine: right first time!" : "Price Machine: right in the end"); aura(u, r.first ? 30 : 10, r.first ? "Discounts right first time" : "Fixed the discounts"); E.priceFirst = E.priceFirst || {}; if (r.first) E.priceFirst[u] = 1; } else note(u, 0, "Not quite. The answer comes up at the reveal."); });
      v.n = here.filter(u => inp(u, "pm_lock")).length; flush(); save();
    }
  }

  function buildOptions() {
    const qi = S.view.qi, q = C.bluffs[qi], struck = E.struck[qi] || {};
    const subs = active().map(u => ({ u, t: (inp(u, "b" + qi) || "").trim() })).filter(x => x.t && !struck[x.u]);
    const groups = []; subs.forEach(s => { const g = groups.find(g => G.similar(g.t, s.t)); if (g) g.authors.push(s.u); else groups.push({ t: s.t, authors: [s.u] }); });
    groups.forEach(g => g.pri = Math.min(...g.authors.map(a => E.shown[a] || 0)) + Math.random() * .5); groups.sort((a, b) => a.pri - b.pri);
    const picked = groups.slice(0, 5); G.shuffle(q.house).forEach(h => { if (picked.length < 3) picked.push({ t: h, authors: [] }); });
    picked.forEach(g => g.authors.forEach(a => E.shown[a] = (E.shown[a] || 0) + 1));
    const all = G.shuffle([...picked.map(g => ({ t: g.t, authors: g.authors })), { t: q.truth, authors: [], truth: true }]).map((o, i) => Object.assign(o, { id: "o" + i }));
    E.opts[qi] = all; E.unshown = subs.filter(s => !picked.some(g => g.authors.includes(s.u))).map(s => s.u);
    S.view = { qi, q: q.q, opts: all.map(o => ({ id: o.id, t: o.t })), n: 0 };
    all.forEach(o => o.authors.forEach(a => B.set(`rooms/${ROOM}/private/${a}/own`, qi + ":" + o.id)));
  }
  function scoreBluff() {
    const qi = S.view.qi, opts = E.opts[qi], counts = {}, fooled = {}; opts.forEach(o => counts[o.id] = 0);
    active().forEach(u => { const v = inp(u, "v" + qi); const o = opts.find(x => x.id === v); if (!o) return; counts[o.id]++; const chip = Math.min(3, Math.max(1, Number(inp(u, "c" + qi)) || 1));
      if (o.truth) add(u, 300 * chip, `Found the truth${chip > 1 ? " ×" + chip : ""}!`); else { add(u, -150 * (chip - 1), "Fooled! The truth was elsewhere."); o.authors.forEach(a => { if (a !== u) fooled[a] = (fooled[a] || 0) + 100; }); } });
    Object.entries(fooled).forEach(([a, p]) => add(a, Math.min(400, p), `Your fake fooled ${p / 100} ${p === 100 ? "person" : "people"}!`));
    (E.unshown || []).forEach(u => add(u, 50, "Cutting room floor bonus"));
    S.view.counts = counts; S.view.order = opts.filter(o => !o.truth).sort((a, b) => counts[a.id] - counts[b.id]).map(o => o.id); S.view.truthId = opts.find(o => o.truth).id; S.view.rev = 0;
  }
  function scoreMajority() {
    const n = C.majority.options.length, counts = Array(n).fill(0);
    active().forEach(u => { const f = inp(u, "mf"); if (f != null && f < n) counts[f]++; });
    const max = Math.max(...counts), top = counts.map((c, i) => c === max ? i : -1).filter(i => i >= 0);
    active().forEach(u => { if (inp(u, "mp") == null) return; const chip = Math.min(3, Math.max(1, Number(inp(u, "mc")) || 1)); if (top.includes(Number(inp(u, "mp")))) add(u, 250 * chip, `You read the room${chip > 1 ? " ×" + chip : ""}!`); else add(u, -100 * (chip - 1), "The room disagreed."); });
    S.view.counts = counts; S.view.top = top;
  }
  function buildPairs() {
    const by = {}; active().forEach(u => { const t = inp(u, "qa"); if (t) (by[E.qp[u]] = by[E.qp[u]] || []).push({ u, t }); });
    const pairs = []; let hi = 0;
    Object.entries(by).forEach(([p, arr]) => { arr = G.shuffle(arr); for (let k = 0; k < arr.length; k += 2) { const a = arr[k], b = arr[k + 1] || { u: "house", t: C.quipHouse[hi++ % C.quipHouse.length] }; pairs.push({ p: Number(p), a: a.u, at: a.t, b: b.u, bt: b.t }); } });
    E.pairs = G.shuffle(pairs).slice(0, 6);
    E.pairs.forEach((pr, i) => [pr.a, pr.b].forEach(u => { if (u !== "house") B.set(`rooms/${ROOM}/private/${u}/qmine`, i); }));
  }
  function startPair(i) { const pr = E.pairs[i]; S.phase = "quip"; S.view = { i, of: E.pairs.length, prompt: C.quipPrompts[pr.p], a: pr.at, b: pr.bt, n: 0 }; setTimer(20); }
  function scorePair() {
    const i = S.view.i, pr = E.pairs[i]; let a = 0, b = 0;
    active().forEach(u => { const v = inp(u, "qv" + i); if (v === "a") a++; if (v === "b") b++; });
    if (pr.a !== "house") add(pr.a, a * 25 + (a > b ? 200 : a === b ? 100 : 0), a > b ? "Your quip won the face-off!" : "Votes for your quip");
    if (pr.b !== "house") add(pr.b, b * 25 + (b > a ? 200 : a === b ? 100 : 0), b > a ? "Your quip won the face-off!" : "Votes for your quip");
    S.phase = "quip-result"; S.view = Object.assign(S.view, { va: a, vb: b }); clearTimer();
  }
  function scoreWager() {
    const W = C.wager, counts = W.options.map(() => 0);
    active().forEach(u => { if (inp(u, "ha") == null) return; const a = Number(inp(u, "ha")); counts[a] = (counts[a] || 0) + 1; const cur = S.coins[u] ?? G.START, w = Math.max(0, Math.min(cur - G.FLOOR, Math.floor(Number(inp(u, "hw")) || 0)));
      if (a === W.answer) add(u, w, w ? "The score is yours! Wager doubled." : "Right answer — but you wagered nothing!"); else add(u, -w, w ? "Busted. Wager lost." : "Wrong, but you played it safe."); });
    S.view = { counts, answer: W.answer };
  }

  function priceResults() {
    const P = C.price, here = active(), locks = here.map(u => [u, inp(u, "pm_lock")]).filter(x => x[1]);
    const g = locks.map(([u, L]) => [u, P.grade(L)]), first = g.filter(x => x[1].first).length, mist = {};
    g.forEach(([, r]) => r.mistakes.forEach(m => mist[m] = (mist[m] || 0) + 1));
    const top = Object.entries(mist).sort((a, b) => b[1] - a[1])[0] || null;
    return { locked: locks.length, total: here.length, first, top: top ? { k: top[0], n: top[1] } : null };
  }
  function auraView() {
    const rows = active().map(u => ({ u, a: E.aura[u] || 0 })).sort((a, b) => b.a - a.a);
    const priv = {}; active().forEach(u => { priv[`${u}/aura`] = { total: E.aura[u] || 0, why: E.auraWhy[u] || {}, rank: rows.findIndex(r => r.u === u) + 1, of: rows.length }; });
    if (Object.keys(priv).length) B.update(rp(ROOM, "private"), priv);
    const top = rows[0] && rows[0].a ? { name: players[rows[0].u].name, emoji: players[rows[0].u].emoji } : null;
    return { top, n: rows.length };
  }
  // Every player gets at least one positive award. Built from what the game already tracks; never shows a mistake.
  function awardList() {
    const st = E.stats || {}, ms = E.mstats || {}, ids = active(), used = {}, list = [];
    const who = u => ({ u, name: players[u].name, emoji: players[u].emoji });
    const give = (u, t, d) => { if (!u) return; list.push(Object.assign(who(u), { t, d })); used[u] = (used[u] || 0) + 1; };
    const pick = (cands, score, min = -Infinity) => { const c = cands.filter(u => score(u) > min).sort((a, b) => (used[a] || 0) - (used[b] || 0) || score(b) - score(a)); return c[0]; };
    const acc = u => (st[u] && st[u].asked) ? st[u].right / st[u].asked : 0, mis = u => Object.values(ms[u] || {}), tag = (u, k) => mis(u).some(m => String(m.tags || "").includes(k));
    const A = [
      ["Certified Opus Baddie", "The most secret Aura in the room", u => E.aura[u] || 0, 0],
      ["Sharpshooter", u => `${st[u].right} of ${st[u].asked} right`, u => (st[u] && st[u].asked >= 3 && acc(u) >= .6) ? acc(u) * 100 + st[u].right : 0, 0],
      ["Hot streak", u => `${st[u].best} right in a row`, u => (st[u] && st[u].best >= 3) ? st[u].best : 0, 0],
      ["Getaway driver", u => `${Object.keys((S.badges || {})[u] || {}).length} missions passed`, u => Object.keys((S.badges || {})[u] || {}).length, 1],
      ["Slayla Approved", "The Bachtalk enrollment with no mistakes at all", u => ((ms[u] || {}).bigscore && !(ms[u].bigscore.wrong)) ? 10 : 0, 0],
      ["Financially Unproblematic", "Every discount right the first time", u => (E.priceFirst || {})[u] ? 10 : 0, 0],
      ["The Human Spellcheck", "Every name typed exactly right", u => tag(u, "spell") ? 10 : 0, 0],
      ["The Duplicate Detective", "Searched first, every time", u => tag(u, "search") ? 10 : 0, 0],
      ["Professional Overthinker (Complimentary)", "Caught the planted mistakes in the final review", u => tag(u, "review") ? 10 : 0, 0],
      ["Zero Administrative Crimes", "No risky clicks all game", u => (mis(u).length >= 2 && mis(u).every(m => !m.heat)) ? 10 : 0, 0],
      ["The Department of Common Sense", "Every scenario question right", u => (st[u] && st[u].right >= 5 && acc(u) === 1) ? 10 : 0, 0],
      ["Understood the Assignment", "Every mission passed", u => Object.keys((S.badges || {})[u] || {}).length >= C.missions.length ? 10 : 0, 0],
      ["Comeback of the Century", "The biggest climb up the standings", u => (E.climb || {})[u] || 0, 0],
      ["Main Character Energy", "Finished The Big Score", u => (S.badges[u] || {}).bigscore ? 1 : 0, 0]
    ];
    A.forEach(([t, d, sc, min]) => { const u = pick(ids.filter(x => !used[x]), sc, min) || pick(ids, sc, min); if (u && sc(u) > min) give(u, t, typeof d === "function" ? d(u) : d); });
    ids.filter(u => !used[u]).forEach(u => give(u, "Opus City Local", "Played every chapter to the end"));
    return list;
  }
  // The ending: champion, three crew awards and everyone's own numbers (shown only to them).
  function finaleView() {
    const rank = rankList(), st = E.stats || {}, name = u => players[u] ? { u, name: players[u].name, emoji: players[u].emoji } : null;
    // Awards go to different people where possible (the champion already has the spotlight).
    const used = new Set(rank[0] ? [rank[0].u] : []), pick = list => { const u = list.find(x => !used.has(x)) || list[0]; if (u) used.add(u); return u; };
    const sharp = pick(active().filter(u => (st[u] || {}).asked >= 3 && st[u].right / st[u].asked >= .6).sort((a, b) => (st[b].right / st[b].asked) - (st[a].right / st[a].asked) || st[b].right - st[a].right));
    const streak = pick(active().filter(u => (st[u] || {}).best >= 3).sort((a, b) => st[b].best - st[a].best));
    const ru = pick(active().filter(u => Object.keys((S.badges || {})[u] || {}).length >= 2).sort((a, b) => Object.keys(S.badges[b]).length - Object.keys(S.badges[a]).length)), runner = ru ? { u: ru, n: Object.keys(S.badges[ru]).length } : null;
    const awards = [];
    if (sharp) awards.push(Object.assign(name(sharp), { t: "Sharpshooter", d: `${st[sharp].right} of ${st[sharp].asked} right` }));
    if (streak) awards.push(Object.assign(name(streak), { t: "Hot streak", d: `${st[streak].best} right in a row` }));
    if (runner && runner.n) awards.push(Object.assign(name(runner.u), { t: "Getaway driver", d: `${runner.n} of ${C.missions.length} missions passed` }));
    const me = {}; active().forEach((u, i) => { const s = st[u] || {}; me[u] = { right: s.right || 0, asked: s.asked || 0, best: s.best || 0 }; });
    return { champ: rank[0] ? { u: rank[0].u, name: rank[0].name, emoji: rank[0].emoji, c: rank[0].c } : null, awards, me, crew: rank.length, missions: active().reduce((n, u) => n + Object.keys((S.badges || {})[u] || {}).length, 0) };
  }
  // Standings between rounds: top of the table, who climbed, who's on a streak, and what's next.
  function toStandings() {
    const before = E.chapSnap || (E.snap && E.snap.coins) || {}, rk = list => list.map(r => r.u);
    const now = rankList(), prev = rk(active().map(u => ({ u, c: before[u] ?? S.coins[u] ?? G.START })).sort((a, b) => b.c - a.c));
    const rows = now.map((r, i) => ({ u: r.u, name: r.name, emoji: r.emoji, c: r.c, move: prev.indexOf(r.u) < 0 ? 0 : prev.indexOf(r.u) - i, gain: r.c - (before[r.u] ?? r.c) }));
    const climb = rows.filter(r => r.move > 0).sort((a, b) => b.move - a.move || b.gain - a.gain)[0];
    E.climb = E.climb || {}; rows.forEach(r => { if (r.move > 0) E.climb[r.u] = (E.climb[r.u] || 0) + r.move; });
    const nx = C.script[S.step + 1] || {};
    S.phase = "standings"; clearTimer();
    S.view = { rows, climb: climb ? climb.u : "", next: nx.t === "chapter" ? `Chapter ${nx.n}: ${nx.title}` : nx.t === "wager" ? "The Last Score" : nx.t === "podium" ? "The podium" : "" };
  }
  let lastManual = 0;
  function next(expect) {
    if (expect === "manual") { if (Date.now() - lastManual < 700) return; lastManual = Date.now(); } else if (expect && expect !== S.phase) return;
    const ph = S.phase;
    if (ph === "teach") { if (S.view.i + 1 < S.view.of) S.view.i++; else return advance(); }
    else if (ph === "quiz") scoreQuiz();
    else if (ph === "quiz-reveal") { const v = S.view; if (v.i + 1 < v.of) startQuiz(v.set, v.i + 1); else return advance(); }
    else if (ph === "standings") return goStep(S.step + 1);
    else if (ph === "bluff-write") { buildOptions(); S.phase = "bluff-vote"; setTimer(30); }
    else if (ph === "bluff-vote") { scoreBluff(); S.phase = "bluff-reveal"; clearTimer(); }
    else if (ph === "bluff-reveal") { if (S.view.rev < S.view.order.length) S.view.rev++; else { S.phase = "learn"; S.view = Object.assign({}, C.bluffs[S.view.qi].learn); } }
    else if (ph === "majority") { scoreMajority(); S.phase = "majority-reveal"; clearTimer(); }
    else if (ph === "majority-reveal") { const o = C.majority.options[S.view.top[0]]; S.phase = "learn"; S.view = { title: o.t, body: o.learn, tag: "Majority Rules winner" }; }
    else if (ph === "quip") scorePair();
    else if (ph === "quip-result") { if (S.view.i + 1 < E.pairs.length) startPair(S.view.i + 1); else return advance(); }
    else if (ph === "wager-bonus") { S.phase = "wager"; S.view = { n: 0 }; setTimer(40); }
    else if (ph === "wager") { scoreWager(); S.phase = "wager-reveal"; clearTimer(); }
    else if (ph === "podium") { if ((S.view.rev || 0) < 3) S.view.rev = (S.view.rev || 0) + 1; else return goStep(S.step + 1); }
    else if (ph === "finale") return;
    else if (ph === "cast") { if ((S.view.stage || 0) < 2) { S.view.stage = (S.view.stage || 0) + 1; S.view.spot = ""; } else return advance(); }
    else if (ph === "price") { S.phase = "price-results"; S.view = priceResults(); }
    else if (ph === "myrate") return advance();
    else if (ph === "price-results") return advance();
    else if (ph === "aura") return advance();
    else if (ph === "awards") { if ((S.view.i ?? -1) + 1 < (S.view.list || []).length) S.view.i = (S.view.i ?? -1) + 1; else return advance(); }
    else return advance();
    flush(); save(); render();
  }
  // Moving on. At the end of a chapter (and before The Last Score) the standings come up first.
  function advance() {
    const nx = C.script[S.step + 1] || {}, cur = C.script[S.step] || {};
    if ((nx.t === "chapter" || nx.t === "wager") && cur.t !== "lobby" && cur.t !== "chapter" && active().length) { toStandings(); flush(); save(); render(); return; }
    goStep(S.step + 1);
  }
  // Restart the current step: clears its answers and awards so it can be replayed (handy in tests and live).
  function stepFields(s) {
    if (!s) return [];
    if (s.t === "bluff") return ["b" + s.q, "v" + s.q, "c" + s.q];
    if (s.t === "quiz") return C.quiz[s.set].items.map((_, i) => `q_${s.set}_${i}`);
    if (s.t === "majority") return ["mf", "mp", "mc"];
    if (s.t === "missions") return s.ids.flatMap(id => ["ms_" + id, "mp_" + id]);
    if (s.t === "quip") return E.pairs.map((_, i) => "qv" + i);
    if (s.t === "wager") return ["ha", "hw"];
    if (s.t === "price") return ["pm_lock", "pm"];
    if (s.t === "myrate") return ["mr"];
    return [];
  }
  async function restartStep() {
    const s = C.script[S.step], fields = stepFields(s), upd = {};
    active().forEach(u => fields.forEach(f => { upd[`${u}/${f}`] = null; }));
    if (Object.keys(upd).length) await B.update(rp(ROOM, "inputs"), upd);
    if (s.t === "missions") Object.keys(E.awarded).forEach(k => { if (s.ids.some(id => k.endsWith("|" + id))) delete E.awarded[k]; });
    if (s.t === "price") E.priceDone = {};
    if (s.t === "myrate") E.mrDone = {};
    if (s.t === "bluff") { delete E.truthHit[s.q]; delete E.struck[s.q]; }
    if (s.t === "chapter" && E.crates) delete E.crates[s.n];
    if (E.snap && E.snap.step === S.step) { Object.entries(E.snap.coins).forEach(([u, c]) => { if (S.coins[u] != null) S.coins[u] = c; }); E.streak = Object.assign({}, E.snap.streak || {}); E.stats = JSON.parse(JSON.stringify(E.snap.stats || {})); }
    goStep(S.step);
  }
  /* ---------- players: set aside, bring back, rejoin on a new device, remove ---------- */
  const setAway = (u, on) => { if (on) S.away[u] = 1; else delete S.away[u]; onInputs(); save(); render(); };
  // Approve a rejoin: the new device takes over the old alias, emoji, coins, badges, streak and this round's answers.
  async function transfer(oldU, newU) {
    const p = players[oldU]; if (!p || players[newU]) return;
    const swap = o => JSON.parse(JSON.stringify(o).split(oldU).join(newU));
    S = swap(S); E = swap(E); delete S.away[newU];
    E.order = Object.values(E.order || {}); E.pairs = Object.values(E.pairs || {}); E.unshown = Object.values(E.unshown || {});
    save();
    await B.set(rp(ROOM, `players/${newU}`), { name: p.name, emoji: p.emoji, joined: p.joined || B.now(), rejoined: B.now() });
    const carry = Object.assign({}, inputs[oldU] || {}); delete carry.rejoin;
    await B.set(rp(ROOM, `inputs/${newU}`), Object.keys(carry).length ? carry : null);
    const priv = {}; if (E.qp[newU] != null) priv.qp = E.qp[newU];
    E.pairs.forEach((pr, i) => { if (pr.a === newU || pr.b === newU) priv.qmine = i; });
    Object.entries(E.opts || {}).forEach(([qi, opts]) => (Object.values(opts || {})).forEach(o => { if ((o.authors || []).includes(newU)) priv.own = qi + ":" + o.id; }));
    if (Object.keys(priv).length) await B.update(rp(ROOM, `private/${newU}`), priv);
    await B.set(rp(ROOM, `claims/names/${G.key(p.name)}`), newU); await B.set(rp(ROOM, `claims/emoji/${G.ekey(p.emoji)}`), newU);
    await B.remove(rp(ROOM, `players/${oldU}`)); await B.remove(rp(ROOM, `inputs/${oldU}`)); await B.remove(rp(ROOM, `private/${oldU}`));
    G.toast(`${G.esc(p.emoji)} ${G.esc(p.name)} is back, with every coin.`);
  }
  async function removeForGood(u) {
    const p = players[u]; if (!p) return;
    await B.remove(rp(ROOM, `claims/names/${G.key(p.name)}`)); await B.remove(rp(ROOM, `claims/emoji/${G.ekey(p.emoji)}`)); await B.remove(rp(ROOM, `players/${u}`));
    delete S.coins[u]; delete S.away[u]; save();
  }
  const ago = t => { if (!t) return ""; const m = Math.round((B.now() - t) / 60000); return m < 1 ? "just now" : m + " min"; };

  /* ---------- remote: the Stage tab (same browser) can drive the game; keyboard shortcuts work in both ---------- */
  const remote = "BroadcastChannel" in window ? new BroadcastChannel("gto-remote-" + ROOM) : null;
  const doCmd = c => runCmd({ c });
  if (remote) {
    // Chrome slows timers in background tabs (to once a minute after a while), so the host answers each of the Stage's
    // ticks directly: message events aren't slowed. The interval is only a backup.
    const hb = () => remote.postMessage({ hb: 1, label: nextLabel(), paused: !!S.paused, phase: S.phase });
    remote.onmessage = e => { const d = e.data || {}; if (d.cmd) { doCmd(d.cmd); hb(); } if (d.tick) { checkTimer(); hb(); } };
    setInterval(hb, 1500);
  }
  window.addEventListener("keydown", e => {
    if (/INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || "") || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key === " " || e.key === "ArrowRight" ? "next" : e.key === "ArrowLeft" ? "back" : /^p$/i.test(e.key) ? "pause" : /^t$/i.test(e.key) ? "ext" : "";
    if (k) { e.preventDefault(); doCmd(k); }
    if (/^h$/i.test(e.key) && MODE === "present") { const b = document.getElementById("sbar"); if (b) b.classList.toggle("hidden"); }
  });
  function fx(type, id, lines) { S.fx = { type, id: id || "", lines: lines || null, at: B.now() }; save(); }
  const togglePause = () => { if (S.paused) { S.endsAt = B.now() + S.paused; S.paused = 0; } else if (S.endsAt) { S.paused = G.remain(S); S.endsAt = 0; } save(); render(); };
  const back = () => {
    if (S.phase === "teach" && S.view.i > 0) S.view.i--;
    else if (S.phase === "cast" && (S.view.stage || 0) > 0) S.view.stage--;
    else if (S.phase === "awards" && (S.view.i ?? -1) > -1) S.view.i--;
    else if (S.phase === "podium" && (S.view.rev || 0) > 0) S.view.rev--;
    else return;
    save(); render();
  };
  const canBack = () => (S.phase === "teach" && S.view.i > 0) || (S.phase === "cast" && (S.view.stage || 0) > 0) || (S.phase === "awards" && (S.view.i ?? -1) > -1) || (S.phase === "podium" && (S.view.rev || 0) > 0);
  // Present a family member on the Stage (character introductions).
  const spotlight = id => { if (S.phase !== "cast") return; S.view.spot = S.view.spot === id ? "" : id; S.view.shown = Array.from(new Set([...(S.view.shown || []), id])); save(); render(); };
  // Every command from the bar, the keyboard or the phone remote comes through here.
  function runCmd(c) {
    const k = c.c, a = c.a;
    if (k === "next") next("manual"); else if (k === "back") back(); else if (k === "pause") togglePause(); else if (k === "ext") extend();
    else if (k === "spot") spotlight(a);
    else if (k === "helped" && players[a]) { E.helped[a] = B.now(); B.set(`rooms/${ROOM}/private/${a}/helped`, B.now()); save(); render(); }
    else if (k === "away" && players[a]) setAway(a, true); else if (k === "here" && players[a]) setAway(a, false);
    else if (k === "approve" && inputs[a] && inputs[a].rejoin) transfer(inputs[a].rejoin, a);
    else if (k === "decline") B.set(rp(ROOM, `inputs/${a}/rejoin`), null);
    else if (k === "strike") { const qi = S.view.qi; E.struck[qi] = E.struck[qi] || {}; E.struck[qi][a] = !E.struck[qi][a]; save(); render(); }
    else if (k === "qstrike") B.set(rp(ROOM, `inputs/${a}/qa`), null);
    else if (k === "skip") goStep(S.step + 1); else if (k === "restart") restartStep(); else if (k === "jump") goStep(Number(a));
    else if (k === "date" && /^\d{4}-\d{2}-\d{2}$/.test(a || "")) { S.gdate = a; G.setGameDate(a); save(); render(); }
  }
  const extend = () => { if (S.paused) S.paused += 30000; else if (S.endsAt) { S.endsAt += 30000; S.dur += 30000; } save(); render(); };
  // Timer check. Also run on the Stage's once-a-second tick, so a background host tab can't delay a reveal.
  function checkTimer() { if (S.endsAt && !S.paused && B.now() >= S.endsAt && ["quiz", "bluff-write", "bluff-vote", "majority", "quip", "wager"].includes(S.phase)) next(S.phase); }
  setInterval(() => { checkTimer(); ["htimer", "stimer"].forEach(id => { const t = document.getElementById(id); if (t) t.innerHTML = G.timerHTML(S); }); }, 500);
  setInterval(() => { if (G.HK.modeOf(S.phase) === "work") { pushRemote(); if (MODE === "present") paintBar(); } }, 5000); // "stuck" is time-based

  /* ---------- bot players (test rooms only), using the real multiplayer path ---------- */
  const bots = [];
  const BOTNAMES = ["Bot Alto", "Bot Basso", "Bot Cello", "Bot Duet", "Bot Etude", "Bot Fugue", "Bot Gigue", "Bot Hymn", "Bot Interlude", "Bot Jig", "Bot Kanon", "Bot Lied", "Bot March", "Bot Nocturne", "Bot Opera", "Bot Polka", "Bot Rondo", "Bot Suite", "Bot Tango", "Bot Waltz"];
  async function addBot() {
    const i = bots.length, cl = B.client("b" + i), uid = await cl.init();
    const claims = (await cl.get(rp(ROOM, "claims"))) || {};
    const name = BOTNAMES.find(n => !(claims.names || {})[G.key(n)]) || ("Bot " + i), emoji = C.emoji.slice().reverse().find(e => !(claims.emoji || {})[G.ekey(e)]);
    if (!(await cl.claim(rp(ROOM, `claims/names/${G.key(name)}`), uid)) || !emoji || !(await cl.claim(rp(ROOM, `claims/emoji/${G.ekey(emoji)}`), uid))) { cl.dispose(); return; }
    await cl.set(rp(ROOM, `players/${uid}`), { name, emoji, joined: cl.now(), bot: true });
    const bot = { cl, uid, name, mine: {}, last: "", timers: [], stop: cl.presence(rp(ROOM, `players/${uid}`)) }; bots.push(bot);
    cl.on(`rooms/${ROOM}/private/${uid}`, v => { bot.mine = v || {}; });
    cl.on(rp(ROOM, "state"), st => botAct(bot, st));
    render();
  }
  function botAct(bot, st) {
    if (!st) return; const v = st.view || {}, k = st.phase + ":" + st.step + ":" + (v.i ?? "") + ":" + (v.qi ?? ""); if (k === bot.last) return; bot.last = k;
    const w = (f, val, ms) => bot.timers.push(setTimeout(() => bot.cl.set(rp(ROOM, `inputs/${bot.uid}/${f}`), val), ms ?? G.rnd(800, 6000)));
    if (st.phase === "lobby") w("qa", G.shuffle(["A piano that unionised", "The Fortissimo Express", "Turn it off and on again", "The Metronome Mafia", "Delete all Mondays"])[0]);
    if (st.phase === "quiz") { const it = G.quizItem(v); w(`q_${v.set}_${v.i}`, Math.random() < .75 ? it.a : G.rnd(0, it.options.length - 1), G.rnd(2000, 12000)); }
    if (st.phase === "bluff-write") w("b" + v.qi, G.shuffle(["It sings the cancellation", "Faxes the teacher", "Sends a postcard to the cat", "Orders pizza for the family", "Plays a sad trombone"])[0] + " " + G.rnd(1, 99));
    if (st.phase === "bluff-vote") { const own = String(bot.mine.own || "").split(":")[1], opts = (v.opts || []).filter(o => o.id !== own); if (opts.length) { const ms = G.rnd(800, 5000); w("c" + v.qi, G.rnd(1, 3), ms - 100); w("v" + v.qi, G.shuffle(opts)[0].id, ms); } }
    if (st.phase === "majority") { const ms = G.rnd(800, 5000); const k = C.majority.options.length - 1; w("mf", G.rnd(0, k), ms - 200); w("mc", 1, ms - 100); w("mp", G.rnd(0, k), ms); }
    if (st.phase === "missions") (v.ids || []).forEach(id => { const ms = G.rnd(12000, 45000); w("mp_" + id, 1, G.rnd(1000, 4000)); w("ms_" + id, ["done", ms, G.rnd(0, 2), G.rnd(0, 1), G.rnd(0, 2), G.rnd(0, 1)].join("|"), ms); });
    if (st.phase === "myrate") w("mr", JSON.stringify({ right: Math.random() < .7 ? 2 : 1 }), G.rnd(4000, 15000));
    if (st.phase === "price") { const pk = () => Math.random() < .6 ? "s3a" : G.shuffle(["s3", "ach", "s2a", "none"])[0], L = { slayla: pk(), rizz: pk(), yap: pk() }, ms = G.rnd(5000, 20000); w("pm", JSON.stringify(L), ms - 2000); w("pm_lock", JSON.stringify(L), ms); }
    if (st.phase === "quip" && bot.mine.qmine !== v.i) w("qv" + v.i, Math.random() < .5 ? "a" : "b");
    if (st.phase === "wager") { const ms = G.rnd(800, 6000), c = st.coins?.[bot.uid] ?? G.START; w("hw", Math.floor(G.rnd(0, Math.max(0, c - G.FLOOR)) / 50) * 50, ms - 100); w("ha", Math.random() < .7 ? C.wager.answer : G.rnd(0, 3), ms); }
  }
  async function removeBots() {
    for (const b of bots.splice(0)) { b.timers.forEach(clearTimeout); b.stop && b.stop(); const p = players[b.uid]; if (p) { await B.remove(rp(ROOM, `claims/names/${G.key(p.name)}`)); await B.remove(rp(ROOM, `claims/emoji/${G.ekey(p.emoji)}`)); } await B.remove(rp(ROOM, `players/${b.uid}`)); delete S.coins[b.uid]; b.cl.dispose(); }
    // also clear any leftover bots from an earlier session of this host tab
    for (const [u, p] of Object.entries(players)) if (p.bot) { await B.remove(rp(ROOM, `claims/names/${G.key(p.name)}`)); await B.remove(rp(ROOM, `claims/emoji/${G.ekey(p.emoji)}`)); await B.remove(rp(ROOM, `players/${u}`)); delete S.coins[u]; }
    save(); render();
  }

  /* ---------- host screen ---------- */
  const base = location.origin + location.pathname;
  const joinURL = `${base}?room=${ROOM}${LOCALQ}`, stageURL = `${base}?room=${ROOM}${LOCALQ}#stage`, remoteURL = `${base}?room=${ROOM}&k=${E.rk}${LOCALQ}#remote`;
  let seat = 0; try { seat = Number(sessionStorage.getItem("gto-seat") || 0); } catch (e) {}
  function openSeat(w, h, extra = "") { seat++; try { sessionStorage.setItem("gto-seat", seat); } catch (e) {} window.open(`${base}?room=${ROOM}${LOCALQ}&seat=${seat}${extra}`, "gto-seat-" + seat, `width=${w},height=${h}`); }
  function nextLabel() {
    const v = S.view;
    return ({ lobby: "Start the game ▶", chapter: "Start the chapter ▶", teach: (v.i + 1 < v.of ? "Next slide ▶" : "Continue ▶"), quiz: "Reveal answer ▶", "quiz-reveal": (v.i + 1 < v.of ? "Next question ▶" : "Continue ▶"), "bluff-write": "Close fakes, start voting ▶", "bluff-vote": "Close voting, reveal ▶", "bluff-reveal": (v.rev < (v.order || []).length ? "Reveal next answer ▶" : "Show the real feature ▶"), learn: "Continue ▶", majority: "Close voting, reveal ▶", "majority-reveal": "Show the winner's feature ▶", missions: "End mission round ▶", quip: "Close voting ▶", "quip-result": "Next face-off ▶", "wager-bonus": "Start the last score ▶", wager: "Lock wagers, reveal ▶", "wager-reveal": "To the podium ▶", podium: ((v.rev || 0) < 3 ? "Reveal next place ▶" : "Roll the credits ▶"), standings: "Continue ▶", finale: "🎬 That's a wrap", cast: ((v.stage || 0) === 0 ? "Add the third child ▶" : (v.stage || 0) === 1 ? "Reveal Slayla ▶" : "Explain the discounts ▶"), price: "Reveal the results ▶", myrate: "On to the Price Machine ▶", "price-results": "Continue ▶", aura: "Award ceremony ▶", awards: ((v.i ?? -1) + 1 < (v.list || []).length ? ((v.i ?? -1) < 0 ? "First award ▶" : "Next award ▶") : "Roll the credits ▶") })[S.phase] || "Next ▶";
  }
  /* ---------- who's done, who's stuck, who asked for help (host and phone only; never on the shared screen) ---------- */
  function isDone(u) {
    const v = S.view || {}, ph = S.phase;
    if (ph === "quiz") return inp(u, qf(v)) != null; if (ph === "bluff-write") return !!inp(u, "b" + v.qi); if (ph === "bluff-vote") return !!inp(u, "v" + v.qi);
    if (ph === "majority") return inp(u, "mp") != null; if (ph === "missions") return (v.ids || []).every(id => inp(u, "ms_" + id)); if (ph === "quip") { const pr = E.pairs[v.i] || {}; return pr.a === u || pr.b === u || !!inp(u, "qv" + v.i); }
    if (ph === "wager") return inp(u, "ha") != null; if (ph === "price") return !!inp(u, "pm_lock"); if (ph === "myrate") return !!inp(u, "mr"); return false;
  }
  function statusOf(u) {
    const v = S.view || {}, ph = S.phase;
    if (ph === "missions") { const id = (v.ids || []).find(i => !inp(u, "ms_" + i)); if (!id) return "done"; const m = G.mission(id), st = inp(u, "mp_" + id); return st == null ? "not started" : `${m.title} · step ${Number(st) + 1}/${m.steps.length}`; }
    if (ph === "myrate") return inp(u, "mr") ? "done" : "working";
    if (ph === "price") { const L = inp(u, "pm_lock"); if (L) { const r = C.price.grade(L); return r.right ? (r.first ? "right first time" : "right") : "locked in"; } const pk = inp(u, "pm"); let k = 0; try { k = Object.keys(JSON.parse(pk || "{}")).length; } catch (e) {} return k ? `${k} of 3 picked` : "reading"; }
    return isDone(u) ? "done" : "working";
  }
  function people() {
    const work = G.HK.modeOf(S.phase) === "work";
    return active().map(u => { const p = players[u], x = inputs[u] || {}, on = online(u), done = isDone(u);
      const help = !!(x.help && x.help > (E.helped[u] || 0)), idle = B.now() - Math.max(lastAct[u] || 0, E.phaseAt || 0);
      return { u, name: p.name, emoji: p.emoji, on, away: !!S.away[u], help, stuck: work && !done && on && !S.away[u] && idle > 75000, done, st: work ? statusOf(u) : "", bot: !!p.bot }; })
      .sort((a, b) => (b.help - a.help) || (b.stuck - a.stuck) || (a.done - b.done) || a.name.localeCompare(b.name));
  }
  function hostInfo() { return Object.assign(G.HK.info({ S, E, players, present: present() }), { next: nextLabel(), canBack: canBack() }); }
  // The phone remote reads this from the host-private channel (rooms/R/private/<remote uid>/remote): only the paired phone can read it.
  let lastDigest = "";
  function pushRemote() {
    const rs = Object.keys(E.remotes || {}); if (!rs.length) return;
    const I = hostInfo(), v = S.view || {}, label = s => s ? (s.t === "chapter" ? `Chapter ${s.n}: ${s.title}` : s.t) : "";
    const dg = { at: 0, room: ROOM, phase: S.phase, mode: I.mode, cue: I.cue, sub: I.sub || "", say: I.say || [], answer: I.answer || "", see: I.see || "", ctx: I.ctx || [], next: I.next, canBack: I.canBack, ready: !!I.ready,
      paused: !!S.paused, endsAt: S.endsAt || 0, dur: S.dur || 0, step: S.step, of: C.script.length, date: S.gdate, test: TEST,
      steps: C.script.map((s, i) => ({ i, l: (s.t === "chapter" ? `Chapter ${s.n}: ${s.title}` : s.t === "teach" ? "  Teach: " + (C.teach[s.deck] || {}).title : s.t === "quiz" ? "  " + (C.quiz[s.set] || {}).title : s.t === "missions" ? "  Missions: " + s.ids.map(id => G.mission(id).title).join(", ") : s.t === "cast" ? "  Meet the family" : s.t === "price" ? "  The Price Machine" : s.t === "myrate" ? "  Your school's prices" : s.t === "bluff" ? "  Bluff round" : s.t === "quip" ? "  Quip face-offs" : s.t === "majority" ? "  Majority Rules" : s.t === "wager" ? "The Last Score" : s.t[0].toUpperCase() + s.t.slice(1)) })),
      people: people(),
      mod: S.phase === "bluff-write" ? active().map(u => ({ u, e: players[u].emoji, t: inp(u, "b" + v.qi) || "", x: !!((E.struck[v.qi] || {})[u]) })).filter(x => x.t) : S.phase === "lobby" ? active().filter(u => inp(u, "qa")).map(u => ({ u, e: players[u].emoji, t: inp(u, "qa"), q: 1 })) : [],
      rejoins: Object.entries(inputs).filter(([u, x]) => x && x.rejoin && !players[u] && players[x.rejoin]).map(([u, x]) => ({ u, name: players[x.rejoin].name, emoji: players[x.rejoin].emoji })) };
    const j = JSON.stringify(dg); if (j === lastDigest) return; lastDigest = j; dg.at = B.now();
    rs.forEach(r => B.set(`rooms/${ROOM}/private/${r}/remote`, dg));
  }
  /* ---------- present mode: the Stage you share in Zoom, with the control bar along the bottom ---------- */
  function paintBar() {
    const el = document.getElementById("sbar"); if (!el) return; const I = hostInfo(), M = { present: ["PRESENT", "m-present"], work: ["PLAYERS WORKING", "m-work"], regroup: ["REGROUP", "m-regroup"] }[I.mode];
    const html = `<span class="hmode ${M[1]}">${M[0]}</span><div class="hcue">${E_(I.cue)}${I.sub ? `<small>${E_(I.sub)}</small>` : ""}</div>
      <div class="hctx">${(I.ctx || []).map(c => `<button data-spot="${E_(c.id)}" class="${c.on ? "on" : ""}">${c.done ? "✓ " : ""}${E_(c.label)}</button>`).join("")}</div>
      ${S.endsAt || S.paused ? `<button class="hbtn" data-hc="pause" title="Pause (P)">${S.paused ? "▶" : "❚❚"}</button><button class="hbtn" data-hc="ext" title="+30 seconds (T)">+30s</button>` : ""}
      <button class="hbtn" data-hc="back" ${I.canBack ? "" : "disabled"} title="Back (←)">◀</button>
      <button class="hnext ${I.ready ? "ready" : ""}" data-hc="next" title="Next (→ or space)">${E_(I.next)}</button>
      <button class="hgear" data-hc="setup" title="Setup and links (private: stop sharing first)">⚙</button>`;
    if (html === lastBar) return; lastBar = html; el.innerHTML = html;
    el.querySelectorAll("[data-spot]").forEach(b => b.onclick = () => runCmd({ c: "spot", a: b.dataset.spot }));
    el.querySelectorAll("[data-hc]").forEach(b => b.onclick = () => { const k = b.dataset.hc; if (k === "setup") setMode("setup"); else runCmd({ c: k }); });
  }
  function renderPresent() {
    if (!document.getElementById("hstage")) {
      app.innerHTML = `<div class="stage hoststage" id="hstage"><div class="sbar"><h1 class="logo">Grand Theft<small>Opus</small></h1><div class="row"><span class="pill joinmini">Join: <b>${E_(location.host + location.pathname.replace(/\/$/, ""))}/?room=${E_(ROOM)}</b></span><span class="pill" id="hcount"></span>${G.audioControls()}</div></div>
        <div class="smain"><div id="stimer" style="margin-bottom:12px"></div><div id="smainin"></div></div><div class="hbar" id="sbar"></div></div>`;
      G.bindAudio(app, () => { app.innerHTML = ""; lastMainHTML = ""; lastBar = ""; renderPresent(); });
    }
    document.getElementById("hcount").innerHTML = `<i class="dot ${connected ? "on" : ""}"></i>${present().length} playing`;
    const key = S.phase + ":" + S.step + ":" + (S.view.i ?? "") + ":" + (S.view.qi ?? "") + ":" + (S.view.stage ?? ""), changed = key !== prevKey;
    const html = G.renderMain(S, players, { stage: true, joinBox: `<div class="card grid" style="gap:10px;align-content:start"><b style="font-size:22px">Join the game</b><div class="joinlink light"><code>${E_(joinURL)}</code></div><p class="dim" style="margin:0">Open the link in Zoom chat, pick an alias and an emoji.</p></div>` });
    if (html !== lastMainHTML || changed) { const m = document.getElementById("smainin"); m.innerHTML = html; lastMainHTML = html; G.afterMain(m, S, changed); }
    document.getElementById("stimer").innerHTML = G.timerHTML(S);
    G.phaseFx(S, prevKey, key); G.playFx(S); prevKey = key;
    paintBar();
  }
  function render() {
    if (!ready) return;
    if (MODE === "present") { renderPresent(); pushRemote(); return; }
    pushRemote();
    const st = C.script[S.step] || {}, ph = S.phase, qi = S.view.qi;
    const subs = ph === "bluff-write" ? active().map(u => ({ u, t: inp(u, "b" + qi) })).filter(x => x.t) : [];
    const struck = E.struck[qi] || {};
    const reqs = Object.entries(inputs).filter(([u, x]) => x && x.rejoin && !players[u] && players[x.rejoin]);
    const offN = active().filter(u => !online(u)).length, awayN = active().filter(u => online(u) && S.away[u]).length;
    const label = s => ({ lobby: "Lobby", chapter: `Chapter ${s.n}: ${s.title}`, teach: "  Teach: " + (C.teach[s.deck] || {}).title, quiz: "  " + (C.quiz[s.set] || {}).title, bluff: "Bluff " + ((s.q || 0) + 1), majority: "Majority Rules", missions: "Missions: " + (s.ids || []).map(id => G.mission(id).title).join(", "), quip: "Quip face-offs", wager: "The Last Score", podium: "Podium", finale: "Finale" })[s.t] + (s.opt ? " (optional)" : "");
    app.innerHTML = `<div class="ctl grid">
      <div class="row" style="justify-content:space-between"><h1 class="logo" style="font-size:32px">Host controls</h1><div class="row"><span class="pill ${TEST ? "testbadge" : ""}">${TEST ? "TEST ROOM" : "LIVE ROOM"}</span><span class="pill">Room <b class="disp" style="font-size:20px">${E_(ROOM)}</b></span><span class="pill"><i class="dot ${connected ? "on" : ""}"></i>${connected ? "Connected" : "Reconnecting…"}</span></div></div>
      ${reqs.length ? `<div class="card grid rejoinreq" style="gap:8px"><b>🔁 Rejoin ${reqs.length === 1 ? "request" : "requests"}</b>${reqs.map(([u, x]) => { const p = players[x.rejoin]; return `<div class="row" style="justify-content:space-between"><span>A new device wants to continue as <b>${E_(p.emoji)} ${E_(p.name)}</b> <span class="dim">(${online(x.rejoin) ? "that player still looks online" : "offline " + ago(p.seen)})</span></span><span class="row"><button class="btn teal sm" data-approve="${E_(u)}">Approve</button><button class="btn ghost sm" data-decline="${E_(u)}">Decline</button></span></div>`; }).join("")}<div class="dim" style="font-size:13px">Approve only if that person asked in Zoom chat. Their coins, badges and answers move to the new device.</div></div>` : ""}
      <div class="card grid getready" style="gap:14px">
        <div class="row" style="justify-content:space-between"><b style="font-size:22px">Get ready to host</b><span class="dim" style="font-size:13px">This setup screen is private. Don't share it.</span></div>
        <div class="readygrid">
          <div class="grid" style="gap:8px;align-content:start"><b>1 · Your phone is your remote</b><div class="dim" style="font-size:14px">Scan with your phone's camera. It shows what to say, the answers, who's stuck or asking for help, and Next/Back. Only this phone can open it.</div>
            <div class="row" style="align-items:flex-start;gap:14px"><div id="qrbox" class="qrbox"></div><div class="grid" style="gap:6px;flex:1;min-width:180px"><span class="pill">${Object.keys(E.remotes || {}).length ? "📱 Phone connected" : "Waiting for your phone…"}</span><button class="btn sm" id="cpyremote">Copy the remote link</button><a class="dim" style="font-size:12px" id="rlink" href="${E_(remoteURL)}" target="_blank" rel="noopener">No phone? Open the remote in another window on this computer.</a></div></div></div>
          <div class="grid" style="gap:8px;align-content:start"><b>2 · Game date</b><div class="dim" style="font-size:14px">Every date in the game, including the dates on the Opus1 screens, follows this day. Leave it as today unless you're rehearsing.</div><input type="date" class="txt" id="gdate" value="${E_(S.gdate)}" style="max-width:220px"></div>
          <div class="grid" style="gap:8px;align-content:start"><b>3 · Present</b><div class="dim" style="font-size:14px">Opens the Stage in this window with a control bar along the bottom. In Zoom, share <b>this window</b>. Keys: <b>→</b>/<b>Space</b> next · <b>←</b> back · <b>P</b> pause · <b>T</b> +30 s · <b>H</b> hide the bar.</div><button class="btn go bigbtn" id="present">Start presenting ▶</button></div>
        </div>
      </div>
      <div class="card grid" style="gap:10px">
        <b>Invite players</b><div class="joinlink"><code>${E_(joinURL)}</code><button class="btn teal" id="cpy">Copy link</button></div>
        <div class="dim" style="font-size:14px">Paste it in Zoom chat. Players open it on their own computer, pick an alias and play. Room code: <b>${E_(ROOM)}</b>.</div>
        <div class="row" style="display:none"><button class="btn go" id="stagewin">Open the Stage window ↗</button><span class="dim" style="font-size:14px;flex:1;min-width:260px">In Zoom, share <b>the Stage window</b>, not this one. Tick “Share sound” if you want the effects heard. The Stage has its own Next button, or use the keys: <b>→</b> or <b>Space</b> next · <b>←</b> back a slide · <b>P</b> pause · <b>T</b> +30 s.</span></div>
      </div>
      <div class="card grid" style="gap:12px">
        <div class="row" style="justify-content:space-between"><b>Step ${S.step + 1} of ${C.script.length}: ${E_(label(st))} · <span class="dim">${E_(ph)}</span></b><span class="pill">${present().length} playing${offN ? ` · ${offN} offline` : ""}${awayN ? ` · ${awayN} set aside` : ""}</span></div>
        <div id="htimer">${G.timerHTML(S)}</div>
        <button class="btn go bigbtn" id="next">${nextLabel()}</button>
        <div class="row">${ph === "teach" ? `<button class="btn" id="back" ${S.view.i ? "" : "disabled"}>◀ Previous slide</button>` : ""}<button class="btn" id="pause">${S.paused ? "Resume" : "Pause"}</button><button class="btn" id="ext">+30 s</button><button class="btn" id="restart">↻ Restart this step</button><button class="btn ghost" id="skip">Skip step ⏭</button></div>
        <label class="row" style="gap:8px"><span class="dim">Jump to</span><select id="jump" class="sel">${C.script.map((s, i) => `<option value="${i}" ${i === S.step ? "selected" : ""}>${i + 1}. ${E_(label(s))}</option>`).join("")}</select><button class="btn" id="go">Go</button></label>
      </div>
      ${ph === "bluff-write" ? `<div class="card"><b>Moderation</b> <span class="dim">— strike anything inappropriate before voting. Strikes are silent.</span><table>${subs.map(s => `<tr><td>${E_(players[s.u]?.emoji)}</td><td style="${struck[s.u] ? "text-decoration:line-through;opacity:.5" : ""}">${E_(s.t)}</td><td style="text-align:right"><button class="btn sm" data-strike="${E_(s.u)}">${struck[s.u] ? "Restore" : "Strike"}</button></td></tr>`).join("") || '<tr><td class="dim">Waiting for fakes…</td></tr>'}</table></div>` : ""}
      ${ph === "lobby" ? `<div class="card"><b>Quip answers:</b> ${active().filter(u => inp(u, "qa")).length} / ${active().length}<table>${active().filter(u => inp(u, "qa")).map(u => `<tr><td>${E_(players[u].emoji)}</td><td>${E_(inp(u, "qa"))}</td><td style="text-align:right"><button class="btn sm" data-qstrike="${E_(u)}">Remove</button></td></tr>`).join("")}</table></div>` : ""}
      <details class="card" ${TEST ? "open" : ""}><summary><b>🧪 Testing tools</b> <span class="dim">— only you can see these</span></summary><div class="grid" style="gap:12px;margin-top:12px">
        <div class="row"><button class="btn teal" id="newtest">Launch test game</button><button class="btn" id="newlive">New live game</button><span class="dim" style="font-size:13px">Test rooms are separate rooms: nothing in them touches a live game.</span></div>
        <div class="row"><b>Preview player experience:</b><button class="btn" data-seat="1280x800">Laptop 1280×800</button><button class="btn" data-seat="1440x900">1440×900</button><button class="btn" data-seat="1920x1080">Desktop 1920×1080</button><button class="btn" data-seat="420x860">Phone</button></div>
        <div class="dim" style="font-size:13px">Each window joins this room as its own real player through the live multiplayer connection.</div>
        <div class="row"><b>Practice a mission directly:</b>${C.missions.map(m => `<button class="btn sm" data-practice="${E_(m.id)}">${E_(m.title)}</button>`).join("")}</div>
        <div class="row"><b>Bot players:</b><button class="btn" data-bots="1" ${TEST ? "" : "disabled"}>+1</button><button class="btn" data-bots="5" ${TEST ? "" : "disabled"}>+5</button><button class="btn" data-bots="10" ${TEST ? "" : "disabled"}>+10</button><button class="btn ghost" id="rmbots">Remove bots</button><span class="dim" style="font-size:13px">${TEST ? `${bots.length} running · they answer, vote, wager and finish missions on their own` : "Bots only run in test rooms"}</span></div>
        <div class="row"><b>Preview effects:</b><button class="btn sm" data-fx="title:">Chapter title</button><button class="btn sm" data-fx="nice:">NICE!</button><button class="btn sm" data-fx="passed:">Mission passed</button></div>
        <div><b>Screens still needed</b> <span class="dim" style="font-size:13px">(next Hogwarts capture session)</span><ul class="dim" style="margin:6px 0 0;font-size:13px">${C.missing.map(x => `<li>${E_(x)}</li>`).join("")}</ul></div>
      </div></details>
      <div class="card"><div class="row" style="justify-content:space-between"><b>Players</b><span class="dim" style="font-size:13px">Set aside: the game stops waiting for them; they keep their coins and count again as soon as they're back.</span></div><table>${rankList().map((r, i) => { const on = online(r.u), away = !!S.away[r.u], p = players[r.u];
        return `<tr class="${on && !away ? "" : "off"}"><td>${i + 1}</td><td><i class="dot ${on ? "on" : ""}" title="${on ? "Online" : "Offline"}"></i> ${E_(r.emoji)} ${E_(r.name)}${p.bot ? ' <span class="dim">(bot)</span>' : ""}${!on ? ` <span class="dim">offline ${ago(p.seen)}</span>` : away ? ' <span class="dim">set aside</span>' : ""}</td><td style="text-align:right">${G.coins(r.c)}</td><td style="text-align:right;white-space:nowrap">${away ? `<button class="btn sm" data-back="${E_(r.u)}">Bring back</button>` : on ? `<button class="btn sm" data-away="${E_(r.u)}">Set aside</button>` : ""} <button class="btn ghost sm" data-kick="${E_(r.u)}" title="Deletes their coins">Remove</button></td></tr>`; }).join("") || '<tr><td class="dim">Nobody yet.</td></tr>'}</table>
        <div class="dim" style="font-size:13px;margin-top:8px">Someone dropped out? Reopening the link in the same browser puts them straight back. On a different device they choose “Already playing? Rejoin” and you approve it here. Offline players are skipped automatically.</div></div>
      <div class="row" style="justify-content:space-between"><span class="footnote">Keep this tab open (it runs the game). If it closes, reopen the host link in this browser: the game picks up where it was.</span><button class="btn ghost sm" id="end">End game &amp; close room</button></div></div>`;
    const $ = id => document.getElementById(id);
    $("next").onclick = () => next("manual"); if ($("back")) $("back").onclick = back; $("pause").onclick = togglePause; $("ext").onclick = extend; $("skip").onclick = () => goStep(S.step + 1); $("restart").onclick = restartStep;
    $("go").onclick = () => goStep(Number($("jump").value));
    $("cpy").onclick = () => navigator.clipboard.writeText(joinURL).then(() => G.toast("Player link copied"), () => G.toast(E_(joinURL), 6000));
    $("newtest").onclick = async () => { const c = await newRoom(me, true); location.href = `?room=${c}${LOCALQ}#host`; };
    $("newlive").onclick = async () => { if (!confirmBox("Start a brand-new live room? Players will need the new link.")) return; const c = await newRoom(me, false); location.href = `?room=${c}${LOCALQ}#host`; };
    $("rmbots").onclick = removeBots;
    $("end").onclick = async () => { if (!confirmBox("End this game and close the room?")) return; await B.update(rp(ROOM, "meta"), { ended: true }); try { localStorage.removeItem("gto-host-room"); } catch (e) {} location.href = `?${LOCALQ.slice(1)}#host`; };
    app.querySelectorAll("[data-seat]").forEach(b => b.onclick = () => { const [w, h] = b.dataset.seat.split("x").map(Number); openSeat(w, h); });
    app.querySelectorAll("[data-practice]").forEach(b => b.onclick = () => openSeat(1440, 900, "&practice=" + b.dataset.practice));
    app.querySelectorAll("[data-bots]").forEach(b => b.onclick = async () => { b.disabled = true; for (let i = 0; i < Number(b.dataset.bots); i++) await addBot(); b.disabled = false; });
    app.querySelectorAll("[data-fx]").forEach(b => b.onclick = () => { const [t, id] = b.dataset.fx.split(":"); fx(t, id, null); });
    app.querySelectorAll("[data-strike]").forEach(b => b.onclick = () => { const u = b.dataset.strike; E.struck[qi] = E.struck[qi] || {}; E.struck[qi][u] = !E.struck[qi][u]; save(); render(); });
    app.querySelectorAll("[data-qstrike]").forEach(b => b.onclick = () => B.set(rp(ROOM, `inputs/${b.dataset.qstrike}/qa`), null));
    app.querySelectorAll("[data-kick]").forEach(b => b.onclick = () => { const p = players[b.dataset.kick]; if (p && confirmBox(`Remove ${p.name} and delete their coins? To pause them instead, use Set aside.`)) removeForGood(b.dataset.kick); });
    app.querySelectorAll("[data-away]").forEach(b => b.onclick = () => setAway(b.dataset.away, true));
    app.querySelectorAll("[data-back]").forEach(b => b.onclick = () => setAway(b.dataset.back, false));
    app.querySelectorAll("[data-approve]").forEach(b => b.onclick = () => { const u = b.dataset.approve, x = inputs[u]; if (x && x.rejoin) transfer(x.rejoin, u); });
    app.querySelectorAll("[data-decline]").forEach(b => b.onclick = () => B.set(rp(ROOM, `inputs/${b.dataset.decline}/rejoin`), null));
    $("stagewin").onclick = () => window.open(stageURL, "gto-stage-" + ROOM, "width=1440,height=900");
    $("present").onclick = () => setMode("present");
    $("gdate").onchange = e => runCmd({ c: "date", a: e.target.value });
    $("cpyremote").onclick = () => navigator.clipboard.writeText(remoteURL).then(() => G.toast("Remote link copied: keep it private"), () => G.toast(E_(remoteURL), 6000));
    const qb = $("qrbox"); if (qb && window.QRCode && !qb.dataset.done) { qb.dataset.done = 1; try { new QRCode(qb, { text: remoteURL, width: 148, height: 148, correctLevel: QRCode.CorrectLevel.M }); } catch (e) {} }
  }
  // In-page confirmation (browser confirm() is blocked in some embeds): click once to arm, again to confirm.
  let armed = 0; function confirmBox(msg) { if (Date.now() - armed < 4000) { armed = 0; return true; } armed = Date.now(); G.toast(G.esc(msg) + " Click again to confirm.", 4000); return false; }
  ready = true; save(); render();
};
})();
