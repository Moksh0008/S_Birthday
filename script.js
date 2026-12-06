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
  var stopSky = null;
  var content = window.OPENING_CONTENT || {};
  var stages = $$('.stage');
  var currentStage = 'loading';

  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  /* ---------------------------------------------------------
     1. Opening sequence: loading → welcome → warning →
        envelope → letter → the world itself
     --------------------------------------------------------- */
  function read(path, fallback) {
    var value = path.split('.').reduce(function (acc, key) {
      return acc == null ? undefined : acc[key];
    }, content);
    return typeof value === 'string' && value.trim() ? value : fallback;
  }

  function readList(path) {
    var value = path.split('.').reduce(function (acc, key) {
      return acc == null ? undefined : acc[key];
    }, content);
    return Array.isArray(value) ? value : [];
  }

  /* every screen reads its words from content.js */
  $$('[data-copy]').forEach(function (el) {
    el.textContent = read(el.getAttribute('data-copy'), el.textContent.trim());
  });

  var warningList = $('#warningList');
  if (warningList) {
    readList('warning.items').forEach(function (text) {
      var item = document.createElement('li');
      item.className = 'warning-item';
      item.innerHTML = '<span class="warning-item__mark" aria-hidden="true">&#10023;</span><span></span>';
      item.lastElementChild.textContent = text;
      warningList.appendChild(item);
    });
  }

  var letterLines = $('#letterLines');
  if (letterLines) {
    readList('envelope.letter').forEach(function (text) {
      var line = document.createElement('p');
      line.className = 'letter-sheet__line';
      line.textContent = text;
      letterLines.appendChild(line);
    });
  }

  var loadMs = Number(content.loading && content.loading.duration) || 2400;
  document.documentElement.style.setProperty('--load', loadMs + 'ms');

  function stageOf(name) {
    for (var i = 0; i < stages.length; i++) {
      if (stages[i].getAttribute('data-stage') === name) return stages[i];
    }
    return null;
  }

  function showStage(name) {
    var next = stageOf(name);
    var prev = stageOf(currentStage);
    if (!next || next === prev) return;
    currentStage = name;

    if (prev) {
      prev.classList.remove('is-active');
      prev.classList.add('is-leaving');
      window.setTimeout(function () {
        prev.classList.remove('is-leaving');
        prev.hidden = true;
      }, reduced ? 60 : 620);
    }

    next.hidden = false;
    void next.offsetWidth;
    next.classList.add('is-active');
    next.scrollTop = 0;

    var heading = next.querySelector('.stage__title, .stage__message');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      window.setTimeout(function () { heading.focus({ preventScroll: true }); }, reduced ? 0 : 280);
    }

    if (name === 'warning') animateWarnings();
    if (name === 'letter') animateLetter();
  }

  function animateWarnings() {
    var items = $$('.warning-item');
    var cta = $('#warningCta');
    if (cta) cta.classList.remove('is-in');
    items.forEach(function (item, i) {
      item.classList.remove('is-in');
      window.setTimeout(function () { item.classList.add('is-in'); }, reduced ? 0 : 240 + i * 330);
    });
    if (cta) {
      window.setTimeout(function () { cta.classList.add('is-in'); }, reduced ? 0 : 240 + items.length * 330 + 200);
    }
  }

  function animateLetter() {
    var lines = $$('.letter-sheet__line');
    var cta = $('#enterWorld');
    if (cta) cta.classList.remove('is-in');
    lines.forEach(function (line, i) {
      line.classList.remove('is-in');
      window.setTimeout(function () { line.classList.add('is-in'); }, reduced ? 0 : 140 + i * 300);
    });
    if (cta) {
      window.setTimeout(function () { cta.classList.add('is-in'); }, reduced ? 0 : 140 + lines.length * 300 + 160);
    }
  }

  var welcomeCta = $('#welcomeCta');
  if (welcomeCta) welcomeCta.addEventListener('click', function () { showStage('envelope'); });

  var warningCta = $('#warningCta');
  if (warningCta) warningCta.addEventListener('click', function () { showStage('envelope'); });

  var envelopeBtn = $('#envelopeBtn');
  if (envelopeBtn) {
    envelopeBtn.addEventListener('click', function () {
      if (envelopeBtn.classList.contains('is-open')) return;
      envelopeBtn.classList.add('is-open');
      envelopeBtn.setAttribute('aria-expanded', 'true');
      var rect = envelopeBtn.getBoundingClientRect();
      burstAt(rect.left + rect.width / 2, rect.top + rect.height * 0.45, 60, 0.85);
      chime();
      window.setTimeout(function () { showStage('letter'); }, reduced ? 220 : 1050);
    });
  }

  var enterWorldBtn = $('#enterWorld');
  if (enterWorldBtn) enterWorldBtn.addEventListener('click', finishOpening);

  function finishOpening() {
    if (!entrance || entrance.classList.contains('is-leaving')) return;
    body.classList.remove('is-locked');
    body.classList.add('is-entered');
    entrance.classList.add('is-leaving');
    if (entrance.contains(document.activeElement)) document.activeElement.blur();
    entrance.setAttribute('aria-hidden', 'true');
    window.setTimeout(function () {
      entrance.hidden = true;
      if (stopSky) stopSky();
      var target = document.getElementById('birthday');
      if (target) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      startBirthday();
      burst(0.5, 0.6, 120);
    }, reduced ? 120 : 900);
  }

  /* a short loader, then the welcome */
  window.setTimeout(function () { showStage('welcome'); }, reduced ? 800 : loadMs);

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && currentStage === 'loading') showStage('welcome');
  });

  /* floating hearts */
  (function spawnHearts() {
    var layer = $('#openingHearts');
    if (!layer || reduced) return;
    for (var i = 0; i < 9; i++) {
      var heart = document.createElement('span');
      heart.className = 'heart';
      heart.textContent = '♥';
      heart.style.left = (6 + Math.random() * 88) + '%';
      heart.style.setProperty('--size', (0.55 + Math.random() * 0.85).toFixed(2) + 'rem');
      heart.style.setProperty('--dur', (11 + Math.random() * 8).toFixed(1) + 's');
      heart.style.setProperty('--delay', (-Math.random() * 14).toFixed(1) + 's');
      heart.style.setProperty('--drift', ((Math.random() - 0.5) * 70).toFixed(0) + 'px');
      layer.appendChild(heart);
    }
  })();

  /* ---------------------------------------------------------
     Music — "Photograph" by Ed Sheeran.
     One audio element for the whole page: it starts only on a
     press, pauses in place and resumes from the same second.
     Put the file at /audio/photograph.mp3 (or change
     music.src in content.js) — no autoplay, no substitute.
     --------------------------------------------------------- */
  var musicBtn = $('#musicToggle');
  var musicLabel = $('#musicLabel');
  var musicNote = $('#musicNote');
  var musicAudio = null;
  var musicState = 'idle';
  var musicPlaying = false;
  var musicRequest = 0;
  var chimeCtx = null;

  var musicCopy = {
    idle: read('music.labelOff', 'Play music'),
    loading: read('music.labelLoading', 'Loading\u2026'),
    playing: read('music.labelOn', 'Pause music'),
    paused: read('music.labelOff', 'Play music'),
    error: read('music.labelError', 'No song yet')
  };

  var MUSIC_ERROR = 'No song file yet \u2014 add photograph.mp3 to /audio.';

  function paintMusic(state) {
    musicState = state;
    musicPlaying = state === 'playing';
    if (!musicBtn) return;
    musicBtn.classList.toggle('is-loading', state === 'loading');
    musicBtn.setAttribute('aria-pressed', String(musicPlaying));
    musicBtn.setAttribute('aria-label', musicPlaying ? 'Pause the music' : 'Play Photograph by Ed Sheeran');
    if (musicLabel) musicLabel.textContent = musicCopy[state] || musicCopy.idle;
  }

  var musicNoteTimer = null;

  function showMusicNote(message) {
    if (musicNote) {
      musicNote.textContent = message;
      musicNote.hidden = false;
    }
    paintMusic('error');
    if (musicNoteTimer) window.clearTimeout(musicNoteTimer);
    musicNoteTimer = window.setTimeout(function () {
      if (musicState === 'error') {
        hideMusicNote();
        paintMusic('idle');
      }
    }, 6000);
  }

  function hideMusicNote() {
    if (musicNoteTimer) {
      window.clearTimeout(musicNoteTimer);
      musicNoteTimer = null;
    }
    if (musicNote) musicNote.hidden = true;
  }

  function ensureAudio() {
    if (musicAudio) return musicAudio;

    var src = read('music.src', '');
    if (!src) return null;

    musicAudio = new Audio();
    musicAudio.preload = 'metadata';
    musicAudio.loop = true;
    musicAudio.volume = Math.min(Math.max(Number(content.music && content.music.volume) || 0.5, 0), 1);
    musicAudio.src = src;

    musicAudio.addEventListener('playing', function () {
      if (musicAudio && !musicAudio.paused) {
        hideMusicNote();
        paintMusic('playing');
      }
    });
    musicAudio.addEventListener('waiting', function () {
      if (musicState === 'playing') paintMusic('loading');
    });
    musicAudio.addEventListener('pause', function () {
      if (musicState !== 'error') paintMusic('paused');
    });
    musicAudio.addEventListener('error', function () {
      showMusicNote(MUSIC_ERROR);
    });

    return musicAudio;
  }

  if (musicBtn) {
    musicBtn.addEventListener('click', function () {
      /* a retry after a failed load starts clean */
      if (musicState === 'error' && musicAudio) {
        musicAudio.pause();
        musicAudio.removeAttribute('src');
        musicAudio = null;
        hideMusicNote();
      }

      var audio = ensureAudio();
      if (!audio) {
        showMusicNote(MUSIC_ERROR);
        return;
      }

      if (musicState === 'playing' || musicState === 'loading') {
        musicRequest++;
        audio.pause();
        paintMusic('paused');
        return;
      }

      var token = ++musicRequest;
      paintMusic('loading');

      var attempt = audio.play();
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(function () {
          if (token !== musicRequest) return;
          hideMusicNote();
          paintMusic('playing');
        }).catch(function (err) {
          if (token !== musicRequest) return;
          if (err && (err.name === 'NotAllowedError' || err.name === 'AbortError')) {
            paintMusic('paused');
            return;
          }
          showMusicNote(MUSIC_ERROR);
        });
      } else {
        paintMusic('playing');
      }
    });
  }

  function chime() {
    if (!musicPlaying) return;
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    if (!chimeCtx) chimeCtx = new AC();
    var t = chimeCtx.currentTime;
    [880, 1174.66].forEach(function (freq, i) {
      var when = t + i * 0.09;
      var osc = chimeCtx.createOscillator();
      var gain = chimeCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, when);
      gain.gain.exponentialRampToValueAtTime(0.06, when + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, when + 1.3);
      osc.connect(gain);
      gain.connect(chimeCtx.destination);
      osc.start(when);
      osc.stop(when + 1.4);
    });
  }

  /* starfield behind the entrance */
  (function initSky() {
    var canvas = $('#openingSky');
    if (!canvas) return;
    var ctx = canvas.getContext('2d');
    if (!ctx) return;
    var stars = [];
    var w = 0;
    var h = 0;
    var raf = null;

    function size() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || window.innerWidth;
      h = canvas.clientHeight || window.innerHeight;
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

    stopSky = function () {
      if (raf) { window.cancelAnimationFrame(raf); raf = null; }
    };

    size();
    if (reduced) draw();
    else raf = window.requestAnimationFrame(draw);

    window.addEventListener('resize', function () {
      size();
      if (reduced) draw();
      else if (!raf) raf = window.requestAnimationFrame(draw);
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
     Mobile menu sheet
     --------------------------------------------------------- */
  var navEl = $('#nav');
  var navToggle = $('#navToggle');
  var navScrim = $('#navScrim');

  function setNav(open) {
    if (!navEl || !navToggle) return;
    navEl.classList.toggle('is-open', open);
    navToggle.classList.toggle('is-open', open);
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    body.classList.toggle('nav-open', open);
    if (!navScrim) return;
    if (open) {
      navScrim.hidden = false;
      window.requestAnimationFrame(function () { navScrim.classList.add('is-open'); });
    } else {
      navScrim.classList.remove('is-open');
      window.setTimeout(function () { navScrim.hidden = true; }, 320);
    }
  }

  if (navToggle && navEl) {
    navToggle.addEventListener('click', function () {
      setNav(!navEl.classList.contains('is-open'));
    });
  }
  if (navScrim) navScrim.addEventListener('click', function () { setNav(false); });
  if (navEl) {
    $$('.nav__links a', navEl).forEach(function (link) {
      link.addEventListener('click', function () { setNav(false); });
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') setNav(false);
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

    /* ask the folder which file actually exists (a HEAD check, which stays
       silent) so an empty folder never spams the console with 404s, then
       load only that one file, lazily, and fade it in when it is ready */
    function loadAt(i) {
      if (i >= EXTENSIONS.length) {
        el.setAttribute('data-loaded', '0');
        return;
      }

      var url = PHOTO_DIR + id + '.' + EXTENSIONS[i];

      function show() {
        var img = new Image();
        img.className = 'photo__img';
        img.alt = el.getAttribute('data-alt') || desc;
        img.decoding = 'async';
        img.loading = 'lazy';
        /* a lazy image only starts loading once it is in the page, so it
           goes in first and stays invisible until it has actually loaded */
        img.style.opacity = '0';
        frame.appendChild(img);
        img.addEventListener('load', function () {
          img.style.opacity = '';
          frame.classList.add('is-filled');
          el.setAttribute('data-loaded', '1');
          el.setAttribute('data-src', url);
        });
        img.addEventListener('error', function () {
          if (img.parentNode) img.parentNode.removeChild(img);
          loadAt(i + 1);
        });
        img.src = url;
      }

      if (typeof fetch === 'function' && location.protocol !== 'file:') {
        fetch(url, { method: 'HEAD' }).then(function (res) {
          if (res && res.ok) show();
          else loadAt(i + 1);
        }).catch(function () {
          loadAt(i + 1);
        });
        return;
      }

      show();
    }

    loadAt(0);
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
     6. The birthday cake
     --------------------------------------------------------- */
  var candleWrap = $('#candles');
  var cakeStage = $('#cakeStage');
  var wishMessage = $('#wishMessage');
  var relight = $('#relight');
  var blowBtn = $('#blowCandles');

  function candles() { return $$('.candle', candleWrap); }

  if (candleWrap) {
    for (var c = 0; c < 5; c++) {
      (function (n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'candle';
        b.setAttribute('aria-label', 'Candle ' + (n + 1) + ' of 5 — tap to blow it out');
        b.innerHTML = '<span class="candle__flame"></span>';
        b.addEventListener('click', function () { blowOut(b); });
        candleWrap.appendChild(b);
      })(c);
    }
  }

  function smokeAt(rect) {
    if (!cakeStage || reduced) return;
    var host = cakeStage.getBoundingClientRect();
    for (var i = 0; i < 4; i++) {
      (function (n) {
        var puff = document.createElement('span');
        puff.className = 'smoke';
        puff.style.left = (rect.left - host.left + rect.width / 2 - 5) + 'px';
        puff.style.bottom = (host.bottom - rect.top + 6) + 'px';
        puff.style.setProperty('--sx', ((Math.random() - 0.5) * 30).toFixed(0) + 'px');
        puff.style.setProperty('--sd', (1.3 + Math.random() * 0.9).toFixed(1) + 's');
        cakeStage.appendChild(puff);
        window.setTimeout(function () {
          if (puff.parentNode) puff.parentNode.removeChild(puff);
        }, 2600 + n * 120);
      })(i);
    }
  }

  function showWish() {
    if (!wishMessage) return;
    wishMessage.hidden = false;
    void wishMessage.offsetWidth;
    wishMessage.classList.add('is-shown');
    if (blowBtn) blowBtn.disabled = true;
    if (relight) relight.hidden = false;
  }

  function blowOut(btn) {
    if (!btn || btn.classList.contains('is-out')) return;
    btn.classList.add('is-out');
    btn.setAttribute('aria-label', 'Candle blown out');
    var rect = btn.getBoundingClientRect();
    smokeAt(rect);
    burstAt(rect.left + rect.width / 2, rect.top + 4, 9, 0.4);

    var all = candles();
    var out = all.filter(function (el) { return el.classList.contains('is-out'); }).length;
    if (all.length && out === all.length) {
      showWish();
      burst(0.5, 0.55, 150);
      chime();
    }
  }

  if (blowBtn) {
    blowBtn.addEventListener('click', function () {
      if (blowBtn.disabled) return;
      var all = candles();
      if (!all.length) return;
      blowBtn.disabled = true;
      all.forEach(function (el, i) {
        window.setTimeout(function () { blowOut(el); }, reduced ? 40 * i : 220 * i);
      });
    });
  }

  if (relight) {
    relight.addEventListener('click', function () {
      candles().forEach(function (el, i) {
        el.classList.remove('is-out');
        el.setAttribute('aria-label', 'Candle ' + (i + 1) + ' of 5 — tap to blow it out');
      });
      if (wishMessage) {
        wishMessage.classList.remove('is-shown');
        wishMessage.hidden = true;
      }
      if (blowBtn) blowBtn.disabled = false;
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

  /* why i love you — one line at a time */
  var loveItems = $$('.love');

  loveItems.forEach(function (item) {
    var head = item.querySelector('.love__head');
    if (!head) return;
    head.addEventListener('click', function () {
      var open = !item.classList.contains('is-open');
      loveItems.forEach(function (other) {
        if (other !== item) {
          other.classList.remove('is-open');
          var otherHead = other.querySelector('.love__head');
          if (otherHead) otherHead.setAttribute('aria-expanded', 'false');
        }
      });
      item.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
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
     7b. Five years of us — tap a year, open a memory
     --------------------------------------------------------- */
  var memories = $$('.memory');

  function closeMemory(card) {
    card.classList.remove('is-open');
    var btn = card.querySelector('.memory__toggle');
    var panel = card.querySelector('.memory__panel');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    if (panel) {
      window.setTimeout(function () {
        if (!card.classList.contains('is-open')) panel.hidden = true;
      }, reduced ? 20 : 420);
    }
  }

  memories.forEach(function (card) {
    var btn = card.querySelector('.memory__toggle');
    var panel = card.querySelector('.memory__panel');
    if (!btn || !panel) return;

    btn.addEventListener('click', function () {
      var open = !card.classList.contains('is-open');

      memories.forEach(function (other) {
        if (other !== card && other.classList.contains('is-open')) closeMemory(other);
      });

      if (!open) {
        closeMemory(card);
        return;
      }

      panel.hidden = false;
      void panel.offsetHeight;
      card.classList.add('is-open');
      btn.setAttribute('aria-expanded', 'true');

      if (!reduced) {
        var rect = card.getBoundingClientRect();
        burstAt(rect.left + rect.width / 2, rect.top + 42, 20, 0.5);
      }

      window.setTimeout(function () {
        card.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }, reduced ? 0 : 140);
    });
  });

  /* the days counter — edit data-days on #fiveDays to change it */
  var daysEl = $('#fiveDays');
  if (daysEl) {
    var daysTarget = parseInt(daysEl.getAttribute('data-days'), 10) || 1825;
    var paintDays = function (n) { daysEl.textContent = n.toLocaleString('en-US'); };

    if (reduced || !('IntersectionObserver' in window)) {
      paintDays(daysTarget);
    } else {
      paintDays(0);
      var daysSeen = false;
      var daysObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting || daysSeen) return;
          daysSeen = true;
          var startedAt = null;
          var tick = function (ts) {
            if (startedAt === null) startedAt = ts;
            var progress = Math.min((ts - startedAt) / 1200, 1);
            var eased = 1 - Math.pow(1 - progress, 3);
            paintDays(Math.round(daysTarget * eased));
            if (progress < 1) window.requestAnimationFrame(tick);
          };
          window.requestAnimationFrame(tick);
          /* if frames are paused (busy tab, hidden tab), land on the real number */
          window.setTimeout(function () { paintDays(daysTarget); }, 1400);
          daysObserver.disconnect();
        });
      }, { threshold: 0.4 });
      daysObserver.observe(daysEl);
    }
  }

  /* ---------------------------------------------------------
     8. Letter
     --------------------------------------------------------- */
  var openLetter = $('#openLetter');
  var letterBody = $('#letterBody');

  if (openLetter && letterBody) {
    openLetter.addEventListener('click', function () {
      var isOpen = openLetter.getAttribute('aria-expanded') === 'true';
      openLetter.setAttribute('aria-expanded', String(!isOpen));
      openLetter.textContent = isOpen ? 'Open it' : 'Fold it up';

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
     8b. ALAGEY — our own word for I love you
     --------------------------------------------------------- */
  var alageyBtn = $('#alageyBtn');
  var alageyReveal = $('#alageyReveal');

  if (alageyBtn && alageyReveal) {
    alageyBtn.addEventListener('click', function () {
      var isOpen = alageyBtn.getAttribute('aria-expanded') === 'true';

      if (isOpen) {
        alageyBtn.setAttribute('aria-expanded', 'false');
        alageyReveal.classList.remove('is-shown');
        window.setTimeout(function () {
          if (alageyBtn.getAttribute('aria-expanded') !== 'true') alageyReveal.hidden = true;
        }, 300);
        return;
      }

      alageyBtn.setAttribute('aria-expanded', 'true');
      alageyReveal.hidden = false;
      window.requestAnimationFrame(function () { alageyReveal.classList.add('is-shown'); });

      var rect = alageyBtn.getBoundingClientRect();
      burstAt(rect.left + rect.width / 2, rect.top, 26, 0.6);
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
     Birthday arrival
     --------------------------------------------------------- */
  var bdayIntro = document.getElementById('birthday');
  if (bdayIntro) bdayIntro.classList.add('is-armed');

  function startBirthday() {
    if (!bdayIntro || bdayIntro.classList.contains('is-live')) return;
    window.setTimeout(function () {
      bdayIntro.classList.add('is-live');
      if (!reduced) burst(0.5, 0.32, 85);
    }, reduced ? 0 : 340);
  }

  /* ---------------------------------------------------------
     The gift box
     --------------------------------------------------------- */
  var giftBox = $('#giftBox');
  var giftMessage = $('#giftMessage');

  if (giftBox) {
    giftBox.addEventListener('click', function () {
      if (giftBox.classList.contains('is-open')) return;
      giftBox.classList.add('is-open');
      giftBox.setAttribute('aria-expanded', 'true');
      var rect = giftBox.getBoundingClientRect();
      burstAt(rect.left + rect.width / 2, rect.top + rect.height * 0.24, 70, 0.85);
      chime();
      if (giftMessage) {
        giftMessage.hidden = false;
        void giftMessage.offsetWidth;
        giftMessage.classList.add('is-shown');
      }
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
