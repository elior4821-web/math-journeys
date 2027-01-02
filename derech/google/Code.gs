/**
 * הדרך להצלחה: הצד של גוגל.
 * הסקריפט יושב בתוך הגיליון שלך, ורואה רק אותו (ואת יומן גוגל, כדי לדעת מתי אתה פנוי).
 * @OnlyCurrentDoc
 */
const KEY = "__KEY__";            /* המפתח של המורה. נוצר במכשיר שלך, ולא נמצא בשום מקום ציבורי */
const TZ = "Asia/Jerusalem", LEN = 50, V = 1;

/* הלשוניות. השורה הראשונה בכל אחת היא הכותרות */
const T = {
  kids: ["ילדים", ["קוד", "שם", "כיתה", "איפה", "אזור", "משפחה", "מטרה", "כרטיסייה", "תחילת הכרטיסייה", "עודכן", "פעיל", "נתונים"]],
  log: ["יומן", ["מזהה", "תאריך", "שעה", "ילד", "כיתה", "דקות", "נושאים", "מה היה", "הערה שלי", "הודעה להורים", "קוד"]],
  ans: ["תשובות", ["מזהה", "תאריך", "ילד", "מאיפה", "נושא", "השאלה", "מה ענה", "הנכונה", "תוצאה", "שניות"]],
  home: ["תרגול בבית", ["מזהה", "תאריך", "ילד", "נושאים", "תרגילים", "נכון בפעם הראשונה", "תיקן לבד", "לא הצליח", "לחזור איתו על", "דקות", "קוד"]],
  book: ["שיבוץ", ["מזהה", "קוד", "ילד", "תאריך", "שעה", "איפה", "אזור", "מצב", "סיבה או הערה", "נוצר", "אירוע"]],
  upd: ["עדכונים להורים", ["מזהה", "קוד", "ילד", "תאריך", "מה עשינו", "במה השתפר", "מה לתרגל"]],
  plan: ["תוכניות", ["מזהה", "קוד", "ילד", "התחלה", "סיום", "מצב", "התוכנית", "נתונים"]],
  set: ["הגדרות", ["מה", "ערך", "הסבר"]],
  way: ["זמני נסיעה", ["מאזור", "לאזור", "דקות"]],
  raw: ["נתונים", ["מזהה", "סוג", "קוד", "זמן", "א", "ב", "ג", "ד", "ה", "ו"], true],
  inb: ["נכנס", ["מזהה", "הודעה", "טופל"], true]
};
const SET0 = [
  ["יום ראשון", "", "שעות לשיבוץ, למשל 15:00-19:00. ריק אומר שלא עובדים"], ["יום שני", "", ""], ["יום שלישי", "15:00-21:30", ""], ["יום רביעי", "", ""], ["יום חמישי", "15:00-19:00", ""], ["יום שישי", "13:00-17:00", "אמרת מ-13:00. שעת הסיום היא הצעה, ואפשר לשנות"], ["יום שבת", "", ""],
  ["טלפון", "", "המספר שלך לוואטסאפ, עם הקידומת. ההורים רואים אותו כשהם מבטלים או מזיזים"],
  ["נסיעה באותו אזור", "20", "דקות בין שני בתים באותו אזור"], ["נסיעה בין אזורים", "45", "דקות, אם לא כתוב אחרת בלשונית ״זמני נסיעה״"], ["נסיעה הביתה", "45", "דקות מבית של ילד עד שאתה מוכן לשיעור בזום"],
  ["כמה ימים קדימה", "21", "עד מתי הורים יכולים לקבוע"], ["כמה שעות מראש", "12", "הכי מאוחר שאפשר לבקש שיעור"], ["ביטול עד", "24", "שעות לפני השיעור"], ["מיילים", "כן", "לשלוח לי מייל על כל בקשה או ביטול"], ["כתובת", "", "נרשם לבד"]
];

