# בדיקת השלבים של הבנת הנקרא: כל משפט קיים בקטע, האפשרויות שונות זו מזו, ולכל שאלה יש הסבר
import sys
from playwright.sync_api import sync_playwright
show=sys.argv[1].split(',') if len(sys.argv)>1 else []
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:400]));g.goto('file:///home/claude/derech/dt/index.html');g.wait_for_timeout(400)
    r=g.evaluate('''(show)=>{const bad=[],out=[];let n=0;const SS=(tx)=>TX[tx].map((p,i)=>p.tb?null:[p,sentsOf(tx).filter(x=>x.p===i).map(x=>x.t).join(" ")]).filter(Boolean);
    for(const tx of Object.keys(RX)){ if(!TX[tx]){bad.push("no text "+tx);continue} if(RX[tx].g.length!==TX[tx].length)bad.push(tx+" gists "+RX[tx].g.length+" of "+TX[tx].length); SS(tx).forEach(([a,c])=>{if(a!==c)bad.push(tx+" split: "+a.slice(0,60)+" <> "+c.slice(0,60))}) }
    for(const k of Object.keys(N)){const D=N[k];if(D.s!=="he"||!D.sets)continue;D.sets.forEach(L=>{const tx=L[0].tx,M=L.filter(q=>q.t==="mc");if(!RX[tx]){bad.push("no RX "+tx);return}if(RX[tx].q.length!==M.length)bad.push(tx+" q "+RX[tx].q.length+" of "+M.length);
      M.forEach((q,i)=>{n++;const X=rxOf(q);if(!X){bad.push(tx+" "+i+" none");return}const [k0,ev,br,M2]=X;if(ev&&!evAt(tx,ev))bad.push(tx+" "+i+" EV missing: "+ev);if(Array.isArray(M2))M2.forEach(m=>{const z=evAt(tx,m);if(!z)bad.push(tx+" "+i+" other missing: "+m);else if(ev){const e=evAt(tx,ev);if(z[0]<=e[1]&&z[1]>=e[0])bad.push(tx+" "+i+" other same as ev "+m)}});if(M2&&M2.mk)M2.mk.forEach(m=>{if(!evAt(tx,m))bad.push(tx+" mk "+m)});
        const S1=stepsOf({n:k,q});if(!S1||S1.length!==3){bad.push(tx+" "+i+" steps "+(S1&&S1.length));return}
        S1.forEach((s,j)=>{const O=blanks(s)[0].split("|");if(new Set(O).size!==O.length||O.length<3)bad.push(tx+" "+i+"."+j+" options "+O.join(" / "));if(/[\\[\\]{}]/.test(O.join("")))bad.push(tx+" chars");O.forEach(o=>{if(o.length>112)bad.push(tx+" "+i+"."+j+" long "+o.length+": "+o);if((o.replace(/([א-ת])״([א-ת])(?![א-ת״])/g,"$1$2").match(/״/g)||[]).length%2)bad.push(tx+" quote: "+o)});if(!s.y)bad.push(tx+" no why")});
        if(show.includes(tx)||show.includes("all"))out.push("## "+tx+" | "+q.q+" ["+(k0||q.tag)+"]\\n   2: "+blanks(S1[1])[0].split("|").map((o,z)=>(z?"- ":"* ")+o).join("\\n      ")+"\\n   = "+q.o[0]+"  << "+br)})})}
    return [n,bad,out]}''',show)
    print('questions',r[0]);print('BAD',len(r[1]));[print('  ',x) for x in r[1]];[print(x) for x in r[2]];print('ERR',er)
