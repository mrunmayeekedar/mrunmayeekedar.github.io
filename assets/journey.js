/* v5 "The Journey" interactions. No libraries. */
(function () {
  var h1 = document.querySelector('.hero5 h1.big');
  if (h1 && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { h1.classList.add('pre'); setTimeout(function () { h1.classList.remove('pre'); }, 450); }
  var ill = document.querySelector('.ill');
  if (ill && !(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) { ill.classList.add('pre'); setTimeout(function () { ill.classList.remove('pre'); }, 120); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = function () { return window.innerWidth <= 900; };
  function onScroll(fn) {
    var t = false;
    window.addEventListener('scroll', function () { if (!t) { t = true; requestAnimationFrame(function () { t = false; fn(); }); } }, { passive: true });
    window.addEventListener('resize', fn);
    fn();
  }
  function glideTo(y) {
    var from = window.scrollY, d = y - from, t0 = performance.now(), dur = Math.min(1300, 450 + Math.abs(d) * .12);
    if (reduce) { window.scrollTo(0, y); return; }
    (function step() {
      var p = Math.min(1, (performance.now() - t0) / dur), e = p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, from + d * e);
      if (p < 1) setTimeout(step, 16);
    })();
  }

  /* ---------- hero: a living watercolor canvas ---------- */
  var hero = document.querySelector('.paint5');
  if (hero && hero.querySelector('.wash')) {
    var wash = hero.querySelector('.wash'), brush = hero.querySelector('.brush');
    var wc = wash.getContext('2d'), bc = brush.getContext('2d');
    var W = 0, H = 0, dpr = 1, color = '#e8613f', painted = 0, fading = null;
    var hint = hero.querySelector('.pl-hint');
    function rgba(hex, a) { var n = parseInt(hex.slice(1), 16); return 'rgba(' + (n >> 16) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a.toFixed(3) + ')'; }
    // seeded random so the opening washes look the same each visit
    var seed = 7; function rnd() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
    function blot(ctx, x, y, r, col, a) {
      ctx.globalCompositeOperation = 'multiply';
      for (var k = 0; k < 2; k++) {
        var jx = (rnd() - .5) * r * .5, jy = (rnd() - .5) * r * .5, rr = r * (.75 + rnd() * .45);
        var g = ctx.createRadialGradient(x + jx, y + jy, 0, x + jx, y + jy, rr);
        g.addColorStop(0, rgba(col, a * .45)); g.addColorStop(.7, rgba(col, a * .8)); g.addColorStop(.9, rgba(col, a * 1.35)); g.addColorStop(1, rgba(col, 0));
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + jx, y + jy, rr, 0, 7); ctx.fill();
      }
      if (rnd() < .25) { ctx.fillStyle = rgba(col, a * 2.2); ctx.beginPath(); ctx.arc(x + (rnd() - .5) * r, y + (rnd() - .5) * r, 1 + rnd() * 2, 0, 7); ctx.fill(); }
      ctx.globalCompositeOperation = 'source-over';
    }
    // opening washes: soft strokes that stay mostly on the right, away from the text
    function plan() {
      var m = W <= 900;
      var X = function (f) { return W * f; }, Y = function (f) { return H * f; };
      return m ? [
        { c: '#e8613f', pts: [[X(.1), Y(.74)], [X(.45), Y(.8)], [X(.9), Y(.7)]], r: 70 },
        { c: '#f5b83d', pts: [[X(.55), Y(.9)], [X(.8), Y(.84)], [X(1.05), Y(.92)]], r: 60 },
        { c: '#2a9d8f', pts: [[X(-.05), Y(.92)], [X(.3), Y(.95)]], r: 55 }
      ] : [
        { c: '#e8613f', pts: [[X(.56), Y(.16)], [X(.7), Y(.1)], [X(.86), Y(.18)]], r: 120 },
        { c: '#5b8def', pts: [[X(.82), Y(.3)], [X(.96), Y(.22)]], r: 100 },
        { c: '#f5b83d', pts: [[X(.58), Y(.62)], [X(.66), Y(.52)]], r: 100 },
        { c: '#2a9d8f', pts: [[X(.86), Y(.7)], [X(1.0), Y(.62)]], r: 110 },
        { c: '#9b5de5', pts: [[X(.62), Y(.98)], [X(.74), Y(.92)]], r: 80 }
      ];
    }
    function along(pts, t) {
      var n = pts.length - 1, f = Math.min(n - 1e-6, t * n), i = Math.floor(f), u = f - i;
      var a = pts[i], b = pts[i + 1];
      var s = u * u * (3 - 2 * u);
      return [a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * u + Math.sin(u * Math.PI) * 18];
    }
    var washes = [];
    function paintWash(w, upto) {
      for (var t = 0; t <= upto; t += .025) { var p = along(w.pts, t); blot(wc, p[0], p[1], w.r * (1 - .35 * Math.abs(t - .5)), w.c, .016); }
    }
    function bloom(animated) {
      seed = 7; washes = plan(); wc.clearRect(0, 0, W, H);
      if (!animated) { washes.forEach(function (w) { paintWash(w, 1); }); return; }
      washes.forEach(function (w, i) {
        var t = 0;
        setTimeout(function step() {
          var t1 = Math.min(1, t + .06);
          for (var u = t; u <= t1; u += .025) { var p = along(w.pts, u); blot(wc, p[0], p[1], w.r * (1 - .35 * Math.abs(u - .5)), w.c, .016); }
          t = t1; if (t < 1) setTimeout(step, 40);
        }, 300 + i * 380);
      });
    }
    function size() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = hero.clientWidth; H = hero.clientHeight;
      [wash, brush].forEach(function (c) { c.width = W * dpr; c.height = H * dpr; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
    }
    size(); bloom(!reduce);
    var lastW = W;
    window.addEventListener('resize', function () { if (Math.abs(hero.clientWidth - lastW) < 40) return; lastW = hero.clientWidth; size(); bloom(false); });

    // the brush: strokes bleed, then slowly dry away
    function startFade() {
      if (fading) return;
      fading = setInterval(function () {
        bc.globalCompositeOperation = 'destination-out'; bc.fillStyle = 'rgba(0,0,0,0.035)'; bc.fillRect(0, 0, W, H); bc.globalCompositeOperation = 'source-over';
        if (Date.now() - painted > 9000) { clearInterval(fading); fading = null; bc.clearRect(0, 0, W, H); }
      }, 90);
    }
    var last = null;
    if (!reduce) hero.addEventListener('pointermove', function (e) {
      if (e.pointerType !== 'mouse') return;
      var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      if (!last) { last = [x, y, performance.now()]; return; }
      var dx = x - last[0], dy = y - last[1], d = Math.hypot(dx, dy), dt = Math.max(1, performance.now() - last[2]);
      var speed = d / dt, rad = Math.max(16, Math.min(40, 42 - speed * 14));
      for (var s = 0; s < d; s += 9) blot(bc, last[0] + dx * s / d, last[1] + dy * s / d, rad, color, .022);
      last = [x, y, performance.now()]; painted = Date.now(); startFade();
      if (hint && !hint.classList.contains('gone')) hint.classList.add('gone');
    });
    hero.addEventListener('pointerleave', function () { last = null; });
    [].slice.call(hero.querySelectorAll('.pan')).forEach(function (p) {
      p.addEventListener('click', function () {
        hero.querySelectorAll('.pan').forEach(function (x) { x.classList.remove('on'); });
        p.classList.add('on'); color = getComputedStyle(p).getPropertyValue('--p').trim() || color;
      });
    });
    var wipe = hero.querySelector('.wipe');
    if (wipe) wipe.addEventListener('click', function () { bc.clearRect(0, 0, W, H); bloom(!reduce); });
    // phones: a fresh bloom every few seconds, since touch is for scrolling
    if (!reduce && window.matchMedia && matchMedia('(hover: none)').matches) {
      var cols = ['#e8613f', '#f5b83d', '#2a9d8f', '#5b8def', '#9b5de5'], ci = 0;
      setInterval(function () {
        if (window.scrollY > H) return;
        var x = W * (.1 + Math.random() * .8), y = H * (.66 + Math.random() * .3), c = cols[ci++ % cols.length];
        for (var k = 0; k < 12; k++) blot(bc, x + (Math.random() - .5) * 90, y + (Math.random() - .5) * 40, 40, c, .022);
        painted = Date.now(); startFade();
      }, 2600);
    }
  }

  /* ---------- pill nav: highlight the section you're in ---------- */
  var links = [].slice.call(document.querySelectorAll('.pill a[href^="#"]'));
  onScroll(function () {
    var y = window.scrollY + window.innerHeight * .4, cur = links[0];
    links.forEach(function (a) { var el = document.querySelector(a.getAttribute('href')); if (el && el.offsetTop <= y) cur = a; });
    links.forEach(function (a) { a.classList.toggle('on', a === cur); });
  });
  links.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var el = document.querySelector(a.getAttribute('href')); if (!el) return;
      e.preventDefault(); glideTo(el.getBoundingClientRect().top + window.scrollY - (a.dataset.off ? +a.dataset.off : 0));
    });
  });

  /* ---------- story: words fill in, marks draw ---------- */
  var big = document.querySelector('[data-fill]');
  if (big) {
    var words = [].slice.call(big.querySelectorAll('.w'));
    onScroll(function () {
      var r = big.getBoundingClientRect(), vh = window.innerHeight;
      var p = Math.max(0, Math.min(1, (vh * .82 - r.top) / (r.height + vh * .3)));
      var k = reduce ? words.length : Math.round(p * words.length);
      words.forEach(function (w, i) {
        var on = i < k; w.classList.toggle('on', on);
        var m = w.closest('.mark, .hl'); if (m && on) m.classList.add('on');
      });
    });
  }

  /* ---------- journey: fly the route as you scroll ---------- */
  var J = document.querySelector('.journey');
  if (J) {
    var svg = J.querySelector('.jmap'), route = svg.querySelector('.route'), plane = svg.querySelector('.plane');
    var pins = [].slice.call(svg.querySelectorAll('.pin'));
    var data = JSON.parse(document.getElementById('stops').textContent);
    var card = J.querySelector('.jcard'), dots = [].slice.call(J.querySelectorAll('.jdots i')), dlabel = J.querySelector('.jdots span');
    var total = route.getTotalLength();
    route.style.strokeDasharray = total; route.style.strokeDashoffset = total;
    var stopsL = data.map(function (s) {
      var best = 0, bd = 1e9;
      for (var l = 0; l <= total; l += total / 600) {
        var pt = route.getPointAtLength(l), d = (pt.x - s.x) * (pt.x - s.x) + (pt.y - s.y) * (pt.y - s.y);
        if (d < bd) { bd = d; best = l; }
      }
      return best;
    });
    var FULL = { x: -560, y: 0, w: 2460, h: 900 }, BASE = 1600;
    var cur = -1;
    function fill(i) {
      var s = data[i];
      card.style.setProperty('--c', s.c);
      var lg = card.querySelector('.logo');
      if (s.lock) lg.innerHTML = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true"><rect x="4" y="9" width="12" height="8.5" rx="2.2" fill="currentColor"/><path d="M6.8 9V6.6a3.2 3.2 0 0 1 6.4 0V9" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
      else lg.textContent = s.ini;
      var og = card.querySelector('.org'); og.textContent = s.org;
      if (s.badge) { var b = document.createElement('span'); b.className = 'badge'; b.textContent = s.badge; og.appendChild(b); }
      var tg = card.querySelector('.tags');
      if (!tg) { tg = document.createElement('div'); tg.className = 'tags'; card.querySelector('p').insertAdjacentElement('afterend', tg); }
      tg.innerHTML = ''; tg.style.display = s.tags ? '' : 'none';
      (s.tags || []).forEach(function (t) { var c = document.createElement('span'); c.textContent = t; tg.appendChild(c); });
      card.querySelector('.when').textContent = s.when;
      card.querySelector('.count').textContent = String(i + 1).padStart(2, '0') + ' / ' + String(data.length).padStart(2, '0');
      card.querySelector('h3').textContent = s.h;
      card.querySelector('p').textContent = s.t;
      var ph = card.querySelector('.ph'); ph.style.display = s.img ? '' : 'none'; if (s.img) ph.querySelector('img').src = s.img;
      var go = card.querySelector('.go'); go.style.display = s.href ? '' : 'none'; if (s.href) { go.href = s.href; go.firstChild.textContent = s.cta + ' '; }
    }
    function setStop(i) {
      if (i === cur) return; var first = cur < 0; cur = i;
      card.classList.add('swap');
      setTimeout(function () { fill(i); card.classList.remove('swap'); }, first ? 0 : 180);
      pins.forEach(function (p, k) { p.classList.toggle('on', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('on', k <= i); d.style.setProperty('--c', data[k].c); });
      if (dlabel) dlabel.textContent = data[i].when.split('·')[0].trim();
    }
    function place(len) {
      len = Math.max(0, Math.min(total, len));
      route.style.strokeDashoffset = total - len;
      var a = route.getPointAtLength(len), b = route.getPointAtLength(Math.min(total, len + 2));
      if (len >= total - 2) { b = a; a = route.getPointAtLength(total - 2); }
      var ang = Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI + 90;
      plane.setAttribute('transform', 'translate(' + a.x + ' ' + a.y + ') rotate(' + ang + ')');
      var f0 = stopsL[1], f1 = stopsL[2];
      var inFlight = len > f0 && len < f1 ? Math.sin(Math.PI * (len - f0) / (f1 - f0)) : 0;
      var zb = len <= f0 ? 1.2 : len >= f1 ? 1.5 : 1.2 + .3 * (len - f0) / (f1 - f0);
      var z = small() ? 1 + (zb + .3 - 1) * (1 - inFlight) : 1 + (zb - 1) * (1 - inFlight);
      var w = BASE / z, h = FULL.h / z;
      var cx = Math.max(FULL.x + w / 2, Math.min(FULL.x + FULL.w - w / 2, a.x - (small() ? 0 : (len >= f1 ? w * .2 : w * .17))));
      var cy = Math.max(h / 2, Math.min(FULL.h - h / 2, a.y));
      svg.setAttribute('viewBox', (cx - w / 2).toFixed(1) + ' ' + (cy - h / 2).toFixed(1) + ' ' + w.toFixed(1) + ' ' + h.toFixed(1));
      var idx = 0; stopsL.forEach(function (L, k) { if (len >= L - 4) idx = k; });
      setStop(idx);
    }
    // pace the scroll by stops: every stop gets an equal share, the long flight gets two
    var W8 = stopsL.map(function (_, i) { return i === 0 ? 0 : (i === 2 ? 2 : 1); });
    var CUM = []; W8.reduce(function (a, w, i) { CUM[i] = a + w; return a + w; }, 0);
    var TOT = CUM[CUM.length - 1];
    function lenAt(p) {
      var u = p * TOT;
      for (var i = 1; i < CUM.length; i++) {
        if (u <= CUM[i]) { var f = (u - CUM[i - 1]) / (CUM[i] - CUM[i - 1]); f = f < .5 ? 2 * f * f : 1 - Math.pow(-2 * f + 2, 2) / 2; return stopsL[i - 1] + (stopsL[i] - stopsL[i - 1]) * f; }
      }
      return total;
    }
    function pAt(i) { return CUM[i] / TOT; }
    function update() {
      if (small()) return;
      var range = J.offsetHeight - window.innerHeight;
      var p = Math.max(0, Math.min(1, (window.scrollY - J.offsetTop) / range));
      p = Math.max(0, Math.min(1, (p - .04) / .9));
      place(lenAt(p));
    }
    onScroll(update);
    if (small()) place(stopsL[0]);
    function jump(i) {
      if (small()) { place(stopsL[i]); return; }
      var range = J.offsetHeight - window.innerHeight;
      var p = pAt(i) * .9 + .04;
      glideTo(J.offsetTop + range * p + 2);
    }
    pins.forEach(function (p, i) { p.addEventListener('click', function () { jump(i); }); });
    dots.forEach(function (d, i) { d.addEventListener('click', function () { jump(i); }); d.style.cursor = 'pointer'; });
    if (small() && !reduce) {
      var auto = setInterval(function () { place(stopsL[(cur + 1) % stopsL.length]); }, 3600);
      J.addEventListener('click', function () { clearInterval(auto); }, { once: true });
    }
  }

  /* ---------- sketchbook: flip through paintings ---------- */
  var book = document.querySelector('.book');
  if (book) {
    var art = JSON.parse(document.getElementById('art').textContent);
    var L = book.querySelector('.page.l'), R = book.querySelector('.page.r'), flip = book.querySelector('.flip');
    var label = document.querySelector('.bctl span'), spread = 0;
    var per = function () { return small() ? 1 : 2; };
    function put(page, i) {
      var f = page.querySelector('figure'), img = f.querySelector('img');
      if (i >= art.length) { f.style.visibility = 'hidden'; page.querySelector('.cap').textContent = ''; page.querySelector('.pg').textContent = ''; return; }
      f.style.visibility = ''; img.src = art[i].src; img.dataset.full = art[i].src;
      f.style.setProperty('--r', (i % 2 ? 2 : -2.5) + 'deg');
      page.querySelector('.cap').textContent = 'no. ' + (i + 1);
      page.querySelector('.pg').textContent = 'p. ' + (i + 1);
    }
    function render() {
      var n = per(), pages = Math.ceil(art.length / n);
      spread = (spread + pages) % pages;
      put(L, spread * n); if (n === 2) put(R, spread * n + 1);
      label.textContent = (spread + 1) + ' / ' + pages;
    }
    function turn(dir) {
      if (!reduce && !small()) { flip.classList.remove('go'); void flip.offsetWidth; flip.classList.add('go'); setTimeout(function () { flip.classList.remove('go'); }, 720); }
      setTimeout(function () { spread += dir; render(); }, reduce ? 0 : 260);
    }
    document.querySelector('[data-prev]').addEventListener('click', function () { turn(-1); });
    document.querySelector('[data-next]').addEventListener('click', function () { turn(1); });
    window.addEventListener('resize', render);
    render();
  }

  /* ---------- off the clock: polaroid strip ---------- */
  var strip = document.querySelector('.strip5');
  if (strip) {
    var bar = document.querySelector('.sk-bar i'), cnt = document.querySelector('.sk-count');
    var pols = [].slice.call(strip.querySelectorAll('.pol'));
    function upd() {
      var max = strip.scrollWidth - strip.clientWidth, p = max > 0 ? strip.scrollLeft / max : 0;
      if (bar) bar.style.width = (12 + p * 88) + '%';
      var idx = 0, mid = strip.scrollLeft + strip.clientWidth * .25;
      pols.forEach(function (f, i) { if (f.offsetLeft <= mid) idx = i; });
      if (cnt) cnt.textContent = String(idx + 1).padStart(2, '0') + ' / ' + String(pols.length).padStart(2, '0');
    }
    strip.addEventListener('scroll', upd, { passive: true }); upd();
    function by(dir) { var w = pols[0] ? pols[0].offsetWidth + 28 : 300; strip.scrollBy({ left: dir * w * 2, behavior: reduce ? 'auto' : 'smooth' }); }
    document.querySelector('.sk-prev').addEventListener('click', function () { by(-1); });
    document.querySelector('.sk-next').addEventListener('click', function () { by(1); });
    strip.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') by(1); if (e.key === 'ArrowLeft') by(-1); });
    // drag with the mouse
    var down = false, sx = 0, sl = 0, moved = false;
    strip.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse') return; down = true; moved = false; sx = e.clientX; sl = strip.scrollLeft; strip.classList.add('drag'); });
    window.addEventListener('pointermove', function (e) { if (!down) return; var d = e.clientX - sx; if (Math.abs(d) > 4) moved = true; strip.scrollLeft = sl - d; });
    window.addEventListener('pointerup', function () { if (!down) return; down = false; strip.classList.remove('drag'); });
    strip.addEventListener('click', function (e) { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
  }

  /* ---------- copy email ---------- */
  var toast;
  document.querySelectorAll('[data-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.dataset.copy;
      function done() {
        if (!toast) { toast = document.createElement('div'); toast.className = 'toast'; document.body.appendChild(toast); }
        toast.textContent = 'Email copied. Talk soon!';
        toast.classList.add('on'); setTimeout(function () { toast.classList.remove('on'); }, 1800);
      }
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { location.href = 'mailto:' + t; });
      else location.href = 'mailto:' + t;
    });
  });
})();