/* ---------- גישה לגיליון ---------- */
const safe_ = (v) => { v = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return /^[=+\-@]/.test(v) ? "'" + v : v; };
const memo_ = {}, seen_ = {};
function sh_(k) {
  if (memo_[k]) return memo_[k]; const ss = SpreadsheetApp.getActiveSpreadsheet(), D = T[k]; let s = ss.getSheetByName(D[0]);
  if (!s) {
    s = ss.insertSheet(D[0]); s.getRange(1, 1, s.getMaxRows(), D[1].length).setNumberFormat("@"); s.getRange(1, 1, 1, D[1].length).setValues([D[1]]).setFontWeight("bold").setBackground("#DDF1FC"); s.setFrozenRows(1); s.setRightToLeft(true);
    if (k === "set") s.getRange(2, 1, SET0.length, 3).setValues(SET0.map((r) => r.map(safe_))); if (D[2]) s.hideSheet();
  }
  return (memo_[k] = s);
}
/* קוראים כל לשונית פעם אחת בכל בקשה. בנתונים הגולמיים קוראים רק את ארבע העמודות הראשונות */
function rows_(k) { if (seen_[k]) return seen_[k]; const s = sh_(k), n = s.getLastRow(), w = k === "raw" ? 4 : T[k][1].length; return (seen_[k] = n < 2 ? [] : s.getRange(2, 1, n - 1, w).getValues().map((r, i) => ({ i: i + 2, r: r.map((v) => (v instanceof Date ? Utilities.formatDate(v, TZ, "yyyy-MM-dd") : String(v))) }))); }
const add_ = (k, L) => { if (!L.length) return; delete seen_[k]; const s = sh_(k), w = T[k][1].length, a = s.getLastRow() + 1; if (a + L.length > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), L.length + 200); const g = s.getRange(a, 1, L.length, w); g.setNumberFormat("@"); g.setValues(L.map((r) => { const x = r.slice(0, w).map(safe_); while (x.length < w) x.push(""); return x; })); };
const put_ = (k, i, r) => { delete seen_[k]; const w = T[k][1].length, x = r.slice(0, w).map(safe_); while (x.length < w) x.push(""); sh_(k).getRange(i, 1, 1, w).setValues([x]); };
function drop_(k, f) { const L = rows_(k).filter((x) => f(x.r)).map((x) => x.i).sort((a, b) => b - a), s = sh_(k); let i = 0; while (i < L.length) { let j = i; while (j + 1 < L.length && L[j + 1] === L[j] - 1) j++; s.deleteRows(L[j], j - i + 1); i = j + 1; } delete seen_[k]; }
/* נתונים מלאים, מחולקים לתאים כי תא מוגבל ל-50,000 תווים */
const CH = 30000;
function rawPut_(id, kind, c, text) { const x = [id, kind, c, String(Date.now())]; text = String(text); for (let i = 0; i < 6; i++) x.push(text.slice(i * CH, (i + 1) * CH)); const o = rows_("raw").find((z) => z.r[0] === id); if (o) put_("raw", o.i, x); else add_("raw", [x]); }
const rawGet_ = (i) => sh_("raw").getRange(i, 5, 1, 6).getValues()[0].join("");
function sets_() { const o = {}; rows_("set").forEach((x) => (o[x.r[0]] = x.r[1])); return o; }
function setPut_(k, v) { const o = rows_("set").find((x) => x.r[0] === k); if (o) put_("set", o.i, [k, v, o.r[2]]); else add_("set", [[k, v, ""]]); }

/* ---------- ילדים ---------- */
const json_ = (t) => { try { return JSON.parse(t); } catch (e) { return null; } };
const kid_ = (x) => { const r = x.r, d = json_(r[11]) || {}; return Object.assign({}, d, { i: x.i, id: r[0], name: r[1], g: Number(r[2]) || 5, md: r[3] === "זום" ? "z" : "f", area: r[4], fam: r[5], goal: r[6], card: r[7], cardAt: r[8], up: Number(r[9]) || 0, off: r[10] === "לא" ? 1 : 0 }); };
const kids_ = () => rows_("kids").filter((x) => x.r[0]).map(kid_);
function kidSave_(k) { const d = Object.assign({}, k); ["i", "id", "name", "g", "md", "area", "fam", "goal", "card", "cardAt", "up", "off"].forEach((z) => delete d[z]); const r = [k.id, k.name, k.g, k.md === "z" ? "זום" : "פרונטלי", k.area || "", k.fam || "", k.goal || "", k.card || "", k.cardAt || "", k.up || Date.now(), k.off ? "לא" : "כן", JSON.stringify(d)]; const o = rows_("kids").find((x) => x.r[0] === k.id); if (o) put_("kids", o.i, r); else add_("kids", [r]); }

