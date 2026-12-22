#!/usr/bin/env python3
"""Footage clips for the motion song card: clips/<youtube-id>.mp4

For every published unMute performance in data.js (an artist's `vids`, or `video`), cut 30.5 seconds at 25 fps (every source is 25 or 50 fps: 30 would repeat a frame in six, which judders)
from the middle of the performance (40% in, never before 0:25, past any opening name card),
crop a centre square from the top 87% (the captions sit in the bottom 13%; the corner logos fall outside it), grade it soft and faded, no sound.
share.js plays it inside the song card's square when someone makes a motion video; without a clip
the card keeps the still photo.

  python3 tools/clips.py            make the clips that are missing (square and vertical)
  python3 tools/clips.py --vertical only the vertical ones (clips/v/, for the Poster look)
  python3 tools/clips.py ID ...     (re)make these ones
  tools/clips.json                  {"<id>": 63.5}: start a clip at this second instead

Needs node, yt-dlp and ffmpeg. Check the contact sheet it writes (clips/_sheet.jpg, not uploaded):
no text or graphics in a clip.
"""
import json, os, subprocess, sys, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'clips')
SIZE, LEN = 900, 30.5   # share.js plays DUR_CLIP = 30 s of it (an Instagram story card allows 60 s)
CRF_SQUARE, CRF_VERTICAL = 27, 29   # soft, faded footage compresses well; 30 s clips at the old quality (19 / 20) were ~8 MB and ~15 MB each
GRADE = "eq=saturation=0.55:contrast=0.93:brightness=0.015,curves=all='0/0.06 1/0.97'"

def videos():
    js = r"""global.window={};require(process.argv[1]);var U=window.UNMUTE,today=new Date().toISOString().slice(0,10),L=[];
    U.artists.forEach(function(a){if(a.out&&a.out>today)return;var vs=a.vids||(a.video?[{id:a.video}]:[]);vs.forEach(function(v){L.push({id:v.id,slug:a.slug,duet:!!v.with})})});
    console.log(JSON.stringify(L))"""
    seen, out = set(), []
    for v in json.loads(subprocess.check_output(['node', '-e', js, os.path.join(ROOT, 'data.js')])):
        if v['id'] not in seen: seen.add(v['id']); out.append(v)   # a duet is listed under both singers: one clip
    return out

