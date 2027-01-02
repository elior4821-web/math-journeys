/* ---------- משחקי הפסקה ---------- */
const BREAK_MS = 120000, WARN_MS = 20000, BRKS = [[120000, "2 דקות"], [180000, "3 דקות"], [300000, "5 דקות"]];
const C = { ink: "#12212B", blue: "#0F6FC4", yellow: "#FFC91F", green: "#0B8043", line: "#CBD6DC", white: "#fff", coral: "#E8694F", sky: "#E3F0FC", purple: "#7B3FA0" };
const ICON = {
  drums: '<circle cx="16" cy="24" r="10" fill="#12212B"/><circle cx="36" cy="16" r="8" fill="#0F6FC4"/><circle cx="54" cy="25" r="9" fill="#FFC91F"/>',
  echo: '<circle cx="12" cy="20" r="7" fill="#0F6FC4"/><circle cx="32" cy="20" r="7" fill="#FFC91F"/><circle cx="52" cy="20" r="6" fill="none" stroke="#12212B" stroke-width="2.5" stroke-dasharray="4 3"/>',
  snake: '<path d="M8 28h20V14h20" fill="none" stroke="#0B8043" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><circle cx="46" cy="12.500" r="1.800" fill="#fff"/><circle cx="59" cy="29" r="4.500" fill="#E8694F"/>',
  blocks: '<path d="M14 26h12v12H14zM26 26h12v12H26z" fill="#0F6FC4"/><path d="M38 26h12v12H38zM38 14h12v12H38z" fill="#FFC91F"/><path d="M20 2h12v12H20z" fill="#0B8043"/>',
  bricks: '<path d="M6 4h16v7H6zM24 4h16v7H24zM42 4h16v7H42z" fill="#E8694F"/><path d="M15 13h16v7H15zM33 13h16v7H33z" fill="#FFC91F"/><circle cx="34" cy="27" r="3.500" fill="#12212B"/><rect x="22" y="34" width="22" height="4" rx="2" fill="#0F6FC4"/>',
  runner: '<path d="M4 36h56" stroke="#12212B" stroke-width="3"/><rect x="14" y="8" width="13" height="13" rx="3" fill="#0F6FC4"/><path d="M40 35l6-13 6 13z" fill="#E8694F"/><circle cx="34" cy="12" r="3.500" fill="#FFC91F"/>',
  merge: '<rect x="8" y="4" width="16" height="16" rx="4" fill="#BFDDF7"/><rect x="26" y="4" width="16" height="16" rx="4" fill="#0F6FC4"/><rect x="26" y="22" width="16" height="16" rx="4" fill="#FFC91F"/><rect x="44" y="22" width="16" height="16" rx="4" fill="#0B8043"/>',
  plane: '<path d="M10 22l34-13-12 24-7-8z" fill="#fff" stroke="#12212B" stroke-width="2.500" stroke-linejoin="round"/><path d="M52 2h8v12h-8zM52 28h8v12h-8z" fill="#0B8043"/>',
  stars: '<path d="M20 6l4 9 10 1-7 7 2 10-9-5-9 5 2-10-7-7 10-1z" fill="#FFC91F" stroke="#12212B" stroke-width="2" stroke-linejoin="round"/><circle cx="50" cy="14" r="7" fill="#E8694F"/><circle cx="48" cy="31" r="5" fill="none" stroke="#0F6FC4" stroke-width="3"/>',
  tower: '<rect x="18" y="31" width="30" height="8" fill="#0F6FC4"/><rect x="20" y="22" width="26" height="8" fill="#FFC91F"/><rect x="21" y="13" width="22" height="8" fill="#0B8043"/><rect x="32" y="2" width="22" height="8" fill="#E8694F"/>',
  pairs: '<rect x="8" y="5" width="20" height="30" rx="4" fill="#0F6FC4"/><rect x="36" y="5" width="20" height="30" rx="4" fill="#fff" stroke="#12212B" stroke-width="2.500"/><circle cx="46" cy="20" r="6" fill="#FFC91F"/>',
  maze: '<path d="M8 5h48v32H8zM18 5v20M28 14v23M38 5v22M38 27h10M48 14h8" fill="none" stroke="#12212B" stroke-width="3" stroke-linecap="round"/><circle cx="13" cy="10" r="3" fill="#0F6FC4"/><circle cx="51" cy="32" r="3.500" fill="#0B8043"/>',
  c4: '<rect x="8" y="4" width="50" height="34" rx="6" fill="#0F6FC4"/><g fill="#fff"><circle cx="18" cy="13" r="4.500"/><circle cx="33" cy="13" r="4.500"/></g><g fill="#FFC91F"><circle cx="18" cy="28" r="4.500"/><circle cx="48" cy="28" r="4.500"/></g><g fill="#E8694F"><circle cx="33" cy="28" r="4.500"/><circle cx="48" cy="13" r="4.500"/></g>',
  xo: '<path d="M25 4v34M42 4v34M8 15h50M8 27h50" stroke="#12212B" stroke-width="2.500" stroke-linecap="round"/><path d="M12 6l7 6M19 6l-7 6" stroke="#E8694F" stroke-width="3" stroke-linecap="round"/><circle cx="33.500" cy="21" r="4" fill="none" stroke="#0F6FC4" stroke-width="3"/>'
};
const rnd = (n) => Math.floor(Math.random() * n), same = (a, b) => a && b && a[0] === b[0] && a[1] === b[1];
/* צלילים קצרים. אפשר להשתיק, וזה נשמר במכשיר */
let mute = !!disk.get("zinuk-mute");
const SFX = { eat: [[520, 0, .07], [780, .06, .09]], gold: [[660, 0, .07], [880, .07, .07], [1175, .14, .14]], hit: [[330, 0, .05]], row: [[392, 0, .08], [523, .07, .08], [659, .14, .14]], jump: [[300, 0, .05], [450, .04, .07]], bad: [[196, 0, .14], [147, .12, .22]], flip: [[440, 0, .03]], win: [[523, 0, .1], [659, .1, .1], [784, .2, .1], [1047, .3, .26]], tick: [[600, 0, .04]] };
function sfx(k) { if (mute || !SFX[k]) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); const t0 = ac.currentTime; for (const [f, at, d] of SFX[k]) { const o = ac.createOscillator(), g = ac.createGain(); o.type = k === "bad" ? "sawtooth" : "triangle"; o.frequency.value = f; g.gain.setValueAtTime(.0001, t0 + at); g.gain.exponentialRampToValueAtTime(.16, t0 + at + .012); g.gain.exponentialRampToValueAtTime(.0001, t0 + at + d); o.connect(g).connect(ac.destination); o.start(t0 + at); o.stop(t0 + at + d + .03); } } catch {} }
/* רסיסים קטנים כשמצליחים */
const burst = (s, x, y, col, n = 9) => { if (reduced) return; s.fx = s.fx || []; for (let i = 0; i < n; i++) { const a = Math.random() * 7, v = .05 + Math.random() * .16; s.fx.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 420, c: col }); } };
const fxStep = (s, dt) => { if (!s.fx) return; s.fx.forEach((p) => { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += .0004 * dt; p.l -= dt; }); s.fx = s.fx.filter((p) => p.l > 0); };
const fxDraw = (c, s) => (s.fx || []).forEach((p) => { c.globalAlpha = Math.max(0, p.l / 420); c.fillStyle = p.c; c.fillRect(p.x - 2.5, p.y - 2.5, 5, 5); c.globalAlpha = 1; });
function rr(c, x, y, w, hh, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + hh, r); c.arcTo(x + w, y + hh, x, y + hh, r); c.arcTo(x, y + hh, x, y, r); c.arcTo(x, y, x + w, y, r); c.fill(); }
const disc = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const starP = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; c[i ? "lineTo" : "moveTo"](x + q * Math.cos(a), y + q * Math.sin(a)); } c.closePath(); c.fill(); };
const word = (c, t, x, y, s, f = C.ink, al = "center") => { c.fillStyle = f; c.font = `700 ${s}px "Rubik Variable",Rubik,Arial,sans-serif`; c.textAlign = al; c.textBaseline = "middle"; c.fillText(t, x, y); };

