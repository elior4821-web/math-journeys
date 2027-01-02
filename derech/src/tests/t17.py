# שיעור מסודר: חלקים עם זמן. שימוש: t17.py [--wide]
import subprocess,time,sys
from playwright.sync_api import sync_playwright
wide='--wide' in sys.argv
srv=subprocess.Popen(['python3','-m','http.server','8267','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
def ok(n,v,x=''): print(('ok  ' if v else 'BAD ')+n,x if (x!='' or not v) else '');(v or bad.append(n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k);g=c.new_page();g.set_default_timeout(9000);g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and '404' not in m.text and er.append('CON '+m.text[:300]));return g
    U='http://127.0.0.1:8267/';T=dev(1000,900) if wide else dev(390,800,has_touch=True,is_mobile=True,device_scale_factor=2);K=dev(1200,800);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=250:T.wait_for_timeout(ms);shot=lambda n,g=None:(g or T).screenshot(path=f'/tmp/p{n}.png',full_page=True)
    def start():
        T.goto(U);W(200);B(T,'לפתוח שיעור בזום');K.goto('about:blank');K.goto(T.locator('.link0').inner_text());T.wait_for_selector('#nm')
    start();T.fill('#nm','נועם');B(T,'ו׳',True);W(100);ok('new child opens on first-lesson tab',T.get_by_role('button',name='היכרות או בדיקה').get_attribute('aria-pressed')=='true');shot(1)
    B(T,'רק בדיקה');K.wait_for_selector('.bpick button');K.locator('.bpick button').first.click();W()
    # שיעור ראשון קצר
    T.evaluate('tact({type:"goto",v:{t:"frac",n:"frd",how:{g:"own",ty:"calc",c:3}}})');W()
    for j in range(3):
        K.evaluate('(()=>{const st=S.plan[S.i],L=stepsOf(st);if(!L||!st.g){const q=st.q;if(q.t==="mc"){send("sel",{v:0});send("submit",{})}else send("submit",{text:String(q.a)})}else send("submit",{b:L.map(p=>blanks(p).map(a=>a.split("|")[0]))})})()');W(150);T.evaluate('tact({type:"judge",i:S.i,v:"good"})');W(150)
    print('first lesson at',T.evaluate('S.plan[S.i].k'));T.evaluate('tact({type:"finish"})');T.wait_for_selector('.report');W(300)
    T.evaluate('kidPut("נועם",{hw:{id:"h1",at:Date.now()-864e5,tr:1,L:[{n:"frc",c:5,ty:"calc",ex:true}]},res:[{v:1,id:"h1",run:1,n:"נועם",g:6,end:Date.now()-36e5,sec:400,L:[["frc","1/2 , 1/3","1/2","1/3",2,1,40,0,"calc",0],["frc","2/3 , 1/4","2/3","2/3",0,0,20,1,"calc",0]],stuck:["frc"],hi:{}}]})')
    # שיעור שני: מסודר
    start();W(200);B(T,'נועם',True);W(150);ok('known child opens on the planned lesson',T.get_by_role('button',name='שיעור מסודר',exact=True).get_attribute('aria-pressed')=='true');print('topics',T.locator('.pset .chip').all_inner_texts()[:8]);print('split',T.locator('.pset .lvl p').inner_text());shot(2)
    B(T,'לשנות את החלוקה');W(100);T.locator('.pel li',has_text='הסבר').get_by_role('button',name='פחות').click();W(80);T.locator('.pel li',has_text='משחק').get_by_role('button',name='להוריד').click();W(80);B(T,'משחק',True);W(100);shot(3);ok('split saved for child',T.evaluate('kidsRaw()["נועם"].pl.length')==6,T.evaluate('JSON.stringify(kidsRaw()["נועם"].pl)'))
    B(T,'להתחיל שיעור מסודר');K.wait_for_selector('.bpick button');K.locator('.bpick button').first.click();W(300);ok('first part',T.evaluate('S.pl[S.pi].k')=='home',T.locator('.pbt b').inner_text()+' | '+T.locator('[data-pt]').inner_text());shot(4);K.screenshot(path='/tmp/p4k.png')
    B(T,'השוואת שברים') if T.get_by_role('button',name='השוואת שברים').count() else None;K.wait_for_function('S.plan[S.i].k==="it"');W();ok('home part exercise',T.evaluate('S.plan[S.i].g')=='with',T.evaluate('S.plan[S.i].n'))
    B(T,'הלאה: חזרה');K.wait_for_function('S.plan[S.i].k==="choose"&&S.pi===1');W();shot(5);ok('skipped exercise closed',K.evaluate('S.r[S.i-2].skip===true'),T.locator('main h1').first.inner_text());T.locator('main button.primary').first.click();K.wait_for_function('S.plan[S.i].k==="it"');ok('review topic',K.evaluate('howOf(S).c')==3,K.evaluate('S.plan[S.i].n+" "+S.plan[S.i].g'))
    for j in range(3):
        K.evaluate('(()=>{const st=S.plan[S.i],L=stepsOf(st);if(!L||!st.g){const q=st.q;if(q.t==="mc"){send("sel",{v:0});send("submit",{})}else send("submit",{text:String(q.a)})}else send("submit",{b:L.map(p=>blanks(p).map(a=>a.split("|")[0]))})})()');W(150);T.evaluate('tact({type:"judge",i:S.i,v:""})');W(150)
    print('after review',T.evaluate('S.plan[S.i].k'));B(K,'ממשיכים') if K.get_by_role('button',name='ממשיכים').count() else None;W();ok('back to same part after 3',T.evaluate('S.plan[S.i].k+S.pi')=='choose1')
    B(T,'הלאה: הסבר');W(300);shot(6);K.screenshot(path='/tmp/p6k.png');T.locator('main button.primary').first.click();K.wait_for_function('S.plan[S.i].k==="teach"');ok('explain',True,K.evaluate('S.plan[S.i].n'));W();shot(7)
    # הזמן נגמר
    K.evaluate('S.pa-=16*60000;commit()');W(1300);ok('late',T.locator('.pbar.over').count()==1,T.locator('[data-pt]').inner_text());ok('stays in topic when time is over',T.evaluate('S.plan[S.i].k')=='teach')
    T.evaluate('tact({type:"pause"})');W(1500);a=T.evaluate('partLeft()');T.evaluate('tact({type:"pause"})');W(300);ok('pause stops the clock',abs(T.evaluate('partLeft()')-a)<900)
    B(T,'חלקי השיעור');W(150);shot(8);T.locator('.sheet .pel li',has_text='תרגול').last.get_by_role('button',name='עוד זמן').click();W(300);print('parts now',T.evaluate('S.pl.map(p=>p.k+p.m).join(" ")'));B(T,'סגירה');W(100)
    B(T,'הלאה: תרגול');W(300);shot(9);T.locator('main button.primary').first.click();K.wait_for_function('S.plan[S.i].k==="it"');ok('practice alone',K.evaluate('S.plan[S.i].g')=='own',K.evaluate('S.plan[S.i].n+" c"+howOf(S).c'))
    B(T,'הלאה: משחק');W(300);B(T,'להתחיל הפסקה');K.wait_for_selector('.arcade,.stage,.gcard,.gmenu,main',timeout=5000);W(300);ok('break',K.evaluate('S.plan[S.i].k')=='break');T.evaluate('tact({type:"skip",i:S.i})');W(300);shot(10);ok('after the game the next part is offered first',T.locator('main button.primary').first.inner_text().startswith('הלאה'),T.locator('main button.primary').first.inner_text())
    B(T,'הלאה: סיכום');W(300);shot(11);B(T,'לתת תרגול לבית');W(200);ok('home practice page opens in lesson',T.evaluate('page&&page.k')=='hw');B(T,'חזרה');W(150);B(T,'לסיים ולראות דוח');T.wait_for_selector('.report');W(300);print(T.evaluate('partRep(S)'));shot(12)
    # שני נושאים
    start();W(200);B(T,'נועם',True);W(150);T.evaluate('pForm.T=["frd","frc"];pForm.L=null;render()');W(100);print('two topics:',T.locator('.pset .lvl p').inner_text())
    print('ERRORS',er);print('BAD',bad)
finally: srv.kill();ps.kill()
