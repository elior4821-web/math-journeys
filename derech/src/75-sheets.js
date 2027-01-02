/* ---------- דפי תרגול ולוח ----------
   המורה בוחר PDF או צילום. הדף נקרא במכשיר שלו, נמצאים המקומות לתשובה, והוא נשלח ישר לילד (לא לשום שרת).
   הילד כותב על הדף, והמורה רואה כל אות, מסמן ומצייר. הלוח נפתח ליד התרגיל, ושניהם מציירים עליו */
const WS = { img: {}, ink: {}, R: {}, part: {}, t: { g: "type", h: "mark", b: "pen" }, z: 1, draft: null, prog: null, err: "", ack: null, busy: 0, edit: null };
const idb = (() => {
  let p = null; const open = () => p || (p = new Promise((ok, no) => { const r = indexedDB.open("derech", 1); r.onupgradeneeded = () => r.result.createObjectStore("sheets"); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); }));
  const run = async (m, f) => { const d = await open(); return new Promise((ok, no) => { const t = d.transaction("sheets", m), q = f(t.objectStore("sheets")); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error); }); };
  return { get: (k) => run("readonly", (s) => s.get(k)).catch(() => null), set: (k, v) => run("readwrite", (s) => s.put(v, k)).then(() => true, () => false), del: (k) => run("readwrite", (s) => s.delete(k)).catch(() => null), keys: () => run("readonly", (s) => s.getAllKeys()).catch(() => []) };
})();
const wsId = (c) => c + Date.now().toString(36) + Math.random().toString(36).slice(2, 6).padEnd(4, "0");
const PW = 1100;                                    /* רוחב הדף בפיקסלים */
let pdfJs = null;
const loadPdf = () => pdfJs || (pdfJs = import(new URL("pdf/pdf.min.js", baseUrl()).href).then((m) => { m.GlobalWorkerOptions.workerSrc = new URL("pdf/pdf.worker.min.js", baseUrl()).href; return m; }).catch((e) => { pdfJs = null; throw e; }));
/* ---------- קריאת הקובץ ---------- */
const paper = (w, hh) => { const cv = h("canvas"); cv.width = Math.round(w); cv.height = Math.round(hh); const c = cv.getContext("2d", { willReadFrequently: true }); c.fillStyle = "#fff"; c.fillRect(0, 0, cv.width, cv.height); return [cv, c]; };
/* חותכים שוליים ריקים, כדי שהדף יהיה גדול וברור גם בפלאפון. למטה נשאר מקום לכתוב. הכול כחלק מרוחב הדף */
function trim(cv, c, side) {
  const W = cv.width, H = cv.height, D = c.getImageData(0, 0, W, H).data, X = new Uint16Array(W), Y = new Uint16Array(H); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (D[i] * 3 + D[i + 1] * 6 + D[i + 2] < 2050) { X[x]++; Y[y]++; }
  const f = (A, n) => { let a = 0, b = n - 1; while (a < b && A[a] < 2) a++; while (b > a && A[b] < 2) b--; return [a, b + 1]; }, [x0, x1] = f(X, W), [y0, y1] = f(Y, H); if (x1 - x0 < W * .15) return [0, 0, 1, H / W]; const m = W * .035, a = side[0] ? x0 - W * .14 : Math.max(0, x0 - m), b = side[1] ? x1 + W * .14 : Math.min(W, x1 + m), w = b - a, t = Math.max(0, y0 - m), e = Math.min(H, Math.max(y1 + w * .16, t + w * .45)); return [a / W, t / W, w / W, (e - t) / W];
}
/* תרגיל שנגמר ממש בשולי הדף: משאירים לידו יותר מקום לתשובה */
const roomy = async (f) => { const p = await f([0, 0]), L = p.B.some((b) => b.e && b.x < 34 && b.w < 130), R1 = p.B.some((b) => b.e && b.x + b.w > PW - 34 && b.w < 130), q = L || R1 ? await f([L, R1]) : p; q.B.forEach((b) => delete b.e); return q; };
async function readSheet(files) {
  let cut = 0; const P = [], title = clean(String(files[0].name || "").replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "), 60);
  for (const f of files) {
    if (/pdf$/i.test(f.type) || /\.pdf$/i.test(f.name)) {
      const lib = await loadPdf(), doc = await lib.getDocument({ data: new Uint8Array(await f.arrayBuffer()), isEvalSupported: false }).promise, n = Math.min(doc.numPages, 20); if (doc.numPages > 20) cut = doc.numPages;
      for (let i = 1; i <= n; i++) {
        WS.prog = { t: n === 1 ? "קורא את הדף" : `קורא את הדף ${i} מתוך ${n}` }; wsProg(); const pg = await doc.getPage(i), v0 = pg.getViewport({ scale: 1 }), draw = async (k, x, y, w, hh) => { const [cv, c] = paper(w, hh), vp = pg.getViewport({ scale: k, offsetX: -x, offsetY: -y }); await pg.render({ canvasContext: c, viewport: vp }).promise; return [cv, c, vp]; };
        const k0 = 480 / v0.width, [c0, x0] = await draw(k0, 0, 0, 480, v0.height * k0), tc = await pg.getTextContent().catch(() => null);
        P.push(await roomy(async (side) => { const [tx, ty, tw, th] = trim(c0, x0, side), k = PW / (v0.width * tw), [cv, c, vp] = await draw(k, tx * v0.width * k, ty * v0.width * k, PW, th / tw * PW); return sheetPage(cv, c, tc ? tc.items.filter((t) => t.str && t.str.trim()).map((t) => { const m = lib.Util.transform(vp.transform, t.transform), fh = Math.hypot(m[2], m[3]); return { s: t.str, x: m[4], y: m[5] - fh * .82, w: t.width * k, h: fh }; }) : []); }));
      }
    } else if (/^image\//.test(f.type)) {
      const im = new Image(), u = URL.createObjectURL(f); im.src = u; await im.decode(); const k1 = Math.min(1600, im.naturalWidth) / im.naturalWidth, [c0, x0] = paper(im.naturalWidth * k1, im.naturalHeight * k1); x0.drawImage(im, 0, 0, c0.width, c0.height); URL.revokeObjectURL(u); try { straight(c0, x0); whiten(c0, x0); } catch (e) { console.warn(e); }
      P.push(await roomy(async (side) => { const [tx, ty, tw, th] = trim(c0, x0, side), [cv, c] = paper(PW, th / tw * PW), k = PW / (tw * c0.width); c.imageSmoothingQuality = "high"; c.drawImage(c0, -tx * PW / tw, -ty * PW / tw, c0.width * k, c0.height * k); return sheetPage(cv, c, []); }));
    }
  }
  if (!P.length) throw Error("empty"); if (P.length > 3) P.forEach((p, i) => { p.on = i === 0; }); return { title: title || "דף תרגול", P, cut };
}
function sheetPage(cv, c, T) { let B = []; try { B = findBoxes(c.getImageData(0, 0, cv.width, cv.height), T); } catch (e) { console.warn(e); } let q = .82, d = cv.toDataURL("image/jpeg", q); while (d.length > 420000 && q > .4) d = cv.toDataURL("image/jpeg", (q -= .12)); return { w: cv.width, h: cv.height, d, B, on: true }; }
/* ---------- איפה כותבים תשובה ----------
   א. קווים, מסגרות ותאים ריקים בטבלה, מתוך הציור של הדף (עובד גם בצילום).
   ב. תרגילים מתוך הטקסט של ה-PDF: אחרי ״=״, במקום שחסר מספר, ומתחת לקו בתרגיל במאונך. בתרגיל כזה יודעים גם מה התשובה */
/* צילום עקום: מוצאים את הזווית שבה השורות הכי ישרות, ומיישרים */
function skewOf(im) {
  const W = im.width, H = im.height, D = im.data, X = []; for (let y = 4; y < H - 4; y += 2) for (let x = 4; x < W - 4; x += 2) { const i = (y * W + x) * 4, j = ((y - 3) * W + x) * 4; if (D[j + 1] - D[i + 1] > 38) X.push(x, y); } if (X.length < 600) return 0;
  let best = [0, -1]; const st = X.length > 120000 ? 4 : 2; for (let a = -6; a <= 6.01; a += .25) { const t = Math.tan(a * Math.PI / 180), Q = new Uint32Array(H + 2 * 130); let v = 0; for (let i = 0; i < X.length; i += st) { const y = Math.round(X[i + 1] - (X[i] - W / 2) * t) + 130; if (y >= 0 && y < Q.length) Q[y]++; } for (const q of Q) v += q * q; if (v > best[1]) best = [a, v]; } return Math.abs(best[0]) < .3 ? 0 : best[0];
}
function straight(cv, c) { const a = skewOf(c.getImageData(0, 0, cv.width, cv.height)); if (!a) return; const o = h("canvas"); o.width = cv.width; o.height = cv.height; o.getContext("2d").drawImage(cv, 0, 0); c.save(); c.translate(cv.width / 2, cv.height / 2); c.rotate(-a * Math.PI / 180); const k = 1 + Math.abs(Math.sin(a * Math.PI / 180)) * .6; c.scale(k, k); c.drawImage(o, -cv.width / 2, -cv.height / 2); c.restore(); }
/* צילום אפור או עם צל: מבהירים את הנייר, כמו בסורק */
function whiten(cv, c) {
  const W = cv.width, H = cv.height, im = c.getImageData(0, 0, W, H), D = im.data, Z = 40, bw = Math.ceil(W / Z), bh = Math.ceil(H / Z), B = new Float32Array(bw * bh);
  for (let by = 0; by < bh; by++) for (let bx = 0; bx < bw; bx++) { const q = new Uint16Array(64); let n = 0; for (let y = by * Z; y < Math.min(H, by * Z + Z); y += 3) for (let x = bx * Z; x < Math.min(W, bx * Z + Z); x += 3) { const i = (y * W + x) * 4; q[(D[i] * 3 + D[i + 1] * 6 + D[i + 2]) / 10 >> 2]++; n++; } let k = 63, t = 0; while (k > 0 && (t += q[k]) < n * .2) k--; B[by * bw + bx] = k * 4 + 2; }
  const M = B.slice(); for (let y = 0; y < bh; y++) for (let x = 0; x < bw; x++) { let m = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const a = x + i, b = y + j; if (a >= 0 && b >= 0 && a < bw && b < bh) m = Math.max(m, B[b * bw + a]); } M[y * bw + x] = Math.max(70, m); }
  for (let y = 0, i = 0; y < H; y++) { const fy = Math.min(bh - 1, Math.max(0, y / Z - .5)), y0 = fy | 0, y1 = Math.min(bh - 1, y0 + 1), ty = fy - y0; for (let x = 0; x < W; x++, i += 4) { const fx = Math.min(bw - 1, Math.max(0, x / Z - .5)), x0 = fx | 0, x1 = Math.min(bw - 1, x0 + 1), tx = fx - x0, g = 252 / ((M[y0 * bw + x0] * (1 - tx) + M[y0 * bw + x1] * tx) * (1 - ty) + (M[y1 * bw + x0] * (1 - tx) + M[y1 * bw + x1] * tx) * ty); D[i] *= g; D[i + 1] *= g; D[i + 2] *= g; } }
  c.putImageData(im, 0, 0);
}
function findBoxes(im, T) {
  const W = im.width, H = im.height, D = im.data, L = new Uint8Array(W * H), K = new Uint8Array(W * H), Z = 32, bw = Math.ceil(W / Z), M = new Float64Array(bw * Math.ceil(H / Z)), C = new Uint32Array(M.length);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const v = (D[i * 4] * 3 + D[i * 4 + 1] * 6 + D[i * 4 + 2]) / 10, b = (y / Z | 0) * bw + (x / Z | 0); L[i] = v; M[b] += v; C[b]++; }
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const b = (y / Z | 0) * bw + (x / Z | 0); K[i] = L[i] < Math.min(185, M[b] / C[b] * .8) ? 1 : 0; }
  const fill = (x0, x1, y0, y1) => { x0 = Math.max(0, x0 | 0); x1 = Math.min(W, x1 | 0); y0 = Math.max(0, y0 | 0); y1 = Math.min(H, y1 | 0); let n = 0, t = 0; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { t++; n += K[y * W + x]; } return t ? n / t : 0; };
  /* קווים אופקיים: רציפים, ואחר כך מקווקווים או שורת נקודות */
  const G = [], put = (a, b, y) => { const g = G.find((g) => y - g.y2 <= 2 && Math.min(b, g.b) - Math.max(a, g.a) > .3 * Math.min(b - a, g.b - g.a)); if (g) { g.y2 = y; g.a = Math.min(g.a, a); g.b = Math.max(g.b, b); } else G.push({ a, b, y, y2: y }); };
  for (let y = 2; y < H - 2; y++) { let a = -1, gap = 0; for (let x = 0; x <= W; x++) { if (x < W && K[y * W + x]) { if (a < 0) a = x; gap = 0; } else if (a >= 0 && (++gap > 3 || x === W)) { const b = x - gap; if (b - a >= 36) put(a, b, y); a = -1; gap = 0; } } }
  const dot = []; for (let y = 4; y < H - 4; y++) { let a = -1, last = -99, n = 0; const end = () => { if (n >= 6 && last - a >= 40) { const d = dot.find((d) => Math.abs(d.y - y) < 6 && a - d.b < 30 && d.a - last < 30); if (d) { d.a = Math.min(d.a, a); d.b = Math.max(d.b, last); d.y2 = Math.max(d.y2, y); } else dot.push({ a, b: last, y, y2: y, dot: 1 }); } a = -1; n = 0; }; for (let x = 0; x < W; x++) { if (!K[y * W + x]) continue; let e = x; while (e < W && K[y * W + e]) e++; const m = (x + e) >> 1, d = e - x <= 9 && y > 12 && y < H - 9 && !K[(y - 7) * W + m] && !K[(y - 11) * W + m] && !K[(y + 7) * W + m]; if (d && (a < 0 || x - last <= 14)) { if (a < 0) a = x; n++; } else { end(); if (d) { a = x; n = 1; } } last = e; x = e; } end(); }
  dot.filter((d) => d.b - d.a >= 60 && d.y2 - d.y < 7 && fill(d.a, d.b, d.y - 12, d.y - 3) < .02 && fill(d.a, d.b, d.y2 + 3, d.y2 + 11) < .02 && !G.some((g) => Math.abs(g.y - d.y) < 7 && g.a <= d.a + 12 && g.b >= d.b - 12)).forEach((d) => G.push(d));
  const B = []; let edge = false;
  /* כמה ריק מעל הקו. edge = נעצרנו בקו אחר, ולא בטקסט */
  const top = (x0, x1, y) => { let u = y - 3; edge = false; while (u > 2 && y - u < 240) { let n = 0; for (let x = x0; x < x1; x += 2) n += K[u * W + x]; if (n > (x1 - x0) / 2 * .006 + 1) { for (let v = u; v > u - 4 && v > 0; v--) { let c = 0; for (let x = x0; x < x1; x += 2) c += K[v * W + x]; if (c > (x1 - x0) / 2 * .7) edge = true; } break; } u--; } return y - 3 - u; }, col = (x, y0, y1) => { let n = 0; for (let y = y0; y < y1; y++) n += K[y * W + x]; return n / Math.max(1, y1 - y0); };
  for (const g of G) {
    if (g.y2 - g.y > 9 || (!g.dot && fill(g.a, g.b, g.y2 + 2, g.y2 + 9) > .12)) continue; const cut = [g.a]; let vt = 0;   /* ראש של אותיות, לא קו */
    for (let x = g.a; x <= g.b; x++) if (col(x, Math.max(0, g.y - 20), g.y - 3) > .85) { if (x - g.a < 7) { cut[0] = x; vt++; } else if (x - cut[cut.length - 1] > 5) { cut.push(x); vt++; } else cut[cut.length - 1] = x; } if (g.b - cut[cut.length - 1] > 7) cut.push(g.b);
    /* הגבול העליון של טבלה או מסגרת: הקווים האנכיים יורדים ממנו */
    if (!vt && g.y2 < H - 24) { let dn = 0; for (const c of [g.a, g.b]) for (let x = Math.max(0, c - 7); x <= Math.min(W - 1, c + 7); x++) if (col(x, g.y2 + 5, g.y2 + 20) > .9) { dn++; break; } if (dn > 1) continue; }
    for (let i = 0; i + 1 < cut.length; i++) {
      let x0 = cut[i] + 4, x1 = cut[i + 1] - 3; if (x1 - x0 < 28 || (x1 - x0 > 1085 && !vt && !g.dot)) continue; let u = top(x0, x1, g.y);
      if (vt > 1 && u > 200) continue;                 /* מסגרת גדולה, לא משבצת */
      if (vt && !edge && u < 70) continue;         /* תא שכבר כתוב בו משהו */
      if (u < 20 && !vt) { let a = -1, best = null; for (let x = x0; x <= x1; x++) { const e = x < x1 && col(x, Math.max(0, g.y - 24), g.y - 3) === 0; if (e && a < 0) a = x; if (!e && a >= 0) { if (!best || x - a > best[1] - best[0]) best = [a, x]; a = -1; } } if (!best || best[1] - best[0] < 90) continue; [x0, x1] = [best[0] + 6, best[1] - 4]; u = top(x0, x1, g.y); }
      if (u < 20) continue; const hh = vt > 1 && u < 110 ? u - 2 : Math.min(u - 2, 44); B.push({ x: x0, y: g.y - 2 - hh, w: x1 - x0, h: hh, ln: 1, fr: vt > 1 });
    }
  }
  exBoxes(T, B, G, fill, W); if (!T.length) eqBoxes(K, W, H, B, fill);
  /* אותו מקום פעמיים: נשאר מה שיש לו תשובה, או הגדול */
  const O = []; for (const b of B.sort((p, q) => (q.a != null) - (p.a != null) || q.w * q.h - p.w * p.h)) { if (!O.some((z) => Math.min(b.x + b.w, z.x + z.w) - Math.max(b.x, z.x) > .35 * Math.min(b.w, z.w) && Math.min(b.y + b.h, z.y + z.h) - Math.max(b.y, z.y) > .35 * Math.min(b.h, z.h))) O.push(b); }
  return wsSort(O.filter((b) => b.w >= 24 && b.h >= 16).map((b) => ({ x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.w), h: Math.round(b.h), ...(b.a != null ? { a: b.a } : {}), ...(b.e ? { e: 1 } : {}) }))).slice(0, 120);
}
/* בצילום אין טקסט, אז מחפשים את הסימן ״=״ בעצמו: שני קווים קצרים זה מעל זה. המקום לתשובה בצד הריק */
function eqBoxes(K, W, H, B, fill) {
  const R1 = []; for (let y = 6; y < H - 12; y++) for (let x = 6; x < W - 6; x++) { if (!K[y * W + x]) continue; let e = x; while (e < W && K[y * W + e]) e++; const w = e - x; if (w >= 8 && w <= 34) { const g = R1.find((g) => y - g.y2 === 1 && Math.abs(g.a - x) <= 3 && Math.abs(g.b - e) <= 3); if (g) { g.y2 = y; g.a = Math.min(g.a, x); g.b = Math.max(g.b, e); } else R1.push({ a: x, b: e, y, y2: y }); } x = e; }
  const L = R1.filter((g) => g.y2 - g.y <= 5 && fill(g.a - 5, g.a - 1, g.y, g.y2 + 1) < .2 && fill(g.b + 1, g.b + 5, g.y, g.y2 + 1) < .2);
  for (const p of L) {
    const q = L.find((q) => q.y - p.y2 >= 3 && q.y - p.y2 <= 13 && Math.abs(q.a - p.a) <= 4 && Math.abs(q.b - p.b) <= 4); if (!q) continue; const w = p.b - p.a, d = q.y - p.y; if (w / d < 1.1 || w / d > 5 || fill(p.a + 1, p.b - 1, p.y2 + 2, q.y - 1) > .08 || fill(p.a, p.b, p.y - 9, p.y - 2) > .05 || fill(p.a, p.b, q.y2 + 3, q.y2 + 9) > .05) continue;
    const hh = Math.min(60, Math.max(22, w * 2)), c = (p.y + q.y2) / 2, y0 = c - hh * .38, y1 = c + hh * .38, go = (x, s) => { let n = 0; while (x + s * n > 12 && x + s * n < W - 12 && n < 400) { if (fill(x + s * n, x + s * n + 1, y0, y1) > .08) break; n++; } return n; }, rt = go(p.b + 4, 1), lf = go(p.a - 5, -1); const right = rt > lf, free = Math.max(rt, lf); if (Math.min(rt, lf) > hh * 1.3 || free < 46) continue;
    const bw = Math.min(free - 8, Math.max(72, hh * 3.4)), b = { x: right ? p.b + 8 : p.a - 8 - bw, y: c - hh * .78, w: bw, h: hh * 1.5, e: 1 }; if (!B.some((z) => z.ln && Math.min(b.x + b.w, z.x + z.w) - Math.max(b.x, z.x) > 10 && Math.min(b.y + b.h, z.y + z.h) - Math.max(b.y, z.y) > 8)) B.push(b);
  }
}
/* סדר הקריאה: שורה אחרי שורה, מימין לשמאל */
const wsSort = (B) => { const Q = B.slice().sort((a, b) => a.y + a.h / 2 - b.y - b.h / 2), R1 = []; for (const b of Q) { const c = b.y + b.h / 2, r = R1[R1.length - 1]; if (r && Math.abs(r.c - c) < 20) r.L.push(b); else R1.push({ c, L: [b] }); } return R1.flatMap((r) => r.L.sort((a, b) => b.x - a.x)); };
function exBoxes(T, B, G, fill, W) {
  const A = [], lb = B.slice();
  for (const t of T) {
    const s = t.s.replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ""), n = s.length || 1, rtl = /[\u0590-\u05FF]/.test(s), re = /(\d+(?:[.,]\d+)*)|(=)|([+−–\-×*·:÷/xX])|([()])|(_{2,}|…+|\.{3,}|[□▢◻⬜])|(\S)/g; let m;
    while ((m = re.exec(s))) { const a = m.index / n, b = (m.index + m[0].length) / n; A.push({ k: m[1] ? "n" : m[2] ? "=" : m[3] ? "o" : m[4] ? "p" : m[5] ? "b" : "t", s: m[0], x0: t.x + t.w * (rtl ? 1 - b : a), x1: t.x + t.w * (rtl ? 1 - a : b), c: t.y + t.h / 2, h: t.h }); }
  }
  /* שורות, ובתוכן קטעים של תרגיל אחד */
  const rows = []; for (const t of A.sort((p, q) => p.c - q.c)) { const r = rows.find((r) => Math.abs(r.c - t.c) < .5 * Math.max(8, Math.min(r.h, t.h))); if (r) r.L.push(t); else rows.push({ c: t.c, h: t.h, L: [t] }); }
  for (const r of rows) {
    if (!r.L.some((t) => t.k === "=")) continue; const hh = Math.max(...r.L.filter((t) => t.k === "=" || t.k === "n").map((t) => t.h)), X = r.L.filter((t) => t.k !== "b" || !lb.some((b) => b.x < t.x1 && b.x + b.w > t.x0 && Math.abs(b.y + b.h - r.c) < hh * 1.4));
    lb.filter((b) => b.y < r.c + hh * .4 && b.y + b.h > r.c - hh * .2 && b.y + b.h < r.c + hh * 1.5).forEach((b) => X.push({ k: "b", x0: b.x, x1: b.x + b.w, h: hh, box: b })); X.sort((p, q) => p.x0 - q.x0);
    X.forEach((t, i) => { if (/[xX]/.test(t.s || "") && !(X[i - 1] && /[np]/.test(X[i - 1].k) && X[i + 1] && /[npb]/.test(X[i + 1].k))) t.k = "t"; });
    const Sg = [[]]; X.forEach((t, i) => { const c = Sg[Sg.length - 1], p = c[c.length - 1]; if (t.k === "t") { Sg.push([]); return; } if (p && t.x0 - p.x1 > 2.4 * hh) Sg.push([t]); else c.push(t); });
    for (const s of Sg) {
      const e = s.findIndex((t) => t.k === "="); if (e < 0 || s.filter((t) => t.k === "=").length > 1) continue; const bl = s.filter((t) => t.k === "b"), lf = s.slice(0, e), rt = s.slice(e + 1), q = s[e]; let b = null, ways;
      if (bl.length === 1) { b = bl[0].box || { x: bl[0].x0 - 2, y: r.c - hh * .8, w: Math.max(34, bl[0].x1 - bl[0].x0 + 4), h: hh * 1.5 }; if (!bl[0].box) B.push(b); else if (!b.fr) { const n = Math.min(b.h, Math.max(30, hh * 1.55)); b.y += b.h - n; b.h = n; } ways = rt.length === 1 && rt[0] === bl[0] ? ["l"] : lf.length === 1 && lf[0] === bl[0] ? ["r", "l"] : ["l", "r"]; }
      else if (!bl.length && (lf.length > 0) !== (rt.length > 0)) {
        const right = lf.length > 0, N1 = X.filter((t) => (right ? t.x0 > q.x1 - 2 && t !== q : t.x1 < q.x0 + 2 && t !== q)).map((t) => (right ? t.x0 : t.x1)), lim = right ? Math.min(W - 20, ...N1) : Math.max(20, ...N1), free = right ? lim - q.x1 : q.x0 - lim; if (free < 34) continue;
        const w = Math.min(free - 12, Math.max(72, hh * 3.8)), x = right ? q.x1 + 6 : q.x0 - 6 - w; if (fill(x + 2, x + Math.min(w, 46), r.c - hh * .4, r.c + hh * .4) > .05 && fill(x + w - Math.min(w, 46), x + w - 2, r.c - hh * .4, r.c + hh * .4) > .05) continue;
        b = { x, y: r.c - hh * .85, w, h: hh * 1.6, e: 1 }; B.push(b); ways = right ? ["l"] : ["r", "l"]; s.splice(right ? s.length : 0, 0, { k: "b" });
      } else continue;
      if (b.a == null) { const v = solveWays(s, ways); if (v != null) b.a = v; }
    }
  }
  /* תרגיל במאונך: קו קצר, מעליו מספרים ופעולה, ומתחתיו ריק */
  for (const g of G) {
    if (g.b - g.a > 300 || g.y2 - g.y > 6) continue; const up = A.filter((t) => /[no]/.test(t.k) && (t.x0 + t.x1) / 2 > g.a - 34 && (t.x0 + t.x1) / 2 < g.b + 34 && t.c < g.y && t.c > g.y - t.h * 4.6), nums = up.filter((t) => t.k === "n" && (t.x0 + t.x1) / 2 > g.a - 4 && (t.x0 + t.x1) / 2 < g.b + 4).sort((p, q) => p.c - q.c), op = up.filter((t) => t.k === "o"); if (nums.length < 2 || !op.length || g.y - nums[nums.length - 1].c > nums[0].h * 1.5) continue;
    if (nums.some((t, i) => i && t.c - nums[i - 1].c < t.h * .6)) continue; const hh = nums[0].h; if (fill(g.a, g.b, g.y2 + 3, g.y2 + 3 + hh * 1.2) > .02) continue; const o = op[op.length - 1].s, V = nums.map((t) => numOf(t.s)); let a = null; if (V.every((v) => v != null)) { if (o === "+") a = V.reduce((x, y) => x + y, 0); else if (V.length === 2 && /[−–-]/.test(o)) a = V[0] - V[1]; else if (V.length === 2 && /[×xX*·]/.test(o)) a = V[0] * V[1]; }
    const w = Math.max(g.b - g.a, 60); B.push({ x: (g.a + g.b) / 2 - w / 2, y: g.y2 + 4, w, h: hh * 1.6, ...(a != null ? { a: +a.toFixed(6) } : {}) });
  }
}
const numOf = (s) => { const t = /^\d{1,3}(,\d{3})+(\.\d+)?$/.test(s) ? s.replace(/,/g, "") : s; return /^\d+(\.\d+)?$/.test(t) ? +t : null; };
/* l = קוראים משמאל לימין, r = מימין לשמאל. אם שתי הקריאות אפשריות ושונות, לא מנחשים */
function solveWays(s, ways) {
  const one = (w, sw) => { let L = s.slice(); if (w === "r") { L.reverse(); if (sw) L = L.map((t) => (t.k === "p" ? { ...t, s: t.s === "(" ? ")" : "(" } : t)); } let x = ""; for (const t of L) { if (t.k === "b") x += "#"; else if (t.k === "n") { const v = numOf(t.s); if (v == null) return null; x += (/[\d)#]$/.test(x) ? "@" : "") + v; } else if (t.k === "o") x += /[−–-]/.test(t.s) ? "-" : /[:÷/]/.test(t.s) ? "/" : t.s === "+" ? "+" : "*"; else x += t.s; } x = x.replace(/^\(?\d{1,2}\)@?(?=[\d(#])/, ""); return /@/.test(x) ? null : solveEq(x); }, V = ways.map((w) => one(w, 1) ?? one(w, 0)), ok = (v) => v != null && v >= 0 && Number.isInteger(v);
  if (V.length === 1) return V[0]; if (V[0] != null && V[0] === V[1]) return V[0]; const g = V.filter(ok); return g.length === 1 ? g[0] : V.filter((v) => v != null).length === 1 && V[0] != null ? V[0] : null;
}
function calcS(s) { let i = 0; const num = () => { if (s[i] === "-") { i++; return -num(); } if (s[i] === "(") { i++; const v = sum(); if (s[i++] !== ")") throw 0; return v; } const m = /^\d+(\.\d+)?/.exec(s.slice(i)); if (!m) throw 0; i += m[0].length; return +m[0]; }, mul = () => { let v = num(); while (s[i] === "*" || s[i] === "/") { const o = s[i++], w = num(); v = o === "*" ? v * w : v / w; } return v; }, sum = () => { let v = mul(); while (s[i] === "+" || s[i] === "-") { const o = s[i++], w = mul(); v = o === "+" ? v + w : v - w; } return v; }; try { const v = sum(); return i === s.length && isFinite(v) ? v : null; } catch { return null; } }
function solveEq(x) {
  const P2 = x.split("="); if (P2.length !== 2 || (x.match(/#/g) || []).length !== 1 || !/[+\-*/]/.test(x)) return null; const [a, b] = P2, fin = (v) => (v != null && Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-6 ? Math.round(v * 1000) / 1000 : null);
  if (b === "#") return fin(calcS(a)); if (a === "#") return fin(calcS(b)); const f = (n) => { const u = calcS(a.replace("#", `(${n})`)), w = calcS(b.replace("#", `(${n})`)); return u == null || w == null ? null : u - w; };
  const f1 = f(1), f2 = f(2), f3 = f(3); if (f1 == null || f2 == null || f3 == null) return null; if (Math.abs(f3 - f2 - (f2 - f1)) < 1e-9 && Math.abs(f2 - f1) > 1e-12) { const n = fin(1 - f1 / (f2 - f1)); return n != null && Math.abs(f(n) ?? 1) < 1e-6 ? n : null; }
  for (let n = 1; n <= 1000; n++) if (Math.abs(f(n) ?? 1) < 1e-9) return n; return null;
}
/* מה שהילד כתב, כמספר: גם שבר וגם מספר מעורב */
const wsNum = (v) => { const t = String(v ?? "").replace(/[\u200e\u200f]/g, "").replace(/^=\s*/, "").trim(), f = /^(-?)(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(t); return f ? (f[1] ? -1 : 1) * ((+f[2] || 0) + +f[3] / +f[4]) : parseNum(t); };
const wsOk = (b, v) => { if (b.a == null || !String(v ?? "").trim()) return null; const x = wsNum(v); return x != null && Math.abs(x - b.a) < (Number.isInteger(b.a) ? 1e-9 : .0006); };
/* מה מסומן: קודם הסימון של המורה, ואם אין, הבדיקה של האפליקציה (1 נכון, 0 לא נכון) */
const wsMark = (st, r, k) => { const m = (r.m || {})[k]; if (m === 0 || m === 1) return m; const a = wsOk(st.B[k], (r.v || {})[k]); return a == null ? null : a ? 1 : 0; };
const wsScore = (st, r) => { let y = 0, n = 0, f = 0, c = 0; st.B.forEach((b, k) => { if (b.off) return; const v = String((r.v || {})[k] ?? "").trim(); if (v) f++; if (!b.u) c++; const a = v ? wsMark(st, r, k) : null; if (a != null) { n++; y += a; } }); return { y, n, f, c }; };

/* ---------- הפעולות ---------- */
function wsReduce(s, st, r, role, a, at) {
  const on = at && st.k === "sheet", b = on && st.B[a.b];
  if (a.type === "wsv") { if (!b || b.off) return; r.v = r.v || {}; r.v[a.b] = String(a.v ?? "").slice(0, 300); r.c = a.b; if (r.m && r.m[a.b] != null) delete r.m[a.b]; return "quiet"; }
  if (a.type === "wsadd") { const P1 = on && st.P[a.p]; if (!P1 || st.B.length >= 220) return; const w = role === "h" ? 120 : 190, hh = 42, e = st.B.findIndex((x, k) => x.u === role && !x.off && !String((r.v || {})[k] ?? "").trim()), n = { x: Math.round(Math.min(P1[0] - w, Math.max(0, +a.x - w / 2))), y: Math.round(Math.min(P1[1] - hh, Math.max(0, +a.y - hh / 2))), w, h: hh, p: a.p, u: role }; if (role === "g" && e >= 0) st.B[e] = n; else st.B.push(n); return; }
  if (a.type === "wsoff") { if (b && !b.off && (role === "h" || b.u === "g") && !String((r.v || {})[a.b] ?? "").trim()) b.off = 1; return; }
  if (role !== "h") return;
  if (a.type === "wsm") { if (!b) return; r.m = r.m || {}; r.m[a.b] = a.v === 1 || a.v === 0 ? a.v : null; if (a.v === 0) (r.w = r.w || {})[a.b] = (r.v || {})[a.b] || ""; return; }
  if (a.type === "wsall") { if (on) st.B.forEach((x, k) => { const v = (r.v || {})[k], z = x.off || (r.m || {})[k] != null ? null : wsOk(x, v); if (z == null) return; (r.m = r.m || {})[k] = z ? 1 : 0; if (!z) (r.w = r.w || {})[k] = v; }); return; }
  if (a.type === "wsend") { if (on) { r.done = true; advance(s); } return; }
  if (a.type === "board") { s.bd = a.v ? 1 : 0; return; }
  if (a.type === "sheet") { const w = a.ws; if (s.screen !== "run" || st.k === "meet" || !w || !Array.isArray(w.P) || !w.P.length) return; const back = st.k === "it" || st.k === "teach" ? { t: st.t } : st.back || null; if (st.k === "sheet") r.done = true; jump(s, st, r); s.plan.push({ k: "sheet", id: String(w.id), title: clean(w.title, 60), P: w.P, B: w.B || [], back }); s.i++; enter(s); return; }
}
const WSA = new Set(["wsv", "wsadd", "wsoff", "wsm", "wsall", "wsend", "board", "sheet"]);

/* ---------- שליחה לילד, בחתיכות, עם אישור על כל אחת ---------- */
const wsKeep = (id, I) => { WS.img[id] = I; idb.set("img:" + id, I); };
const wsImgs = async (id) => WS.img[id] || (WS.img[id] = (await idb.get("img:" + id)) || undefined);
let wsQ = Promise.resolve();
const wsPush = (id, I) => { const p = wsQ.then(() => wsPush1(id, I)); wsQ = p.catch(() => {}); return p; };
const wsPush1 = (id, I) => new Promise((ok, no) => {
  const Z = net.conn && net.conn.relay ? 24000 : 48000, Q = []; I.forEach((d, p) => { if (!d) return; const n = Math.ceil(d.length / Z); for (let i = 0; i < n; i++) Q.push({ t: "img", id, p, i, n, d: d.slice(i * Z, (i + 1) * Z) }); });
  const out = new Map(), done = new Set(); let next = 0, bad = 0, tm = 0; const stop = (f, x) => { clearInterval(tm); WS.ack = null; WS.prog = null; f(x); }, pump = () => { while (next < Q.length && out.size < 4) { net.send(Q[next]); out.set(next, Date.now()); next++; } };
  if (!Q.length) return ok(); WS.prog = { t: "שולח לילד", f: 0 };
  tm = setInterval(() => { if (link !== "on") { if (++bad > 30) stop(no, Error("link")); return; } for (const [k, t] of out) if (Date.now() - t > 6000) { net.send(Q[k]); out.set(k, Date.now()); if (++bad > 40) return stop(no, Error("slow")); } }, 1000);
  WS.ack = (m) => { const k = m.id === id ? Q.findIndex((q) => q.p === m.p && q.i === m.i) : -1; if (k < 0 || done.has(k)) return; done.add(k); out.delete(k); bad = 0; WS.prog = { t: "שולח לילד", f: done.size / Q.length }; wsProg(); if (done.size === Q.length) stop(ok); else pump(); }; pump();
});
const wsProg = () => { const e = $(".wsp"); if (e && WS.prog) e.textContent = `${WS.prog.t}${WS.prog.f != null ? `, ${Math.round(WS.prog.f * 100)}%` : "…"}`; };
/* הודעות בין המכשירים: חתיכות של דף, אישור, ציור, ובקשה למה שחסר. מחזיר true אם ההודעה טופלה */
function wsMsg(m, reply) {
  if (m.t === "img") { reply({ t: "got", id: m.id, p: m.p, i: m.i }); const I = (WS.img[m.id] = WS.img[m.id] || []); if (I[m.p] || !(m.p >= 0 && m.p < 20)) return true; const A = (WS.part[m.id] = WS.part[m.id] || {}), a = (A[m.p] = A[m.p] || {}); a[m.i] = String(m.d || ""); if (Object.keys(a).length === m.n) { const d = Array.from({ length: m.n }, (_, i) => a[i]).join(""); delete A[m.p]; if (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(d)) { I[m.p] = d; idb.set("img:" + m.id, I); const st = S && S.plan && S.plan[S.i]; if (st && st.id === m.id) render(); } } return true; }
  if (m.t === "got") { if (WS.ack) WS.ack(m); return true; }
  if (m.t === "need") { wsImgs(m.id).then((I) => { if (I && !WS.ack) wsPush(m.id, I).catch(() => {}); }); return true; }
  if (m.t === "ink") { inkTake(m); return true; }
  if (m.t === "inkq") { inkLoad(m.id).then((L) => { if (L.length) reply({ t: "inkall", id: m.id, L }); }); return true; }
  if (m.t === "inkall") { const L = inkOf(m.id); (Array.isArray(m.L) ? m.L : []).forEach((s) => { if (s && s.n && !L.some((x) => x.n === s.n)) L.push(s); }); inkSave(m.id); inkDraw(m.id); return true; }
  return false;
}
/* התחברנו מחדש: משלימים ציורים שהלכו לאיבוד */
const wsBack = () => { const X = [S && S.plan && S.plan[S.i] && S.plan[S.i].k === "sheet" && S.plan[S.i].id, bdOn() && bdSt().id].filter(Boolean); X.forEach((id) => { net.send({ t: "inkq", id }); ["g", "h"].forEach((me) => { const R1 = WS.R[id + "/" + me]; if (R1) R1.ask = 0; }); }); };
/* ---------- ציור וטקסט חופשי ---------- */
const INKC = { g: "#0F6FC4", h: "#D9482B" };
const inkOf = (id) => WS.ink[id] || (WS.ink[id] = []);
const inkLoad = async (id) => { if (!(WS.ink[id] || []).length) { const L = await idb.get("ink:" + id); if (L && L.length && !inkOf(id).length) WS.ink[id] = L; } return inkOf(id); };
function inkTake(m) {
  const L = inkOf(m.id), s = m.s || {}, c = s.c === "h" ? "h" : "g", i = L.findIndex((x) => x.n === (m.undo || s.n));
  if (m.clr) WS.ink[m.id] = []; else if (m.undo) { if (i >= 0) L.splice(i, 1); }
  else if (typeof s.t === "string") { const x = { n: String(s.n), p: +s.p || 0, c, x: +s.x || 0, y: +s.y || 0, t: s.t.slice(0, 200) }; if (i >= 0) L[i] = x; else L.push(x); if (!x.t) L.splice(L.indexOf(x), 1); }
  else if (Array.isArray(s.q)) { let o = L[i]; if (!o) L.push((o = { n: String(s.n), p: +s.p || 0, c, e: s.e ? 1 : 0, q: [] })); if (o.q && o.q.length < 8000) o.q.push(...s.q.slice(0, 2000).map(Number)); }
  inkSave(m.id); inkDraw(m.id, m.clr || m.undo ? null : +s.p || 0);
}
const inkPut = (id, s) => { inkTake({ id, s }); net.send({ t: "ink", id, s }); };
const inkT = {}; const inkSave = (id) => { clearTimeout(inkT[id]); inkT[id] = setTimeout(() => idb.set("ink:" + id, WS.ink[id] || []), 1200); };
function inkPaint(c, W, L) {
  c.lineCap = c.lineJoin = "round"; const k = W / 1000;
  for (const s of L) {
    if (s.t != null) { if (s.n === WS.edit) continue; c.fillStyle = INKC[s.c]; c.textAlign = "center"; c.textBaseline = "middle"; c.direction = HEB.test(s.t) ? "rtl" : "ltr"; c.font = `600 ${30 * k}px "Rubik Variable",Rubik,Arial,sans-serif`; c.fillText(s.t, s.x * k, s.y * k); continue; }
    c.globalCompositeOperation = s.e ? "destination-out" : "source-over"; c.strokeStyle = INKC[s.c]; c.lineWidth = (s.e ? 34 : 4.4) * k; c.beginPath(); for (let i = 0; i < s.q.length; i += 2) c[i ? "lineTo" : "moveTo"](s.q[i] * k, s.q[i + 1] * k); if (s.q.length === 2) c.lineTo(s.q[0] * k + .1, s.q[1] * k); c.stroke(); c.globalCompositeOperation = "source-over";
  }
}
function inkDraw(id, p) {
  ["g", "h"].forEach((me) => { const R1 = WS.R[id + "/" + me]; if (!R1) return; R1.pg.forEach((g, i) => { if ((p != null && i !== p) || g.raf) return; g.raf = requestAnimationFrame(() => { g.raf = 0; const cv = g.cv, L = inkOf(id).filter((s) => s.p === i); if (!L.length) { if (cv.width > 1) { cv.width = 1; cv.height = 1; } return; } const k = Math.min(1.75, devicePixelRatio || 1), w = Math.round((g.el.clientWidth || 800) * k), hh = Math.round(w * g.h / g.w); if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; } const c = cv.getContext("2d"); c.clearRect(0, 0, w, hh); inkPaint(c, w, L); }); }); });
}
addEventListener("resize", () => Object.keys(WS.R).forEach((k) => inkDraw(k.split("/")[0])));
const inkUndo = (id, me) => { const L = inkOf(id), x = [...L].reverse().find((s) => s.c === me); if (x) { inkTake({ id, undo: x.n }); net.send({ t: "ink", id, undo: x.n }); } };
const inkClear = (id) => { inkTake({ id, clr: 1 }); net.send({ t: "ink", id, clr: 1 }); };

/* ---------- הדף על המסך: אותו ציור אצל שניהם ---------- */
const wsSide = (st, me) => (st.bg ? "b" : me), wsTool = (st, me) => WS.t[wsSide(st, me)];
function wsMake(st, me, ro, key, sg) {
  Object.keys(WS.R).forEach((k) => { if (k !== key && !WS.R[k].el.isConnected) delete WS.R[k]; });
  const R1 = (WS.R[key] = { sg, me, ro, st, pg: [], el: h("div.wsh"), ask: 0, dirty: true }), id = st.id, go = (a) => (me === "h" ? tact : act)(a);
  st.P.forEach(([w, hh], p) => {
    const im = st.bg ? h("div.gr") : h("img", { alt: `דף ${p + 1}`, draggable: "false" }), cv = h("canvas", { width: 1, height: 1 }), el = h("div.wpg", { style: `aspect-ratio:${w}/${hh}` }, im, cv), g = { w, h: hh, el, im, cv, bx: {} }; R1.pg.push(g); R1.el.append(el); if (ro) return;
    let s = null, sent = 0, lt = 0; const at = (e) => { const q = el.getBoundingClientRect(); return [Math.round((e.clientX - q.left) / q.width * 1000), Math.round((e.clientY - q.top) / q.width * 1000)]; }, push = () => { if (!s || sent >= s.q.length) return; net.send({ t: "ink", id, s: { n: s.n, p, c: me, e: s.e, q: s.q.slice(sent) } }); sent = s.q.length; lt = Date.now(); };
    el.addEventListener("pointerdown", (e) => { const t = wsTool(R1.st, me); if ((t !== "pen" && t !== "rub") || e.button || s) return; e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch {} WS.busy = Date.now(); s = { n: me + wsId(""), p, c: me, e: t === "rub" ? 1 : 0, q: at(e), id: e.pointerId }; sent = 0; inkOf(id).push(s); inkDraw(id, p); });
    el.addEventListener("pointermove", (e) => { if (!s || e.pointerId !== s.id) return; WS.busy = Date.now(); const [x, y] = at(e), n = s.q.length; if (Math.hypot(x - s.q[n - 2], y - s.q[n - 1]) >= 2) s.q.push(x, y); inkDraw(id, p); if (Date.now() - lt > 120) push(); });
    for (const n of ["pointerup", "pointercancel"]) el.addEventListener(n, (e) => { if (!s || e.pointerId !== s.id) return; push(); delete s.id; s = null; WS.busy = 0; inkSave(id); });
    el.addEventListener("click", (e) => { const t = wsTool(R1.st, me), on = e.target.closest(".wb"), [x, y] = at(e); if (t === "text") return wsText(id, g, p, me, x, y); if (on && t !== "add") return; if (t === "add") { const k = on ? +on.dataset.b : -1; return go(k >= 0 ? { type: "wsoff", i: S.i, b: k } : { type: "wsadd", i: S.i, p, x: x * w / 1000, y: y * w / 1000 }); } if (t === "type") { go({ type: "wsadd", i: S.i, p, x: x * w / 1000, y: y * w / 1000 }); const k = R1.st.B.findIndex((b, j) => b.u === "g" && !b.off && !((S.r[S.i] || {}).v || {})[j]); if (k >= 0 && g.bx[k]) g.bx[k].focus({ preventScroll: true }); } });
  });
  inkLoad(id).then(() => { inkDraw(id); if (!ro) net.send({ t: "inkq", id }); }); return R1;
}
/* כתיבה חופשית על הדף או על הלוח. הצד השני רואה תוך כדי */
function wsText(id, g, p, me, x, y) {
  const old = $("#wtx"); if (old) old.blur(); const n = me + wsId(""), put = (t) => inkPut(id, { n, p, c: me, x, y, t }); let tm = 0;
  const i = h("input#wtx", { "data-k": n, dir: "auto", autocomplete: "off", spellcheck: "false", maxlength: 120, "aria-label": "לכתוב על הדף", style: `left:${x / 10}%;top:${y / (g.h / g.w * 1000) * 100}%;color:${INKC[me]}`, oninput: () => { clearTimeout(tm); tm = setTimeout(() => put(i.value), 160); }, onkeydown: (e) => { if (e.key === "Enter" || e.key === "Escape") i.blur(); }, onblur: () => setTimeout(() => { if (i.isConnected && document.activeElement === i) return; if (i.dead) return; i.dead = 1; clearTimeout(tm); if (WS.edit === n) WS.edit = null; i.remove(); put(i.value.trim()); inkDraw(id, p); }, 60) });
  WS.edit = n; g.el.append(i); i.focus({ preventScroll: true });
}
function wsView(st, r, me, ro) {
  const id = st.id, key = id + "/" + me, sg = st.P.map((p) => p.join("x")).join() + !!ro, R1 = WS.R[key] && WS.R[key].sg === sg ? WS.R[key] : wsMake(st, me, ro, key, sg); R1.st = st;
  if (!st.bg && R1.dirty) { const I = WS.img[id]; R1.pg.forEach((g, i) => { if (I && I[i] && g.im.getAttribute("src") !== I[i]) g.im.src = I[i]; }); R1.dirty = !I || R1.pg.some((_, i) => !I[i]); if (R1.dirty && !R1.wait) { R1.wait = 1; wsImgs(id).then((I1) => { R1.wait = 0; if (I1 && R1.pg.every((_, i) => I1[i])) { wsView(st, r, me, ro); if (me === "g") { const w = $(".wswait"); if (w) w.remove(); } } else if (!ro && Date.now() - R1.ask > 7000) { R1.ask = Date.now(); net.send({ t: "need", id }); setTimeout(() => { if (R1.dirty && R1.el.isConnected) wsView(R1.st, r, me, ro); }, 7200); } }); } }
  R1.el.dataset.tool = ro ? "" : wsTool(st, me); R1.el.style.width = ro || WS.z === 1 ? "" : WS.z * 100 + "%"; const V = r.v || {};
  st.B.forEach((b, k) => {
    const g = R1.pg[b.p]; if (!g) return; let e = g.bx[k]; if (b.off) { if (e) { e.remove(); delete g.bx[k]; } return; } const v = String(V[k] ?? "");
    if (!e) {
      const sz = `--f:${Math.min(3.3, Math.max(1.7, b.h * .62 / g.w * 100)).toFixed(2)}cqw`;
      e = g.bx[k] = me === "g" && !ro ? h("input.wb", { id: `w${id}-${k}`, "data-k": id, "data-b": k, autocomplete: "off", autocapitalize: "off", spellcheck: "false", maxlength: 300, dir: "auto", inputmode: b.a != null ? "decimal" : null, style: sz, oninput: (x) => { act({ type: "wsv", i: S.i, b: k, v: x.target.value }); wsLook(x.target, R1.st, S.r[S.i] || {}, k, me); }, onkeydown: (x) => { if (x.key === "Enter") { const A = [...R1.el.querySelectorAll("input.wb")].sort((p, q) => p.dataset.b - q.dataset.b), n = A[A.indexOf(x.target) + 1]; if (n) n.focus(); } }, onblur: (x) => { if (b.u === "g" && !x.target.value.trim()) setTimeout(() => { if (document.activeElement !== x.target && !x.target.value.trim() && S && S.plan[S.i].id === id && !st.B[k].off) act({ type: "wsoff", i: S.i, b: k }); }, 250); } })
        : h(ro ? "span.wb" : "button.wb", { type: ro ? null : "button", dir: "auto", "data-b": k, style: sz, onclick: ro ? null : () => { if (wsTool(R1.st, me) !== "mark") return; const r1 = S.r[S.i] || {}, v1 = (r1.v || {})[k]; if (!String(v1 ?? "").trim()) return; const m = (r1.m || {})[k] ?? null, au = wsOk(R1.st.B[k], v1), f = au === false ? 0 : 1; tact({ type: "wsm", i: S.i, b: k, v: m == null ? f : m === f ? 1 - f : null }); } });
      const nx = Object.keys(g.bx).map(Number).filter((j) => j > k).sort((p, q) => p - q)[0]; g.el.insertBefore(e, nx != null ? g.bx[nx] : g.cv);
    }
    Object.assign(e.style, { left: b.x / g.w * 100 + "%", top: b.y / g.h * 100 + "%", width: b.w / g.w * 100 + "%", height: b.h / g.h * 100 + "%" });
    if (e.tagName === "INPUT") { if (document.activeElement !== e && e.value !== v) e.value = v; } else if (e.textContent !== v) e.textContent = v; wsLook(e, st, r, k, me, ro);
  });
  inkDraw(id); return R1.el;
}
function wsLook(e, st, r, k, me, ro) {
  const b = st.B[k], t = String((r.v || {})[k] ?? ""), m = !t.trim() ? null : me === "g" && !ro ? (r.m || {})[k] ?? null : wsMark(st, r, k), n = [...t].length; e.style.setProperty("--k", n ? Math.min(1, Math.max(.4, b.w * .96 / (n * b.h * .345))).toFixed(3) : 1);
  const sn = (r.m || {})[k] != null || ro; e.classList.toggle("y", m === 1 && sn); e.classList.toggle("n", m === 0 && sn); e.classList.toggle("ay", m === 1 && !sn); e.classList.toggle("an", m === 0 && !sn); e.classList.toggle("fr", !!b.u); e.classList.toggle("now", me === "h" && !ro && r.c === k && !!t); e.setAttribute("aria-label", `תשובה ${k + 1}${t && me === "h" ? ": " + t : ""}${m === 1 ? ", נכון" : m === 0 ? ", לא נכון" : ""}`);
}
/* הילד כותב, והמסך של המורה מתעדכן במקום, בלי לצייר הכול מחדש */
const ansN = (n) => (n === 1 ? "תשובה אחת" : `${n} תשובות`), okN = (z) => (z.n === 1 ? (z.y ? "היא נכונה" : "היא לא נכונה") : `${z.y} מתוך ${z.n} שנבדקו נכונות`);
const wsHead = (st, r) => { const z = wsScore(st, r); return `${z.f ? `כתב ${ansN(z.f)}${z.c ? `, ובדף יש ${z.c} מקומות` : ""}` : "עוד לא התחיל לכתוב"}${z.n ? `. ${z.f > 1 && z.n === 1 ? `תשובה אחת נבדקה, ו${okN(z)}` : okN(z)}` : ""}.`; };
function wsLive(i) { const st = S.plan[S.i]; if (i !== S.i || st.k !== "sheet" || page || S.paused) return false; const R1 = WS.R[st.id + "/h"]; if (!R1 || !R1.el.isConnected) return false; const r = S.r[i] || {}; wsView(st, r, "h"); const e = $(".wshead"); if (e) e.textContent = wsHead(st, r); wsStoreT(S.name, st, r); return true; }
const TOOLS = { g: [["type", "לכתוב"], ["pen", "לצייר"], ["rub", "למחוק"]], h: [["mark", "לסמן"], ["add", "מקום לתשובה"], ["text", "לכתוב"], ["pen", "לצייר"], ["rub", "למחוק"]], b: [["pen", "לצייר"], ["text", "לכתוב"], ["rub", "למחוק"]] };
const wsTools = (me, st) => { const k = wsSide(st, me); return h("div.wtl", { role: "toolbar", "aria-label": "כלים" }, TOOLS[k].map(([v, t]) => btn(t, () => { WS.t[k] = v; render(); }, "chip", { "aria-pressed": String(WS.t[k] === v) })), btn("ביטול", () => inkUndo(st.id, me), "chip", { "aria-label": "לבטל את הציור האחרון" }), btn(sure === "ink" ? "בטוח?" : "לנקות", () => arm("ink", () => { inkClear(st.id); render(); }), "chip", { "aria-label": "לנקות את כל הציורים" }), btn(WS.z === 1 ? "להגדיל" : "להקטין", () => { WS.z = WS.z === 1 ? 2 : 1; render(); }, "chip")); };
const wsPan = (st, r, me, ro) => { const k = st.id + me, o = $(`.wsz[data-z="${k}"]`), x = o ? [o.scrollLeft, o.scrollTop] : null, d = h("div.wsz", { "data-z": k }, wsView(st, r, me, ro)); if (x) requestAnimationFrame(() => { d.scrollLeft = x[0]; d.scrollTop = x[1]; }); return d; };
/* הלוח: נפתח ליד התרגיל, ולכל תרגיל לוח נקי */
const bdOn = () => !!(S && S.bd && S.screen === "run" && !S.paused && ["it", "teach", "choose", "end", "sheet"].includes(S.plan[S.i].k));
const bdSt = () => ({ id: `b${S.id}-${S.i}`, bg: 1, P: [[1000, 700]], B: [] });
const bdBox = (me) => { const st = bdSt(); return h("section.bd", {}, h("div.wsb", {}, h("h2", {}, "לוח"), me === "h" && btn("לסגור את הלוח", () => tact({ type: "board", v: 0 }), "link")), wsTools(me, st), wsPan(st, {}, me)); };
/* הילד */
const vSheetKid = (st, r) => h("main.wsm", {}, h("div.wsb", {}, h("h1", {}, st.title)), wsTools("g", st), !(WS.img[st.id] || []).filter(Boolean).length && h("p.wait.wswait", { role: "status" }, "הדף בדרך אליך…"), WS.t.g === "type" && h("p.note", {}, "כותבים במקומות המסומנים. אפשר גם ללחוץ בכל מקום אחר בדף ולכתוב שם."), wsPan(st, r, "g"));
/* המורה בזמן השיעור */
const WSH = { mark: "ירוק ואדום דק: בדיקה של האפליקציה, הילד לא רואה. לחיצה על תשובה מראה לילד אם היא נכונה.", add: "לחיצה על הדף מוסיפה מקום לתשובה. לחיצה על מקום ריק מורידה אותו.", text: "לוחצים על הדף וכותבים. הילד רואה מיד.", pen: "מציירים על הדף. הילד רואה מיד.", rub: "עוברים על מה שרוצים למחוק." };
function wsPanel(st, r) { wsStoreT(S.name, st, r); return [h("h1", {}, st.title), h("p.note.wshead", {}, wsHead(st, r)), mode === "desk" ? h("p.note", {}, "הציור והכתיבה במסך של הילד. כאן רק מסמנים תשובות.") : [wsTools("h", st), h("p.note", {}, WSH[WS.t.h])], wsPan(st, r, "h"), st.B.some((b) => b.a != null) && btn("להראות לילד מה נכון ומה לא", () => tact({ type: "wsall", i: S.i }), "second"), WS.prog && h("p.note.wsp", { role: "status" }, WS.prog.t), btn("לסיים את הדף", () => { wsStore(S.name, st, r); tact({ type: "wsend", i: S.i }); }, "primary")]; }

/* ---------- נשמר במכשיר של המורה: דפים שהילד מילא, ודפים שהוכנו מראש ---------- */
const disL = (k) => disk.get(k) || [], wsDrop = (L, k0) => L.forEach((z) => k0.forEach((k) => idb.del(k + z.id)));
function wsStore(name, st, r) { if (!Object.values(r.v || {}).some((v) => String(v).trim()) && !inkOf(st.id).length) return; const { back, k, ...d } = st; idb.set("doc:" + st.id, { id: st.id, name, at: Date.now(), title: st.title, st: clone(d), r: clone({ v: r.v || {}, m: r.m || {}, w: r.w || {} }) }); const L = disL("derech-docs"), old = L.find((z) => z.id === st.id), N1 = [{ id: st.id, name, at: old ? old.at : Date.now(), title: st.title, ...wsScore(st, r) }, ...L.filter((z) => z.id !== st.id)]; disk.set("derech-docs", N1.slice(0, 60)); wsDrop(N1.slice(60), ["doc:", "img:", "ink:"]); }
let wsST = 0; const wsStoreT = (name, st, r) => { clearTimeout(wsST); wsST = setTimeout(() => wsStore(name, st, r), 1500); };
async function libSave(D) { const id = D.lib || wsId("l"); if (!(await idb.set("lib:" + id, { title: D.title, P: D.P.map(({ w, h: hh, d, B, on }) => ({ w, h: hh, d, B, on })) }))) return null; const L = [{ id, title: clean(D.title, 60) || "דף תרגול", at: Date.now(), p: D.P.filter((p) => p.on).length, n: D.P.filter((p) => p.on).reduce((a, p) => a + p.B.length, 0) }, ...disL("derech-lib").filter((z) => z.id !== id)]; disk.set("derech-lib", L.slice(0, 40)); wsDrop(L.slice(40), ["lib:"]); return id; }
const libOpen = (id, back) => { sheet = null; idb.get("lib:" + id).then((x) => { if (!x) { disk.set("derech-lib", disL("derech-lib").filter((z) => z.id !== id)); WS.err = "הדף הזה כבר לא שמור במכשיר הזה."; render(); return; } WS.draft = { lib: id, title: x.title, P: x.P }; WS.err = ""; page = { k: "ws", back }; render(); scrollTo(0, 0); }); };
/* מנקים מהמכשיר דפים וציורים ישנים שאף רשימה לא מכירה */
setTimeout(() => idb.keys().then((K) => { const ok = new Set([...disL("derech-docs"), ...disL("derech-lib")].map((z) => z.id)); K.forEach((k) => { const m = /^(img|ink|doc|lib):(([wbl])([0-9a-z]+).*)$/.exec(k); if (m && !ok.has(m[2]) && Date.now() - parseInt(m[4].slice(0, 8), 36) > 14 * 864e5) idb.del(k); }); }), 9000);

/* ---------- המורה בוחר ומכין ---------- */
const wsPick = (cap, back, cls = "second") => h(`label.${cls}.aslink`, {}, cap, h("input.fin", { type: "file", accept: "application/pdf,image/*", multiple: true, onchange: async (e) => { const F1 = [...e.target.files]; if (!F1.length) return; WS.err = ""; WS.prog = { t: "קורא את הקובץ" }; render(); try { const d = await readSheet(F1); WS.draft = d; WS.prog = null; sheet = null; page = { k: "ws", back }; render(); scrollTo(0, 0); } catch (x) { console.warn(x); WS.prog = null; WS.err = /password/i.test(String(x && x.name)) ? "הקובץ נעול בסיסמה. שומרים אותו בלי סיסמה ומנסים שוב." : "לא הצלחתי לקרוא את הקובץ. אפשר לנסות צילום של הדף."; render(); } } }));
const libList = (back, n) => { const L = disL("derech-lib").slice(0, n); return L.length > 0 && h("div.flags", {}, L.map((z) => btn(z.title, () => libOpen(z.id, back), "chip"))); };
const wsNote = () => [WS.prog && h("p.note.wsp", { role: "status" }, WS.prog.t + "…"), WS.err && h("p.err", { role: "alert" }, WS.err)];
/* בזמן השיעור: להביא דף */
const wsBox = () => h("section.wsbx", {}, h("h2", {}, "דף תרגול"), wsPick("לבחור PDF או צילום", "lesson"), disL("derech-lib").length > 0 && [h("p.note", {}, "דפים ששמרת:"), libList("lesson", 8)], wsNote());
const wsLes = () => !!(S && S.screen === "run" && S.plan[S.i].k !== "meet" && (mode === "remote" ? link === "on" : mode === "desk"));
function vWsPrep() {
  const D = WS.draft, out = () => { const b = page && page.back; WS.draft = null; WS.prog = null; WS.err = ""; page = b === "lib" ? { k: "lib" } : null; render(); scrollTo(0, 0); }; if (!D) return h("main.kidf", {}, btn("חזרה", out, "link")); const on = D.P.filter((p) => p.on), n = on.reduce((a, p) => a + p.B.length, 0), nk = on.reduce((a, p) => a + p.B.filter((b) => b.a != null).length, 0);
  const show = async () => { const P1 = D.P.filter((p) => p.on), id = wsId("w"), I = P1.map((p) => p.d); WS.err = ""; wsKeep(id, I); WS.prog = { t: "שולח לילד" }; render(); libSave(D).catch(() => {}); try { if (mode === "remote") await wsPush(id, I); WS.t.h = "mark"; WS.draft = null; WS.prog = null; page = null; sheet = null; tact({ type: "sheet", ws: { id, title: clean(D.title, 60) || "דף תרגול", P: P1.map((p) => [p.w, p.h]), B: P1.flatMap((p, i) => p.B.map((b) => ({ ...b, p: i }))) } }); render(); scrollTo(0, 0); } catch { WS.prog = null; WS.err = "הדף לא הגיע לילד. בודקים שהוא מחובר ומנסים שוב."; render(); } };
  const keep = async () => { const id = await libSave(D); if (!id) { WS.err = "אין מקום פנוי במכשיר לשמירת הדף."; render(); return; } const b = page && page.back; WS.draft = null; WS.err = ""; page = b === "lesson" ? null : { k: "lib", ok: 1 }; render(); scrollTo(0, 0); }, cta = WS.prog ? h("p.wait.wsp", { role: "status" }, WS.prog.t) : [wsLes() && btn(on.length === 1 ? "להציג לילד" : `להציג לילד ${on.length} דפים`, show, "primary", { disabled: !on.length }), btn(wsLes() ? "לשמור לשיעור אחר" : "לשמור לשיעור", keep, wsLes() ? "second" : "primary", { disabled: !on.length })];
  return h("main.kidf.wsx", {}, btn("ביטול", out, "link"), h("h1", {}, "להכין את הדף"), h("label", { for: "wst" }, "שם הדף"), h("input#wst", { maxlength: 60, value: D.title, oninput: (e) => { D.title = e.target.value; } }), h("p", {}, n ? `נמצאו ${n} מקומות לתשובה${nk ? `, וב-${nk} מהם האפליקציה תבדוק לבד אם נכון` : ""}.` : "לא נמצאו מקומות לתשובה."), h("p.note", {}, "לוחצים על הדף כדי להוסיף מקום לתשובה, ועל מקום מסומן כדי להוריד אותו. הילד יכול לכתוב ולצייר גם בכל מקום אחר בדף."), D.P.length > 3 && h("p.note", {}, `בקובץ ${D.cut || D.P.length} דפים${D.cut ? ", ונקראו 20 הראשונים" : ""}. לוחצים על הדפים שרוצים לשיעור.`), cta, WS.err && h("p.err", { role: "alert" }, WS.err),
    D.P.map((p, i) => h("section.wpx", {}, D.P.length > 1 && h("div.flags", {}, h("b", {}, `דף ${i + 1}`), btn(p.on ? "בשיעור" : "להוסיף לשיעור", () => { p.on = !p.on; render(); }, "chip", { "aria-pressed": String(!!p.on) })), !p.on && h("button.thm", { type: "button", "aria-label": `להוסיף את דף ${i + 1}`, onclick: () => { p.on = true; render(); } }, (p.th = p.th || h("img", { src: p.d, alt: "" }))), p.on && h("div.wpg.prep", { style: `aspect-ratio:${p.w}/${p.h}`, onclick: (e) => { const q = e.currentTarget.getBoundingClientRect(), u = p.w / q.width, x = (e.clientX - q.left) * u, y = (e.clientY - q.top) * u, t = 9 * u, d = (b) => Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)), k = p.B.map((b, j) => [d(b), j]).sort((a, b) => a[0] - b[0])[0]; if (k && k[0] <= (k[0] === 0 ? 0 : t) && k[0] <= t) p.B.splice(k[1], 1); else p.B.push({ x: Math.round(Math.max(0, Math.min(p.w - 110, x - 55))), y: Math.round(Math.max(0, y - 21)), w: 110, h: 42 }); render(); } }, (p.im = p.im || h("img", { src: p.d, alt: `דף ${i + 1}`, draggable: "false" })), p.B.map((b) => h("span.wb.ed" + (b.a != null ? ".kn" : ""), { dir: "ltr", style: `left:${b.x / p.w * 100}%;top:${b.y / p.h * 100}%;width:${b.w / p.w * 100}%;height:${b.h / p.h * 100}%;--f:${Math.min(3, b.h * .6 / p.w * 100).toFixed(2)}cqw` }, b.a != null ? TH3(b.a) : ""))))), D.P.length > 1 && cta);
}
/* הדפים ששמרתי, מחוץ לשיעור */
function vLib() { const L = disL("derech-lib"); return h("main.kidf", {}, btn("חזרה", closePage, "link"), h("h1", {}, "דפי התרגול שלי"), page.ok && h("p.note", { role: "status" }, "נשמר. בשיעור הוא מחכה תחת ״עוד״, וגם במסך שבו בוחרים נושא."), h("p", {}, "מעלים כאן דף לפני השיעור, ובשיעור מציגים אותו לילד בלחיצה. הילד כותב על הדף, ואתה רואה כל תשובה."), wsPick("להוסיף דף: PDF או צילום", "lib", "primary"), wsNote(), L.length > 0 ? h("section", {}, h("h2", {}, "דפים שמורים"), L.map((z) => h("div.libr", {}, btn([h("b", {}, z.title), h("small", {}, `${z.p === 1 ? "דף אחד" : `${z.p} דפים`}, ${z.n} מקומות לתשובה`)], () => libOpen(z.id, "lib"), "item"), btn(sure === z.id ? "בטוח?" : "למחוק", () => arm(z.id, () => { disk.set("derech-lib", disL("derech-lib").filter((x) => x.id !== z.id)); idb.del("lib:" + z.id); render(); }), "link")))) : h("p.note", {}, "עוד אין דפים שמורים."), h("p.note", {}, "הדפים נשמרים רק במכשיר הזה.")); }
/* ---------- דפים שהילד מילא ---------- */
const docOpen = (name, id, back) => { openPage({ k: "doc", name, id, back }); idb.get("doc:" + id).then(async (x) => { if (x) { await wsImgs(id); await inkLoad(id); } if (page && page.id === id) { page.x = x || { none: 1 }; render(); } }); };
const docLine = (z) => `${z.title}${z.f ? `: כתב ${ansN(z.f)}${z.n ? `, ${okN(z)}` : ""}` : ""}`;
const docsBox = (name) => { const L = disL("derech-docs").filter((z) => z.name === name); return L.length > 0 && h("section", {}, h("h2", {}, "דפי תרגול שמילא"), L.slice(0, 12).map((z) => btn(`${dayT(z.at)}. ${docLine(z)}`, () => docOpen(name, z.id, "kid"), "link"))); };
const sheetsOf = (s) => s.plan.map((st, i) => ({ st, r: s.r[i] || {} })).filter((x) => x.st.k === "sheet");
const sheetLine = ({ st, r }) => { const z = wsScore(st, r), fx = Object.keys(r.w || {}).filter((k) => wsMark(st, r, k) === 1 && String((r.v || {})[k] ?? "").trim() !== String(r.w[k]).trim()).length; return `${st.title}: ${z.f ? `כתב ${ansN(z.f)}${z.n ? `, ${okN(z)}` : ""}` : "לא כתב תשובות"}${fx ? `. ${fx === 1 ? "תשובה אחת תיקן" : `${fx} תשובות תיקן`} אחרי שסימנת` : ""}`; };
const sheetsBox = (s) => { const L = sheetsOf(s); return L.length > 0 && h("section", {}, h("h2", {}, "דפי תרגול"), L.map((x) => h("p", {}, sheetLine(x), " ", disL("derech-docs").some((z) => z.id === x.st.id) && btn("לפתוח את הדף", () => docOpen(s.name, x.st.id, "rep"), "link")))); };
async function wsPng(x) {
  const F1 = []; for (let i = 0; i < x.st.P.length; i++) {
    const [w, hh] = x.st.P[i], cv = h("canvas"), c = cv.getContext("2d"); cv.width = w; cv.height = hh; c.fillStyle = "#fff"; c.fillRect(0, 0, w, hh); const d = (WS.img[x.id] || [])[i]; if (d) { const im = new Image(); im.src = d; await im.decode(); c.drawImage(im, 0, 0, w, hh); }
    x.st.B.forEach((b, k) => { const v = String(x.r.v[k] ?? "").trim(); if (b.p !== i || b.off || !v) return; const m = wsMark(x.st, x.r, k); let fs = b.h * .62; const f = () => { c.font = `600 ${fs}px "Rubik Variable",Rubik,Arial,sans-serif`; }; f(); while (c.measureText(v).width > b.w - 4 && fs > 9) { fs -= 1; f(); } c.fillStyle = m === 0 ? "#B3361F" : m === 1 ? "#0B6B3A" : "#0F4C9A"; c.textAlign = "center"; c.textBaseline = "middle"; c.direction = HEB.test(v) ? "rtl" : "ltr"; c.fillText(v, b.x + b.w / 2, b.y + b.h / 2); });
    const k2 = h("canvas"); k2.width = w; k2.height = hh; inkPaint(k2.getContext("2d"), w, inkOf(x.id).filter((s) => s.p === i)); c.drawImage(k2, 0, 0); F1.push(new File([await new Promise((ok) => cv.toBlob(ok, "image/png"))], `${x.title.replace(/[\\/:*?"<>|]+/g, " ")} ${i + 1}.png`, { type: "image/png" }));
  } return F1;
}
function vDoc() {
  const x = page.x, b = btn("חזרה", () => (page.back === "kid" ? openPage({ k: "kid", name: page.name }) : closePage()), "link"); if (!x) return h("main.kidf", {}, b, h("p.wait", {}, "פותח…")); if (x.none) return h("main.kidf", {}, b, h("p", {}, "הדף הזה לא שמור במכשיר הזה."));
  const z = wsScore(x.st, x.r); return h("main.kidf.wsx", {}, b, h("h1", {}, x.title), h("p.note", {}, `${page.name}, ${new Date(x.at).toLocaleDateString("he-IL")}. ${z.f ? `כתב ${ansN(z.f)}` : "בלי תשובות כתובות"}${z.n ? `, ${okN(z)}` : ""}.`), btn(page.w ? "מכין…" : navigator.canShare ? "לשתף כתמונה" : "לשמור כתמונה", async () => { page.w = 1; render(); try { const F1 = await wsPng(x); if (navigator.canShare && navigator.canShare({ files: F1 })) await navigator.share({ files: F1 }); else F1.forEach((f) => { const a = h("a", { href: URL.createObjectURL(f), download: f.name }); document.body.append(a); a.click(); a.remove(); }); } catch {} if (page) { page.w = 0; render(); } }, "second"), wsPan(x.st, x.r, "h", true));
}
