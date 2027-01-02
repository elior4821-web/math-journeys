/* ---------- שלבים על המסך. אותו ציור אצל הילד ואצל המורה ---------- */
/* ערבוב קבוע של אפשרויות: אותו סדר בשני המכשירים, והנכונה לא תמיד ראשונה */
const hashT = (t) => { let x = 7; for (const c of t) x = (x * 31 + c.charCodeAt(0)) >>> 0; return x; };
const optOrd = (O) => (O.every((o) => /^[<>=]$/.test(o)) ? ["<", "=", ">"].filter((o) => O.includes(o)) : O.map((o, i) => [hashT(o + i + O[0]), o]).sort((a, b) => a[0] - b[0]).map((x) => x[1]));
const PUA = 0xE000, FRR = /([\uE000-\uE0FF]|\d+|\?)\/([\uE000-\uE0FF]|\d+|\?)/g;
/* ביטוי עם משבצות. cell(k) מחזיר את המשבצת ה-k בשורה */
function withCells(t, cell) {
  const put = (x) => x.split(/([\uE000-\uE0FF])/).filter(Boolean).map((c) => (c.length === 1 && c.charCodeAt(0) >= PUA && c.charCodeAt(0) < PUA + 256 ? cell(c.charCodeAt(0) - PUA) : c)); const out = []; let at = 0;
  for (const m of t.matchAll(FRR)) { if (m.index > at) out.push(...put(t.slice(at, m.index))); out.push(h("span.fr.fx", { dir: "ltr" }, h("span", {}, put(m[1])), h("span", {}, put(m[2])))); at = m.index + m[0].length; }
  if (at < t.length) out.push(...put(t.slice(at))); return out;
}
/* כל מילה או ביטוי צמוד נשארים יחד: [3]x לא נשבר */
const wds = (t, cell) => t.split(/\s+/).filter(Boolean).map((w) => h("span.wd", {}, withCells(w, cell)));
/* שורה אחת של שלב. עברית מימין לשמאל, והתרגיל עצמו תמיד משמאל לימין */
function stepLine(x, k0, mk) {
  const A = []; const t = x.replace(/\[([^\]]+)\]/g, (_, a) => { A.push(a); return String.fromCharCode(PUA + A.length - 1); }), cell = (k) => mk(k0 + k, A[k]);
  const choice = A.length === 1 && A[0].includes("|") && t.length === 1; if (choice) return [A.length, h("div.sl.cho1" + (A[0].split("|").some((z) => z.length > 18) ? ".lngw" : ""), { dir: HEB.test(A[0]) ? "rtl" : "ltr" }, cell(0))];
  if (!HEB.test(t)) return [A.length, h("div.sl", { dir: "ltr" }, wds(t, cell))];
  const m = /^(.*[א-ת][^\uE000-\uE0FF]*?[:?]) ([^א-ת]+)$/.exec(t); return [A.length, h("div.sl.he", { dir: "rtl" }, m ? [h("span", {}, rich(m[1])), h("bdi.sl", { dir: "ltr" }, wds(m[2], cell))] : t.split(/(\{[^}]*\})/).map((z) => (z[0] === "{" ? h("bdi.ex", { dir: "ltr" }, withCells(z.slice(1, -1), cell)) : withCells(z, cell))))];
}
/* תוכן השורות של שלב, עם פונקציה שמציירת כל משבצת */
const stepLines = (p, mk) => { let k = 0; return p.x.map((x) => { const [n, e] = stepLine(x, k, mk); k += n; return e; }); };
const cellDone = (v, cls = "") => h("b.bv" + cls, { dir: HEB.test(v) ? "rtl" : "ltr" }, lat(v));
/* שורת שלב. s0 = now | ok | fix | bad | shown | wait */
function stepRow(i, p, { s0 = "", lines, pic, why, small, extra, ask, head = true } = {}) {
  return h("li.sr" + (s0 ? "." + s0 : "") + (small ? ".sm" : ""), { "aria-current": s0.startsWith("now") ? "step" : null }, h("span.sn", { "aria-hidden": "true" }, s0 === "ok" ? "✓" : i + 1), h("div.sb", {}, head && h("p.sd", {}, rich(p.d)), lines, (ask || (pic && p.un)) && p.pb ? picture(p.pb) : pic && p.p && maskPic(picture(p.p), p.p, p.hd), why && p.y && h("p.sy", {}, h("b", {}, `${p.yl || "למה?"} `), rich(p.y)), extra));
}
/* הדוגמה הפתורה: שלבים שנפתחו עד עכשיו */
function showSteps(st, r) {
  const L = stepsOf(st), n = r.sh || 0; if (!n) return h("p.lead", {}, st.q.tx ? "קודם קוראים את הקטע, ואחר כך את השאלה. מה היא מבקשת?" : isWr(st.n) ? "קודם קוראים את המשימה. מה צריך לכתוב?" : "קודם מסתכלים על התרגיל. מה צריך לעשות כאן?");
  const O = h("ol.sxs", {}, L.slice(0, n).map((p, i) => { const last = i === n - 1; return stepRow(i, p, { s0: last ? "now" : "ok", small: !last, lines: stepLines(p, (k, a) => cellDone(a.split("|")[0], ".f")), pic: last, why: !last || (r.yy || [])[i] }); })); return st.q.ex && n === L.length ? [O, h("section.wfull", {}, h("p.lab", {}, "הטקסט השלם"), h("p.live", {}, wFull(st.q)))] : O;
}
/* ציורים שבהם הילד עצמו סופר או קורא את המספר */
const PCNT = new Set(["gs", "bc", "pg", "tb", "clk", "rul", "mny", "nl", "bar", "bars", "poly"]);
/* רמז לא מגלה את התשובה: מספר שהילד עוד צריך למצוא מופיע בציור כסימן שאלה. מספרים שקוראים מהציור עצמו נשארים */
const PREAD = new Set(["pv", "gs", "bc", "pg", "tb", "clk", "rul", "mny", "bar", "bars", "poly", "deg", "d66", "oc"]);
function maskPic(e, p, hd) {
  const k = typeof p === "object" ? Object.keys(p)[0] : ""; if (!hd || !hd.size || !k || PREAD.has(k) || p[k].keep || !e || !e.querySelectorAll) return e; const axis = k === "nl" ? INK : k === "ax" ? "#4C5F6A" : "";   /* המספרים שעל הצירים נשארים */
  for (const t of e.querySelectorAll("text")) { if (axis && t.getAttribute("fill") === axis) continue; const a = t.textContent, b = a.replace(/\d+(\.\d+)?/g, (m) => (hd.has(+m) ? "?" : m)); if (a !== b) t.textContent = b; }
  return e;
}
/* כשכמה שלבים או שורות מוצגים יחד, תוצאה שהילד עוד לא כתב לא מופיעה בהמשך. במקומה יש סימן שאלה, עד שהוא כותב משהו במשבצת שלה */
function hideAns(st, L, B, more = []) {
  const q = st.q, kn = new Set(more.map(Number)), pend = new Set(), wait = new Set(); for (const t of JSON.stringify([q.q, q.x, q.sq0, q.sx, ...[q.pic, q.spc].filter((y) => y && !Object.keys(y).some((z) => PCNT.has(z)))]).match(/\d+(\.\d+)?/g) || []) { kn.add(+t); for (const c of t) if (c !== ".") kn.add(+c); }
  for (const c of `${q.q || ""}${q.x || ""}`) { const i = "⁰¹²³⁴⁵⁶⁷⁸⁹".indexOf(c), j = "₀₁₂₃₄₅₆₇₈₉".indexOf(c); if (i >= 0) kn.add(i); if (j >= 0) kn.add(j); }
  const cov = (t) => String(t).replace(/\d+(\.\d+)?/g, (m) => (pend.has(+m) && !kn.has(+m) ? "?" : m));
  return L.map((p, i) => { let k = 0, un = false; const d = cov(p.d), x = p.x.map((t) => t.split(/(\[[^\]]+\])/).map((z) => { if (z[0] !== "[") return cov(z); const a = z.slice(1, -1).split("|")[0], v = ((B || [])[i] || [])[k++], n = parseNum(a); if (!okBlank(z.slice(1, -1), v)) { un = true; if (n != null) wait.add(Math.abs(n)); } if (n != null && String(v ?? "").trim() === "") pend.add(Math.abs(n)); return z; }).join("")), vis = new Set((d + " " + x.join(" ").replace(/\[[^\]]*\]/g, " ")).match(/\d+(\.\d+)?/g)?.map(Number) || []), hd = new Set([...wait].filter((v) => !kn.has(v) && !vis.has(v))), y = p.y && hd.size ? p.y.replace(/\d+(\.\d+)?/g, (m) => (hd.has(+m) ? "?" : m)) : p.y; return { ...p, d, x, y, hd, un }; });
}
const kbBtn = (id) => h("button.chip.neg", { type: "button", tabindex: -1, "aria-label": "מינוס", onclick: () => { const e = document.getElementById(id); if (e) { e.value = /^[-−]/.test(e.value) ? e.value.slice(1) : "-" + e.value; e.dispatchEvent(new Event("input", { bubbles: true })); e.focus(); } } }, "−");
/* משבצת לכתיבה. אצל המורה (look) רואים את מה שהילד כותב, באותו מקום בדיוק */
function cellAsk(st, r, i, k, a, o) {
  const L = o.look ? { b: r.b || [] } : mine(), v = ((L.b || [])[i] || [])[k] || "", O = a.split("|");
  if (O.length > 1) return h("span.cho" + (O.some((t) => t.length > 18) ? ".lng" : ""), { role: "group", "aria-label": "בוחרים" }, optOrd(O).map((t) => h("button.co", { type: "button", disabled: !!o.look || o.lock, "aria-pressed": String(v === t), onclick: () => { setCell(i, k, t); send("draft", { b: local.b }); render(); } }, lat(t))));
  if (o.look || o.lock) return h("b.bv.ty" + (v ? "" : ".em") + (o.look && v && okBlank(a, v) ? ".gd" : ""), { dir: "ltr", style: `min-width:${Math.max(2, a.length) + 1.4}ch` }, v || "\u00a0");
  const num0 = parseNum(a) != null, id = `bx-${i}-${k}`, neg = N[st.n] && GR(st.n)[1] >= 7;
  const inp = h("input.bx", { id, inputmode: num0 ? "decimal" : "text", autocomplete: "off", autocapitalize: "off", spellcheck: "false", maxlength: 24, dir: HEB.test(a) ? "rtl" : "ltr", style: `width:${Math.max(2, a.length) + 2.2}ch`, "aria-label": `שלב ${i + 1}, משבצת ${k + 1}`, "data-k": local.i, value: v, oninput: (e) => { const was = String(((mine().b || [])[i] || [])[k] || "").trim() !== ""; setCell(i, k, e.target.value); const no = r.no; later(() => ({ b: local.b }), 90); if (no) { send("draft", { b: local.b }); render(); } else if (was !== (e.target.value.trim() !== "")) render(); else stepBtn(st); }, onkeydown: (e) => { if (e.key !== "Enter") return; e.preventDefault(); const E = [...document.querySelectorAll("input.bx")], n = E.slice(E.indexOf(e.target) + 1).find((z) => !z.value); if (n) n.focus(); else { const b = $("#sub"); if (b && !b.disabled) b.click(); } } });
  return neg && matchMedia("(pointer:coarse)").matches ? h("span.ng", {}, inp, kbBtn(id)) : inp;
}
const setCell = (i, k, v) => { const L = local; L.b = L.b || []; L.b[i] = (L.b[i] || []).slice(); L.b[i][k] = String(v).slice(0, 240); };
const canSub = (st) => { const L = stepsOf(st), r = S.r[S.i] || {}, b = local.b || []; return st.g === "own" ? L.every((p, i) => fullStep(p, b[i])) : fullStep(L[r.at || 0], b[r.at || 0]); };
const stepBtn = (st) => { const b = $("#sub"); if (b) b.disabled = !canSub(st); };
const alone = () => link !== "on";
/* פותרים ביחד: שלב אחד בכל פעם */
function withSteps(st, r, look) {
  const L = stepsOf(st), at = r.at || 0, sv = r.sv || [], rows = [];
  for (let i = 0; i <= at && i < L.length; i++) {
    const p = L[i], done = !!sv[i], past = i < at;
    if (past || (done && r.done && i < L.length - 1)) { rows.push(stepRow(i, p, { s0: sv[i] === "ok" ? "ok" : "fix", small: true, lines: stepLines(p, (k, a) => cellDone(((r.b || [])[i] || [])[k] || a.split("|")[0], ".f")) })); continue; }
    if (done) { rows.push(stepRow(i, p, { s0: sv[i] === "ok" ? "ok" : "fix", lines: stepLines(p, (k, a) => cellDone(((r.b || [])[i] || [])[k] || a.split("|")[0], ".f")), pic: true, why: (r.yy || [])[i], extra: !look && h("div.fb.yes", { role: "status" }, h("b", {}, blanks(p).length ? "נכון." : "קראתם?"), !(r.yy || [])[i] && p.y && h("p", {}, p.yl ? (alone() ? "מה כתוב במשפט, בעברית? חושבים, ואז בודקים." : "מה כתוב במשפט, בעברית? מספרים למורה.") : alone() ? "למה עשינו את זה? חושבים, ואז פותחים." : "למה עושים את זה? מספרים למורה."), alone() && h("div.row", {}, !(r.yy || [])[i] && p.y && btn(p.yl ? "להראות את התרגום" : "להראות למה", () => send("why", { k: i }), "second"), !r.done && btn("לשלב הבא", () => send("open", { alone: true }), "primary"))) })); continue; }
    const q = blanks(p).length, hn = (r.hn || [])[i] || 0;
    const hp = hideAns(st, [p], [((look ? r.b : mine().b) || [])[i]], L.slice(0, i).flatMap((z) => blanks(z)).map((a) => parseNum(a.split("|")[0])).filter((v) => v != null).map(Math.abs))[0];
    rows.push(stepRow(i, hp, { s0: r.no ? "now bad" : "now", ask: true, lines: stepLines(hp, (k, a) => cellAsk(st, r, i, k, a, { look })), pic: hn > 0, why: hn > 0, extra: [
      r.no && h("p.no0", { role: "status" }, h("b", {}, "עוד לא. "), (r.w || [])[i] > 1 ? (N[st.n].s === "ma" ? "מסתכלים שוב על הציור ועל ההסבר." : "קוראים שוב את ההסבר.") : N[st.n].s === "ma" ? "בודקים שוב את החישוב." : "קוראים שוב את המשפט."),
      !look && (q ? btn("בדיקה", () => { clearTimeout(draftT); send("chk", { b: local.b }); focusBox(); }, "primary", { id: "sub", disabled: !canSub(st) }) : alone() && btn("לשלב הבא", () => send("open", { alone: true }), "primary")),
      !look && h("div.row", {}, !hn && btn("רמז", () => send("hint", { k: i }), "link"), alone() && (r.w || [])[i] > 1 && btn("להראות לי את השלב", () => send("reveal", { alone: true }), "link"))] }));
  }
  return h("ol.sxs", {}, rows);
}
const focusBox = () => setTimeout(() => { if (!matchMedia("(pointer:fine)").matches) return; const e = [...document.querySelectorAll("input.bx")].find((z) => !z.value) || document.querySelector("input.bx"); if (e) e.focus({ preventScroll: true }); }, 30);
/* לבד, עם משבצת לכל שלב */
function ownSteps(st, r, look) {
  const L0 = stepsOf(st), done = r.done, L = done ? L0 : hideAns(st, L0, look ? r.b : mine().b), mk = done ? r.bk : r.mk;
  return [h("ol.sxs.own", {}, L.map((p, i) => { const q = blanks(p).length, good = mk && mk[i], bad = mk && mk[i] === false, hn = (r.hn || [])[i], lock = done || (good && !!r.mk); return stepRow(i, p, { s0: done || r.mk ? (good ? "ok" : bad && i === r.bad ? "bad" : bad ? "bad2" : "") : "", lines: stepLines(p, (k, a) => (done && q ? cellDone(((r.b || [])[i] || [])[k] || "", okBlank(a, ((r.b || [])[i] || [])[k]) ? ".f" : ".x") : lock ? cellDone(((r.b || [])[i] || [])[k] || "", ".f") : cellAsk(st, r, i, k, a, { look }))), pic: !!hn, why: !!hn }); })),
    !done && !look && btn("סיימתי", () => { clearTimeout(draftT); send("submit", { b: local.b }); }, "primary", { id: "sub", disabled: !canSub(st) })];
}
