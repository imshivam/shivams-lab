"""Pick the right recording for each song from itunes_raw.json and write music.js."""
import json,os
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
raw=json.load(open('tools/itunes_raw.json'))
pick=dict(ballroom=3,scorpio=1,boogie=4,soulfinger=2,bestlove=1,petergunn=4,fanfare=4,confessin=1,releaseme=1,beale=1,daddydo=1,comancheros=1,neverfound=1,flyrobin=3,wannabe=2,toknow=5)
out={}
for k,r in raw.items():
    if k in('rifleman','gunsmag','gloom') or not r: continue
    y=r[pick.get(k,0)]
    out[k]=dict(art=y['artworkUrl100'].replace('100x100bb','400x400bb'),preview=y['previewUrl'],link=y['trackViewUrl'])
    print(k,'|',y['trackName'],'|',y['artistName'],'|',y['collectionName'],'|','OK' if y['previewUrl'] else 'NO PREVIEW')
open('music.js','w').write('// Written by tools/build_music.py. Covers, previews and links are served by Apple.\nwindow.MUSIC = '+json.dumps(out,indent=1)+';\n')
