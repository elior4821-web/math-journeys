import glob,sys
out='\n'.join(open(f,encoding='utf8').read().rstrip('\n') for f in sorted(glob.glob('/home/claude/derech/src/*')))+'\n'
open('/home/claude/derech/index.html','w',encoding='utf8').write(out)
import os; os.makedirs('/home/claude/derech/dt',exist_ok=True)
s=out
for a,b in [('["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://mqtt.eclipseprojects.io:443/mqtt"]','["ws://127.0.0.1:9010","ws://127.0.0.1:9010"]'),('const PEER_OPTS = { debug: 0 }, ID','const PEER_OPTS = { host:"127.0.0.1", port:9009, path:"/", config:{iceServers:[]} }, ID')]:
    assert a in s,a[:40]; s=s.replace(a,b)
open('/home/claude/derech/dt/index.html','w',encoding='utf8').write(s)
print('built',len(out))
import shutil
for f in ('icon.svg','icon.png'): shutil.copy('/home/claude/derech/pub/'+f,'/home/claude/derech/dt/'+f); shutil.copy('/home/claude/derech/pub/'+f,'/home/claude/derech/'+f)
for d in ('/home/claude/derech/','/home/claude/derech/dt/'): os.makedirs(d+'google',exist_ok=True); shutil.copy('/home/claude/derech/gas/Code.gs',d+'google/Code.gs')
for d in ('/home/claude/derech/','/home/claude/derech/dt/'): shutil.copytree('/home/claude/derech/pub/pdf',d+'pdf',dirs_exist_ok=True)
