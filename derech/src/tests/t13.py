# תרגול בבית: המורה בונה, הילד פותר, התוצאה חוזרת. שימוש: t13.py [phone]
import subprocess,time,sys,re,urllib.parse
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(['python3','-m','http.server','8260','-d','/home/claude/derech/dt'],stdout=-3,stderr=-3);time.sleep(1);er=[]
try:
  with sync_playwright() as p:
    b=p.chromium.launch()
    def dev(w,h,**k):
        g=b.new_context(viewport={'width':w,'height':h},reduced_motion='reduce',**k).new_page();g.set_default_timeout(6000);g.on('pageerror',lambda e:er.append(str(e)[:500]));return g
    U='http://127.0.0.1:8260/';T=dev(390,800,has_touch=True,is_mobile=True);K=dev(*((390,780) if 'phone' in sys.argv else (1180,820)));B=lambda g,n,e=False:g.get_by_role('button',name=n,exact=e).first.click();W=lambda ms=150:K.wait_for_timeout(ms)
    T.goto(U);T.wait_for_timeout(300);T.screenshot(path='/tmp/h0.png',full_page=True);T.fill('#kn','נועם');B(T,'להוסיף');T.wait_for_timeout(150);B(T,'ו׳',True);T.fill('#kgoal','עד סוף ינואר הוא מחבר שברים לבד');T.locator('h1').click();T.screenshot(path='/tmp/h1.png',full_page=True)
    B(T,'לתת תרגול לבית');T.wait_for_timeout(100)
    B(T,'שברים',True);T.wait_for_timeout(80);T.locator('.flags.sub .chip').filter(has_text='מכנים שונים').first.click();T.wait_for_timeout(80);B(T,'אנגלית: דקדוק') if T.get_by_role('button',name='אנגלית: דקדוק').count() else None
    print('missions',T.evaluate('topicsOf(6).map(t=>tn(t,6)).join(", ")'))
    T.evaluate('hwD.L.push(hwRow("ps",{c:3}));hwD.L[0].c=3;hwD.L[1].c=2;hwD.L[0].ty="mix";render()');T.screenshot(path='/tmp/h2.png',full_page=True);B(T,'לשמור ולהכין הודעה');T.wait_for_timeout(100);T.screenshot(path='/tmp/h3.png',full_page=True);m=T.input_value('#hwm');print(m);u=re.search(r'http\S+',m).group(0);print('link length',len(u))
    K.goto(u);W(400);K.screenshot(path='/tmp/k0.png',full_page=True);print('hash now',K.evaluate('location.hash'));B(K,'מתחילים');W()
    step=0;wrongs=0
    def solve(wrong=False):
        L=K.evaluate('(()=>{const st=S.plan[S.i],r=S.r[S.i]||{};const L=stepsOf(st);return {g:st.g||"",t:st.q.t,at:r.at||0,B:L&&st.g?L.map(blanks):null,mk:r.mk||null,a:st.q.a??null,bx:r.bx||[]}})()')
        if L['B'] and L['g']=='with' and K.get_by_role('button',name='לשלב הבא').count(): B(K,'לשלב הבא');W(100);return
        if L['B']:
            I=[L['at']] if L['g']=='with' else range(len(L['B']))
            for i in I:
                if L['mk'] and L['mk'][i] and L['g']=='own':continue
                for k,a in enumerate(L['B'][i]):
                    last=(i==len(L['B'])-1) if L['g']=='own' else True
                    if '|' in a:
                        v=a.split('|');t=v[1] if (wrong and last) else v[0];K.evaluate('([i,k,t])=>{setCell(i,k,t);send("draft",{b:local.b});render()}',[i,k,t])
                    else: K.fill(f'#bx-{i}-{k}','77' if (wrong and last) else a)
            if K.locator('#sub').count():K.locator('#sub').click()
            elif K.get_by_role('button',name='לשלב הבא').count():B(K,'לשלב הבא')
        elif L['t']=='mc':
            K.evaluate('(w)=>{const st=S.plan[S.i];const r=S.r[S.i]||{};const o=w?st.ord.find(x=>x!==0&&!(r.bx||[]).includes(x)):0;send("sel",{v:o})}',wrong);W(60);K.locator('#sub').click()
        elif L['t']=='num': K.fill('#ans','9999' if wrong else str(L['a']));K.locator('#sub').click()
        W(120)
    plan=[False,True,True];n=0;shots={}
    for z in range(140):
        st=K.evaluate('S.plan[S.i].k');tag=st
        if st=='hend':break
        if st=='teach':
            if 'teach' not in shots:
                B(K,'להראות את השלב הראשון');W(80);B(K,'השלב הבא');W(80);K.screenshot(path='/tmp/k1.png',full_page=True);shots['teach']=1
            while K.get_by_role('button',name='השלב הבא').count() or K.get_by_role('button',name='להראות את השלב').count():
                K.locator('main button.primary').last.click();W(50)
            K.locator('#hnx').click();W();continue
        d=K.evaluate('!!(S.r[S.i]||{}).done')
        if d:
            if K.locator('.whyq .opt:not([disabled])').count():
                K.screenshot(path='/tmp/k-why.png',full_page=True);K.locator('.whyq .opt').nth(z%3).click();W(80)
            f=K.locator('.fb').first.inner_text().replace('\n',' | ')[:110] if K.locator('.fb').count() else ''
            key=('sol' if K.evaluate('!!S.r[S.i].sol') else 'alm' if K.locator('.fb.alm').count() else 'yes')
            if key not in shots:K.screenshot(path=f'/tmp/k-{key}.png',full_page=True);shots[key]=1
            print('  done:',f)
            if K.get_by_role('button',name='לנסות שוב').count():B(K,'לנסות שוב');W(80);
            elif K.get_by_role('button',name='להראות לי איך פותרים').count():B(K,'להראות לי איך פותרים');W(80)
            else:K.locator('#hnx').click();W()
            continue
        i=K.evaluate('S.i');g=K.evaluate('JSON.stringify([S.plan[S.i].n,S.plan[S.i].g||"",!!S.plan[S.i].sim,S.plan[S.i].er||0,(S.r[S.i]||{}).tries||0,S.plan[S.i].q.x||S.plan[S.i].q.q])');
        sim=K.evaluate('!!S.plan[S.i].sim');c=K.evaluate('hDone(S)');wr=(c in(1,3)) and not sim
        print('q',g,'wrong' if wr else 'right');
        if 'q'+st+str(sim) not in shots:K.screenshot(path=f'/tmp/k-q{int(sim)}.png',full_page=True);shots['q'+st+str(sim)]=1
        solve(wr)
    print('end',K.evaluate('S.plan[S.i].k'));W(200);K.screenshot(path='/tmp/k-end.png',full_page=True);print(K.locator('#app').inner_text()[:400].replace('\n',' | '))
    R=urllib.parse.unquote(K.locator('.sendb a').get_attribute('href').split('text=')[1]);ru=re.search(r'http\S+',R).group(0);print('result link',len(ru));T.goto(U+'?x=1'+ru[ru.index('#'):]);T.wait_for_timeout(400);T.screenshot(path='/tmp/h4.png',full_page=True);print(T.locator('#app').inner_text()[:900].replace('\n',' | '))
    K.goto('about:blank');K.goto(U);W(300);print('bare url on the child device:',K.locator('h1').first.inner_text());print(er)
finally:srv.kill()
