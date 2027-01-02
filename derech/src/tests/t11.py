# משחקים: ריצה ארוכה של כל משחק עם מקשים אקראיים, וצילום
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8237','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':1100,'height':860});g.on('pageerror',lambda e:er.append(str(e)[:300]));g.goto('http://127.0.0.1:8237/');g.wait_for_timeout(400)
    print(g.evaluate(r'''()=>{const out={};const cv=document.createElement("canvas");cv.width=600;cv.height=600;const c=cv.getContext("2d");for(const [k,G] of Object.entries(ARC)){if(!G.init)continue;const R=[];let er="";for(let r=0;r<30&&!er;r++){const s=G.init();let n=0;try{while(!s.over&&n<9000){n++;const held={};if(G.pad.length&&Math.random()<.12){const q=G.pad[Math.floor(Math.random()*G.pad.length)];if(G.key)G.key(s,q);held[q]=Math.random()<.5}if(G.drag&&Math.random()<.5)G.point(s,Math.random()<.85&&s.B&&s.B[0]?s.B[0].x:Math.random()*G.w);if(G.down&&Math.random()<.05)G.down(s,Math.random()*G.w,Math.random()*G.h);if(k==="plane"&&!s.idle){const t=s.g.find(z=>z.x>60);if(t&&s.y>t.y+t.h*.62)G.key(s,"go")}G.step(s,16,held);if(n%60===0)G.draw(c,s);if(!Number.isFinite(s.score))throw Error("score "+s.score)}G.draw(c,s)}catch(e){er=e.message+" "+(e.stack||"").split("\n")[1]}R.push(s.score)}out[k]=er||"max "+Math.max(...R)+" avg "+(R.reduce((a,b)=>a+b,0)/R.length).toFixed(1)}
      for(const k of ["c4","xo"]){const W={};for(let i=0;i<60;i++){let d=duoNew(k),n=0;while(!d.w&&n++<60)duoPut(d,d.t,d.t==="h"?duoAI(d):(M=>M[Math.floor(Math.random()*M.length)])([0,1,2,3,4,5,6,7,8].filter(v=>v<(k==="c4"?7:9)&&duoSlot(d,v)>=0)));W[d.w]=(W[d.w]||0)+1}out[k]=JSON.stringify(W)}return JSON.stringify(out,null,1)}'''))
    # שיעור אמיתי: הפסקה, שיאים ומשחק מול המורה
    def dev(w,h,**k):
        x=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();x.set_default_timeout(9000);x.on('pageerror',lambda e:er.append(str(e)[:400]));return x
    U='http://127.0.0.1:8237/';T=dev(390,800);K=dev(1100,860);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('disk.set("zinuk-hi",{"נועם":{snake:[2,1],merge:[40,1]}})');T.fill('#nm','נועם');B(T,'ו׳',True);B(T,'רק בדיקה');(K.wait_for_timeout(300),K.locator('.bpick button').count() and K.locator('.bpick button').first.click());W()
    print('hi from teacher',K.evaluate('JSON.stringify(S.hi)'));B(T,'הפסקה',True);W();B(T,'5 דקות');W();K.screenshot(path='/tmp/g0.png',full_page=True);print('left',K.evaluate('Math.round((S.r[S.i].until-Date.now())/1000)'))
    for k in ['snake','runner','plane','stars','bricks','tower','blocks','merge','pairs','maze']:
        K.evaluate('(k)=>{arcPick(k);arc.cd=0}',k);K.evaluate('''(k)=>{const G=ARC[k],s=arc.s;cancelAnimationFrame(arc.raf);for(let n=0;n<420&&!s.over;n++){if(G.pad.length&&Math.random()<.1)G.key(s,G.pad[Math.floor(Math.random()*G.pad.length)]);if(G.drag&&s.B&&s.B[0])G.point(s,s.B[0].x);if(G.down&&n%60===0){const o=(s.L||[])[0];o?G.down(s,o.x,o.y):G.down(s,60+Math.random()*260,40+Math.random()*300)}if(k==="plane"){s.idle=0;const t=s.g.find(z=>z.x>60);if(s.y>(t?t.y+t.h*.62:200))G.key(s,"go")}G.step(s,16,{})}s.over=false;arcPaint();arcReport(true)}''',k);K.wait_for_timeout(80);K.locator('.arcade').screenshot(path=f'/tmp/g-{k}.png')
    W(400);print('best on teacher',T.evaluate('JSON.stringify([S.r[S.i].best,disk.get("zinuk-hi")])')[:400]);T.screenshot(path='/tmp/g1.png',full_page=True)
    B(T,'ארבע בשורה');W(400);
    for i in range(8):
        for D,me in ((K,'g'),(T,'h')):
            if K.evaluate('S.r[S.i].duo.w'):break
            if K.evaluate('S.r[S.i].duo.t')==me: D.locator('.c4c:not([disabled])').nth(i%7 if me=='g' else 3).click();W(150)
    K.screenshot(path='/tmp/g2.png',full_page=True);T.screenshot(path='/tmp/g3.png',full_page=True);print('duo',K.evaluate('JSON.stringify(S.r[S.i].duo).slice(0,200)'))
    K.evaluate('S.r[S.i].until=Date.now();commit()');W(600);K.screenshot(path='/tmp/g4.png',full_page=True);print(K.locator('.arcade').inner_text()[:300]);print(er)
finally:srv.kill();ps.kill()
