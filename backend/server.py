"""Public read-only SabDigital site. All publishing is via local terminal."""
from contextlib import closing
from datetime import datetime, timezone
from html import escape
from io import BytesIO
from pathlib import Path
from urllib.parse import urlsplit, urlencode
import argparse, json, os, re, sqlite3

from starlette.applications import Starlette
from starlette.responses import Response, HTMLResponse, PlainTextResponse, FileResponse
from starlette.routing import Route

ROOT = Path(__file__).resolve().parent.parent
SITE = (ROOT / 'site').resolve()
DATA = Path(os.environ.get('SAB_DATA', ROOT / 'private')).resolve()
if DATA.is_relative_to(SITE):
    raise ValueError("Keep SAB_DATA outside site/")
BASE = os.environ.get('SAB_BASE_URL','').rstrip('/')
if BASE and not re.fullmatch(r'https://[A-Za-z0-9.-]+', BASE):
    raise ValueError("SAB_BASE_URL must be an HTTPS origin")
SLUG = r'[a-z0-9][a-z0-9-]{0,47}'
ASSETS = {'.html','.css','.js','.webp','.jpg','.jpeg','.png','.avif','.svg','.ico','.woff2','.mp4','.webm','.vcf','.webmanifest','.gif','.woff','.ttf'}
LINKS = ('website','instagram','facebook','linkedin','youtube','reviews','maps')
DEFAULT = {'name':'Chetan Rathee','company':'SabDigital','phone':'918278072001','whatsapp':'918278072001','role':'Websites, videos and smart cards'}
DB = DATA / 'profiles.sqlite3'

def connect():
    return sqlite3.connect(DB, timeout=3)

def init():
    DATA.mkdir(parents=True,exist_ok=True,mode=0o700)
    with closing(connect()) as db, db:
        db.execute('CREATE TABLE IF NOT EXISTS cards (slug TEXT PRIMARY KEY, info TEXT, photo BLOB, logo BLOB, active INTEGER)')
        db.execute('CREATE TABLE IF NOT EXISTS views (day TEXT,path TEXT,hits INTEGER,PRIMARY KEY(day,path))')
        db.execute("INSERT OR IGNORE INTO cards VALUES ('sabdigital',?,NULL,NULL,1)",(json.dumps(DEFAULT),))

def picture(path):
    from PIL import Image, ImageOps
    if path.stat().st_size > 10_000_000:
        raise ValueError("Image exceeds 10 MB")
    with Image.open(path, formats=['JPEG','PNG','WEBP']) as im:
        if im.width*im.height > 24_000_000:
            raise ValueError("Image exceeds 24 MP")
        im.thumbnail((600,600))
        im = ImageOps.exif_transpose(im).convert('RGBA')
        out = BytesIO()
        im.info.clear()
        im.save(out,format='WEBP',quality=86)
        return out.getvalue()

def publish(slug, source, replace=False):
    if not re.fullmatch(SLUG,slug):
        raise ValueError("Use a lowercase slug of up to 48 letters, numbers or hyphens")
    if source.resolve().is_relative_to(SITE):
        raise ValueError("Keep source files outside site/")
    d = json.loads(source.read_text(encoding='utf8'))
    allowed = {'name','company','role','phone','whatsapp','email','upi','photo','logo',*LINKS}
    if not isinstance(d,dict) or set(d)-allowed:
        raise ValueError("Invalid profile keys")
    for key,val in d.items():
        if not isinstance(val,str) or not val.strip() or not val.isprintable() or len(val)>(1024 if key in LINKS else 120):
            raise ValueError(f"Invalid {key}. Omit empty fields")
        if key in LINKS:
            u = urlsplit(val)
            if u.scheme!='https' or not u.hostname or u.username is not None or re.search(r'[\s\\]',val):
                raise ValueError(f"Use full HTTPS URL for {key}")
        if key in ('whatsapp','phone') and not re.fullmatch(r'[1-9][0-9]{6,14}',val):
            raise ValueError(f"Use digits including country code for {key}")
        if key=='email' and not re.fullmatch(r'[A-Za-z0-9_.+-]+@[A-Za-z0-9.-]+\.[a-zA-Z]+',val):
            raise ValueError("Invalid email")
        if key=='upi' and not re.fullmatch(r'[\w.-]+@[a-zA-Z0-9.-]+',val,re.ASCII):
            raise ValueError("Invalid UPI address")
    if not d.get('name') or not d.get('company'):
        raise ValueError("Name and company required")
    pics = []
    for field in ['photo','logo']:
        if field not in d:
            pics.append(None)
            continue
        filename=d.pop(field)
        if Path(filename).name!=filename:
            raise ValueError("Use image filenames alongside the JSON")
        pics.append(picture(source.parent/filename))
    d.update({field:True for field,img in zip(('photo','logo'),pics) if img})
    with closing(connect()) as db,db:
        args = (json.dumps(d),*pics,slug)
        if replace:
            if not db.execute('UPDATE cards SET info=?,photo=?,logo=?,active=1 WHERE slug=?',args).rowcount:
                raise ValueError("Unknown slug")
        else:
            db.execute('INSERT INTO cards(info,photo,logo,slug,active) VALUES(?,?,?,?,1)',args)