/* ---------- זמנים ---------- */
const day_ = (t) => Utilities.formatDate(new Date(t), TZ, "yyyy-MM-dd"), at_ = (d, h) => Utilities.parseDate(d + " " + ("0" + Math.floor(h)).slice(-2) + ":" + ("0" + Math.round((h % 1) * 60)).slice(-2), TZ, "yyyy-MM-dd HH:mm").getTime();
const DAYS = ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"], wd_ = (d) => { const p = d.split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay(); };
const nextDay_ = (d, n) => { const p = d.split("-").map(Number), x = new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)); return x.toISOString().slice(0, 10); };
const nice_ = (d, h) => "יום " + DAYS[wd_(d)] + " " + d.split("-").slice(1).reverse().map(Number).join(".") + " בשעה " + h;
const LIVE = ["מחכה", "מאושר"];
const books_ = () => rows_("book").filter((x) => x.r[0]).map((x) => { const r = x.r; return { i: x.i, id: r[0], c: r[1], name: r[2], d: r[3], h: r[4], md: r[5] === "זום" ? "z" : "f", area: r[6], st: r[7], note: r[8], at: Number(r[9]) || 0, ev: r[10] }; });
const hr_ = (t) => { const p = String(t).split(":").map(Number); return p[0] + (p[1] || 0) / 60; };
/* כמה דקות צריך בין שני שיעורים. זום אומר שאתה בבית */
function gap_(a, b, S, W) {
  if (a.md === "z" && b.md === "z") return 0; if (a.md === "z" || b.md === "z") return Number(S["נסיעה הביתה"]) || 45; if (a.fam && a.fam === b.fam) return 0;
  const x = String(a.area || "").trim(), y = String(b.area || "").trim(), w = W.find((r) => (r[0].trim() === x && r[1].trim() === y) || (r[0].trim() === y && r[1].trim() === x)); if (w && w[2] !== "") return Number(w[2]) || 0;
  return x && x === y ? Number(S["נסיעה באותו אזור"]) || 20 : Number(S["נסיעה בין אזורים"]) || 45;
}
function busy_(a, b) {
  let L = [];
  /*CAL>*/ try { L = CalendarApp.getDefaultCalendar().getEvents(new Date(a), new Date(b)).filter((e) => !e.isAllDayEvent()).map((e) => ({ a: e.getStartTime().getTime(), b: e.getEndTime().getTime(), id: e.getId() })); } catch (e) { L = []; } /*<CAL*/
  return L;
}
/* השעות הפנויות לילד. md: איפה השיעור */
function slots_(k, md, skip) {
  const S = sets_(), W = rows_("way").map((x) => x.r), K = {}; kids_().forEach((x) => (K[x.id] = x)); const now = Date.now(), N = Math.min(60, Number(S["כמה ימים קדימה"]) || 21), min = now + (Number(S["כמה שעות מראש"]) || 12) * 36e5, d0 = day_(now);
  const B = books_().filter((b) => LIVE.indexOf(b.st) >= 0 && b.id !== skip && b.d >= d0), evs = B.map((b) => b.ev).filter(Boolean), C = busy_(now, now + (N + 1) * 864e5).filter((e) => evs.indexOf(e.id) < 0), me = { md: md, area: k.area, fam: k.fam }, out = [];
  for (let n = 0; n <= N; n++) {
    const d = nextDay_(d0, n), w = /^(\d{1,2}(?::\d\d)?)\s*[-–]\s*(\d{1,2}(?::\d\d)?)$/.exec(String(S["יום " + DAYS[wd_(d)]] || "").trim()); if (!w) continue; const H = [], a = Math.ceil(hr_(w[1])), z = hr_(w[2]);
    for (let h = a; h + LEN / 60 <= z + 1e-6; h++) { const t = at_(d, h), e = t + LEN * 6e4; if (t < min) continue; if (C.some((x) => x.a < e && x.b > t)) continue; if (B.some((b) => { if (b.d !== d) return false; const q = K[b.c] || {}, t2 = at_(d, hr_(b.h)), e2 = t2 + LEN * 6e4, g = gap_(me, { md: b.md, area: b.area || q.area, fam: q.fam }, S, W) * 6e4; return t < e2 + g && t2 < e + g; })) continue; H.push(h); }
    if (H.length) out.push([d, H]);
  }
  return out;
}

