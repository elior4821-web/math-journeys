/* ---------- משפחות הנושאים, מהקל לקשה ---------- */
const FAMX = {
  nms: ["nxt", "tens", "cmpn", "nlin", "seq1", "odd", "plc3", "place", "rnd", "mil"], cnt: ["add10", "ten2", "add20", "mis", "addu", "add", "addv", "avert"], big: ["mulm", "mul1", "divm", "div1", "mul", "div", "x10", "mten", "divr", "dv1", "orp", "order", "mul21", "mul22", "divl", "dv2", "prm", "div2", "est", "ord2"],
  mea: ["clk1", "rul", "dur1", "clk2", "cmm", "mon", "clk3", "dur"],
  frac: ["half", "frm", "frl", "frc", "frq", "frb", "fre", "frc2", "fra", "frd", "frd2", "fqu", "frx", "frxm", "frxx", "fdv", "fwh"], dec: ["decm", "dnl", "decc", "decr", "deca", "frdc", "dec10", "decx", "decd", "rep"], pct: ["prc", "ppc", "pwh", "dsc", "grw"],
  pol: ["shp", "tsd", "sym", "angt", "tga", "prl", "dgn", "qd5", "til", "hgt"], rto: ["msr", "rat", "scl", "scm"],
  word: ["w0", "w1", "w2", "wfr", "w3", "scl", "wq", "spd", "lnm", "lpr"], geo: ["shp", "angt", "ar1", "per", "area", "per2", "pra", "tri", "tri2", "trp", "cmp", "cir1", "crc", "angv", "ang", "iso", "para", "pyt", "cong", "sim", "quadr"],
  alg: ["sqr", "sgn", "subs", "like", "eqa", "dis", "eqb", "eqc", "lin", "sys", "exp", "sqe", "fac", "bin", "trin", "quad", "parab", "slp", "lne", "dst", "qmd", "cir", "lgm", "vec"],
  data: ["pic1", "pic2", "chart", "avg", "med", "lik", "wavg", "sdv", "prb", "prb2", "prd", "cnd", "brn", "nrm"], sol3: ["solm", "sol", "net", "vol", "vlt", "sur", "latr", "vcyl", "vpyr", "sp3", "vec"],
  trig: ["pyt", "trg", "trs", "elv", "sinl", "cosl", "unt", "idn", "teq", "sp3"], seq: ["ari", "gse", "grw", "lgm"], calc: ["der", "ext", "inv", "tng", "chn", "itg", "dfi"],
  eread: ["lcase", "lname", "let", "lhear", "lpic", "dec1", "cvcp", "dec2", "digp", "s1", "flu5", "s2", "s3", "e5", "flu6", "s4", "e6", "e7", "s5", "e8", "s9", "e9", "s10", "e10"], eword: ["ear", "v1", "v2", "v3", "v7", "v4", "v5", "v9", "v10", ...Object.keys(THEMES)],
  egram: ["pron", "be", "prp", "art", "imp", "ps", "can", "thr", "plu", "poss", "qw", "pc", "past", "was", "pirr", "objp", "som", "comp", "sup", "goi", "psc", "fut", "mod", "adv", "cnj", "pcs", "prf", "con", "pas", "ger", "usd", "rpt", "rel", "con2", "rpt2"], eord: ["ord"], talk: ["spk1", "spk2", "spk3"],
  lang: Object.keys(N).filter((n) => N[n].s === "la"), heb: ["hflu", "h3", "h4", "h5", "h6", "h7", "h8", "h9"], wr: ["wdes", "wstr", "wins", "wlet", "lwrite", "wopi", "wcmp", "wsum", "lw7", "lw8", "lw9"], rate: ["rt3", "rt4", "rt5", "rt6", "rt7", "rt9"]
};
/* ---------- עזרים ---------- */
const $ = (s) => document.querySelector(s);
function h(tag, props, ...kids) {
  const [head, ...cls] = tag.split("."); const [name, id] = head.split("#");
  const el = document.createElement(name || "div");
  if (id) el.id = id; if (cls.length) el.className = cls.filter(Boolean).join(" ");
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v); else if (k === "value") el.value = v; else if (k === "svg") el.innerHTML = v; else el.setAttribute(k, v === true ? "" : v);
  }
  for (const k of kids.flat(9)) if (k != null && k !== false) el.append(typeof k === "string" ? k.replace(/([?!.])״/g, "$1\u2060״") : k);   /* הגרש הסוגר לא יורד לבד לשורה הבאה */
  return el;
}
const mk = (area) => ({ get(k) { try { return JSON.parse(area().getItem(k)); } catch { return null; } }, set(k, v) { try { area().setItem(k, JSON.stringify(v)); return true; } catch { return false; } }, del(k) { try { area().removeItem(k); } catch {} } });
const store = mk(() => sessionStorage), disk = mk(() => localStorage);
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clean = (t, n = 40) => String(t == null ? "" : t).replace(/\s+/g, " ").trim().slice(0, n);
const btn = (label, onclick, cls = "primary", props = {}) => h("button." + cls.split(" ").join("."), { onclick, type: "button", ...props }, label);
const mmss = (ms) => { const s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const clone = (x) => JSON.parse(JSON.stringify(x));

