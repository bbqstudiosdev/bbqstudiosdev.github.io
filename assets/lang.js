// Dil: ?lang=tr|en > önceki seçim > tarayıcı dili. JavaScript kapalıysa iki dil birlikte görünür.
(function () {
  var d = document.documentElement, q = /[?&]lang=(tr|en)\b/.exec(location.search), l = q && q[1];
  try { if (l) localStorage.setItem('lang', l); else l = localStorage.getItem('lang'); } catch (e) {}
  if (l !== 'tr' && l !== 'en') l = /^tr/i.test(navigator.language || '') ? 'tr' : 'en';
  d.lang = l;
  d.className = 'js';
})();