/* ---------- מה מחזירים לכל אחד ---------- */
const mail_ = (sub, html) => { /*CAL>*/ try { if (sets_()["מיילים"] === "לא") return; const to = Session.getEffectiveUser().getEmail(); if (to) MailApp.sendEmail({ to: to, subject: sub, htmlBody: '<div dir="rtl" style="font-family:Arial;font-size:16px">' + html + "</div>" }); } catch (e) {} /*<CAL*/ };
const esc_ = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");
const sig_ = (t) => Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(t, KEY)).replace(/[=_-]/g, "").slice(0, 24);
const bookOut_ = (b) => ({ id: b.id, d: b.d, h: b.h, md: b.md, st: b.st, note: b.st === "מאושר" || b.st === "לא מתאים" ? b.note : "" });
function parent_(k) {
  const S = sets_(), d0 = day_(Date.now()), B = books_().filter((b) => b.c === k.id && b.d >= d0 && b.st !== "בוטל").sort((a, b) => (a.d + a.h).localeCompare(b.d + b.h)), U = rows_("upd").filter((x) => x.r[1] === k.id).map((x) => x.r).reverse().slice(0, 12).map((r) => ({ d: r[3], did: r[4], better: r[5], prac: r[6] })), H = rows_("home").filter((x) => x.r[10] === k.id).map((x) => x.r).reverse().slice(0, 6).map((r) => ({ d: r[1], n: r[4], ok: r[5] }));
  return { ok: 1, name: k.name, g: k.g, md: k.md, tel: S["טלפון"], can: Number(S["ביטול עד"]) || 24, books: B.map(bookOut_), upd: U, home: H, hw: k.hwS || null, f: slots_(k, "f"), z: slots_(k, "z") };
}
function book_(k, q) {
  const md = q.md === "z" ? "z" : "f", h = Number(q.h); if (!/^\d{4}-\d\d-\d\d$/.test(q.d) || Math.floor(h) !== h) return { err: "bad" }; if (books_().filter((b) => b.c === k.id && b.st === "מחכה").length >= 6) return { err: "many" };
  const ok = slots_(k, md, q.from).some((x) => x[0] === q.d && x[1].indexOf(h) >= 0); if (!ok) return Object.assign(parent_(k), { err: "taken" });
  const id = Utilities.getUuid().slice(0, 8), t = ("0" + h).slice(-2) + ":00", note = String(q.note || "").slice(0, 200); add_("book", [[id, k.id, k.name, q.d, t, md === "z" ? "זום" : "פרונטלי", k.area, "מחכה", note, String(Date.now()), ""]]);
  const u = sets_()["כתובת"], L = (x, s, c) => '<a href="' + esc_(u) + "?do=" + x + "&id=" + id + "&t=" + sig_(x + id) + '" style="display:inline-block;padding:12px 22px;border-radius:10px;text-decoration:none;font-weight:bold;' + c + '">' + s + "</a> ";
  mail_("בקשה לשיעור: " + k.name + ", " + nice_(q.d, t), "<p><b>" + esc_(k.name) + "</b>, " + nice_(q.d, t) + ", " + (md === "z" ? "בזום" : "פרונטלי" + (k.area ? " ב" + esc_(k.area) : "")) + ".</p>" + (note ? "<p>" + esc_(note) + "</p>" : "") + (u ? "<p>" + L("ok", "לאשר", "background:#0B8043;color:#fff") + L("no", "לא מתאים", "background:#eee;color:#12212B") + "</p>" : "")); return parent_(k);
}
/* הזזה: קובעים שעה חדשה, והישנה נסגרת עם הסיבה */
function move_(k, q) {
  const b = books_().find((x) => x.id === q.id && x.c === k.id && LIVE.indexOf(x.st) >= 0), why = String(q.why || "").trim().slice(0, 300); if (!b) return Object.assign(parent_(k), { err: "gone" }); if (why.length < 3) return { err: "why" }; if (late_(b)) return { err: "late" };
  const r = book_(k, { d: q.d, h: q.h, md: q.md, from: b.id, note: "במקום " + nice_(b.d, b.h) + ". " + why }); if (r.err) return r; close_(books_().find((x) => x.id === b.id), "בוטל", "הוזז. " + why); return parent_(k);
}
const late_ = (b) => b.st === "מאושר" && at_(b.d, hr_(b.h)) - Date.now() < (Number(sets_()["ביטול עד"]) || 24) * 36e5;
function cancel_(k, q) {
  const b = books_().find((x) => x.id === q.id && x.c === k.id && LIVE.indexOf(x.st) >= 0), why = String(q.why || "").trim().slice(0, 300); if (!b) return Object.assign(parent_(k), { err: "gone" }); if (why.length < 3) return { err: "why" };
  if (late_(b)) return { err: "late" }; close_(b, "בוטל", why); mail_("ביטול שיעור: " + k.name + ", " + nice_(b.d, b.h), "<p>" + esc_(k.name) + ", " + nice_(b.d, b.h) + ".</p><p>הסיבה: " + esc_(why) + "</p>"); return parent_(k);
}
function close_(b, st, note) { /*CAL>*/ if (b.ev) { try { const e = CalendarApp.getDefaultCalendar().getEventById(b.ev); if (e) e.deleteEvent(); } catch (e) {} } /*<CAL*/ put_("book", b.i, [b.id, b.c, b.name, b.d, b.h, b.md === "z" ? "זום" : "פרונטלי", b.area, st, note || b.note, String(b.at), ""]); }
function decide_(id, yes, note) {
  const b = books_().find((x) => x.id === id); if (!b || LIVE.indexOf(b.st) < 0) return null; if (!yes) { close_(b, "לא מתאים", note || ""); return Object.assign(b, { st: "לא מתאים" }); } if (b.st === "מאושר") return b; let ev = "";
  /*CAL>*/ try { const t = at_(b.d, hr_(b.h)); ev = CalendarApp.getDefaultCalendar().createEvent("שיעור: " + b.name + (b.md === "z" ? " (זום)" : ""), new Date(t), new Date(t + LEN * 6e4), { location: b.md === "z" ? "" : b.area }).getId(); } catch (e) {} /*<CAL*/
  put_("book", b.i, [b.id, b.c, b.name, b.d, b.h, b.md === "z" ? "זום" : "פרונטלי", b.area, "מאושר", note || b.note, String(b.at), ev]); return Object.assign(b, { st: "מאושר" });
}
/* תוצאה מהבית */
const RST = ["נכון בפעם הראשונה", "תיקן לבד", "לא הצליח, ראה פתרון", "תרגיל דומה, צעד אחרי צעד", "", "נתקע גם בתרגיל הדומה", "כתב תשובה, מחכה לקריאה"];
function result_(k, R) {
  if (!R || R.v !== 1 || !Array.isArray(R.L) || R.L.length > 200) return { err: "bad" }; const id = "h" + String(R.id).slice(0, 20) + "_" + (Number(R.run) || 0), d = day_(R.end || Date.now()); if (rows_("raw").some((x) => x.r[0] === id)) return { ok: 1 };
  const nm = R.nm || {}, M = R.L.filter((x) => [3, 5, 6].indexOf(x[4]) < 0), c = (s) => M.filter((x) => x[4] === s).length, tp = R.L.map((x) => nm[x[0]] || x[0]).filter((x, i, a) => a.indexOf(x) === i);
  rawPut_(id, "res", k.id, JSON.stringify(R)); add_("home", [[id, d, k.name, tp.join(", "), M.length, c(0), c(1), c(2), (R.stuck || []).map((n) => nm[n] || n).join(", "), Math.max(1, Math.round((R.sec || 0) / 60)), k.id]]);
  add_("ans", R.L.map((x) => [id, d, k.name, "בית", nm[x[0]] || x[0], String(x[1]).slice(0, 300), String(x[3]).slice(0, 1800), x[2], (RST[x[4]] || "") + (x[9] ? ", נפל בשלב " + x[9] : ""), x[6]])); return { ok: 1 };
}

