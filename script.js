/* =========================================================
   A LITTLE WORLD CALLED US — interactions
   Vanilla JS only. No dependencies, no build step.
   ---------------------------------------------------------
   Photo placeholders: every element with [data-photo="picN"]
   looks for assets/photos/picN.jpg (then .jpeg, .png, .webp).
   If the file is there it appears; if not, a styled
   placeholder stays. Nothing ever renders broken.
   ========================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  var body = document.body;

  /* ---------------------------------------------------------
     1. Entrance
     --------------------------------------------------------- */
  var entrance = $('#entrance');
  var enterBtn = $('#enterBtn');

  function enterWorld() {
    if (!entrance || entrance.classList.contains('is-leaving')) return;
    body.classList.remove('is-locked');
    body.classList.add('is-entered');
    entrance.classList.add('is-leaving');
    entrance.setAttribute('aria-hidden', 'true');
    window.setTimeout(function () {
      entrance.hidden = true;
      var top = document.getElementById('top');
      if (top) top.focus({ preventScroll: true });
      burst(0.5, 0.62, 90);
    }, reduced ? 150 : 900);
  }

  if (enterBtn) enterBtn.addEventListener('click', enterWorld);

  /* starfield behind the entrance */
  (function initSky() {
    var canvas = $('#entranceSky');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var stars = [];
    var w = 0;
    var h = 0;
    var raf = null;

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = [];
      var count = Math.min(140, Math.round((w * h) / 12000));
      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.3 + 0.3,
          a: Math.random() * Math.PI,
          s: Math.random() * 0.018 + 0.004
        });
      }
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < stars.length; i++) {
        var st = stars[i];
        st.a += st.s;
        var alpha = 0.28 + Math.abs(Math.sin(st.a)) * 0.6;
        ctx.beginPath();
        ctx.fillStyle = 'rgba(240, 223, 190,' + alpha.toFixed(3) + ')';
        ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!reduced) raf = window.requestAnimationFrame(draw);
      else raf = null;
    }

    size();
    if (reduced) draw();
    else raf = window.requestAnimationFrame(draw);

    window.addEventListener('resize', function () {
      size();
      if (reduced) draw();
      else if (!raf) raf = window.requestAnimationFrame(draw);
    });

    window.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') enterWorld();
    });
  })();

  /* ---------------------------------------------------------
     2. Progress bar + active nav link
     --------------------------------------------------------- */
  var progressBar = $('#progressBar');

  function onScroll() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - window.innerHeight;
    var pct = max > 0 ? window.scrollY / max : 0;
    if (progressBar) progressBar.style.transform = 'scaleX(' + Math.min(Math.max(pct, 0), 1).toFixed(4) + ')';
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var navLinks = $$('.nav__links a');
  var sections = $$('main section[id]');
  if (sections.length && navLinks.length && 'IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        navLinks.forEach(function (link) {
          link.classList.toggle('is-active', link.getAttribute('href') === '#' + entry.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sections.forEach(function (s) { navObserver.observe(s); });
  }

  $$('[data-scroll]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = $(btn.getAttribute('data-scroll'));
      if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    });
  });

  /* ---------------------------------------------------------
     3. Scroll reveals
     --------------------------------------------------------- */
  var revealItems = $$('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealItems.forEach(function (el, i) {
      if (!el.style.getPropertyValue('--i')) el.style.setProperty('--i', String(i % 4));
      revealObserver.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* ---------------------------------------------------------
     4. Photo placeholders
     --------------------------------------------------------- */
  var PHOTO_DIR = 'assets/photos/';
  var EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

  function mountPhoto(el) {
    var id = el.getAttribute('data-photo');
    if (!id || el.getAttribute('data-mounted') === '1') return;
    el.setAttribute('data-mounted', '1');

    var target = el.querySelector('[data-photo-slot]') || el;
    var ratio = el.getAttribute('data-ratio') || '4:5';
    var mood = el.getAttribute('data-mood') || 'Romantic';
    var desc = el.getAttribute('data-desc') || 'Add ' + id + ' here.';

    var frame = document.createElement('div');
    frame.className = 'photo__frame';
    frame.style.aspectRatio = ratio.replace(':', ' / ');
    frame.innerHTML =
      '<span class="photo__badge">' + id + '</span>' +
      '<span class="photo__placeholder">' +
        '<span class="photo__desc">' + desc + '</span>' +
        '<span class="photo__meta">' + mood + ' &middot; ' + ratio + '</span>' +
      '</span>';
    target.appendChild(frame);

    (function tryLoad(i) {
      if (i >= EXTENSIONS.length) {
        el.setAttribute('data-loaded', '0');
        return;
      }
      var img = new Image();
      img.className = 'photo__img';
      img.alt = el.getAttribute('data-alt') || desc;
      img.decoding = 'async';
      img.loading = 'lazy';
      img.addEventListener('load', function () {
        frame.appendChild(img);
        frame.classList.add('is-filled');
        el.setAttribute('data-loaded', '1');
        el.setAttribute('data-src', img.getAttribute('src') || '');
      });
      img.addEventListener('error', function () { tryLoad(i + 1); });
      img.src = PHOTO_DIR + id + '.' + EXTENSIONS[i];
    })(0);
  }

  $$('[data-photo]').forEach(mountPhoto);
  var photos = $$('[data-photo]');

  /* ---------------------------------------------------------
     5. Lightbox
     --------------------------------------------------------- */
  var lightbox = $('#lightbox');
  var lbMedia = $('#lightboxMedia');
  var lbTitle = $('#lightboxTitle');
  var lbDesc = $('#lightboxDesc');
  var lbHint = $('#lightboxHint');
  var lbClose = $('#lightboxClose');
  var lbPrev = $('#lightboxPrev');
  var lbNext = $('#lightboxNext');
  var lbIndex = 0;
  var lbLastFocus = null;

  function openLightbox(index) {
    if (!lightbox || !photos.length) return;
    lbIndex = (index + photos.length) % photos.length;
    var el = photos[lbIndex];
    var id = el.getAttribute('data-photo');
    var desc = el.getAttribute('data-desc') || '';
    var ratio = el.getAttribute('data-ratio') || '4:5';
    var mood = el.getAttribute('data-mood') || 'Romantic';

    lbMedia.innerHTML = '';
    if (el.getAttribute('data-loaded') === '1') {
      var img = new Image();
      img.className = 'lightbox__img';
      img.src = el.getAttribute('data-src');
      img.alt = el.getAttribute('data-alt') || desc;
      lbMedia.appendChild(img);
      lbHint.textContent = '';
    } else {
      var ph = document.createElement('div');
      ph.className = 'lightbox__placeholder';
      ph.innerHTML =
        '<span>' + id + '</span>' +
        '<p>' + desc + '</p>' +
        '<p class="lightbox__hint">' + mood + ' &middot; ' + ratio + '</p>';
      lbMedia.appendChild(ph);
      lbHint.textContent = 'Placeholder — save a photo as ' + id + '.jpg in assets/photos/ and it shows up here.';
    }

    lbTitle.textContent = id;
    lbDesc.textContent = desc;
    lbLastFocus = document.activeElement;
    lightbox.hidden = false;
    body.classList.add('lb-open');
    window.requestAnimationFrame(function () { lightbox.classList.add('is-open'); });
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-open');
    body.classList.remove('lb-open');
    window.setTimeout(function () {
      lightbox.hidden = true;
      lbMedia.innerHTML = '';
    }, 320);
    if (lbLastFocus && lbLastFocus.focus) lbLastFocus.focus();
  }

  document.addEventListener('click', function (e) {
    var hit = e.target.closest ? e.target.closest('[data-photo]') : null;
    if (!hit || hit.closest('#lightbox')) return;
    var i = photos.indexOf(hit);
    if (i > -1) openLightbox(i);
  });

  if (lbClose) lbClose.addEventListener('click', closeLightbox);
  if (lbPrev) lbPrev.addEventListener('click', function () { openLightbox(lbIndex - 1); });
  if (lbNext) lbNext.addEventListener('click', function () { openLightbox(lbIndex + 1); });
  if (lightbox) {
    lightbox.addEventListener('click', function (e) {
      if (e.target === lightbox) closeLightbox();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (!lightbox || lightbox.hidden) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
  });

  /* ---------------------------------------------------------
     6. Cake
     --------------------------------------------------------- */
  var candleWrap = $('#candles');
  var wishMessage = $('#wishMessage');
  var relight = $('#relight');

  if (candleWrap) {
    for (var c = 0; c < 5; c++) {
      (function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'candle';
        b.setAttribute('aria-label', 'Candle ' + (n + 1) + ' — tap to blow it out');
        b.innerHTML = '<span class="candle__flame"></span>';
        b.addEventListener('click', function () { blowOut(b); });
        candleWrap.appendChild(b);
      })(c);
    }
  }

  function blowOut(btn) {
    if (btn.classList.contains('is-out')) return;
    btn.classList.add('is-out');
    btn.setAttribute('aria-label', 'Candle blown out');
    var rect = btn.getBoundingClientRect();
    burstAt(rect.left + rect.width / 2, rect.top + 4, 8, 0.42);

    var all = $$('.candle', candleWrap);
    var out = all.filter(function (el) { return el.classList.contains('is-out'); }).length;

    if (out === all.length && wishMessage) {
      wishMessage.textContent = 'All five out. Wish locked in. Do not tell me what it was — I already know you wished for more of me.';
      wishMessage.classList.add('is-shown');
      if (relight) relight.hidden = false;
      burst(0.5, 0.55, 130);
    }
  }

  if (relight) {
    relight.addEventListener('click', function () {
      $$('.candle', candleWrap).forEach(function (el, i) {
        el.classList.remove('is-out');
        el.setAttribute('aria-label', 'Candle ' + (i + 1) + ' — tap to blow it out');
      });
      if (wishMessage) {
        wishMessage.classList.remove('is-shown');
        wishMessage.textContent = '';
      }
      relight.hidden = true;
    });
  }

  /* ---------------------------------------------------------
     7. Roasts + notes
     --------------------------------------------------------- */
  $$('.roast').forEach(function (card) {
    card.addEventListener('click', function () {
      var open = card.classList.toggle('is-open');
      card.setAttribute('aria-expanded', String(open));
    });
  });

  $$('.note').forEach(function (note) {
    note.addEventListener('click', function () {
      var open = note.classList.toggle('is-open');
      note.setAttribute('aria-expanded', String(open));
      if (open) {
        var rect = note.getBoundingClientRect();
        burstAt(rect.left + rect.width / 2, rect.top + rect.height / 2, 14, 0.5);
      }
    });
  });

  /* ---------------------------------------------------------
     8. Letter
     --------------------------------------------------------- */
  var openLetter = $('#openLetter');
  var letterBody = $('#letterBody');

  if (openLetter && letterBody) {
    openLetter.addEventListener('click', function () {
      var isOpen = openLetter.getAttribute('aria-expanded') === 'true';
      openLetter.setAttribute('aria-expanded', String(!isOpen));
      openLetter.textContent = isOpen ? 'Open the letter' : 'Fold it back up';

      if (isOpen) {
        letterBody.classList.remove('is-open');
        window.setTimeout(function () { letterBody.hidden = true; }, 250);
      } else {
        letterBody.hidden = false;
        window.requestAnimationFrame(function () { letterBody.classList.add('is-open'); });
        letterBody.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
        burst(0.5, 0.45, 50);
      }
    });
  }

  /* ---------------------------------------------------------
     9. Footer secret
     --------------------------------------------------------- */
  var secretHeart = $('#secretHeart');
  var secretText = $('#secretText');

  if (secretHeart && secretText) {
    secretHeart.addEventListener('click', function () {
      secretText.hidden = false;
      window.requestAnimationFrame(function () { secretText.classList.add('is-shown'); });
      var rect = secretHeart.getBoundingClientRect();
      burstAt(rect.left + rect.width / 2, rect.top, 40, 0.8);
    });
  }

  /* ---------------------------------------------------------
     10. Gentle parallax on the hero decorations
     --------------------------------------------------------- */
  var decor = $('.hero__decor');
  if (decor && !reduced) {
    window.addEventListener('pointermove', function (e) {
      var x = e.clientX / window.innerWidth - 0.5;
      var y = e.clientY / window.innerHeight - 0.5;
      decor.style.setProperty('--mx', (x * 26).toFixed(1) + 'px');
      decor.style.setProperty('--my', (y * 20).toFixed(1) + 'px');
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     11. Confetti
     --------------------------------------------------------- */
  var canvas = $('#confetti');
  var cctx = canvas ? canvas.getContext('2d') : null;
  var bits = [];
  var confettiRaf = null;
  var COLORS = ['#c9465f', '#d3a34c', '#e8c98c', '#cfc2de', '#f7d9dd', '#f0b7c2'];

  function sizeConfetti() {
    if (!canvas || !cctx) return;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    cctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  if (canvas && cctx) {
    sizeConfetti();
    window.addEventListener('resize', sizeConfetti);
  }

  function burstAt(cx, cy, count, power) {
    if (!cctx || reduced) return;
    var strength = power || 1;
    for (var i = 0; i < count; i++) {
      bits.push({
        x: cx,
        y: cy,
        vx: (Math.random() - 0.5) * 13 * strength,
        vy: (Math.random() - 1.1) * 11 * strength,
        g: 0.22 + Math.random() * 0.16,
        w: 4 + Math.random() * 6,
        h: 6 + Math.random() * 8,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.32,
        life: 1,
        color: COLORS[Math.floor(Math.random() * COLORS.length)]
      });
    }
    if (!confettiRaf) confettiRaf = window.requestAnimationFrame(tick);
  }

  function burst(xRatio, yRatio, count) {
    burstAt(window.innerWidth * (xRatio || 0.5), window.innerHeight * (yRatio || 0.5), count, 1);
  }

  function tick() {
    cctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    for (var i = bits.length - 1; i >= 0; i--) {
      var p = bits[i];
      p.vy += p.g;
      p.vx *= 0.995;
      p.x += p.vx;
      p.y += p.vy;
      p.rot += p.vr;
      p.life -= 0.005;

      if (p.life <= 0 || p.y > window.innerHeight + 60) {
        bits.splice(i, 1);
        continue;
      }

      cctx.save();
      cctx.translate(p.x, p.y);
      cctx.rotate(p.rot);
      cctx.globalAlpha = Math.max(p.life, 0);
      cctx.fillStyle = p.color;
      cctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      cctx.restore();
    }

    if (bits.length) {
      confettiRaf = window.requestAnimationFrame(tick);
    } else {
      confettiRaf = null;
      cctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }
})();
