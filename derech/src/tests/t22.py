# המשחקים החדשים: בועות, מילים, בעיטות, נקודות וריבועים, המקל האחרון, ותיעוד השיאים
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8279','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
def ck(n,ok,x=''): print('ok ' if ok else 'BAD',n,str(x)[:200]); (ok or bad.append(n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},**k).new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8279/';T=dev(390,800,device_scale_factor=2);K=dev(1100,860);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    # שאלות הבועות: תשובה נכונה, ואין תשובה כפולה
    K.goto(U);q=K.evaluate('''()=>{const bad=[],ex={};const ev=(t)=>{let s=t.replace(/−/g,"-").replace(/×/g,"*").replace(/:/g,"/").replace(/(\\d+)%/g,"($1/100)").replace(/√(\\d+)/g,"Math.sqrt($1)").replace(/²/g,"**2").replace(/³/g,"**3").replace(/⁴/g,"**4").replace(/⁵/g,"**5").replace(/⁶/g,"**6").replace(/⁷/g,"**7");return Function("return "+s)()};for(const g of [1,2,3,4,5,6,7,8,9,10,11,12]){ex[g]=[];for(let i=0;i<400;i++){const z=bubQ(g,i%30);let v;try{v=ev(z[0])}catch(e){bad.push("ev "+z[0]);continue}if(Math.abs(v-z[1])>1e-9||!Number.isInteger(z[1]))bad.push(g+" "+z[0]+" = "+z[1]+" / "+v);if(g<7&&z[1]<0)bad.push("neg "+z[0]);if(i<6)ex[g].push(z[0])}}return {bad:bad.slice(0,8),ex}}''');ck('bubble maths',not q['bad'],q['bad'] or json.dumps(q['ex'],ensure_ascii=False)[:400])
    w=K.evaluate('[wrdOf(0).length,wrdOf(1).length,wrdOf(0).slice(0,12).map(x=>x.w).join(" ")]');ck('word lists',w[0]>40 and w[1]>40,w)
    B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('kidOf("נועם");disk.set("zinuk-hi",{"נועם":{snake:[2,1767000000000],bub:[1,1767000000000]}})');T.evaluate('tact({type:"setup",o:{name:"נועם",grade:5,len:50,meet:false,list:DEF[5],hi:hiLite("נועם")}})');K.wait_for_function('S&&S.screen==="run"');K.evaluate('S.build="ball";S.plan=[{k:"choose"}];S.i=0;commit()');T.wait_for_function('S.plan[0].k==="choose"');T.evaluate('tact({type:"break",ms:300000})');K.wait_for_function('S.plan[S.i].k==="break"');W(300);K.screenshot(path='/tmp/g0.png',full_page=True);ck('pick screen',K.locator('.gpick button').count()==20,K.locator('.gpick button').count());ck('my records',K.locator('.myhi li').count()==2,K.locator('.myhi').inner_text().replace('\n',' | '))
    K.evaluate('arcPick("bub")');K.wait_for_timeout(2600);K.screenshot(path='/tmp/g1.png')
    for i in range(6): K.evaluate('(()=>{const s=arc.s,k=s.B.find(b=>b.v===s.a);if(k){k.y=250;ARC.bub.down(s,k.x,k.y)}})()');K.wait_for_timeout(850)
    v=K.evaluate('arc.s.score');ck('bubbles score',v>=6,v);K.wait_for_timeout(700);K.screenshot(path='/tmp/g1b.png');W(300);ck('teacher sees score',T.evaluate('S.r[S.i].best.bub')==v or T.evaluate('S.r[S.i].best.bub')>=6,T.locator('main').first.inner_text()[:160].replace('\n',' | '))
    for g,f in (('hwd','g2'),('ewd','g3')):
        K.evaluate('(g)=>arcPick(g)',g);K.wait_for_timeout(1700);K.evaluate('ARC[arc.game].down(arc.s,...(()=>{const t=arc.s.T.find(t=>!t.u&&t.c===arc.s.w[0]);return [t.x,t.y]})())');K.wait_for_timeout(150);K.screenshot(path=f'/tmp/{f}.png')
        for r in range(3):
            K.evaluate('(()=>{const s=arc.s,G=ARC[arc.game];for(let i=s.in;i<s.w.length;i++){const t=s.T.find(t=>!t.u&&t.c===s.w[i]);G.down(s,t.x,t.y)}})()');K.wait_for_timeout(1000)
        ck(g+' score',K.evaluate('arc.s.score')==3,K.evaluate('arc.s.score+" "+arc.s.p.w'))
    K.evaluate('arcPick("goal")');K.wait_for_timeout(1700);K.screenshot(path='/tmp/g4.png');gl=0
    for i in range(14):
        K.wait_for_function('!arc.s.b&&!arc.s.m||arc.s.over',timeout=5000)
        if K.evaluate('arc.s.over'):break
        K.keyboard.press('Space');K.wait_for_timeout(380)
        if i==1:K.screenshot(path='/tmp/g4b.png')
        K.wait_for_timeout(700)
    ck('goal plays',K.evaluate('arc.s.score')>0 or K.evaluate('arc.s.miss')==3,K.evaluate('JSON.stringify([arc.s.score,arc.s.miss])'))
    # שניים: נקודות וריבועים
    T.evaluate('tact({type:"duo",op:"new",k:"dots"})');K.wait_for_function('S.r[S.i].duo&&S.r[S.i].duo.k==="dots"');n=0
    while not K.evaluate('S.r[S.i].duo.w') and n<60:
        D,me=((K,'g') if K.evaluate('S.r[S.i].duo.t')=='g' else (T,'h'));D.wait_for_function('(m)=>S.r[S.i].duo.t===m',arg=me);D.evaluate('(m)=>{const d=S.r[S.i].duo;document.querySelectorAll(".dl:not([disabled])")[rnd(document.querySelectorAll(".dl:not([disabled])").length)].click()}',me);n+=1;W(70)
        if n==17:K.wait_for_timeout(150);K.screenshot(path='/tmp/g5.png');T.screenshot(path='/tmp/g5t.png',full_page=True)
    d=K.evaluate('S.r[S.i].duo');ck('dots finished',d['w'] and n==31 and all(d['q']),[d['w'],d['sc'],n])
    T.evaluate('tact({type:"duo",op:"new",k:"nim"})');K.wait_for_function('S.r[S.i].duo&&S.r[S.i].duo.k==="nim"');W(200);n=0;K.screenshot(path='/tmp/g6.png');T.screenshot(path='/tmp/g6t.png',full_page=True)
    while not K.evaluate('S.r[S.i].duo.w') and n<30:
        me=K.evaluate('S.r[S.i].duo.t');D=K if me=='g' else T;D.wait_for_function('(m)=>S.r[S.i].duo.t===m',arg=me);D.locator('.nimb button:not([disabled])').last.click();n+=1;W(160)
    d=K.evaluate('S.r[S.i].duo');ck('nim finished',d['w'] and d['n']==0,[d['w'],d['sc'],n])
    T.evaluate('tact({type:"finish"})');W(600);print(T.evaluate('gameRows(S).join(" || ")'));H=T.evaluate('disk.get("zinuk-hi")')['נועם'];ck('record kept with history',H['bub'][0]>=6 and H['bub'][3][0][0]==1,json.dumps(H,ensure_ascii=False))
    T.evaluate('hiPut("נועם",[{g:"bub",v:99,at:Date.now(),home:1}]);openPage({k:"kid",name:"נועם"})');W(200);T.evaluate('document.querySelectorAll("details").forEach(d=>d.open=true)');W(100);ck('record table',T.locator('.hit tbody tr').count()>=3,T.locator('.hit').inner_text().replace('\n',' | '));T.locator('.hit').scroll_into_view_if_needed();T.screenshot(path='/tmp/g7.png',full_page=True)
    m=T.evaluate('(()=>{hiMerge("נועם",{snake:[9,1768000000000,0,[[5,1767500000000,0]]],bub:[40,1767900000000,0,[]]});const H=hiFor("נועם");return [H.snake,H.bub[0],H.bub[3].map(x=>x[0])]})()');ck('merge two devices',m[0][0]==9 and [x[0] for x in m[0][3]]==[2,5] and m[1]==99,m)
    print('ERRORS',er);print('BAD',bad)
finally: srv.kill();ps.kill()