def vcard(d):
    def esc(v):
        return v.replace('\\','\\\\').replace(',','\\,').replace(';','\\;')
    lines = ['BEGIN:VCARD','VERSION:3.0','FN:'+esc(d['name']),'N:;'+esc(d['name'])+';;;','ORG:'+esc(d['company'])]
    for key,field in [('role','TITLE'),('phone','TEL;TYPE=CELL'),('email','EMAIL'),('website','URL')]:
        if key in d:
            lines.append(field+':'+('+' if key=='phone' else '')+esc(d[key]))
    lines.append('END:VCARD')
    out=bytearray()
    for line in lines:
        width=0
        for ch in line:
            b=ch.encode()
            if width+len(b)>75:
                out.extend(b'\r\n ')
                width=1
            out.extend(b)
            width+=len(b)
        out.extend(b'\r\n')
    return bytes(out)

def profile(slug,d):
    path='/p/'+slug
    def link(url,title):
        return f'<a href="{escape(url)}">{escape(title)} <span aria-hidden="true">↗</span></a>'
    actions=[link(path+'.vcf','Save contact')]
    for field,prefix,title in [('whatsapp','https://wa.me/','WhatsApp'),('phone','tel:+','Call'),('email','mailto:','Email')]:
        if field in d:
            actions.append(link(prefix+d[field],title))
    if slug=='sabdigital' and not d.get('website'):
        actions.append(link('/','Visit SabDigital'))
    for field in LINKS:
        if field in d:
            actions.append(link(d[field],{'maps':'Directions','reviews':'Google reviews','linkedin':'LinkedIn','youtube':'YouTube'}.get(field,field.title())))
    if 'upi' in d:
        actions.append(link('upi://pay?'+urlencode(dict(pa=d['upi'],pn=d['name'],cu='INR')),'Pay via UPI · '+d['upi']))
    photo=f'<img src="{path}/photo.webp" alt="">' if d.get('photo') else escape(d['name'][0].upper())
    logo=f'<img class="logo" src="{path}/logo.webp" alt="">' if d.get('logo') else ''
    name,company=escape(d['name']),escape(d['company'])
    return HTMLResponse(f"""<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<title>{name} · {company}</title>
<style>
*{{box-sizing:border-box}}body{{margin:0;padding:5vh 14px;background:#eaf0ff;color:#0b1935;font:16px system-ui;overflow-wrap:anywhere}}
main{{max-width:440px;margin:auto;padding:24px;background:white;box-shadow:0 24px 68px #13337f1c;border-radius:30px}}
header{{display:flex;align-items:center;gap:12px;font-weight:650}}.logo{{width:48px;height:48px;object-fit:contain}}
figure{{width:96px;height:96px;margin:32px 0 15px;border-radius:50%;background:#10235c;color:#fff;display:grid;place-items:center;font-size:40px;overflow:hidden}}
figure img{{object-fit:cover;width:96px;height:96px}}h1{{font-size:34px;margin:0;letter-spacing:-1px}}p{{margin:6px 0 24px;color:#566384}}
a{{display:flex;justify-content:space-between;gap:12px;color:inherit;padding:16px;border-radius:14px;background:#f0f4ff;margin-top:9px;text-decoration:none;font-weight:600}}
a:first-of-type{{background:#245bff;color:white}}a:hover{{text-decoration:underline}}
@media(prefers-color-scheme:dark){{body{{background:#061029;color:white}}main{{background:#102048}}a{{background:#1a3060}}p{{color:#c5d3f6}}}}
</style><main><header>{logo}{company}</header><figure>{photo}</figure><h1>{name}</h1><p>{escape(d.get('role',''))}</p>{''.join(actions)}</main></html>""")

