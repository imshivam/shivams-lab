"""Get a real picture for every event and community in data.json, from its own page.

It reads the picture the page itself offers for sharing (og:image), and saves a small copy as img/<id>.webp.
No drawn or made-up stand-ins: if there is no good picture, the page shows the title without one,
and the id is written to missing.json so the scout can offer another official page ("photoFrom").
Needs: pip install pillow
"""
import html, io, json, pathlib, re, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image

R = pathlib.Path(__file__).resolve().parent.parent
IMG = R / 'img'; IMG.mkdir(exist_ok=True)
UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36'
only = set(sys.argv[1:])  # ids to fetch again; or --against OLD.json to fetch again where photoFrom changed
if '--against' in only:
    old = json.loads(pathlib.Path(sys.argv[-1]).read_text())
    was = {x['id']: x.get('photoFrom') for x in old['events'] + old['communities']}
    new = json.loads((R / 'data.json').read_text())
    only = {x['id'] for x in new['events'] + new['communities'] if x['id'] in was and x.get('photoFrom') != was[x['id']]}

def get(u, limit):
    if not u.startswith('https://'): raise ValueError('not https')
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': UA, 'Accept-Language': 'en-GB,en'}), timeout=30) as r:
        return r.read(limit), r.geturl()

def picture(x):
    p, why = IMG / f"{x['id']}.webp", ''
    if p.exists() and x['id'] not in only: return None
    for page in filter(None, (x.get('photoFrom'), x['url'])):
        try:
            if re.search(r'\.(jpe?g|png|webp)(\?|$)', page, re.I): src = page
            else:
                b, at = get(page, 4_000_000); b = b.decode('utf8', 'replace')
                tag = re.search(r'<meta[^>]*(?:property|name)=["\']?(?:og:image(?::secure_url)?|twitter:image)["\']?[\s/][^>]*>', b)
                src = tag and re.search(r'content=["\']([^"\']+)', tag[0])
                if not src: why = 'the page offers no picture'; continue
                src = urllib.parse.urljoin(at, html.unescape(src[1]))
                src = re.sub(r'^http://', 'https://', src)
                if 'meetup-flyer' in src: why = 'only the Meetup logo'; continue  # Meetup's own advert, not the group's picture
            src = urllib.parse.quote(src, safe=":/?&=%#,+@~!$'()*;[]")
            raw, _ = get(src, 25_000_000)
            im = Image.open(io.BytesIO(raw)); im.load()
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA'); back = Image.new('RGBA', im.size, 'white'); back.alpha_composite(im); im = back
            im = im.convert('RGB')
            if im.width < 380 or im.height < 200: why = f'too small ({im.width} x {im.height})'; continue
            if len(im.resize((64, 64)).quantize(16).getcolors()) < 3: why = 'the picture is blank'; continue
            im.thumbnail((1400, 1400)); im.save(p, 'WEBP', quality=80, method=6)
            return None
        except Exception as e: why = type(e).__name__ + ': ' + str(e)[:90]
    return x['id'], why

d = json.loads((R / 'data.json').read_text())
with ThreadPoolExecutor(8) as ex: missing = [m for m in ex.map(picture, d['events'] + d['communities']) if m]
keep = {x['id'] for x in d['events'] + d['communities']}
for p in IMG.glob('*.webp'):
    if p.stem not in keep: p.unlink()
(R / 'missing.json').write_text(json.dumps(dict(missing), indent=1, ensure_ascii=False) + '\n')
print(len(list(IMG.glob('*.webp'))), 'pictures;', len(missing), 'missing'); [print(' ', *m) for m in missing]
