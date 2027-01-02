# סיפורים: לכל נושא שיש לו סיפור, התשובה זהה לתרגיל, הביטוי הנכון נותן את התשובה, והשלבים עובדים
import sys,re,math
from playwright.sync_api import sync_playwright
show=int(sys.argv[1]) if len(sys.argv)>1 else 0
SUP=str.maketrans('⁰¹²³⁴⁵⁶⁷⁸⁹','0123456789')
def val(e):
    t=e.replace('−','-').replace('·','*').replace('×','*').replace(':','/').strip()
    t=re.sub(r'√\((.+)\)$',r'math.sqrt(\1)',t); t=re.sub(r'√(\d+)',r'math.sqrt(\1)',t)
    t=re.sub(r'(\d+) (\d+/\d+)',r'(\1+\2)',t) if not re.search(r'[*+\-] \d+ \d+/',t) else re.sub(r'(\d+) (\d+/\d+)',r'(\1+\2)',t)
    t=re.sub(r'([⁰¹²³⁴⁵⁶⁷⁸⁹]+)',lambda m:'**'+m.group(1).translate(SUP),t)
    t=re.sub(r'(\d+)/(\d+) / (\d+)/(\d+)',r'(\1/\2)/(\3/\4)',t); t=re.sub(r'^(\d+) / (\d+)/(\d+)$',r'\1/(\2/\3)',t)
    if re.search(r'[a-zA-Zא-ת=]',t.replace('math.sqrt','')): return None
    try: return eval(t)
    except Exception: return None
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('file:///home/claude/derech/dt/index.html');g.wait_for_timeout(300)
    r=g.evaluate('''()=>Object.keys(STORY).map(n=>{const D=N[n],o={n,t:D.t,g:D.g,made:0,tried:0,bad:[],ex:[]};if(!D){o.bad.push("no node");return o}for(let i=0;i<160;i++){const q=D.gen?D.gen(i%9,{miss:[],tm:false}):D.I[i%D.I.length];o.tried++;const w=storyOf(q,n);if(!w)continue;o.made++;if(/undefined|NaN|null/.test(w.q+(w.so||[]).join()+(w.sy||"")))o.bad.push("text "+w.q);const mt=MTH[n]?MTH[n].o[0][0]:null,A=stepsOf({n,q,mt}),B=stepsOf({n,q:w,mt});if(A&&!B)o.bad.push("steps lost: "+w.q.slice(0,50));if(A&&B&&B.length!==A.length+(w.so?1:0))o.bad.push("steps "+A.length+" "+B.length+": "+w.q.slice(0,60));if(B&&w.so&&blanks(B[0])[0]!==w.so.join("|"))o.bad.push("first step "+blanks(B[0])[0]);if((w.so||[]).some(x=>/[\\[\\]|{}]/.test(x)))o.bad.push("chars "+w.so);if(o.ex.length<400)o.ex.push([w.q,w.so||null,w.sy||"",w.t==="num"?w.a:w.o[0],w.t,q.x||"",w.sd||""])}return o})''')
    tot=0
    for o in r:
        bad=list(o['bad'])
        for q,so,sy,a,t,x,sd in o['ex']:
            if t=='num' and so:
                v=val(so[0]);
                if v is not None and abs(v-a)>1e-6: bad.append(f'value {so[0]}={v} vs {a}: {q}')
                for w in so[1:]:
                    u=val(w)
                    if u is not None and abs(u-a)<1e-6: bad.append(f'wrong option works {w}={u}: {q}')
        tot+=o['made']; print(('BAD ' if bad else 'ok  ')+o['n'],o['t'],o['g'],f"{o['made']}/{o['tried']}",list(dict.fromkeys(bad))[:4])
        seen=set()
        for q,so,sy,a,t,x,sd in o['ex']:
            k=re.sub(r'\d+','#',q)
            if k in seen or len(seen)>=show: continue
            seen.add(k); print('     ',q,'=>',a,'|',sd,'|',so,'|',sy)
    print('stories',tot,'ERR',er)