def route(path):
    missing = PlainTextResponse('Page not found',404)
    m=re.fullmatch(r'/p/('+SLUG+r')(\.vcf|/logo\.webp|/photo\.webp)?',path)
    if m:
        slug,kind=m.groups()
        column={'/photo.webp':'photo','/logo.webp':'logo'}.get(kind,'info')
        with closing(connect()) as db:
            row=db.execute(f'SELECT {column} FROM cards WHERE slug=? AND active=1',(slug,)).fetchone()
        if not row or not row[0]:
            return missing
        if column!='info':
            return Response(row[0],media_type='image/webp')
        d=json.loads(row[0])
        if kind:
            return Response(vcard(d),media_type='text/vcard',headers={'Content-Disposition':f'attachment; filename="{slug}.vcf"'})
        return profile(slug,d)
    if path=='/robots.txt':
        return PlainTextResponse('User-agent: *\n'+('Allow: /\nSitemap: '+BASE+'/sitemap.xml\n' if BASE else 'Disallow: /\n'))
    if path=='/sitemap.xml' and BASE:
        pages=['/' if p.name=='index.html' else '/'+p.name for p in sorted(SITE.glob('*.html')) if not p.name.startswith(('.','404','demo.html'))]
        entries=''.join('<url><loc>'+escape(BASE+p)+'</loc></url>' for p in pages)
        return Response('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries+'</urlset>',media_type='application/xml')
    if path=='/':
        path='/index.html'
    if not re.fullmatch(r'/(?:[\w-][\w. -]*/)*[\w-][\w. -]*',path):
        return missing
    f=(SITE/path[1:]).resolve()
    if f.is_relative_to(SITE) and f.suffix.lower() in ASSETS and f.is_file():
        return FileResponse(f)
    return missing

def endpoint(request):
    path=request.scope['path']
    r=route(path)
    if os.getenv('SAB_ANALYTICS')=='1' and request.method=='GET' and r.status_code==200 and r.headers.get('content-type','').startswith('text/html'):
        try:
            with closing(connect()) as db,db:
                db.execute('INSERT INTO views VALUES(?,?,1) ON CONFLICT(day,path) DO UPDATE SET hits=hits+1',(str(datetime.now(timezone.utc).date()),path))
        except sqlite3.Error:
            pass
    return r

app=Starlette(routes=[Route('/{path:path}',endpoint,methods=['GET','HEAD'])])

from starlette.middleware.base import BaseHTTPMiddleware
async def headers(request,call_next):
    response=await call_next(request)
    private=request.scope['path'].startswith('/p/')
    scripts="'none'" if private else "'self' 'unsafe-inline'"
    response.headers.update({
        'Content-Security-Policy': f"default-src 'self'; script-src {scripts}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' data: blob:; font-src 'self' data: blob:; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; form-action 'self' https://wa.me",
        'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
        'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
        'Cache-Control':'no-store' if private else 'no-cache',
    })
    if private or not BASE:
        response.headers['X-Robots-Tag']='noindex'
    return response

app.add_middleware(BaseHTTPMiddleware,dispatch=headers)

def main():
    os.umask(0o077)
    parser=argparse.ArgumentParser()
    sub=parser.add_subparsers(dest='command',required=True)
    sub.add_parser('serve').add_argument('--port',type=int,default=8000)
    for cmd in ('create','update'):
        p=sub.add_parser(cmd)
        p.add_argument('slug')
        p.add_argument('json',type=Path)
    sub.add_parser('disable').add_argument('slug')
    sub.add_parser('backup')
    sub.add_parser('stats')
    a=parser.parse_args()
    init()
    if a.command=='serve':
        import uvicorn
        uvicorn.run(app,host='127.0.0.1',port=a.port,access_log=False,server_header=False)
    elif a.command in ('create','update'):
        publish(a.slug,a.json,a.command=='update')
        print(BASE+'/p/'+a.slug)
    elif a.command=='disable':
        with closing(connect()) as db,db:
            if not db.execute('UPDATE cards SET active=0 WHERE slug=?',(a.slug,)).rowcount:
                raise ValueError("Unknown slug")
    elif a.command=='backup':
        dest=DATA/datetime.now(timezone.utc).strftime('backup-%Y%m%dT%H%M%S%f.sqlite3')
        with closing(connect()) as db,closing(sqlite3.connect(dest)) as other:
            db.backup(other)
            if other.execute('PRAGMA integrity_check').fetchone()!=('ok',):
                raise RuntimeError("Backup validation failed")
        print(dest)
    elif a.command=='stats':
        with closing(connect()) as db:
            for row in db.execute('SELECT * FROM views ORDER BY day DESC,path'):
                print(*row)

if __name__=='__main__':
    main()
