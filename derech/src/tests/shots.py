# צילום כל המסכים העיקריים של הילד והמורה. שימוש: shots.py <prefix> <grade> [topic node]
import subprocess,time,sys
from playwright.sync_api import sync_playwright
P=sys.argv[1];G=sys.argv[2];TP=sys.argv[3] if len(sys.argv)>3 else {'5':'frac','8':'alg','2':'add','11':'alg'}[G];ND=sys.argv[4] if len(sys.argv)>4 else {'5':'frd2','8':'eqb','2':'add20','11':'quad'}[G];port=str(8300+abs(hash(P+G))%90)
srv=subprocess.Popen(['python3','-m','http.server',port,'-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[]
GN={'5':'ה׳','8':'ח׳','2':'ב׳','11':'י״א'}[G]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        x=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();x.set_default_timeout(9000);x.on('pageerror',lambda e:er.append(str(e)[:400]));return x
    U=f'http://127.0.0.1:{port}/';T=dev(390,800);K=dev(1280,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms)
    k=lambda n:K.screenshot(path=f'/tmp/{P}k-{n}.png');t=lambda n:T.screenshot(path=f'/tmp/{P}t-{n}.png',full_page=True)
    K.goto(U);W();k('home');B(K,'לפתוח שיעור',True);W();k('qr');T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''));T.wait_for_selector('#nm');T.fill('#nm','נועם');B(T,GN,True);W(100);t('setup')
    B(T,'היכרות ואז בדיקה');W(400);k('meet');t('meet');T.evaluate('tact({type:"skip",i:S.i})');W(300);k('build')
    if K.locator('.bpick button').count(): K.locator('.bpick button').first.click()
    W(300);t('choose');k('wait')
    T.evaluate('([t,n])=>openHow(t,n)',[TP,ND]);W();t('how');B(T,'להתחיל',True);W();B(T,'לפתוח את השלב');W(150);B(T,'לפתוח את השלב');W(200);k('teach');t('teach')
    n=T.evaluate('stepsOf(S.plan[S.i]).length')
    for i in range(n-2): B(T,'לפתוח את השלב');W(120)
    B(T,'עכשיו פותרים ביחד');W(300);k('with')
    T.evaluate('tact({type:"how",m:S.m,how:{g:"chk",ty:"calc",c:5},now:true})');W(300)
    print(K.evaluate('JSON.stringify(S.plan[S.i]).slice(0,160)'));k('q');t('q')
    T.evaluate('tact({type:"break",ms:120000})');W(300);k('break');t('break')
    T.evaluate('tact({type:"finish"})');W(500);k('end');t('report')
    print(er)
finally:srv.kill();ps.kill()
