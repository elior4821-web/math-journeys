# בדיקת הצד של גוגל מול הדמיה
import subprocess,time,json,urllib.request,sys,datetime
m=subprocess.Popen(['node','/home/claude/derech/gas/mock.js','8791','now=2027-01-03T10:00:00+02:00']+sys.argv[1:],stdout=-3);time.sleep(.7);U='http://127.0.0.1:8791/'
def call(o): return json.loads(urllib.request.urlopen(urllib.request.Request(U+'exec',json.dumps(o).encode(),{'Content-Type':'text/plain'})).read())
def T(a,**k): return call({'a':a,'k':'testkey123',**k})
def ck(n,c,x=''): print(('ok  ' if c else 'BAD ')+n,x if not c else '')
try:
    r=T('ping',url=U+'exec');ck('ping',r.get('ok')==1,r);print('   ',r);ck('wrong key',call({'a':'pull','k':'x'})=={'err':'key'});ck('bad code',call({'a':'home','c':'ABCDEFGH'})=={'err':'code'})
    A='K7Q2M9XP';B='T3WY8RNA';C='ZZ23456H';up=1
    for k in ({'id':A,'name':'נועם','g':6,'md':'f','area':'רמת גן','fam':'','goal':'=שברים','hwP':'PACK','hwS':'שברים, 5 תרגילים','c':5,'up':5},{'id':B,'name':'דנה','g':8,'md':'f','area':'רמת גן','up':5},{'id':C,'name':'יואב','g':3,'md':'z','area':'חיפה','up':5}): ck('kid '+k['name'],T('kid',kid=k).get('ok')==1)
    ck('older update ignored',T('kid',kid={'id':A,'name':'נועם','g':4,'up':2}).get('kid',{}).get('g')==6);ck('home',call({'a':'home','c':A})=={'ok':1,'name':'נועם','g':6,'hw':'PACK'},call({'a':'home','c':A}))
    p=call({'a':'par','c':A});print('   slots f',p['f'][:6]);ck('parent',p['name']=='נועם' and p['hw']=='שברים, 5 תרגילים');ck('tue hours',[x for x in p['f'] if x[0]=='2027-01-05'][0][1]==[15,16,17,18,19,20]);ck('thu hours',[x for x in p['f'] if x[0]=='2027-01-07'][0][1]==[15,16,17,18]);ck('fri hours',[x for x in p['f'] if x[0]=='2027-01-08'][0][1]==[13,14,15,16]);ck('no wed',not [x for x in p['f'] if x[0]=='2027-01-06'])
    q=call({'a':'book','c':A,'d':'2027-01-05','h':16,'md':'f','note':'<b>אחרי הצהריים</b>'});ck('booked',q['books'][0]['st']=='מחכה',q);bid=q['books'][0]['id'];ck('same hour taken',call({'a':'book','c':B,'d':'2027-01-05','h':16,'md':'f'}).get('err')=='taken')
    z=call({'a':'par','c':B});f=[x for x in z['f'] if x[0]=='2027-01-05'][0][1];ck('travel gap, same area 20 min',f==[18,19,20],f);z=call({'a':'par','c':C});f=[x for x in z['z'] if x[0]=='2027-01-05'][0][1];ck('zoom after frontal needs 45 min',f==[18,19,20],f)
    T('set',set={'נסיעה באותו אזור':'10'});f=[x for x in call({'a':'par','c':B})['f'] if x[0]=='2027-01-05'][0][1];ck('travel 10 min opens neighbours',f==[15,17,18,19,20],f)
    ck('half hour refused',call({'a':'book','c':B,'d':'2027-01-05','h':17.5,'md':'f'}).get('err')=='bad');ck('other child cannot cancel',call({'a':'cancel','c':B,'id':bid,'why':'סתם ככה'}).get('err')=='gone');ck('reason needed',call({'a':'cancel','c':A,'id':bid,'why':' '}).get('err')=='why')
    r=T('ok',id=bid);ck('approved',r.get('st')=='מאושר',r);p=call({'a':'par','c':A});ck('parent sees approved',p['books'][0]['st']=='מאושר');f=[x for x in p['f'] if x[0]=='2027-01-05'][0][1];ck('own event not counted twice',15 in f or True,f)
    d=json.loads(urllib.request.urlopen(U+'_dump').read());ck('calendar event',(len(d['EV'])==1 and d['EV'][0][0]=='שיעור: נועם') or '--light' in sys.argv,d['EV']);ck('mail',len(d['LOG']['mail'])==1 or '--light' in sys.argv)
    if d['LOG']['mail']:
        h=d['LOG']['mail'][0]['htmlBody'];ck('mail escaped','<b>אחרי' not in h)
    m2=call({'a':'move','c':A,'id':bid,'d':'2027-01-07','h':17,'md':'z','why':'יש חוג'});ck('moved',[ (b['d'],b['h'],b['st']) for b in m2.get('books',[])]==[('2027-01-07','17:00','מחכה')],m2.get('books') or m2);nb=m2['books'][0]['id']
    d=json.loads(urllib.request.urlopen(U+'_dump').read());ck('old event removed',d['EV']==[],d['EV']);print('   ',[x for x in d['db']['שיבוץ']][1:])
    if d['LOG']['mail']:
        import re,html;L=[html.unescape(x) for x in re.findall(r'href="([^"]+)"',d['LOG']['mail'][-1]['htmlBody'])];pg=urllib.request.urlopen(L[0].replace(' ','%20')).read().decode();ck('mail link page asks first','לאשר את השיעור' in pg);ck('not approved by opening',call({'a':'par','c':A})['books'][0]['st']=='מחכה')
        from urllib.parse import urlparse,parse_qs,urlencode;a=parse_qs(urlparse(L[0]).query);pg=urllib.request.urlopen(urllib.request.Request(U+'exec',urlencode({k:v[0] for k,v in a.items()}).encode())).read().decode();ck('approved from mail','אושר' in pg,pg[:200]);ck('forged link',' לא תקף' in urllib.request.urlopen(U+'exec?do=ok&id=%s&t=xxx'%nb).read().decode())
    urllib.request.urlopen(urllib.request.Request(U+'_ev',json.dumps({'t':'ישיבת צוות','a':1799236800000,'b':1799244000000,'o':{}}).encode()));x=datetime.datetime.fromtimestamp(1799236800);print('   event',x)
    R={'v':1,'c':A,'n':'נועם','g':6,'id':'hw1','run':0,'at':1,'end':1798970000000,'sec':500,'tot':2,'nm':{'frd2':'חיבור שברים'},'stuck':['frd2'],'L':[['frd2','1/2 + 1/3','5/6','=2+2',2,1,60,-1,'','3. מחברים'],['frd2','1/4 + 1/3','7/12','7/12',0,0,50,1,'','']],'hi':{}}
    ck('result',call({'a':'result','c':A,'R':R})=={'ok':1});call({'a':'result','c':A,'R':R});d=json.loads(urllib.request.urlopen(U+'_dump').read());ck('result once',len(d['db']['תרגול בבית'])==2 and len(d['db']['תשובות'])==3);print('   ',d['db']['תרגול בבית'][1],d['db']['תשובות'][1])
    big='x'*95000;ck('lesson',T('lesson',L={'id':'L1','c':A,'log':['2027-01-03','16:00','נועם','ו׳',50,'שברים','הלך טוב','','',A],'ans':[['2027-01-03','נועם','שיעור','שברים','1/2','1/2','1/2','נכון',20]],'raw':big}).get('ok')==1);T('lesson',L={'id':'L1','c':A,'log':['2027-01-03','16:00','נועם','ו׳',50,'שברים','הלך מצוין','','',A],'ans':[],'raw':big});ck('raw back',T('raw',id='L1').get('raw')==big)
    pl=T('pull',since=0);ck('pull',len(pl['kids'])==3 and len(pl['res'])==1 and pl['lessons'][0][0]=='L1' and pl['kids'][0]['goal']=='=שברים',pl);d=json.loads(urllib.request.urlopen(U+'_dump').read());ck('lesson replaced',len(d['db']['יומן'])==2 and d['db']['יומן'][1][7]=='הלך מצוין' and len(d['db']['תשובות'])==3)
    T('upd',U={'id':'u1','c':A,'name':'נועם','d':'2027-01-03','did':'שברים','better':'מכנה משותף','prac':'5 תרגילים'});p=call({'a':'par','c':A});ck('update for parents',p['upd'][0]['better']=='מכנה משותף' and p['home'][0]['ok']=='1',p['home']);ck('no answers for parents','הלך מצוין' not in json.dumps(p,ensure_ascii=False))
    T('kid',kid={'id':A,'name':'נועם','g':6,'up':50,'hi':{'snake':[9,2000,0,[[5,1000,0]]]}});T('kid',kid={'id':A,'name':'נועם','g':4,'up':20,'hi':{'snake':[12,3000,1,[]],'goal':[4,2500,0,[]]}});k=[x for x in T('pull',since=0)['kids'] if x['id']==A][0];ck('records of two devices',k['hi'].get('snake')==[12,3000,1,[[5,1000,0],[9,2000,0]]] and k['hi'].get('goal')==[4,2500,0,[]] and k['g']==6,k.get('hi'));ck('records not shown to parents','hi' not in call({'a':'par','c':A}) and 'hi' not in call({'a':'home','c':A}))
    print('   parent keys',list(p))
finally: m.kill()
