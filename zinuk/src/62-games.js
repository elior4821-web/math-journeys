/* ---------- משחקי הפסקה ---------- */
const BREAK_MS = 120000, WARN_MS = 20000;
const C = { ink: "#12212B", blue: "#0F6FC4", yellow: "#FFC91F", green: "#0B8043", line: "#CBD6DC", white: "#fff", coral: "#E8694F" };
const ICON = {
  drums: '<circle cx="16" cy="24" r="10" fill="#12212B"/><circle cx="36" cy="16" r="8" fill="#0F6FC4"/><circle cx="54" cy="25" r="9" fill="#FFC91F"/>',
  echo: '<circle cx="12" cy="20" r="7" fill="#0F6FC4"/><circle cx="32" cy="20" r="7" fill="#FFC91F"/><circle cx="52" cy="20" r="6" fill="none" stroke="#12212B" stroke-width="2.5" stroke-dasharray="4 3"/>',
  snake: '<path d="M8 28h20V14h20" fill="none" stroke="#0B8043" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="59" cy="29" r="4.5" fill="#E8694F"/>',
  blocks: '<path d="M14 26h12v12H14zM26 26h12v12H26z" fill="#0F6FC4"/><path d="M38 26h12v12H38zM38 14h12v12H38z" fill="#FFC91F"/><path d="M20 2h12v12H20z" fill="#0B8043"/>',
  bricks: '<path d="M6 4h16v7H6zM24 4h16v7H24zM42 4h16v7H42z" fill="#E8694F"/><path d="M15 13h16v7H15zM33 13h16v7H33z" fill="#FFC91F"/><circle cx="34" cy="27" r="3.5" fill="#12212B"/><rect x="22" y="34" width="22" height="4" rx="2" fill="#0F6FC4"/>',
  runner: '<path d="M4 36h56" stroke="#12212B" stroke-width="3"/><rect x="14" y="10" width="13" height="13" rx="3" fill="#0F6FC4"/><path d="M40 35l6-13 6 13z" fill="#E8694F"/>'
};
const rnd = (n) => Math.floor(Math.random() * n);

