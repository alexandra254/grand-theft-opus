// Backend layer. Production: Firebase Realtime Database. "?local": same-browser test mode (no server).
// GTO_BACKEND is this page's own client. GTO_BACKEND.client(name) makes an extra, independent client
// (used for test seats and bot players) with its own anonymous identity on the same database.
window.GTO_BACKEND = (function () {
  // The game server rejects any write that contains an undefined value (it would silently stall the game),
  // so every write drops undefined fields first. The test mode does the same, so tests match the real server.
  const clean = v => v === undefined ? null : JSON.parse(JSON.stringify(v));
  const params = new URLSearchParams(location.search);
  const LOCAL = params.has("local") || !window.GTO_FIREBASE;
  const SEAT = (params.get("seat") || "").replace(/[^0-9a-z]/gi, "").slice(0, 8);

  function getPath(obj, path) { return path.split("/").filter(Boolean).reduce((o, k) => (o == null ? undefined : o[k]), obj); }
  function setPath(obj, path, val) {
    const keys = path.split("/").filter(Boolean); let o = obj;
    keys.slice(0, -1).forEach(k => { if (typeof o[k] !== "object" || o[k] === null) o[k] = {}; o = o[k]; });
    const last = keys[keys.length - 1];
    if (val === null || val === undefined) delete o[last]; else o[last] = JSON.parse(JSON.stringify(val));
  }

  /* ---------- local (single browser) ---------- */
  const KEY = "gto-local-db";
  const ch = "BroadcastChannel" in window ? new BroadcastChannel("gto-local") : null;
  const localSubs = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  function notifyLocal() {
    const db = read();
    localSubs.forEach(s => { const v = getPath(db, s.path); const j = JSON.stringify(v ?? null); if (j !== s.last) { s.last = j; s.cb(v ?? null); } });
  }
  if (ch) ch.onmessage = notifyLocal;
  window.addEventListener("storage", e => { if (e.key === KEY) notifyLocal(); });
  const locked = fn => (navigator.locks ? navigator.locks.request("gto-local-db", fn) : Promise.resolve(fn()));
  const writeLocal = db => { localStorage.setItem(KEY, JSON.stringify(db)); notifyLocal(); if (ch) ch.postMessage(1); };
  function localClient(fixedUid) {
    let uid = fixedUid;
    if (!uid) { const k = "gto-local-uid" + SEAT; uid = sessionStorage.getItem(k); if (!uid) { uid = "u" + Math.random().toString(36).slice(2, 10); sessionStorage.setItem(k, uid); } }
    return {
      local: true, seat: SEAT,
      init: async () => uid, uid: () => uid, now: () => Date.now(),
      onConnected: cb => { cb(true); return () => {}; },
      get: async p => getPath(read(), p) ?? null,
      set: (p, v) => locked(() => { const db = read(); setPath(db, p, clean(v)); writeLocal(db); }),
      update: (p, obj) => locked(() => { const db = read(); Object.entries(obj).forEach(([k, v]) => setPath(db, p + "/" + k, v)); writeLocal(db); }),
      remove: p => locked(() => { const db = read(); setPath(db, p, null); writeLocal(db); }),
      on: (p, cb) => { const s = { path: p, cb, last: undefined }; localSubs.push(s); setTimeout(notifyLocal, 0); return () => { const i = localSubs.indexOf(s); if (i >= 0) localSubs.splice(i, 1); }; },
      claim: (p, me) => locked(() => { const db = read(); const cur = getPath(db, p); if (cur == null || cur === me) { setPath(db, p, me); writeLocal(db); return true; } return false; }),
      presence: () => () => {},
      dispose: () => {}
    };
  }

  /* ---------- Firebase ---------- */
  const V = "10.12.2", base = "https://www.gstatic.com/firebasejs/" + V + "/";
  let sdk = null;
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Couldn't load " + src.split("/").pop() + " (network or blocker)")); document.head.appendChild(s); }); }
  function loadSdk() {
    sdk = sdk || loadScript(base + "firebase-app-compat.js").then(() => Promise.all([loadScript(base + "firebase-auth-compat.js"), loadScript(base + "firebase-database-compat.js")]));
    return sdk;
  }
  function fbClient(name, persistence) {
    let app, db, uid, offset = 0;
    return {
      local: false, seat: SEAT,
      init: async () => {
        await loadSdk();
        app = name ? firebase.initializeApp(window.GTO_FIREBASE, name) : (firebase.apps.find(a => a.name === "[DEFAULT]") || firebase.initializeApp(window.GTO_FIREBASE));
        db = app.database();
        db.ref(".info/serverTimeOffset").on("value", s => { offset = s.val() || 0; });
        const auth = app.auth();
        if (persistence) await auth.setPersistence(firebase.auth.Auth.Persistence[persistence]);
        const cred = await auth.signInAnonymously();
        uid = cred.user.uid; return uid;
      },
      uid: () => uid, now: () => Date.now() + offset,
      onConnected: cb => { const r = db.ref(".info/connected"); const h = s => cb(!!s.val()); r.on("value", h); return () => r.off("value", h); },
      get: async p => (await db.ref(p).get()).val(),
      set: (p, v) => db.ref(p).set(clean(v)), update: (p, obj) => db.ref(p).update(clean(obj)), remove: p => db.ref(p).remove(),
      on: (p, cb) => { const r = db.ref(p); const h = s => cb(s.val()); r.on("value", h); return () => r.off("value", h); },
      claim: async (p, me) => (await db.ref(p).transaction(cur => (cur === null || cur === me ? me : undefined))).committed,
      // Online/offline marker on a player record: on:true while connected; the server flips it to on:false if the tab
      // closes or the connection drops. Re-armed on every reconnect. Returns a stop function (used when a player is removed).
      presence: p => {
        const r = db.ref(p), TS = firebase.database.ServerValue.TIMESTAMP, c = db.ref(".info/connected");
        const h = s => { if (s.val()) r.onDisconnect().update({ on: false, seen: TS }).then(() => r.update({ on: true, seen: TS })).catch(() => {}); };
        c.on("value", h);
        return () => { c.off("value", h); r.onDisconnect().cancel().catch(() => {}); };
      },
      dispose: () => { try { app && name && app.delete(); } catch (e) {} }
    };
  }

  // This page's client. A test seat (?seat=N) gets its own per-tab identity so it never collides with the host tab.
  const me = LOCAL ? localClient() : (SEAT ? fbClient("seat-" + SEAT, "SESSION") : fbClient(null));
  me.client = name => (LOCAL ? localClient("bot-" + name + "-" + Math.random().toString(36).slice(2, 7)) : fbClient("bot-" + name + "-" + Date.now(), "NONE"));
  return me;
})();
