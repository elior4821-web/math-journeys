/* ---------- מסלול גיבוי: תיווך מוצפן (MQTT על WebSocket). השרת רואה רק נתונים מוצפנים ---------- */
const RELAYS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://mqtt.eclipseprojects.io:443/mqtt"];
const enc = new TextEncoder(), dec = new TextDecoder();
async function deriveRoom(code) {
  const base = await crypto.subtle.importKey("raw", enc.encode(code), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode("zinuk-v1"), iterations: 150000 }, base, 384));
  return { room: [...bits.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join(""), key: await crypto.subtle.importKey("raw", bits.slice(16), "AES-GCM", false, ["encrypt", "decrypt"]) };
}
class Relay {
  constructor(url, sub, key, onReady, onMsg, onClose) {
    Object.assign(this, { key, onMsg, ready: false, dead: false, buf: new Uint8Array(0), chain: Promise.resolve() });
    const str = (s) => { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; };
    const end = () => { if (this.dead) return; this.dead = true; this.ready = false; clearInterval(this.ping); clearTimeout(this.wait); try { this.ws.close(); } catch {} onClose(); };
    this.end = end; this.str = str;
    try { this.ws = new WebSocket(url, "mqtt"); } catch { setTimeout(end); return; }
    const ws = this.ws; ws.binaryType = "arraybuffer"; this.wait = setTimeout(() => { if (!this.ready) end(); }, 25000);
    ws.onopen = () => this.pkt(0x10, [...str("MQTT"), 4, 2, 0, 40, ...str("ga" + [...crypto.getRandomValues(new Uint8Array(9))].map((b) => b.toString(16)).join(""))]);
    ws.onclose = ws.onerror = end;
    ws.onmessage = (e) => {
      const n = new Uint8Array(e.data), j = new Uint8Array(this.buf.length + n.length); j.set(this.buf); j.set(n, this.buf.length); this.buf = j;
      for (;;) {
        let len = 0, mul = 1, i = 1, b; do { if (i >= this.buf.length) return; b = this.buf[i++]; len += (b & 127) * mul; mul *= 128; } while (b & 128 && i < 5);
        if (this.buf.length < i + len) return;
        const type = this.buf[0] >> 4, q = (this.buf[0] >> 1) & 3, body = this.buf.slice(i, i + len); this.buf = this.buf.slice(i + len);
        if (type === 2) { if (body[1]) return end(); this.pkt(0x82, [0, 1, ...str(sub), 0]); }
        if (type === 9) { if (body[2] & 128) return end(); this.ready = true; this.ping = setInterval(() => this.pkt(0xc0, []), 20000); onReady(); }
        if (type === 3) { const tl = body[0] * 256 + body[1], topic = dec.decode(body.slice(2, 2 + tl)), data = body.slice(2 + tl + (q ? 2 : 0)); this.chain = this.chain.then(() => this.open(topic, data)); }
      }
    };
  }
  async open(topic, d) { try { const p = await crypto.subtle.decrypt({ name: "AES-GCM", iv: d.slice(0, 12), additionalData: enc.encode(topic) }, this.key, d.slice(12)); if (!this.dead) this.onMsg(topic, JSON.parse(dec.decode(p))); } catch {} }
  pkt(head, body) { if (!this.ws || this.ws.readyState !== 1) return; const L = []; let n = body.length; do { let b = n % 128; n = Math.floor(n / 128); L.push(n ? b | 128 : b); } while (n); const o = new Uint8Array(1 + L.length + body.length); o[0] = head; o.set(L, 1); o.set(body, 1 + L.length); this.ws.send(o); }
  send(topic, m) {
    this.out = (this.out || Promise.resolve()).then(async () => {
      const iv = crypto.getRandomValues(new Uint8Array(12)); const c = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: enc.encode(topic) }, this.key, enc.encode(JSON.stringify(m))));
      const t = this.str(topic), b = new Uint8Array(t.length + 12 + c.length); b.set(t); b.set(iv, t.length); b.set(c, t.length + 12); this.pkt(0x30, b);
    }).catch(() => {});
  }
}