const PIECES = [[[0, 0], [1, 0]], [[0, 0], [1, 0], [2, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [2, 0], [0, 1]], [[0, 0], [1, 0], [2, 0], [1, 1]], [[0, 1], [1, 1], [1, 0], [2, 0]], [[0, 0], [1, 0], [1, 1], [2, 1]], [[0, 0]]];
const WALLS = [(x, y) => y < 4, (x, y) => (x + y) % 2 === 0, (x, y) => y >= Math.abs(x - 3) && y < 5, (x, y) => x % 2 === 0, (x, y) => y === 0 || y === 4 || x === 0 || x === 6 || (x === 3 && y === 2)];
const GCAT = { f: "זריזות", b: "מחשבה", k: "חשבון ומילים", m: "מוזיקה", d: "ביחד עם המורה" }, MTILE = { 2: "#E3F0FC", 4: "#BFDDF7", 8: "#8FC3F0", 16: "#4C9ADD", 32: "#0F6FC4", 64: "#FFE08A", 128: "#FFC91F", 256: "#F0A024", 512: "#8CD0A4", 1024: "#0B8043", 2048: "#E8694F", 4096: "#7B3FA0" };
const ARC = {
  snake: {
    t: "סנייק", d: "אוכלים, גדלים, ונזהרים מהאבנים", cat: "f", w: 360, h: 360, keys: "חצים, או החלקה עם האצבע", pad: ["left", "up", "down", "right"], swipe: true,
    init: () => ({ b: [[7, 8], [6, 8], [5, 8]], d: [1, 0], q: [], t: 0, n: 0, score: 0, f: [11, 8], st: [], g: null }),
    spot(s, far) { let p; do p = [rnd(15), rnd(15)]; while (s.b.some((z) => same(z, p)) || s.st.some((z) => same(z, p)) || same(s.f, p) || same(s.g, p) || (far && Math.abs(p[0] - s.b[0][0]) + Math.abs(p[1] - s.b[0][1]) < 5)); return p; },
    key(s, k) { const D = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k]; if (!D) return; const l = s.q[s.q.length - 1] || s.d; if ((D[0] + l[0] || D[1] + l[1]) && s.q.length < 3 && !same(D, l)) s.q.push(D); },
    step(s, dt) {
      fxStep(s, dt); if (s.g && (s.g[2] -= dt) <= 0) s.g = null; s.t += dt; if (s.t < Math.max(88, 180 - s.n * 3)) return; s.t = 0; if (s.q.length) s.d = s.q.shift();
      const n = [(s.b[0][0] + s.d[0] + 15) % 15, (s.b[0][1] + s.d[1] + 15) % 15], eat = same(n, s.f), gold = same(n, s.g);
      if (s.b.slice(0, eat ? undefined : -1).some((p) => same(p, n)) || s.st.some((p) => same(p, n))) { s.over = true; return; }
      s.b.unshift(n); if (!eat) s.b.pop();
      if (eat) { s.score++; s.n++; burst(s, n[0] * 24 + 12, n[1] * 24 + 12, C.coral); sfx("eat"); s.f = this.spot(s); if (s.n % 5 === 0) s.g = [...this.spot(s), 6500]; if (s.n % 8 === 0) s.st.push(this.spot(s, 1), this.spot(s, 1)); }
      if (gold) { s.score += 3; burst(s, n[0] * 24 + 12, n[1] * 24 + 12, C.yellow, 16); sfx("gold"); s.g = null; }
    },
    draw(c, s) {
      const u = 24; for (let y = 0; y < 15; y++) for (let x = 0; x < 15; x++) if ((x + y) % 2) { c.fillStyle = "#F4F8FA"; c.fillRect(x * u, y * u, u, u); }
      s.st.forEach((p) => { c.fillStyle = "#8FA0AA"; rr(c, p[0] * u + 2, p[1] * u + 2, 20, 20, 7); }); disc(c, s.f[0] * u + 12, s.f[1] * u + 13, 8.5, C.coral); c.fillStyle = C.green; c.fillRect(s.f[0] * u + 11, s.f[1] * u + 2, 3, 5);
      if (s.g && (s.g[2] > 1800 || Math.floor(s.g[2] / 180) % 2)) starP(c, s.g[0] * u + 12, s.g[1] * u + 12, 12, C.yellow);
      c.strokeStyle = C.green; c.lineWidth = 19; c.lineCap = c.lineJoin = "round"; c.beginPath(); s.b.forEach((p, i) => { const q = s.b[i - 1], j = !q || Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1; c[j ? "moveTo" : "lineTo"](p[0] * u + 12, p[1] * u + 12); if (j) c.lineTo(p[0] * u + 12.01, p[1] * u + 12); }); c.stroke();
      const [hx, hy] = [s.b[0][0] * u + 12, s.b[0][1] * u + 12]; disc(c, hx, hy, 11, "#086334"); for (const z of [-1, 1]) { const ex = hx + s.d[0] * 4 + (s.d[1] ? z * 4.5 : 0), ey = hy + s.d[1] * 4 + (s.d[0] ? z * 4.5 : 0); disc(c, ex, ey, 3.2, "#fff"); disc(c, ex + s.d[0], ey + s.d[1], 1.6, C.ink); } fxDraw(c, s);
    }
  },
  runner: {
    t: "קפיצה", d: "קופצים, גם פעמיים באוויר, ואוספים מטבעות", cat: "f", w: 480, h: 210, keys: "רווח, חץ למעלה או לחיצה. אפשר לקפוץ שוב באוויר", pad: ["go"], tap: true,
    init: () => ({ y: 0, v: 0, j: 0, o: [], m: [], gap: 900, mg: 1500, dist: 0, c: 0, score: 0, sp: .24 }),
    key(s, k) { if ((k === "go" || k === "up") && s.j < 2) { s.v = s.j ? .5 : .6; s.y = Math.max(s.y, .1); s.j++; sfx("jump"); } },
    step(s, dt) {
      fxStep(s, dt); s.sp = Math.min(.5, s.sp + dt * .0000036); s.dist += dt * s.sp; s.score = Math.floor(s.dist / 60) + s.c * 3; if (s.y > 0 || s.v > 0) { s.y += s.v * dt; s.v -= .00185 * dt; if (s.y <= 0) { s.y = 0; s.v = 0; s.j = 0; } }
      s.gap -= dt; if (s.gap <= 0) { const bird = s.dist > 900 && Math.random() < .3; s.o.push(bird ? { x: 500, w: 30, h: 16, y: 44 + rnd(2) * 34, k: 1 } : { x: 500, w: 18 + rnd(3) * 7, h: 22 + rnd(3) * 9, y: 0 }); s.gap = 1000 + rnd(900); }
      s.mg -= dt; if (s.mg <= 0) { s.m.push({ x: 500, y: 58 + rnd(50) }); s.mg = 1400 + rnd(1500); }
      for (const o of [...s.o, ...s.m]) o.x -= dt * s.sp * (o.k ? 1.18 : 1); s.o = s.o.filter((o) => o.x > -50); s.m = s.m.filter((m) => { if (m.x < 90 && m.x > 46 && Math.abs(m.y - s.y - 16) < 27) { s.c++; burst(s, m.x, 166 - m.y, C.yellow); sfx("eat"); return false; } return m.x > -20; });
      if (s.o.some((o) => o.x + 5 < 82 && o.x + o.w - 5 > 54 && s.y < o.y + o.h - 6 && s.y + 28 > o.y)) s.over = true;
    },
    draw(c, s) { c.fillStyle = "#F4F8FA"; c.fillRect(0, 0, 480, 166); for (let i = 0; i < 4; i++) { const x = ((i * 170 - s.dist * .25) % 680 + 680) % 680 - 100; c.fillStyle = "#DDEAF4"; c.beginPath(); c.moveTo(x, 166); c.lineTo(x + 70, 84 + (i % 2) * 24); c.lineTo(x + 140, 166); c.fill(); } c.fillStyle = C.ink; c.fillRect(0, 166, 480, 3); c.fillStyle = C.line; for (let i = 0; i < 9; i++) c.fillRect(((i * 60 - s.dist) % 540 + 540) % 540 - 30, 182, 26, 3); s.m.forEach((m) => { disc(c, m.x, 166 - m.y, 9, C.yellow); disc(c, m.x, 166 - m.y, 5.5, "#FFE08A"); }); s.o.forEach((o) => { if (o.k) { const f = Math.sin(s.dist / 14) * 7, y = 166 - o.y - 8; c.strokeStyle = C.purple; c.lineWidth = 5; c.lineCap = "round"; c.beginPath(); c.moveTo(o.x, y - f); c.quadraticCurveTo(o.x + 10, y - 4, o.x + 15, y); c.quadraticCurveTo(o.x + 20, y - 4, o.x + 30, y - f); c.stroke(); } else { c.fillStyle = C.coral; c.beginPath(); c.moveTo(o.x, 166); c.lineTo(o.x + o.w / 2, 166 - o.h); c.lineTo(o.x + o.w, 166); c.fill(); } }); c.save(); c.translate(68, 150 - s.y); if (s.y > 0) c.rotate(s.j > 1 ? s.v * 3 : s.v * -.3); c.fillStyle = C.blue; rr(c, -16, -16, 32, 32, 8); disc(c, 6, -5, 4, "#fff"); disc(c, 7, -5, 2, C.ink); c.restore(); fxDraw(c, s); }
  },
  plane: {
    t: "מטוס נייר", d: "לוחצים כדי לעלות ועוברים בשערים", cat: "f", w: 360, h: 400, keys: "רווח, חץ למעלה או לחיצה", pad: ["go"], tap: true,
    init: () => ({ y: 180, v: 0, g: [], x: 0, n: 260, score: 0, idle: 1 }),
    key(s, k) { if (k === "go" || k === "up") { s.idle = 0; s.v = -.33; sfx("flip"); } },
    step(s, dt) { fxStep(s, dt); if (s.idle) { s.x += dt * .1; s.y = 180 + Math.sin(s.x / 24) * 8; return; } const sp = Math.min(.2, .125 + s.score * .0022); s.x += dt * sp; s.v = Math.min(.5, s.v + .00098 * dt); s.y += s.v * dt; s.n -= dt * sp; if (s.n <= 0) { s.g.push({ x: 380, y: 70 + rnd(180), h: Math.max(104, 146 - s.score * 1.4) }); s.n = 190; } for (const g of s.g) { g.x -= dt * sp; if (!g.p && g.x + 44 < 84) { g.p = 1; s.score++; sfx("eat"); burst(s, 100, s.y, C.yellow); } if (g.x < 110 && g.x + 44 > 78 && (s.y - 9 < g.y || s.y + 9 > g.y + g.h)) s.over = true; } s.g = s.g.filter((g) => g.x > -60); if (s.y > 392 || s.y < -20) s.over = true; },
    draw(c, s) { c.fillStyle = C.sky; c.fillRect(0, 0, 360, 400); for (let i = 0; i < 4; i++) { const x = ((i * 130 - s.x * .4) % 520 + 520) % 520 - 80, y = 50 + i * 84 % 250; disc(c, x, y, 17, "#fff"); disc(c, x + 20, y + 4, 13, "#fff"); disc(c, x - 18, y + 5, 11, "#fff"); } s.g.forEach((g) => { c.fillStyle = C.green; rr(c, g.x, -12, 44, g.y + 12, 8); rr(c, g.x, g.y + g.h, 44, 420 - g.y - g.h, 8); c.fillStyle = "#086334"; rr(c, g.x - 5, g.y - 16, 54, 16, 5); rr(c, g.x - 5, g.y + g.h, 54, 16, 5); }); c.save(); c.translate(94, s.y); c.rotate(Math.max(-.5, Math.min(.8, s.v * 1.7))); c.lineJoin = "round"; c.lineWidth = 2.5; c.strokeStyle = C.ink; c.fillStyle = "#fff"; c.beginPath(); c.moveTo(19, 0); c.lineTo(-16, -12); c.lineTo(-8, 1); c.lineTo(-13, 12); c.closePath(); c.fill(); c.stroke(); c.beginPath(); c.moveTo(19, 0); c.lineTo(-8, 1); c.stroke(); c.restore(); if (s.idle) word(c, "לוחצים כדי לעוף", 180, 290, 22); fxDraw(c, s); }
  },
  stars: {
    t: "תופסים כוכבים", d: "נוגעים בכוכב לפני שהוא נעלם, ולא בפצצה", cat: "f", w: 360, h: 360, keys: "עכבר או אצבע", pad: [],
    init: () => ({ L: [], n: 500, l: 3, score: 0, k: 0 }),
    down(s, x, y) { const i = s.L.findIndex((o) => Math.hypot(o.x - x, o.y - y) < o.r + 12); if (i < 0) return; const o = s.L[i]; s.L.splice(i, 1); if (o.b) { s.l--; sfx("bad"); burst(s, o.x, o.y, C.ink, 14); if (s.l <= 0) s.over = true; return; } s.score += o.r < 18 ? 2 : 1; s.k++; sfx(o.r < 18 ? "gold" : "eat"); burst(s, o.x, o.y, C.yellow, 12); },
    step(s, dt) { fxStep(s, dt); s.n -= dt; if (s.n <= 0) { const b = s.k > 4 && Math.random() < .22, r = b ? 20 : Math.random() < .3 ? 14 : 22; let x, y, t = 0; do { x = 34 + rnd(292); y = 50 + rnd(276); } while (t++ < 20 && s.L.some((o) => Math.hypot(o.x - x, o.y - y) < 60)); s.L.push({ x, y, r, b, t: 0, m: Math.max(950, 2000 - s.k * 20) }); s.n = Math.max(360, 820 - s.k * 9); } s.L.forEach((o) => (o.t += dt)); const g = s.L.filter((o) => o.t >= o.m); if (g.length) { s.L = s.L.filter((o) => o.t < o.m); const m = g.filter((o) => !o.b).length; if (m) { s.l -= m; sfx("hit"); if (s.l <= 0) s.over = true; } } },
    draw(c, s) { c.fillStyle = C.ink; c.fillRect(0, 0, 360, 360); c.fillStyle = "#31434F"; for (let i = 0; i < 26; i++) c.fillRect((i * 97) % 360, (i * 61) % 360, 2, 2); s.L.forEach((o) => { const p = o.t / o.m, r = o.r * Math.min(1, o.t / 110); if (o.b) { disc(c, o.x, o.y, r, C.coral); c.strokeStyle = C.yellow; c.lineWidth = 3; c.beginPath(); c.moveTo(o.x + r * .6, o.y - r * .7); c.lineTo(o.x + r, o.y - r * 1.25); c.stroke(); disc(c, o.x - r * .3, o.y - r * .1, 2.6, C.ink); disc(c, o.x + r * .3, o.y - r * .1, 2.6, C.ink); } else { c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 3; c.beginPath(); c.arc(o.x, o.y, o.r + 8, -Math.PI / 2, -Math.PI / 2 + (1 - p) * 6.283); c.stroke(); starP(c, o.x, o.y, r, C.yellow); } }); for (let i = 0; i < s.l; i++) starP(c, 336 - i * 24, 20, 9, "#fff"); fxDraw(c, s); }
  },
  bricks: {
    t: "שובר לבנים", d: "שומרים על הכדור ותופסים הפתעות", cat: "f", w: 420, h: 360, keys: "עכבר, אצבע או חצים", pad: ["left", "right"], drag: true,
    wall: (l) => { const L = []; for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) if (WALLS[l % WALLS.length](x, y)) L.push({ x: 8 + x * 58, y: 34 + y * 23, c: y }); return L; },
    init() { return { px: 170, pw: 80, wd: 0, B: [], cp: [], wait: 900, l: 3, lvl: 0, score: 0, br: this.wall(0) }; },
    key(s, k) { if (k === "go") s.wait = Math.min(s.wait, 1); }, point(s, x) { s.px = Math.max(0, Math.min(420 - s.pw, x - s.pw / 2)); },
    step(s, dt, held) {
      fxStep(s, dt); const v = .42 * dt; if (held.left) s.px = Math.max(0, s.px - v); if (held.right) s.px = Math.min(420 - s.pw, s.px + v); if (s.wd > 0 && (s.wd -= dt) <= 0) s.pw = 80; s.pw = s.wd > 0 ? 124 : 80; s.px = Math.min(420 - s.pw, s.px);
      const sp = .2 + Math.min(.13, s.lvl * .022);
      if (s.wait > 0) { s.wait -= dt; if (s.wait <= 0) s.B = [{ x: s.px + s.pw / 2, y: 322, vx: (Math.random() < .5 ? -1 : 1) * sp * .55, vy: -sp }]; return; }
      s.cp.forEach((q) => (q.y += dt * .11)); s.cp = s.cp.filter((q) => { if (q.y > 326 && q.y < 348 && q.x > s.px - 10 && q.x < s.px + s.pw + 10) { sfx("gold"); s.score += 2; if (q.k === 0) s.wd = 12000; else if (q.k === 1) s.B.push(...s.B.slice(0, 2).flatMap((b) => [{ ...b, vx: b.vx * .6 + .08 }, { ...b, vx: b.vx * .6 - .08 }])); else s.l = Math.min(5, s.l + 1); return false; } return q.y < 372; });
      for (const b of s.B) for (let i = 0; i < 2; i++) {
        b.x += b.vx * dt / 2; b.y += b.vy * dt / 2; if (b.x < 7) { b.x = 7; b.vx = Math.abs(b.vx); } if (b.x > 413) { b.x = 413; b.vx = -Math.abs(b.vx); } if (b.y < 7) { b.y = 7; b.vy = Math.abs(b.vy); }
        if (b.vy > 0 && b.y > 323 && b.y < 342 && b.x > s.px - 6 && b.x < s.px + s.pw + 6) { const a = (b.x - s.px - s.pw / 2) / (s.pw / 2 + 6) * 1.05; b.vx = sp * Math.sin(a); b.vy = -sp * Math.cos(a); b.y = 323; sfx("hit"); }
        const k = s.br.findIndex((z) => b.x > z.x - 6 && b.x < z.x + 60 && b.y > z.y - 6 && b.y < z.y + 26); if (k >= 0) { const z = s.br[k]; if (b.x > z.x && b.x < z.x + 54) b.vy = b.y < z.y + 10 ? -Math.abs(b.vy) : Math.abs(b.vy); else b.vx = b.x < z.x + 27 ? -Math.abs(b.vx) : Math.abs(b.vx); s.br.splice(k, 1); s.score++; sfx("flip"); burst(s, z.x + 27, z.y + 10, [C.coral, C.yellow, C.green, C.blue, C.purple][z.c], 7); if (Math.random() < .16) s.cp.push({ x: z.x + 27, y: z.y + 10, k: rnd(3) }); }
      }
      if (!s.br.length) { s.lvl++; s.br = this.wall(s.lvl); s.cp = []; s.wait = 900; s.B = []; sfx("row"); return; }
      s.B = s.B.filter((b) => b.y < 372); if (!s.B.length) { s.l--; sfx("bad"); if (s.l <= 0) s.over = true; else s.wait = 900; }
    },
    draw(c, s) { s.br.forEach((b) => { c.fillStyle = [C.coral, C.yellow, C.green, C.blue, C.purple][b.c]; rr(c, b.x, b.y, 54, 19, 5); }); s.cp.forEach((q) => { c.fillStyle = [C.blue, C.coral, C.green][q.k]; rr(c, q.x - 17, q.y - 9, 34, 18, 9); word(c, ["↔", "3", "♥"][q.k], q.x, q.y + 1, 14, "#fff"); }); c.fillStyle = s.wd > 0 && s.wd < 2500 && Math.floor(s.wd / 200) % 2 ? "#8FC3F0" : C.blue; rr(c, s.px, 330, s.pw, 12, 6); (s.wait > 0 ? [{ x: s.px + s.pw / 2, y: 322 }] : s.B).forEach((b) => disc(c, b.x, b.y, 7, C.ink)); for (let i = 0; i < s.l; i++) disc(c, 404 - i * 16, 15, 5, C.ink); word(c, `שלב ${s.lvl + 1}`, 14, 16, 14, "#4C5F6A", "left"); fxDraw(c, s); }
  },
  tower: {
    t: "מגדל", d: "עוצרים כל קומה בדיוק מעל הקודמת", cat: "f", w: 320, h: 400, keys: "רווח או לחיצה", pad: ["go"], tap: true,
    init: () => ({ L: [{ x: 80, w: 160 }], x: 0, d: 1, score: 0, cam: 0, cut: [], ok: 0 }),
    key(s, k) { if (k !== "go" && k !== "down") return; const t = s.L[s.L.length - 1], off = s.x - t.x; if (Math.abs(off) >= t.w) { s.over = true; return; } if (Math.abs(off) < 6) { s.L.push({ x: t.x, w: Math.min(160, t.w + (++s.ok > 2 ? 8 : 0)) }); s.score += 2; sfx("gold"); burst(s, t.x + t.w / 2, 300, C.yellow, 14); } else { const w = t.w - Math.abs(off), x = Math.max(s.x, t.x); s.cut.push({ x: off > 0 ? t.x + t.w : s.x, w: Math.abs(off), y: 0, c: s.L.length }); s.L.push({ x, w }); s.ok = 0; s.score++; sfx("hit"); } s.d = s.L.length % 2 ? 1 : -1; s.x = s.d > 0 ? -s.L[s.L.length - 1].w * .9 : 320; },
    step(s, dt) { fxStep(s, dt); const w = s.L[s.L.length - 1].w; s.x += s.d * dt * Math.min(.34, .15 + s.L.length * .0065); if (s.x > 320 - w * .2) s.d = -1; if (s.x < -w * .8) s.d = 1; s.cam += (Math.max(0, s.L.length - 8) * 26 - s.cam) * Math.min(1, dt * .008); s.cut.forEach((q) => (q.y += dt * .4)); s.cut = s.cut.filter((q) => q.y < 420); },
    draw(c, s) { const K = [C.blue, C.yellow, C.green, C.coral, C.purple, "#4C9ADD"], Y = (i) => 364 - i * 26 + s.cam; c.fillStyle = "#F4F8FA"; c.fillRect(0, 0, 320, 400); c.fillStyle = C.ink; c.fillRect(0, 390 + s.cam, 320, 20); s.L.forEach((b, i) => { c.fillStyle = K[i % 6]; c.fillRect(b.x, Y(i), b.w, 24); c.fillStyle = "rgba(255,255,255,.28)"; c.fillRect(b.x, Y(i), b.w, 5); }); s.cut.forEach((q) => { c.fillStyle = K[q.c % 6]; c.fillRect(q.x, Y(q.c) + q.y, q.w, 24); }); if (!s.over) { c.fillStyle = K[s.L.length % 6]; c.fillRect(s.x, Y(s.L.length), s.L[s.L.length - 1].w, 24); } fxDraw(c, s); }
  },
  blocks: {
    t: "בלוקים", d: "ממלאים שורה והיא נעלמת", cat: "b", w: 332, h: 416, keys: "חצים, למעלה מסובב, רווח מפיל", pad: ["left", "up", "down", "right", "go"], swipe: true, turn: true,
    init() { const s = { g: Array.from({ length: 13 }, () => Array(8).fill(0)), t: 0, score: 0, n: rnd(PIECES.length), rw: 0 }; this.spawn(s); return s; },
    spawn(s) { s.p = PIECES[s.n].map((x) => x.slice()); s.c = 1 + (s.n % 5); s.x = 3; s.y = 0; s.n = rnd(PIECES.length); if (!this.ok(s, s.p, s.x, s.y)) s.over = true; },
    ok: (s, p, x, y) => p.every(([a, b]) => x + a >= 0 && x + a < 8 && y + b < 13 && y + b >= 0 && !s.g[y + b][x + a]),
    fall(s) { if (this.ok(s, s.p, s.x, s.y + 1)) { s.y++; return true; } s.p.forEach(([a, b]) => (s.g[s.y + b][s.x + a] = s.c)); s.g.forEach((r, y) => r.every(Boolean) && r.forEach((v, x) => x % 2 && burst(s, x * 32 + 16, y * 32 + 16, [C.blue, C.yellow, C.green, C.coral, C.purple][v - 1], 4))); const left = s.g.filter((r) => r.some((v) => !v)), k = 13 - left.length; s.g = [...Array.from({ length: k }, () => Array(8).fill(0)), ...left]; s.score += [1, 10, 25, 45, 70][k]; s.rw += k; if (k) sfx(k > 1 ? "gold" : "row"); this.spawn(s); return false; },
    key(s, k) {
      if (k === "left" && this.ok(s, s.p, s.x - 1, s.y)) s.x--; if (k === "right" && this.ok(s, s.p, s.x + 1, s.y)) s.x++;
      if (k === "down") { this.fall(s); s.t = 0; } if (k === "go") { while (this.fall(s)); s.t = 0; sfx("hit"); }
      if (k === "up") { const m = Math.max(...s.p.map((q) => q[1])), r = s.p.map(([a, b]) => [m - b, a]); for (const o of [0, -1, 1, -2]) if (this.ok(s, r, s.x + o, s.y)) { s.p = r; s.x += o; sfx("flip"); break; } }
    },
    step(s, dt) { fxStep(s, dt); s.t += dt; if (s.t > Math.max(220, 720 - s.rw * 24)) { s.t = 0; this.fall(s); } },
    draw(c, s) { const u = 32, K = ["", C.blue, C.yellow, C.green, C.coral, C.purple], q = (x, y, v, k = 1) => { c.fillStyle = K[v]; rr(c, x * u + 1.5, y * u + 1.5, 29 * k, 29 * k, 7 * k); c.fillStyle = "rgba(255,255,255,.25)"; c.fillRect(x * u + 6 * k, y * u + 5 * k, 20 * k, 4 * k); }; c.fillStyle = "#F4F8FA"; c.fillRect(0, 0, 256, 416); c.strokeStyle = "#E4EBEE"; c.lineWidth = 1; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(i * u, 0); c.lineTo(i * u, 416); c.stroke(); } s.g.forEach((r, y) => r.forEach((v, x) => v && q(x, y, v))); if (!s.over) { let y = s.y; while (this.ok(s, s.p, s.x, y + 1)) y++; c.strokeStyle = "#9FAEB7"; c.lineWidth = 2; s.p.forEach(([a, b]) => c.strokeRect((s.x + a) * u + 4, (y + b) * u + 4, 24, 24)); s.p.forEach(([a, b]) => q(s.x + a, s.y + b, s.c)); } c.fillStyle = C.line; c.fillRect(256, 0, 2, 416); word(c, "הבא", 295, 20, 15, "#4C5F6A"); PIECES[s.n].forEach(([a, b]) => { c.fillStyle = K[1 + (s.n % 5)]; rr(c, 268 + a * 18, 40 + b * 18, 16, 16, 4); }); word(c, "שורות", 295, 130, 15, "#4C5F6A"); word(c, String(s.rw), 295, 156, 24); fxDraw(c, s); }
  },
  merge: {
    t: "מכפילים", d: "מחברים שני מספרים שווים, והם מוכפלים", cat: "b", w: 340, h: 340, keys: "חצים, או החלקה עם האצבע", pad: ["left", "up", "down", "right"], swipe: true,
    init() { const s = { g: Array(16).fill(0), a: {}, t: 0, score: 0 }; this.add(s); this.add(s); return s; },
    add(s) { const E = s.g.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0); if (!E.length) return; const i = E[rnd(E.length)]; s.g[i] = Math.random() < .88 ? 2 : 4; s.a[i] = [s.t, 0]; },
    lines: (k) => Array.from({ length: 4 }, (_, r) => Array.from({ length: 4 }, (_, q) => (k === "left" ? r * 4 + q : k === "right" ? r * 4 + 3 - q : k === "up" ? q * 4 + r : (3 - q) * 4 + r))),
    move(g, k) { const o = g.slice(), M = []; let p = 0; for (const L of this.lines(k)) { const v = L.map((i) => g[i]).filter(Boolean), z = []; for (let i = 0; i < v.length; i++) { if (v[i] === v[i + 1]) { z.push(v[i] * 2); p += v[i] * 2; M.push(L[z.length - 1]); i++; } else z.push(v[i]); } L.forEach((i, j) => (o[i] = z[j] || 0)); } return { o, p, M, ch: o.some((v, i) => v !== g[i]) }; },
    key(s, k) { if (!["left", "right", "up", "down"].includes(k)) return; const m = this.move(s.g, k); if (!m.ch) return; s.g = m.o; s.score += m.p; s.a = {}; m.M.forEach((i) => { s.a[i] = [s.t, 1]; burst(s, 48 + (i % 4) * 82, 48 + Math.floor(i / 4) * 82, MTILE[s.g[i]] || C.purple, 6); }); this.add(s); sfx(m.M.length ? "eat" : "flip"); if (!["left", "right", "up", "down"].some((q) => this.move(s.g, q).ch)) s.over = true; },
    step(s, dt) { s.t += dt; fxStep(s, dt); },
    draw(c, s) { c.fillStyle = "#DCE4E8"; c.fillRect(0, 0, 340, 340); for (let i = 0; i < 16; i++) { const x = 8 + (i % 4) * 82, y = 8 + Math.floor(i / 4) * 82, v = s.g[i], a = s.a[i], p = a ? Math.min(1, (s.t - a[0]) / 130) : 1, k = !a || reduced ? 1 : a[1] ? 1 + .14 * Math.sin(p * Math.PI) : .5 + .5 * p; c.fillStyle = "#F2F5F6"; rr(c, x, y, 78, 78, 10); if (v) { c.save(); c.translate(x + 39, y + 39); c.scale(k, k); c.fillStyle = MTILE[v] || C.ink; rr(c, -39, -39, 78, 78, 10); word(c, String(v), 0, 2, v > 999 ? 25 : v > 99 ? 30 : 36, [16, 32, 1024, 2048, 4096].includes(v) || v > 4096 ? "#fff" : C.ink); c.restore(); } } fxDraw(c, s); }
  },
  pairs: {
    t: "זוגות", d: "הופכים קלפים ומוצאים שניים זהים", cat: "b", w: 360, h: 380, keys: "עכבר או אצבע", pad: [],
    SET: ["⚽", "🐶", "🚀", "🍕", "🎸", "🌵", "🐙", "🍉", "🚲", "⭐", "🦁", "🎧", "🍦", "🐢", "🏀", "🌈", "🦊", "🎈"],
    deal(s) { const n = Math.min(10, 6 + s.lv * 2), L = shuffle(this.SET).slice(0, n); s.K = shuffle([...L, ...L]).map((e) => ({ e, o: 0, d: 0 })); s.cl = n === 6 ? 3 : 4; s.up = []; s.w = 0; },
    init() { const s = { lv: 0, score: 0, t: 0, miss: 0 }; this.deal(s); return s; },
    geo: (s) => { const r = s.K.length / s.cl, w = Math.min(88, 344 / s.cl - 8), h0 = Math.min(88, 364 / r - 8); return { r, w, h: h0, x: (360 - s.cl * (w + 8) + 8) / 2, y: (380 - r * (h0 + 8) + 8) / 2 }; },
    down(s, x, y) { if (s.w > 0) return; const g = this.geo(s), i = Math.floor((x - g.x) / (g.w + 8)), j = Math.floor((y - g.y) / (g.h + 8)), k = j * s.cl + i; if (i < 0 || i >= s.cl || j < 0 || j >= g.r || !s.K[k] || s.K[k].d || s.up.includes(k)) return; s.up.push(k); sfx("flip"); if (s.up.length < 2) return; const [a, b] = s.up; if (s.K[a].e === s.K[b].e) { s.K[a].d = s.K[b].d = 1; s.up = []; s.score++; sfx("eat"); burst(s, x, y, C.yellow, 12); if (s.K.every((q) => q.d)) { s.nx = 700; sfx("win"); } } else { s.w = 800; s.miss++; } },
    step(s, dt) { s.t += dt; fxStep(s, dt); if (s.w > 0 && (s.w -= dt) <= 0) s.up = []; if (s.nx > 0 && (s.nx -= dt) <= 0) { s.lv++; this.deal(s); } s.K.forEach((q, i) => { const on = q.d || s.up.includes(i); q.o += (on ? 1 : -1) * dt / 130; q.o = Math.max(0, Math.min(1, q.o)); }); },
    draw(c, s) { const g = this.geo(s); s.K.forEach((q, i) => { const x = g.x + (i % s.cl) * (g.w + 8), y = g.y + Math.floor(i / s.cl) * (g.h + 8), k = Math.abs(q.o * 2 - 1), w = Math.max(3, g.w * k); c.globalAlpha = q.d ? .45 : 1; c.fillStyle = q.o > .5 ? "#FFF0C2" : C.blue; rr(c, x + (g.w - w) / 2, y, w, g.h, Math.min(12, w / 2)); if (q.o > .5) { c.save(); c.translate(x + g.w / 2, y + g.h / 2 + 3); c.scale(k, 1); word(c, q.e, 0, 0, 40); c.restore(); } else if (k > .6) word(c, "?", x + g.w / 2, y + g.h / 2 + 2, 28, "#8FC3F0"); c.globalAlpha = 1; }); fxDraw(c, s); }
  },
  maze: {
    t: "מבוך", d: "מגיעים לדגל, והמבוך הבא גדול יותר", cat: "b", w: 360, h: 360, keys: "חצים, או החלקה עם האצבע", pad: ["left", "up", "down", "right"], swipe: true,
    build(s) { const n = s.n = Math.min(15, 6 + s.score), W = Array.from({ length: n * n }, () => [1, 1, 1, 1]), V = new Set([0]), St = [0], D = [[1, 0, 0, 1], [-1, 0, 1, 0], [0, 1, 2, 3], [0, -1, 3, 2]]; while (St.length) { const k = St[St.length - 1], x = k % n, y = Math.floor(k / n), O = D.filter(([a, b]) => x + a >= 0 && x + a < n && y + b >= 0 && y + b < n && !V.has((y + b) * n + x + a)); if (!O.length) { St.pop(); continue; } const [a, b, i, j] = O[rnd(O.length)], m = (y + b) * n + x + a; W[k][i] = 0; W[m][j] = 0; V.add(m); St.push(m); } s.W = W; s.p = [0, 0]; s.q = [0, 0]; s.tr = [[0, 0]]; s.go = null; s.t = 0; },
    init() { const s = { score: 0, rt: 0 }; this.build(s); return s; },
    can: (s, k) => { const i = { right: 0, left: 1, down: 2, up: 3 }[k]; return i != null && !s.W[s.p[1] * s.n + s.p[0]][i]; },
    mv(s, k) { if (!this.can(s, k)) return false; const D = { right: [1, 0], left: [-1, 0], down: [0, 1], up: [0, -1] }[k]; s.p = [s.p[0] + D[0], s.p[1] + D[1]]; s.tr.push(s.p); if (s.tr.length > 400) s.tr.shift(); if (s.p[0] === s.n - 1 && s.p[1] === s.n - 1) { s.score++; sfx("win"); this.build(s); } return true; },
    key(s, k, sw) { if (!["left", "right", "up", "down"].includes(k)) return; if (this.mv(s, k)) { s.rt = 190; if (sw) s.go = k; } },
    step(s, dt, held) { s.t += dt; s.rt -= dt; if (s.rt <= 0) { const k = ["left", "right", "up", "down"].find((q) => held[q]); if (k) { this.mv(s, k); s.rt = 85; } else if (s.go) { const n0 = s.score, o = s.W[s.p[1] * s.n + s.p[0]].filter((w) => !w).length; if (o > 2 || !this.mv(s, s.go) || s.score !== n0) s.go = null; s.rt = 55; } } const f = Math.min(1, dt / 55); s.q = [s.q[0] + (s.p[0] - s.q[0]) * f, s.q[1] + (s.p[1] - s.q[1]) * f]; },
    draw(c, s) { const u = 344 / s.n, o = 8; c.strokeStyle = "#BFDDF7"; c.lineWidth = u * .28; c.lineCap = c.lineJoin = "round"; c.beginPath(); s.tr.forEach((p, i) => c[i ? "lineTo" : "moveTo"](o + (p[0] + .5) * u, o + (p[1] + .5) * u)); c.stroke(); c.strokeStyle = C.ink; c.lineWidth = Math.max(2.5, u * .1); c.beginPath(); s.W.forEach((w, k) => { const x = o + (k % s.n) * u, y = o + Math.floor(k / s.n) * u; if (w[0]) { c.moveTo(x + u, y); c.lineTo(x + u, y + u); } if (w[2]) { c.moveTo(x, y + u); c.lineTo(x + u, y + u); } if (w[1] && k % s.n === 0) { c.moveTo(x, y); c.lineTo(x, y + u); } if (w[3] && k < s.n) { c.moveTo(x, y); c.lineTo(x + u, y); } }); c.stroke(); const gx = o + (s.n - .5) * u, gy = o + (s.n - .5) * u; c.strokeStyle = C.ink; c.lineWidth = 2.5; c.beginPath(); c.moveTo(gx - u * .16, gy + u * .3); c.lineTo(gx - u * .16, gy - u * .3); c.stroke(); c.fillStyle = C.green; c.beginPath(); c.moveTo(gx - u * .16, gy - u * .3); c.lineTo(gx + u * .28, gy - u * .12); c.lineTo(gx - u * .16, gy + u * .05); c.fill(); disc(c, o + (s.q[0] + .5) * u, o + (s.q[1] + .5) * u, u * .29, C.blue); }
  },
  echo: { t: "חזור על הקצב", d: "מקשיבים לתופים ומנגנים אותו דבר", cat: "m" },
  drums: { t: "תופים חופשי", d: "מתופפים מה שרוצים", cat: "m", free: 1 },
  c4: { t: "ארבע בשורה", d: "מי מסדר קודם ארבעה ברצף", cat: "d", duo: 1, free: 1 },
  xo: { t: "איקס עיגול", d: "שלושה ברצף, סיבוב קצר", cat: "d", duo: 1, free: 1 }
};

