/* Share card: a ready-to-post image of an artist, made in the browser.
   Story (1080x1920) or post (1080x1080); three looks (Poster: full-bleed photo washed in colour; Card: the photo floating on a
   colour gradient; Bold: solid colour with their name as outline type behind an arched photo); five colours (Auto picks one from
   the photo; Pink, Violet and Yellow are the brand colours; Mono is black and white). On a phone "Share" hands the image straight
   to Instagram, WhatsApp and the rest; on a computer it downloads. Every open, share, download and link copy is logged (endpoint).
   Self-contained, so the Originals site can use it too:

     UMShare.open({
       name: 'Ian Daniel', line: 'Vocalist & Artium Learner',
       eyebrow: 'Performed at unMute Mumbai', tag: 'Mumbai 2026 | S02', sub: '16 December 2026',
       url: 'https://artiumunmute.vercel.app/a/ian-daniel/', short: 'artiumunmute.vercel.app/a/ian-daniel',
       photos: [{ src: '../img/...jpg', fx: .5, fy: .3 }],   // fx, fy: where the face is (0 to 1)
       logo: '<svg ...>', file: 'ian-daniel', endpoint: 'https://script.google.com/.../exec'
     });
*/
(function () {
  var INK = [22, 18, 15], WHITE = [251, 250, 248], YELLOW = [235, 226, 63], PINK = [224, 0, 115];
  var FAM = "Archivo, system-ui, -apple-system, sans-serif";
  var SIZE = { story: [1080, 1920], post: [1080, 1080] };
  var BARS = ['#D379D4', '#C658BF', '#B43DB3', '#762ECE', '#4B28E3'];   // the mic bars of the unMute logo, top to bottom
  var THEMES = {
    pink:   { a: [224, 0, 115], b: [92, 14, 122], fg: WHITE, acc: YELLOW, accFg: INK },
    violet: { a: [75, 40, 227], b: [180, 61, 179], fg: WHITE, acc: YELLOW, accFg: INK },
    yellow: { a: [235, 226, 63], b: [242, 140, 40], fg: INK, acc: PINK, accFg: WHITE },
    mono:   { a: [46, 40, 36], b: [14, 10, 8], fg: WHITE, acc: YELLOW, accFg: INK, bw: true }
  };
  var SWATCH = { auto: 'conic-gradient(#E00073,#EBE23F,#2FD0A0,#4B28E3,#E00073)', pink: '#E00073', violet: '#4B28E3', yellow: '#EBE23F', mono: 'linear-gradient(135deg,#F2F0EB 50%,#16120F 50%)' };

  /* ---------- colour helpers ---------- */
  function css(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + (a == null ? 1 : a) + ')'; }
  function mix(c, d, t) { return [0, 1, 2].map(function (i) { return Math.round(c[i] + (d[i] - c[i]) * t); }); }
  function hsl(h, s, l) {
    h = ((h % 360) + 360) % 360 / 360;
    function f(n) { var k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l); return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }
    return [f(0), f(8), f(4)];
  }
  // the photo's own colour, the way music apps colour a share card from the artwork: skin tones count for little,
  // so the clothes and the room decide
  function hueOf(img) {
    var c = layer(48, 60), x = c.getContext('2d'); x.drawImage(img, 0, 0, 48, 60);
    var d = x.getImageData(0, 0, 48, 60).data, sx = 0, sy = 0, wt = 0;
    for (var i = 0; i < d.length; i += 4) {
      var r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, dl = mx - mn;
      if (dl < .08) continue;
      var s = dl / (1 - Math.abs(2 * l - 1)), h = mx === r ? ((g - b) / dl) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4;
      h = h * 60; if (h < 0) h += 360;
      var w = s * (1 - Math.abs(l - .5) * 1.6); if (h > 8 && h < 48) w *= .2;
      if (w <= 0) continue;
      sx += Math.cos(h * Math.PI / 180) * w; sy += Math.sin(h * Math.PI / 180) * w; wt += w;
    }
    return wt < 2 ? 280 : (Math.atan2(sy, sx) * 180 / Math.PI + 360) % 360;
  }
  function theme(name, ph) {
    if (name !== 'auto') return THEMES[name];
    var h = ph ? hueOf(ph.img) : 300, yellowish = h > 40 && h < 80;
    return { a: hsl(h, .74, yellowish ? .5 : .46), b: hsl(h - 34, .7, .2), fg: WHITE, acc: yellowish ? PINK : YELLOW, accFg: yellowish ? WHITE : INK };
  }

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
      l = 128 + (l - 128) * 1.08;
      p[i] = p[i + 1] = p[i + 2] = l < 0 ? 0 : l > 255 ? 255 : l;
    }
    x.putImageData(d, 0, 0);
  }
  function photoLayer(ph, w, h, ty, bw) {
    var c = layer(w, h); cover(c.getContext('2d'), ph.img, 0, 0, w, h, ph.fx, ph.fy, ty);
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
    ctx.fillStyle = ctx.createPattern(grainTile, 'repeat'); ctx.fillRect(0, 0, w, h); ctx.restore();
  }
  function rrect(ctx, x, y, w, h, r) {
    var tl = r.length ? r[0] : r, br = r.length ? r[1] : r;   // [top corners, bottom corners]
    ctx.beginPath(); ctx.moveTo(x + tl, y); ctx.arcTo(x + w, y, x + w, y + h, tl); ctx.arcTo(x + w, y + h, x, y + h, br);
    ctx.arcTo(x, y + h, x, y, br); ctx.arcTo(x, y, x + w, y, tl); ctx.closePath();
  }
  function lin(ctx, x0, y0, x1, y1, stops) {
    var g = ctx.createLinearGradient(x0, y0, x1, y1);
    stops.forEach(function (s) { g.addColorStop(s[0], s[1]); });
    return g;
  }
  function glow(ctx, x, y, r, c, a) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, css(c, a)); g.addColorStop(1, css(c, 0));
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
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
  function nameHeight(n) { return (n.lines.length - 1) * n.px * .9 + n.px * .74; }
  function drawName(ctx, n, x, yBottom, align, color) {
    setFont(ctx, 800, n.px, true); track(ctx, -.01, n.px);
    ctx.textAlign = align; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color;
    var lh = n.px * .9;
    n.lines.forEach(function (l, i) { ctx.fillText(l, x, yBottom - (n.lines.length - 1 - i) * lh); });
    return yBottom - nameHeight(n);   // top of the caps
  }
  // one line of text, shrunk until it fits maxW
  function text(ctx, s, x, y, weight, px, color, align, wide, em, maxW) {
    setFont(ctx, weight, px, wide); track(ctx, em || 0, px);
    if (maxW) while (px > 12 && ctx.measureText(s).width > maxW) { px -= 1; setFont(ctx, weight, px, wide); track(ctx, em || 0, px); }
    ctx.textAlign = align || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = color; ctx.fillText(s, x, y);
    return ctx.measureText(s).width;
  }
  // a pill label; shrinks to fit maxW. bg: a colour, or {outline: colour}
  function pill(ctx, s, x0, y, px, bg, fg, align, maxW) {
    setFont(ctx, 700, px, true); track(ctx, .05, px);
    while (maxW && px > 12 && ctx.measureText(s).width + px * 1.6 > maxW) { px -= 1; setFont(ctx, 700, px, true); track(ctx, .05, px); }
    var w = ctx.measureText(s).width + px * 1.6, h = px * 2.1, x = align === 'center' ? x0 - w / 2 : align === 'right' ? x0 - w : x0;
    rrect(ctx, x, y, w, h, h / 2);
    if (bg.outline) { ctx.strokeStyle = bg.outline; ctx.lineWidth = 2; ctx.stroke(); } else { ctx.fillStyle = bg; ctx.fill(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = fg; ctx.fillText(s, x + w / 2, y + h / 2 + px * .06);
    ctx.textBaseline = 'alphabetic';
    return { w: w, h: h };
  }
  // the logo's five mic bars, as a small mark
  function bars(ctx, x, y, s) {
    BARS.forEach(function (c, i) { rrect(ctx, x, y + i * 8 * s, 30 * s, 5 * s, 2.5 * s); ctx.fillStyle = c; ctx.fill(); });
    return 30 * s;
  }
  function eyebrow(ctx, s, x, y, px, color, align) {
    if (align === 'center') {
      setFont(ctx, 700, px, true); track(ctx, .07, px);
      var w = ctx.measureText(s).width + px * 1.9;
      bars(ctx, x - w / 2, y - px * 1.02, px / 24);
      text(ctx, s, x - w / 2 + px * 1.9, y, 700, px, color, 'left', true, .07);
    } else {
      bars(ctx, x, y - px * 1.02, px / 24);
      text(ctx, s, x + px * 1.9, y, 700, px, color, 'left', true, .07);
    }
  }
  function framed(ctx, ph, x, y, w, h, r, ty, bw) {
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.42)'; ctx.shadowBlur = 90; ctx.shadowOffsetY = 40;
    rrect(ctx, x, y, w, h, r); ctx.fillStyle = css(INK); ctx.fill(); ctx.restore();
    if (!ph) return;
    ctx.save(); rrect(ctx, x, y, w, h, r); ctx.clip(); ctx.drawImage(photoLayer(ph, w, h, ty, bw), x, y); ctx.restore();
  }
  function sticker(ctx, s, cx, cy, px, t, rot) {
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
    ctx.shadowColor = 'rgba(0,0,0,.25)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    pill(ctx, s, 0, -px, px, css(t.acc), css(t.accFg), 'center');
    ctx.restore();
  }

  /* ---------- the three looks ---------- */
  function poster(ctx, W, H, o, ph, L, t) {
    var story = H > W, m = story ? 80 : 64, fg = css(t.fg);
    ctx.fillStyle = css(t.b); ctx.fillRect(0, 0, W, H);
    if (ph) {
      ctx.drawImage(photoLayer(ph, W, H, story ? .3 : .34, t.bw), 0, 0);
      if (!t.bw) { ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.globalAlpha = .42; ctx.fillStyle = css(t.a); ctx.fillRect(0, 0, W, H); ctx.restore(); }
    }
    ctx.fillStyle = lin(ctx, 0, 0, 0, H * .22, [[0, 'rgba(14,10,8,.55)'], [1, 'rgba(14,10,8,0)']]); ctx.fillRect(0, 0, W, H * .22);
    var y0 = H * (story ? .4 : .26);
    ctx.fillStyle = lin(ctx, 0, y0, 0, H, [[0, css(t.b, 0)], [.42, css(t.b, .78)], [1, css(t.b, .98)]]); ctx.fillRect(0, y0, W, H - y0);
    glow(ctx, W * .85, H * .98, W * .7, t.a, .45);
    grain(ctx, W, H, .08);
    var lw = story ? 250 : 190, lh = lw * 229 / 645;
    if (L.w) ctx.drawImage(L.w, m, m - 8, lw, lh);
    if (o.tag) pill(ctx, o.tag.toUpperCase(), W - m, m - 8 + lh / 2 - (story ? 27 : 22), story ? 26 : 21, { outline: 'rgba(251,250,248,.75)' }, css(WHITE), 'right', W - 2 * m - lw - 30);
    var y = H - m;
    text(ctx, o.short, m, y, 500, story ? 27 : 23, css(t.fg, .78), 'left', false, 0, (W - 2 * m) * .64);
    if (o.sub) text(ctx, o.sub, W - m, y, 500, story ? 27 : 23, css(t.fg, .78), 'right', false, 0, (W - 2 * m) * .32);
    y -= story ? 50 : 42;
    ctx.fillStyle = css(t.fg, .3); ctx.fillRect(m, y, W - 2 * m, 2);
    y -= story ? 46 : 36;
    if (o.line) text(ctx, o.line, m, y, 400, story ? 40 : 32, css(t.fg, .92), 'left', false, 0, W - 2 * m);
    y -= story ? 64 : 50;
    var n = nameLines(ctx, o.name, W - 2 * m, story ? 200 : 150);
    var top = drawName(ctx, n, m - n.px * .03, y, 'left', fg);
    if (o.eyebrow) eyebrow(ctx, o.eyebrow.toUpperCase(), m, top - (story ? 36 : 28), story ? 26 : 21, css(t.fg === INK ? INK : t.acc), 'left');
  }

  function card(ctx, W, H, o, ph, L, t) {
    var story = H > W, fg = css(t.fg), logo = t.fg === INK ? L.k : L.w;
    ctx.fillStyle = lin(ctx, 0, 0, W * .4, H, [[0, css(t.a)], [1, css(t.b)]]); ctx.fillRect(0, 0, W, H);
    glow(ctx, W * .1, H * .08, W * .9, mix(t.a, WHITE, .35), .55);
    glow(ctx, W * .95, H * .9, W * .8, t.acc, .22);
    grain(ctx, W, H, .1);
    if (story) {
      var lw = 230; if (logo) ctx.drawImage(logo, (W - lw) / 2, 112, lw, lw * 229 / 645);
      var pw = 780, phh = 975, px = (W - pw) / 2, py = 258;
      framed(ctx, ph, px, py, pw, phh, 40, .38, t.bw);
      if (o.eyebrow) sticker(ctx, 'LIVE AT UNMUTE', px + 40, py + 70, 26, t, -.08);
      var n = nameLines(ctx, o.name, 900, 124), nb = py + phh + 92 + nameHeight(n);
      drawName(ctx, n, W / 2, nb, 'center', fg);
      var y = nb + 62;
      if (o.line) text(ctx, o.line, W / 2, y, 400, 37, css(t.fg, .92), 'center', false, 0, 900);
      if (o.tag) pill(ctx, o.tag.toUpperCase(), W / 2, y + 40, 24, { outline: css(t.fg, .7) }, fg, 'center', 900);
      text(ctx, o.short, W / 2, H - 78, 500, 26, css(t.fg, .75), 'center', false, 0, 900);
    } else {
      var m = 60, pw2 = 470;
      framed(ctx, ph, m, m, pw2, H - 2 * m, 30, .3, t.bw);
      if (o.eyebrow) sticker(ctx, 'LIVE AT UNMUTE', m + 150, m + 64, 19, t, -.08);
      var cx = m + pw2 + 56, cw = W - cx - m;
      if (logo) ctx.drawImage(logo, cx - 4, m + 6, 210, 210 * 229 / 645);
      text(ctx, o.short, cx, H - m - 4, 500, 20, css(t.fg, .75), 'left', false, 0, cw);
      var yb = H - m - 56;
      if (o.sub) { text(ctx, o.sub, cx, yb, 500, 24, css(t.fg, .88), 'left', false, 0, cw); yb -= 40; }
      if (o.tag) { pill(ctx, o.tag.toUpperCase(), cx, yb - 42, 18, css(t.acc), css(t.accFg), 'left', cw); yb -= 84; }
      if (o.line) { text(ctx, o.line, cx, yb, 400, 28, css(t.fg, .92), 'left', false, 0, cw); yb -= 50; }
      var n2 = nameLines(ctx, o.name, cw, 108);
      drawName(ctx, n2, cx - n2.px * .03, yb, 'left', fg);
    }
  }

  function bold(ctx, W, H, o, ph, L, t) {
    var story = H > W, fg = css(t.fg), logo = t.fg === INK ? L.k : L.w;
    ctx.fillStyle = css(t.a); ctx.fillRect(0, 0, W, H);
    glow(ctx, W * .2, H * .15, W, mix(t.a, WHITE, .3), .45);
    glow(ctx, W, H, W * .9, t.b, .65);
    // their first name, over and over in outline, like the names rolling across the home page
    var word = o.name.split(' ')[0].toUpperCase() + '  ', px = story ? 230 : 180;
    ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(-.12);
    setFont(ctx, 800, px, true); track(ctx, -.01, px);
    var rep = word; while (ctx.measureText(rep).width < W * 2.4) rep += word;
    ctx.strokeStyle = css(t.fg, .2); ctx.lineWidth = 3; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var rows = Math.ceil(H * 1.5 / (px * .92));
    for (var r = -rows / 2; r <= rows / 2; r++) ctx.strokeText(rep, (r % 2) * px * 1.3, r * px * .92);
    ctx.restore();
    grain(ctx, W, H, .09);
    if (story) {
      var lw = 230; if (logo) ctx.drawImage(logo, (W - lw) / 2, 110, lw, lw * 229 / 645);
      var pw = 760, phh = 940, px0 = (W - pw) / 2, py = 270;
      framed(ctx, ph, px0, py, pw, phh, [pw / 2, 36], .42, t.bw);   // arched top
      var n = nameLines(ctx, o.name, 920, 150), nb = py + phh + 100 + nameHeight(n);
      drawName(ctx, n, W / 2, nb, 'center', fg);
      var y = nb + 64;
      if (o.line) text(ctx, o.line, W / 2, y, 400, 37, css(t.fg, .92), 'center', false, 0, 920);
      if (o.tag) pill(ctx, o.tag.toUpperCase(), W / 2, y + 40, 24, css(t.acc), css(t.accFg), 'center', 920);
      text(ctx, o.short, W / 2, H - 78, 500, 26, css(t.fg, .8), 'center', false, 0, 920);
    } else {
      var m = 64, pw2 = 430, ph2 = 640, px2 = W - m - pw2, py2 = m + 20;
      framed(ctx, ph, px2, py2, pw2, ph2, [pw2 / 2, 30], .42, t.bw);
      if (logo) ctx.drawImage(logo, m, m, 210, 210 * 229 / 645);
      var cw = W - 2 * m;
      text(ctx, o.short, m, H - m, 500, 22, css(t.fg, .8), 'left', false, 0, cw * .62);
      if (o.sub) text(ctx, o.sub, W - m, H - m, 500, 22, css(t.fg, .8), 'right', false, 0, cw * .34);
      var yb = H - m - 54;
      if (o.line) { text(ctx, o.line, m, yb, 400, 30, css(t.fg, .92), 'left', false, 0, cw); yb -= 52; }
      // full width if the name clears the photo, otherwise it stays in the column left of it
      var n2 = nameLines(ctx, o.name, cw, 150);
      if (yb - nameHeight(n2) - 64 < py2 + ph2 + 24) n2 = nameLines(ctx, o.name, px2 - m - 36, 150);
      var top = drawName(ctx, n2, m - n2.px * .03, yb, 'left', fg);
      if (o.tag) pill(ctx, o.tag.toUpperCase(), m, top - 64, 20, css(t.acc), css(t.accFg), 'left', px2 - m - 20);
    }
  }
  var LOOKS = { poster: poster, card: card, bold: bold };

  /* ---------- the sheet ---------- */
  var GRAD = 'linear-gradient(100deg,#4B28E3,#B43DB3 50%,#E00073)';
  var CSS =
    '.ums{position:fixed;inset:0;z-index:2147483647;background:rgba(14,10,8,.78);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);display:grid;place-items:center;padding:20px;font-family:' + FAM + ';color:#16120F;animation:umsIn .35s cubic-bezier(.2,.75,.15,1)}' +
    '@keyframes umsIn{from{opacity:0}}' +
    '.ums-p{position:relative;background:#F2F0EB;border-radius:18px;display:grid;grid-template-columns:auto 330px;gap:32px;padding:28px;max-height:calc(100svh - 40px);max-width:calc(100vw - 40px);box-shadow:0 40px 80px -30px rgba(0,0,0,.6)}' +
    '.ums-v{display:grid;place-items:center;min-width:0}' +
    '.ums-v canvas{display:block;height:min(74svh,720px);width:auto;max-width:100%;border-radius:12px;box-shadow:0 24px 48px -24px rgba(22,18,15,.55);background:#16120F;transition:opacity .2s}' +
    '.ums-v canvas.post{height:auto;width:min(74svh,600px)}' +
    '.ums-v canvas.busy{opacity:.55}' +
    '.ums-c{display:flex;flex-direction:column;gap:18px;min-width:0;overflow:auto}' +
    '.ums-c h2{font-weight:800;font-stretch:125%;text-transform:uppercase;font-size:26px;line-height:.95;margin:0;padding-right:36px}' +
    '.ums-c .k{font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:rgba(22,18,15,.62);margin:0 0 8px}' +
    '.ums-seg{display:flex;background:#E7E4DD;border-radius:10px;padding:4px;gap:4px}' +
    '.ums-seg button{flex:1;border:0;background:none;font:inherit;font-size:15px;font-weight:600;padding:9px 6px;border-radius:7px;cursor:pointer;color:inherit}' +
    '.ums-seg button small{display:block;font-size:11px;font-weight:500;opacity:.6}' +
    '.ums-seg button[aria-pressed=true]{background:#16120F;color:#FBFAF8}' +
    '.ums-sw{display:flex;gap:12px;padding:3px}' +
    '.ums-sw button{width:36px;height:36px;border-radius:50%;border:2px solid rgba(22,18,15,.12);cursor:pointer;outline:2px solid transparent;outline-offset:3px;padding:0}' +
    '.ums-sw button[aria-pressed=true]{outline-color:#16120F}' +
    '.ums-ph{display:flex;gap:8px;flex-wrap:wrap}' +
    '.ums-ph button{width:52px;height:65px;padding:0;border:0;border-radius:7px;overflow:hidden;cursor:pointer;outline:2px solid transparent;outline-offset:2px;background:#E7E4DD}' +
    '.ums-ph button[aria-pressed=true]{outline-color:#16120F}' +
    '.ums-ph img{width:100%;height:100%;object-fit:cover;display:block}' +
    '.ums-a{display:grid;gap:10px;margin-top:auto}' +
    '.ums-a button{font:inherit;font-weight:700;font-size:16px;border-radius:999px;padding:14px 18px;cursor:pointer;border:1.5px solid #16120F;background:none;color:#16120F;display:flex;align-items:center;justify-content:center;gap:10px}' +
    '.ums-a button.go{background:' + GRAD + ';border:0;color:#fff;box-shadow:0 12px 26px -12px rgba(180,61,179,.8);background-size:160% 100%;transition:background-position .5s}' +
    '.ums-a button.go:hover{background-position:100% 0}' +
    '.ums-a button svg{width:18px;height:18px}' +
    '.ums-x{position:absolute;top:18px;right:18px;width:38px;height:38px;border-radius:50%;border:0;background:#E7E4DD;font-size:22px;line-height:1;cursor:pointer;color:inherit}' +
    '.ums-hint{font-size:13px;color:rgba(22,18,15,.62);margin:0}' +
    '@media (max-width:760px){.ums{padding:0;place-items:stretch;grid-template-columns:minmax(0,1fr)}' +
    '.ums-p{width:100%;min-width:0;box-sizing:border-box;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;border-radius:0;max-height:none;max-width:none;height:100svh;padding:14px 14px 18px;gap:12px}' +
    '.ums-v{min-height:0;min-width:0;overflow:hidden}' +
    '.ums-v canvas,.ums-v canvas.post{width:auto;height:auto;max-width:100%;max-height:calc(100svh - 370px);border-radius:10px}' +
    '.ums-c{display:grid;grid-template-columns:1fr 1fr;gap:10px;overflow:visible}.ums-c>*{grid-column:1/-1}.ums-c>.ums-g.half{grid-column:auto}' +
    '.ums-c h2,.ums-c .k,.ums-hint{display:none}.ums-seg button{padding:8px 4px;font-size:14px}.ums-seg button small{display:none}' +
    '.ums-sw{justify-content:space-between}.ums-sw button{width:32px;height:32px}' +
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
  function logoImg(svg, color) { return load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace(/currentColor/g, color))).catch(function () { return null; }); }

  // one row in the Shares sheet (tools/form-backend.gs); fire and forget
  function log(endpoint, data) {
    if (!endpoint) return;
    data.kind = 'share'; data.page = location.href; data.ref = document.referrer; data.device = /Mobi|Android|iPhone|iPad/.test(navigator.userAgent) ? 'phone' : 'computer';
    try {
      var body = JSON.stringify(data);
      if (navigator.sendBeacon) navigator.sendBeacon(endpoint, body);
      else fetch(endpoint, { method: 'POST', mode: 'no-cors', body: body, keepalive: true });
    } catch (err) {}
  }

  function open(o) {
    if (!document.getElementById('ums-css')) { var st = document.createElement('style'); st.id = 'ums-css'; st.textContent = CSS; document.head.appendChild(st); }
    var touch = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var state = { fmt: touch ? 'story' : 'post', look: 'card', color: 'auto', ph: 0 };
    var canShareFiles = !!(navigator.canShare && window.File);
    function ev(name, extra) { var d = { event: name, artist: o.file, name: o.name, size: state.fmt, look: state.look, colour: state.color }; for (var k in extra || {}) d[k] = extra[k]; log(o.endpoint, d); }
    var el = document.createElement('div'); el.className = 'ums'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Share ' + o.name);
    el.innerHTML =
      '<div class="ums-p"><button type="button" class="ums-x" aria-label="Close">&times;</button>' +
        '<div class="ums-v"><canvas></canvas></div>' +
        '<div class="ums-c"><h2>Share ' + esc(o.name.split(' ')[0]) + '</h2>' +
          '<div class="ums-g half"><p class="k">Size</p><div class="ums-seg" data-k="fmt"><button type="button" data-v="story">Story<small>9:16</small></button><button type="button" data-v="post">Post<small>1:1</small></button></div></div>' +
          '<div class="ums-g half"><p class="k">Look</p><div class="ums-seg" data-k="look"><button type="button" data-v="card">Card</button><button type="button" data-v="poster">Poster</button><button type="button" data-v="bold">Bold</button></div></div>' +
          '<div class="ums-g"><p class="k">Colour</p><div class="ums-sw">' + Object.keys(SWATCH).map(function (k) {
            return '<button type="button" data-c="' + k + '" aria-label="' + { auto: 'Colour from the photo', pink: 'Pink', violet: 'Violet', yellow: 'Yellow', mono: 'Black and white' }[k] + '" style="background:' + SWATCH[k] + '"></button>';
          }).join('') + '</div></div>' +
          (o.photos.length > 1 ? '<div class="ums-g"><p class="k">Photo</p><div class="ums-ph">' + o.photos.map(function (p, i) { return '<button type="button" data-i="' + i + '" aria-label="Photo ' + (i + 1) + '"><img src="' + esc(p.src) + '" alt="" style="object-position:' + Math.round(p.fx * 100) + '% ' + Math.round(p.fy * 100) + '%"></button>'; }).join('') + '</div></div>' : '') +
          '<div class="ums-a">' +
            (canShareFiles ? '<button type="button" class="go" data-a="share">' + ICON_SHARE + 'Share</button>' : '') +
            '<button type="button"' + (canShareFiles ? '' : ' class="go"') + ' data-a="save">Download</button>' +
            '<button type="button" data-a="link">Copy link</button>' +
          '</div>' +
          '<p class="ums-hint">' + (canShareFiles ? 'Share opens Instagram, WhatsApp and the rest. On a story, add the link as a sticker so people can tap through.' : 'Download the image and post it. Put the link in your story sticker or your bio.') + '</p>' +
        '</div></div>';
    // on <html>, not <body>: the page transitions can put a transform on body, which would trap a fixed overlay inside it
    document.documentElement.appendChild(el);
    var prevOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    var cv = el.querySelector('canvas'), ctx = cv.getContext('2d'), file = null, logos = {}, imgs = [];
    ev('open');

    function sync() {
      el.querySelectorAll('.ums-seg').forEach(function (g) {
        var k = g.getAttribute('data-k');
        g.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === state[k] ? 'true' : 'false'); });
      });
      el.querySelectorAll('.ums-sw button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === state.color ? 'true' : 'false'); });
      el.querySelectorAll('.ums-ph button').forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-i') === state.ph ? 'true' : 'false'); });
    }
    function name() { return (o.file || 'unmute') + '-' + state.fmt + '.jpg'; }
    function draw() {
      var s = SIZE[state.fmt]; cv.width = s[0]; cv.height = s[1]; cv.className = state.fmt;
      var ph = imgs[state.ph] || imgs.filter(Boolean)[0] || null;
      LOOKS[state.look](ctx, s[0], s[1], o, ph, logos, theme(state.color, ph));
      file = null;
      // made ahead of the tap, so Share runs straight from the click (Safari needs that)
      try { cv.toBlob(function (b) { if (b) file = new File([b], name(), { type: 'image/jpeg' }); }, 'image/jpeg', .92); } catch (err) { file = null; }
    }
    function set(k, v) { state[k] = v; sync(); draw(); }

    el.addEventListener('click', function (e) {
      var t = e.target;
      if (t === el || t.closest('.ums-x')) return close();
      var seg = t.closest('.ums-seg button'); if (seg) return set(seg.parentNode.getAttribute('data-k'), seg.getAttribute('data-v'));
      var sw = t.closest('.ums-sw button'); if (sw) return set('color', sw.getAttribute('data-c'));
      var pb = t.closest('.ums-ph button'); if (pb) return set('ph', +pb.getAttribute('data-i'));
      var act = t.closest('.ums-a button'); if (!act) return;
      var a = act.getAttribute('data-a');
      if (a === 'link') {
        ev('copy link');
        var done = function () { act.textContent = 'Link copied'; setTimeout(function () { act.textContent = 'Copy link'; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(o.url).then(done, function () { prompt('Copy this link', o.url); });
        else prompt('Copy this link', o.url);
      } else if (a === 'share' && file && navigator.canShare({ files: [file] })) {
        ev('share tapped');
        navigator.share({ files: [file], title: o.name, text: o.name + ' at unMute: ' + o.url }).then(function () { ev('shared'); }, function () {});
      } else {
        ev('downloaded');
        var go = function (f) { var u = URL.createObjectURL(f), l = document.createElement('a'); l.href = u; l.download = f.name; document.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); };
        if (file) go(file); else cv.toBlob(function (b) { go(new File([b], name(), { type: 'image/jpeg' })); }, 'image/jpeg', .92);
      }
    });
    function key(e) { if (e.key === 'Escape') close(); }
    function close() { document.removeEventListener('keydown', key); document.documentElement.style.overflow = prevOverflow; el.remove(); if (o.returnFocus) o.returnFocus.focus(); }
    document.addEventListener('keydown', key);

    sync();
    cv.classList.add('busy');
    var logoP = o.logo ? Promise.all([logoImg(o.logo, '#FBFAF8'), logoImg(o.logo, '#16120F')]) : Promise.resolve([null, null]);
    var photoP = Promise.all(o.photos.map(function (p) { return load(p.src).then(function (img) { return { img: img, fx: p.fx, fy: p.fy }; }, function () { return null; }); }));
    Promise.all([fonts(), logoP, photoP]).then(function (r) {
      logos = { w: r[1][0], k: r[1][1] }; imgs = r[2];
      if (!imgs[state.ph]) state.ph = Math.max(0, imgs.findIndex(Boolean));
      // photos that could not be loaded drop out of the picker
      el.querySelectorAll('.ums-ph button').forEach(function (b) { if (!imgs[+b.getAttribute('data-i')]) b.remove(); });
      sync(); draw(); cv.classList.remove('busy');
    });
    el.tabIndex = -1; el.style.outline = 'none'; setTimeout(function () { el.focus(); }, 30);
    return el;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  window.UMShare = { open: open, icon: ICON_SHARE, log: log, render: function (ctx, W, H, look, colour, o, ph, logos) { LOOKS[look](ctx, W, H, o, ph, logos || {}, theme(colour, ph)); } };
})();
