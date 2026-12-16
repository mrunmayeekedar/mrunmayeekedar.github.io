/* Mrunmayee Kedar — Portfolio. Small, dependency-free helpers. */
(function () {
  var doc = document.documentElement;

  /* Header border on scroll */
  var header = document.querySelector('.site-header');
  function onScroll() { if (header) header.classList.toggle('scrolled', window.scrollY > 8); }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* Mobile menu */
  var menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      var open = doc.classList.toggle('menu-open');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav a').forEach(function (a) {
      a.addEventListener('click', function () { doc.classList.remove('menu-open'); });
    });
  }

  /* Reveal on scroll */
  var pending = [], ticking = false;
  function checkReveal() {
    ticking = false;
    var limit = window.innerHeight * 0.94;
    pending = pending.filter(function (el) {
      if (el.getBoundingClientRect().top < limit) { el.classList.add('in'); return false; }
      return true;
    });
  }
  function queueCheck() { if (!ticking) { ticking = true; requestAnimationFrame(checkReveal); } }
  function initReveal(root) {
    var items = (root || document).querySelectorAll('.reveal:not(.in)');
    items.forEach(function (el) { pending.push(el); });
    checkReveal();
    setTimeout(checkReveal, 60);
  }
  window.addEventListener('scroll', queueCheck, { passive: true });
  window.addEventListener('resize', queueCheck);
  window.addEventListener('load', checkReveal);

  /* Lightbox for case-study and art images */
  var box;
  function initLightbox(root) {
    (root || document).querySelectorAll('[data-zoom] img').forEach(function (img) {
      img.addEventListener('click', function () {
        if (!box) {
          box = document.createElement('div');
          box.className = 'lightbox';
          box.innerHTML = '<img alt="">';
          box.addEventListener('click', function () { box.classList.remove('open'); });
          document.addEventListener('keydown', function (e) { if (e.key === 'Escape') box.classList.remove('open'); });
          document.body.appendChild(box);
        }
        box.querySelector('img').src = img.dataset.full || img.src;
        box.querySelector('img').alt = img.alt || '';
        box.classList.add('open');
      });
    });
  }

  /* Case-study table of contents: highlight current section */
  function initToc() {
    var links = document.querySelectorAll('.toc a');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) {
          links.forEach(function (a) { a.classList.remove('active'); });
          var a = map[e.target.id]; if (a) a.classList.add('active');
        }
      });
    }, { rootMargin: '-30% 0px -60% 0px' });
    document.querySelectorAll('.cs-section').forEach(function (s) { io.observe(s); });
  }

  function initPage(root) { initReveal(root); initLightbox(root); initToc(); }
  window.__initPage = initPage;

  /* Password-protected case studies.
     The case study is encrypted (AES-GCM, key from PBKDF2). Without the
     right password the content cannot be read, even in the page source. */
  var gate = document.querySelector('.gate');
  if (gate) {
    var payload = JSON.parse(document.getElementById('locked-data').textContent);
    var key = 'unlock:' + payload.slug;
    var input = gate.querySelector('input');
    var err = gate.querySelector('.err');

    function b64(s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); }
    function unlock(pw) {
      if (!window.crypto || !crypto.subtle) return Promise.reject(new Error('nocrypto'));
      var enc = new TextEncoder();
      return crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveKey'])
        .then(function (base) {
          return crypto.subtle.deriveKey(
            { name: 'PBKDF2', salt: b64(payload.salt), iterations: payload.iter, hash: 'SHA-256' },
            base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
        })
        .then(function (k) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64(payload.iv) }, k, b64(payload.data)); })
        .then(function (buf) { return new TextDecoder().decode(buf); });
    }
    function show(html) {
      var target = document.getElementById('locked-content');
      target.innerHTML = html;
      gate.remove();
      initPage(target);
    }
    function attempt(pw, silent) {
      return unlock(pw).then(function (html) {
        try { sessionStorage.setItem(key, pw); } catch (e) {}
        show(html);
      }).catch(function (e) {
        if (silent) return;
        err.textContent = e && e.message === 'nocrypto'
          ? 'Your browser blocked decryption. Please open the site over https.'
          : 'That password didn’t work. Try again?';
        gate.classList.remove('shake'); void gate.offsetWidth; gate.classList.add('shake');
        input.select();
      });
    }
    gate.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault(); err.textContent = '';
      if (input.value) attempt(input.value, false);
    });
    try { var saved = sessionStorage.getItem(key); if (saved) attempt(saved, true); } catch (e) {}
  }

  initPage(document);
})();

/* Header hides while scrolling down and slides back when scrolling up. */
(function () {
  var last = window.scrollY, ticking = false;
  function update() {
    var y = window.scrollY, b = document.body;
    if (y < 80) b.classList.remove('nav-hidden');
    else if (y > last + 6) b.classList.add('nav-hidden');
    else if (y < last - 6) b.classList.remove('nav-hidden');
    if (Math.abs(y - last) > 6 || y < 80) last = y;
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  document.addEventListener('focusin', function (e) {
    if (e.target.closest && e.target.closest('.pill, .me5')) document.body.classList.remove('nav-hidden');
  });
})();
