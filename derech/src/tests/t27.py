# סיפורים בז׳ ומעלה, בשני מכשירים ובבית: ביחד שלב אחרי שלב, לבד, ורק תשובה
import subprocess,time,sys
from playwright.sync_api import sync_playwright
nodes=(sys.argv[1] if len(sys.argv)>1 else 'eqa,pyt,lin,ari,der,order').split(',');gr=float(sys.argv[2]) if len(sys.argv)>2 else 8;TY=sys.argv[3] if len(sys.argv)>3 else 'word'
srv=subprocess.Popen(['python3','-m','http.server','8285','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8285/';T=dev(390,800,device_scale_factor=2);K=dev(1100,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=200:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('(g)=>tact({type:"setup",o:{name:"נועם",grade:g,len:50,meet:false,list:DEF[g]}})',gr);K.wait_for_function('S&&S.screen==="run"');K.evaluate('S.build="ball";S.plan=[{k:"choose"}];S.i=0;commit()');T.wait_for_function('S.plan[0].k==="choose"')
    FILL='(all)=>(()=>{const st=S.plan[S.i],r=S.r[S.i]||{},L=stepsOf(st);mine();L.forEach((p,i)=>{if(all||i===(r.at||0))blanks(p).forEach((a,k)=>setCell(i,k,a.split("|")[0]))});clearTimeout(draftT);send("draft",{b:local.b});render()})()'
    def sync():
        for _ in range(40):
            if T.evaluate('S.i')==K.evaluate('S.i'): break
            W(60)
        W(120)
    for j,n in enumerate(nodes):
        T.evaluate('([n,ty])=>{openHow(topicOf(n),n);howV.g="with";howV.ty=ty;howV.c=3;render()}',[n,TY]);W(100)
        if j==0:T.screenshot(path='/tmp/d0.png',full_page=True)
        B(T,'להתחיל',True);K.wait_for_function('(n)=>S.plan[S.i].n===n&&S.plan[S.i].g==="with"',arg=n);sync();q='JSON.stringify([S.plan[S.i].q.q,stepsOf(S.plan[S.i])])';x,y=T.evaluate(q),K.evaluate(q);(x==y or bad.append(n+' differ'));so=K.evaluate('!!S.plan[S.i].q.so');L=K.evaluate('stepsOf(S.plan[S.i]).length')
        if TY=="word" and not K.evaluate("!!(S.plan[S.i].q.sq0||S.plan[S.i].q.so)||!canTy(S.plan[S.i].n,\"word\")"): bad.append(n+" not a story")
        K.screenshot(path=f'/tmp/d{j}k.png',full_page=True)
        for i in range(L):
            K.evaluate(FILL,False);W(110)
            if K.locator('#sub').count():K.locator('#sub').click();W(110)
            if i<L-1:T.evaluate('tact({type:"open",i:S.i})');W(110)
        W(150);ok=K.evaluate('(()=>{const r=S.r[S.i];return !!r.done||(r.sv&&r.sv.length===stepsOf(S.plan[S.i]).length)})()');(ok or bad.append(n+' with not finished'));T.screenshot(path=f'/tmp/d{j}t.png',full_page=True)
        T.evaluate('tact({type:"how",how:{g:"own"}})');T.evaluate('tact({type:"judge",i:S.i,v:""})');W(250);sync()
        if K.evaluate('S.plan[S.i].g')!='own': T.evaluate('tact({type:"skip",i:S.i})');W(250);sync()
        st=K.evaluate('(()=>{const s=S.plan[S.i];return [s.k,s.g||"",s.q&&s.q.q,!!(s.q&&s.q.sq0)]})()')
        if st[1]=='own': K.evaluate(FILL,True);W(110);K.locator('#sub').click();W(200);okb=K.evaluate('S.r[S.i].okb&&S.r[S.i].bad<0');(okb or bad.append(n+' own wrong'))
        else: bad.append(n+' no own '+str(st))
        print(n,L,'steps','story options' if so else 'plain story','|',st[2][:110]);T.evaluate('tact({type:"endT"})');W(250);sync()
        if K.evaluate('S.plan[S.i].k')=='end': T.evaluate('tact({type:"skip",i:S.i})');W(250);sync()
        if K.evaluate('S.plan[S.i].k')=='break': T.evaluate('tact({type:"skip",i:S.i})');W(250);sync()
    print('ERR',er,'BAD',bad)
finally: srv.kill();ps.kill()
