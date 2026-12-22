/* Share card: a ready-to-post image of an artist, made in the browser.
   Story (1080x1920) or post (1080x1080), two looks (Poster: full-bleed photo; Card: the photo floating on its own blurred colours),
   any of the artist's photos, colour or black and white. On a phone "Share" hands the image straight to Instagram, WhatsApp and the rest;
   on a computer it downloads. Self-contained, so the Originals site can use it too:

     UMShare.open({
       name: 'Ian Daniel', line: 'Vocalist & Artium Learner',
       eyebrow: 'Performed at unMute Mumbai', tag: 'Mumbai S02', sub: '16 December 2026',
       url: 'https://artiumunmute.vercel.app/artist/?a=ian-daniel', host: 'artiumunmute.vercel.app',
       photos: [{ src: '../img/...jpg', fx: .5, fy: .3 }],   // fx, fy: where the face is (0 to 1)
       logo: '<svg ...>',                                     // drawn in white; currentColor parts turn white
       file: 'ian-daniel'
     });

   A song (an Originals release, or an unMute performance on YouTube) uses the same sheet with kind: 'song':

     UMShare.open({
       kind: 'song', title: 'Gagan Ki Ot', artist: 'Abhishek Marotkar',
       eyebrow: 'Artium Originals', tag: '4 December 2026', listen: 'Listen on Spotify, Apple Music, YouTube',
       photos: [{ src: 'cover.jpg', fx: .5, fy: .5 }], looks: ['cover'], colour: false,   // looks: cover, poster
       play: true,                                    // a play mark on the picture, for a video
       logoSrc: 'originals-logo-white.png',           // or logo: '<svg ...>' as above
       url: '...', short: '...', file: 'gagan-ki-ot', endpoint: '...'
     });
*/
(function () {
  var INK = '#16120F', WHITE = '#FBFAF8', YELLOW = '#EBE23F';
  var FAM = "Archivo, system-ui, -apple-system, sans-serif";
  var SIZE = { story: [1080, 1920], post: [1080, 1080] };
  // where this file was loaded from: the video muxer sits beside it in vendor/
  var BASE = document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/[^\/?#]*([?#].*)?$/, '') : 'https://artiumunmute.vercel.app/';

  /* ---------- drawing helpers ---------- */
  function setFont(ctx, weight, px, wide) {
    ctx.font = weight + (wide ? ' expanded ' : ' ') + px + 'px ' + FAM;
    if ('fontStretch' in ctx) ctx.fontStretch = wide ? 'expanded' : 'normal';
  }
  function track(ctx, em, px) { if ('letterSpacing' in ctx) ctx.letterSpacing = (em * px).toFixed(1) + 'px'; }
  function load(src) {
    return new Promise(function (res, rej) {
      var i = new Image(); i.crossOrigin = 'anonymous'; i.decoding = 'async';
      i.onload = function () { res(i); }; i.onerror = rej; i.src = src;
    });
  }
  // draw img to fill w x h, keeping the face (fx, fy) at ty of the box height
  function cover(ctx, img, x, y, w, h, fx, fy, ty) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s;
    var sx = Math.min(Math.max(fx * iw - sw / 2, 0), iw - sw);
    var sy = Math.min(Math.max(fy * ih - (ty == null ? .5 : ty) * sh, 0), ih - sh);
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }
  function layer(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function mono(c) {
    var x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height), p = d.data;
    for (var i = 0; i < p.length; i += 4) {
      var l = .2126 * p[i] + .7152 * p[i + 1] + .0722 * p[i + 2];
      l = 128 + (l - 128) * 1.08;   // a touch of contrast, like the site's cards
      p[i] = p[i + 1] = p[i + 2] = l < 0 ? 0 : l > 255 ? 255 : l;
    }
    x.putImageData(d, 0, 0);
  }
  /* ---------- motion ----------
     T is the clock of the motion version, in seconds; null draws the still (every element in its final place).
     The looks ask at(start, duration) how far an element has come in, so the last frame of a video is the still. */
  var T = null, DUR = 30, FPS = 30, CLIP_FPS = 25;   // every motion video is 30 s (an Instagram story card allows 60). The clips (clips/*.mp4, tools/clips.py) are cut 30.5 s; a card with only photos runs through them (slideshow in paint)   // the clips are 25 fps like every source: a video with footage is made at 25, so no frame repeats
  // CLIP: a <video> of the performance (clips/<youtube-id>.mp4) to play in the song card's square; set only while a motion frame is drawn
  var CLIP = null;
  // the Artium Academy logo (white, with its tagline), signed on every card: img/brand/artium-academy.svg on this site
  var ARTIUM = null, ARTIUM_R = 1031.39 / 409.24;
  function artiumW(h) { return ARTIUM ? h * ARTIUM_R : 0; }
  // right-aligned at xr, centred on a line of text whose baseline is y and size px
  function artium(ctx, xr, y, px, h) { if (!ARTIUM) return; ctx.save(); ctx.globalAlpha *= .92; ctx.drawImage(ARTIUM, xr - h * ARTIUM_R, y - px * .36 - h / 2, h * ARTIUM_R, h); ctx.restore(); }
  function ease(p) { return p <= 0 ? 0 : p >= 1 ? 1 : 1 - Math.pow(1 - p, 4); }
  function at(start, dur) { return T == null ? 1 : ease((T - start) / dur); }
  // draw fn() faded and risen in from dy below (and grown from scale s0 about cx, cy); returns what fn returns
  function inn(ctx, start, dur, dy, fn, s0, cx, cy) {
    if (T == null) return fn();
    var p = at(start, dur); ctx.save(); ctx.globalAlpha *= p;
    if (dy) ctx.translate(0, (1 - p) * dy);
    if (s0) { var s = s0 + (1 - s0) * p; ctx.translate(cx, cy); ctx.scale(s, s); ctx.translate(-cx, -cy); }
    var r = fn(); ctx.restore(); return r;
  }
  // a slow push over the whole video: from z0 at the start to 1 at the end (the still), easing out
  function drift(z0) { return T == null ? 1 : 1 + (z0 - 1) * (1 - ease(T / DUR) * .5 - .5 * Math.min(1, T / DUR)); }
  // layers are made once per photo and size, so a video's 240 frames don't rebuild them
  var CACHE = new Map(), imgId = 0;
  function memo(kind, ph, w, h, a, b, make) {
    var id = ph.img._ums || (ph.img._ums = ++imgId), k = kind + id + ':' + w + 'x' + h + ':' + a + ':' + b;
    if (!CACHE.has(k)) { if (CACHE.size > 24) CACHE.clear(); CACHE.set(k, make()); }
    return CACHE.get(k);
  }
  function photoLayer(ph, w, h, ty, bw) {
    return memo('p', ph, w, h, ty, bw, function () {
      var c = layer(w, h); cover(c.getContext('2d'), ph.img, 0, 0, w, h, ph.fx, ph.fy, ty);
      if (bw) mono(c);
      return c;
    });
  }
  // the photo in a w x h box, pushed in by z: drawn from the original file each frame, so it stays sharp
  function photoZ(ctx, ph, x, y, w, h, ty, bw, z) {
    if (!z || z === 1 || bw) {
      var c = photoLayer(ph, w, h, ty, bw);
      if (!z || z === 1) return ctx.drawImage(c, x, y);
      return ctx.drawImage(c, x - (z - 1) * w / 2, y - (z - 1) * h * ty, w * z, h * z);
    }
    var img = ph.img, iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    var s = Math.max(w / iw, h / ih) * z, sw = w / s, sh = h / s;
    var sx = Math.min(Math.max(ph.fx * iw - sw / 2, 0), iw - sw), sy = Math.min(Math.max(ph.fy * ih - ty * sh, 0), ih - sh);
    if (T == null) return ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    // moving: draw the whole image at a sub-pixel position (a cropped source snaps to whole pixels, and a slow zoom steps)
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.drawImage(img, x - sx * s, y - sy * s, iw * s, ih * s); ctx.restore();
  }
  // a full-frame layer, pushed in by z about the centre
  function zoomed(ctx, c, W, H, z) { if (!z || z === 1) ctx.drawImage(c, 0, 0); else ctx.drawImage(c, -(z - 1) * W / 2, -(z - 1) * H / 2, W * z, H * z); }
  function blurred(ph, w, h, bw) { return memo('b', ph, w, h, bw, 0, function () { return blurred0(ph, w, h, bw); }); }
  // soft blur that works everywhere (canvas filters don't in Safari): shrink, then scale back up twice
  var CAN_FILTER = (function () { try { var c = document.createElement('canvas').getContext('2d'); if (!('filter' in c)) return false; c.filter = 'blur(2px)'; return c.filter === 'blur(2px)'; } catch (e) { return false; } })();
  function blurred0(ph, w, h, bw) {
    if (CAN_FILTER) {   // a true gaussian blur at a quarter size, scaled up smoothly: no blocks, even when a video pushes in on it
      var q = layer(Math.ceil(w / 4), Math.ceil(h / 4)), qx = q.getContext('2d'), pad = 40;
      qx.filter = 'blur(14px)'; cover(qx, ph.img, -pad, -pad, q.width + 2 * pad, q.height + 2 * pad, ph.fx, ph.fy, .45);
      var o2 = layer(w, h), ox = o2.getContext('2d'); ox.imageSmoothingQuality = 'high'; ox.drawImage(q, 0, 0, w, h);
      if (bw) mono(o2);
      return o2;
    }
    var a = layer(Math.ceil(w / 28), Math.ceil(h / 28)); cover(a.getContext('2d'), ph.img, 0, 0, a.width, a.height, ph.fx, ph.fy, .45);
    var b = layer(Math.ceil(w / 7), Math.ceil(h / 7)), bx = b.getContext('2d'); bx.imageSmoothingQuality = 'high'; bx.drawImage(a, 0, 0, b.width, b.height);
    var c = layer(w, h), cx = c.getContext('2d'); cx.imageSmoothingQuality = 'high'; cx.drawImage(b, 0, 0, w, h);
    if (bw) mono(c);
    return c;
  }
  var grainTile;
  function grain(ctx, w, h, alpha) {
    if (!grainTile) {
      grainTile = layer(240, 240);
      var g = grainTile.getContext('2d'), d = g.createImageData(240, 240);
      for (var i = 0; i < d.data.length; i += 4) { var v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
      g.putImageData(d, 0, 0);
    }
    ctx.save(); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'overlay';
    ctx.fillStyle = ctx._umsGrain || (ctx._umsGrain = ctx.createPattern(grainTile, 'repeat')); ctx.fillRect(0, 0, w, h); ctx.restore();
  }
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function vgrad(ctx, y0, y1, stops) {
    var g = ctx.createLinearGradient(0, y0, 0, y1);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  // the name in big wide caps: one line if it stays big, otherwise a word per line
  function nameLines(ctx, name, maxW, maxPx) {
    var up = name.toUpperCase(), words = up.split(/\s+/);
    setFont(ctx, 800, 100, true); track(ctx, -.01, 100);
    var one = Math.min(maxPx, 100 * maxW / ctx.measureText(up).width);
    if (one >= maxPx * .7 || words.length < 2) return { lines: [up], px: Math.floor(one) };
    var lines = words.length > 3 ? [words.slice(0, words.length - 2).join(' ')].concat(words.slice(-2)) : words;
    var px = maxPx;
    lines.forEach(function (l) { px = Math.min(px, 100 * maxW / ctx.measureText(l).width); });
    return { lines: lines, px: Math.floor(px) };
  }
  function drawName(ctx, n, x, yBottom, align, start, color, lhk) {
    setFont(ctx, 800, n.px, true); track(ctx, -.01, n.px);
    ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color || WHITE;
    var lh = n.px * (lhk || .9);
    n.lines.forEach(function (l, i) { lineIn(ctx, l, x, yBottom - (n.lines.length - 1 - i) * lh, n.px, start == null ? null : start + i * .11); });
    return yBottom - (n.lines.length - 1) * lh - n.px * .74;   // top of the caps
  }
  // one line of big type; in motion it slides up into place from behind its own baseline
  function lineIn(ctx, s, x, y, px, start) {
    if (T == null || start == null) return ctx.fillText(s, x, y);
    var p = at(start, .9); if (p <= 0) return;
    ctx.save(); ctx.beginPath(); ctx.rect(-10, y - px * 1.02, 1e5, px * 1.3); ctx.clip();
    ctx.globalAlpha *= Math.min(1, p * 1.6); ctx.fillText(s, x, y + (1 - p) * px * 1.05); ctx.restore();
  }
  // one line of text; with maxW it shrinks until it fits
  function text(ctx, s, x, y, weight, px, color, align, wide, em, maxW) {
    setFont(ctx, weight, px, wide); track(ctx, em || 0, px);
    while (maxW && px > 12 && ctx.measureText(s).width > maxW) { px -= 1; setFont(ctx, weight, px, wide); track(ctx, em || 0, px); }
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color; ctx.fillText(s, x, y);
    return ctx.measureText(s).width;
  }
  // the link at the foot of every card: "Know more:" a step quieter, then the address
  function linkLine(ctx, s, x, y, px, color, maxW) {
    var pre = 'Know more: ';
    setFont(ctx, 500, px); track(ctx, 0, px);
    while (maxW && px > 12 && ctx.measureText(pre + s).width > maxW) { px -= 1; setFont(ctx, 500, px); track(ctx, 0, px); }
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
    ctx.save(); ctx.globalAlpha *= .72; ctx.fillText(pre, x, y); ctx.restore();
    var pw = ctx.measureText(pre).width; ctx.fillText(s, x + pw, y);
    return pw + ctx.measureText(s).width;
  }
  function pill(ctx, s, cx, y, px, bg, fg, align, maxW) {
    setFont(ctx, 700, px, true); track(ctx, .04, px);
    var p0 = px; while (maxW && px > 12 && ctx.measureText(s).width + px * 1.5 > maxW) { px -= 1; setFont(ctx, 700, px, true); track(ctx, .04, px); }
    y += (p0 - px);   // stays centred where the full-size pill would sit
    var w = ctx.measureText(s).width + px * 1.5, h = px * 2, x = align === 'center' ? cx - w / 2 : align === 'right' ? cx - w : cx;
    if (bg === 'outline') { rrect(ctx, x, y, w, h, h / 2); ctx.strokeStyle = 'rgba(251,250,248,.7)'; ctx.lineWidth = 2; ctx.stroke(); }
    else { rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = bg; ctx.fill(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg; ctx.fillText(s, x + w / 2, y + h / 2 + px * .05);
    ctx.textBaseline = 'alphabetic';
    return w;
  }

  /* ---------- the two looks ---------- */
  function poster(ctx, W, H, o, ph, logo, bw) {
    var story = H > W, m = story ? 80 : 64;
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    if (ph) photoZ(ctx, ph, 0, 0, W, H, story ? .3 : .34, bw, drift(1.12));
    ctx.fillStyle = vgrad(ctx, 0, H * .2, [[0, 'rgba(14,10,8,.55)'], [1, 'rgba(14,10,8,0)']]); ctx.fillRect(0, 0, W, H * .2);
    ctx.fillStyle = vgrad(ctx, H * (story ? .42 : .3), H, [[0, 'rgba(14,10,8,0)'], [.55, 'rgba(14,10,8,.78)'], [1, 'rgba(14,10,8,.96)']]);
    ctx.fillRect(0, H * .3, W, H * .7);
    grain(ctx, W, H, .07);
    var lw = story ? 250 : 190;
    inn(ctx, .1, .8, 0, function () {
      if (logo) ctx.drawImage(logo, m, m - 8, lw, lw * 229 / 645);
      if (o.tag) pill(ctx, o.tag.toUpperCase(), W - m, m + (lw * 229 / 645) / 2 - (story ? 26 : 22), story ? 26 : 22, 'outline', WHITE, 'right', W - 2 * m - lw - 30);
    });
    // bottom block, built upwards
    var y = H - m;
    var ah = story ? 46 : 38, fpx = story ? 28 : 24;
    inn(ctx, 2.0, .8, 14, function () {
      linkLine(ctx, o.short || o.host, m, y, fpx, 'rgba(251,250,248,.72)', W - 2 * m - artiumW(ah) - 40);
      artium(ctx, W - m, y, fpx, ah);
    });
    y -= story ? 58 : 48;
    ctx.fillStyle = 'rgba(251,250,248,.28)'; ctx.fillRect(m, y, (W - 2 * m) * at(1.55, 1.1), 2);
    y -= story ? 46 : 36;
    var subW = 0;
    if (o.sub) { var sy0 = y; subW = inn(ctx, 1.6, .8, 18, function () { return text(ctx, o.sub, W - m, sy0, 500, story ? 28 : 24, 'rgba(251,250,248,.72)', 'right'); }) || 0; }
    if (o.line) { var ly = y; inn(ctx, 1.35, .8, 18, function () { text(ctx, o.line, m, ly, 400, story ? 40 : 32, 'rgba(251,250,248,.9)', 'left', false, 0, W - 2 * m - subW - 30); }); }
    y -= story ? 64 : 50;
    var n = nameLines(ctx, o.name, W - 2 * m, story ? 200 : 150);
    var top = drawName(ctx, n, m - n.px * .03, y, 'left', .75);
    if (o.eyebrow) inn(ctx, .5, .8, 12, function () { text(ctx, o.eyebrow.toUpperCase(), m, top - (story ? 34 : 26), 700, story ? 26 : 21, YELLOW, 'left', true, .06); });
  }

  function card(ctx, W, H, o, ph, logo, bw) {
    var story = H > W;
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    if (ph) zoomed(ctx, blurred(ph, W, H, bw), W, H, drift(1.15));
    ctx.fillStyle = 'rgba(14,10,8,.42)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = vgrad(ctx, H * .55, H, [[0, 'rgba(14,10,8,0)'], [1, 'rgba(14,10,8,.55)']]); ctx.fillRect(0, H * .55, W, H * .45);
    grain(ctx, W, H, .09);
    function framed(x, y, w, h, r, ty) {
      inn(ctx, .15, 1.2, 70, function () {
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 90; ctx.shadowOffsetY = 36;
        rrect(ctx, x, y, w, h, r); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
        if (!ph) return;
        ctx.save(); rrect(ctx, x, y, w, h, r); ctx.clip(); photoZ(ctx, ph, x, y, w, h, ty, bw, drift(1.1)); ctx.restore();
      }, .94, x + w / 2, y + h / 2);
    }
    if (story) {
      var lw = 230; inn(ctx, 0, .8, 0, function () { if (logo) ctx.drawImage(logo, (W - lw) / 2, 118, lw, lw * 229 / 645); });
      var pw = 780, phh = 975, px = (W - pw) / 2, py = 262;
      framed(px, py, pw, phh, 34, .38);
      var n = nameLines(ctx, o.name, 900, 124);
      var nb = py + phh + 96 + (n.lines.length - 1) * n.px * .9 + n.px * .74;
      drawName(ctx, n, W / 2, nb, 'center', 1.0);
      var y = nb + 64;
      if (o.line) inn(ctx, 1.45, .8, 16, function () { text(ctx, o.line, W / 2, y, 400, 38, 'rgba(251,250,248,.9)', 'center'); });
      y += 44;
      inn(ctx, 1.7, .7, 0, function () { pill(ctx, [o.eyebrow, o.sub].filter(Boolean).join('  \u00b7  ').toUpperCase(), W / 2, y, 24, YELLOW, INK, 'center', 920); }, .86, W / 2, y + 24);
      if (o.tag) inn(ctx, 1.85, .7, 0, function () { pill(ctx, o.tag.toUpperCase(), W / 2, y + 66, 22, 'outline', WHITE, 'center', 920); }, .86, W / 2, y + 88);
      inn(ctx, 2.1, .8, 10, function () { linkLine(ctx, o.short || o.host, 80, H - 80, 26, 'rgba(251,250,248,.7)', 920 - artiumW(46) - 40); artium(ctx, W - 80, H - 80, 26, 46); });
    } else {
      var m = 60, pw2 = 470;
      framed(m, m, pw2, H - 2 * m, 26, .3);
      var cx = m + pw2 + 56, cw = W - cx - m;
      var lw2 = 190; inn(ctx, .3, .8, 0, function () {
        if (logo) ctx.drawImage(logo, cx - 4, m + 6, lw2, lw2 * 229 / 645);
        artium(ctx, W - m, m + 6 + lw2 * 229 / 645 / 2 + 22 * .36, 22, 40);
      });
      inn(ctx, 2.1, .8, 10, function () { linkLine(ctx, o.short || o.host, cx, H - m - 4, 22, 'rgba(251,250,248,.7)', cw); });
      var yb = H - m - 60;
      if (o.sub) { var sy = yb; inn(ctx, 1.85, .7, 12, function () { text(ctx, o.sub, cx, sy, 500, 24, 'rgba(251,250,248,.85)', 'left'); }); yb -= 40; }
      if (o.tag) { var ty2 = yb - 40; inn(ctx, 1.7, .7, 0, function () { pill(ctx, o.tag.toUpperCase(), cx, ty2, 20, YELLOW, INK, 'left', cw); }, .86, cx, ty2 + 20); yb -= 84; }
      if (o.line) { var ly2 = yb; inn(ctx, 1.45, .8, 14, function () { text(ctx, o.line, cx, ly2, 400, 28, 'rgba(251,250,248,.9)', 'left'); }); yb -= 50; }
      var n2 = nameLines(ctx, o.name, cw, 108);
      var top = drawName(ctx, n2, cx - n2.px * .03, yb, 'left', .95);
      if (o.eyebrow) inn(ctx, .75, .8, 10, function () { text(ctx, o.eyebrow.toUpperCase(), cx, top - 26, 700, 18, YELLOW, 'left', true, .06); });
    }
  }


  /* ---------- a song: the cover (or a still from the performance) framed on its own blurred colours ---------- */
  function pillW(ctx, s, px) { setFont(ctx, 700, px, true); track(ctx, .04, px); return ctx.measureText(s).width + px * 1.5; }
  function playMark(ctx, cx, cy, r) {
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fillStyle = 'rgba(14,10,8,.42)'; ctx.fill();
    ctx.lineWidth = Math.max(3, r * .05); ctx.strokeStyle = 'rgba(251,250,248,.85)'; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - r * .3, cy - r * .42); ctx.lineTo(cx + r * .46, cy); ctx.lineTo(cx - r * .3, cy + r * .42); ctx.closePath();
    ctx.fillStyle = WHITE; ctx.fill(); ctx.restore();
  }
  // a song title in big wide caps: one line if it stays big, otherwise the most even split into two (or three) lines
  function titleLines(ctx, t, maxW, maxPx) {
    var up = t.toUpperCase(), words = up.split(/\s+/);
    setFont(ctx, 800, 100, true); track(ctx, -.01, 100);
    var wd = function (l) { return ctx.measureText(l).width; };
    var one = Math.min(maxPx, 100 * maxW / wd(up));
    if (one >= maxPx * .72 || words.length < 2) return { lines: [up], px: Math.floor(one) };
    var best = null;
    for (var i = 1; i < words.length; i++) {
      var two = [words.slice(0, i).join(' '), words.slice(i).join(' ')], px = Math.min(maxPx, 100 * maxW / Math.max(wd(two[0]), wd(two[1])));
      if (!best || px > best.px) best = { lines: two, px: px };
    }
    if (best.px < maxPx * .6 && words.length > 2) {
      for (var a = 1; a < words.length - 1; a++) for (var b = a + 1; b < words.length; b++) {
        var three = [words.slice(0, a).join(' '), words.slice(a, b).join(' '), words.slice(b).join(' ')];
        var p3 = Math.min(maxPx * .9, 100 * maxW / Math.max(wd(three[0]), wd(three[1]), wd(three[2])));
        if (p3 > best.px * 1.15) best = { lines: three, px: p3 };
      }
    }
    best.px = Math.floor(best.px);
    return best;
  }
  function song(ctx, W, H, o, ph, logo, bw, ratio) {
    var story = H > W, m = story ? 80 : 56, k = story ? 1 : .72;
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    if (ph) zoomed(ctx, blurred(ph, W, H, bw), W, H, drift(1.15));
    ctx.fillStyle = 'rgba(14,10,8,.46)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = vgrad(ctx, H * .5, H, [[0, 'rgba(14,10,8,0)'], [1, 'rgba(14,10,8,.6)']]); ctx.fillRect(0, H * .5, W, H * .5);
    grain(ctx, W, H, .09);
    // logo, top centre
    var lh = story ? 92 : 62, lw = lh * ratio, top = story ? 104 : 50;
    inn(ctx, 0, .8, 0, function () { if (logo) ctx.drawImage(logo, (W - lw) / 2, top, lw, lh); });
    var bandTop = top + lh + (story ? 72 : 36);
    if (o.tag) {   // the edition, small, under the logo
      var tpx = Math.round(22 * k), tgy = top + lh + (story ? 30 : 18);
      inn(ctx, .3, .8, 0, function () { pill(ctx, o.tag.toUpperCase(), W / 2, tgy, tpx, 'outline', WHITE, 'center', W - 2 * m); });
      bandTop = tgy + tpx * 2 + (story ? 56 : 26);
    }
    // the words, built upwards from the link at the bottom
    var y = H - m + (story ? 0 : 8);
    var ah = story ? 46 : 36, fpx = Math.round(28 * k);
    inn(ctx, 2.2, .8, 10, function () { linkLine(ctx, o.short || o.host, m, y, fpx, 'rgba(251,250,248,.68)', W - 2 * m - artiumW(ah) - 40); artium(ctx, W - m, y, fpx, ah); });
    if (o.listen) {   // where to watch: a real button, with YouTube's mark
      var bpx = Math.round(30 * k), bh = bpx * 2.3; y -= (story ? 54 : 34) + bh; var yb = y;
      inn(ctx, 1.85, .7, 0, function () { watchButton(ctx, o.listen, W / 2, yb, bpx, 'center', W - 2 * m); }, .88, W / 2, yb + bh / 2);
      y -= story ? 22 : 14;
    }
    if (o.artist) { y -= story ? 40 : 30; var ya = y; inn(ctx, 1.4, .8, 14, function () { text(ctx, o.artist, W / 2, ya, 400, Math.round(42 * k), 'rgba(251,250,248,.92)', 'center', false, 0, W - 2 * m); }); }
    y -= story ? 70 : 50;
    var n = titleLines(ctx, o.title || o.name, W - 2 * m, story ? 132 : 92);
    var capTop = drawName(ctx, n, W / 2, y, 'center', 1.0);
    // "Live at unMute <city>": the kicker, set right above the title
    var kTop = capTop;
    if (o.eyebrow) {
      var kpx = Math.round(30 * k), ky = capTop - (story ? 40 : 26) - kpx * 2;
      inn(ctx, .8, .7, 0, function () { livePill(ctx, o.eyebrow, W / 2, ky, kpx, 'center', W - 2 * m); }, .88, W / 2, ky + kpx);
      kTop = ky;
    }
    // the picture: as big a square as fits between the logo and the kicker
    var bandBot = kTop - (story ? 56 : 28), size = Math.min(story ? 860 : 560, bandBot - bandTop, W - 2 * m);
    if (size > 120) {
      var px = (W - size) / 2, py = bandTop + (bandBot - bandTop - size) / 2, r = story ? 30 : 22;
      inn(ctx, .15, 1.2, 60, function () {
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = story ? 90 : 60; ctx.shadowOffsetY = story ? 36 : 24;
        rrect(ctx, px, py, size, size, r); ctx.fillStyle = INK; ctx.fill(); ctx.restore();
        if (CLIP && CLIP.readyState >= 2) {   // the performance itself, in the square
          ctx.save(); rrect(ctx, px, py, size, size, r); ctx.clip();
          if (bw && CAN_FILTER) ctx.filter = 'grayscale(1)';
          var vw = CLIP.videoWidth, vh = CLIP.videoHeight, vs = Math.min(vw, vh);
          ctx.drawImage(CLIP, (vw - vs) / 2, (vh - vs) / 2, vs, vs, px, py, size, size); ctx.restore();
        } else if (ph) { ctx.save(); rrect(ctx, px, py, size, size, r); ctx.clip(); photoZ(ctx, ph, px, py, size, size, .4, bw, drift(1.1)); ctx.restore(); }
      }, .94, px + size / 2, py + size / 2);
      if (o.play) {
        var pc = [px + size / 2, py + size / 2], pr = size * .11;
        if (T != null && T > 1.6) {   // a soft ring that keeps pulsing out of the play mark
          var q = ((T - 1.6) % 1.8) / 1.8;
          ctx.save(); ctx.beginPath(); ctx.arc(pc[0], pc[1], pr * (1 + q * .9), 0, Math.PI * 2);
          ctx.lineWidth = Math.max(3, pr * .05); ctx.strokeStyle = 'rgba(251,250,248,' + (.55 * (1 - q)).toFixed(3) + ')'; ctx.stroke(); ctx.restore();
        }
        inn(ctx, 1.1, .7, 0, function () { playMark(ctx, pc[0], pc[1], pr); }, .6, pc[0], pc[1]);
      }
    }
  }


  // "LIVE AT UNMUTE <CITY>": yellow, with a red dot that breathes in the motion version
  function livePill(ctx, s, cx, y, px, align, maxW) {
    s = s.toUpperCase();
    setFont(ctx, 800, px, true); track(ctx, .05, px);
    var dot = px * .56, inner = function () { return dot + px * .5 + ctx.measureText(s).width; };
    while (maxW && px > 12 && inner() + px * 1.6 > maxW) { px -= 1; dot = px * .56; setFont(ctx, 800, px, true); track(ctx, .05, px); }
    var w = inner() + px * 1.6, h = px * 2.1, x = align === 'center' ? cx - w / 2 : align === 'right' ? cx - w : cx;
    rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = YELLOW; ctx.fill();
    var a = T == null ? 1 : .45 + .55 * (.5 + .5 * Math.cos(T * Math.PI * 1.4));
    ctx.save(); ctx.globalAlpha *= a; ctx.beginPath(); ctx.arc(x + px * .8 + dot / 2, y + h / 2, dot / 2, 0, Math.PI * 2); ctx.fillStyle = '#E5242B'; ctx.fill(); ctx.restore();
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(s, x + px * .8 + dot + px * .5, y + h / 2 + px * .05); ctx.textBaseline = 'alphabetic';
    return w;
  }
  // "Watch the performance on YouTube" as a white button with YouTube's own mark
  function watchButton(ctx, label, cx, y, px, align, maxW) {
    var yt = /youtube/i.test(label), mw = function () { return yt ? px * 1.05 * 1.42 + px * .55 : 0; };
    setFont(ctx, 700, px, false); track(ctx, 0, px);
    while (maxW && px > 12 && px * 1.9 + mw() + ctx.measureText(label).width > maxW) { px -= 1; setFont(ctx, 700, px, false); track(ctx, 0, px); }
    var w = px * 1.9 + mw() + ctx.measureText(label).width, h = px * 2.3, x = align === 'center' ? cx - w / 2 : align === 'right' ? cx - w : cx;
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = px; ctx.shadowOffsetY = px * .3;
    rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = WHITE; ctx.fill(); ctx.restore();
    var tx = x + px * .95;
    if (yt) { mark(ctx, 'youtube', tx, y + (h - px * 1.05) / 2, px * 1.05); tx += mw(); }
    setFont(ctx, 700, px, false); track(ctx, 0, px);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = INK; ctx.fillText(label, tx, y + h / 2 + px * .04); ctx.textBaseline = 'alphabetic';
    return w;
  }
  // a video filling a w x h box (vertical performance clips; the subject is already centred across)
  // ft: where the face (about 30% down the clip) should land in the box; a square post keeps it high, clear of the words
  function videoFill(ctx, v, x, y, w, h, bw, ft) {
    var vw = v.videoWidth, vh = v.videoHeight, s = Math.max(w / vw, h / vh), sw = w / s, sh = h / s;
    var sx = (vw - sw) / 2, sy = Math.min(Math.max(vh * .3 - sh * (ft || .38), 0), vh - sh);
    ctx.save(); if (bw && CAN_FILTER) ctx.filter = 'grayscale(1)'; ctx.drawImage(v, sx, sy, sw, sh, x, y, w, h); ctx.restore();
  }
  // a square clip in a tall frame (a song with no vertical clip: a duet, or a performance only in 1080p on YouTube):
  // the clip shrunk to a few pixels and blown back up fills the frame (a blur every browser can draw, Safari too), darkened,
  // and the performance itself sits sharp across the full width, high in the frame, its edges fading into that blur
  var BL1 = null, BL2 = null, SQ = null;
  function blurFill(ctx, v, W, H, bw, top) {
    var vw = v.videoWidth, vh = v.videoHeight;
    if (!BL1) { BL1 = document.createElement('canvas'); BL1.width = 18; BL1.height = 32; BL2 = document.createElement('canvas'); BL2.width = 90; BL2.height = 160; }
    var b1 = BL1.getContext('2d'), b2 = BL2.getContext('2d'), cw = vh * 9 / 16;
    b1.drawImage(v, (vw - cw) / 2, 0, cw, vh, 0, 0, 18, 32);
    b2.imageSmoothingEnabled = true; b2.drawImage(BL1, 0, 0, 90, 160);
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (bw && CAN_FILTER) ctx.filter = 'grayscale(1)';
    ctx.drawImage(BL2, 0, 0, W, H); ctx.restore();
    ctx.fillStyle = 'rgba(14,10,8,.38)'; ctx.fillRect(0, 0, W, H);
    if (!SQ || SQ.width !== W) { SQ = document.createElement('canvas'); SQ.width = W; SQ.height = W; }
    var q = SQ.getContext('2d'), s = Math.min(vw, vh);
    q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, W, W);
    q.save(); if (bw && CAN_FILTER) q.filter = 'grayscale(1)'; q.drawImage(v, (vw - s) / 2, (vh - s) / 2, s, s, 0, 0, W, W); q.restore();
    q.globalCompositeOperation = 'destination-in';
    var g = q.createLinearGradient(0, 0, 0, W); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.1, '#000'); g.addColorStop(.74, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
    q.fillStyle = g; q.fillRect(0, 0, W, W); q.globalCompositeOperation = 'source-over';
    ctx.drawImage(SQ, 0, top);
  }
  // a song as a poster: the performance full-bleed (the vertical clip in the motion version), the cover's words over it
  function songPoster(ctx, W, H, o, ph, logo, bw) {
    var story = H > W, m = story ? 80 : 60;
    ctx.fillStyle = INK; ctx.fillRect(0, 0, W, H);
    var sqClip = CLIP && CLIP.readyState >= 2 && CLIP.videoWidth && Math.abs(CLIP.videoWidth / CLIP.videoHeight - 1) < .05;
    if (sqClip && H > W * 1.15) blurFill(ctx, CLIP, W, H, bw, H * .06);
    else if (CLIP && CLIP.readyState >= 2) videoFill(ctx, CLIP, 0, 0, W, H, bw, story ? .38 : .16);
    else if (ph) photoZ(ctx, ph, 0, 0, W, H, story ? .3 : .2, bw, drift(1.12));
    ctx.fillStyle = vgrad(ctx, 0, H * .2, [[0, 'rgba(14,10,8,.55)'], [1, 'rgba(14,10,8,0)']]); ctx.fillRect(0, 0, W, H * .2);
    ctx.fillStyle = vgrad(ctx, H * (story ? .4 : .22), H, [[0, 'rgba(14,10,8,0)'], [.5, 'rgba(14,10,8,.8)'], [1, 'rgba(14,10,8,.96)']]);
    ctx.fillRect(0, H * .22, W, H * .78);
    grain(ctx, W, H, .07);
    var lw = story ? 250 : 190;
    inn(ctx, .1, .8, 0, function () {
      if (logo) ctx.drawImage(logo, m, m - 8, lw, lw * 229 / 645);
      if (o.tag) pill(ctx, o.tag.toUpperCase(), W - m, m + (lw * 229 / 645) / 2 - (story ? 26 : 22), story ? 26 : 22, 'outline', WHITE, 'right', W - 2 * m - lw - 30);
    });
    // bottom block, built upwards: link and date, the YouTube button, the artist, the title, the live kicker
    var y = H - m, ah = story ? 46 : 36, fpx = story ? 26 : 21;
    inn(ctx, 2.2, .8, 10, function () {
      var lw0 = linkLine(ctx, o.short || o.host, m, y, fpx, 'rgba(251,250,248,.72)', W - 2 * m - artiumW(ah) - 40);
      if (o.sub) { var r = W - m - artiumW(ah) - 36; if (m + lw0 + 40 < r - 160) text(ctx, o.sub, r, y, 500, fpx, 'rgba(251,250,248,.55)', 'right', false, 0, r - m - lw0 - 40); }
      artium(ctx, W - m, y, fpx, ah);
    });
    y -= story ? 54 : 44;
    ctx.fillStyle = 'rgba(251,250,248,.28)'; ctx.fillRect(m, y, (W - 2 * m) * at(1.6, 1.1), 2);
    if (o.listen) {
      var bpx = story ? 30 : 23, bh = bpx * 2.3; y -= (story ? 40 : 28) + bh; var yb = y;
      inn(ctx, 1.85, .7, 0, function () { watchButton(ctx, o.listen, m, yb, bpx, 'left', W - 2 * m); }, .9, m + 200, yb + bh / 2);
    }
    y -= story ? 50 : 38;
    if (o.artist) { var ya = y; inn(ctx, 1.4, .8, 16, function () { text(ctx, o.artist, m, ya, 400, story ? 42 : 30, 'rgba(251,250,248,.92)', 'left', false, 0, W - 2 * m); }); y -= story ? 66 : 48; }
    var n = titleLines(ctx, o.title || o.name, W - 2 * m, story ? 150 : 96);
    var top = drawName(ctx, n, m - n.px * .03, y, 'left', .95);
    if (o.eyebrow) { var kpx = story ? 28 : 22, ky = top - (story ? 34 : 24) - kpx * 2.1; inn(ctx, .7, .7, 0, function () { livePill(ctx, o.eyebrow, m, ky, kpx, 'left', W - 2 * m); }, .88, m + 150, ky + kpx); }
  }

  /* ---------- an Artium Originals release: a label look. Velvet, fine diagonal lines, a brand-gradient band behind the cover ---------- */
  var VELVET = '#0E080C', IVORY = '#F4ECDF', O_BLUE = '#4C6FFF', O_WAVE = '#E040B5';
  // the platforms' own marks, drawn small beside their names
  function mark(ctx, kind, x, y, s) {
    ctx.save();
    if (kind === 'spotify') {
      ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2); ctx.fillStyle = '#1ED760'; ctx.fill();
      ctx.strokeStyle = '#000'; ctx.lineCap = 'round';
      [[.30, .34, .105], [.25, .52, .088], [.2, .68, .072]].forEach(function (a) {
        var hw = s * a[0], yy = y + s * a[1]; ctx.lineWidth = s * a[2];
        ctx.beginPath(); ctx.moveTo(x + s / 2 - hw, yy); ctx.quadraticCurveTo(x + s / 2, yy - s * .1, x + s / 2 + hw * 1.02, yy + s * .05); ctx.stroke();
      });
    } else if (kind === 'youtube') {
      var w = s * 1.42, h = s; rrect(ctx, x, y, w, h, s * .24); ctx.fillStyle = '#FF0033'; ctx.fill();
      ctx.beginPath(); ctx.moveTo(x + w * .4, y + h * .29); ctx.lineTo(x + w * .66, y + h * .5); ctx.lineTo(x + w * .4, y + h * .71); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill();
    } else if (kind === 'apple') {
      rrect(ctx, x, y, s, s, s * .23); var g = ctx.createLinearGradient(0, y, 0, y + s); g.addColorStop(0, '#FA586A'); g.addColorStop(1, '#FB233B'); ctx.fillStyle = g; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.strokeStyle = '#fff'; ctx.lineWidth = s * .075;
      var h1 = [x + s * .36, y + s * .7], h2 = [x + s * .66, y + s * .63];
      [h1, h2].forEach(function (p) { ctx.beginPath(); ctx.ellipse(p[0], p[1], s * .1, s * .08, -.35, 0, Math.PI * 2); ctx.fill(); });
      ctx.beginPath(); ctx.moveTo(h1[0] + s * .085, h1[1]); ctx.lineTo(h1[0] + s * .085, y + s * .3); ctx.moveTo(h2[0] + s * .085, h2[1]); ctx.lineTo(h2[0] + s * .085, y + s * .23); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(h1[0] + s * .05, y + s * .27); ctx.lineTo(h2[0] + s * .12, y + s * .19); ctx.lineTo(h2[0] + s * .12, y + s * .3); ctx.lineTo(h1[0] + s * .05, y + s * .38); ctx.closePath(); ctx.fill();
    } else if (kind === 'jiosaavn') {
      ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s / 2, 0, Math.PI * 2); ctx.fillStyle = '#2BC5B4'; ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; setFont(ctx, 800, s * .62, false); track(ctx, 0, s); ctx.fillText('\u266b', x + s / 2, y + s * .54);
    }
    ctx.restore();
    return kind === 'youtube' ? s * 1.42 : s;
  }
  var PLAT = { spotify: 'Spotify', apple: 'Apple Music', youtube: 'YouTube', jiosaavn: 'JioSaavn' };
  function badgeW(ctx, p, px) { setFont(ctx, 600, px, false); track(ctx, 0, px); return px * .9 + (p === 'youtube' ? px * 1.42 * 1.05 : px * 1.05) + px * .5 + ctx.measureText(PLAT[p]).width + px * .9; }
  function badge(ctx, p, x, y, px) {
    var w = badgeW(ctx, p, px), h = px * 2.1;
    rrect(ctx, x, y, w, h, h / 2); ctx.fillStyle = 'rgba(244,236,223,.07)'; ctx.fill(); ctx.strokeStyle = 'rgba(244,236,223,.32)'; ctx.lineWidth = 2; ctx.stroke();
    var iw = mark(ctx, p, x + px * .9, y + (h - px * 1.05) / 2, px * 1.05);
    setFont(ctx, 600, px, false); track(ctx, 0, px); ctx.fillStyle = IVORY; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(PLAT[p], x + px * .9 + iw + px * .5, y + h / 2 + px * .04); ctx.textBaseline = 'alphabetic';
    return w;
  }
  // rows of badges, left-aligned from x, wrapping at maxW; returns the height used
  function badges(ctx, list, x, y, px, maxW, gap) {
    var cx = x, cy = y, h = px * 2.1;
    list.forEach(function (p) { var w = badgeW(ctx, p, px); if (cx > x && cx + w > x + maxW) { cx = x; cy += h + gap; } badge(ctx, p, cx, cy, px); cx += w + gap; });
    return cy + h - y;
  }
  function diagonals(ctx, W, H, step, alpha) {
    ctx.save(); ctx.strokeStyle = 'rgba(244,236,223,' + alpha + ')'; ctx.lineWidth = 1.5;
    var shift = T == null ? 0 : (T * 16) % step;   // in motion the lines drift slowly sideways
    for (var d = -H - step + shift; d < W + H; d += step) { ctx.beginPath(); ctx.moveTo(d, H); ctx.lineTo(d + H * .62, 0); ctx.stroke(); }
    ctx.restore();
  }
  function band(ctx, W, H, cx, cy, width, alpha) {   // a wide stripe through (cx, cy), at the same angle as the lines
    var ang = Math.atan2(-1, .62), L = Math.hypot(W, H) * 1.2;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang);
    var g = ctx.createLinearGradient(-L / 2, 0, L / 2, 0); g.addColorStop(0, O_BLUE); g.addColorStop(.55, O_WAVE); g.addColorStop(1, '#FF7A59');
    // in motion the band sweeps in along its length, the echo line follows, then a soft light keeps running down it
    var p = at(.05, 1.3), pe = at(.45, 1.3), x0 = -L / 2 + (1 - p) * L;
    ctx.globalAlpha = alpha; ctx.fillStyle = g; ctx.fillRect(x0, -width / 2, L * p, width);
    ctx.globalAlpha = alpha * .9; ctx.fillRect(L / 2 - L * pe, width / 2 + width * .18, L * pe, width * .12);   // a thin echo line
    if (T != null && T > 1.4) {
      var q = ((T - 1.4) % 3.2) / 3.2, sx = -L / 2 + q * L * 1.2 - L * .1, sw = L * .16;
      var s = ctx.createLinearGradient(sx - sw / 2, 0, sx + sw / 2, 0);
      s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, 'rgba(255,255,255,.26)'); s.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = 1; ctx.fillStyle = s; ctx.fillRect(sx - sw / 2, -width / 2, sw, width);
    }
    ctx.restore();
  }
  function label(ctx, W, H, o, ph, logo, bw, ratio) {
    var story = H > W, m = story ? 80 : 60;
    ctx.fillStyle = VELVET; ctx.fillRect(0, 0, W, H);
    if (ph) { ctx.globalAlpha = .5; zoomed(ctx, blurred(ph, W, H, false), W, H, drift(1.15)); ctx.globalAlpha = 1; }
    ctx.fillStyle = 'rgba(14,8,12,.55)'; ctx.fillRect(0, 0, W, H);
    diagonals(ctx, W, H, story ? 30 : 26, .07);
    var size = story ? 800 : 540, cx0 = story ? (W - size) / 2 : W - m - size, cy0 = story ? 330 : 150;
    band(ctx, W, H, cx0 + size / 2, cy0 + size / 2, story ? 300 : 210, .92);
    ctx.fillStyle = vgrad(ctx, H * .55, H, [[0, 'rgba(14,8,12,0)'], [1, 'rgba(14,8,12,.85)']]); ctx.fillRect(0, H * .55, W, H * .45);
    grain(ctx, W, H, .08);
    // logo top left, "Out now" top right
    var lh = story ? 84 : 58, lw = lh * ratio;
    inn(ctx, 0, .8, 0, function () { if (logo) ctx.drawImage(logo, m - 6, story ? 92 : 56, lw, lh); });
    inn(ctx, .35, .8, 0, function () { text(ctx, (o.kicker || 'Out now').toUpperCase(), W - m, (story ? 92 : 56) + lh * .62, 700, story ? 24 : 18, 'rgba(244,236,223,.8)', 'right', true, .14); });
    // the cover: square and sharp, an ivory frame line set off it (in motion the line draws itself around)
    var off = story ? 22 : 16, fp = at(.9, 1.3);
    if (fp > 0) {
      ctx.save(); ctx.strokeStyle = 'rgba(244,236,223,.85)'; ctx.lineWidth = 2;
      if (fp < 1) { ctx.setLineDash([size * 4 * fp, size * 4]); }
      ctx.strokeRect(cx0 - off, cy0 - off, size, size); ctx.restore();
    }
    inn(ctx, .3, 1.2, 60, function () {
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = story ? 70 : 50; ctx.shadowOffsetY = story ? 30 : 20;
      ctx.fillStyle = VELVET; ctx.fillRect(cx0, cy0, size, size); ctx.restore();
      if (ph) photoZ(ctx, ph, cx0, cy0, size, size, .5, false, drift(1.06));
      if (T != null && T > 1.5 && T < 2.7) {   // one sheen across the cover as it settles
        var q = ease((T - 1.5) / 1.2), sx = cx0 - size * .6 + q * size * 2.2;
        ctx.save(); ctx.beginPath(); ctx.rect(cx0, cy0, size, size); ctx.clip();
        var s = ctx.createLinearGradient(sx - size * .3, cy0 + size, sx + size * .3, cy0);
        s.addColorStop(0, 'rgba(255,255,255,0)'); s.addColorStop(.5, 'rgba(255,255,255,.18)'); s.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = s; ctx.fillRect(cx0, cy0, size, size); ctx.restore();
      }
    }, .94, cx0 + size / 2, cy0 + size / 2);
    // the words, from the bottom up
    var y = H - m + (story ? 0 : 6);
    var ah = story ? 44 : 34, fpx = story ? 26 : 19;
    inn(ctx, 2.3, .8, 10, function () { linkLine(ctx, o.short || o.host, m, y, fpx, 'rgba(244,236,223,.62)', W - 2 * m - artiumW(ah) - 40); artium(ctx, W - m, y, fpx, ah); });
    y -= story ? 14 : 10;
    var plats = o.platforms || [], bpx = story ? 28 : 20, gap = story ? 14 : 10;
    if (plats.length) {
      // measure the rows first, then draw them above the link
      var rows = 1, cx = 0; plats.forEach(function (p) { var w = badgeW(ctx, p, bpx); if (cx > 0 && cx + w > W - 2 * m) { rows++; cx = 0; } cx += w + gap; });
      var bh = rows * bpx * 2.1 + (rows - 1) * gap;
      y -= (story ? 54 : 38) + bh;
      badgesIn(ctx, plats, m, y, bpx, W - 2 * m, gap, 1.95);
      y -= story ? 30 : 20;
      var yk = y; inn(ctx, 1.8, .7, 8, function () { text(ctx, 'LISTEN ON', m, yk, 700, story ? 20 : 15, 'rgba(244,236,223,.6)', 'left', true, .16); });
    }
    if (story) {
      if (o.artist) { y -= 70; var ya = y; inn(ctx, 1.55, .8, 14, function () { text(ctx, o.artist, m, ya, 400, 42, 'rgba(244,236,223,.92)', 'left', false, 0, W - 2 * m); }); }
      y -= 66;
      var n = titleLines(ctx, o.title, W - 2 * m, 124);
      setFont(ctx, 800, n.px, true); track(ctx, -.01, n.px); ctx.fillStyle = IVORY; ctx.textAlign = 'left';
      n.lines.forEach(function (l, i) { lineIn(ctx, l, m - n.px * .03, y - (n.lines.length - 1 - i) * n.px * .92, n.px, 1.1 + i * .11); });
      return;
    }
    // the post: title and artist stacked in the column beside the cover, bottom-aligned with it
    var colW = cx0 - off - m - 30, bottom = cy0 + size - 6;
    inn(ctx, 1.55, .8, 12, function () { text(ctx, o.artist || '', m, bottom, 400, 26, 'rgba(244,236,223,.92)', 'left', false, 0, colW); });
    var t = wrapFit(ctx, o.title.toUpperCase(), colW, bottom - 52 - (cy0 + 10), 78);
    setFont(ctx, 800, t.px, true); track(ctx, -.01, t.px); ctx.fillStyle = IVORY; ctx.textAlign = 'left';
    var base = bottom - 52;
    t.lines.forEach(function (l, i) { lineIn(ctx, l, m - t.px * .03, base - (t.lines.length - 1 - i) * t.px * .94, t.px, 1.1 + i * .11); });
  }
  // the badges, popping in one after another
  function badgesIn(ctx, list, x, y, px, maxW, gap, start) {
    if (T == null) return badges(ctx, list, x, y, px, maxW, gap);
    var cx = x, cy = y, h = px * 2.1;
    list.forEach(function (p, i) {
      var w = badgeW(ctx, p, px); if (cx > x && cx + w > x + maxW) { cx = x; cy += h + gap; }
      var bx = cx, by = cy; inn(ctx, start + i * .09, .6, 0, function () { badge(ctx, p, bx, by, px); }, .82, bx + w / 2, by + h / 2);
      cx += w + gap;
    });
  }
  // word-wrap into a narrow column: the biggest size where every line fits the width and the block fits the height
  function wrapFit(ctx, str, maxW, maxH, maxPx) {
    var words = str.split(/\s+/), px, lines;
    for (px = maxPx; px >= 26; px -= 2) {
      setFont(ctx, 800, px, true); track(ctx, -.01, px);
      lines = []; var cur = '', ok = true;
      words.forEach(function (w) {
        if (ctx.measureText(w).width > maxW) ok = false;
        var t = cur ? cur + ' ' + w : w;
        if (cur && ctx.measureText(t).width > maxW) { lines.push(cur); cur = w; } else cur = t;
      });
      lines.push(cur);
      if (ok && lines.length * px * .94 <= maxH) break;
    }
    return { lines: lines, px: px };
  }

  /* ---------- the sheet ---------- */
  var CSS =
    '.ums{position:fixed;inset:0;z-index:2147483647;background:rgba(14,10,8,.78);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px;font-family:' + FAM + ';color:' + INK + ';animation:umsIn .35s cubic-bezier(.2,.75,.15,1)}' +
    '@keyframes umsIn{from{opacity:0}}' +
    '.ums[hidden]{display:none}' +
    '.ums-p{position:relative;background:#F2F0EB;border-radius:18px;display:grid;grid-template-columns:auto 320px;gap:32px;padding:28px;max-height:calc(100svh - 40px);max-width:calc(100vw - 40px);box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}' +
    '.ums-v{display:grid;place-items:center;min-width:0}' +
    '.ums-v canvas{display:block;height:min(74svh,720px);width:auto;max-width:100%;border-radius:12px;box-shadow:0 24px 48px -24px rgba(22,18,15,.55);background:' + INK + ';transition:opacity .2s}' +
    '.ums-v canvas.post{height:auto;width:min(74svh,600px)}' +
    '.ums-v canvas.busy{opacity:.55}' +
    '.ums-cw{position:relative;display:block;max-width:100%;line-height:0}' +
    '.ums-cw img{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;opacity:0;-webkit-touch-callout:default;user-select:auto}' +
    '.ums-cw img.on{opacity:1}' +
    '.ums-c{display:flex;flex-direction:column;gap:20px;min-width:0;overflow:auto}' +
    '.ums-c h2{font-weight:800;font-stretch:125%;text-transform:uppercase;font-size:26px;line-height:.95;margin:0;padding-right:36px}' +
    '.ums-c .k{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:rgba(22,18,15,.62);margin:0 0 8px}' +
    '.ums-seg{display:flex;background:#E7E4DD;border-radius:10px;padding:4px;gap:4px}' +
    '.ums-seg button{flex:1;border:0;background:none;font:inherit;font-size:15px;font-weight:600;padding:9px 8px;border-radius:7px;cursor:pointer;color:inherit}' +
    '.ums-seg button small{display:block;font-size:11px;font-weight:500;opacity:.6}' +
    '.ums-seg button[aria-pressed=true]{background:' + INK + ';color:' + WHITE + '}' +
    '.ums-ph{display:flex;gap:8px;flex-wrap:wrap}' +
    '.ums-ph button{width:52px;height:65px;padding:0;border:0;border-radius:7px;overflow:hidden;cursor:pointer;outline:2px solid transparent;outline-offset:2px;background:#E7E4DD}' +
    '.ums-ph button[aria-pressed=true]{outline-color:' + INK + '}' +
    '.ums-ph img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.ums-a{display:grid;gap:10px;margin-top:auto}' +
    '.ums-a button{font:inherit;font-weight:700;font-size:16px;border-radius:999px;padding:14px 18px;cursor:pointer;border:1.5px solid ' + INK + ';background:none;color:' + INK + ';display:flex;align-items:center;justify-content:center;gap:10px}' +
    '.ums-a button.go{background:' + INK + ';color:' + WHITE + '}' +
    '.ums-a button.go:hover{background:#E00073;border-color:#E00073}' +
    '.ums-a button svg{width:18px;height:18px}' +
    '.ums-x{position:absolute;top:18px;right:18px;width:38px;height:38px;border-radius:50%;border:0;background:#E7E4DD;font-size:22px;line-height:1;cursor:pointer;color:inherit}' +
    '.ums-hint{font-size:13px;color:rgba(22,18,15,.62);margin:0}' +
    '@media (max-width:760px){.ums{padding:0;place-items:stretch;grid-template-columns:minmax(0,1fr)}' +
    '.ums-p{width:100%;min-width:0;box-sizing:border-box;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;border-radius:0;max-height:none;max-width:none;height:100svh;padding:14px 14px 18px;gap:12px}' +
    '.ums-v{min-height:0;min-width:0;overflow:hidden}' +
    '.ums-v canvas,.ums-v canvas.post{width:auto;height:auto;max-width:100%;max-height:calc(100svh - 360px);border-radius:10px}' +
    '.ums-c{display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow:visible}.ums-c>*{grid-column:1/-1}.ums-c>.ums-g.half{grid-column:auto}' +
    '.ums-c h2,.ums-c .k,.ums-hint{display:none}.ums-seg button{padding:8px 6px;font-size:14px}.ums-seg button small{display:none}' +
    '.ums-ph{flex-wrap:nowrap;overflow-x:auto;padding:3px}.ums-ph button{flex:none;width:44px;height:55px}' +
    '.ums-x{top:10px;right:10px;z-index:2;background:rgba(242,240,235,.92)}' +
    '.ums-a{grid-template-columns:1fr 1fr;gap:8px}.ums-a button{padding:12px 14px;font-size:15px}.ums-a button.go{grid-column:1/-1}}';

  var ICON_SHARE = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 13V2.5M6 6l4-4 4 4M4 10v6.5h12V10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var fontsReady = null;
  function fonts() {
    if (fontsReady) return fontsReady;
    var want = ['800 expanded 100px Archivo', '700 expanded 30px Archivo', '400 40px Archivo', '500 26px Archivo'];
    fontsReady = document.fonts && document.fonts.load ? Promise.all(want.map(function (f) { return document.fonts.load(f).catch(function () {}); })) : Promise.resolve();
    return fontsReady;
  }

  function log(endpoint, data) {
    if (!endpoint) return;
    data.kind = 'share'; data.page = location.href; data.ref = document.referrer; data.device = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'phone' : 'computer';
    try { var body = JSON.stringify(data); if (navigator.sendBeacon) navigator.sendBeacon(endpoint, body); else fetch(endpoint, { method: 'POST', mode: 'no-cors', body: body, keepalive: true }); } catch (err) {}
  }

  /* ---------- the motion version as an MP4: every frame drawn at full size and encoded in the browser (H.264), no screen capture ---------- */
  var CAN_MOTION = !!(window.VideoEncoder && window.VideoFrame && window.Promise);
  function loadMuxer() {
    if (window.Mp4Muxer) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = BASE + 'vendor/mp4-muxer.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function encodeVideo(paint, W, H, onProg, cancelled, before, fps) {
    var F = fps || FPS;
    // the phone's or computer's hardware encoder first (same bitrate, so the same quality, several times faster), then whatever the browser has.
    // Bitrate: the performance clips are 0.7 to 1.6 Mbps and Instagram re-encodes stories to about 3.5 Mbps, so 6 Mbps (story) and 5 (post)
    // lose nothing anyone can see, and keep a 30 s video near 20 MB. At 12 Mbps a story was about 45 MB, and phones' share sheets
    // quietly refused it: the Share button did nothing.
    var codecs = [], cfg = null;
    ['avc1.640028', 'avc1.4d0028', 'avc1.42e028'].forEach(function (k) { codecs.push([k, 'prefer-hardware']); codecs.push([k, 'no-preference']); });
    function pick(i) {
      if (i >= codecs.length) return Promise.reject(new Error('This browser cannot make H.264 video'));
      var c = { codec: codecs[i][0], hardwareAcceleration: codecs[i][1], width: W, height: H, bitrate: W * H > 1.5e6 ? 6e6 : 5e6, framerate: F, latencyMode: 'quality', avc: { format: 'avc' } };
      return VideoEncoder.isConfigSupported(c).then(function (r) { if (r.supported) return c; return pick(i + 1); }, function () { return pick(i + 1); });
    }
    return loadMuxer().then(function () { return pick(0); }).then(function (c) {
      cfg = c;
      var muxer = new Mp4Muxer.Muxer({ target: new Mp4Muxer.ArrayBufferTarget(), video: { codec: 'avc', width: W, height: H, frameRate: F }, fastStart: 'in-memory', firstTimestampBehavior: 'offset' });
      var err = null, enc = new VideoEncoder({ output: function (chunk, meta) { muxer.addVideoChunk(chunk, meta); }, error: function (e) { err = e; } });
      enc.configure(cfg);
      var cnv = layer(W, H), x = cnv.getContext('2d'), N = Math.round(DUR * F), i = 0;
      function step() {
        if (cancelled()) { try { enc.close(); } catch (e) {} return null; }
        if (err) throw err;
        if (i >= N) return enc.flush().then(function () { enc.close(); if (err) throw err; muxer.finalize(); return new Blob([muxer.target.buffer], { type: 'video/mp4' }); });
        // the clip is seeked to the middle of its frame, never to an edge where rounding can show the one before
        return Promise.resolve(before ? before((i + .5) / F, i) : null).then(function () {
          if (cancelled()) return null;
          // the last frame lands exactly on the still
          var keep = T; T = i === N - 1 ? null : i / F; paint(x, W, H); T = keep;
          var f = new VideoFrame(cnv, { timestamp: Math.round(i * 1e6 / F), duration: Math.round(1e6 / F) });
          enc.encode(f, { keyFrame: i % (F * 2) === 0 }); f.close();
          i++;
          var go = function () { return enc.encodeQueueSize > 6 ? wait(4).then(go) : null; };
          return Promise.resolve(go()).then(function () { if (i % 6 === 0) { onProg(i / N); return wait(0).then(step); } return step(); });
        });
      }
      return step();
    });
  }

  /* ---------- the clip for the MP4, decoded once from start to end (WebCodecs) ----------
     Seeking a <video> for every frame waited for each one to be shown, up to 150 ms a frame: a 30 s video took minutes.
     Decoding the file in order gives exactly the same frames, many times faster. Where VideoDecoder or the demuxer
     (vendor/mp4box.all.min.js) is missing, makeVideo falls back to seeking. */
  function loadMP4Box() {
    if (window.MP4Box) return Promise.resolve();
    return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = BASE + 'vendor/mp4box.all.min.js'; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  }
  function demux(ab) {
    return new Promise(function (res, rej) {
      var f = MP4Box.createFile(), samples = [], track = null;
      f.onError = rej;
      f.onReady = function (info) {
        track = info.videoTracks[0]; if (!track) return;
        f.setExtractionOptions(track.id, null, { nbSamples: Infinity }); f.start();
      };
      f.onSamples = function (id, u, s) { samples.push.apply(samples, s); };
      ab.fileStart = 0; f.appendBuffer(ab); f.flush();
      if (!track || !samples.length) return rej(new Error('no video in the clip'));
      var e = f.getTrackById(track.id).mdia.minf.stbl.stsd.entries[0], box = e.avcC;
      if (!box) return rej(new Error('not H.264'));
      var DS = MP4Box.DataStream || window.DataStream, ds = new DS(undefined, 0, DS.BIG_ENDIAN); box.write(ds);   // the browser build puts DataStream on window
      res({ config: { codec: track.codec, codedWidth: track.video.width, codedHeight: track.video.height, description: new Uint8Array(ds.buffer, 8) },
            samples: samples, scale: 1e6 / track.timescale });
    });
  }
  var DECODE_OK = true;   // set false if decoding ever fails in this browser: then every video uses the seeking path
  function clipReader(url) {
    if (!window.VideoDecoder || !window.EncodedVideoChunk) return Promise.reject(new Error('no VideoDecoder'));
    return Promise.all([loadMP4Box(), fetch(url).then(function (r) { if (!r.ok) throw new Error('no clip'); return r.arrayBuffer(); })])
      .then(function (r) { return demux(r[1]); })
      .then(function (d) { return VideoDecoder.isConfigSupported(d.config).then(function (q) { if (!q.supported) throw new Error('cannot decode the clip'); return d; }); })
      .then(function (d) {
        var us = function (t) { return Math.round(t * d.scale); };
        var times = d.samples.map(function (x) { return us(x.cts); }).sort(function (a, b) { return a - b; });   // presentation order
        var ready = [], next = 0, done = false, err = null, waiters = [];
        function wake() { var w = waiters; waiters = []; w.forEach(function (fn) { fn(); }); }
        var dec = new VideoDecoder({
          output: function (fr) { ready.push(fr); ready.sort(function (a, b) { return a.timestamp - b.timestamp; }); wake(); },
          error: function (e) { err = e; wake(); }
        });
        dec.configure(d.config);
        function feed() {
          while (next < d.samples.length && ready.length + dec.decodeQueueSize < 12) {
            var x = d.samples[next++];
            dec.decode(new EncodedVideoChunk({ type: x.is_sync ? 'key' : 'delta', timestamp: us(x.cts), duration: us(x.duration), data: x.data }));
          }
          if (next >= d.samples.length && !done && !feed.flushing) { feed.flushing = true; dec.flush().then(function () { done = true; wake(); }, function (e) { err = e; wake(); }); }
        }
        // a canvas that stands in for the <video>: the looks read readyState, videoWidth and videoHeight and draw it
        var cv = document.createElement('canvas'), cx = cv.getContext('2d');
        cv.readyState = 0; cv.videoWidth = d.config.codedWidth; cv.videoHeight = d.config.codedHeight;
        function show(fr) {
          var w = fr.displayWidth, h = fr.displayHeight;
          if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.videoWidth = w; cv.videoHeight = h; }
          cx.drawImage(fr, 0, 0, w, h); cv.readyState = 4;
        }
        return {
          canvas: cv,
          // the clip's frame number i, drawn into the canvas (after the last frame the canvas keeps it)
          frame: function (i) {
            var want = times[Math.min(i, times.length - 1)];
            return new Promise(function (res, rej) {
              (function look() {
                if (err) return rej(err);
                while (ready.length && ready[0].timestamp < want) ready.shift().close();   // frames already used
                var fr = ready[0];
                // the exact frame (the usual case); a later one only if the decoder has finished or its buffer is full
                if (fr && (fr.timestamp === want || done || ready.length >= 12)) { show(fr); return res(); }
                if (done) return res();   // past the last frame: the canvas keeps it
                feed(); waiters.push(look);
              })();
            });
          },
          close: function () { ready.forEach(function (fr) { fr.close(); }); ready = []; try { dec.close(); } catch (e) {} }
        };
      });
  }

  function clipEl(src) {
    var v = document.createElement('video'); v.muted = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.preload = 'auto'; v.crossOrigin = 'anonymous';
    v.src = src; return v;
  }
  function loaded(v) {
    return new Promise(function (res, rej) {
      if (v.readyState >= 2) return res(v);
      if (v.error) return rej(new Error('no clip'));
      v.addEventListener('loadeddata', function () { res(v); }, { once: true });
      v.addEventListener('error', function () { rej(new Error('no clip')); }, { once: true });
    });
  }
  function seekTo(v, t) {
    return new Promise(function (res) {
      if (Math.abs(v.currentTime - t) < .001 && v.readyState >= 2) return res();
      var fin = false, done = function () { if (fin) return; fin = true; v.removeEventListener('seeked', shown); clearTimeout(k); res(); }, k = setTimeout(done, 2000);
      var shown = function () { if (!v.requestVideoFrameCallback) return done(); v.requestVideoFrameCallback(done); setTimeout(done, 150); };
      v.addEventListener('seeked', shown); v.currentTime = Math.min(t, (v.duration || 99) - .05);
    });
  }

  function open(o) {
    if (!document.getElementById('ums-css')) { var st = document.createElement('style'); st.id = 'ums-css'; st.textContent = CSS; document.head.appendChild(st); }
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var isSong = o.kind === 'song', looks = o.looks || (isSong ? ['cover'] : ['poster', 'card']);
    var LOOK = { poster: 'Poster', card: 'Card', cover: 'Cover', label: 'Label' };
    var state = { fmt: touch ? 'story' : 'post', look: looks[0], bw: false, ph: 0, type: 'still' };
    var who = isSong ? o.title : o.name;
    var canShareFiles = !!(navigator.canShare && window.File);
    var inApp = /Instagram|FBAN|FBAV|FB_IAB|LinkedInApp|Snapchat|Barcelona/.test(navigator.userAgent);   // in-app browsers can't download
    function ev(name) { log(o.endpoint, { event: name, artist: o.file, name: isSong ? 'Song: ' + o.title + (o.artist ? ', ' + o.artist : '') : o.name, size: state.fmt, look: state.look + (state.type === 'motion' ? ' (motion video)' : ''), colour: state.bw ? 'black and white' : 'colour' }); }
    var el = document.createElement('div'); el.className = 'ums'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Share ' + who);
    el.innerHTML =
      '<div class="ums-p"><button type="button" class="ums-x" aria-label="Close">&times;</button>' +
        '<div class="ums-v"><div class="ums-cw"><canvas></canvas><img alt="' + esc(who) + ', share image"></div></div>' +
        '<div class="ums-c"><h2>Share ' + (isSong ? 'this song' : esc(o.name.split(' ')[0])) + '</h2>' +
          (CAN_MOTION ? '<div class="ums-g"><p class="k">Type</p><div class="ums-seg" data-k="type"><button type="button" data-v="still">Still image</button><button type="button" data-v="motion">Motion video<small>' + DUR + ' seconds</small></button></div></div>' : '') +
          '<div class="ums-g half"><p class="k">Size</p><div class="ums-seg" data-k="fmt"><button type="button" data-v="story">Story<small>9:16</small></button><button type="button" data-v="post">Post<small>1:1</small></button></div></div>' +
          (looks.length > 1 ? '<div class="ums-g half"><p class="k">Look</p><div class="ums-seg" data-k="look">' + looks.map(function (l) { return '<button type="button" data-v="' + l + '">' + LOOK[l] + '</button>'; }).join('') + '</div></div>' : '') +
          (o.colour === false ? '' : '<div class="ums-g' + (looks.length > 1 ? '' : ' half') + '"><p class="k">Colour</p><div class="ums-seg" data-k="bw"><button type="button" data-v="0">Colour</button><button type="button" data-v="1">Black &amp; white</button></div></div>') +
          (o.photos.length > 1 ? '<div class="ums-g"><p class="k">Photo</p><div class="ums-ph">' + o.photos.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-label="Photo ' + (i + 1) + '"><img src="' + esc(p.src) + '" alt="" style="object-position:' + Math.round(p.fx * 100) + '% ' + Math.round(p.fy * 100) + '%"></button>'; }).join('') + '</div></div>' : '') +
          '<div class="ums-a">' +
            (canShareFiles ? '<button type="button" class="go" data-a="share">' + ICON_SHARE + '<span>Share</span></button>' : '') +
            '<button type="button"' + (canShareFiles ? '' : ' class="go"') + ' data-a="save"><span>' + (touch ? 'Save image' : 'Download') + '</span></button>' +
            '<button type="button" data-a="link">Copy link</button>' +
          '</div>' +
          '<p class="ums-hint">' + (inApp ? 'Press and hold the image to save it, then post it with the link. ' : '') +
            (canShareFiles ? 'Share opens Instagram, WhatsApp and the rest. On a story, add the link as a sticker so people can tap through.' : touch ? 'Save the image, or press and hold it, then post it with the link.' : 'Download the image, then post it with the link.') + '</p>' +
        '</div></div>';
    // on <html>, not <body>: the page transitions can put a transform on body, which would trap a fixed overlay inside it
    document.documentElement.appendChild(el);
    var prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), file = null, logoImg = null, imgs = [], logoRatio = 645 / 229;
    var pv = el.querySelector('.ums-cw img'), pvURL = '';
    function cw() { pv.parentNode.style.borderRadius = getComputedStyle(cv).borderRadius; }

    function sync() {
      el.querySelectorAll('.ums-seg').forEach(function (g) {
        var k = g.getAttribute('data-k'), v = k === 'bw' ? (state.bw ? '1' : '0') : state[k];
        g.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === v ? 'true' : 'false'); });
      });
      el.querySelectorAll('.ums-ph button').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === state.ph ? 'true' : 'false'); });
    }
    /* A motion video with no footage (an artist's card, an Originals cover, a performance with no clip) would hold one picture for 30 s.
       With more than one photo it runs through them instead: the chosen photo first, up to four others, the chosen photo again as the last
       frame, each fading into the next. One photo just gets the slow push. */
    var XF = null;
    function slides() {
      var ok = []; imgs.forEach(function (m, i) { if (m) ok.push(i); });
      if (ok.length < 2) return null;
      var base = imgs[state.ph] ? state.ph : ok[0], others = ok.filter(function (i) { return i !== base; }).slice(0, 4);
      return [base].concat(others, [base]);
    }
    function paint(c, W, H) {
      var seq = T != null && !CLIP ? slides() : null;
      if (!seq) return frame(c, W, H, imgs[state.ph] || imgs.filter(Boolean)[0] || null);
      var L = DUR / seq.length, i = Math.min(seq.length - 1, Math.floor(T / L)), into = T - i * L, FADE = .9;
      frame(c, W, H, imgs[seq[i]]);
      if (i < seq.length - 1 && into > L - FADE) {
        var k = (into - (L - FADE)) / FADE; k = k * k * (3 - 2 * k);
        if (!XF || XF.width !== W || XF.height !== H) XF = layer(W, H);
        var xc = XF.getContext('2d'); xc.clearRect(0, 0, W, H);
        frame(xc, W, H, imgs[seq[i + 1]]);
        c.save(); c.globalAlpha = k; c.drawImage(XF, 0, 0); c.restore();
      }
    }
    function frame(c, W, H, ph) {
      c.save();
      if (state.look === 'label') label(c, W, H, o, ph, logoImg, state.bw, logoRatio);
      else if (state.look === 'cover') song(c, W, H, o, ph, logoImg, state.bw, logoRatio);
      else if (isSong) songPoster(c, W, H, o, ph, logoImg, state.bw);
      else (state.look === 'card' ? card : poster)(c, W, H, o, ph, logoImg, state.bw);
      c.restore();
    }
    // motion: the canvas loops the animation as a preview while the MP4 is made in the background
    var raf = 0, job = 0, acts = el.querySelectorAll('.ums-a button[data-a="share"], .ums-a button[data-a="save"]');
    function labels(busy) {
      var mv = state.type === 'motion';
      acts.forEach(function (b) {
        var a = b.getAttribute('data-a'), sp = b.querySelector('span');
        b.disabled = !!busy; b.style.opacity = busy ? .55 : '';
        if (busy && b.classList.contains('go')) { sp.textContent = busy; return; }
        sp.textContent = a === 'share' ? (mv ? 'Share video' : 'Share') : touch ? (mv ? 'Save video' : 'Save image') : (mv ? 'Download video' : 'Download');
      });
    }
    // the performance clip (unMute song cards): one element plays in the preview, another is stepped frame by frame for the MP4
    var SRC = { cover: o.clip, poster: o.vclip || o.clip }, bad = {}, pvC = {}, encC = {};
    function useClip() { var s = SRC[state.look]; return CAN_MOTION && s && !bad[state.look] ? s : null; }
    // not every song has a vertical clip (duets, and performances only in 1080p, are skipped by tools/clips.py): the Poster then plays the square one
    function fallBack(k) {
      if (k === 'poster' && o.clip && SRC.poster !== o.clip) { SRC.poster = o.clip; if (pvC[k]) pvC[k].pause(); delete pvC[k]; delete encC[k]; return true; }
      bad[k] = true; return false;
    }
    function pvClipFor() {
      var k = state.look; if (!useClip()) return null;
      if (!pvC[k]) {
        var v = pvC[k] = clipEl(SRC[k]); v.loop = true;
        v.addEventListener('error', function () { if (pvC[k] !== v) return; if (fallBack(k) && state.look === k && raf) { stopPreview(); startPreview(); } });
      }
      return pvC[k];
    }
    function stopPreview() { if (raf) cancelAnimationFrame(raf); raf = 0; for (var k in pvC) pvC[k].pause(); }
    function startPreview() {
      var t0 = performance.now(), last = 0, s = SIZE[state.fmt], cl = pvClipFor();
      if (cl) { try { cl.currentTime = 0; } catch (e) {} var pp = cl.play(); if (pp && pp.catch) pp.catch(function () {}); }
      (function tick(now) {
        if (!el.isConnected) return;
        if (now - last > 30) {
          last = now; var keep = T, tt = ((now - t0) / 1000) % (DUR + 1.2);
          if (cl && tt < .05 && cl.currentTime > 1) cl.currentTime = 0;
          T = Math.min(DUR, tt); CLIP = cl; paint(ctx, s[0], s[1]); CLIP = null; T = keep;
        }
        raf = requestAnimationFrame(tick);
      })(t0);
    }
    /* The video is made in the background as soon as the sheet opens, for the settings on screen, while the artist is still
       looking at the image: by the time they tap Motion video it is often ready. Any change of look, size, colour or photo
       starts it again for the new settings (paint reads the live settings, so a half-made video for the old ones is dropped).
       Finished videos are kept for the last few settings, so going back to one is instant. */
    var vjob = 0, vmaking = null, vprog = 0, vdone = {}, vorder = [], vfail = {}, bgT = 0;
    function vkey() { return [state.fmt, state.look, state.bw ? 1 : 0, state.ph].join('|'); }
    function busy(p) { if (state.type === 'motion') labels(p == null ? 'Making the video\u2026' : 'Making the video ' + Math.round(p * 100) + '%'); }
    function makeVideo() {
      var my = ++vjob, s = SIZE[state.fmt], k = vkey();
      vmaking = k; vprog = 0; busy();
      var withClip = useClip(), lk = state.look, encClip = null, rd = null;
      function seekPath() {   // the old way, for browsers without VideoDecoder: a <video> seeked to every frame
        encClip = encC[lk] || (encC[lk] = clipEl(withClip));
        return loaded(encClip).then(function () { return true; }, function () { return fallBack(lk) ? 'retry' : false; });
      }
      (withClip ? (DECODE_OK ? clipReader(withClip).then(function (r) { rd = r; return true; }, seekPath) : seekPath()) : Promise.resolve(false))
        .then(function (on) {
          if (my !== vjob) { if (rd) rd.close(); return null; }
          if (on === 'retry') { makeVideo(); return null; }
          return encodeVideo(function (c, W, H) { CLIP = !on ? null : rd ? rd.canvas : encClip; paint(c, W, H); CLIP = null; }, s[0], s[1],
            function (p) { if (my === vjob) { vprog = p; busy(p); } }, function () { return my !== vjob || !el.isConnected; },
            !on ? null : rd ? function (t, i) { return rd.frame(i); } : function (t) { return seekTo(encClip, t); }, on ? CLIP_FPS : FPS)
            .then(function (b) { if (rd) rd.close(); return b; }, function (e) { if (rd) rd.close(); throw e; });
        })
        .then(function (blob) {
          if (!blob || my !== vjob) return;
          vmaking = null;
          var f = new File([blob], (o.file || 'unmute') + '-' + k.split('|')[0] + '.mp4', { type: 'video/mp4' });
          vdone[k] = f; vorder.push(k);
          while (vorder.length > 3) delete vdone[vorder.shift()];   // each is tens of MB: keep the last three
          if (state.type === 'motion' && vkey() === k) { file = f; labels(); }
        }, function (err) {
          if (my !== vjob) return;
          vmaking = null;
          if (rd && DECODE_OK) { DECODE_OK = false; makeVideo(); return; }   // the decoder failed part way: make it again the old way
          if (state.type !== 'motion') { vfail[k] = true; return; }   // made in the background: say nothing until they ask for the video
          labels(); state.type = 'still'; sync(); draw();
          var h = el.querySelector('.ums-hint'); if (h) h.textContent = 'This browser could not make the video, so here is the image. Chrome or Safari can make the video.';
        });
    }
    function draw() {
      var s = SIZE[state.fmt]; cv.width = s[0]; cv.height = s[1]; cv.className = state.fmt;
      stopPreview(); job++; file = null; pv.classList.remove('on'); cw();
      var k = vkey();
      if (vmaking && vmaking !== k) { vjob++; vmaking = null; }   // the settings changed: that video was for the old ones
      clearTimeout(bgT);
      if (state.type === 'motion') {
        startPreview();
        if (vdone[k]) { file = vdone[k]; labels(); }            // made already, in the background
        else if (vmaking === k) busy(vprog);                    // still being made: show how far it has got
        else makeVideo();
        return;
      }
      labels();
      // and start the video for these settings, once they have stopped changing for a moment
      if (CAN_MOTION && !vdone[k] && vmaking !== k && !vfail[k]) bgT = setTimeout(function () { if (el.isConnected && state.type === 'still' && vkey() === k && !vmaking) makeVideo(); }, 700);
      paint(ctx, s[0], s[1]);
      // made ahead of the tap, so Share runs straight from the click (Safari needs that)
      try {
        cv.toBlob(function (b) {
          if (!b) return;
          file = new File([b], (o.file || 'unmute') + '-' + state.fmt + '.jpg', { type: 'image/jpeg' });
          if (pvURL) URL.revokeObjectURL(pvURL);
          pvURL = URL.createObjectURL(b); pv.src = pvURL; pv.classList.add('on');   // a real image over the canvas: press and hold saves it
        }, 'image/jpeg', .92);
      } catch (err) { file = null; }
    }
    function set(k, v) { state[k] = v; sync(); draw(); }

    el.addEventListener('click', function (e) {
      var t = e.target;
      if (t === el || t.closest('.ums-x')) return close();
      var seg = t.closest('.ums-seg button');
      if (seg) { var k = seg.parentNode.getAttribute('data-k'), v = seg.getAttribute('data-v'); return set(k, k === 'bw' ? v === '1' : v); }
      var pb = t.closest('.ums-ph button'); if (pb) return set('ph', +pb.getAttribute('data-i'));
      var act = t.closest('.ums-a button'); if (!act) return;
      var a = act.getAttribute('data-a');
      if (a !== 'link' && state.type === 'motion' && !file) return;   // the video is still being made
      if (a === 'link') {
        ev('copy link');
        var done = function () { act.textContent = 'Link copied'; setTimeout(function () { act.textContent = 'Copy link'; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(o.url).then(done, function () { prompt('Copy this link', o.url); });
        else prompt('Copy this link', o.url);
      } else if (sharing) {
        return;   // a second share while the first is open makes the browser refuse both
      } else if (a === 'share' && file && navigator.canShare({ files: [file] })) {
        ev('share tapped');
        var d = { files: [file] };
        // some phones refuse a video with text alongside it: after one refusal, the file goes alone
        if (!fileOnly) { d.title = who; d.text = (isSong ? o.title + (o.artist ? ' by ' + o.artist : '') : o.name + ' at unMute') + ': ' + o.url; }
        sharing = true;
        navigator.share(d).then(function () { sharing = false; ev('shared'); }, function (e) { sharing = false; refused(e, file); });
      } else if (a === 'save' && touch && file && canShareFiles && navigator.canShare({ files: [file] })) {
        // on a phone, the share sheet's "Save Image" puts it in Photos; a download would land in Files
        ev('save tapped');
        sharing = true;
        navigator.share({ files: [file] }).then(function () { sharing = false; ev('downloaded'); }, function (e) { sharing = false; refused(e, file); });
      } else if (file || a === 'save' || a === 'share') {
        ev('downloaded');
        if (file) go(file); else cv.toBlob(function (b) { go(new File([b], (o.file || 'unmute') + '-' + state.fmt + '.jpg', { type: 'image/jpeg' })); }, 'image/jpeg', .92);
      }
    });
    var sharing = false, fileOnly = false;
    function go(f) { var u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); }
    // the share sheet was refused (not closed by the person, which is AbortError): never leave the tap doing nothing, hand over the file instead
    function refused(e, f) {
      var n = e && e.name || 'Error';
      if (n === 'AbortError') return;
      ev('share failed: ' + n + ' (' + Math.round(f.size / 1e6) + ' MB ' + (f.type === 'video/mp4' ? 'video' : 'image') + ')');
      fileOnly = true;
      go(f);
    }
    function key(ev) { if (ev.key === 'Escape') close(); }
    function close() { stopPreview(); job++; vjob++; clearTimeout(bgT); vdone = {}; CACHE.clear(); if (pvURL) URL.revokeObjectURL(pvURL); document.removeEventListener('keydown', key); document.documentElement.style.overflow = prevOverflow; el.remove(); if (o.returnFocus) o.returnFocus.focus(); }
    document.addEventListener('keydown', key);

    sync();
    ev('open');
    cv.classList.add('busy');
    var logoP = o.logoSrc ? load(o.logoSrc).then(function (i) { logoRatio = (i.naturalWidth || 645) / (i.naturalHeight || 229); return i; }, function () { return null; }) : o.logo ? load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(o.logo.replace(/currentColor/g, WHITE))).catch(function () { return null; }) : Promise.resolve(null);
    var photoP = Promise.all(o.photos.map(function (p) { return load(p.src).then(function (img) { return { img: img, fx: p.fx, fy: p.fy }; }, function () { return null; }); }));
    var artP = ARTIUM ? Promise.resolve(ARTIUM) : load(BASE + 'img/brand/artium-academy.svg').then(function (i) { ARTIUM = i; return i; }, function () { return null; });
    Promise.all([fonts(), logoP, photoP, artP]).then(function (r) {
      logoImg = r[1]; imgs = r[2];
      if (!imgs[state.ph]) state.ph = Math.max(0, imgs.findIndex(Boolean));
      // photos that could not be loaded drop out of the picker
      el.querySelectorAll('.ums-ph button').forEach(function (b) { if (!imgs[+b.getAttribute('data-i')]) b.remove(); });
      sync(); draw(); cv.classList.remove('busy');
    });
    el.tabIndex = -1; el.style.outline = 'none'; setTimeout(function () { el.focus(); }, 30);
    return el;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* an Artium Originals release (a song from talent-at-artium.vercel.app/originals/releases.js): its cover, title, artist and where to listen */
  var PORTAL = 'https://talent-at-artium.vercel.app/';
  function originals(s, extra) {
    var plats = ['spotify', 'apple', 'youtube', 'jiosaavn'].filter(function (k) { return s[k]; });
    var names = s.lead ? [s.lead] : (s.singers && s.singers.length ? s.singers : s.music || []);
    var by = s.many && !s.lead ? 'Many voices from Artium' : names.length < 3 ? names.join(' & ') : names.slice(0, -1).join(', ') + ' & ' + names[names.length - 1];
    var o = {
      kind: 'song', title: s.title, artist: by, file: s.id, platforms: plats, looks: ['label'], colour: false,
      photos: [{ src: PORTAL + s.art, fx: .5, fy: .5 }], logoSrc: PORTAL + 'img/brand/originals-logo-white.png',
      url: PORTAL + 'originals/s/' + s.id + '/', short: 'talent-at-artium.vercel.app/originals/s/' + s.id
    };
    for (var k in extra || {}) o[k] = extra[k];
    return open(o);
  }

  window.UMShare = { open: open, originals: originals, icon: ICON_SHARE, log: log };
})();
