# השלבים במתמטיקה: מספרים שבורים, ״למה״ בכל שלב, ציור בכל נושא, ורמז שלא מגלה את התשובה. שימוש: t34.py [נושאים] [--show]
import sys
from playwright.sync_api import sync_playwright
NS=[a for a in sys.argv[1:] if not a.startswith('--')];show='--show' in sys.argv
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('file:///home/claude/derech/dt/index.html');g.wait_for_timeout(300)
    r=g.evaluate('''(NS)=>{const bad={},rv=[],add=(n,t)=>{(bad[n]=bad[n]||new Set()).add(t)};let c=0,hp=0,hy=0;
     for(const n of Object.keys(N)){if(!STP[n]||N[n].s!=="ma"||(NS.length&&!NS.includes(n)))continue;let pic=0;const seen=new Set();
      for(let k=0;k<120;k++){const q=N[n].gen?N[n].gen(k%24,{miss:[],tm:false,mx:3}):N[n].I[k%N[n].I.length];c++;
       for(const mt of (MTH[n]?MTH[n].o.map(x=>x[0]):[null])){if(q.pic)pic=1;const st={n,q,mt},L=stepsOf(st);if(!L){add(n,"אין שלבים: "+q.q.slice(0,60)+" "+(q.x||""));continue}
        const T=[q.q,q.x||"",q.why||"",...(q.o||[]),...L.flatMap(s=>[s.d,...s.x,s.y||""])].join(" ~ ");const m=/[^~]*(NaN|undefined|Infinity|\\d\\.\\d{5,})[^~]*/.exec(T);if(m)add(n,"מספר שבור: "+m[0].trim().slice(0,120));
        const V=[];L.forEach((s,i)=>{if(!s.y)add(n,"אין למה: "+s.d.slice(0,60));let e=null;if(s.p){pic=1;try{e=picture(s.p)}catch(x){add(n,"ציור נופל: "+x.message+" "+JSON.stringify(s.p).slice(0,80))}if(e&&e.textContent&&/NaN|undefined/.test(e.outerHTML))add(n,"ציור שבור: "+JSON.stringify(s.p).slice(0,90))}
         const h0=hideAns(st,[s],[],V.slice())[0],A=blanks(s).map(a=>parseNum(a.split("|")[0])).filter(v=>v!=null).map(Math.abs).filter(v=>h0.hd.has(v));
         if(A.length){if(h0.y&&A.some(v=>(h0.y.match(/\\d+(\\.\\d+)?/g)||[]).map(Number).includes(v)))add(n,"הרמז מגלה בטקסט: "+h0.y.slice(0,90));if(h0.y!==s.y)hy++;
          if(s.p&&!s.pb&&e){const k0=Object.keys(s.p)[0],x=maskPic(picture(s.p),s.p,h0.hd);if(x&&x.outerHTML!==e.outerHTML)hp++;if(!PREAD.has(k0)&&!s.p[k0].keep&&[...x.querySelectorAll("text")].some(t=>t.textContent.trim()&&t.getAttribute("fill")!==(k0==="nl"?INK:k0==="ax"?"#4C5F6A":"")&&A.includes(+t.textContent)))add(n,"הרמז מגלה בציור: "+s.d.slice(0,50));
           const key=n+i+k0;if(x&&x.outerHTML!==e.outerHTML&&!seen.has(key)){seen.add(key);rv.push(n+" "+(i+1)+" "+k0+" | "+s.x.join(" ; ").slice(0,60)+" | "+[...x.querySelectorAll("text")].map(t=>t.textContent).join(" ").slice(0,80)+" | "+(h0.y||"").slice(0,90))}}}
         blanks(s).forEach(a=>{const v=parseNum(a.split("|")[0]);if(v!=null)V.push(Math.abs(v))})})}}
      if(!pic)add(n,"אין ציור בשום שלב")}
     return [c,hp,hy,Object.entries(bad).flatMap(([n,s])=>[...s].slice(0,4).map(t=>n+" "+t)),rv]}''',NS)
    print('תרגילים',r[0],'| רמזים שהציור בהם הוסתר',r[1],'| רמזים שהטקסט בהם הוסתר',r[2])
    if show:print('\n'.join(r[4]))
    print('\n'.join('BAD '+x for x in r[3]));print('ERR',er);print('BAD',len(r[3]))