/* ---------- שיאים: לכל ילד ולכל משחק. נשמרים במכשיר של המורה ועוברים לשיעור הבא ---------- */
const hiAll = () => disk.get("zinuk-hi") || {}, hiFor = (name) => hiAll()[name] || {};
const hi0 = (s, g) => ((s.hi || {})[g] || [0])[0], todayBest = (s, g) => Math.max(0, ...Object.values(s.r || {}).map((r) => ((r || {}).best || {})[g] || 0)), hiOf = (s, g) => Math.max(hi0(s, g), todayBest(s, g));
const newHi = (s) => Object.keys(ARC).filter((g) => !ARC[g].free && todayBest(s, g) > hi0(s, g)).map((g) => ({ g, v: todayBest(s, g), was: hi0(s, g) }));
/* שיא: [ניקוד, מתי, 1 אם בבית, השיאים הקודמים]. כל שיא שנשבר נשאר ברשימה */
function hiPut(name, L) { const A = hiAll(), M = A[name] = A[name] || {}; let ch = false; L.forEach(({ g, v, at, home }) => { const o = M[g]; if (!ARC[g] || ARC[g].free || !(v > 0) || (o && o[0] >= v)) return; const t = at || Date.now(), same1 = o && Math.abs(t - o[1]) < 4 * 36e5 && !!o[2] === !!home; /* אותו משחק ממשיך לעלות: זה עדיין שיא אחד */ M[g] = [v, t, home ? 1 : 0, [...((o && o[3]) || []), ...(o && !same1 ? [[o[0], o[1], o[2] || 0]] : [])].slice(-15)]; ch = true; }); if (ch) { disk.set("zinuk-hi", A); if (kidHas(name)) { clearTimeout(hiT[name]); hiT[name] = setTimeout(() => Cloud.kid(name), 12000); } } }
const hiT = {};
function hiSave(s) { if (!s || !s.name || !s.r) return; hiPut(s.name, newHi(s).map((x) => ({ ...x, home: !!s.home }))); }
/* איחוד שיאים משני מכשירים של המורה */
function hiMerge(name, H) { if (!H || typeof H !== "object") return; const A = hiAll(), M = A[name] = A[name] || {}; for (const g of Object.keys(H)) { if (!ARC[g] || !Array.isArray(H[g])) continue; const E = [M[g], H[g]].filter(Boolean).flatMap((o) => [...(o[3] || []), [o[0], o[1], o[2] || 0]]).sort((a, b) => a[1] - b[1] || a[0] - b[0]), U = []; for (const e of E) if (!U.length || e[0] > U[U.length - 1][0]) U.push(e); const l = U.pop(); if (l) M[g] = [...l, U.slice(-15)]; } disk.set("zinuk-hi", A); }
const hiLite = (name) => Object.fromEntries(Object.entries(hiFor(name)).map(([g, o]) => [g, o.slice(0, 3)]));
const hiDay = (at) => (at > 1e11 ? new Date(at).toLocaleDateString("he-IL", { day: "numeric", month: "numeric" }) : ""), hiRows = (H) => Object.entries(H).filter(([g, o]) => ARC[g] && !ARC[g].free && o && o[0] > 0).sort((a, b) => b[1][1] - a[1][1]);

