"""Stop a publish if data.json has a mistake or anything personal in it.

  python3 design-scout/tools/check.py                     check the file in this folder
  python3 design-scout/tools/check.py --against OLD.json  also check that nothing from OLD.json was lost
  python3 design-scout/tools/check.py --file NEW.json     check another copy
"""
import argparse, json, pathlib, re, sys
from datetime import date

R = pathlib.Path(__file__).resolve().parent.parent
a = argparse.ArgumentParser(); a.add_argument('--file', default=R / 'data.json'); a.add_argument('--against'); a = a.parse_args()
raw = pathlib.Path(a.file).read_text()
if len(raw) > 2_000_000: sys.exit('the file is far too big')
d = json.loads(raw)
bad = []
TAGS = json.loads((R / 'tools/tags.json').read_text())
WD = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
MO = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
EVENT = dict(id=str, kind=str, found=str, title=str, tags=list, url=str, lede=str, start=str, when=str, status=str, price=str, facts=list, site=str)
EVENT_OPT = dict(end=str, deadline=str, then=str, place=str, map=str, community=str, order=int, photoFrom=str, pos=str)
GROUP = dict(id=str, found=str, name=str, tags=list, url=str, what=str, join=str, cost=str, state=str, site=str)
GROUP_OPT = dict(last=str, next=str, note=str, photoFrom=str, pos=str)

def day(s, i, k):
    try: return date.fromisoformat(s[:10])
    except ValueError: bad.append(f'{i}: {k} is not a date'); return None

def shape(x, need, opt):
    i = x.get('id', '?')
    for k, t in need.items():
        if not isinstance(x.get(k), t) or x.get(k) == '': bad.append(f'{i}: {k} is missing or the wrong kind')
    for k, v in x.items():
        if k not in need and k not in opt: bad.append(f'{i}: unknown field {k}')
        elif k in opt and not isinstance(v, opt[k]): bad.append(f'{i}: {k} is the wrong kind')
    if not re.fullmatch(r'[a-z0-9-]{2,60}', str(i)): bad.append(f'{i}: bad id')
    for k in ('url', 'photoFrom'):
        if k in x and not re.match(r'https://[\w.-]+\.[a-z]{2,}(/|$)', x[k]): bad.append(f'{i}: {k} is not an https link')
    if not 1 <= len(x.get('tags', [])) <= 3 or any(not isinstance(t, str) or len(t) > 24 for t in x.get('tags', [])): bad.append(f'{i}: needs 1 to 3 short tags')

if set(d) != {'updated', 'events', 'communities'}: bad.append('the file should hold updated, events and communities only')
updated = day(d.get('updated', ''), 'file', 'updated')
ids, groups = set(), {c.get('id') for c in d.get('communities', [])}
for e in d.get('events', []):
    shape(e, EVENT, EVENT_OPT); i = e.get('id', '?')
    if i in ids: bad.append(f'{i}: listed twice')
    ids.add(i)
    if e.get('kind') not in ('london', 'world'): bad.append(f'{i}: kind is london or world')
    if e.get('status') not in ('on sale', 'sold out', 'check', 'soon'): bad.append(f'{i}: unknown status')
    if not e.get('tags') or e['tags'][0] not in TAGS['what it is']: bad.append(f'{i}: the first tag must be one of: ' + ', '.join(TAGS['what it is']))
    if 'community' in e and e['community'] not in groups: bad.append(f'{i}: community {e["community"]} is not in the list')
    if ('place' in e) != ('map' in e) or ('place' in e and e['place'] not in e.get('when', '')): bad.append(f'{i}: place and map go together, and place must be written in "when"')
    for k in ('start', 'end'):
        if k in e and not re.fullmatch(r'\d{4}-\d\d-\d\d(T\d\d:\d\d)?', e[k]): bad.append(f'{i}: bad {k}')
    if 'deadline' in e: day(e['deadline'], i, 'deadline')
    s, f = day(e.get('start', ''), i, 'start'), day(e.get('end', e.get('start', '')), i, 'end')
    if s and f:
        if f < s: bad.append(f'{i}: ends before it starts')
        w = e.get('when', ''); until = w.startswith('Until ')
        # every "Wed 20" or "Wed 20 Jan" in "when" must be a real day; the first is the start (or the end, for "Until ...")
        m = re.match(r'(?:Until )?(\w{3}) (\d+)\b', w); want = f if until else s
        if not m or m[1] != WD[want.weekday()] or int(m[2]) != want.day: bad.append(f'{i}: "when" does not match {want}')
        for wd, n, mo in re.findall(r'\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun) (\d+) (' + '|'.join(MO) + r')\b', w):
            if not any(date(y, MO.index(mo) + 1, int(n)).weekday() == WD.index(wd) for y in {s.year, f.year}): bad.append(f'{i}: {wd} {n} {mo} is not a real day')
        if f != s and not until:
            if f'{WD[f.weekday()]} {f.day} {MO[f.month - 1]}' not in w: bad.append(f'{i}: "when" does not give the last day, {f}')
    if any(not (isinstance(x, list) and len(x) == 2 and all(isinstance(y, str) for y in x)) for x in e.get('facts', [])): bad.append(f'{i}: facts are pairs of words')
seen = set()
for c in d.get('communities', []):
    shape(c, GROUP, GROUP_OPT); i = c.get('id', '?')
    if i in seen or i in ids: bad.append(f'{i}: listed twice')
    seen.add(i)
    if c.get('state') not in ('active', 'quiet'): bad.append(f'{i}: state is active or quiet')
    if 'last' in c: day(c['last'], i, 'last')
    if 'next' in c and c['next'] not in ids: bad.append(f'{i}: next event {c["next"]} is not in the list')

# this file is public: nothing about the person it's made for, and no private links
PERSONAL = re.compile(r"shivam|tiwari|birthday|\bindia\b|\bflight\b|your (calendar|email|inbox|trip|office|home)|mail\.google|calendar\.google|google\.com/calendar|notion\.(so|com|site)|unsubscribe|presale code|[\w.+-]+@[\w-]+\.[a-z]|[?&](token|key|email|uid|utm_\w+|mc_eid)=", re.I)
for l in raw.splitlines():
    if PERSONAL.search(l): bad.append('personal or private: ' + l.strip()[:140])
if re.search(r'<\s*(script|img|iframe|a)\b|javascript:', raw, re.I): bad.append('there is code in the text')

if a.against:
    old = json.loads(pathlib.Path(a.against).read_text())
    for k in ('events', 'communities'):
        now = {x.get('id') for x in d.get(k, [])}
        for x in old[k]:
            if x['id'] not in now: bad.append(f"{x['id']}: was in the list before and has gone. Keep it, and change its status instead")
    if d.get('updated', '') < old['updated']: bad.append('updated is earlier than the published copy')
print('\n'.join(bad) or f"{len(d['events'])} events and {len(d['communities'])} communities, all fine")
sys.exit(bool(bad))