/* hero illustration parallax: layers drift a few px toward the pointer */
(function () {
  var hero = document.querySelector('.paint5'), layers = [].slice.call(document.querySelectorAll('.ill .par'));
  if (!hero || !layers.length || !window.matchMedia || matchMedia('(prefers-reduced-motion: reduce)').matches || matchMedia('(hover: none)').matches) return;
  var raf = 0, px = 0, py = 0;
  function apply() { raf = 0; layers.forEach(function (g) { var d = +g.getAttribute('data-d') || 0; g.style.transform = 'translate(' + (px * d).toFixed(2) + 'px,' + (py * d).toFixed(2) + 'px)'; }); }
  hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - .5; py = (e.clientY - r.top) / r.height - .5; if (!raf) raf = requestAnimationFrame(apply); });
  hero.addEventListener('pointerleave', function () { px = py = 0; if (!raf) raf = requestAnimationFrame(apply); });
})();

/* click-to-play Vimeo posters: swap the poster for the player on tap */
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('.vface');
  if (!b) return;
  var f = document.createElement('iframe');
  f.src = 'https://player.vimeo.com/video/' + b.getAttribute('data-vimeo') + '?autoplay=1&title=0&byline=0&portrait=0&dnt=1';
  f.allow = 'autoplay; fullscreen; picture-in-picture'; f.allowFullscreen = true;
  f.title = b.getAttribute('aria-label') || 'Video';
  f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
  b.replaceWith(f);
});
