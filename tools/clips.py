#!/usr/bin/env python3
"""Footage clips for the motion song card: clips/<youtube-id>.mp4

For every published unMute performance in data.js (an artist's `vids`, or `video`), cut 8.5 seconds
from the middle of the performance (40% in, never before 0:25, past any opening name card),
crop a centre square from the top 87% (the captions sit in the bottom 13%; the corner logos fall outside it), grade it soft and faded, no sound.
share.js plays it inside the song card's square when someone makes a motion video; without a clip
the card keeps the still photo.

  python3 tools/clips.py            make the clips that are missing
  python3 tools/clips.py ID ...     (re)make these ones
  tools/clips.json                  {"<id>": 63.5}: start a clip at this second instead

Needs node, yt-dlp and ffmpeg. Check the contact sheet it writes (clips/_sheet.jpg, not uploaded):
no text or graphics in a clip.
"""
import json, os, subprocess, sys, tempfile, shutil
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'clips')
SIZE, LEN = 900, 8.5
GRADE = "eq=saturation=0.55:contrast=0.93:brightness=0.015,curves=all='0/0.06 1/0.97'"

def videos():
    js = r"""global.window={};require(process.argv[1]);var U=window.UNMUTE,today=new Date().toISOString().slice(0,10),L=[];
    U.artists.forEach(function(a){if(a.out&&a.out>today)return;var vs=a.vids||(a.video?[{id:a.video}]:[]);vs.forEach(function(v){L.push({id:v.id,slug:a.slug})})});
    console.log(JSON.stringify(L))"""
    return json.loads(subprocess.check_output(['node', '-e', js, os.path.join(ROOT, 'data.js')]))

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
                        '-vf', 'crop=trunc(ih*.87/2)*2:trunc(ih*.87/2)*2:(iw-ow)/2:0,scale=%d:%d:flags=lanczos,fps=30,%s' % (SIZE, SIZE, GRADE),
                        '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-g', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dst], check=True)
        shutil.rmtree(tmp, ignore_errors=True)
        return vid, 'ok %.0fs in, %d KB' % (s, os.path.getsize(dst) // 1024)
    except Exception as e:
        return vid, 'FAILED ' + str(e)[:120]

def sheet(ids):
    # the middle frame of every clip, in a grid, to check by eye
    from PIL import Image
    tiles = []
    for i in ids:
        p = os.path.join(OUT, i + '.mp4')
        if not os.path.exists(p): continue
        f = os.path.join(tempfile.gettempdir(), 'clip_%s.png' % i)
        for t, tag in ((0.2, 'a'), (4.2, 'b'), (8.2, 'c')):
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(t), '-i', p, '-frames:v', '1', '-vf', 'scale=200:200', f + tag + '.png'])
        tiles.append([Image.open(f + tag + '.png') for tag in 'abc'])
    if not tiles: return
    cols = 3
    W = cols * (3 * 200 + 20)
    rows = (len(tiles) + cols - 1) // cols
    s = Image.new('RGB', (W, rows * 210), 'white')
    for k, tr in enumerate(tiles):
        x, y = (k % cols) * (3 * 200 + 20), (k // cols) * 210
        for j, im in enumerate(tr): s.paste(im, (x + j * 200, y))
    s.save(os.path.join(OUT, '_sheet.jpg'), quality=85)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    cfg = os.path.join(ROOT, 'tools', 'clips.json')
    starts = json.load(open(cfg)) if os.path.exists(cfg) else {}
    vs = videos()
    want = sys.argv[1:]
    todo = [v for v in vs if (v['id'] in want) if want] if want else [v for v in vs if not os.path.exists(os.path.join(OUT, v['id'] + '.mp4'))]
    print('%d performances, %d to make' % (len(vs), len(todo)))
    with ThreadPoolExecutor(4) as ex:
        for vid, msg in ex.map(lambda v: make(v, starts), todo): print(vid, msg)
    sheet([v['id'] for v in vs])
    print('contact sheet: clips/_sheet.jpg')
