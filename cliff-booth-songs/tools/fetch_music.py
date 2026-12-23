"""Find each recording on Apple's public search service: cover, 30-second preview, link."""
import json,time,urllib.parse,urllib.request,sys
Q=[l.split('|') for l in '''showtell|Show and Tell|Al Wilson
flyrobin|Fly Robin Fly|Silver Convention
soulfinger|Soul Finger|The Bar-Kays
scorpio|Scorpio|Dennis Coffey
war|War|Edwin Starr
moremore|More More More|Andrea True Connection
neverfound|I've Never Found a Girl|Eddie Floyd
younghearts|Young Hearts Run Free|Candi Staton
frankenstein|Frankenstein|Edgar Winter Group
seacabo|Se a Cabo|Santana
shooting|Shooting Star|Bad Company
cliffbooth|The Further Mis-Adventures of Cliff Booth|Trent Reznor
canttake|Can't Take My Eyes Off You|Frankie Valli
lovestheme|Love's Theme|Love Unlimited Orchestra
petergunn|Peter Gunn|Emerson, Lake & Palmer
sexything|You Sexy Thing|Hot Chocolate
jackieblue|Jackie Blue|Ozark Mountain Daredevils
whambam|Wham Bam|Silver
ballroom|Ballroom Blitz|Sweet
ladybump|Lady Bump|Penny McLean
feelsgood|Feels So Good|Chuck Mangione
racedevil|Race with the Devil|Gene Vincent
rifleman|The Rifleman|Herschel Burke Gilbert
comancheros|The Comancheros|Elmer Bernstein
rhapsody|Rhapsody in Blue|Walter Murphy
policewoman|Police Woman|Morton Stevens
feellove|I Feel Love|Donna Summer
bestlove|Best of My Love|The Emotions
mistyblue|Misty Blue|Dorothy Moore
fanfare|Fanfare for the Common Man|Emerson, Lake & Palmer
everything|I Just Want to Be Your Everything|Andy Gibb
confessin|Confessin' a Feeling|Sly, Slick & Wicked
shame|It's a Shame|The Spinners
releaseme|Release Me|Engelbert Humperdinck
gloom|Gloom Despair and Agony on Me|Hee Haw
midnight|Working the Midnight Shift|Donna Summer
dirtydeeds|Dirty Deeds Done Dirt Cheap|AC/DC
beale|Beale Street Blues|Lu Watters
daddydo|Daddy Do|Lu Watters
firechief|Firechief Rag|Firehouse Five Plus Two
papadip|Papa Dip|Turk Murphy
boogie|Yes Sir, I Can Boogie|Baccara
lowdown|Lowdown|Boz Scaggs
gunsmag|Guns of the Magnificent Seven|Elmer Bernstein
wannabe|I Wanna Be Loved|Ricky Nelson
violent|Violent Love|Koko Taylor
yearcat|Year of the Cat|Al Stewart
tightrope|Tightrope|Electric Light Orchestra
toknow|To Know Him Is to Love Him|The Teddy Bears'''.split('\n')]
out={}
for k,t,a in Q:
    r=[]
    for cc in('GB','US'):
        u='https://itunes.apple.com/search?'+urllib.parse.urlencode(dict(term=f'{t} {a}',entity='song',limit=8,country=cc))
        for n in range(4):
            try:
                r=json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'Mozilla/5.0'}),timeout=30))['results'];break
            except Exception as e: time.sleep(15)
        time.sleep(3.1)
        if any(a.lower().replace('the ','')[:6] in x['artistName'].lower() for x in r): break
    out[k]=[{x:y.get(x) for x in('trackName','artistName','collectionName','releaseDate','artworkUrl100','previewUrl','trackViewUrl')} for y in r]
    print(k,'::',' || '.join(f"{i}:{y['trackName']} / {y['artistName']} / {y['collectionName']} {str(y.get('releaseDate'))[:4]}" for i,y in enumerate(r[:6])),flush=True)
json.dump(out,open('tools/itunes_raw.json','w'),indent=1)