def make(v, starts):
    vid, url = v['id'], 'https://www.youtube.com/watch?v=' + v['id']
    dst = os.path.join(OUT, vid + '.mp4')
    try:
        dur = float(subprocess.check_output(['yt-dlp', '--no-warnings', '--print', 'duration', url], text=True).strip())
        s = starts.get(vid, max(25.0, dur * .4))
        s = min(s, max(0.0, dur - LEN - 1))
        tmp = tempfile.mkdtemp()
        src = os.path.join(tmp, 'src.mp4')
        subprocess.run(['yt-dlp', '--no-warnings', '-q', '-f', 'bv*[height<=1080][ext=mp4]/bv*[height<=1080]', '--download-sections',
                        '*%.2f-%.2f' % (max(0, s - 3), s + LEN + 1), '-o', src, url], check=True)
        got = [f for f in os.listdir(tmp) if f.startswith('src')][0]
        # find where s lands in the downloaded piece (it starts at a keyframe a little before s - 3)
        first = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=start_time', '-of', 'csv=p=0', os.path.join(tmp, got)], text=True).strip() or 0)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '3', '-i', os.path.join(tmp, got), '-t', str(LEN), '-an',
                        '-vf', 'crop=trunc(ih*.87/2)*2:trunc(ih*.87/2)*2:(iw-ow)/2:0,scale=%d:%d:flags=lanczos,fps=25,%s' % (SIZE, SIZE, GRADE),
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', str(CRF_SQUARE), '-g', '13', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst + '.part.mp4'], check=True)
        os.replace(dst + '.part.mp4', dst)
        shutil.rmtree(tmp, ignore_errors=True)
        return vid, 'ok %.0fs in, %d KB' % (s, os.path.getsize(dst) // 1024)
    except Exception as e:
        return vid, 'FAILED ' + str(e)[:120]

# ---------- vertical clips (clips/v/<id>.mp4, 1080x1920) for the song card's Poster look ----------
# Cut from the 4K stream so the 9:16 slice is still full size. The crop follows the performer: camera cuts are
# found exactly (ffmpeg's scene score), faces are found ten times a second (tools/.bin/facebox, Apple Vision),
# and each shot is framed on its own: held still when the singer stays put, a slow pan when they move.
# A shot whose faces are wider than the frame (a duet in a wide shot) is centred on both and reported.
FACEBOX = os.path.join(ROOT, 'tools', '.bin', 'facebox')

def probe(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', path], text=True)
    w, h = out.strip().split(',')[:2]
    return int(w), int(h)

def cuts(src):
    # times (from 0, after the 3 s lead-in is dropped) where the camera changes
    r = subprocess.run(['ffmpeg', '-hide_banner', '-ss', '3', '-i', src, '-t', str(LEN), '-an', '-vf',
                        "setpts=PTS-STARTPTS,scale=480:-2,select='gt(scene,0.28)',showinfo", '-f', 'null', '-'], capture_output=True, text=True)
    ts = []
    for line in r.stderr.splitlines():
        if 'pts_time:' in line:
            ts.append(float(line.split('pts_time:')[1].split()[0]))
    return [x for x in ts if .05 < x < LEN - .05]

def faces_track(src, tmp):
    fr = os.path.join(tmp, 'f'); os.makedirs(fr, exist_ok=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-ss', '3', '-i', src, '-t', str(LEN), '-an', '-vf',
                    'setpts=PTS-STARTPTS,fps=10,crop=iw:trunc(ih*.87/2)*2:0:0,scale=1280:-2', '-q:v', '3', os.path.join(fr, '%04d.jpg')], check=True)
    files = sorted(os.listdir(fr))
    out = subprocess.check_output([FACEBOX] + [os.path.join(fr, f) for f in files], text=True)
    track = []
    for line in out.strip().splitlines():
        path, rest = line.split('\t')
        k = int(os.path.basename(path)[:4]) - 1
        if rest == 'none': track.append((k / 10, None)); continue
        boxes = [tuple(map(float, b.split(','))) for b in rest.split(';')]
        track.append((k / 10, boxes))
    return sorted(track)

def plan(track, cutlist, cwf):
    """keyframes [(t, centre 0..1)] per shot, plus notes"""
    bounds = [0.0] + cutlist + [LEN]
    shots, notes, prev = [], [], 0.5
    for a, b in zip(bounds, bounds[1:]):
        pts = [(t, f) for t, f in track if a <= t < b and f]
        if not pts:
            shots.append((a, b, [(a, prev), (b, prev)])); continue
        centres, wide = [], 0
        for t_, boxes in pts:
            x0, x1 = min(bx[0] for bx in boxes), max(bx[1] for bx in boxes)
            if x1 - x0 <= cwf * .9: centres.append((x0 + x1) / 2)   # everyone fits: frame them all
            else:   # they don't: the most prominent face near the middle (the singer, not an accompanist at the edge)
                wide += 1
                best = max(boxes, key=lambda bx: (bx[1] - bx[0]) * (1.2 - abs((bx[0] + bx[1]) / 2 - .5)))
                centres.append((best[0] + best[1]) / 2)
        if wide > len(pts) / 2: notes.append('wide shot %.1f-%.1fs: framed on the main face' % (a, b))
        if max(centres) - min(centres) <= cwf * .3:
            c = sorted(centres)[len(centres) // 2]
            keys = [(a, c), (b, c)]
        else:   # the singer moves: smooth the path, a key every 0.3 s
            sm = []
            for i in range(len(pts)):
                win = centres[max(0, i - 3): i + 4]; sm.append(sum(win) / len(win))
            keys = [(a, sm[0])] + [(pts[i][0], sm[i]) for i in range(0, len(pts), 3)] + [(b, sm[-1])]
        shots.append((a, b, keys)); prev = keys[-1][1]
    return shots, notes

def expr(shots, W, cw):
    # a flat sum of one term per segment (each is zero outside its own time span). Nesting if() per segment broke ffmpeg's
    # expression parser once clips grew to 30 s (hundreds of keys when the singer moves): "Missing ')' or too many args"
    segs = []
    for a, b, keys in shots:
        for (t0, c0), (t1, c1) in zip(keys, keys[1:]):
            if t1 <= t0: continue
            x0 = min(max(c0 * W - cw / 2, 0), W - cw); x1 = min(max(c1 * W - cw / 2, 0), W - cw)
            segs.append((t0, t1, x0, x1))
    if not segs: return '0'
    terms = []
    for k, (t0, t1, x0, x1) in enumerate(segs):
        val = ('%.1f' % x0) if abs(x1 - x0) < .5 else '(%.1f+(%.1f)*(t-%.3f)/%.3f)' % (x0, x1 - x0, t0, t1 - t0)
        span = 'gte(t,%.3f)*lt(t,%.3f)' % (t0, t1) if k < len(segs) - 1 else 'gte(t,%.3f)' % t0   # the last one holds to the end
        terms.append('%s*%s' % (span, val))
    return 'trunc((%s)/2)*2' % '+'.join(terms)

def make_vertical(v, starts):
    vid, url = v['id'], 'https://www.youtube.com/watch?v=' + v['id']
    os.makedirs(os.path.join(OUT, 'v'), exist_ok=True)
    dst = os.path.join(OUT, 'v', vid + '.mp4')
    if v.get('duet'):   # two singers apart on a wide shot don't fit a 9:16 frame: one would be cut in half. The Poster keeps the still
        if os.path.exists(dst): os.remove(dst)
        return vid, 'skipped: a duet (both singers never fit a vertical frame)'
    tmp = tempfile.mkdtemp()
    try:
        dur = float(subprocess.check_output(['yt-dlp', '--no-warnings', '--print', 'duration', url], text=True).strip())
        s = starts.get(vid, max(25.0, dur * .4)); s = min(s, max(0.0, dur - LEN - 1))
        subprocess.run(['yt-dlp', '--no-warnings', '-q', '-f', 'bv*[height<=2160]', '--download-sections',
                        '*%.2f-%.2f' % (max(0, s - 3), s + LEN + 1), '-o', os.path.join(tmp, 'src.%(ext)s'), url], check=True)
        src = os.path.join(tmp, [f for f in os.listdir(tmp) if f.startswith('src')][0])
        W, H = probe(src)
        if H < 2000:   # a 9:16 slice of a 1080p frame would be stretched to twice its size: soft. The Poster keeps the still
            if os.path.exists(dst): os.remove(dst)
            return vid, 'skipped: only %dp on YouTube (a vertical cut would be soft; the Poster keeps the still)' % H
        ch = int(H * .87) // 2 * 2; cw = int(ch * 9 / 16) // 2 * 2
        track, cutlist = faces_track(src, tmp), cuts(src)
        shots, notes = plan(track, cutlist, cw / W)
        x = expr(shots, W, cw)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', '3', '-i', src, '-t', str(LEN), '-an', '-vf',
                        "setpts=PTS-STARTPTS,crop=w=%d:h=%d:x='%s':y=0,scale=1080:1920:flags=lanczos,fps=25,%s" % (cw, ch, x, GRADE),
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', str(CRF_VERTICAL), '-g', '13', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst + '.part.mp4'], check=True)
        os.replace(dst + '.part.mp4', dst)
        return vid, 'ok %dp, %d shots, %d KB%s' % (H, len(shots), os.path.getsize(dst) // 1024, ('  NOTE: ' + '; '.join(notes)) if notes else '')
    except Exception as e:
        return vid, 'FAILED ' + str(e)[:160]
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

def vsheet(ids):
    from PIL import Image
    rows = []
    for i in ids:
        p = os.path.join(OUT, 'v', i + '.mp4')
        if not os.path.exists(p): continue
        row = []
        for t in (0.3, 6, 12, 18, 24, 30):
            f = os.path.join(tempfile.gettempdir(), 'vclip_%s_%s.png' % (i, t))
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', p, '-frames:v', '1', '-vf', 'scale=108:192', f])
            row.append(Image.open(f) if os.path.exists(f) else Image.new('RGB', (108, 192), 'red'))
        rows.append(row)
    if not rows: return
    cols = 2; tw = 6 * 110 + 30
    s = Image.new('RGB', (cols * tw, ((len(rows) + cols - 1) // cols) * 200), 'white')
    for k, r in enumerate(rows):
        for j, im in enumerate(r): s.paste(im, ((k % cols) * tw + j * 110, (k // cols) * 200))
    s.save(os.path.join(OUT, '_vsheet.jpg'), quality=85)

def sheet(ids):
    # the middle frame of every clip, in a grid, to check by eye
    from PIL import Image
    tiles = []
    for i in ids:
        p = os.path.join(OUT, i + '.mp4')
        if not os.path.exists(p): continue
        f = os.path.join(tempfile.gettempdir(), 'clip_%s.png' % i)
        for t, tag in ((0.2, 'a'), (10, 'b'), (20, 'c'), (30, 'd')):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', p, '-frames:v', '1', '-vf', 'scale=200:200', f + tag + '.png'])
        tiles.append([Image.open(f + tag + '.png') if os.path.exists(f + tag + '.png') else Image.new('RGB', (200, 200), 'red') for tag in 'abcd'])
    if not tiles: return
    cols = 2
    W = cols * (4 * 200 + 20)
    rows = (len(tiles) + cols - 1) // cols
    s = Image.new('RGB', (W, rows * 210), 'white')
    for k, tr in enumerate(tiles):
        x, y = (k % cols) * (4 * 200 + 20), (k // cols) * 210
        for j, im in enumerate(tr): s.paste(im, (x + j * 200, y))
    s.save(os.path.join(OUT, '_sheet.jpg'), quality=85)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    cfg = os.path.join(ROOT, 'tools', 'clips.json')
    starts = json.load(open(cfg)) if os.path.exists(cfg) else {}
    vs = videos()
    vertical = '--vertical' in sys.argv
    want = [a for a in sys.argv[1:] if not a.startswith('--')]
    for kind in (['vertical'] if vertical else ['square', 'vertical']):
        path = (lambda v: os.path.join(OUT, 'v', v['id'] + '.mp4')) if kind == 'vertical' else (lambda v: os.path.join(OUT, v['id'] + '.mp4'))
        todo = [v for v in vs if v['id'] in want] if want else [v for v in vs if not os.path.exists(path(v))]
        print('%s: %d performances, %d to make' % (kind, len(vs), len(todo)))
        fn = make_vertical if kind == 'vertical' else make
        with ThreadPoolExecutor(3 if kind == 'vertical' else 4) as ex:
            for vid, msg in ex.map(lambda v: fn(v, starts), todo): print(vid, msg, flush=True)
    sheet([v['id'] for v in vs]); vsheet([v['id'] for v in vs])
    print('contact sheets: clips/_sheet.jpg (square), clips/_vsheet.jpg (vertical)')
