// Ana sayfa: yazının arkasında yükselen kor taneleri.
(function () {
  var cv = document.getElementById('embers'), c = cv.getContext('2d'), still = matchMedia('(prefers-reduced-motion: reduce)'), W, H, on = true, last = 0, t = 5, bits = [];
  for (var i = 0; i < 70; i++) bits.push({ x: Math.random(), y: Math.random(), v: 24 + Math.random() * 62, r: .8 + Math.random() * 2.4, p: Math.random() * 6.3 });
  function size() { var d = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); draw(); }
  function draw() {
    c.clearRect(0, 0, W, H);
    bits.forEach(function (b) {
      var y = H - (b.y * H + t * b.v) % H, up = 1 - y / H, x = b.x * W + Math.sin(t * .7 + b.p) * 26 * up + up * 40;
      c.globalAlpha = Math.min(1, up * 8) * (1 - up * up) * (.55 + .45 * Math.sin(t * 5 + b.p)); c.fillStyle = up < .35 ? '#F6C46B' : up < .65 ? '#E8A33D' : '#B5532F';
      c.beginPath(); c.arc(x, y, b.r * (1 - up * .5), 0, 7); c.fill();
    });
  }
  addEventListener('resize', size); size();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { on = e[0].isIntersecting; }).observe(cv);
  requestAnimationFrame(function f(n) { requestAnimationFrame(f); var dt = Math.min(.05, (n - last) / 1000 || 0); last = n; if (!on || still.matches) return; t += dt; draw(); });
})();
