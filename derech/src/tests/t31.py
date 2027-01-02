# קטעים שלמים באנגלית, בשני מכשירים: דוגמה, ביחד, לבד, ולחיצה על מילה. שימוש: t31.py נושא,נושא כיתה
import subprocess,time,sys
from playwright.sync_api import sync_playwright
nodes=(sys.argv[1] if len(sys.argv)>1 else 'e5,e7,e9').split(',');gr=int(sys.argv[2]) if len(sys.argv)>2 else 7
srv=subprocess.Popen(['python3','-m','http.server','8283','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));return g
    U='http://127.0.0.1:8283/';T=dev(390,800,device_scale_factor=2);K=dev(1100,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=200:T.wait_for_timeout(ms)
    K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.evaluate('(g)=>tact({type:"setup",o:{name:"נועם",grade:g,len:50,meet:false,list:DEF[g]}})',gr);K.wait_for_function('S&&S.screen==="run"');K.evaluate('S.build="ball";S.plan=[{k:"choose"}];S.i=0;commit()');T.wait_for_function('S.plan[0].k==="choose"')
    def same(t):
        q='JSON.stringify(stepsOf(S.plan[S.i]))';T.wait_for_function('(i)=>S.i===i',arg=K.evaluate('S.i'));x,y=T.evaluate(q),K.evaluate(q)
        if x!=y: bad.append(t+' steps differ')
    FILL='(()=>{const st=S.plan[S.i],r=S.r[S.i]||{},i=r.at||0,L=stepsOf(st);mine();blanks(L[i]).forEach((a,k)=>setCell(i,k,a.split("|")[0]));clearTimeout(draftT);send("draft",{b:local.b});render()})()'
    for j,n in enumerate(nodes):
        T.evaluate('(n)=>{openHow(topicOf(n),n);howV.g="show";render()}',n);W(100)
        if j==0:T.screenshot(path='/tmp/r0.png',full_page=True)
        B(T,'להתחיל',True);K.wait_for_function('S.plan[S.i].k==="teach"');same(n+' show');L=K.evaluate('stepsOf(S.plan[S.i]).length')
        for i in range(L): T.get_by_role('button',name='לפתוח את השלב').first.click();W(80)
        W();T.screenshot(path=f'/tmp/r{j}a.png',full_page=True);K.screenshot(path=f'/tmp/r{j}ak.png',full_page=True)
        w=K.locator('.gw').first.inner_text();K.locator('.gw').first.click();W(200);a,c=K.locator('.gwt').count(),T.locator('.gwt').count();(a==1 and c==1) or bad.append(f'{n} word {a} {c}')
        T.locator('.gw').nth(1).click();W(200);a,c=K.locator('.gwt').count(),T.locator('.gwt').count();(a==2 and c==2) or bad.append(f'{n} teacher word {a} {c}')
        T.screenshot(path=f'/tmp/r{j}w.png',full_page=True);K.screenshot(path=f'/tmp/r{j}wk.png',full_page=True);print(n,'word',w,T.evaluate('JSON.stringify(glKid(S))'))
        B(T,'עכשיו עונים ביחד על השאלה הבאה');K.wait_for_function('S.plan[S.i].g==="with"');same(n+' with');L=K.evaluate('stepsOf(S.plan[S.i]).length')
        for i in range(L):
            K.evaluate(FILL);W(120);
            if i==0:T.screenshot(path=f'/tmp/r{j}b.png',full_page=True)
            if K.locator('#sub').count():K.locator('#sub').click();W(120)
            if i<L-1:T.get_by_role('button',name='לפתוח את השלב הבא').first.click();W(120)
        W();ok=K.evaluate('S.r[S.i].done===true')or K.evaluate('(()=>{const r=S.r[S.i];return !!r.sv&&r.sv.length===stepsOf(S.plan[S.i]).length})()');(ok or bad.append(n+' with'))
        if T.get_by_role('button',name='סיימנו את השאלה').count():B(T,'סיימנו את השאלה');W(120)
        T.screenshot(path=f'/tmp/r{j}c.png',full_page=True);B(T,'הוא לבד, רק תשובה');K.wait_for_function('S.plan[S.i].k==="it"&&!S.plan[S.i].g');t=K.evaluate('S.plan[S.i].q.t')
        if t=='mc':K.evaluate('send("sel",{v:1})');W(120);T.screenshot(path=f'/tmp/r{j}d.png',full_page=True);K.screenshot(path=f'/tmp/r{j}dk.png',full_page=True);K.locator('#sub').click()
        elif t=='order':
            for x in range(K.evaluate('S.plan[S.i].q.w.length')):K.evaluate('(x)=>{local.seq=[...local.seq,x];render()}',x)
            K.locator('#sub').click()
        W(250);T.screenshot(path=f'/tmp/r{j}e.png',full_page=True);print(n,L,'steps',T.evaluate('S.r[S.i].done'),T.locator('.judge button').all_inner_texts()[:4]);T.locator('.judge button').first.click();W(200)
    print('ERR',er,'BAD',bad)
finally: srv.kill();ps.kill()
