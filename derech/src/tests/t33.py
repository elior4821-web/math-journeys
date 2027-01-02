# כל הדרך, רק בלחיצות על הכפתור הראשי: היכרות, בדיקה, דוח, תיק, שיעור מסודר, תרגול בבית, וחזרה לתיק. שימוש: t33.py כיתה [--zoom]
import subprocess,time,sys,re,random,urllib.parse
from playwright.sync_api import sync_playwright
gr=int(sys.argv[1]) if len(sys.argv)>1 and sys.argv[1].isdigit() else 5;zoom='--zoom' in sys.argv;quiet='--quiet' in sys.argv
GN=["","א׳","ב׳","ג׳","ד׳","ה׳","ו׳","ז׳","ח׳","ט׳","י׳","י״א","י״ב"][gr];rnd=random.Random(gr*7+zoom)
port=8290+gr
srv=subprocess.Popen(['python3','-m','http.server',str(port),'-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);ps=subprocess.Popen(['node','ps.js'],cwd='/home/claude/mesimot',stdout=-3,stderr=-3);time.sleep(2.5);er=[];bad=[];shots=[]
def ok(n,v,x=''): print(('ok  ' if v else 'BAD ')+n,str(x)[:260] if (x!='' or not v) else '');(v or bad.append(n))
ANS='''(w)=>{const st=S.plan[S.i],r=S.r[S.i]||{},q=st.q,L=st.g&&stepsOf(st);if(!q||r.done)return "done";
 if(L){const at=r.at||0,pick=(a,k,j)=>{const v=a.split("|");return v.length>1?(w&&j===L.length-1?v[1]:v[0]):(w&&j===L.length-1?"77":a)};
  if(st.g==="with"){if((r.sv||[])[at]||!blanks(L[at]).length)return "with wait";const b=L.map(()=>[]);b[at]=blanks(L[at]).map((a,k)=>pick(a,k,at));send("chk",{b});return "with "+at}
  send("submit",{b:L.map((p,j)=>blanks(p).map((a,k)=>pick(a,k,j)))});return "own"}
 if(q.t==="mc"){const o=w?st.ord.find(x=>x!==0&&!(r.bx||[]).includes(x)):0;send("sel",{v:o});send("submit",{});return "mc"}
 if(q.t==="num"){send("submit",{text:w?"9999":String(q.a)});return "num"}
 if(q.t==="order"){send("submit",{seq:q.o.map((_,i)=>i)});return "order"}
 if(q.t==="write"){send("submit",{text:"פעם אחת יצאנו לטיול. ירד גשם, אבל היה כיף."});return "write"}
 if(q.t==="aloud"){return "aloud"} send("submit",{text:String(q.a==null?"":q.a)});return q.t}'''
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        x=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();x.set_default_timeout(8000);x.on('pageerror',lambda e:er.append(str(e)[:400]));x.on('console',lambda m:m.type=='error' and 'ERR_' not in m.text and '404' not in m.text and er.append('CON '+m.text[:200]));return x
    U=f'http://127.0.0.1:{port}/';T=dev(390,844,has_touch=True,is_mobile=True,device_scale_factor=1.5);K=dev(1180,780);W=lambda ms=180:T.wait_for_timeout(ms)
    B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click()
    def shot(n,both=True):
        T.screenshot(path=f'/tmp/j{gr}-{n}.png',full_page=True);shots.append(n)
        if both:K.screenshot(path=f'/tmp/j{gr}-{n}k.png')
    def line(t): quiet or print('   ',t)
    def start():
        T.goto('about:blank');K.goto('about:blank')
        if zoom: T.goto(U);W();B(T,'לפתוח שיעור בזום');K.goto(T.locator('.link0').inner_text())
        else: K.goto(U);W();(B(K,'לדף של המורה') if K.get_by_role('button',name='לדף של המורה').count() else None);(K.wait_for_timeout(1500),K.screenshot(path=f'/tmp/j{gr}-x-endk.png'),B(K,'למורה: שיעור חדש'),W(),(B(K,'לדף של המורה') if K.get_by_role('button',name='לדף של המורה').count() else None)) if not K.get_by_role('button',name='לפתוח שיעור',exact=True).count() else None;B(K,'לפתוח שיעור',True);T.goto(U+'#'+K.locator('.code b').inner_text().replace(' ',''))
        T.wait_for_selector('#nm');W()
    start();T.fill('#nm','נועם');B(T,GN,True);W();shot('a-setup');B(T,'היכרות ואז בדיקה');K.wait_for_selector('.game');W(300);shot('b-meet')
    # היכרות: המשחק הראשון, והמורה מסיים
    K.locator('.game').first.click();W(400);shot('c-game');print('meet',T.locator('h1').first.inner_text(),'|',K.locator('h1').first.inner_text())
    for z in range(3):
        if T.get_by_role('button',name='סיימנו להכיר').count():break
        if T.get_by_role('button',name='לתפריט המשחקים').count():B(T,'לתפריט המשחקים');W()
    B(T,'סיימנו להכיר');W(300)
    if K.locator('.bpick button').count():K.locator('.bpick button').first.click();W(300)
    shot('d-choose');weak=set();topics=[]
    def drive(maxq,stop=None,wr=.3):
        """המורה לוחץ רק על הכפתור הראשי. הילד עונה."""
        q=0;same=0;last=None
        for z in range(maxq*14):
            st=T.evaluate('(()=>{const p=S.plan[S.i],r=S.r[S.i]||{};return {k:p.k,n:p.n,g:p.g||"",i:S.i,done:!!r.done,ok:r.ok??null,at:r.at||0,sh:r.sh||0,scr:S.screen,pi:S.pi??-1,t:p.q&&p.q.t,x:p.q?String(p.q.x||p.q.q).slice(0,60):"",b:(r.bx||[]).length,tr:r.tries||0,no:!!r.no,rd:r.grade??null}})()')
            key=str(st)+(T.locator('main h1').first.inner_text() if T.locator('main h1').count() else '');same=same+1 if key==last else 0;last=key
            if st['scr']=='report':return 'report'
            if same>6: ok('stuck',False,key+' | '+' / '.join(T.locator('main button.primary').all_inner_texts()));shot('stuck');return 'stuck'
            if stop and stop(st):return st['k']
            if st['k']=='it' and not st['done']:
                if st['t']=='aloud': T.locator('main button.primary').first.click();W(120);continue
                w=(st['n'] in weak or rnd.random()<wr) and st['g']!='with';r=K.evaluate(ANS,w);W(150);q+=(r!='done' and not r.startswith('with'));line(f"{st['n']} {st['g']} {st['x']} -> {r}{' wrong' if w else ''}")
                if q>=maxq:return 'max'
                if T.evaluate('!!(S.r[S.i]||{}).done') or st['g']=='with':
                    pass
                else: continue
            if st['k']=='break':
                if 'brk' not in globals():globals()['brk']=1;shot('e0-break')
                B(T,'לסיים את ההפסקה');W(200);continue
            if st['k']=='choose' and st['pi']<0:
                I=T.locator('.thead .item');j=len(topics)%max(1,I.count());topics.append(I.nth(j).inner_text().split('\n')[0]);I.nth(j).click();W(150);line('chose '+topics[-1]+' | '+' / '.join(T.locator('.gop').all_inner_texts())[:200]);len(topics)==1 and shot('d2-how')
                if T.locator('.gop').count():T.locator('.gop').first.click();W(100)
                if T.get_by_role('button',name='להתחיל',exact=True).count():B(T,'להתחיל',True);W(200)
                continue
            P=T.locator('main button.primary:not([disabled])')
            if K.get_by_role('button',name='ממשיכים').count() and st['k'] in('end','cele'):B(K,'ממשיכים');W(120);continue
            if not P.count():
                J=T.locator('.judge button,main .seg button,main button.second')
                if J.count():J.first.click();W(150);continue
                W(200);continue
            t=P.first.inner_text();P.first.click();line(f"T: {t}");W(150)
        return 'steps'
    print('check:',drive(14));shot('e-check');T.evaluate('tact({type:"finish"})');T.wait_for_selector('.report');W(300);shot('f-report');R1=T.locator('.report').inner_text();print('REPORT',R1[:700].replace('\n',' | '))
    B(T,'לדף הפתיחה') if T.get_by_role('button',name='לדף הפתיחה').count() else T.goto(U);W(300);T.goto(U);W(300);shot('g-home',False);T.locator('.kidl button,.kidl a').first.click();W(200);shot('h-file',False);F=T.locator('#app').inner_text();ok('file has the lesson',('שיעור' in F) and ('נועם' in F));print('FILE',F[:900].replace('\n',' | '))
    # שיעור מסודר
    start()
    if T.locator('.setup .flags .chip',has_text='נועם').count():T.locator('.setup .flags .chip',has_text='נועם').first.click()
    W(200);ok('planned lesson offered',T.get_by_role('button',name='שיעור מסודר',exact=True).get_attribute('aria-pressed')=='true');shot('i-plan');print('topic',T.evaluate('JSON.stringify(pForm.T||null)'),T.locator('.pset').inner_text()[:260].replace('\n',' | '));B(T,'להתחיל שיעור מסודר');W(400)
    if K.locator('.bpick button').count():K.locator('.bpick button').first.click();W(300)
    parts=T.evaluate('S.pl.map(p=>p.k)');print('parts',parts);seen=[]
    for j,pt in enumerate(parts):
        W(200);cur=T.evaluate('S.pi');shot(f'k{j}-{pt}');h=T.locator('main h1').first.inner_text();print('PART',pt,'|',h,'|',K.locator('h1').first.inner_text() if K.locator('h1').count() else '')
        r=drive(5,lambda s:s['pi']!=cur,.25);print('   ',r);shot(f'k{j}-{pt}-end')
        if r=='report':break
        if T.evaluate('S.pi')==cur and j<len(parts)-1:
            n=T.get_by_role('button',name=re.compile('^הלאה'))
            if T.evaluate('S.plan[S.i].k')=='break':T.evaluate('tact({type:"skip",i:S.i})');W(300)
            ok(f'next after {pt}',n.count()>0);n.first.click();W(250)
    if T.evaluate('S.screen')!='report':
        if T.get_by_role('button',name='לסיים ולראות דוח').count():B(T,'לסיים ולראות דוח')
        else:T.evaluate('tact({type:"finish"})')
        T.wait_for_selector('.report')
    W(300);shot('m-report2');print('REPORT2',T.locator('.report').inner_text()[:700].replace('\n',' | '))
    # תרגול לבית
    T.goto(U);W(300);T.locator('.kidl button,.kidl a').first.click();W(200);B(T,'לתת תרגול לבית');W(200);shot('n-hw',False);B(T,'לשמור ולהכין הודעה');W(200);shot('o-hwmsg',False);m=T.input_value('#hwm');print('MSG',m.replace('\n',' | '));u=re.search(r'http\S+',m).group(0)
    H=dev(390,780,has_touch=True,is_mobile=True,device_scale_factor=1.5);H.goto(u);H.wait_for_timeout(300);H.screenshot(path=f'/tmp/j{gr}-p-home.png');H.get_by_role('button',name='מתחילים').click();H.wait_for_timeout(150)
    hl=[]
    for z in range(160):
        st=H.evaluate('(()=>{const p=S.plan[S.i],r=S.r[S.i]||{};return {k:p.k,g:p.g||"",d:!!r.done,t:p.q&&p.q.t}})()')
        if st['k']=='hend':break
        if z==4:H.screenshot(path=f'/tmp/j{gr}-q-home.png',full_page=True)
        if st['k']=='it' and not st['d'] and not H.get_by_role('button',name='לשלב הבא').count():
            r=H.evaluate(ANS,rnd.random()<.25);hl.append((z,st,r));H.wait_for_timeout(70)
            if H.evaluate('!(S.r[S.i]||{}).done') and H.get_by_role('button',name='לשלב הבא').count():H.get_by_role('button',name='לשלב הבא').first.click();H.wait_for_timeout(50)
            continue
        if H.locator('.whyq .opt:not([disabled])').count():H.locator('.whyq .opt').nth(z%3).click();H.wait_for_timeout(50);continue
        P=H.locator('main button.primary:not([disabled])')
        if P.count():P.last.click();H.wait_for_timeout(60);continue
        H.wait_for_timeout(60)
    if st['k']!='hend':H.screenshot(path=f'/tmp/j{gr}-home-stuck.png',full_page=True);print('HOME',H.locator('#app').inner_text()[:500].replace('\n',' | '),H.evaluate('JSON.stringify(S.r[S.i])'),hl[-3:],len(hl))
    ok('home practice ends',st['k']=='hend',st);H.wait_for_timeout(200);H.screenshot(path=f'/tmp/j{gr}-r-homeend.png',full_page=True)
    L=urllib.parse.unquote(H.locator('.sendb a').get_attribute('href').split('text=')[1]);print('BACK',L.replace('\n',' | ')[:300]);ru=re.search(r'http\S+',L).group(0);T.goto('about:blank');T.goto(U+ru[ru.index('#'):]);W(400);shot('s-result',False);F=T.locator('#app').inner_text();ok('result in the file','נועם' in F);print('RESULT',F[:800].replace('\n',' | '))
    print('ERRORS',er);print('BAD',bad);print('shots',len(shots))
finally: srv.kill();ps.kill()