/* ---------- המורה ---------- */
/* השיאים משני מכשירים מתאחדים: [ניקוד, מתי, בבית, השיאים הקודמים] */
function hi_(a, b) {
  const M = {}, out = {}; [a, b].forEach((H) => Object.keys(H || {}).forEach((g) => { const o = H[g]; if (Array.isArray(o)) M[g] = (M[g] || []).concat(o[3] || [], [[o[0], o[1], o[2] || 0]]); }));
  Object.keys(M).forEach((g) => { const U = []; M[g].sort((x, y) => x[1] - y[1] || x[0] - y[0]).forEach((e) => { if (!U.length || e[0] > U[U.length - 1][0]) U.push(e); }); const l = U.pop(); if (l) out[g] = [l[0], l[1], l[2], U.slice(-15)]; }); return out;
}
function pull_(since) {
  inbox_(); const R = rows_("raw"), res = R.filter((x) => x.r[1] === "res" && Number(x.r[3]) > since).slice(-60).map((x) => ({ c: x.r[2], at: Number(x.r[3]), R: json_(rawGet_(x.i)) })), d = day_(Date.now() - 7 * 864e5);
  return { ok: 1, v: V, now: Date.now(), kids: kids_().map((k) => { delete k.i; return k; }), res: res, books: books_().filter((b) => b.d >= d).map((b) => { const x = Object.assign({}, b); delete x.i; return x; }), lessons: R.filter((x) => x.r[1] === "lesson").map((x) => [x.r[0], x.r[2], Number(x.r[3])]), plans: rows_("plan").map((x) => ({ id: x.r[0], c: x.r[1], a: x.r[3], b: x.r[4], st: x.r[5], t: x.r[6], d: json_(x.r[7]) })), set: sets_() };
}
function teacher_(q) {
  switch (q.a) {
    case "ping": Object.keys(T).forEach(sh_); if (q.url) setPut_("כתובת", q.url); return { ok: 1, v: V, name: SpreadsheetApp.getActiveSpreadsheet().getName(), link: SpreadsheetApp.getActiveSpreadsheet().getUrl(), cal: /*CAL>*/ (() => { try { CalendarApp.getDefaultCalendar().getName(); return 1; } catch (e) { return 0; } })() || /*<CAL*/ 0 };
    case "pull": return pull_(Number(q.since) || 0);
    case "kid": { const o = kids_().find((x) => x.id === q.kid.id), hi = hi_(o && o.hi, q.kid.hi); if (o && o.up > (q.kid.up || 0)) { if (JSON.stringify(hi) !== JSON.stringify(o.hi || {})) kidSave_(Object.assign({}, o, { hi: hi })); return { ok: 1, kid: o }; } kidSave_(Object.assign({}, o || {}, q.kid, { hi: hi })); return { ok: 1 }; }
    case "lesson": { const L = q.L; drop_("log", (r) => r[0] === L.id); drop_("ans", (r) => r[0] === L.id); add_("log", [[L.id].concat(L.log)]); add_("ans", L.ans.map((x) => [L.id].concat(x))); rawPut_(L.id, "lesson", L.c, L.raw); return { ok: 1 }; }
    case "raw": { const x = rows_("raw").find((z) => z.r[0] === q.id); return x ? { ok: 1, raw: rawGet_(x.i) } : { err: "gone" }; }
    case "upd": drop_("upd", (r) => r[0] === q.U.id); add_("upd", [[q.U.id, q.U.c, q.U.name, q.U.d, q.U.did, q.U.better, q.U.prac]]); return { ok: 1 };
    case "plan": { const P = q.P, r = [P.id, P.c, P.name, P.a, P.b, P.st, P.t, JSON.stringify(P.d || null)], o = rows_("plan").find((x) => x.r[0] === P.id); if (o) put_("plan", o.i, r); else add_("plan", [r]); return { ok: 1 }; }
    case "ok": case "no": { const b = decide_(q.id, q.a === "ok", q.note); return b ? { ok: 1, st: b.st } : { err: "gone" }; }
    case "add": { const k = kids_().find((x) => x.id === q.c); if (!k) return { err: "code" }; const id = Utilities.getUuid().slice(0, 8); add_("book", [[id, k.id, k.name, q.d, ("0" + Number(q.h)).slice(-2) + ":00", q.md === "z" ? "זום" : "פרונטלי", k.area, "מחכה", "", String(Date.now()), ""]]); decide_(id, true, ""); return { ok: 1 }; }
    case "drop": { const b = books_().find((x) => x.id === q.id); if (b) close_(b, "בוטל", q.note || "בוטל על ידי המורה"); return { ok: 1 }; }
    case "set": Object.keys(q.set || {}).forEach((k) => setPut_(k, q.set[k])); return { ok: 1 };
    case "way": drop_("way", (r) => (r[0] === q.x && r[1] === q.y) || (r[0] === q.y && r[1] === q.x)); add_("way", [[q.x, q.y, q.m]]); return { ok: 1 };
  }
  return { err: "what" };
}
/* הודעות שהמסך הפרטי ב-Claude השאיר בגיליון */
function inbox_() { rows_("inb").filter((x) => x.r[1] && !x.r[2]).forEach((x) => { let t = "כן"; try { const q = json_(x.r[1]); if (q && q.a !== "pull") { const o = teacher_(q); if (o.err) t = o.err; } } catch (e) { t = "שגיאה"; } sh_("inb").getRange(x.i, 3).setValue(t); }); }

