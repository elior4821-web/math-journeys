# מסלול הבדיקה: באיזה סדר נשאלים נושאים כשהכול נכון, הכול לא נכון, או לסירוגין. t29.py [כיתות]
import sys
from playwright.sync_api import sync_playwright
gs=[float(x) for x in (sys.argv[1] if len(sys.argv)>1 else '1,2,3,4').split(',')]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('file:///home/claude/derech/dt/index.html');g.wait_for_timeout(300)
    for x in g.evaluate(r'''(GS)=>{const O=[];for(const gr of GS)for(const t of topicsOf(gr).filter(t=>TP[t].s==="ma"))for(const [nm,f] of [["נכון",()=>true],["לא נכון",()=>false],["לסירוגין",(k)=>k%3!==2]]){const s=newState({name:"בדיקה",grade:gr,meet:false});s.build="ball";s.plan=[{k:"choose"}];s.i=0;reduce(s,"h",{type:"goto",v:{t}});const L=[];let n=0,k=0;
        while(n++<60){const st=s.plan[s.i],i=s.i,r=s.r[i]||{};if(!st||st.k==="end"||st.k==="choose"){L.push("■");break}if(st.k==="teach"){L.push("["+N[st.n].t+"]");reduce(s,"h",{type:"endT"});continue}if(st.k!=="it"){L.push(st.k);break}
          const ok=f(k++);L.push(N[st.n].t+(ok?"✓":"✗"));const q=st.q;if(q.t==="mc"){reduce(s,"g",{type:"sel",i,v:ok?0:1});reduce(s,"g",{type:"submit",i})}else reduce(s,"g",{type:"submit",i,text:ok?String(q.a):"997"});reduce(s,"h",{type:"judge",i,v:ok?"good":"un"})}
        O.push([GRADES[gr],tn(t,gr),nm,L.join(" ← ")])}return O}''',gs): print(*x,sep=' | ')
    print('ERR',er)
