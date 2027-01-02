# דפי תרגול ולוח, בשני מכשירים. שימוש: t16.py [קובץ] [--relay] [--phone] [--solo]
import subprocess,time,sys
from playwright.sync_api import sync_playwright
relay='--relay' in sys.argv;phone='--phone' in sys.argv;F=[a for a in sys.argv[1:] if not a.startswith('--')] or ['/tmp/wsf/w4.pdf']
srv=subprocess.Popen(['python3','-m','http.server','8263','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[]
def ok(n,v,x=''): print(('ok  ' if v else 'BAD ')+n,x if (x!='' or not v) else '');(v or bad.append(n))
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        c=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k);g=c.new_page();g.set_default_timeout(12000)
        if relay:c.route('**/peerjs/**',lambda r:r.abort())
        g.on('pageerror',lambda e:er.append(str(e)[:400]));g.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and '404' not in m.text and er.append('CON '+m.text[:300]));return g
    U='http://127.0.0.1:8263/';T=dev(390,800,has_touch=True,is_mobile=True,device_scale_factor=2) if phone else dev(1000,900);K=dev(1280,860);B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click()
    if phone: K.goto(U);B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''))
    else: T.goto(U);B(T,'לפתוח שיעור בזום');K.goto(T.locator('.link0').inner_text())
    T.wait_for_selector('#nm');T.evaluate('tact({type:"setup",o:{name:"נועם",grade:5,len:50,meet:false,list:DEF[5]}})');K.wait_for_function('S&&S.screen==="run"');K.evaluate('S.build="ball";S.plan=[{k:"choose"}];S.i=0;commit()');T.wait_for_function('S.plan[0].k==="choose"')
    T.wait_for_selector('.wsbx');T.locator('.wsbx input[type=file]').set_input_files(F);T.wait_for_selector('.wpg.prep',timeout=30000);T.wait_for_timeout(500);T.screenshot(path='/tmp/ws1.png',full_page=True);n=T.evaluate('WS.draft.P.map(p=>p.B.length)');print('boxes',n)
    bx=T.locator('.wpg.prep').first.bounding_box();H=T.evaluate('WS.draft.P[0].h')
    T.evaluate('document.querySelector(".wpg.prep").scrollIntoView()');T.wait_for_timeout(100);bx=T.locator('.wpg.prep').first.bounding_box();s=bx['width']/1100
    (T.touchscreen.tap if phone else T.mouse.click)(bx['x']+150*s,bx['y']+230*s);T.wait_for_timeout(150);ok('add by tap',T.evaluate('WS.draft.P[0].B.length')==n[0]+1);bx=T.locator('.wpg.prep').first.bounding_box();(T.touchscreen.tap if phone else T.mouse.click)(bx['x']+150*s,bx['y']+230*s);T.wait_for_timeout(150);ok('remove by tap',T.evaluate('WS.draft.P[0].B.length')==n[0])
    t=time.time();B(T,'להציג לילד');K.wait_for_selector('.wsm input.wb');K.wait_for_function('[...document.querySelectorAll(".wpg>img")].every(i=>i.src&&i.complete&&i.naturalWidth>900)');ok('sent',True,f'{time.time()-t:.1f}s')
    T.wait_for_selector('.wshead');K.wait_for_timeout(300);K.screenshot(path='/tmp/ws2.png');T.screenshot(path='/tmp/ws3.png',full_page=True)
    A=K.evaluate('S.plan[S.i].B.map(b=>b.a??null)');I=[i for i,a in enumerate(A) if a is not None];print('known',len(I),[A[i] for i in I])
    inp=lambda g,i:g.locator(f'.wpg [data-b="{i}"]')
    def typ(i,t): e=inp(K,i);e.click();K.keyboard.press('Control+A');K.keyboard.type(t,delay=25)
    typ(0,'נועם לוי');fm=lambda a:str(int(a)) if a==int(a) else str(a)
    if len(I)>2:
        typ(I[0],fm(A[I[0]]));typ(I[1],'999');T.wait_for_timeout(400)
        ok('teacher sees right',T.evaluate('(i)=>{const e=document.querySelector(`.wpg [data-b="${i}"]`);return e.textContent+"|"+e.className}',I[0]).endswith('ay'),T.evaluate('(i)=>document.querySelector(`.wpg [data-b="${i}"]`).className',I[0]));ok('teacher sees wrong',' an' in T.evaluate('(i)=>document.querySelector(`.wpg [data-b="${i}"]`).className',I[1]));ok('kid sees no mark yet',not any(x in K.evaluate('(i)=>document.querySelector(`.wpg [data-b="${i}"]`).className',I[1]).split() for x in 'yn'));ok('head',True,T.locator('.wshead').inner_text())
        inp(T,I[1]).click();K.wait_for_timeout(400);ok('kid sees wrong','n' in K.evaluate('(i)=>document.querySelector(`.wpg [data-b="${i}"]`).className',I[1]).split());B(T,'להראות לילד מה נכון');K.wait_for_timeout(300);ok('show all',K.evaluate('(i)=>S.r[S.i].m[i]===1',I[0]));print('marks',K.evaluate('S.r[S.i].m'));K.screenshot(path='/tmp/ws4.png')
        typ(I[1],fm(A[I[1]]));T.wait_for_timeout(400);ok('mark cleared after fix',K.evaluate('(i)=>S.r[S.i].m[i]==null',I[1]));ok('teacher sees fixed',' ay' in T.evaluate('(i)=>document.querySelector(`.wpg [data-b="${i}"]`).className',I[1]))
    # כתיבה במקום חופשי
    K.evaluate('scrollTo(0,0)');g=K.locator('.wpg').first.bounding_box();K.mouse.click(g['x']+g['width']*.3,g['y']+60);K.wait_for_timeout(150);K.keyboard.type('בדיקה חופשית');T.wait_for_timeout(300);ok('free text',T.evaluate('Object.values(S.r[S.i].v).includes("בדיקה חופשית")'));nb=K.evaluate('S.plan[S.i].B.length');K.mouse.click(g['x']+g['width']*.2,g['y']+30);K.mouse.click(g['x']+g['width']*.25,g['y']+34);K.wait_for_timeout(150);ok('empty box moves',K.evaluate('S.plan[S.i].B.length')<=nb+1,K.evaluate('S.plan[S.i].B.length')-nb)
    # ציור
    def stroke(g,x0,y0,dx,dy):
        r=g.locator('.wpg').first.bounding_box();g.mouse.move(r['x']+r['width']*x0,r['y']+r['width']*y0);g.mouse.down()
        for i in range(12): g.mouse.move(r['x']+r['width']*(x0+dx*i/11),r['y']+r['width']*(y0+dy*i/11));g.wait_for_timeout(16)
        g.mouse.up()
    B(K,'לצייר',True);K.wait_for_timeout(100);stroke(K,.62,.05,.2,.06);T.wait_for_timeout(500);L=T.evaluate('inkOf(S.plan[S.i].id).map(s=>s.c+(s.q?s.q.length:s.t))');ok('kid stroke at teacher',len(L)==1 and L[0].startswith('g'),L)
    T.evaluate('scrollTo(0,document.querySelector(".wpg").getBoundingClientRect().top+scrollY-120)');T.locator('.wtl .chip',has_text='לצייר').click();T.wait_for_timeout(100);T.evaluate('scrollTo(0,document.querySelector(".wpg").getBoundingClientRect().top+scrollY-120)');stroke(T,.3,.03,.25,.08);K.wait_for_timeout(500);ok('teacher stroke at kid',K.evaluate('inkOf(S.plan[S.i].id).filter(s=>s.c==="h").length')==1)
    T.locator('.wtl .chip',has_text='לכתוב').click();T.wait_for_timeout(100);r=T.locator('.wpg').first.bounding_box();T.mouse.click(r['x']+r['width']*.35,r['y']+r['width']*.14);T.wait_for_selector('#wtx');T.keyboard.type('כל הכבוד!',delay=30);K.wait_for_timeout(400);ok('teacher text live',K.evaluate('inkOf(S.plan[S.i].id).some(s=>s.t==="כל הכבוד!")'));typ2=K.evaluate('S.i');B(K,'לכתוב',True);typ(0,'נועם');T.wait_for_timeout(300);ok('text box survives',T.evaluate('document.activeElement.id')=='wtx');T.keyboard.press('Enter');T.wait_for_timeout(200);ok('text box closed',T.locator('#wtx').count()==0)
    K.wait_for_timeout(200);K.screenshot(path='/tmp/ws5.png');T.screenshot(path='/tmp/ws6.png',full_page=True)
    # טעינה מחדש של שני הצדדים
    K.wait_for_timeout(1500);K.reload();K.wait_for_selector('.wsm input.wb');K.wait_for_timeout(700);ok('kid reload keeps page',K.evaluate('document.querySelector(".wpg>img").naturalWidth')==1100);ok('kid reload keeps answers',K.evaluate('document.querySelector(".wpg [data-b=\\"0\\"]").value')=='נועם');ok('kid reload keeps ink',K.evaluate('inkOf(S.plan[S.i].id).length')==3,K.evaluate('inkOf(S.plan[S.i].id).length'))
    T.evaluate('idb.keys().then(k=>Promise.all(k.map(x=>idb.del(x))))');T.wait_for_timeout(1800);T.evaluate('idb.keys().then(k=>Promise.all(k.map(x=>idb.del(x))))');T.reload();T.wait_for_selector('.wshead',timeout=40000);T.wait_for_function('document.querySelector(".wpg>img").naturalWidth===1100',timeout=40000);T.wait_for_timeout(600);ok('teacher gets page back from kid',True);ok('teacher gets ink back',T.evaluate('inkOf(S.plan[S.i].id).length')==3)
    T.wait_for_timeout(1700);B(T,'לסיים את הדף');T.wait_for_function('S.plan[S.i].k==="choose"');T.wait_for_timeout(400);print('docs',T.evaluate('disk.get("derech-docs")'))
    # לוח ליד תרגיל
    T.evaluate('tact({type:"goto",v:{t:"big",how:{g:"with",ty:"calc",c:5}}})');K.wait_for_function('S.plan[S.i].k==="it"');T.wait_for_timeout(300);B(T,'לוח',True);K.wait_for_selector('.bd .wpg');T.wait_for_timeout(300)
    rb=K.locator('.bd .wpg').bounding_box();K.mouse.move(rb['x']+60,rb['y']+60);K.mouse.down();[(K.mouse.move(rb['x']+60+i*12,rb['y']+60+(i%3)*20),K.wait_for_timeout(15)) for i in range(15)];K.mouse.up();T.wait_for_timeout(400);ok('board stroke',T.evaluate('inkOf(bdSt().id).length')==1);K.screenshot(path='/tmp/ws7.png');T.evaluate('scrollTo(0,0)');T.screenshot(path='/tmp/ws8.png',full_page=True)
    K.locator('input.bx').first.click() if K.locator('input.bx').count() else None;K.keyboard.type('1');T.wait_for_timeout(200);ok('exercise still works with board',K.evaluate('S.plan[S.i].k')=='it')
    B(T,'לוח',True);K.wait_for_function('!document.querySelector(".bd")');ok('board closes',True)
    B(T,'עוד',True);B(T,'לעצור כאן');B(T,'בטוח');T.wait_for_selector('.report');T.wait_for_timeout(300);ok('report has sheet',T.locator('.report h2',has_text='דפי תרגול').count()==1,T.evaluate('sheetsOf(S).map(sheetLine).join("; ")'));ok('message has sheet','דף תרגול' in T.evaluate('msgText(S,compute(S))'));T.evaluate('reportText(S,compute(S));lessonRow(S)')
    B(T,'לפתוח את הדף');T.wait_for_selector('.wsh .wb');T.wait_for_timeout(600);T.screenshot(path='/tmp/ws9.png',full_page=True);z=T.evaluate('wsPng(page.x).then(F=>F.map(f=>[f.name,f.size]))');ok('png',z[0][1]>20000,z)
    d=T.evaluate('wsPng(page.x).then(F=>new Promise(k=>{const r=new FileReader();r.onload=()=>k(r.result);r.readAsDataURL(F[0])}))');import base64;open('/tmp/ws10.png','wb').write(base64.b64decode(d.split(',')[1]))
    B(T,'חזרה');T.wait_for_selector('.report');ok('back to report',True)
    print('ERRORS',er);print('BAD',bad)
finally: srv.kill();ps.kill()