/* כל משחק: גודל, מצב התחלתי, צעד, ציור, מקש */
const PIECES = [[[0, 0]], [[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 1], [1, 1], [1, 0], [2, 0]]];
const ARC = {
  echo: { t: "חזור על הקצב", d: "מקשיבים לתופים ומנגנים אותו דבר" },
  snake: {
    t: "סנייק", d: "אוכלים וגדלים", w: 360, h: 360, keys: "חצים", pad: ["left", "up", "down", "right"],
    init: () => { const s = { b: [[7, 8], [6, 8], [5, 8]], d: [1, 0], q: [], t: 0, score: 0 }; s.f = [11, 8]; return s; },
    key(s, k) { const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k]; if (!D) return; const l = s.q[s.q.length - 1] || s.d; if (D[0] + l[0] || D[1] + l[1]) { if (s.q.length < 3 && (D[0] !== l[0] || D[1] !== l[1])) s.q.push(D); } },
    step(s, dt) {
      s.t += dt; const gap = Math.max(95, 185 - s.score * 4); if (s.t < gap) return; s.t = 0; if (s.q.length) s.d = s.q.shift();
      const n = [(s.b[0][0] + s.d[0] + 15) % 15, (s.b[0][1] + s.d[1] + 15) % 15], eat = n[0] === s.f[0] && n[1] === s.f[1];
      if (s.b.slice(0, eat ? undefined : -1).some((p) => p[0] === n[0] && p[1] === n[1])) { s.over = true; return; }
      s.b.unshift(n); if (!eat) { s.b.pop(); return; }
      s.score++; do s.f = [rnd(15), rnd(15)]; while (s.b.some((p) => p[0] === s.f[0] && p[1] === s.f[1]));
    },
    draw(c, s) { const u = 24; c.fillStyle = C.coral; c.beginPath(); c.arc(s.f[0] * u + 12, s.f[1] * u + 12, 8, 0, 7); c.fill(); s.b.forEach((p, i) => { c.fillStyle = i ? C.green : C.ink; rr(c, p[0] * u + 1.5, p[1] * u + 1.5, 21, 21, i ? 6 : 9); }); }
  },
  blocks: {
    t: "בלוקים", d: "ממלאים שורה והיא נעלמת", w: 256, h: 416, keys: "חצים, למעלה מסובב, רווח מפיל", pad: ["left", "up", "down", "right"],
    init() { const s = { g: Array.from({ length: 13 }, () => Array(8).fill(0)), t: 0, score: 0, n: rnd(PIECES.length) }; this.spawn(s); return s; },
    spawn(s) { const p = PIECES[s.n]; s.p = p.map((x) => x.slice()); s.c = 1 + (s.n % 4); s.x = 3; s.y = 0; s.n = rnd(PIECES.length); if (!this.ok(s, s.p, s.x, s.y)) s.over = true; },
    ok: (s, p, x, y) => p.every(([a, b]) => x + a >= 0 && x + a < 8 && y + b < 13 && y + b >= 0 && !s.g[y + b][x + a]),
    down(s) { if (this.ok(s, s.p, s.x, s.y + 1)) { s.y++; return true; } s.p.forEach(([a, b]) => (s.g[s.y + b][s.x + a] = s.c)); const left = s.g.filter((r) => r.some((v) => !v)), k = 13 - left.length; s.g = [...Array.from({ length: k }, () => Array(8).fill(0)), ...left]; s.score += [1, 10, 25, 45, 70][k]; this.spawn(s); return false; },
    key(s, k) {
      if (k === "left" && this.ok(s, s.p, s.x - 1, s.y)) s.x--; if (k === "right" && this.ok(s, s.p, s.x + 1, s.y)) s.x++;
      if (k === "down") { this.down(s); s.t = 0; } if (k === "go") { while (this.down(s)); s.t = 0; }
      if (k === "up") { const m = Math.max(...s.p.map((q) => q[1])), r = s.p.map(([a, b]) => [m - b, a]); for (const o of [0, -1, 1, -2]) if (this.ok(s, r, s.x + o, s.y)) { s.p = r; s.x += o; break; } }
    },
    step(s, dt) { s.t += dt; if (s.t > Math.max(260, 720 - s.score * 3)) { s.t = 0; this.down(s); } },
    draw(c, s) { const u = 32, K = ["", C.blue, C.yellow, C.green, C.coral], q = (x, y, v) => { c.fillStyle = K[v]; rr(c, x * u + 1.5, y * u + 1.5, 29, 29, 7); }; c.strokeStyle = "#E4EBEE"; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * u, 0); c.lineTo(i * u, 416); c.stroke(); } s.g.forEach((r, y) => r.forEach((v, x) => v && q(x, y, v))); if (!s.over) s.p.forEach(([a, b]) => q(s.x + a, s.y + b, s.c)); }
  },
  bricks: {
    t: "שובר לבנים", d: "לא נותנים לכדור ליפול", w: 420, h: 340, keys: "עכבר או חצים", pad: ["left", "right"], drag: true,
    wall: () => Array.from({ length: 28 }, (_, i) => ({ x: 8 + (i % 7) * 58, y: 34 + Math.floor(i / 7) * 24, c: Math.floor(i / 7) })),
    init() { return { px: 170, bx: 210, by: 290, vx: 0, vy: 0, wait: 900, l: 3, lvl: 0, score: 0, br: this.wall() }; },
    key(s, k) { if (k === "go") s.wait = Math.min(s.wait, 1); }, point(s, x) { s.px = Math.max(0, Math.min(340, x - 40)); },
    step(s, dt, held) {
      const v = .42 * dt; if (held.left) s.px = Math.max(0, s.px - v); if (held.right) s.px = Math.min(340, s.px + v);
      if (s.wait > 0) { s.wait -= dt; s.bx = s.px + 40; s.by = 304; if (s.wait <= 0) { const sp = .2 + s.lvl * .025; s.vx = (Math.random() < .5 ? -1 : 1) * sp * .55; s.vy = -sp; } return; }
      for (let i = 0; i < 2; i++) {
        s.bx += s.vx * dt / 2; s.by += s.vy * dt / 2;
        if (s.bx < 7) { s.bx = 7; s.vx = Math.abs(s.vx); } if (s.bx > 413) { s.bx = 413; s.vx = -Math.abs(s.vx); } if (s.by < 7) { s.by = 7; s.vy = Math.abs(s.vy); }
        if (s.vy > 0 && s.by > 305 && s.by < 322 && s.bx > s.px - 6 && s.bx < s.px + 86) { const sp = Math.hypot(s.vx, s.vy), a = (s.bx - s.px - 40) / 46 * 1.05; s.vx = sp * Math.sin(a); s.vy = -sp * Math.cos(a); s.by = 305; }
        const k = s.br.findIndex((b) => s.bx > b.x - 6 && s.bx < b.x + 60 && s.by > b.y - 6 && s.by < b.y + 26);
        if (k >= 0) { const b = s.br[k]; if (s.bx > b.x && s.bx < b.x + 54) s.vy = s.by < b.y + 10 ? -Math.abs(s.vy) : Math.abs(s.vy); else s.vx = s.bx < b.x + 27 ? -Math.abs(s.vx) : Math.abs(s.vx); s.br.splice(k, 1); s.score++; if (!s.br.length) { s.lvl++; s.br = this.wall(); s.wait = 900; return; } }
        if (s.by > 350) { s.l--; if (s.l <= 0) s.over = true; else s.wait = 900; return; }
      }
    },
    draw(c, s) { s.br.forEach((b) => { c.fillStyle = [C.coral, C.yellow, C.green, C.blue][b.c]; rr(c, b.x, b.y, 54, 20, 5); }); c.fillStyle = C.blue; rr(c, s.px, 312, 80, 11, 5.5); c.fillStyle = C.ink; c.beginPath(); c.arc(s.bx, s.by, 7, 0, 7); c.fill(); for (let i = 0; i < s.l; i++) { c.beginPath(); c.arc(404 - i * 16, 15, 5, 0, 7); c.fill(); } }
  },
  runner: {
    t: "קפיצה", d: "קופצים מעל המכשולים", w: 480, h: 200, keys: "רווח, חץ למעלה או לחיצה", pad: ["go"], tap: true,
    init: () => ({ y: 0, v: 0, o: [], gap: 900, dist: 0, score: 0, sp: .24 }),
    key(s, k) { if ((k === "go" || k === "up") && s.y < 6) { s.v = .62; s.y = Math.max(s.y, .1); } },
    step(s, dt) {
      s.sp = Math.min(.46, s.sp + dt * .0000032); s.dist += dt * s.sp; s.score = Math.floor(s.dist / 60); if (s.y > 0 || s.v > 0) { s.y += s.v * dt; s.v -= .00185 * dt; if (s.y <= 0) { s.y = 0; s.v = 0; } }
      s.gap -= dt; if (s.gap <= 0) { s.o.push({ x: 500, w: 18 + rnd(3) * 7, h: 22 + rnd(3) * 7 }); s.gap = 1050 + rnd(900); }
      s.o.forEach((o) => (o.x -= dt * s.sp)); s.o = s.o.filter((o) => o.x > -50);
      if (s.o.some((o) => o.x + 5 < 82 && o.x + o.w - 5 > 54 && s.y < o.h - 6)) s.over = true;
    },
    draw(c, s) { c.fillStyle = C.ink; c.fillRect(0, 164, 480, 3); c.fillStyle = C.line; for (let i = 0; i < 9; i++) c.fillRect(((i * 60 - s.dist) % 540 + 540) % 540 - 30, 178, 26, 3); c.fillStyle = C.coral; s.o.forEach((o) => { c.beginPath(); c.moveTo(o.x, 164); c.lineTo(o.x + o.w / 2, 164 - o.h); c.lineTo(o.x + o.w, 164); c.fill(); }); c.fillStyle = C.blue; rr(c, 52, 132 - s.y, 32, 32, 8); c.fillStyle = C.white; c.beginPath(); c.arc(74, 143 - s.y, 4, 0, 7); c.fill(); }
  },
  drums: { t: "תופים חופשי", d: "מתופפים מה שרוצים" }
};
function rr(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }

