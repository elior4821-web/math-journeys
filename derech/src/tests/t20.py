# בדיקת קטעי הקריאה: כל ציטוט נמצא בקטע, התשובה הנכונה לא תמיד הארוכה, ואין כפילויות
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8277','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();g.on('pageerror',lambda e:print('ERR',str(e)[:400]));g.goto('http://127.0.0.1:8277/')
    o=g.evaluate('''()=>{const bad=[],st={};for(const n of Object.keys(N).filter(n=>N[n].sets)){const r=st[n]={sets:N[n].sets.length,q:0,long:0,w:[]};for(const L of N[n].sets){const tx=L[0].tx&&TX[L[0].tx];if(L[0].tx&&!tx)bad.push(n+" no text "+L[0].tx);const full=tx?tx.map(p=>p.h?p.h:p.tb?p.tb.flat().join(" | "):p).join(" "):"";if(tx)r.w.push(full.split(/\\s+/).length);
      for(const q of L){if(q.tx!==L[0].tx)bad.push(n+" mixed "+q.q);if(q.t!=="mc")continue;r.q++;const m=/^מראה בטקסט: ״([\\s\\S]+)״$/.exec(q.why);if(N[n].s==="en"){const X=rxOf(q),S1=stepsOf({n,q});if(!X||!S1||S1.length!==3)bad.push("en steps "+q.q);else{const z=X[1]&&evAt(q.tx,X[1]);if(X[1]&&!z)bad.push("en ev "+X[1]);S1.forEach(p=>blanks(p).forEach(b=>{const o=b.split("|");if(o.length<3||new Set(o).size!==o.length)bad.push("en opts "+b)}))}}else if(tx){if(!m)bad.push("no ev "+q.q);else if(!full.includes(m[1]))bad.push(L[0].tx+" ציטוט לא נמצא: "+m[1])}
        const l=q.o.map(x=>x.length);if(l[0]>Math.max(...l.slice(1)))r.long++;if(new Set(q.o).size!==q.o.length||q.o.length<4)bad.push("opts "+q.q)}}}return {bad,st}}''')
    for k,v in o['st'].items(): print(k,v)
    print('BAD',len(o['bad'])); [print(' ',x) for x in o['bad']]
finally: srv.kill()
