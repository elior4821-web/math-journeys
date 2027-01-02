/* ---------- קוראים קטע שלם באנגלית, שלב אחרי שלב ----------
   מבינים את השאלה, מוצאים את המשפט שעוזר, ובוחרים תשובה. מילים קשות: לוחצים ורואים תרגום */
const GLS = {}, EQ = {}, ENT = new Set(Object.keys(ETX)), enTx = (tx) => ENT.has(tx);
const glAdd = (tx, w) => { GLS[tx] = w.split(/,\s*(?=[A-Za-z%0-9][^=]*=)/).map((x) => x.trim().split("=")).sort((a, b) => b[0].length - a[0].length); };
const EWK = { info: "עונה לפי מילה אחת שהוא מכיר, בלי לחזור לקטע.", infer: "מחפש תשובה שכתובה מילה במילה, ולא מחבר בין הרמזים.", word: "מתרגם כל מילה לבד, בלי לקרוא את מה שמסביב.", main: "בוחר פרט אחד מהקטע, ולא את מה שמשותף לכולו.", claim: "מבלבל בין מה שקרה לבין מה שחושבים." };
for (const [tx, E] of Object.entries(ETX)) {
  TX[tx] = [...(E.h ? [{ h: E.h }] : []), ...E.p];
  glAdd(tx, E.w);
  RX[tx] = { t: E.t, g: E.g, q: [] };
  E.q.forEach(([tag, q, , ev, he, br, qh], i) => { const k = tx + "|" + q; RXQ[k] = [tag, ev, br]; EQ[k] = { he, qh, M: (EOT[tx] || [])[i] || null }; });
}
const enSet = (tx) => { const E = ETX[tx]; return [...E.q.map(([tag, q, o, ev, , br]) => mc(q, o, ev ? (/^[^.?!]*: [^"]/.test(ev) && !/[.?!]$/.test(ev) ? `מצביע בטבלה על השורה של {${ev.split(":")[0]}}.` : `מצביע בקטע על המשפט: {${/^"[^"]*$/.test(ev) ? ev.slice(1) : ev}}`) : br, EWK[tag], {}, { tx, tag })), ...(E.o ? [{ t: "aloud", op: 1, en: 1, q: E.o[0], tx, tag: "claim", why: `{${E.o[1]}}`, weak: "עונה במילה אחת, או רק בעברית.", r: ["אין תשובה, או תשובה בעברית בלבד", "משפט אחד באנגלית, בלי סיבה", "תשובה באנגלית, עם סיבה"] }] : [])]; };
/* תשובה כתובה באנגלית, בתרגול הבית */
WW.eng = { wb: ["I think that", "because", "The text says that", "but"], ck: ["עניתי על מה ששאלו", "כתבתי גם למה", "כל משפט מתחיל באות גדולה ונגמר בנקודה"] };
const ERD = { s: "en", all: true, ask: "איזה משפט בקטע עזר לך?", hint: "קוראים קודם את השאלה, ואז מחפשים בקטע את המשפט שעוזר." };
Object.assign(N, {
  e5: { ...ERD, t: "קטע שלם באנגלית, רמת ה׳", g: "ה׳", pre: ["s2"], do: "לפני הקריאה עוברים ביחד על המילים המסומנות. קוראים פסקה, ואומרים בעברית במשפט אחד מה היה בה. רק אז השאלות.", sets: ["e5c", "e5a", "e5d", "e5b"].map(enSet) },
  e6: { ...ERD, t: "קטע שלם באנגלית, רמת ו׳", g: "ו׳", pre: ["s3"], do: "קוראים קודם את הכותרת ואת השאלות, ומנחשים על מה הקטע. אחרי כל פסקה הוא אומר בעברית מה היה בה. בכל שאלה הוא מצביע על המשפט שעזר.", sets: ["e6a", "e6d", "e6c", "e6b"].map(enSet) },
  e7: { ...ERD, t: "קטע שלם באנגלית, רמת ז׳", g: "ז׳", pre: ["s4"], do: "השאלות באנגלית. קודם הוא אומר בעברית מה שואלים, ומסמן את מילת השאלה. אחר כך מחפשים בקטע את המשפט שעוזר.", sets: ["e7a", "e7d", "e7c", "e7b"].map(enSet) },
  e8: { ...ERD, t: "קטע שלם באנגלית, רמת ח׳", g: "ח׳", pre: ["s5"], do: "בכל שאלה הוא אומר מה שואלים, ומצביע על המשפט שעזר. בסוף הוא עונה במשפט משלו, באנגלית.", sets: ["e8d", "e8c", "e8a", "e8b"].map(enSet) },
  e9: { ...ERD, t: "קטע שלם באנגלית, רמת ט׳", g: "ט׳", pre: ["s9"], do: "מסמנים ליד כל פסקה שתיים־שלוש מילים שאומרות על מה היא. ככה מוצאים מהר איפה לחפש כל תשובה.", sets: ["e9d", "e9c", "e9b", "e9a"].map(enSet) },
  e10: { ...ERD, t: "קטע שלם באנגלית, רמת תיכון", g: "י׳–י״ב", pre: ["s10"], do: "עובדים כמו בבגרות: קודם השאלה, אחר כך המקום בקטע, ורק אז התשובה. בודקים גם למה שאר התשובות לא נכונות.", sets: ["e10c", "e10a", "e10b", "e10d"].map(enSet) }
});
/* מה שואלים: לפי מילת השאלה */
const WHQ = [[/\bhow many\b/i, "{How many} זה ״כמה״, אז מחפשים מספר."], [/\bhow much\b/i, "{How much} זה ״כמה״, אז מחפשים מחיר או כמות."], [/\bhow do we know\b/i, "{How do we know} זה ״איך יודעים״, אז מחפשים הוכחה."], [/\bhow\b/i, "{How} זה ״איך״."], [/\bwhy\b/i, "{Why} זה ״למה״, אז מחפשים סיבה."], [/\bwhere\b/i, "{Where} זה ״איפה״, אז מחפשים מקום."], [/\bwhen\b/i, "{When} זה ״מתי״, אז מחפשים זמן."], [/\bwhose\b/i, "{Whose} זה ״של מי״."], [/\bwho\b/i, "{Who} זה ״מי״, אז מחפשים אדם."], [/\bwhich\b/i, "{Which} זה ״איזה״, אז בודקים כל אפשרות מול הקטע."], [/\bwhat\b/i, "{What} זה ״מה״."], [/^(are|is|do|does|did|can)\b/i, "אין כאן מילת שאלה, אז התשובה היא כן או לא."]];
/* קודם המילה שפותחת את השאלה, ואם אין, מילת השאלה הראשונה שבפנים. מה שבמירכאות לא נחשב */
function whLine(q) {
  if (/___/.test(q)) return "זאת לא שאלה, אלא משפט שצריך להשלים."; const t = q.replace(/"[^"]*"/g, " ").trim(), F = (x) => WHQ.find(([r]) => { const m = r.exec(x); return m && m.index === 0; });
  const L = WHQ.map(([r, y]) => [(r.exec(t) || { index: -1 }).index, y]).filter((x) => x[0] >= 0).sort((x, y) => x[0] - y[0]); return (F(t) || (L[0] || [0, ""]))[1] || "";
}
const KE = {
  info: ["פרט שכתוב בקטע", "את התשובה אפשר לקרוא בקטע. חושבים איך אומרים באנגלית את המילים מהשאלה, ומחפשים אותן."],
  infer: ["משהו שלא כתוב, ומבינים מרמז", "את התשובה לא נמצא כתובה מילה במילה. מחפשים רמז, ושואלים מה הוא אומר לנו."],
  word: ["מה מילה או ביטוי אומרים כאן", "המילים שמסביב מגלות מה הביטוי אומר, גם בלי מילון."],
  main: ["על מה הקטע כולו", "פרט אחד לא מספיק. בודקים מה משותף לכל הפסקאות."],
  claim: ["מה מישהו חושב, או מה המסקנה", "מחפשים משפט שאומר דעה או מסקנה, ולא רק מה קרה."]
};
function enSteps(q) {
  const X = rxOf(q); if (!X) return null; const [tag, ev, br] = X, E = EQ[q.tx + "|" + q.q], L = [];
  if (HEB.test(q.q)) { const K = KE[tag] || KE.info; L.push(sx("מבינים מה השאלה מבקשת", `[${[K[0], tag === "info" ? KE.infer[0] : KE.info[0], RKO].join("|")}]`, `ככה יודעים איך לחפש. ${K[1]}`, null, RZ[1])); }
  else { const S0 = ETX[q.tx].q.filter((x) => x[1] !== q.q).map((x) => x[6]); L.push(sx("השאלה באנגלית. מה שואלים בה?", `[${[E.qh, ...shuffle(S0).slice(0, 2)].map((t) => t.replace(/[{}]/g, "")).join("|")}]`, `כשמבינים את השאלה, יודעים מה לחפש בקטע. ${whLine(q.q)}`, null, ["כי ככה לא צריך לקרוא את הקטע", "כי התשובה תמיד מתחילה באותה מילה"])); }
  if (!ev) { const G = RX[q.tx].g, i = R(0, G.length - 1); L.push(sx(`אומרים בעברית, בכמה מילים, על מה כל פסקה. על מה פסקה ${i + 1}?`, `[${[G[i], ...shuffle(G.filter((_, j) => j !== i)).slice(0, 2)].join("|")}]`, `${G.map((g, j) => `${j + 1}. ${g}.`).join(" ")} ככה רואים מה חוזר בכולן.`)); }
  else {
    const at = evAt(q.tx, ev), tb = sentsOf(q.tx)[at[0]].tb, O = [snAt(q.tx, ev), ...(E.M ? E.M.map((i) => snCut(sentsOf(q.tx)[i].t)) : snOther(q, at, ev))];
    const p = sx(tb ? "מוצאים בטבלה את השורה שעוזרת" : "מוצאים בקטע את המשפט שעוזר", `[${O.join("|")}]`, tb ? "קודם מוצאים את השורה הנכונה, ורק אז קוראים מה כתוב בה. ככה לא מתבלבלים בין השורות." : E.he); if (!tb) p.yl = "בעברית:"; p.mk = [ev]; L.push(p);
  }
  return [...L, sx(ev ? "בוחרים את התשובה שמתאימה למה שמצאנו" : "בוחרים את התשובה שמתאימה לכל הפסקאות", `[${q.o.join("|")}]`, br)];
}
["e5", "e6", "e7", "e8", "e9", "e10"].forEach((n) => { STP[n] = enSteps; });
TAG.claim = "מה מישהו חושב";
/* איפה זה נכנס */
Object.assign(TP.eread.up, { 5: ["s3", "e5"], 6: ["s4", "e6"], 7: ["e7"], 8: ["e8"], 9: ["s9", "e9"], 9.5: ["e9"], 10: ["s10", "e10"], 11: ["e10"], 12: ["e10"] });
/* המילים הקשות בקטע: רק בפעם הראשונה שהמילה מופיעה. seen נשמר לכל הקטע */
const glOf = (tx) => ((typeof S !== "undefined" && S && S.gl) || {})[tx] || {};
function glz(t, tx, seen) {
  const G = GLS[tx]; if (!G) return t; const out = []; let s = t;
  for (;;) {
    let b = null; for (const [w, he] of G) { if (seen.has(w)) continue; const m = new RegExp(`(^|[^A-Za-z])(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})(?![A-Za-z])`).exec(s); if (m && (!b || m.index + m[1].length < b.i)) b = { i: m.index + m[1].length, w, he }; }
    if (!b) { out.push(s); return out; }
    seen.add(b.w); const on = glOf(tx)[b.w] > 0, w = b.w; out.push(s.slice(0, b.i), h("button.gw", { type: "button", "aria-expanded": String(on), onclick: () => glTap(w) }, w), on && h("span.gwt", { dir: "rtl", lang: "he" }, b.he)); s = s.slice(b.i + w.length);
  }
}
/* הילד או המורה לוחצים על מילה. אצל המורה זה פותח את התרגום גם לילד */
const glTap = (w) => { const q = S.plan[S.i] && S.plan[S.i].q; if (q && q.tx) (mode === "remote" ? tact : act)({ type: "gl", i: S.i, w }); };
/* 1 = הילד בדק, 2 = המורה הראה. מינוס = נסגר */
function glPut(s, tx, w, T) { if (!GLS[tx] || !GLS[tx].some((x) => x[0] === w)) return; const G = ((s.gl = s.gl || {})[tx] = s.gl[tx] || {}), v = G[w] || 0; G[w] = v > 0 ? -v : v < 0 ? (T ? -v : 1) : T ? 2 : 1; }
const glKid = (s) => Object.entries((s && s.gl) || {}).map(([tx, G]) => [tx, Object.entries(G).filter(([w, v]) => Math.abs(v) === 1 && (GLS[tx] || []).some((x) => x[0] === w)).map(([w]) => [w, GLS[tx].find((x) => x[0] === w)[1]])]).filter((x) => x[1].length);
/* למורה: על מה כל פסקה, והמילים הקשות. הילד לא רואה את זה */
let gistO = false;
const gistBox = (tx) => (ETX[tx] ? h("details", { open: gistO ? true : null, ontoggle: (e) => { gistO = e.target.open; } }, h("summary", {}, "הקטע בקיצור, בעברית"), h("ol.gist", {}, RX[tx].g.map((t) => h("li", {}, t))), h("p.note", {}, "מילים קשות: ", GLS[tx].slice().sort((a, b) => a[0].toLowerCase().localeCompare(b[0].toLowerCase())).map(([w, he], i) => [i > 0 && ", ", h("bdi", { dir: "ltr" }, w), ` ${he}`]), ".")) : null);
/* מילים שהילד בדק: שורה לדוח */
const glLine = (s) => glKid(s).map(([tx, W]) => `מילים שבדק בקטע ״${txName(tx)}״: ${W.map(([w, he]) => `${w} (${he})`).join(", ")}.`);
/* כמה שאלות נשארו בקטע הנוכחי */
const leftTx = (s, n) => { if (!N[n].all || s.set[n] == null) return 0; const was = new Set([...itemsOf(s, (x) => x.n === n).filter((x) => x.r.done).map((x) => qKey(x.st.q)), ...taughtQ(s, n), ...((s.sk || {})[n] || [])]); return N[n].sets[s.set[n]].filter((q) => !was.has(qKey(q))).length; };
