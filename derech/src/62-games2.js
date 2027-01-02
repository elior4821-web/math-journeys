/* ---------- עוד סוגי משחקים: חשבון ומילים, בעיטות לשער, ושני משחקי מחשבה ביחד עם המורה ---------- */
Object.assign(ICON, {
  bub: '<circle cx="17" cy="23" r="12" fill="#0F6FC4"/><circle cx="41" cy="13" r="10" fill="#FFC91F"/><circle cx="53" cy="31" r="8" fill="#0B8043"/><path d="M12 23h10M17 18v10" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M37 13h8" stroke="#12212B" stroke-width="2.500" stroke-linecap="round"/>',
  hwd: '<rect x="4" y="12" width="17" height="17" rx="4" fill="#FFC91F"/><rect x="25" y="12" width="17" height="17" rx="4" fill="#0F6FC4"/><rect x="46" y="12" width="17" height="17" rx="4" fill="#fff" stroke="#12212B" stroke-width="2.500" stroke-dasharray="4 3"/><text x="33.500" y="25.500" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">ב</text><text x="12.500" y="25.500" font-size="13" font-weight="700" text-anchor="middle" fill="#12212B" font-family="Arial">א</text>',
  ewd: '<rect x="4" y="12" width="17" height="17" rx="4" fill="#0B8043"/><rect x="25" y="12" width="17" height="17" rx="4" fill="#E8694F"/><rect x="46" y="12" width="17" height="17" rx="4" fill="#fff" stroke="#12212B" stroke-width="2.500" stroke-dasharray="4 3"/><text x="12.500" y="25.500" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">a</text><text x="33.500" y="25.500" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" font-family="Arial">b</text>',
  goal: '<path d="M8 32V6h50v26" fill="none" stroke="#12212B" stroke-width="3" stroke-linejoin="round"/><path d="M16 6v26M26 6v26M40 6v26M50 6v26M8 14h50M8 23h50" stroke="#CBD6DC" stroke-width="1.500"/><circle cx="46" cy="16" r="5" fill="#fff" stroke="#12212B" stroke-width="2"/><rect x="18" y="16" width="11" height="16" rx="4" fill="#E8694F"/>',
  dots: '<g fill="#12212B"><circle cx="15" cy="8" r="3"/><circle cx="33" cy="8" r="3"/><circle cx="51" cy="8" r="3"/><circle cx="15" cy="24" r="3"/><circle cx="33" cy="24" r="3"/><circle cx="51" cy="24" r="3"/></g><rect x="18" y="11" width="12" height="10" fill="#FFC91F"/><path d="M15 8h18v16H15zM51 8v16" fill="none" stroke="#0F6FC4" stroke-width="3"/>',
  nim: '<g stroke-linecap="round" stroke-width="5"><path d="M12 8v24M24 8v24M36 8v24" stroke="#0F6FC4"/><path d="M48 8v24" stroke="#FFC91F"/><path d="M57 8v24" stroke="#CBD6DC" stroke-dasharray="1 8"/></g>'
});
/* תרגיל קצר לבועות: לפי הכיתה, ומתחזק עם הניקוד. מחזיר [תרגיל, תשובה, תשובות שנראות נכונות] */
const bubQ = (g, n) => {
  const r = (a, b) => a + rnd(b - a + 1), up = Math.min(1, n / 20), add = (a, b) => [`${a} + ${b}`, a + b, [a + b + 1, a + b - 1, a + b + 10, a + b + 2]], sub = (a, b) => [`${a} − ${b}`, a - b, [a - b + 1, a - b - 1, a + b, a - b + 2]], mul = (a, b) => [`${a} × ${b}`, a * b, [a * (b + 1), a * (b - 1), (a + 1) * b, a + b]], div = (a, b) => [`${a * b} : ${a}`, b, [b + 1, b - 1, b + 2, a]];
  if (g <= 1) { const a = r(1, 5 + Math.round(4 * up)), b = r(1, Math.max(1, 10 - a)); return rnd(3) ? add(a, b) : sub(a + b, b); }
  if (g === 2) { const a = r(3, 12 + Math.round(6 * up)), b = r(2, 9); return rnd(2) ? add(a, b) : sub(a + b, b); }
  if (g === 3) { if (rnd(3)) { const a = [2, 5, 10, 3, 4][rnd(3 + Math.round(2 * up))]; return mul(r(2, 10), a); } const a = r(12, 60), b = r(5, 30); return rnd(2) ? add(a, b) : sub(a + b, b); }
  if (g === 4) return rnd(3) ? mul(r(3, 10), r(2, 9)) : div(r(2, 9), r(2, 10));
  if (g <= 6) { const k = rnd(n > 6 ? 5 : 3); if (k < 2) return k ? mul(r(3, 12), r(3, 9)) : div(r(3, 9), r(3, 12)); if (k === 2) { const a = r(2, 9), b = r(2, 9) * 10; return [`${a} × ${b}`, a * b, [a * b / 10, a * b + b, a * b - b, a * b + 10]]; } if (k === 3) { const a = r(2, 9), b = r(2, 6), c = r(2, 6); return [`${a} + ${b} × ${c}`, a + b * c, [(a + b) * c, a + b + c, a + b * c + 1, a * b + c]]; } const a = r(2, 9) * 20; return [`50% × ${a}`, a / 2, [a * 2, a / 2 + 10, a - 50, a / 2 - 10]]; }
  if (g <= 8) { const a = r(2, 12), b = r(2, 12), k = rnd(4); if (k === 0) return [`${a} − ${a + b}`, -b, [b, -b - 1, a + b, -a]]; if (k === 1) return [`−${a} + ${b}`, b - a, [a + b, -(a + b), a - b, b - a - 1]]; if (k === 2) return [`−${a} × ${b}`, -a * b, [a * b, -a * b - a, -(a + b), -a * b + b]]; const q = r(3, 12); return [`${q}²`, q * q, [q * 2, q * q + q, q * q - 1, q * q + 10]]; }
  const k = rnd(4), a = r(3, 12), b = r(3, 12); if (k === 0) return [`(−${a}) × (−${b})`, a * b, [-a * b, a + b, a * b + a, a * b - b]]; if (k === 1) { const q = r(6, 15); return [`√${q * q}`, q, [q + 1, q - 1, q * 2, q + 2]]; } if (k === 2) { const e = r(3, 7); return [`2^${e}`.replace("^3", "³").replace("^4", "⁴").replace("^5", "⁵").replace("^6", "⁶").replace("^7", "⁷"), 2 ** e, [2 * e, 2 ** e * 2, 2 ** (e - 1), e * e]]; } const p = [10, 20, 25, 75][rnd(4)], w = r(2, 9) * 20; return [`${p}% × ${w}`, p * w / 100, [p * w / 100 + 5, w - p, p * w / 50, p * w / 100 - 5]];
};
const gTxt = (c, t, x, y, s, f = C.ink) => { const d = c.direction; try { c.direction = "ltr"; } catch {} word(c, t, x, y, s, f); try { c.direction = d; } catch {} };
const hearts = (c, n, x, y) => { for (let i = 0; i < 3; i++) { c.save(); c.translate(x + i * 24, y); c.fillStyle = i < n ? C.coral : "#DCE4E8"; c.beginPath(); c.moveTo(0, 6); c.bezierCurveTo(-13, -4, -7, -13, 0, -5); c.bezierCurveTo(7, -13, 13, -4, 0, 6); c.fill(); c.restore(); } };
const BUBC = [C.blue, C.green, C.purple, "#C2410C", "#0E7490"];
/* בונים מילה: תמונה, ואותיות מבולבלות. המילים הן אותן מילים מהשיעורים */
const wrdList = {}; const wrdOf = (en) => wrdList[en] || (wrdList[en] = (() => { const S1 = new Set(), L = []; for (const p of [...PICF, ...PIC3, ...PICD]) { const w = en ? p.w : p.he; if (!w || / |-/.test(w) || w.length < 3 || w.length > (en ? 7 : 6) || S1.has(w)) continue; S1.add(w); L.push({ w, e: p.e, he: p.he }); } return L; })());
const mkWrd = (en) => ({
  t: en ? "בונים מילה באנגלית" : "בונים מילה", d: en ? "לפי התמונה, אות אחרי אות" : "מסדרים את האותיות לפי התמונה", cat: "k", w: 360, h: 420, keys: en ? "לוחצים על האותיות לפי הסדר, משמאל לימין" : "לוחצים על האותיות לפי הסדר", pad: [],
  init() { const s = { score: 0, life: 3, t: 0, was: [], ms: "" }; this.next(s); return s; },
  next(s) {
    const g = S && S.grade || 5, top = en ? (g <= 4 ? 4 : 5) + Math.floor(s.score / 4) : (g <= 2 ? 4 : 5) + Math.floor(s.score / 4), L = wrdOf(en).filter((p) => p.w.length <= top), F = L.filter((p) => !s.was.includes(p.w)), p = (F.length ? F : L)[rnd((F.length || L.length))]; s.was = [...s.was, p.w].slice(-30);
    s.p = p; s.w = [...p.w]; s.in = 0; s.end = 0; s.sh = 0; const X = en ? "abdegilnoprstu" : "אבגדהוחילמנרשת", more = Math.min(2, Math.floor(s.score / 6)), T = s.w.slice(); while (T.length < s.w.length + more) { const c = X[rnd(X.length)]; if (!s.w.includes(c)) T.push(c); } let A; do A = shuffle(T); while (A.length > 2 && A.slice(0, s.w.length).join("") === p.w);
    const n = A.length, per = n > 5 ? Math.ceil(n / 2) : n; s.T = A.map((c, i) => { const r = Math.floor(i / per), inRow = r ? n - per : per; return { c, x: 180 + ((i % per) - (inRow - 1) / 2) * 64, y: 290 + r * 66, u: 0 }; }); s.max = s.left = Math.max(9000, 9000 + s.w.length * 2600 - s.score * 450);
  },
  slots(s) { const n = s.w.length, u = Math.min(50, 330 / n); return s.w.map((_, i) => 180 + (en ? 1 : -1) * (i - (n - 1) / 2) * u); },
  down(s, x, y) { if (s.end) return; const k = s.T.find((t) => !t.u && Math.abs(t.x - x) < 31 && Math.abs(t.y - y) < 31); if (!k) return; if (k.c === s.w[s.in]) { k.u = 1; s.in++; sfx("eat"); burst(s, k.x, k.y, C.yellow, 6); if (s.in === s.w.length) { s.score++; s.end = 750; s.ok = 1; sfx("row"); burst(s, 180, 90, C.green, 18); } } else { sfx("hit"); s.sh = 260; s.left -= 2500; } },
  step(s, dt) { s.t += dt; fxStep(s, dt); if (s.sh > 0) s.sh -= dt; if (s.end > 0) { if ((s.end -= dt) <= 0) { if (s.life <= 0) { s.over = true; return; } this.next(s); } return; } if ((s.left -= dt) <= 0) { s.life--; s.ok = 0; s.in = s.w.length; s.end = 1500; sfx("bad"); } },
  draw(c, s) {
    hearts(c, s.life, 22, 22); c.fillStyle = "#DCE4E8"; rr(c, 110, 17, 232, 8, 4); const f = Math.max(0, s.left / s.max); if (f > .03) { c.fillStyle = f < .25 ? C.coral : C.green; rr(c, 110, 17, Math.max(8, 232 * f), 8, 4); }
    word(c, s.p.e, 180, en ? 88 : 98, 84); if (en) word(c, s.p.he, 180, 150, 19, "#4A5A64"); const X = this.slots(s), dx = s.sh > 0 && !reduced ? Math.sin(s.sh / 18) * 6 : 0;
    X.forEach((x, i) => { const on = i < s.in; c.fillStyle = on ? (s.end && !s.ok ? "#FCE3DD" : "#E0F2E7") : "#F2F5F6"; rr(c, x - 21 + dx, 180, 42, 50, 9); if (!on) { c.strokeStyle = i === s.in ? C.blue : C.line; c.lineWidth = i === s.in ? 3 : 2; c.beginPath(); c.moveTo(x - 13 + dx, 220); c.lineTo(x + 13 + dx, 220); c.stroke(); } else gTxt(c, s.w[i], x + dx, 207, 30, s.end && !s.ok ? "#A3361B" : "#086334"); });
    s.T.forEach((t) => { if (t.u) return; c.globalAlpha = s.end ? .3 : 1; c.fillStyle = "#B8D4E8"; rr(c, t.x - 28, t.y - 25, 56, 56, 13); c.fillStyle = "#fff"; rr(c, t.x - 28, t.y - 29, 56, 56, 13); gTxt(c, t.c, t.x, t.y + 1, 32); c.globalAlpha = 1; }); fxDraw(c, s);
  }
});
Object.assign(ARC, {
  bub: {
    t: "בועות חשבון", d: "מפוצצים את הבועה עם התשובה הנכונה", cat: "k", w: 360, h: 420, keys: "לוחצים על הבועה הנכונה, לפני שהיא עולה למעלה", pad: [],
    init() { const s = { score: 0, life: 3, t: 0, run: 0, B: [], say: null }; this.next(s); return s; },
    next(s) {
      const g = S && S.grade ? Math.floor(S.grade) : 5, q = (() => { for (let i = 0; i < 20; i++) { const z = bubQ(g, s.score); if (z[0] !== s.q0) return z; } return bubQ(g, s.score); })(); s.q0 = q[0]; s.a = q[1]; const n = s.score > 11 ? 5 : 4, W = new Set(); for (const x of shuffle(q[2])) if (W.size < n - 1 && x !== s.a && Number.isInteger(x) && (x >= 0 || g > 6)) W.add(x); let z = 1; while (W.size < n - 1) { const x = s.a + (rnd(2) ? 1 : -1) * (z++ + 2); if (x !== s.a && (x >= 0 || g > 6)) W.add(x); }
      const A = shuffle([s.a, ...W]), r = n > 4 ? 30 : 35; s.B = A.map((v, i) => ({ v, x: 360 * (i + .5) / n, y: 396 + rnd(56), r, p: Math.random() * 7, c: BUBC[(i + s.score) % BUBC.length] })); s.v = .03 + Math.min(.05, s.score * .0017);
    },
    tell(s, ok) { s.say = { t: `${s.q0} = ${mn(s.a)}`, ok, l: ok ? 650 : 1700 }; s.B = []; },
    down(s, x, y) { if (s.say) return; const k = [...s.B].reverse().find((b) => Math.hypot(b.x - x, b.y - y) < b.r + 7); if (!k) return; if (k.v === s.a) { s.score++; s.run++; burst(s, k.x, k.y, k.c, 16); if (s.run % 5 === 0) { s.score += 2; sfx("gold"); } else sfx("eat"); this.tell(s, 1); } else { s.life--; s.run = 0; sfx("bad"); burst(s, k.x, k.y, "#8FA0AA", 8); s.B = s.B.filter((b) => b !== k); if (s.life <= 0) this.tell(s, 0); } },
    step(s, dt) { s.t += dt; fxStep(s, dt); if (s.say) { if ((s.say.l -= dt) <= 0) { s.say = null; if (s.life <= 0) { s.over = true; return; } this.next(s); } return; } for (const b of s.B) b.y -= s.v * dt; const k = s.B.find((b) => b.v === s.a); if (k && k.y < 92) { s.life--; s.run = 0; sfx("bad"); this.tell(s, 0); } s.B = s.B.filter((b) => b.y > 74); },
    draw(c, s) { c.fillStyle = C.sky; c.fillRect(0, 64, 360, 356); s.B.forEach((b) => { const x = b.x + (reduced ? 0 : Math.sin(s.t / 500 + b.p) * 6); disc(c, x, b.y, b.r, b.c); c.globalAlpha = .35; disc(c, x - b.r * .35, b.y - b.r * .4, b.r * .2, "#fff"); c.globalAlpha = 1; const t = mn(b.v); gTxt(c, t, x, b.y + 2, t.length > 3 ? 20 : t.length > 2 ? 23 : 27, "#fff"); }); fxDraw(c, s); c.fillStyle = "#fff"; c.fillRect(0, 0, 360, 64); c.fillStyle = C.line; c.fillRect(0, 63, 360, 2); hearts(c, s.life, 22, 34); gTxt(c, s.say ? s.say.t : s.q0, 216, 34, s.say || s.q0.length > 11 ? 26 : 32, s.say ? (s.say.ok ? C.green : "#A3361B") : C.ink); if (s.run > 1 && !s.say) word(c, `${s.run} ברצף`, 180, 84, 15, "#4A5A64"); }
  },
  hwd: mkWrd(0), ewd: mkWrd(1),
  goal: {
    t: "בעיטה לשער", d: "בועטים כשהשוער בצד השני. בפינות שווה יותר", cat: "f", w: 360, h: 400, keys: "רווח, או לחיצה על המסך. שלוש החטאות והמשחק נגמר", pad: ["go"], tap: true, gl: "לבעוט",
    init: () => ({ score: 0, miss: 0, t: 0, kx: 180, kd: 1, b: null, m: null }),
    ang: (s) => Math.sin(s.t * (.0021 + Math.min(.0016, s.score * .00005))) * .6,
    key(s, k) { if (!["go", "up"].includes(k) || s.b || s.m) return; const a = this.ang(s); s.b = { x: 180, y: 345, vx: Math.sin(a) * .74, vy: -Math.cos(a) * .74, a }; sfx("jump"); },
    step(s, dt) {
      fxStep(s, dt); s.t += dt; const kv = .085 + Math.min(.17, s.score * .0065); s.kx += s.kd * kv * dt; if (s.kx > 276) s.kd = -1; if (s.kx < 84) s.kd = 1; if (s.m) { if ((s.m.l -= dt) <= 0) { s.m = null; s.b = null; if (s.miss >= 3) s.over = true; } return; }
      if (!s.b) return; s.b.x += s.b.vx * dt; s.b.y += s.b.vy * dt; if (s.b.y > 96) return; const x = s.b.x, d = Math.abs(x - s.kx); let t; if (x < 40 || x > 320) { t = "בחוץ"; s.miss++; sfx("bad"); } else if (d < 34) { t = "השוער עצר"; s.miss++; sfx("hit"); } else { const c = x < 84 || x > 276; s.score += c ? 2 : 1; t = c ? "בפינה! שתי נקודות" : "גול!"; sfx(c ? "gold" : "row"); burst(s, x, 84, C.yellow, c ? 20 : 12); } s.m = { t, l: 820, ok: t !== "בחוץ" && t !== "השוער עצר" };
    },
    draw(c, s) {
      c.fillStyle = "#DDF0E2"; c.fillRect(0, 0, 360, 400); c.fillStyle = "#CFE8D6"; for (let i = 0; i < 4; i++) c.fillRect(0, 110 + i * 80, 360, 40); c.fillStyle = "#F7FAFB"; c.fillRect(36, 26, 288, 74); c.strokeStyle = "#CBD6DC"; c.lineWidth = 1; c.beginPath(); for (let x = 52; x < 324; x += 17) { c.moveTo(x, 28); c.lineTo(x, 100); } for (let y = 42; y < 100; y += 15) { c.moveTo(38, y); c.lineTo(322, y); } c.stroke(); c.strokeStyle = C.ink; c.lineWidth = 6; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(36, 102); c.lineTo(36, 26); c.lineTo(324, 26); c.lineTo(324, 102); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 103); c.lineTo(360, 103); c.stroke();
      const k = s.kx; c.strokeStyle = C.coral; c.lineWidth = 9; c.beginPath(); c.moveTo(k - 27, 66); c.lineTo(k, 76); c.lineTo(k + 27, 66); c.stroke(); c.fillStyle = C.coral; rr(c, k - 13, 68, 26, 30, 8); disc(c, k, 56, 10, "#F3C9A5"); c.fillStyle = C.ink; c.fillRect(k - 10, 98, 7, 10); c.fillRect(k + 3, 98, 7, 10);
      if (!s.b && !s.m) { const a = this.ang(s); c.strokeStyle = C.blue; c.lineWidth = 5; c.setLineDash([2, 12]); c.beginPath(); c.moveTo(180 + Math.sin(a) * 26, 345 - Math.cos(a) * 26); c.lineTo(180 + Math.sin(a) * 120, 345 - Math.cos(a) * 120); c.stroke(); c.setLineDash([]); const ex = 180 + Math.sin(a) * 134, ey = 345 - Math.cos(a) * 134; c.save(); c.translate(ex, ey); c.rotate(a); c.fillStyle = C.blue; c.beginPath(); c.moveTo(0, -12); c.lineTo(10, 7); c.lineTo(-10, 7); c.fill(); c.restore(); }
      const b = s.b || { x: 180, y: 345 }, r = 15 - (345 - b.y) / 345 * 5; disc(c, b.x, b.y, r + 1.5, C.ink); disc(c, b.x, b.y, r, "#fff"); disc(c, b.x, b.y, r * .36, C.ink); for (let i = 0; i < 5; i++) { const q = i * 1.257 + b.y / 30; disc(c, b.x + Math.cos(q) * r * .78, b.y + Math.sin(q) * r * .78, r * .2, C.ink); } fxDraw(c, s);
      for (let i = 0; i < 3; i++) { disc(c, 24 + i * 22, 384, 7, i < s.miss ? C.coral : "#fff"); } if (s.m) word(c, s.m.t, 180, 190, 32, s.m.ok ? "#086334" : "#A3361B");
    }
  },
  dots: { t: "נקודות וריבועים", d: "מי שסוגר ריבוע זוכה בו, ומשחק שוב", cat: "d", duo: 1, free: 1 },
  nim: { t: "המקל האחרון", d: "לוקחים 1, 2 או 3. מי שלוקח אחרון מנצח", cat: "d", duo: 1, free: 1 }
});
/* ---------- משחקי השניים החדשים. אותו מבנה כמו ארבע בשורה: המצב משותף לשני המכשירים ---------- */
const DTW = 4, DTH = 3, DTL = (DTH + 1) * DTW + DTH * (DTW + 1), dtBox = (i) => { const r = Math.floor(i / DTW), c = i % DTW, v = (DTH + 1) * DTW + r * (DTW + 1) + c; return [r * DTW + c, (r + 1) * DTW + c, v, v + 1]; };
Object.assign(DX, {
  dots: {
    init: () => ({ b: Array(DTL).fill(0), q: Array(DTW * DTH).fill(0) }),
    put(d, me, v) { if (v >= DTL || d.b[v]) return false; d.b[v] = me; d.last = v; let got = 0; d.q.forEach((o, i) => { if (!o && dtBox(i).every((l) => d.b[l])) { d.q[i] = me; got++; } }); if (d.b.every(Boolean)) { const g = d.q.filter((x) => x === "g").length, h0 = d.q.length - g; d.w = g === h0 ? "d" : g > h0 ? "g" : "h"; } return got > 0; },
    ai(d) { const F = d.b.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0), n = (i, l) => dtBox(i).filter((x) => d.b[x] || x === l).length, t = F.find((l) => d.q.some((o, i) => !o && dtBox(i).includes(l) && n(i, l) === 4)); if (t != null) return t; const safe = F.filter((l) => !d.q.some((o, i) => !o && dtBox(i).includes(l) && n(i, l) === 3)); return (safe.length ? safe : F)[rnd((safe.length || F.length))]; },
    view(d, me, on, put) { const cell = []; for (let y = 0; y <= DTH * 2; y++) for (let x = 0; x <= DTW * 2; x++) { const r = Math.floor(y / 2), c = Math.floor(x / 2), hor = y % 2 === 0 && x % 2 === 1, ver = y % 2 === 1 && x % 2 === 0; if (hor || ver) { const i = hor ? r * DTW + c : (DTH + 1) * DTW + r * (DTW + 1) + c, o = d.b[i]; cell.push(h("button.dl" + (hor ? ".hz" : ".vt") + (o ? "." + o : "") + (d.last === i ? ".ls" : ""), { type: "button", disabled: !on || !!o, "aria-label": `${hor ? "קו שוכב" : "קו עומד"}, שורה ${r + 1}, טור ${c + 1}`, onclick: () => put(i) })); } else if (y % 2 && x % 2) { const o = d.q[r * DTW + c]; cell.push(h("span.db" + (o ? "." + o : ""))); } else cell.push(h("i.dp")); } const g = d.q.filter((x) => x === "g").length, z = d.q.filter((x) => x === "h").length; return [h("div.dtb", { dir: "ltr" }, cell), h("p.note", {}, `ריבועים: ${me === "g" ? g : z} שלך, ${me === "g" ? z : g} של הצד השני`)]; }
  },
  nim: {
    init: () => ({ b: [], n: 13 + rnd(7) }),
    put(d, me, v) { if (!(v >= 1 && v <= 3) || v > d.n) return null; d.n -= v; d.last = v; d.b.push(me === "g" ? v : -v); if (!d.n) d.w = me; return false; },
    ai(d) { const r = d.n % 4; return r && Math.random() < .7 ? r : 1 + rnd(Math.min(3, d.n)); },
    view(d, me, on, put) { return [h("div.nim", { role: "img", "aria-label": `נשארו ${d.n} מקלות` }, Array.from({ length: d.n }, () => h("i"))), h("p", {}, d.n ? `נשארו ${d.n}` : "לא נשארו מקלות", d.last ? `. בתור הקודם נלקחו ${d.last}` : ""), !d.w && h("div.flags.nimb", {}, [1, 2, 3].map((v) => h("button.second", { type: "button", disabled: !on || v > d.n, onclick: () => put(v) }, `לקחת ${v}`))), me === "h" && link === "on" && h("p.note", {}, "הטריק: להשאיר לו 4, 8, 12 או 16 מקלות. שווה לתת לו לגלות את זה לבד.")]; }
  }
});
