"""Check cue order, that previews and covers load, and that stills exist."""
import json,re,subprocess,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d=json.loads(subprocess.check_output(['node','-e','global.window={};require("./cues.js");require("./music.js");console.log(JSON.stringify([window.CHAPTERS,window.MUSIC]))']))
ch,mu=d; cues=[c for x in ch for c in x['cues']]
ts=[sum(int(p)*60**(2-i) for i,p in enumerate(c['t'].split(':'))) for c in cues if c.get('t')]
print(len(cues),'cues;',len(ts),'timed; in order:',ts==sorted(ts)); print('missing music:',[c['id'] for c in cues if c.get('id') and c['id'] not in mu]); print('missing stills:',[x['img'] for x in ch if not os.path.exists(f"img/{x['img']}.webp")])
def h(u):
    try: r=urllib.request.urlopen(urllib.request.Request(u,method='HEAD',headers={'User-Agent':'Mozilla/5.0'}),timeout=20); return r.status
    except Exception as e: return str(e)
L=[(k,f,m[f]) for k,m in mu.items() for f in('art','preview')]
with ThreadPoolExecutor(8) as e: bad=[(a[:2],s) for a,s in zip(L,e.map(lambda a:h(a[2]),L)) if s!=200]
print(len(L),'links checked, bad:',bad)
