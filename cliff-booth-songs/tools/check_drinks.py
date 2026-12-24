"""Check the cocktails page: photos and credits exist, song links point at real cues, outside links answer."""
import json,re,subprocess,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
bars,ph,ch=json.loads(subprocess.check_output(['node','-e','global.window={};["cues","drinks","photos"].forEach(f=>require("./"+f+".js"));console.log(JSON.stringify([window.BARS,window.PHOTOS,window.CHAPTERS]))']))
ds=[d for b in bars for d in b['drinks']]; ids=[d['id'] for d in ds]; songs={c.get('id') for x in ch for c in x['cues']}
print(len(ds),'drinks; unique:',len(ids)==len(set(ids)))
print('missing photos:',[i for i in ids if not os.path.exists(f'img/drinks/{i}.webp') or i not in ph])
print('bad song links:',[d['id'] for d in ds if d.get('song') and d['song'][0] not in songs])
print('bad drink links:',[x['drinks'] for x in ch if x.get('drinks') and x['drinks'][0] not in ids])
L={d['src'][1] for d in ds if d.get('src')}|{p['page'] for p in ph.values()}|set(re.findall(r'href="(https://[^"]+)"',open('cocktails.html').read()))
def h(u):
    try: return urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=20).status
    except Exception as e: return str(e)
L=sorted(L)
with ThreadPoolExecutor(6) as e: print(len(L),'links, not 200:',[(u,s) for u,s in zip(L,e.map(h,L)) if s!=200])
