# כל המעגל מול גוגל מדומה: חיבור, תרגול, תוצאות, דף הורים, שיבוץ, עדכון ויומן
import subprocess,time,sys,json,urllib.request
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8262','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);g=subprocess.Popen(['node','/home/claude/derech/gas/mock.js','8792'],stdout=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];GU='http://127.0.0.1:8792/exec'
dump=lambda:json.loads(urllib.request.urlopen('http://127.0.0.1:8792/_dump').read())
def ck(n,c,x=''): print(('ok  ' if c else 'BAD ')+n,'' if c else str(x)[:600])
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        x=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',timezone_id='Asia/Jerusalem',locale='he-IL',permissions=['clipboard-read','clipboard-write'],**k).new_page();x.set_default_timeout(7000);x.on('pageerror',lambda e:er.append(str(e)[:500]));return x
    U='http://127.0.0.1:8262/';T=dev(390,844);K=dev(1180,820);P=dev(390,844);B=lambda q,n,e=False:q.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=200:T.wait_for_timeout(ms)
    T.goto(U);W();T.fill('#kn','נועם');B(T,'להוסיף');W();B(T,'ו׳',True);B(T,'לכל הילדים');W();B(T,'לחבר לגוגל');W();T.screenshot(path='/tmp/c1.png',full_page=True);B(T,'העתקת הקוד');W(300);code=T.evaluate('navigator.clipboard.readText()');ck('code copied with key','const KEY = "'+T.evaluate('disk.get("derech-key")')+'"' in code and 'CalendarApp' in code,code[:200])
    T.locator('.ck input').check();W(1700);B(T,'העתקת הקוד');W(300);ck('light code','CalendarApp' not in T.evaluate('navigator.clipboard.readText()'));T.locator('.ck input').uncheck()
    T.fill('#cu','https://example.com');B(T,'לחבר',True);W(100);ck('bad address explained',T.locator('.err').count()==1);T.evaluate('disk.set("derech-key","testkey123")');T.fill('#cu',GU);B(T,'לחבר',True);T.wait_for_function('page&&page.just',timeout=8000);W(300);T.screenshot(path='/tmp/c2.png',full_page=True);B(T,'לדף הראשי');W(1800)
    d=dump();ck('kid saved',any('נועם' in r for r in d['db']['ילדים']),d['db'].get('ילדים'));code=T.evaluate('kidsRaw()["נועם"].id')
    T.locator('.kidc').first.click();W();T.fill('#karea','רמת גן');T.fill('#kgoal','שברים עד סוף ינואר');T.locator('h1').click();B(T,'פרונטלי',True);T.screenshot(path='/tmp/c3.png',full_page=True)
    T.evaluate('openPage({k:"hw",name:"נועם"});hwD.L=[{n:"frd2",c:2,ty:"calc",mt:null,ex:false}];hwD.add=false;render()');B(T,'לשמור ולהכין הודעה');W(1800);m=T.input_value('#hwm');print('   ',m.split('\n')[2]);ck('short permanent link','~' not in m,m)
    # הילד
    K.goto(U);K.evaluate('(u)=>{disk.set("derech-cloud",{id:u});}',GU);K.goto('about:blank');K.goto(U+'#b='+code);K.wait_for_selector('.hwl',timeout=8000);ck('practice came from google','נועם' in K.locator('h1').inner_text(),K.locator('#app').inner_text());B(K,'מתחילים');W()
    for z in range(30):
        if K.evaluate('S.plan[S.i].k')=='hend':break
        if K.evaluate('!!(S.r[S.i]||{}).done'):
            if K.locator('.whyq .opt:not([disabled])').count():K.screenshot(path='/tmp/c-why.png',full_page=True);K.locator('.whyq .opt').first.click();W(100)
            K.locator('#hnx').click();W(100);continue
        A=K.evaluate('stepsOf(S.plan[S.i]).map(blanks)')
        for i,r in enumerate(A):
            for k,a in enumerate(r):
                if '|' in a:K.evaluate('([i,k,t])=>{setCell(i,k,t);send("draft",{b:local.b});render()}',[i,k,a.split('|')[0]])
                else:K.fill(f'#bx-{i}-{k}',a)
        K.locator('#sub').click();W(120)
    W(2500);print('   child end:',K.locator('#app').inner_text().replace('\n',' | ')[:200]);ck('sent by itself','נשלח לאליאור' in K.locator('#app').inner_text());d=dump();ck('rows in the sheet',len(d['db']['תרגול בבית'])==2 and len(d['db']['תשובות'])>=3,d['db'].get('תרגול בבית'))
    T.goto('about:blank');T.goto(U);W(1500);ck('teacher sees result','תרגול חדש' in T.locator('.kidl').inner_text(),T.locator('.kidl').inner_text());T.screenshot(path='/tmp/c4.png',full_page=True)
    # ההורים
    P.goto(U);P.evaluate('(u)=>{disk.set("derech-cloud",{id:u});}',GU);P.goto('about:blank');P.goto(U+'#h='+code);P.wait_for_selector('.pnew',timeout=8000);P.screenshot(path='/tmp/p1.png',full_page=True);P.locator('.pnew .flags .chip').nth(1).click();W(100);P.locator('.pnew .flags').nth(1).locator('.chip').first.click();W(100);P.fill('#pnote','אפשר להתחיל בחמישה דקות איחור');P.screenshot(path='/tmp/p2.png',full_page=True);P.locator('.pnew .primary').click();W(900);ck('request sent','מחכה לאישור' in P.locator('.pbl').inner_text(),P.locator('#app').inner_text());P.screenshot(path='/tmp/p3.png',full_page=True)
    T.evaluate('Cloud.pull()');W(900);ck('teacher sees request',T.locator('.wtb').count()==1);T.screenshot(path='/tmp/c5.png',full_page=True);B(T,'לאשר',True);W(1200);ck('approved on the week list or later',T.locator('.wtb').count()==0);d=dump();ck('in the calendar',len(d['EV'])==1,d['EV'])
    P.evaluate('parDo({a:"par"})');W(700);ck('parent sees approval','מאושר' in P.locator('.pbl').inner_text());P.locator('.pbl .chip',has_text='לבטל').click();W(100);ck('cannot cancel without reason',P.locator('#pgo').is_disabled());P.fill('#pwhy','יש לו יום הולדת');P.screenshot(path='/tmp/p4.png',full_page=True);P.locator('#pgo').click();W(900);ck('cancelled','השיעור בוטל' in P.locator('#app').inner_text(),P.locator('#app').inner_text());d=dump();ck('calendar cleaned',len(d['EV'])==0);print('   booking row',d['db']['שיבוץ'][1])
    # שיבוץ אצל המורה, עם הטלפון
    B(T,'לניהול השיבוץ');W();T.locator('input[aria-label="טלפון"]').fill('052'+'1112233');B(T,'לשמור',True);W(1200);T.screenshot(path='/tmp/c6.png',full_page=True);ck('phone saved',T.evaluate('side().set["טלפון"]')=='052'+'1112233',T.evaluate('JSON.stringify(side().set)'));B(T,'לדף הראשי');W()
    # שיעור במחשב של המורה, והדוח נכנס ליומן
    T.evaluate('''()=>{openDesk(null);form.solo=true;tact({type:"setup",o:{name:"נועם",grade:6,list:["frac","big"],len:50,meet:false,solo:true,from:null,hi:{},used:[]}})}''');W()
    T.evaluate('''()=>{tact({type:"build",i:S.i,v:"ball"});act({type:"build",i:S.i,v:"ball"});tact({type:"goto",v:{t:"frac",n:"frd2",how:{g:"own",ty:"calc",c:3}}})}''');W()
    for z in range(3):
        T.evaluate('''()=>{const st=S.plan[S.i],L=stepsOf(st);if(L&&st.g==="own"){act({type:"submit",i:S.i,b:L.map(p=>blanks(p).map(a=>a.split("|")[0]))});tact({type:"judge",i:S.i,v:"good"})}}''');W(80)
    T.evaluate('tact({type:"finish"})');W(4200);d=dump();ck('lesson in the log',len(d['db']['יומן'])==2,d['db'].get('יומן'));print('   ',d['db']['יומן'][-1] if 'יומן' in d['db'] else None);print('   raw sizes',[sum(len(str(x)) for x in r[4:]) for r in d['db']['נתונים'][1:]])
    # מכשיר שני של המורה
    T2=dev(1180,820);T2.goto(U);k=T.evaluate('zip({id:Cloud.cfg().id,key:Cloud.cfg().key})');T2.goto('about:blank');T2.goto(U+'#k='+k);W(3000);T2.evaluate('closePage()');W(300);T2.screenshot(path='/tmp/c7.png',full_page=True);ck('second device has the child and the lesson','נועם' in T2.locator('.kidl').inner_text() and T2.evaluate('lessonsOf("נועם").length')==1,T2.locator('#app').inner_text()[:500])
    # עדכון להורים מהמכשיר השני
    T2.evaluate('''()=>{const s=fixOld(clone(lessonsOf("נועם")[0]));S=s;mode="file";render()}''');B(T2,'לעדכן את דף ההורים');W();T2.screenshot(path='/tmp/c8.png',full_page=True);B(T2,'לעדכן את הדף');W(2000);P.evaluate('parDo({a:"par"})');W(700);ck('update on the parents page','שברים' in P.locator('.pcard').first.inner_text(),P.locator('#app').inner_text());P.screenshot(path='/tmp/p5.png',full_page=True)
    print(er)
finally:srv.kill();g.kill();ps.kill()