/* ---------- משחקים ביחד עם המורה. המצב משותף לשני המכשירים ---------- */
const DX = {};
const duoNew = (k, old) => ({ k, ...(DX[k] ? DX[k].init() : { b: Array(k === "c4" ? 42 : 9).fill(0) }), t: old && old.k === k && old.st === "g" ? "h" : "g", st: old && old.k === k && old.st === "g" ? "h" : "g", w: null, ln: [], sc: (old && old.k === k && old.sc) || { g: 0, h: 0 } });
function duoWin(d) { const c4 = d.k === "c4", W = c4 ? 7 : 3, H = c4 ? 6 : 3, n = c4 ? 4 : 3; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) for (const [a, b] of [[1, 0], [0, 1], [1, 1], [1, -1]]) { const L = Array.from({ length: n }, (_, i) => [x + a * i, y + b * i]); if (L.some(([p, q]) => p < 0 || p >= W || q < 0 || q >= H)) continue; const I = L.map(([p, q]) => q * W + p), v = d.b[I[0]]; if (v && I.every((i) => d.b[i] === v)) return { v, I }; } return d.b.every(Boolean) ? { v: "d", I: [] } : null; }
const duoSlot = (d, v) => { if (d.k !== "c4") return d.b[v] === 0 ? v : -1; for (let y = 5; y >= 0; y--) if (!d.b[y * 7 + v]) return y * 7 + v; return -1; };
function duoPut(d, me, v) { if (!d || d.w || d.t !== me || !Number.isInteger(v) || v < 0) return; if (DX[d.k]) { const again = DX[d.k].put(d, me, v); if (again === null) return; if (d.w) { if (d.w !== "d") d.sc[d.w]++; } else if (!again) d.t = me === "g" ? "h" : "g"; return; } if (v >= (d.k === "c4" ? 7 : 9)) return; const i = duoSlot(d, v); if (i < 0) return; d.b[i] = me; d.last = i; const w = duoWin(d); if (w) { d.w = w.v; d.ln = w.I; if (w.v !== "d") d.sc[w.v]++; } else d.t = me === "g" ? "h" : "g"; }
/* כשאין מורה מחובר משחקים מול המחשב */
function duoAI(d) { if (DX[d.k]) return DX[d.k].ai(d); const M = (d.k === "c4" ? [3, 2, 4, 1, 5, 0, 6] : [4, 0, 2, 6, 8, 1, 3, 5, 7]).filter((v) => duoSlot(d, v) >= 0), t = (who) => M.find((v) => { const c = clone(d), i = duoSlot(c, v); c.b[i] = who; const w = duoWin(c); return w && w.v === who; }); return t("h") ?? (Math.random() < .85 ? t("g") : undefined) ?? (Math.random() < .6 ? M[0] : M[rnd(M.length)]); }
function duoView(d, me, put, again) {
  const c4 = d.k === "c4", mine0 = d.t === me && !d.w, oth = me === "g" ? (link === "on" ? "המורה" : "המחשב") : S.name, msg = d.w ? (d.w === "d" ? "תיקו" : d.w === me ? "ניצחת!" : `${oth} ניצח`) : mine0 ? "תורך" : `התור של ${oth}`;
  return h("section.duo", {}, h("p.duom" + (mine0 ? ".me" : ""), { role: "status" }, msg), DX[d.k] ? DX[d.k].view(d, me, mine0, put) : h("div." + (c4 ? "c4b" : "xob"), { dir: "ltr" }, d.b.map((v, i) => h("button." + (c4 ? "c4c" : "xoc") + (v ? "." + v : "") + (d.ln.includes(i) ? ".wn" : "") + (d.last === i ? ".ls" : ""), { type: "button", disabled: !mine0 || (!c4 && !!v), "aria-label": `${c4 ? `טור ${i % 7 + 1}` : `משבצת ${i + 1}`}${v ? (v === me ? ", שלך" : `, של ${oth}`) : ""}`, onclick: () => put(c4 ? i % 7 : i) }, !c4 && (v === "g" ? "✕" : v === "h" ? "○" : "")))), h("p.duos", {}, h("span.g", {}, me === "g" ? "אני" : S.name, h("b", {}, d.sc.g)), h("span.h", {}, me === "h" ? "אני" : oth, h("b", {}, d.sc.h))), d.w && btn("עוד סיבוב", again, "primary"));
}

