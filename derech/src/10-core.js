<script>
"use strict";
/* ===== מפת הידע. כל נושא (N) יודע על מה הוא נשען (pre). כשנושא נופל, האפליקציה יורדת אל מה שמתחתיו עד שמוצאת את השורש =====
   ב-o התשובה הראשונה היא הנכונה. a = תשובה מספרית. why = איך נשמע הסבר טוב לשאלה הזאת. weak = סימן שההבנה חסרה. {…} = ביטוי משמאל לימין */
const GRADES = { 1: "א׳", 2: "ב׳", 3: "ג׳", 4: "ד׳", 5: "ה׳", 6: "ו׳", 7: "ז׳", 8: "ח׳", 9: "ט׳, הקבצה ב׳", 9.5: "ט׳, הקבצה א׳", 10: "י׳, 3 יח״ל", 10.5: "י׳, 4–5 יח״ל", 11: "י״א, 3 יח״ל", 11.5: "י״א, 4–5 יח״ל", 12: "י״ב, 3 יח״ל", 12.5: "י״ב, 4–5 יח״ל" };
const SUBJ = { en: "אנגלית", ma: "מתמטיקה", la: "לשון", he: "עברית" };
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), P = (a) => a[Math.floor(Math.random() * a.length)];
const gcd = (a, b) => (b ? gcd(b, a % b) : a), F = (a, b) => `${a}/${b}`, D2 = (x) => String(Math.round(x * 1000) / 1000), TH = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, ",");
const num = (q, x, a, why, weak, diag = {}, e = {}) => { a = Math.round(a * 1e6) / 1e6; delete diag[a]; return { t: "num", q, x, a, why, weak, diag, ...e }; };
const mc = (q, o, why, weak, diag = {}, e = {}) => { delete diag[o[0]]; return { t: "mc", q, o: [...new Set(o)], why, weak, diag, ...e }; };
const HOW = "כמה זה?", fv = (x) => { const [a, b] = x.split("/"); return a / b; }, pcs = (n) => (n === 1 ? "חתיכה אחת" : `${n} חתיכות`), times = (n) => (n === 2 ? "פעמיים" : `${n} פעמים`);
const N = {};

