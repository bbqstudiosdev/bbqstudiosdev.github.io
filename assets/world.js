// Duskwing sayfasının canlı dünyası. Renkler ve güve, oyunun kendi çizim kodundan (game/duskwing-v2.html).
// Kaydırma geceyi ilerletir; .root bölümleri Kök'e daldırır. Açılışta dokunuş kanat çırptırır, basılı tutmak daldırır.
(function () {
  'use strict';
  var cv = document.getElementById('world'), c = cv.getContext('2d'), root = document.documentElement;
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, e) { return Array.prototype.slice.call((e || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var lerp = function (a, b, k) { return a + (b - a) * k; };
  var ease = function (k) { return k * k * (3 - 2 * k); };

  /* ---- palet: akşam, 25, 50, 75, 100. kapı ---- */
  var NIGHT = [
    { top: [43,38,32], bot: [74,63,51], fog: [107,93,79], hill: [33,28,22], edge: [122,132,80] },
    { top: [34,34,42], bot: [68,64,70], fog: [98,94,102], hill: [27,26,29], edge: [130,142,106] },
    { top: [22,26,42], bot: [52,60,86], fog: [84,94,122], hill: [17,20,32], edge: [136,154,152] },
    { top: [26,19,42], bot: [70,52,96], fog: [106,88,138], hill: [19,14,32], edge: [170,150,198] },
    { top: [38,36,62], bot: [140,92,88], fog: [160,118,116], hill: [27,22,38], edge: [208,164,134] }
  ];
  var ROOT = { top: [16,20,26], bot: [35,43,51], hill: [22,28,34], gate: [58,71,80], edge: [201,197,184] };
  var rgb = function (a, al) { return 'rgba(' + (a[0] | 0) + ',' + (a[1] | 0) + ',' + (a[2] | 0) + ',' + (al === undefined ? 1 : al) + ')'; };
  function pal(n) {
    var i = Math.min(3, Math.floor(n)), k = ease(n - i), a = NIGHT[i], b = NIGHT[i + 1], p = {};
    for (var key in a) p[key] = a[key].map(function (v, j) { return lerp(v, b[key][j], k); });
    return p;
  }

  /* ---- sabit dünya: her açılışta aynı orman ---- */
  var seed = 7, rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  var many = function (n, f) { var o = []; for (var i = 0; i < n; i++) o.push(f(i)); return o; };
  var H = 820, W = 480, S = 1, FLOOR = H - 74, TT = 1680;
  var trees = many(11, function (i) { return { x: i * 152 + rnd() * 70, w: 16 + rnd() * 24, lean: (rnd() - .5) * .14, fh: 190 + rnd() * 170, fol: 60 + rnd() * 44 }; });
  var hills = many(9, function (i) { return { x: i * 186 + rnd() * 60, w: 210 + rnd() * 130, h: 90 + rnd() * 110 }; });
  var roots = many(12, function (i) { return { x: i * 140 + rnd() * 60, len: 110 + rnd() * 210, w: 9 + rnd() * 13, br: rnd() }; });
  var stones = many(4, function (i) { return { x: i * 420 + 120, y: 360 + rnd() * 160, h: 130 + rnd() * 90 }; });
  var dots = many(46, function () { return { x: rnd(), y: rnd(), sp: .4 + rnd() * 1.1, ph: rnd() * 6.3, r: 1 + rnd() * 1.6 }; });
  function tiles(speed, f) {
    var off = -((scroll * speed) % TT);
    for (var x = off; x < W + 200; x += TT) f(x);
  }

  function surface(p, night) {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(p.top)); g.addColorStop(1, rgb(p.bot));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    if (night > .3) {                                             // yıldızlar
      c.fillStyle = '#F2E8D5';
      dots.forEach(function (d) {
        c.globalAlpha = clamp(night - .3, 0, 1) * (.25 + .35 * Math.sin(time * d.sp + d.ph));
        if (c.globalAlpha < .02) return;
        c.beginPath(); c.arc(((d.x * W * 1.7) % W), d.y * H * .5, d.r * .7, 0, 7); c.fill();
      });
    }
    c.fillStyle = rgb(p.fog, 1); c.globalAlpha = .16;             // uzak tepeler ve sis
    tiles(.05, function (o) { hills.forEach(function (h) { c.beginPath(); c.ellipse(o + h.x + 90, FLOOR + 40, h.w * .8, h.h + 150, 0, Math.PI, 0); c.fill(); }); });
    c.globalAlpha = .1; c.fillRect(0, H * .52 + Math.sin(time * .2) * 12, W, 80);
    c.globalAlpha = 1;
    c.fillStyle = c.strokeStyle = rgb(p.hill);
    tiles(.28, function (o) {
      trees.forEach(function (t) {
        c.save(); c.translate(o + t.x, FLOOR); c.rotate(t.lean);
        c.fillRect(-t.w / 2, -H, t.w, H + 20);
        c.lineWidth = t.w * .35; c.beginPath();
        c.moveTo(0, -t.fh); c.quadraticCurveTo(28, -t.fh - 26, 55, -t.fh - 34);
        c.moveTo(0, -t.fh - 60); c.quadraticCurveTo(-26, -t.fh - 88, -50, -t.fh - 96); c.stroke();
        c.beginPath(); c.ellipse(48, -t.fh - 40, t.fol * .7, t.fol * .4, .2, 0, 7); c.fill();
        c.beginPath(); c.ellipse(-46, -t.fh - 100, t.fol * .6, t.fol * .35, -.2, 0, 7); c.fill();
        c.restore();
      });
    });
    c.globalAlpha = .07; c.fillStyle = '#E8A33D';                 // ışık hüzmeleri
    for (var k = 0, n = Math.ceil(W / 210) + 1; k < n; k++) {
      c.save(); c.translate(((k * 210 - scroll * .05) % (n * 210) + n * 210) % (n * 210) - 60 + Math.sin(time * .14 + k * 2) * 26, 0);
      c.rotate(.16 + Math.sin(time * .1 + k) * .04); c.fillRect(-30, -20, 60, H * .95); c.restore();
    }
    c.globalAlpha = 1; c.fillStyle = rgb(p.hill);
    tiles(.42, function (o) { hills.forEach(function (h) { c.beginPath(); c.ellipse(o + h.x, FLOOR + 20, h.w / 2, h.h, 0, Math.PI, 0); c.fill(); }); });
    c.fillRect(0, FLOOR, W, H - FLOOR);
    for (var bx = -((scroll * .34) % 60) - 60, i = Math.floor(scroll * .34 / 60); bx < W + 60; bx += 60, i++) {
      c.beginPath(); c.ellipse(bx, 0, 54, 34 + 24 * Math.sin(i * 1.9), 0, 0, Math.PI); c.fill();   // tepe örtüsü
    }
    dots.forEach(function (d, j) {                                // ateşböcekleri ve yapraklar
      var x = ((d.x * W - scroll * .2) % W + W) % W;
      if (j % 3) { c.fillStyle = '#E8A33D'; c.globalAlpha = .15 + .4 * (.5 + .5 * Math.sin(time * d.sp * 2 + d.ph)); c.beginPath(); c.arc(x, d.y * FLOOR + Math.sin(time * d.sp + d.ph) * 12, 2, 0, 7); c.fill(); }
      else { c.fillStyle = rgb(p.edge); c.globalAlpha = .5; c.save(); c.translate(x + Math.sin(time * .8 + d.ph) * 30, (d.y * H + time * d.sp * 22) % (H + 40) - 20); c.rotate(time * 1.2 + d.ph); c.beginPath(); c.ellipse(0, 0, 6, 3, 0, 0, 7); c.fill(); c.restore(); }
    });
    c.globalAlpha = 1;
  }

  function under() {
    var g = c.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, rgb(ROOT.top)); g.addColorStop(1, rgb(ROOT.bot));
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = c.strokeStyle = rgb(ROOT.hill);
    c.globalAlpha = .6;
    tiles(.28, function (o) {                                     // aynı orman, baş aşağı
      trees.forEach(function (t) {
        c.save(); c.translate(o + t.x, 0); c.scale(1, -1); c.rotate(t.lean); c.fillRect(-t.w / 2, -t.fh - 160, t.w, t.fh + 160);
        c.beginPath(); c.ellipse(40, -t.fh - 30, t.fol * .55, t.fol * .3, .2, 0, 7); c.fill(); c.restore();
      });
    });
    c.globalAlpha = 1;
    tiles(.22, function (o) {
      roots.forEach(function (r) {
        var x = o + r.x + Math.sin(time * .4 + r.br * 6) * 8;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + r.w * 1.4, r.len * .6, x + r.w * .3, r.len); c.quadraticCurveTo(x - r.w * .8, r.len * .5, x - r.w, 0); c.fill();
        c.lineWidth = 2.5; c.beginPath(); c.moveTo(x + r.w * .2, r.len * .45); c.quadraticCurveTo(x + 26 + r.br * 20, r.len * .6, x + 34 + r.br * 26, r.len * .52 + 24); c.stroke();
      });
    });
    tiles(.42, function (o) {                                     // ortadaki taşlar
      stones.forEach(function (s, k) {
        var x = o + s.x, y = s.y, sw = Math.sin(time * 1.8 + k) * 6;
        c.fillStyle = c.strokeStyle = rgb(ROOT.gate); c.lineWidth = 3;
        c.beginPath(); if (c.roundRect) c.roundRect(x, y, 60, s.h, 10); else c.rect(x, y, 60, s.h); c.fill();
        c.beginPath(); c.moveTo(x + 8, y + 6); c.quadraticCurveTo(x - 10 + sw, y - 18, x - 4 + sw, y - 34);
        c.moveTo(x + 52, y + s.h - 6); c.quadraticCurveTo(x + 70 - sw, y + s.h + 22, x + 64 - sw, y + s.h + 40); c.stroke();
        c.strokeStyle = rgb(ROOT.edge, .7); c.lineWidth = 2; c.beginPath(); c.moveTo(x + 6, y + 4); c.lineTo(x + 54, y + 4); c.stroke();
      });
    });
    c.fillStyle = rgb(ROOT.edge);
    dots.forEach(function (d) {
      c.globalAlpha = .16 + .1 * Math.sin(time + d.ph);
      c.beginPath(); c.arc(((d.x * W - scroll * .15) % W + W) % W, ((d.y * H - time * d.sp * 26) % H + H) % H, d.r, 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    var r = lerp(130, 460, lantern) + Math.sin(time * 5.46) * 5, d = c.createRadialGradient(moth.x, moth.y, 30, moth.x, moth.y, r);
    d.addColorStop(0, 'rgba(8,10,14,0)'); d.addColorStop(1, 'rgba(8,10,14,.74)');
    c.fillStyle = d; c.fillRect(0, 0, W, H);
  }

  /* ---- yırtık: ikondaki çizgi, sağdan sola süpürür ---- */
  var jag = many(23, function () { return [(rnd() - .5) * 46, 8 + rnd() * 16]; });
  function tear(k, wide) {
    var x = lerp(W + 330, -330, k);
    c.beginPath();
    jag.forEach(function (j, i) { c.lineTo(x + 150 - i * 300 / 22 + j[0] - (wide ? j[1] : 0), i * (H + 20) / 22 - 10); });
    return x;
  }
  function tearEdge(k) {
    c.lineJoin = 'round'; c.strokeStyle = 'rgba(232,163,61,.055)';
    for (var w = 96; w > 8; w -= 8) { tear(k); c.lineWidth = w; c.stroke(); }
    c.fillStyle = '#FFF1D6'; tear(k);
    var x = lerp(W + 330, -330, k);
    for (var i = 22; i >= 0; i--) c.lineTo(x + 150 - i * 300 / 22 + jag[i][0] - jag[i][1], i * (H + 20) / 22 - 10);
    c.fill();
  }

  /* ---- güve (oyundaki drawMiru) ---- */
  var look = { wing: '#F2E8D5', pattern: 'duz', lamp: '232,163,61' }, INK = '#3A2F28';
  function pattern(k, s) {
    c.globalAlpha = .8; c.fillStyle = c.strokeStyle = INK; c.beginPath();
    if (k === 'benek') { [[-5,14,2.1],[-13,17,2.1],[-18,10,1.6],[-11,10,1.6]].forEach(function (q) { c.moveTo(q[0] + q[2], s * q[1]); c.arc(q[0], s * q[1], q[2], 0, 7); }); c.fill(); }
    else if (k === 'damar') { c.lineWidth = 1.5; [[0,19],[-9,21],[-17,18],[-21,9]].forEach(function (q) { c.moveTo(-6, s * 4); c.quadraticCurveTo((q[0] - 6) / 2 - 2, s * (q[1] + 4) / 2, q[0], s * q[1]); }); c.stroke(); }
    else { c.arc(-10, s * 14, 5, 0, 7); c.fill(); c.fillStyle = '#E8A33D'; c.beginPath(); c.arc(-10, s * 14, 2.4, 0, 7); c.fill(); }
  }
  function drawMoth() {
    var z = moth.s, gr = 62 * Math.sqrt(z) * 1.25, g = c.createRadialGradient(moth.x, moth.y, 2, moth.x, moth.y, gr);
    g.addColorStop(0, 'rgba(' + look.lamp + ',' + (.3 + .16 * world) + ')'); g.addColorStop(1, 'rgba(' + look.lamp + ',0)');
    c.fillStyle = g; c.fillRect(moth.x - gr, moth.y - gr, gr * 2, gr * 2);
    c.save(); c.translate(moth.x, moth.y); c.rotate(clamp(moth.vy / 900, -.4, .5)); c.scale(z, z);
    var ang = .5 + Math.sin(time * (z > 3 ? 9 : 17)) * .35 + (flapT > 0 ? Math.sin((1 - flapT / .16) * Math.PI) * .7 : 0);
    for (var s = -1; s <= 1; s += 2) {
      c.save(); c.rotate(s * ang * .9); c.fillStyle = look.wing; c.globalAlpha = .55;
      c.beginPath(); c.ellipse(-9, s * 13, 14, 10, s * .5, 0, 7); c.fill();
      c.beginPath(); c.ellipse(-13, s * 6, 10, 7, s * .3, 0, 7); c.fill();
      if (look.pattern !== 'duz') pattern(look.pattern, s);
      c.restore();
    }
    c.globalAlpha = 1; c.fillStyle = '#F2E8D5';
    c.beginPath(); c.ellipse(-4, 0, 12, 8.5, 0, 0, 7); c.fill();
    c.strokeStyle = 'rgba(43,38,32,.28)'; c.lineWidth = 1; c.beginPath();
    for (var k = -2; k <= 2; k++) { c.moveTo(-8 + k * 3, -6); c.lineTo(-10 + k * 3, -9); } c.stroke();
    c.beginPath(); c.arc(8, -1, 7, 0, 7); c.fill();
    c.fillStyle = '#2B2620'; c.beginPath(); c.arc(10.5, -2.5, 1.6, 0, 7); c.fill();
    c.strokeStyle = '#F2E8D5'; c.lineWidth = 1.6; c.lineCap = 'round';
    for (s = -1; s <= 1; s += 2) { c.beginPath(); c.moveTo(10, -6); c.quadraticCurveTo(14 + s * 2, -14, 17 + s * 3, -16 - s * 2); c.stroke(); }
    c.restore();
  }

  /* ---- durum ---- */
  var time = 3, scroll = 0, world = 0, lantern = 1, flapT = 0, held = false, dirty = true;
  var moth = { x: 0, y: 200, vy: 0, s: 2 }, first = true, lastTy = 0;
  var hero = document.querySelector('.hero'), nightBox = document.querySelector('.night'), stops = $('[data-moth]'), rootBoxes = $('[data-root]');
  var gateNo = document.getElementById('gate'), names = $('.night [data-stage]'), bar = document.getElementById('lan');

  var quality = 1, frames = 0, spent = 0;
  function size() {
    var w = root.clientWidth, h = innerHeight, d = Math.min(devicePixelRatio || 1, w < 700 ? 2 : 1.5) * quality;
    // telefonda adres çubuğu gizlenip açıldıkça sahne zıplamasın
    if (cv.width === Math.round(w * d) && h <= cv.clientHeight && cv.clientHeight - h < 130) return;
    cv.style.height = h + 'px'; cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    S = cv.height / H; W = cv.width / S; dirty = true;
  }
  function target() {                                             // bölümler arasında güvenin yeri
    var mid = innerHeight / 2, a = null, b = null, narrow = innerWidth <= 760 || innerWidth / innerHeight <= .9;
    stops.forEach(function (e) { var r = e.getBoundingClientRect(), y = r.top + Math.min(r.height, innerHeight) / 2, q = (narrow && e.dataset.mothS || e.dataset.moth).split(',').map(Number), ride = narrow && e.hasAttribute('data-ride'), end = r.bottom - Math.min(r.height, innerHeight) / 2;
      if (ride) q[1] = clamp(q[1] + r.top / innerHeight, -.2, .9);   // telefonda başlığın üstündeki boşlukla birlikte kayar, metne binmez
      if (y <= mid) a = { y: Math.max(y, Math.min(end, mid)), q: q }; else if (!b) b = { y: y, q: q }; });
    if (!a) return b.q; if (!b) return a.q;
    var k = ease(clamp((mid - a.y) / (b.y - a.y || 1), 0, 1));
    return a.q.map(function (v, i) { return lerp(v, b.q[i], k); });
  }
  function rootAt() {                                             // 0 yüzey, 1 Kök
    var h = innerHeight, k = 0;
    rootBoxes.forEach(function (e) { var r = e.getBoundingClientRect(); k = Math.max(k, Math.min(clamp((h * .85 - r.top) / (h * .55), 0, 1), clamp((r.bottom - h * .15) / (h * .55), 0, 1))); });
    return k;
  }
  function nightAt() {
    var r = nightBox.getBoundingClientRect();
    return clamp(-r.top / (r.height - innerHeight), 0, 1);
  }
  var shownGate = -1, wasRoot = null;
  function step(dt) {
    var n = nightAt(), sr = rootAt(), q = target(), calm = still.matches;
    if (held) { lantern = Math.max(0, lantern - dt / 6); if (!lantern) release(); } else lantern = Math.min(1, lantern + dt / 2);
    manual = clamp(manual + (held ? dt : -dt) / .45, 0, 1);
    if (calm) manual = held ? 1 : 0;
    world = Math.max(ease(sr), ease(manual));
    if (!calm) { time += dt; scroll += dt * 105; }
    var ty = q[1] * H, tx = q[0] * W;
    if (first || calm) { moth.x = tx; moth.y = ty; moth.s = q[2]; moth.vy = 0; first = false; }
    else {
      moth.y += ty - lastTy;                                       // kaydırmayı gecikmeden izler, kanat çırpışı bunun üstüne biner
      moth.x += (tx - moth.x) * Math.min(1, dt * 3.2); moth.s += (q[2] - moth.s) * Math.min(1, dt * 4);
      if (Math.abs(ty - moth.y) > 170) { moth.y += (ty - moth.y) * Math.min(1, dt * 4); moth.vy = 0; }
      moth.vy += 760 * dt; moth.y += moth.vy * dt; flapT = Math.max(0, flapT - dt);
      if (moth.y > ty + 12 && moth.vy > 0) flap(190);
      if (moth.y < 60 && ty > 60) { moth.y = 60; moth.vy = Math.max(0, moth.vy); }
    }
    lastTy = ty;
    var gate = Math.round(n * 100);
    if (gate !== shownGate) {
      shownGate = gate; gateNo.textContent = gate;
      var st = Math.min(4, Math.floor(gate / 25));
      names.forEach(function (e) { e.classList.toggle('on', +e.dataset.stage === st); });
    }
    var isRoot = manual > .5;
    if (isRoot !== wasRoot) { wasRoot = isRoot; hero.classList.toggle('dived', isRoot); }
    if (manual > 0) bar.style.transform = 'scaleX(' + lantern + ')';
    return n * 4;
  }
  function draw(night) {
    c.setTransform(S, 0, 0, S, 0, 0);
    if (world < .999) surface(pal(night), night);
    if (world > .001) {
      if (world < .999) { c.save(); tear(world); c.lineTo(W + 700, H + 10); c.lineTo(W + 700, -10); c.closePath(); c.clip(); under(); c.restore(); tearEdge(world); }
      else under();
    }
    drawMoth();
  }

  /* ---- dokunuş ---- */
  var manual = 0, timer = 0, byKey = false;
  function flap(v) { moth.vy = -v; flapT = .16; }
  function release() { held = byKey = false; clearTimeout(timer); }
  hero.addEventListener('pointerdown', function (e) {
    if (e.button || e.target.closest('a,button')) return;
    if (!still.matches) flap(330);
    clearTimeout(timer); timer = setTimeout(function () { held = true; dirty = true; }, 250);   // oyundaki eşik
  });
  ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { addEventListener(n, function () { if (!byKey) release(); dirty = true; }); });
  hero.addEventListener('contextmenu', function (e) { if (!e.target.closest('a')) e.preventDefault(); });
  var btn = document.getElementById('dive');
  btn.addEventListener('click', function () { if (held) release(); else held = byKey = true; dirty = true; });

  /* ---- kanat seçimi ---- */
  $('.wings input').forEach(function (i) {
    var set = function () { if (i.checked) { look[i.name] = i.value; dirty = true; } };
    i.addEventListener('change', set); set();
  });

  /* ---- geçitler: oyundaki dönen lifli kenar ---- */
  var rings = $('.portal').map(function (p) { var r = p.querySelector('canvas'); return { el: p, c: r, x: r.getContext('2d'), col: p.dataset.c, on: false, open: 1 }; });
  function ring(r) {
    var w = r.el.clientWidth, h = r.el.clientHeight, d = Math.min(devicePixelRatio || 1, 2), m = 40, x = r.x;
    if (r.c.width !== Math.round((w + m * 2) * d)) { r.c.width = Math.round((w + m * 2) * d); r.c.height = Math.round((h + m * 2) * d); }
    x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w + m * 2, h + m * 2);
    r.open += ((r.el.matches(':hover') ? 1.05 : 1) - r.open) * .12;
    for (var L = 0; L < 2; L++) {
      x.strokeStyle = L ? r.col : '#F2E8D5'; x.globalAlpha = L ? .9 : .65; x.lineWidth = 4; x.beginPath();
      for (var k = 0; k <= 90; k++) {
        var a = k / 90 * Math.PI * 2, j = (1 + Math.sin(a * 6 + time * (L ? -4 : 3) * .6) * .028) * r.open;
        x.lineTo(w / 2 + m + Math.cos(a) * (w / 2 - 2 + L * 7) * j, h / 2 + m + Math.sin(a) * (h / 2 - 2 + L * 7) * j);
      }
      x.stroke();
    }
    x.fillStyle = r.col;
    for (k = 0; k < 9; k++) { a = time * .5 + k * .7; x.globalAlpha = .5 + .3 * Math.sin(time * 3 + k); x.beginPath(); x.arc(w / 2 + m + Math.cos(a) * (w / 2 + 22), h / 2 + m + Math.sin(a) * (h / 2 + 22), 3, 0, 7); x.fill(); }
  }

  /* ---- görünen klipler oynar, görünmeyenler durur ---- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        rings.forEach(function (r) { if (r.el === e.target) r.on = e.isIntersecting; });
        var v = e.target.querySelector('video'); if (!v) return;
        if (e.isIntersecting && !still.matches) { var p = v.play(); if (p) p.catch(function () {}); } else v.pause();
      });
      dirty = true;
    }, { rootMargin: '15% 0px' });
    $('.phone, .portal').forEach(function (e) { io.observe(e); });
  }

  /* ---- Günlük Dalış: yenisi 00:00 UTC'de ---- */
  var clock = document.getElementById('clock'), two = function (n) { return (n < 10 ? '0' : '') + n; };
  function tickClock() { var s = 86400 - Math.floor(Date.now() / 1000) % 86400; clock.textContent = two(Math.floor(s / 3600)) + ':' + two(Math.floor(s / 60) % 60) + ':' + two(s % 60); }
  tickClock(); setInterval(tickClock, 1000);

  /* ---- döngü ---- */
  var last = 0;
  addEventListener('resize', size); addEventListener('scroll', function () { dirty = true; }, { passive: true });
  if (still.addEventListener) still.addEventListener('change', function () { dirty = true; });
  size();
  requestAnimationFrame(function frame(now) {
    requestAnimationFrame(frame);
    var dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    if (now > 2500 && dt < .05 && !still.matches) {                // yavaş cihaz: çözünürlüğü kademeli düşür
      spent += dt; if (++frames === 90) { if (spent / 90 > .024 && quality > .5) { quality -= .2; size(); } frames = spent = 0; }
    }
    if (still.matches && !dirty) return;
    dirty = false;
    draw(step(dt)); rings.forEach(function (r) { if (r.on) ring(r); });
  });
})();
