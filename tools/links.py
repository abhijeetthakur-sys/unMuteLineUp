#!/usr/bin/env python3
"""Short links for sharing an artist: artiumunmute.vercel.app/a/<artist-slug>/

Each one is a tiny page with the artist's photo, name and show in its preview tags, so a link pasted in WhatsApp,
iMessage, LinkedIn or X shows a proper card. Opening it counts a visit in the Shares sheet and goes straight to
their artist page. The share card on the artist page prints and copies these links.

    python3 tools/links.py        (tools/photos.py publish runs it for you)

Writes a/<slug>/index.html for every artist whose show is over, a/index.html for any slug without its own page yet,
and img/og/<slug>.jpg (1200x630, no text on the photo) for artists with local photos.
"""
import html, json, os, re, subprocess, sys, datetime
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = 'https://artiumunmute.vercel.app'
MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']


def data():
    js = "global.window={};eval(require('fs').readFileSync(process.argv[1],'utf8'));console.log(JSON.stringify(window.UNMUTE))"
    out = subprocess.run(['node', '-e', js, os.path.join(ROOT, 'data.js')], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def endpoint():
    js = open(os.path.join(ROOT, 'site.js')).read()
    m = re.search(r"var ENDPOINT = '([^']+)'", js)
    return m.group(1) if m and re.search(r'var LOG_SHARES = true', js) else ''   # same switch as the artist pages


def date_med(e):
    if e.get('tba'): return 'Date to be announced'
    if e.get('dateLabel'): return e['dateLabel']
    y, m, d = (int(x) for x in e['date'].split('-'))
    return '%d %s %d' % (d, MONTHS[m - 1], y)


def is_past(e):   # same rule as the site: past from the day after the show (IST)
    ist = datetime.datetime.utcnow() + datetime.timedelta(hours=5, minutes=30)
    return ist.date() > datetime.date(*(int(x) for x in e['date'].split('-')))


def desig(a):   # mirrors desig() in site.js
    if a.get('desig'): return a['desig']
    t = (a.get('line') or '') + ' ' + (a.get('role') or '')
    if re.search(r'head of|gm,|director|founder', t, re.I): return re.sub(r', Artium( Academy)?$', '', a.get('role') or a.get('line'))
    what = 'Carnatic Vocalist' if re.search('carnatic vocal', t, re.I) else 'Hindustani Vocalist' if re.search('hindustani vocal', t, re.I) \
        else 'Vocalist' if (re.search('vocal', t, re.I) or a.get('vids') or a.get('pending')) else ''
    who = 'Artium Mentor' if re.search('mentor', t, re.I) else 'Artium Teacher' if re.search('teacher', t, re.I) else 'Artium Learner'
    return what + ' & ' + who if what else who


def og_image(a, focus):
    """The preview picture: their wide banner (or first photo), 1200x630, cropped on the face. No text on it."""
    ref = a.get('heroPhoto') or (a.get('photos') or [None])[0]
    if not ref: return ''
    ref = re.sub(r'\s@\d+%$', '', ref)
    if ref.startswith('img/'):
        src, dst = os.path.join(ROOT, ref), os.path.join(ROOT, 'img', 'og', a['slug'] + '.jpg')
        if not os.path.exists(src): return ''
        if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
            os.makedirs(os.path.dirname(dst), exist_ok=True)
            fx, fy = (focus.get(ref) or [.5, .35])[:2]
            im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')
            W, H = im.size
            cw, ch = (W, W * 630 / 1200) if W / H < 1200 / 630 else (H * 1200 / 630, H)
            x = min(max(fx * W - cw / 2, 0), W - cw); y = min(max(fy * H - ch * .42, 0), H - ch)
            im.crop((int(x), int(y), int(x + cw), int(y + ch))).resize((1200, 630), Image.LANCZOS).save(dst, quality=86, optimize=True, progressive=True)
        return SITE + '/img/og/' + a['slug'] + '.jpg'
    if ref.startswith(('cl:', 'clw:')):
        return 'https://res.cloudinary.com/dd7s6bb58/image/upload/c_fill,g_auto,w_1200,h_630,q_auto,f_jpg/' + ref.split(':', 1)[1]
    if ref.startswith('yt:'):
        return 'https://i.ytimg.com/vi/' + ref.split(':')[1] + '/maxresdefault.jpg'
    return ref if ref.startswith('http') else ''


# Names the app a visitor came from, for the "Came from" column in the Shares sheet: the in-app browser's
# user agent first (Instagram, Facebook, LinkedIn, Snapchat...), then the referrer, then tags apps add to links.
# Phones never say which app an artist picked in the share menu, and WhatsApp and Messages leave no trace.
VIA = """function via() {
    var u = navigator.userAgent, r = document.referrer, q = location.search, h = '';
    try { h = r ? new URL(r).hostname.replace(/^www\\./, '') : ''; } catch (e) {}
    var app = /Instagram/.test(u) ? 'Instagram' : /Barcelona/.test(u) ? 'Threads' : /FBAN|FBAV|FB_IAB|FBIOS|Messenger/.test(u) ? 'Facebook' :
      /LinkedInApp/.test(u) ? 'LinkedIn' : /Snapchat/.test(u) ? 'Snapchat' : /Twitter/.test(u) ? 'X' : /WhatsApp/.test(u) ? 'WhatsApp' :
      /Telegram/.test(u) ? 'Telegram' : /Pinterest/.test(u) ? 'Pinterest' : '';
    if (!app && h) app = /instagram/.test(h) ? 'Instagram' : /threads\\.net/.test(h) ? 'Threads' : /facebook|fb\\.|messenger/.test(h) ? 'Facebook' :
      /whatsapp/.test(h) ? 'WhatsApp' : /^t\\.co$|twitter|^x\\.com/.test(h) ? 'X' : /linkedin|lnkd/.test(h) ? 'LinkedIn' : /youtube/.test(h) ? 'YouTube' :
      /google\\./.test(h) ? 'Google search' : /snapchat/.test(h) ? 'Snapchat' : /telegram/.test(h) ? 'Telegram' : /artium/.test(h) ? 'Artium site' : h;
    if (!app && /[?&](igsh|igshid)=/.test(q)) app = 'Instagram';
    if (!app && /[?&]fbclid=/.test(q)) app = 'Facebook or Instagram';
    if (!app && /android-app:\\/\\/com\\.whatsapp/.test(r)) app = 'WhatsApp';
    return app || 'No trace (WhatsApp, Messages or typed)';
  }"""

PAGE = """<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="unMute by Artium Academy">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{short}">
{img}<meta name="twitter:card" content="summary_large_image">
<link rel="canonical" href="{dest_abs}">
<meta http-equiv="refresh" content="2;url={dest}">
<style>html{{background:#16120F;color:#FBFAF8;font:16px system-ui,sans-serif}}a{{color:inherit}}p{{margin:40vh auto 0;text-align:center}}</style>
<script>
(function () {{
  {via}
  var go = '{dest}' + (location.search ? '&' + location.search.slice(1) : '');
  try {{
    var body = JSON.stringify({{ kind: 'share', event: 'visit', artist: '{slug}', name: {name_js}, page: location.href, ref: via(),
      device: /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'phone' : 'computer' }});
    if ('{endpoint}' && navigator.sendBeacon) navigator.sendBeacon('{endpoint}', body);
  }} catch (e) {{}}
  location.replace(go);
}})();
</script>
</head>
<body><p><a href="{dest}">{name}, at unMute</a></p></body>
</html>
"""

FALLBACK = """<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>unMute by Artium Academy</title>
<meta property="og:title" content="unMute by Artium Academy"><meta property="og:description" content="Live performances by the learners and teachers of Artium Academy.">
<script>
(function () {{
  {via}
  var slug = (location.pathname.match(/\\/a\\/([^\\/]+)/) || [])[1] || '';
  try {{ if (slug && '{endpoint}' && navigator.sendBeacon) navigator.sendBeacon('{endpoint}', JSON.stringify({{ kind: 'share', event: 'visit', artist: slug, page: location.href, ref: via(), device: /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'phone' : 'computer' }})); }} catch (e) {{}}
  location.replace(slug ? '/artist/?a=' + slug : '/');
}})();
</script></head><body style="background:#16120F"></body></html>
"""


def main():
    U = data()
    eds = {e['id']: e for e in U['editions']}
    focus, ep = U.get('focus') or {}, endpoint()
    n = 0
    for a in U['artists']:
        e = eds.get(a['ed'])
        if not e: continue
        past = is_past(e)
        if not past:   # an upcoming lineup stays secret until show day, so no link (or preview) yet
            stale = os.path.join(ROOT, 'a', a['slug'], 'index.html')
            if os.path.exists(stale): os.remove(stale); os.rmdir(os.path.dirname(stale))
            continue
        title = '%s at unMute %s' % (a['name'], e['city'])
        desc = '%s. %s at unMute %s, %s%s.' % (desig(a), 'Performed' if past else 'Performing', e['city'], date_med(e),
                                            (', ' + e['venue']) if e.get('venue') else '')
        img = og_image(a, focus)
        dest = '/artist/?a=' + a['slug']
        out = PAGE.format(
            title=html.escape(title), desc=html.escape(desc), short=SITE + '/a/' + a['slug'] + '/',
            img=('<meta property="og:image" content="%s">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n' % html.escape(img)) if img else '',
            dest=dest, dest_abs=SITE + dest, slug=a['slug'], name=html.escape(a['name']), name_js=json.dumps(a['name']), endpoint=ep, via=VIA)
        d = os.path.join(ROOT, 'a', a['slug'])
        os.makedirs(d, exist_ok=True)
        open(os.path.join(d, 'index.html'), 'w').write(out)
        n += 1
    open(os.path.join(ROOT, 'a', 'index.html'), 'w').write(FALLBACK.format(endpoint=ep, via=VIA))
    print('Share links: %d artists (artiumunmute.vercel.app/a/<artist>/)' % n)


if __name__ == '__main__':
    main()
