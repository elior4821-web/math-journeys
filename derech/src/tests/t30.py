# מחשב של ילד שכבר תרגל בבית: שיעור מקרוב נפתח בו, ממשיך אחרי רענון, והדוח נשאר רק אצל המורה
import subprocess,time,sys,json
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8292','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2);er=[];bad=[]
def ck(n,ok,x=''): print('ok ' if ok else 'BAD',n,str(x)[:200]); (ok or bad.append(n))
U='http://127.0.0.1:8292/'
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce');g=c.new_page();g.set_default_timeout(12000);g.on('pageerror',lambda e:er.append(str(e)[:300]));return g
    T=dev(390,800);K=dev(1200,760);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click()
    T.goto(U);T.fill('#kn','נועם');B(T,'להוסיף');T.wait_for_timeout(100)
    u=T.evaluate('(()=>{kidPut("נועם",{g:5});openPage({k:"hw",name:"נועם"});hwD={L:[hwRow("frd2",{...kidOf("נועם"),mth:{}})],tr:2,add:false,t:null};render();return 1})()');T.wait_for_timeout(150);B(T,'לשמור ולהכין הודעה');T.wait_for_timeout(150);u=T.evaluate('homeUrl("נועם")')
    K.goto(u);K.wait_for_timeout(250);ck('practice opens from the link',K.evaluate('mode')=='home',K.locator('h1').first.inner_text())
    B(K,'מתחילים');K.wait_for_timeout(150);i0=K.evaluate('S.plan[S.i].k')
    K.goto('about:blank');K.goto(U);K.wait_for_timeout(250);K.screenshot(path='/tmp/g1.png');ck('bare address asks',K.evaluate('mode')is None and K.locator('button').count()==2,K.locator('main').inner_text().replace('\n',' | '))
    B(K,'לתרגול שלי');K.wait_for_timeout(200);ck('practice goes on',K.evaluate('mode')=='home' and K.evaluate('S.plan[S.i].k')==i0,K.evaluate('location.hash'));K.reload();K.wait_for_timeout(200);ck('reload stays in practice',K.evaluate('mode')=='home')
    K.goto('about:blank');K.goto(U);K.wait_for_timeout(200);B(K,'לדף של המורה');K.wait_for_timeout(150);K.screenshot(path='/tmp/g2.png',full_page=True);ck('teacher page is clean','נועם' not in K.locator('main').inner_text(),K.locator('main').inner_text()[:120].replace('\n',' | '))
    B(K,'לפתוח שיעור',True);T.goto('about:blank');T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.get_by_role('button',name='נועם',exact=True).click();T.wait_for_timeout(100)
    if T.get_by_role('button',name='רק בדיקה').count()==0: B(T,'היכרות או בדיקה')
    B(T,'רק בדיקה');T.wait_for_timeout(400);ck('lesson runs',K.evaluate('S.screen')=='run' and T.evaluate('link')=='on')
    if K.locator('.bpick button').count(): K.locator('.bpick button').first.click();T.wait_for_timeout(300)
    T.screenshot(path='/tmp/g3.png',full_page=True);T.locator('.item, .gop').first.click();T.wait_for_timeout(150)
    if T.locator('.gop').count(): T.locator('.gop').first.click()
    if T.get_by_role('button',name='להתחיל',exact=True).count(): B(T,'להתחיל',True)
    T.wait_for_timeout(400);i1=K.evaluate('[mode,S.id,S.i]');K.reload();K.wait_for_timeout(600);ck('reload in a lesson stays in the lesson',K.evaluate('[mode,S.id,S.i]')==i1,i1);T.wait_for_timeout(8000);ck('phone is back',T.evaluate('link')=='on' and K.evaluate('link')=='on')
    T.evaluate('tact({type:"note",t:"הערה פרטית שלי"})');T.wait_for_timeout(200)
    B(T,'עוד',True);B(T,'לעצור כאן');B(T,'בטוח');T.wait_for_timeout(600)
    h=lambda g:g.evaluate('(JSON.parse(localStorage.getItem("zinuk-history"))||[]).length')
    ck('report on the phone',T.evaluate('S.screen')=='report' and h(T)==1);ck('not on the child computer',h(K)==0 and K.evaluate('localStorage.getItem("zinuk-history")')is None)
    T.evaluate('tact({type:"txt",k:"msg",v:"נערך אחרי השיעור"})');T.wait_for_timeout(400);ck('edit stays on the phone only',h(K)==0 and 'נערך אחרי השיעור' in T.evaluate('localStorage.getItem("zinuk-history")'))
    T.reload();T.wait_for_timeout(5000);T.evaluate('tact({type:"txt",k:"msg",v:"עוד עריכה"})');T.wait_for_timeout(300);ck('phone reload: still only there',h(K)==0 and T.evaluate('link')=='on',[h(K),T.evaluate('link')])
    K.reload();K.wait_for_timeout(9000);T.evaluate('tact({type:"txt",k:"msg",v:"ועוד"})');T.wait_for_timeout(500);ck('computer reload at the end: still clean',h(K)==0 and T.evaluate('link')=='on',[h(K),T.evaluate('link')])
    K2=K.context.new_page();K2.goto(U);K2.wait_for_timeout(250);ck('next visit is the child again',K2.locator('button').count()==2 and 'נועם' in K2.locator('h1').inner_text(),K2.locator('main').inner_text().replace('\n',' | '));K2.close()
    B(T,'הילד הבא');T.wait_for_timeout(300);ck('next child',K.evaluate('S.screen')=='lobby')
    # בלי פלאפון: הדוח נשאר במחשב, כי אין לו מקום אחר
    X=dev(1200,760);X.goto(U);B(X,'לפתוח שיעור',True);B(X,'להמשיך בלי פלאפון');X.fill('#nm','נועם')
    if X.get_by_role('button',name='רק בדיקה').count()==0: B(X,'היכרות או בדיקה')
    B(X,'רק בדיקה');X.wait_for_timeout(300);X.evaluate('tact({type:"finish"})');X.wait_for_timeout(300);ck('without a phone the report is kept',h(X)==1 and X.evaluate('S.screen')=='report',[X.evaluate('S.screen'),h(X)])
    print('ERR',er);print('BAD',bad)
finally: srv.kill();ps.kill()