/* ---------- חיבור: המחשב של הילד מארח, הפלאפון של המורה מצטרף. קודם ישיר, ואם לא הולך, תיווך מוצפן ---------- */
const PEER_OPTS = { debug: 0 }, ID_PREFIX = "zinuk-elior-v1-";
const net = {
  peer: null, conn: null, relays: [], last: 0, token: null, timer: null, tries: 0, gen: 0,
  send(m) { if (this.conn && this.conn.open) this.conn.send(m); },
  stop() {
    this.gen++; this.ready = false; clearInterval(this.timer); clearTimeout(this.retryT); clearTimeout(this.failT);
    const p = this.peer, r = this.relays; this.peer = this.conn = null; this.relays = []; r.forEach((x) => x.end()); if (p) p.destroy();
  },
  async host() {
    this.stop(); const gen = this.gen, live = () => gen === this.gen; setLink("waiting");
    const { room, key } = await deriveRoom(code); if (!live()) return;
    const ok = () => { if (!live()) return; this.ready = true; clearTimeout(this.failT); if (link === "failed") setLink("waiting"); else render(); };
    this.failT = setTimeout(() => { if (live() && !this.ready) setLink("failed"); }, 14000);
    this.timer = setInterval(() => { if (link === "on" && Date.now() - this.last > 16000) setLink("lost"); }, 2000);
    const direct = () => {
      if (!live()) return; const p = this.peer = new Peer(ID_PREFIX + room, PEER_OPTS), mine = () => live() && this.peer === p;
      p.on("open", ok); p.on("connection", (c) => c.on("data", (m) => mine() && this.heard(c, m)));
      p.on("disconnected", () => setTimeout(() => { if (mine() && !p.destroyed) p.reconnect(); }, 2000));
      p.on("error", (e) => { if (!mine() || ["peer-unavailable", "webrtc"].includes(e.type)) return; this.peer = null; const go = !(this.conn && this.conn.open && this.conn.provider === p); if (go) { p.destroy(); setTimeout(direct, 4000); } else this.peer = p; });
    };
    const relay = (i) => {
      if (!live()) return; const conns = {};
      const r = new Relay(RELAYS[i], `zinuk/${room}/h`, key, ok, (_, w) => {
        if (!live() || !w || !/^[a-z0-9]{6,20}$/.test(w.id)) return;
        const c = conns[w.id] = conns[w.id] || { get open() { return r.ready && !this.off; }, send: (m) => r.send(`zinuk/${room}/${w.id}`, m), close() { this.off = true; } };
        if (!c.off) this.heard(c, w.m);
      }, () => { this.relays = this.relays.filter((x) => x !== r); if (live()) setTimeout(() => relay(i), 5000); });
      this.relays.push(r);
    };
    direct(); RELAYS.forEach((_, i) => relay(i));
  },
  heard(c, m) {
    if (!m || typeof m !== "object") return; if (c === this.conn && wsMsg(m, (x) => c.send(x))) { this.last = Date.now(); return; }
    if (m.t === "hello") {
      const alive = this.conn && this.conn !== c && this.conn.open && Date.now() - this.last < 9000;
      if (alive && this.token !== m.token) { c.send({ t: "busy" }); return; }
      const old = this.conn; this.conn = c; this.token = m.token; this.last = Date.now(); if (old && old !== c) old.close();
      if (S.solo) S.solo = false; link = "on"; commit(); return;
    }
    /* המחשב נטען מחדש ועוד לא מכיר את הפלאפון: מבקשים ממנו להזדהות, ומחזירים לו את הפעולה כדי שלא תלך לאיבוד */
    if (c !== this.conn) { if (!this.conn || !this.conn.open || Date.now() - this.last > 9000) c.send({ t: "who", a: m.t === "act" ? m.a : null }); return; }
    this.last = Date.now(); if (link !== "on") setLink("on");
    if (m.t === "ping") c.send({ t: "pong" });
    if (m.t === "act" && m.a && typeof m.a.type === "string") dispatch("h", m.a);
  },
  /* הפלאפון: מנסה את כל הדרכים במקביל, והראשונה שעונה נשארת */
  async join() {
    this.stop(); const gen = this.gen, live = () => gen === this.gen; let got = false; const t0 = Date.now();
    setLink(S ? "lost" : this.tries >= 2 ? "failed" : "waiting");
    const { room, key } = await deriveRoom(code); if (!live()) return;
    const ready = []; let trial = null, moved = false;
    const again = (ms) => { if (!live() || moved) return; moved = true; this.tries++; if (S) setLink("lost"); this.retryT = setTimeout(() => live() && this.join(), ms); };
    const next = () => { if (!live() || got) return; clearTimeout(trial); const c = ready.shift(); if (!c) { this.conn = null; return; } if (!c.open) return next(); this.conn = c; this.last = Date.now(); this.send({ t: "hello", token: this.token }); trial = setTimeout(() => { ready.push(c); next(); }, 6000); };
    const add = (c) => { if (!live() || got) return; ready.push(c); if (!this.conn) next(); };
    const lost = (c) => { if (!live()) return; if (got) { if (this.conn === c) again(300); } else if (this.conn === c) { this.conn = null; next(); } };
    const onData = (c, m) => {
      if (!live() || !m || c !== this.conn) return; this.last = Date.now(); if (got && wsMsg(m, (x) => this.send(x))) return;
      if (m.t === "who") { keptTo = ""; this.send({ t: "hello", token: this.token }); if (m.a) this.send({ t: "act", a: m.a }); return; }
      if (m.t === "busy") { this.stop(); disk.del("zinuk-remote"); setLink("busy"); return; }
      if (m.t === "rec" && S && S.id === m.id && S.r) { kidLive.at = Date.now(); kidLive.hid = 0; S.r[m.i] = m.r; if (m.r && m.r.best) hiSave(S); if (!wsLive(m.i)) render(); return; } if (m.t === "live") { if (m.hid != null) kidLive.hid = m.hid ? Date.now() : 0; if (m.on) kidLive.at = Date.now(); return; }
      if (m.t === "state") { const first = !got; if (first) { got = true; clearTimeout(trial); this.relays.filter((r) => r !== c.relay).forEach((r) => r.end()); if (!c.direct && this.peer) { const p = this.peer; this.peer = null; p.destroy(); } } this.tries = 0; S = m.s; if (S.screen !== "lobby") { archive(); hiSave(S); if (S.screen === "report" && (first || keptTo !== S.id)) { keptTo = S.id; this.send({ t: "act", a: { type: "kept", id: S.id } }); } } if (link !== "on") setLink("on"); else render(); netFlush(); }
    };
    try {
      const p = this.peer = new Peer(PEER_OPTS);
      const dial = () => { if (!live() || got || this.peer !== p || p.destroyed) return; const c = p.connect(ID_PREFIX + room, { reliable: true }); c.direct = true; c.on("open", () => add(c)); c.on("data", (m) => onData(c, m)); c.on("close", () => lost(c)); };
      p.on("open", dial); p.on("error", (e) => { if (e.type === "peer-unavailable" && live() && !got) setTimeout(dial, 3000); });
    } catch {}
    const relay = (i, n) => {
      if (!live() || got) return; const id = Math.random().toString(36).slice(2, 12).padEnd(8, "x"); let c = null;
      const r = new Relay(RELAYS[i], `zinuk/${room}/${id}`, key, () => { c = { relay: r, get open() { return r.ready; }, send: (m) => r.send(`zinuk/${room}/h`, { id, m }), close() {} }; add(c); }, (_, m) => c && onData(c, m), () => { this.relays = this.relays.filter((x) => x !== r); if (c) lost(c); if (live() && !got) setTimeout(() => relay(i, n + 1), 1500 * (n + 1)); });
      this.relays.push(r);
    };
    RELAYS.forEach((_, i) => relay(i, 0));
    this.timer = setInterval(() => {
      if (got) { this.send({ t: "ping" }); if (Date.now() - this.last > 16000) again(200); }
      else { if (Date.now() - t0 > 14000 && !S && link !== "failed") setLink("failed"); if (Date.now() - t0 > 45000) again(100); }
    }, 2500);
  }
};
function setLink(v) { if (link !== v) { link = v; render(); if (v === "on") wsBack(); } }
const ABC = "23456789ABCDEFGHJKMNPQRSTUVWXYZ", CODE = /^[2-9A-HJKMNP-Z]{8}$/;
const newCode = () => { let s = ""; while (s.length < 8) { const b = crypto.getRandomValues(new Uint8Array(1))[0]; if (b < 248) s += ABC[b % 31]; } return s; };
let hidAt = 0, lock = null;
async function wake() { try { if (mode && navigator.wakeLock && !(lock && !lock.released)) lock = await navigator.wakeLock.request("screen"); } catch {} }
document.addEventListener("visibilitychange", () => {
  if (mode === "desk" && link === "on") net.send({ t: "live", hid: document.visibilityState === "hidden" }); if (document.visibilityState === "hidden") { hidAt = Date.now(); return; } wake(); const ms = hidAt ? Date.now() - hidAt : 0; hidAt = 0;
  if (mode === "desk" && S && S.screen === "run" && ms > 3000) act({ type: "away", ms });
  if (mode === "remote" && S?.screen !== "report" && (link !== "on" || Date.now() - net.last > 5000)) net.join();
});