/* ---------- כניסה ---------- */
const out_ = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
function handle_(q) {
  if (q.k != null) { if (q.k !== KEY) return { err: "key" }; return teacher_(q); }
  const C = CacheService.getScriptCache(), bad = Number(C.get("bad") || 0); if (bad > 120) return { err: "busy" }; const k = /^[2-9A-HJKMNP-Z]{8}$/.test(q.c || "") ? kids_().find((x) => x.id === q.c && !x.off) : null; if (!k) { C.put("bad", String(bad + 1), 600); return { err: "code" }; }
  switch (q.a) { case "home": inbox_(); return { ok: 1, name: k.name, g: k.g, hw: k.hwP || null }; case "result": return result_(k, q.R); case "par": return parent_(k); case "book": return book_(k, q); case "cancel": return cancel_(k, q); case "move": return move_(k, q); }
  return { err: "what" };
}
function doPost(e) {
  if (e.parameter && e.parameter.do) return page_(e.parameter, true); const L = LockService.getScriptLock(); let q; try { q = JSON.parse(e.postData.contents); } catch (x) { return out_({ err: "json" }); }
  try { L.waitLock(20000); } catch (x) { return out_({ err: "busy" }); } try { return out_(handle_(q)); } catch (x) { return out_({ err: "fail", msg: String(x && x.message || x).slice(0, 200) }); } finally { L.releaseLock(); }
}
function doGet(e) { const p = (e && e.parameter) || {}; if (p.do) return page_(p, false); return html_("הדרך להצלחה", "<h1>מחובר</h1><p>זאת הכתובת של המערכת בגוגל. מעתיקים אותה לאפליקציה, למסך ״חיבור לגוגל״.</p>"); }
const html_ = (t, b) => HtmlService.createHtmlOutput('<div dir="rtl" style="font-family:Arial;font-size:19px;max-width:480px;margin:40px auto;padding:0 20px;line-height:1.5">' + b + "</div>").setTitle(t).addMetaTag("viewport", "width=device-width, initial-scale=1");
/* אישור או דחייה ישר מהמייל. פתיחת הקישור לא מאשרת כלום, רק הלחיצה על הכפתור */
function page_(p, go) {
  const yes = p.do === "ok"; if (p.t !== sig_(p.do + p.id)) return html_("קישור לא תקף", "<p>הקישור לא תקף.</p>"); const b = books_().find((x) => x.id === p.id); if (!b || LIVE.indexOf(b.st) < 0) return html_("כבר טופל", "<p>הבקשה הזאת כבר טופלה.</p>"); const t = esc_(b.name) + ", " + nice_(b.d, b.h) + (b.md === "z" ? ", בזום" : "");
  if (go) { const L = LockService.getScriptLock(); L.waitLock(20000); try { decide_(p.id, yes, ""); } finally { L.releaseLock(); } return html_("נשמר", "<h1>" + (yes ? "אושר" : "סומן: לא מתאים") + "</h1><p>" + t + ".</p><p>ההורים רואים את זה בדף שלהם." + (yes ? " השיעור נוסף ליומן שלך." : "") + "</p>"); }
  return html_("בקשה לשיעור", "<p>" + t + "</p>" + '<form method="post" target="_top" action="' + esc_(sets_()["כתובת"]) + '"><input type="hidden" name="do" value="' + esc_(p.do) + '"><input type="hidden" name="id" value="' + esc_(p.id) + '"><input type="hidden" name="t" value="' + esc_(p.t) + '"><button style="font-size:19px;padding:12px 26px;border:0;border-radius:10px;background:' + (yes ? "#0B8043" : "#12212B") + ';color:#fff">' + (yes ? "לאשר את השיעור" : "לא מתאים לי") + "</button></form>");
}