const arc = { root: null, i: null, src: null, end: 0, tot: BREAK_MS, game: null, s: null, held: {}, best: {}, sent: 0, last: 0, raf: 0, cd: 0, echo: null, warned: false };
function arcSync(v) {
  if (arc.i !== v.i) { arcStop(); Object.assign(arc, { i: v.i, root: h("section.arcade"), game: null, best: {}, warned: false, done: false, src: null, tot: Math.max(1000, v.left || BREAK_MS) }); }
  if (arc.src !== v) { const was = arc.done; arc.src = v; arc.end = Date.now() + (v.left ?? BREAK_MS); arc.tot = Math.max(arc.tot, v.left || 0); if (was && v.left > 0) { arc.done = false; arcDraw(); } }
  const d = (S.r[S.i] || {}).duo, dk = d ? JSON.stringify([d.k, d.b, d.n, d.t, d.w]) : ""; if (d && arc.game !== d.k) { cancelAnimationFrame(arc.raf); arc.s = null; arc.echo = null; arc.game = d.k; arc.dk = null; } else if (!d && arc.game && ARC[arc.game].duo) arc.game = null, arc.dk = null;
  if (!arc.root.childNodes.length || arc.dk !== dk) { arc.dk = dk; arcDraw(); if (d && !d.w && d.t === "h" && link !== "on") setTimeout(() => { const e = (S && S.r[S.i] || {}).duo; if (e && !e.w && e.t === "h" && link !== "on") act({ type: "duo", op: "put", as: "h", v: duoAI(e) }); }, 650); }
  if (!arc.tick) arc.tick = setInterval(arcTick, 250);
  return arc.root;
}
function arcStop() { cancelAnimationFrame(arc.raf); clearInterval(arc.tick); arc.tick = 0; arc.raf = 0; if (arc.echo) clearTimeout(arc.echo.tm); arc.echo = null; arc.held = {}; arc.i = null; arc.game = null; arc.s = null; arc.dk = null; }
function arcTick() {
  if (!arc.root || !arc.root.isConnected) return; const left = arc.end - Date.now(), b = arc.root.querySelector(".tbar i"), w = arc.root.querySelector(".twarn");
  if (b) b.style.width = Math.max(0, Math.min(100, left / arc.tot * 100)) + "%";
  if (w) w.textContent = left < WARN_MS && left > 0 ? `עוד ${Math.ceil(left / 1000)} שניות` : "";
  if (left <= 0 && !arc.done) { arc.done = true; arcReport(true); cancelAnimationFrame(arc.raf); if (arc.echo) clearTimeout(arc.echo.tm); arcDraw(); }
}
function arcReport(now) { const v = arc.s ? arc.s.score : arc.echo ? arc.echo.score : 0, g = arc.game; if (!g || ARC[g].free || arc.i == null) return; arc.best[g] = Math.max(arc.best[g] || 0, v); if (now || (Date.now() - arc.sent > 700 && v !== arc.lastV)) { arc.sent = Date.now(); arc.lastV = v; act({ type: "score", i: arc.i, game: g, v }); } }
function arcPick(g) { if (arc.s || arc.echo) arcReport(true); cancelAnimationFrame(arc.raf); if (arc.echo) clearTimeout(arc.echo.tm); arc.echo = null; arc.s = null; arc.held = {}; arc.lastV = null; if (g && ARC[g].duo) { act({ type: "duo", op: "new", k: g }); return; } if (arc.game && ARC[arc.game].duo) { arc.game = null; act({ type: "duo", op: "quit" }); } arc.game = g; arc.hi = g && !ARC[g].free ? hiOf(S, g) : 0; arc.beat = false; if (g === "echo") arc.echo = { seq: [rnd(4)], at: 0, score: 0, st: "wait" }; else if (g && ARC[g].init) { arc.s = ARC[g].init(); arc.cd = ARC[g].tap && g === "plane" ? 0 : 1350; } arcDraw(); if (g) arcReport(true); if (g === "echo") echoNext(); else if (arc.s) { arc.last = performance.now(); arc.raf = requestAnimationFrame(arcLoop); } }
function arcLoop(t) {
  const g = ARC[arc.game], s = arc.s; if (!s || arc.done) return; const dt = Math.min(40, t - arc.last); arc.last = t;
  if (arc.root.isConnected && !document.hidden) { if (arc.cd > 0) { arc.cd -= dt; arcPaint(); } else { g.step(s, dt, arc.held); arcPaint(); arcReport(); } }
  if (s.over) { sfx("bad"); arcReport(true); arcDraw(); return; }
  arc.raf = requestAnimationFrame(arcLoop);
}
function arcPaint() {
  const cv = arc.root.querySelector("canvas"), g = ARC[arc.game], sc = arc.root.querySelector(".score"); if (!cv) return; const c = cv.getContext("2d"), k = cv.width / g.w; c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, g.w, g.h); g.draw(c, arc.s);
  if (arc.cd > 0) { c.fillStyle = "rgba(242,245,246,.72)"; c.fillRect(0, 0, g.w, g.h); word(c, String(Math.ceil(arc.cd / 450)), g.w / 2, g.h / 2, 84); }
  if (sc) sc.textContent = String(arc.s.score); hiShow(arc.s.score);
}
/* עברו את השיא: אומרים את זה פעם אחת, באמצע המשחק */
function hiShow(v) { const e = arc.root.querySelector(".hi"); if (!e) return; if (v > arc.hi && arc.hi > 0 && !arc.beat) { arc.beat = true; sfx("win"); e.classList.add("new"); } const t = arc.beat ? "שיא חדש!" : arc.hi ? `השיא שלך: ${arc.hi}` : "עוד אין שיא"; if (e.textContent !== t) e.textContent = t; }
const go = () => btn("ממשיכים", () => send("resume"));
/* לוח השיאים של הילד עצמו */
const myHi = () => { const H = { ...(S.hi || {}) }; newHi(S).forEach((x) => { H[x.g] = [x.v, Date.now(), S.home ? 1 : 0]; }); const L = hiRows(H); return L.length ? h("section.myhi", {}, h("h2", {}, "השיאים שלי"), h("ul", {}, L.map(([g, o]) => h("li", {}, h("b", {}, o[0]), h("span", {}, ARC[g].t), h("small", {}, hiDay(o[1])))))) : null; };
const mBtn = () => btn(mute ? "להחזיר צליל" : "להשתיק", () => { mute = !mute; disk.set("zinuk-mute", mute); arcDraw(); }, "chip");
function arcDraw() {
  const g = arc.game, G = g && ARC[g], top = h("div.atop", {}, h("div.tbar", { "aria-hidden": "true" }, h("i")), h("span.twarn", { role: "status" })); let kids;
  if (arc.done) { const e = Object.entries(arc.best).filter(([, v]) => v > 0), N1 = newHi(S).filter((x) => e.some(([k, v]) => k === x.g && v === x.v)); kids = [h("h1", {}, "ההפסקה נגמרה"), N1.length > 0 && h("div.hin", {}, N1.map((x) => h("p", {}, h("b", {}, x.was ? "שיא חדש! " : "השיא הראשון שלך! "), `${ARC[x.g].t}: ${x.v}`, x.was > 0 && h("small", {}, ` (הקודם היה ${x.was})`)))), e.length ? h("p.lead", {}, e.filter(([k]) => !N1.some((x) => x.g === k)).map(([k, v]) => `${ARC[k].t}: ${v}, השיא ${hiOf(S, k)}`).join(". ")) : null, go()]; arc.root.replaceChildren(...kids.filter(Boolean)); return; }
  if (!g) kids = [h("h1", {}, "הפסקה! מה משחקים?"), Object.entries(GCAT).map(([ct, tt]) => h("section.gsec", {}, h("h2", {}, ct === "d" && link !== "on" ? "מול המחשב" : tt), h("div.gpick", {}, Object.entries(ARC).filter(([, a]) => a.cat === ct).map(([k, a]) => { const ic = h("span.ic", { "aria-hidden": "true" }), v = a.free ? 0 : hiOf(S, k); ic.innerHTML = `<svg viewBox="0 0 66 42">${ICON[k]}</svg>`; return h("button", { type: "button", onclick: () => arcPick(k) }, ic, h("b", {}, a.t), h("small", {}, a.d), v > 0 && h("span.hib", {}, `השיא שלך: ${v}`)); })))), myHi(), h("div.gfoot", {}, mBtn(), btn("בלי משחק, אפשר להמשיך", () => send("resume"), "link"))];
  else {
    const s = arc.s, over = s ? s.over : arc.echo && arc.echo.st === "over", v = s ? s.score : arc.echo ? arc.echo.score : 0, head = h("div.ghead", {}, h("h1", {}, G.t), !G.free && h("span", {}, "ניקוד ", h("b.score", {}, String(v)))), foot = h("div.gfoot", {}, btn("משחק אחר", () => arcPick(null), "chip"), mBtn(), btn("לסיים את ההפסקה", () => send("resume"), "chip"));
    if (G.duo) { const d = (S.r[S.i] || {}).duo; kids = [head, d && duoView(d, "g", (x) => act({ type: "duo", op: "put", v: x }), () => act({ type: "duo", op: "new", k: d.k })), foot]; }
    else if (g === "drums" || g === "echo") kids = [head, g === "echo" && h("p.hi", {}), h("p.lead.emsg", {}, g === "drums" ? "לחיצה, או המקשים 1 עד 4." : echoMsg()), h("div.pads", {}, PADS.map(([n, k], i) => h("button.pad.p" + i, { type: "button", onpointerdown: () => hit(i) }, h("b", {}, n), h("small", {}, k)))), over && btn("עוד סיבוב", () => arcPick(g)), foot];
    else {
      const cv = h("canvas", { "aria-label": G.t, role: "img" }), k = Math.min(3, (devicePixelRatio || 1) * 1.4); cv.width = Math.round(G.w * k); cv.height = Math.round(G.h * k); cv.style.aspectRatio = `${G.w}/${G.h}`; cv.style.maxWidth = `min(100%, calc(56vh * ${(G.w / G.h).toFixed(3)}))`;
      const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * G.w, (e.clientY - r.top) / r.height * G.h]; }; let sw = null;
      cv.addEventListener("pointerdown", (e) => { const [x, y] = at(e); if (G.drag) G.point(arc.s, x); if (G.down && arc.cd <= 0 && !arc.s.over && !arc.done) G.down(arc.s, x, y); if (G.tap) arcKey("go", true); if (G.swipe) { sw = [e.clientX, e.clientY, 0]; try { cv.setPointerCapture(e.pointerId); } catch {} } });
      cv.addEventListener("pointermove", (e) => { if (G.drag) G.point(arc.s, at(e)[0]); if (sw) { const dx = e.clientX - sw[0], dy = e.clientY - sw[1]; if (Math.max(Math.abs(dx), Math.abs(dy)) > 26) { sw[2]++; const d = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : dy > 0 ? "down" : G.turn ? null : "up"; sw[0] = e.clientX; sw[1] = e.clientY; if (d && !(arc.game === "merge" && sw[2] > 1) && !(arc.game === "maze" && sw[2] > 1 && false)) arcKey(d, true, true); arc.held = {}; } } });
      for (const n of ["pointerup", "pointercancel"]) cv.addEventListener(n, () => { if (sw && !sw[2] && G.turn && n === "pointerup") { arcKey("up", true); arc.held = {}; } sw = null; });
      const L = { left: "שמאלה", right: "ימינה", up: g === "blocks" ? "סיבוב" : "למעלה", down: "למטה", go: g === "blocks" ? "להפיל" : g === "tower" ? "לעצור" : g === "plane" ? "לעלות" : G.gl || "קפיצה" }, rec1 = over && v > arc.hi;
      kids = [head, h("p.hi", {}), h("div.stage", {}, cv, over && h("div.gover", {}, rec1 && h("p.recd", {}, arc.hi ? "שיא חדש!" : "השיא הראשון שלך!"), h("p", {}, `הגעת ל-${s.score}`), !rec1 && arc.hi > 0 && h("small", {}, v === arc.hi ? "בדיוק כמו השיא" : arc.hi - v <= 3 ? `${arc.hi - v === 1 ? "חסרה נקודה אחת" : `חסרו ${arc.hi - v} נקודות`} לשיא` : `השיא: ${arc.hi}`), btn("עוד סיבוב", () => arcPick(g)))), h("p.note.khint", {}, G.keys), G.pad.length > 0 && h("div.tpad", { dir: "ltr" }, G.pad.map((p) => h("button.chip", { type: "button", onpointerdown: (e) => { e.preventDefault(); arcKey(p, true); }, onpointerup: () => arcKey(p, false), onpointerleave: () => arcKey(p, false) }, L[p]))), foot];
    }
  }
  arc.root.replaceChildren(top, ...kids.flat(3).filter(Boolean)); if (arc.s) arcPaint(); else if (arc.echo) hiShow(arc.echo.score); arcTick();
}
function arcKey(k, down, sw) { if (!arc.s || arc.done) return; if (!down) { arc.held[k] = false; return; } arc.held[k] = true; if (!arc.s.over && arc.cd <= 0) { const G = ARC[arc.game]; if (G.key) G.key(arc.s, k, sw); } }
const echoMsg = () => ({ wait: "מקשיבים…", play: "עכשיו תורך", over: `הגעת לרצף של ${arc.echo.score}` })[arc.echo.st];
const echoSay = () => { const e = arc.root.querySelector(".emsg"), s = arc.root.querySelector(".score"); if (e) e.textContent = echoMsg(); if (s) s.textContent = String(arc.echo.score); hiShow(arc.echo.score); };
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
  e.preventDefault(); if (e.repeat && (k === "go" || arc.game === "maze" || arc.game === "merge" || (k === "up" && arc.game === "blocks"))) return; arcKey(k, true);
});
addEventListener("keyup", (e) => { const k = KEYS[e.code]; if (k && arc.s) { arc.held[k] = false; if (e.code === "Space" && !arc.s.over) e.preventDefault(); } });
addEventListener("blur", () => { arc.held = {}; });