const arc = { root: null, i: null, src: null, end: 0, game: null, s: null, held: {}, best: {}, sent: 0, last: 0, raf: 0, echo: null, warned: false };
function arcSync(v) {
  if (arc.i !== v.i) { arcStop(); Object.assign(arc, { i: v.i, root: h("section.arcade"), game: null, best: {}, warned: false, done: false, src: null }); }
  if (arc.src !== v) { const was = arc.done; arc.src = v; arc.end = Date.now() + (v.left ?? BREAK_MS); if (was && v.left > 0) { arc.done = false; arcDraw(); } }
  if (!arc.root.childNodes.length) arcDraw();
  if (!arc.tick) arc.tick = setInterval(arcTick, 250);
  return arc.root;
}
function arcStop() { cancelAnimationFrame(arc.raf); clearInterval(arc.tick); arc.tick = 0; arc.raf = 0; if (arc.echo) clearTimeout(arc.echo.tm); arc.echo = null; arc.held = {}; arc.i = null; arc.game = null; arc.s = null; }
function arcTick() {
  if (!arc.root || !arc.root.isConnected) return; const left = arc.end - Date.now(), b = arc.root.querySelector(".tbar i"), w = arc.root.querySelector(".twarn");
  if (b) b.style.width = Math.max(0, Math.min(100, left / BREAK_MS * 100)) + "%";
  if (w) w.textContent = left < WARN_MS && left > 0 ? `עוד ${Math.ceil(left / 1000)} שניות` : "";
  if (left <= 0 && !arc.done) { arc.done = true; arcReport(true); cancelAnimationFrame(arc.raf); if (arc.echo) clearTimeout(arc.echo.tm); arcDraw(); }
}
function arcReport(now) { const v = arc.s ? arc.s.score : arc.echo ? arc.echo.score : 0, g = arc.game; if (!g || g === "drums" || arc.i == null) return; arc.best[g] = Math.max(arc.best[g] || 0, v); if (now || (Date.now() - arc.sent > 700 && v !== arc.lastV)) { arc.sent = Date.now(); arc.lastV = v; act({ type: "score", i: arc.i, game: g, v }); } }
function arcPick(g) { if (arc.s || arc.echo) arcReport(true); cancelAnimationFrame(arc.raf); if (arc.echo) clearTimeout(arc.echo.tm); arc.echo = null; arc.s = null; arc.held = {}; arc.game = g; arc.lastV = null; if (g === "echo") arc.echo = { seq: [rnd(4)], at: 0, score: 0, st: "wait" }; else if (g && ARC[g].init) arc.s = ARC[g].init(); arcDraw(); if (g) arcReport(true); if (g === "echo") echoNext(); else if (arc.s) { arc.last = performance.now(); arc.raf = requestAnimationFrame(arcLoop); } }
function arcLoop(t) {
  const g = ARC[arc.game], s = arc.s; if (!s || arc.done) return; const dt = Math.min(40, t - arc.last); arc.last = t;
  if (arc.root.isConnected && !document.hidden) { g.step(s, dt, arc.held); arcPaint(); arcReport(); }
  if (s.over) { arcReport(true); arcDraw(); return; }
  arc.raf = requestAnimationFrame(arcLoop);
}
function arcPaint() { const cv = arc.root.querySelector("canvas"), g = ARC[arc.game], sc = arc.root.querySelector(".score"); if (!cv) return; const c = cv.getContext("2d"), k = cv.width / g.w; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, g.w, g.h); g.draw(c, arc.s); if (sc) sc.textContent = String(arc.s.score); }
const go = () => btn("ממשיכים", () => send("resume"));
function arcDraw() {
  const g = arc.game, G = g && ARC[g], top = h("div.atop", {}, h("div.tbar", { "aria-hidden": "true" }, h("i")), h("span.twarn", { role: "status" })); let kids;
  if (arc.done) { const e = Object.entries(arc.best).filter(([, v]) => v > 0); kids = [h("h1", {}, "ההפסקה נגמרה"), e.length ? h("p.lead", {}, "השיא שלך: " + e.map(([k, v]) => `${ARC[k].t} ${v}`).join(", ")) : null, go()]; arc.root.replaceChildren(...kids.filter(Boolean)); return; }
  if (!g) kids = [h("h1", {}, "הפסקה! מה משחקים?"), h("div.gpick", {}, Object.entries(ARC).map(([k, a]) => { const ic = h("span.ic", { "aria-hidden": "true" }); ic.innerHTML = `<svg viewBox="0 0 66 42">${ICON[k]}</svg>`; return h("button", { type: "button", onclick: () => arcPick(k) }, ic, h("b", {}, a.t), h("small", {}, a.d)); })), btn("בלי משחק, אפשר להמשיך", () => send("resume"), "link")];
  else {
    const s = arc.s, over = s ? s.over : arc.echo && arc.echo.st === "over", head = h("div.ghead", {}, h("h1", {}, G.t), g !== "drums" && h("span", {}, "ניקוד ", h("b.score", {}, String(s ? s.score : arc.echo.score)))), foot = h("div.gfoot", {}, btn("משחק אחר", () => arcPick(null), "chip"), btn("לסיים את ההפסקה", () => send("resume"), "chip"));
    if (g === "drums" || g === "echo") kids = [head, h("p.lead.emsg", {}, g === "drums" ? "לחיצה, או המקשים 1 עד 4." : echoMsg()), h("div.pads", {}, PADS.map(([n, k], i) => h("button.pad.p" + i, { type: "button", onpointerdown: () => hit(i) }, h("b", {}, n), h("small", {}, k)))), over && btn("עוד סיבוב", () => arcPick(g)), foot];
    else {
      const cv = h("canvas", { "aria-label": G.t, role: "img" }), k = Math.min(3, (devicePixelRatio || 1) * 1.4); cv.width = Math.round(G.w * k); cv.height = Math.round(G.h * k); cv.style.aspectRatio = `${G.w}/${G.h}`; cv.style.maxWidth = `min(100%, calc(56vh * ${(G.w / G.h).toFixed(3)}))`;
      if (G.drag) cv.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); G.point(arc.s, (e.clientX - r.left) / r.width * G.w); });
      if (G.tap) cv.addEventListener("pointerdown", () => arcKey("go", true));
      const L = { left: "שמאלה", right: "ימינה", up: g === "blocks" ? "סיבוב" : "למעלה", down: "למטה", go: "קפיצה" };
      kids = [head, h("div.stage", {}, cv, over && h("div.gover", {}, h("p", {}, `הגעת ל-${s.score}`), btn("עוד סיבוב", () => arcPick(g)))), h("p.note.khint", {}, G.keys), h("div.tpad", { dir: "ltr" }, G.pad.map((p) => h("button.chip", { type: "button", onpointerdown: (e) => { e.preventDefault(); arcKey(p, true); }, onpointerup: () => arcKey(p, false), onpointerleave: () => arcKey(p, false) }, L[p]))), foot];
    }
  }
  arc.root.replaceChildren(top, ...kids.flat().filter(Boolean)); if (arc.s) arcPaint(); arcTick();
}
function arcKey(k, down) { if (!arc.s || arc.done) return; if (!down) { arc.held[k] = false; return; } arc.held[k] = true; if (!arc.s.over) ARC[arc.game].key(arc.s, k); }
const echoMsg = () => ({ wait: "מקשיבים…", play: "עכשיו תורך", over: `הגעת לרצף של ${arc.echo.score}` })[arc.echo.st];
const echoSay = () => { const e = arc.root.querySelector(".emsg"), s = arc.root.querySelector(".score"); if (e) e.textContent = echoMsg(); if (s) s.textContent = String(arc.echo.score); };
function echoNext() {
  const E = arc.echo; E.st = "wait"; E.at = 0; echoSay(); let i = 0; const gap = Math.max(300, 560 - E.seq.length * 22);
  const f = () => { if (arc.echo !== E || arc.done) return; if (i < E.seq.length) { hit(E.seq[i++], true); E.tm = setTimeout(f, gap); } else { E.st = "play"; echoSay(); } }; E.tm = setTimeout(f, 800);
}
function hit(i, auto) {
  const E = arc.echo; if (E && !auto && E.st !== "play") return;
  drum(i); const e = document.querySelectorAll(".pad")[i]; if (e) { e.classList.add("on"); setTimeout(() => e.classList.remove("on"), auto ? 220 : 110); }
  if (!E || auto) return;
  if (E.seq[E.at] !== i) { E.st = "over"; arcReport(true); arcDraw(); return; }
  if (++E.at === E.seq.length) { E.score = E.seq.length; E.st = "wait"; E.seq.push(rnd(4)); echoSay(); arcReport(true); E.tm = setTimeout(() => arc.echo === E && echoNext(), 500); }
}
const KEYS = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down", Space: "go", KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down" };
addEventListener("keydown", (e) => {
  if (!arc.root || !arc.root.isConnected || arc.done || /^(TEXTAREA|INPUT)$/.test(document.activeElement.tagName)) return;
  const d = /^(Digit|Numpad)([1-4])$/.exec(e.code); if (d && $(".pad")) { if (!e.repeat) hit(+d[2] - 1); return; }
  const k = KEYS[e.code]; if (!k || !arc.s) return; if (arc.s.over) { return; }
  e.preventDefault(); if (e.repeat && (k === "go" || (k === "up" && arc.game === "blocks"))) return; arcKey(k, true);
});
addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k && arc.s) { arc.held[k] = false; if (e.code === "Space" && !arc.s.over) e.preventDefault(); } });
addEventListener("blur", () => { arc.held = {}; });


