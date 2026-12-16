// Grand Theft Opus — the host's phone remote (#remote). Private: opened from the pairing link on the host's setup screen.
// It reads a digest the host tab writes to rooms/R/private/<this phone>/remote (readable only by this phone)
// and sends commands through rooms/R/inputs/<this phone>/cmd (the host reads them). Nothing here is shared with players.
(function () {
"use strict";
const B = window.GTO_BACKEND, G = window.GTO, E_ = G.esc, app = document.getElementById("app");
window.GTO_REMOTE = async function () {
  const P = new URLSearchParams(location.search), ROOM = (P.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4), K = (P.get("k") || "").replace(/[^a-z0-9]/g, "");
  document.body.classList.add("remotebody");
  if (!ROOM || !K) { app.innerHTML = `<div class="rwrap"><h1 class="logo" style="font-size:40px">Grand Theft<small>Opus</small></h1><div class="card">This is the host's phone remote. Open it from the QR code on the host's setup screen.</div></div>`; return; }
  app.innerHTML = `<div class="rwrap"><h1 class="logo" style="font-size:40px">Grand Theft<small>Opus</small></h1><div class="card"><span class="dot"></span> Connecting to room <b>${E_(ROOM)}</b>…</div></div>`;
  const me = await B.init(), T0 = Date.now();
  await B.set(`rooms/${ROOM}/inputs/${me}/pair`, K);
  let D = null, connected = true, openJump = false, confirmAt = 0, lastHTML = "";
  const cmd = (c, a) => { B.set(`rooms/${ROOM}/inputs/${me}/cmd`, { c, a: a ?? null, n: Date.now() + "-" + Math.random().toString(36).slice(2, 6), at: B.now() }); if (navigator.vibrate) navigator.vibrate(15); };
  B.onConnected(c => { connected = c; draw(); });
  B.on(`rooms/${ROOM}/private/${me}/remote`, v => { D = v; draw(); });
  setTimeout(() => { if (!D) draw(); }, 6000);
  setInterval(() => { const t = document.getElementById("rtimer"); if (t && D) t.innerHTML = timer(); }, 1000);
  function timer() { if (!D || (!D.endsAt && !D.paused)) return ""; const r = D.paused ? 0 : Math.max(0, D.endsAt - B.now()); return D.paused ? "Paused" : `${Math.floor(r / 60000)}:${String(Math.floor(r / 1000) % 60).padStart(2, "0")} left`; }
  const M = { present: ["PRESENT", "m-present"], work: ["PLAYERS WORKING", "m-work"], regroup: ["REGROUP", "m-regroup"] };
  function draw() {
    if (!D) { app.innerHTML = `<div class="rwrap"><h1 class="logo" style="font-size:40px">Grand Theft<small>Opus</small></h1><div class="card grid"><b>Waiting for the host tab…</b><span class="dim">Keep the host screen open on your computer. This phone connects as soon as it's there.</span>${B.now() - T0 > 10000 ? `<span class="dim">Still waiting? Check the host screen on your computer shows room <b>${E_(ROOM)}</b>. If you opened the host link again, it made a new room: scan the new QR code.</span>` : ""}</div></div>`; setTimeout(() => { if (!D) draw(); }, 10500); lastHTML = ""; return; }
    const m = M[D.mode] || M.present, help = D.people.filter(p => p.help), stuck = D.people.filter(p => p.stuck && !p.help);
    const work = D.mode === "work", doneN = D.people.filter(p => p.done).length;
    const html = `<div class="rwrap">
      <div class="rtop"><span class="hmode ${m[1]}">${m[0]}</span><span class="dim">Step ${D.step + 1} of ${D.of}${D.test ? " · TEST" : ""}</span><span class="rdot ${connected ? "on" : ""}" title="${connected ? "Connected" : "Reconnecting"}"></span></div>
      <div class="rcue">${E_(D.cue)}</div>${D.sub ? `<div class="dim rsub">${E_(D.sub)}</div>` : ""}
      ${D.endsAt || D.paused ? `<div class="row rtimerrow"><b id="rtimer">${timer()}</b><button class="btn sm" data-c="pause">${D.paused ? "Resume" : "Pause"}</button><button class="btn sm" data-c="ext">+30 s</button></div>` : ""}
      ${D.ctx.length ? `<div class="rcard"><h4>TAP TO PRESENT</h4><div class="rctx">${D.ctx.map(c => `<button data-spot="${E_(c.id)}" class="${c.on ? "on" : ""}">${c.done ? "✓ " : ""}${E_(c.label)}</button>`).join("")}</div></div>` : ""}
      ${help.length || stuck.length ? `<div class="rcard ralert"><h4>${help.length ? `✋ ${help.length} ASKING FOR HELP` : ""}${help.length && stuck.length ? " · " : ""}${stuck.length ? `⚠ ${stuck.length} STUCK` : ""}</h4>${help.map(p => `<div class="rrow help"><span>${E_(p.emoji)} ${E_(p.name)}</span><span class="dim">${E_(p.st)}</span><button class="btn sm teal" data-helped="${E_(p.u)}">Helped</button></div>`).join("")}${stuck.map(p => `<div class="rrow stuck"><span>${E_(p.emoji)} ${E_(p.name)}</span><span class="dim">${E_(p.st)} · no clicks for a while</span></div>`).join("")}</div>` : ""}
      ${D.say.length ? `<div class="rcard"><h4>SAY THIS</h4><ul>${D.say.map(x => `<li>${E_(x)}</li>`).join("")}</ul></div>` : ""}
      ${D.answer ? `<div class="rcard rans"><h4>ANSWER KEY</h4>${E_(D.answer)}</div>` : ""}
      ${D.mod.length ? `<div class="rcard"><h4>${D.phase === "lobby" ? "WARM-UP QUIPS · TAP ✕ TO REMOVE ONE" : "FAKE ANSWERS · STRIKE ANYTHING INAPPROPRIATE"}</h4>${D.mod.map(x => `<div class="rrow ${x.x ? "struck" : ""}"><span>${E_(x.e)}</span><span style="flex:1">${E_(x.t)}</span><button class="btn sm" data-${x.q ? "qstrike" : "strike"}="${E_(x.u)}">${x.q ? "✕" : x.x ? "Undo" : "Strike"}</button></div>`).join("")}</div>` : ""}
      ${D.rejoins.length ? `<div class="rcard ralert"><h4>REJOIN REQUESTS</h4>${D.rejoins.map(r => `<div class="rrow"><span>A new device wants to continue as <b>${E_(r.emoji)} ${E_(r.name)}</b></span><button class="btn sm teal" data-approve="${E_(r.u)}">Approve</button><button class="btn sm" data-decline="${E_(r.u)}">No</button></div>`).join("")}</div>` : ""}
      <div class="rcard"><h4>PLAYERS' SCREENS</h4>${E_(D.see)}</div>
      <div class="rcard"><h4>PLAYERS · ${D.people.filter(p => p.on && !p.away).length} PLAYING${work ? ` · ${doneN} DONE` : ""}</h4>${D.people.map(p => `<div class="rrow ${p.help ? "help" : p.stuck ? "stuck" : ""} ${p.on ? "" : "off"}"><span>${E_(p.emoji)} ${E_(p.name)}${p.bot ? ' <span class="dim">(bot)</span>' : ""}</span><span class="chipx ${p.done ? "ok" : ""}">${!p.on ? "offline" : p.away ? "set aside" : work ? E_(p.st) : "here"}</span><button class="btn sm ghost" data-${p.away ? "here" : "away"}="${E_(p.u)}" title="${p.away ? "Count them again" : "Stop waiting for them; they keep their coins"}">${p.away ? "Bring back" : "Set aside"}</button></div>`).join("") || '<span class="dim">No players yet.</span>'}</div>
      <details class="rcard" ${openJump ? "open" : ""} id="rmore"><summary><b>More controls</b></summary><div class="grid" style="gap:10px;margin-top:10px">
        <label class="dim" style="font-size:13px">Jump to step <select class="sel" id="rjump">${D.steps.map(s => `<option value="${s.i}" ${s.i === D.step ? "selected" : ""}>${s.i + 1}. ${E_(s.l)}</option>`).join("")}</select></label>
        <div class="row"><button class="btn sm" id="rgo">Go</button><button class="btn sm" data-c="skip">Skip this step</button><button class="btn sm" id="rrestart">↻ Restart this step</button></div>
        <label class="dim" style="font-size:13px">Game date <input type="date" class="txt" id="rdate" value="${E_(D.date)}" style="max-width:190px"></label></div></details>
      <div class="rbtns"><button class="btn" data-c="back" ${D.canBack ? "" : "disabled"}>◀</button><button class="btn go ${D.ready ? "ready" : ""}" data-c="next">${E_(D.next)}</button></div>
    </div>`;
    if (html === lastHTML) return; lastHTML = html;
    const y = window.scrollY; app.innerHTML = html; window.scrollTo(0, y);
    const q = (s, f) => app.querySelectorAll(s).forEach(f);
    q("[data-c]", b => b.onclick = () => cmd(b.dataset.c));
    q("[data-spot]", b => b.onclick = () => cmd("spot", b.dataset.spot));
    q("[data-helped]", b => b.onclick = () => cmd("helped", b.dataset.helped));
    q("[data-away]", b => b.onclick = () => cmd("away", b.dataset.away)); q("[data-here]", b => b.onclick = () => cmd("here", b.dataset.here));
    q("[data-approve]", b => b.onclick = () => cmd("approve", b.dataset.approve)); q("[data-decline]", b => b.onclick = () => cmd("decline", b.dataset.decline));
    q("[data-strike]", b => b.onclick = () => cmd("strike", b.dataset.strike)); q("[data-qstrike]", b => b.onclick = () => cmd("qstrike", b.dataset.qstrike));
    const $ = id => document.getElementById(id);
    $("rmore").ontoggle = e => { openJump = e.target.open; };
    $("rgo").onclick = () => cmd("jump", Number($("rjump").value));
    $("rrestart").onclick = () => { if (Date.now() - confirmAt < 4000) { cmd("restart"); confirmAt = 0; } else { confirmAt = Date.now(); G.toast("Tap again to restart this step"); } };
    $("rdate").onchange = e => cmd("date", e.target.value);
  }
};
})();
