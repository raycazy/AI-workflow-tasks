/*
  YAMU site v2: "The Audit File" (December 2026)
  Loaded with defer after the local vendor files:
    gsap.min.js, ScrollTrigger.min.js, SplitText.min.js (GSAP 3.13.0), lenis.min.js (1.1.22)

  The page is complete and readable without this file. Everything here is
  progressive: the header and menu work without GSAP, and every animation is
  created inside gsap.matchMedia() under prefers-reduced-motion: no-preference,
  so reduced motion gets the static page. Only transform and opacity are
  animated, apart from SVG stroke-dashoffset.

  1. Header (hide on scroll down, show on scroll up, tone follows the section)
  2. Mobile menu
  3. Motion: hero intro, heading reveals, statement scrub, marker, audit
     diagram pin, lights off, symptom shelf pin, ruled rows, photos, counters,
     magnetic buttons, pointer dot grid, smooth scroll
*/
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  window.YAMU = { version: 2 };

  var state = { lenis: null, menuOpen: false };
  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* 1. Header ---------------------------------------------------------- */
  function initHeader() {
    var header = $('[data-y-header]');
    if (!header) return;
    var hasHero = !!$('[data-hero]');
    var inks = $$('[data-tone="ink"]');
    var defaultInk = header.getAttribute('data-tone-default') === 'ink';
    var lights = $('.p-lights');
    var lastY = window.scrollY;
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 4);
      header.classList.toggle('is-top', hasHero && y < 8);
      /* the header stays visible at all times (Bhaskar, Dec 22) */
      header.classList.remove('is-hidden');
      lastY = y;
      /* tone follows whatever sits under the header: an ink section, or the lights off layer */
      var ink = defaultInk && !inks.length;
      var under = doc.elementsFromPoint ? doc.elementsFromPoint(window.innerWidth / 2, 32) : [];
      for (var i = 0; i < under.length; i++) {
        var el = under[i];
        if (header.contains(el) || el === lights) continue;
        if (el.closest('[data-tone="ink"]')) { ink = true; break; }
        if (el.closest('main, footer')) { ink = !!(lights && el.closest('.is-lights') && parseFloat(lights.style.opacity || '0') > 0.5); break; }
      }
      header.classList.toggle('y-ink', ink);
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    header.addEventListener('focusin', function () { header.classList.remove('is-hidden'); });
    state.updateHeader = update;
    update();
  }

  /* 2. Mobile menu ----------------------------------------------------- */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])';
  function initMenu(toggle) {
    var menu = doc.getElementById(toggle.getAttribute('aria-controls'));
    if (!menu) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var closeTimer = null;
    function focusables() {
      return $$(FOCUSABLE, menu).filter(function (el) { return el.offsetParent !== null || el === doc.activeElement; });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function open() {
      if (state.menuOpen) return;
      state.menuOpen = true;
      window.clearTimeout(closeTimer);
      menu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('y-lock');
      if (state.lenis) state.lenis.stop();
      window.requestAnimationFrame(function () {
        menu.classList.add('is-open');
        var f = focusables();
        if (f.length) f[0].focus();
      });
      doc.addEventListener('keydown', onKey);
    }
    function close(returnFocus) {
      if (!state.menuOpen) return;
      state.menuOpen = false;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('y-lock');
      if (state.lenis) state.lenis.start();
      doc.removeEventListener('keydown', onKey);
      closeTimer = window.setTimeout(function () { menu.hidden = true; }, reduce.matches ? 0 : 280);
      if (returnFocus) toggle.focus();
    }
    toggle.addEventListener('click', function () { state.menuOpen ? close(true) : open(); });
    menu.addEventListener('click', function (e) {
      var t = e.target.closest('[data-y-menu-close], a[href]');
      if (t) close(t.hasAttribute('data-y-menu-close'));
    });
    window.addEventListener('resize', function () {
      if (state.menuOpen && toggle.offsetParent === null) close(false);
    });
  }

  /* 2b. Stepped application (Apply). Static: no network calls, the last button is inert. */
  function initSteps(form) {
    var steps = $$('[data-step]', form);
    if (!steps.length) return;
    var total = steps.length, cur = 0, lastKey = '', lastKeyAt = 0;
    var count = $('[data-step-count]', form), bars = $$('[data-step-bar] i', form), live = $('[data-step-live]', form);
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    function pad(n) { return (n < 10 ? '0' : '') + n; }
    function go(i, focus) {
      cur = Math.max(0, Math.min(total - 1, i));
      steps.forEach(function (s, k) { s.hidden = k !== cur; });
      if (count) count.textContent = pad(cur + 1) + ' / ' + pad(total);
      bars.forEach(function (b, k) { b.classList.toggle('is-on', k <= cur); });
      if (focus) {
        if (live) live.textContent = 'Question ' + (cur + 1) + ' of ' + total;
        var q = $('.p-qstep__q', steps[cur]);
        if (q) q.focus({ preventScroll: true });
        var top = form.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.6) {
          var y = window.scrollY + top - 96;
          if (state.lenis) state.lenis.scrollTo(y, { duration: reduce.matches ? 0 : 0.8 }); else window.scrollTo(0, y);
        }
      }
    }
    function next() {
      var step = steps[cur];
      var req = $('[data-required]', step);
      if (req && !req.value.trim()) { req.setAttribute('aria-invalid', 'true'); req.focus(); return; }
      if (req) req.removeAttribute('aria-invalid');
      if (cur < total - 1) go(cur + 1, true);
    }
    form.classList.add('is-stepped');
    form.addEventListener('keydown', function (e) {
      lastKey = e.key; lastKeyAt = Date.now();
      if (e.key === 'Enter' && e.target.type === 'radio') {
        e.preventDefault();
        if (e.target.checked || $('input[type="radio"]:checked', steps[cur])) next();
      }
    });
    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type !== 'radio') return;
      /* arrow keys only move the selection; a click, a tap or Space picks the answer and moves on */
      if (/^Arrow/.test(lastKey) && Date.now() - lastKeyAt < 400) return;
      window.setTimeout(next, reduce.matches ? 0 : 260);
    });
    /* after Back, clicking the answer that is already chosen also moves on */
    var wasChecked = null;
    form.addEventListener('pointerdown', function (e) {
      var r = e.target.closest('.y-choice');
      var input = r && $('input[type="radio"]', r);
      wasChecked = input && input.checked ? input : null;
    });
    form.addEventListener('click', function (e) {
      if (e.target.type === 'radio' && wasChecked === e.target) { wasChecked = null; window.setTimeout(next, reduce.matches ? 0 : 160); return; }
      var t = e.target.closest('[data-back], [data-next]');
      if (!t) return;
      if (t.hasAttribute('data-back')) go(cur - 1, true); else next();
    });
    form.addEventListener('input', function (e) { if (e.target.hasAttribute('data-required')) e.target.removeAttribute('aria-invalid'); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur < total - 1) next();
    });
    go(0, false);
  }

  /* 2b2. Services cover: each line stops before the title, so no line touches the letterforms */
  function initSdiag() {
    var box = $('[data-sdiag]');
    if (!box) return;
    var title = $('.p-sdiag__title', box), paths = $$('path[data-from]', box);
    function fit() {
      var b = box.getBoundingClientRect(), t = title.getBoundingClientRect();
      if (!b.width || !b.height) return;
      var pad = 22;
      var zx = [(t.left - b.left - pad) / b.width * 1000, (t.right - b.left + pad) / b.width * 1000];
      var zy = [(t.top - b.top - pad) / b.height * 560, (t.bottom - b.top + pad) / b.height * 560];
      var cx = (zx[0] + zx[1]) / 2, cy = (zy[0] + zy[1]) / 2;
      paths.forEach(function (p) {
        var f = p.getAttribute('data-from').split(' ').map(parseFloat), x = f[0], y = f[1];
        var ts = [];
        if (x !== cx) ts.push(((x < cx ? zx[0] : zx[1]) - x) / (cx - x));
        if (y !== cy) ts.push(((y < cy ? zy[0] : zy[1]) - y) / (cy - y));
        var tt = Math.max.apply(null, ts.filter(function (v) { return v >= 0 && v <= 1; }).concat([0]));
        p.setAttribute('d', 'M' + x + ' ' + y + ' L' + (x + (cx - x) * tt).toFixed(1) + ' ' + (y + (cy - y) * tt).toFixed(1));
      });
    }
    fit();
    if (doc.fonts) doc.fonts.ready.then(fit);
    window.addEventListener('resize', fit);
  }

  /* 2c. Client videos: one stage, a ruled index; no autoplay, the previous clip pauses */
  function initVoices(section) {
    var panels = $$('[data-voice-panel]', section), links = $$('[data-voice]', section);
    if (!panels.length) return;
    section.classList.add('is-live');
    panels.forEach(function (panel) {
      var v = $('video', panel), play = $('[data-voice-play]', panel);
      if (!v || !play) return;
      v.removeAttribute('controls');
      play.hidden = false;
      play.addEventListener('click', function () {
        play.hidden = true;
        v.setAttribute('controls', '');
        var pr = v.play();
        if (pr && pr.catch) pr.catch(function () {});
        v.focus();
      });
    });
    function show(i, focus) {
      panels.forEach(function (panel, k) {
        var v = $('video', panel);
        if (k !== i && v && !v.paused) v.pause();
        panel.hidden = k !== i;
        /* the poster attribute is set only once a clip is on the stage, so the other posters stay lazy */
        if (focus && k === i && v && !v.poster && v.getAttribute('data-poster')) v.poster = v.getAttribute('data-poster');
        /* captions load only for the clip on the stage */
        var tr = k === i && $('track[data-src]', panel);
        if (tr) { tr.src = tr.getAttribute('data-src'); tr.removeAttribute('data-src'); }
      });
      links.forEach(function (a, k) { if (k === i) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (focus) { var b = $('[data-voice-play]', panels[i]); if (b && !b.hidden) b.focus({ preventScroll: true }); else $('video', panels[i]).focus({ preventScroll: true }); }
    }
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        show(i, true);
        var r = section.querySelector('.p-voices__stage').getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) {
          var y = window.scrollY + r.top - 96;
          if (state.lenis) state.lenis.scrollTo(y, { duration: 0.8 }); else window.scrollTo(0, y);
        }
      });
    });
    show(0, false);
  }

  /* 2d. Silent loops (Team): play only while in view, never with reduced motion; the poster image shows otherwise */
  function initLoops() {
    var loops = $$('[data-loop] video');
    if (!loops.length || !('IntersectionObserver' in window)) return;
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        var v = en.target;
        if (en.isIntersecting && !reduce.matches) { var pr = v.play(); if (pr && pr.catch) pr.catch(function () {}); }
        else if (!v.paused) v.pause();
      });
    }, { threshold: 0.35 });
    loops.forEach(function (v) { io.observe(v); });
    reduce.addEventListener && reduce.addEventListener('change', function () { if (reduce.matches) loops.forEach(function (v) { v.pause(); }); });
  }

  /* 3. Motion ---------------------------------------------------------- */
  function initMotion() {
    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger, SplitText = window.SplitText;
    if (!gsap || !ScrollTrigger || !SplitText) {
      root.classList.remove('y-intro');
      return;
    }
    gsap.registerPlugin(ScrollTrigger, SplitText);

    var mm = gsap.matchMedia();
    var failed = null;
    mm.add({
      motion: '(prefers-reduced-motion: no-preference)',
      desk: '(min-width: 1024px) and (min-height: 700px)',
      fine: '(hover: hover) and (pointer: fine)'
    }, function (ctx) {
      var c = ctx.conditions;
      if (!c.motion) {
        root.classList.remove('y-intro', 'y-motion');
        return;
      }
      root.classList.add('y-motion');
      var undo = [];
      try {
      function on(el, type, fn, opts) { el.addEventListener(type, fn, opts); undo.push(function () { el.removeEventListener(type, fn, opts); }); }
      function addClass(el, cls) { if (!el) return; el.classList.add(cls); undo.push(function () { el.classList.remove(cls); }); }

      /* Pins first (top to bottom), so every later trigger measures with the pin spacing in place */
      var auditTl = setupAudit(c, addClass);
      var shelf = setupShelf(c, addClass);
      setupLights(addClass);

      setupIntro(c);
      setupSplits();
      setupReveals();
      setupScrub();
      setupMarker();
      setupRows();
      setupPhotos(c);
      setupCounters(undo);
      setupMisc();
      if (c.fine) {
        setupMagnetic(on);
        setupSpots(on);
        setupLenis(on, undo);
      }

      doc.fonts && doc.fonts.ready.then(function () { ScrollTrigger.refresh(); });
      on(window, 'load', function () { ScrollTrigger.refresh(); });
      } catch (err) {
        failed = err;
        undo.forEach(function (fn) { fn(); });
        root.classList.remove('y-intro', 'y-motion');
        return;
      }

      return function () {
        undo.forEach(function (fn) { fn(); });
        root.classList.remove('y-motion');
      };
    });
    if (failed) {
      mm.revert();
      root.classList.remove('y-intro', 'y-motion');
      if (window.console) console.warn('YAMU motion off:', failed);
    }

    /* 3.1 Intro: the hero lines rise from a mask. The CSS hold keeps the
       hero hidden for at most 0.45s; if this runs later, the hero is already
       on screen and stays put. */
    function setupIntro(c) {
      var h1 = $('[data-split="hero"]');
      var holding = !!h1 && window.getComputedStyle(h1).opacity === '0';
      if (!holding) { root.classList.remove('y-intro'); return; }
      SplitText.create(h1, {
        type: 'lines', mask: 'lines', linesClass: 'y-line', autoSplit: true,
        onSplit: function (self) {
          return gsap.from(self.lines, { yPercent: 60, duration: 0.6, stagger: 0.05, ease: 'expo.out' });
        }
      });
      var rest = $$('[data-hold]').filter(function (el) { return el !== h1 && !el.hasAttribute('data-hero-dots'); });
      gsap.from(rest, { autoAlpha: 0, y: 14, duration: 0.8, stagger: 0.07, delay: 0.32, ease: 'power3.out', clearProps: 'transform' });
      var dots = $('[data-hero-dots]');
      if (dots) gsap.from(dots, { opacity: 0, duration: 1.3, ease: 'power2.out' });
      var sdiag = $('[data-sdiag]');
      if (sdiag && c.desk) {
        var paths = $$('path', sdiag);
        gsap.fromTo(paths, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.1, stagger: 0.07, delay: 0.45, ease: 'power2.inOut' });
        gsap.from($$('[data-tag]', sdiag), { autoAlpha: 0, y: 8, duration: 0.6, stagger: 0.06, delay: 0.55, ease: 'power3.out' });
      }
      var flow = $('[data-flow-line]');
      if (flow) gsap.from(flow, { scaleY: 0, duration: 1.3, delay: 0.4, ease: 'power2.inOut' });
      var photo = $('[data-photo] img');
      if (photo) gsap.from(photo, { scale: 1.08, duration: 1.6, ease: 'power3.out' });
      var lost = $('[data-lost-line]');
      if (lost) gsap.fromTo(lost, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, delay: 0.4, ease: 'power2.inOut' });
      /* every start state is set above, so the CSS hold can end in this same frame */
      root.classList.remove('y-intro');
    }

    /* 3.2 Heading reveals */
    function setupSplits() {
      $$('[data-split]:not([data-split="hero"])').forEach(function (el) {
        SplitText.create(el, {
          type: 'lines', mask: 'lines', linesClass: 'y-line', autoSplit: true,
          onSplit: function (self) {
            return gsap.from(self.lines, {
              yPercent: 108, duration: 1.1, stagger: 0.08, ease: 'expo.out',
              scrollTrigger: { trigger: el, start: 'top 87%', once: true }
            });
          }
        });
      });
    }

    function setupReveals() {
      var els = $$('[data-reveal]');
      if (!els.length) return;
      gsap.set(els, { autoAlpha: 0, y: 22 });
      ScrollTrigger.batch(els, {
        start: 'top 90%',
        once: true,
        onEnter: function (batch) {
          gsap.to(batch, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: 'auto' });
        }
      });
    }

    /* 3.3 Statement: grey to ink, word by word, scrubbed to scroll */
    function setupScrub() {
      $$('[data-scrub]').forEach(function (el) {
        SplitText.create(el, {
          type: 'words', wordsClass: 'p-word', autoSplit: true, aria: 'none',
          onSplit: function (self) {
            return gsap.fromTo(self.words, { opacity: 0.16 }, {
              opacity: 1, ease: 'none', stagger: 0.1,
              scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 48%', scrub: 0.4 }
            });
          }
        });
      });
    }

    /* 3.4 Orange marker, drawn once */
    function setupMarker() {
      $$('[data-mark] path').forEach(function (p) {
        gsap.fromTo(p, { strokeDasharray: 1, strokeDashoffset: 1 }, {
          strokeDashoffset: 0, duration: 1.1, ease: 'power2.inOut',
          scrollTrigger: { trigger: p.closest('[data-mark]'), start: 'top 72%', once: true }
        });
      });
    }

    /* 3.5 Audit diagram: pinned on desktop, drawn on scroll elsewhere */
    function setupAudit(c, addClass) {
      var audit = $('[data-audit]');
      if (!audit) return null;
      var lines = $$('[data-line]', audit), hots = $$('[data-hot]', audit);
      var ons = $$('.p-node__on', audit), qs = $$('[data-q]', audit), areas = $$('[data-area]', audit);
      var ticks = $$('.p-audit__ticks i', audit);
      var n = areas.length;
      if (c.desk) {
        addClass(audit, 'is-pinned');
        gsap.set(lines, { strokeDasharray: 1, strokeDashoffset: function (i) { return i === 0 ? 0 : 1; } });
        gsap.set(hots, { strokeDasharray: 1, strokeDashoffset: function (i) { return i === 0 ? 0 : 1; }, opacity: function (i) { return i === 0 ? 1 : 0; } });
        gsap.set(ons, { opacity: function (i) { return i === 0 ? 1 : 0; } });
        gsap.set(qs, { opacity: function (i) { return i === 0 ? 1 : 0; } });
        gsap.set(areas, { opacity: function (i) { return i === 0 ? 1 : 0; } });
        gsap.set(ticks, { scaleX: function (i) { return i === 0 ? 1 : 0; } });
        var tl = gsap.timeline({
          defaults: { ease: 'power2.out' },
          scrollTrigger: {
            trigger: audit, start: 'top top',
            end: function () { return '+=' + Math.round(window.innerHeight * 2.6); },
            pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true
          }
        });
        /* each area holds for most of its slice; the change takes about a third */
        for (var i = 1; i < n; i++) {
          var at = (i - 1) + 0.6;
          /* the incoming area fades in while the outgoing one fades out, so there is never an empty frame */
          tl.to([ons[i - 1], hots[i - 1]], { opacity: 0, duration: 0.16 }, at)
            .to([qs[i - 1], areas[i - 1]], { opacity: 0, y: -8, duration: 0.2, ease: 'power1.in' }, at)
            .to([lines[i], hots[i]], { strokeDashoffset: 0, duration: 0.3, ease: 'power1.inOut' }, at)
            .set(hots[i], { opacity: 1 }, at)
            .to(ons[i], { opacity: 1, duration: 0.16 }, at + 0.06)
            .fromTo([qs[i], areas[i]], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.22, ease: 'power1.out' }, at + 0.04)
            .to(ticks[i], { scaleX: 1, duration: 0.3, ease: 'none' }, at);
        }
        tl.to({}, { duration: 0.45 });
        return tl;
      }
      addClass(audit, 'is-tracked');
      areas.forEach(function (area, i) {
        ScrollTrigger.create({
          trigger: area, start: 'top 72%', end: 'bottom 72%',
          onToggle: function (self) { gsap.to(ons[i], { opacity: self.isActive ? 1 : 0, duration: 0.25, overwrite: 'auto' }); }
        });
      });
      gsap.fromTo(lines, { strokeDasharray: 1, strokeDashoffset: 1 }, {
        strokeDashoffset: 0, ease: 'none', stagger: 0.12,
        scrollTrigger: { trigger: $('.p-diagram__canvas', audit), start: 'top 80%', end: 'bottom 55%', scrub: 0.4 }
      });
      return null;
    }

    /* 3.6 Lights off: the page goes from paper to ink once, entering the symptoms */
    function setupLights(addClass) {
      var lights = $('.p-lights'), shelf = $('[data-shelf]'), audit = $('[data-audit]');
      if (!lights || !shelf) return;
      addClass(shelf, 'is-lights');
      if (audit) addClass(audit, 'is-lights');
      var fade = audit ? $('.p-audit__pin > .y-container', audit) : null;
      var tl = gsap.timeline({
        scrollTrigger: {
          trigger: shelf, start: 'top 80%', end: 'top 18%', scrub: true,
          onUpdate: function () { if (state.updateHeader) state.updateHeader(); }
        }
      });
      tl.fromTo(lights, { opacity: 0 }, { opacity: 1, ease: 'none' }, 0);
      if (fade) tl.fromTo(fade, { opacity: 1 }, { opacity: 0, ease: 'power1.in', duration: 1 }, 0); /* dims across the whole change so the screen never sits empty */
    }

    /* 3.7 Symptom shelf: pinned horizontal track on desktop, stacked elsewhere */
    function setupShelf(c, addClass) {
      var shelf = $('[data-shelf]');
      if (!shelf) return null;
      var track = $('[data-track]', shelf), cards = $$('[data-card]', shelf);
      var bar = $('[data-shelf-bar]', shelf), count = $('[data-shelf-count]', shelf);
      var total = cards.length;
      var hotIndex = -1, shown = -1;
      var parts = [], cardTriggers = [];
      function pad(i) { return (i < 9 ? '0' : '') + (i + 1); }
      function setHot(i) {
        if (i === hotIndex) return;
        hotIndex = i;
        parts.forEach(function (pt, k) { if (pt) gsap.to(pt.hot, { opacity: k === i ? 1 : 0, duration: 0.3, overwrite: 'auto' }); });
        if (count) count.textContent = pad(Math.max(i, 0)) + ' / ' + pad(total - 1);
      }
      /* desktop: the active file follows the pin progress, so every card gets its turn */
      function show(idx) {
        if (idx === shown) return;
        shown = idx;
        parts.forEach(function (pt, k) { if (!pt) return; if (k <= idx) pt.tl.play(); else pt.tl.reverse(); });
        setHot(idx);
      }
      var tween = null;
      if (c.desk) {
        addClass(shelf, 'is-track');
        var dist = function () { return Math.max(0, track.scrollWidth - doc.documentElement.clientWidth); };
        tween = gsap.to(track, {
          x: function () { return -dist(); }, ease: 'none',
          scrollTrigger: {
            trigger: shelf, start: 'top top',
            end: function () { return '+=' + Math.round(dist() * 1.05); },
            pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true,
            onUpdate: function (self) {
              if (bar) gsap.set(bar, { scaleX: self.progress, opacity: self.progress > 0.05 ? 1 : 0 });
              show(Math.min(total - 1, Math.floor(self.progress * (total - 0.2) + 0.1)));
            },
            onLeaveBack: function () { show(-1); }
          }
        });
      }
      cards.forEach(function (card, i) {
        var q = $('.p-card__q', card), cause = $('[data-cause]', card);
        SplitText.create(q, {
          type: 'lines', linesClass: 'p-card__line', autoSplit: true, aria: 'none',
          onSplit: function (self) {
            var base = [], hot = [];
            self.lines.forEach(function (line) {
              line.style.position = 'relative';
              var s = doc.createElement('span'); s.className = 'p-card__strike'; s.setAttribute('aria-hidden', 'true');
              var h = doc.createElement('span'); h.className = 'p-card__strike is-hot'; h.setAttribute('aria-hidden', 'true');
              line.appendChild(s); line.appendChild(h);
              base.push(s); hot.push(h);
            });
            gsap.set(base.concat(hot), { scaleX: 0 });
            gsap.set(hot, { opacity: hotIndex === i ? 1 : 0 });
            var tl = gsap.timeline({ paused: true })
              .to(base.concat(hot), { scaleX: 1, duration: 0.6, stagger: 0.07, ease: 'power2.inOut' }, 0)
              .to(q, { opacity: 0.45, duration: 0.5 }, 0.2)
              .fromTo(cause, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: 'power3.out' }, 0.25);
            parts[i] = { tl: tl, hot: hot };
            if (tween) {
              if (i <= shown) tl.progress(1);
              return tl;
            }
            if (cardTriggers[i]) cardTriggers[i].kill();
            cardTriggers[i] = ScrollTrigger.create({
              trigger: card, start: 'top 62%',
              onEnter: function () { tl.play(); setHot(i); },
              onLeaveBack: function () { tl.reverse(); setHot(i - 1); }
            });
            return tl;
          }
        });
      });
      return tween;
    }

    /* 3.8 Ruled rows light up as they cross the middle of the screen */
    function setupRows() {
      $$('[data-row]').forEach(function (row) {
        var title = $('.p-row__title', row), body = $('.p-row__body', row), fill = $('.p-row__fill', row), idx = $('.p-row__idx', row);
        var ink = $('.t-ink', row), hot = $('.t-hot', row);
        function unlitState(d) {
          gsap.to([title, idx], { opacity: 0.45, duration: d, overwrite: 'auto' });
          gsap.to(body, { opacity: 0.55, duration: d, overwrite: 'auto' });
        }
        unlitState(0);
        gsap.set(fill, { scaleX: 0 });
        gsap.set([ink, hot], { opacity: 0 });
        function lit(active) {
          gsap.to([title, body, idx], { opacity: 1, duration: 0.5, overwrite: 'auto' });
          gsap.to(fill, { scaleX: 1, duration: 0.9, ease: 'power3.inOut', overwrite: 'auto' });
          gsap.to(hot, { opacity: active ? 1 : 0, duration: 0.3, overwrite: 'auto' });
          gsap.to(ink, { opacity: active ? 0 : 1, duration: 0.3, overwrite: 'auto' });
        }
        ScrollTrigger.create({
          trigger: row, start: 'top 50%', end: 'bottom 50%',
          onEnter: function () { lit(true); },
          onEnterBack: function () { lit(true); },
          onLeave: function () { lit(false); },
          onLeaveBack: function () {
            unlitState(0.4);
            gsap.to(fill, { scaleX: 0, duration: 0.5, overwrite: 'auto' });
            gsap.to([ink, hot], { opacity: 0, duration: 0.3, overwrite: 'auto' });
          }
        });
      });
    }

    /* 3.9 Photos: images settle into their frames; touch screens warm the
       black and white copy to colour while a photo sits mid screen */
    function setupPhotos(c) {
      var touch = !c.fine;
      $$('[data-duo]').forEach(function (d) {
        if (d.closest('.p-strip')) return;
        var inSheet = d.closest('[data-sheet]');
        if (!inSheet) {
          gsap.fromTo($$('img', d), { scale: 1.12 }, {
            scale: 1, duration: 1.4, ease: 'power3.out',
            scrollTrigger: { trigger: d, start: 'top 92%', once: true }
          });
        }
        if (touch && !inSheet) {
          ScrollTrigger.create({ trigger: d, start: 'top 62%', end: 'bottom 38%', toggleClass: { targets: d, className: 'is-warm' } });
        }
      });
      var sheet = $('[data-sheet]');
      if (sheet) {
        gsap.from($$('li', sheet), {
          autoAlpha: 0, y: 10, duration: 0.6, ease: 'power3.out',
          stagger: { each: 0.03, grid: 'auto', from: 'start' },
          scrollTrigger: { trigger: sheet, start: 'top 95%', once: true }
        });
      }
      if (c.desk) {
        $$('[data-plate]').forEach(function (item, i) {
          gsap.fromTo(item, { y: i % 2 ? 36 : 0 }, {
            y: i % 2 ? -18 : -8, ease: 'none',
            scrollTrigger: { trigger: item.parentNode, start: 'top bottom', end: 'bottom top', scrub: 0.6 }
          });
        });
      }
    }

    /* 3.10 Counters: honest figures only; the HTML already holds the final value */
    function setupCounters(undo) {
      $$('[data-count]').forEach(function (el) {
        var end = parseFloat(el.getAttribute('data-count'));
        if (!el.hasAttribute('data-final')) el.setAttribute('data-final', el.textContent);
        var finalText = el.getAttribute('data-final');
        var prefix = finalText.trim().charAt(0) === '$' ? '$' : '';
        el.textContent = finalText;
        undo.push(function () { el.textContent = finalText; });
        var o = { v: 0 };
        function fmt(v) { return prefix + Math.round(v).toLocaleString('en-US'); }
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight * 0.9) return;
        el.textContent = fmt(0);
        ScrollTrigger.create({
          trigger: el, start: 'top 88%', once: true,
          onEnter: function () {
            gsap.to(o, { v: end, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = fmt(o.v); }, onComplete: function () { el.textContent = finalText; } });
          }
        });
      });
    }

    function setupMisc() {
      var prog = $('[data-progress]'), body = $('.p-article__body');
      if (prog && body) {
        gsap.to(prog, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: body, start: 'top 30%', end: 'bottom bottom', scrub: true } });
      }
    }

    /* 3.11 Magnetic buttons (fine pointers) */
    function setupMagnetic(on) {
      $$('[data-magnetic]').forEach(function (b) {
        var inner = $('.y-btn__in', b) || b;
        var xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
        var yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
        var ixTo = gsap.quickTo(inner, 'x', { duration: 0.5, ease: 'power3' });
        var iyTo = gsap.quickTo(inner, 'y', { duration: 0.5, ease: 'power3' });
        on(b, 'pointermove', function (e) {
          var r = b.getBoundingClientRect();
          var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
          xTo(dx * 0.2); yTo(dy * 0.28); ixTo(dx * 0.08); iyTo(dy * 0.1);
        });
        on(b, 'pointerleave', function () { xTo(0); yTo(0); ixTo(0); iyTo(0); });
      });
    }

    /* 3.12 Dot grid that answers the pointer (hero): a brighter copy of the
       grid inside a soft circle that follows the cursor. Transforms only. */
    function setupSpots(on) {
      $$('[data-spot-host]').forEach(function (host) {
        var spot = $('[data-spot]', host), inner = $('[data-spot-dots]', host);
        if (!spot || !inner) return;
        var R = spot.offsetWidth / 2;
        function size() { inner.style.width = host.clientWidth + 'px'; inner.style.height = host.clientHeight + 'px'; R = spot.offsetWidth / 2; }
        size();
        on(window, 'resize', size);
        var sx = gsap.quickTo(spot, 'x', { duration: 0.7, ease: 'power3' }), sy = gsap.quickTo(spot, 'y', { duration: 0.7, ease: 'power3' });
        var ix = gsap.quickTo(inner, 'x', { duration: 0.7, ease: 'power3' }), iy = gsap.quickTo(inner, 'y', { duration: 0.7, ease: 'power3' });
        var placed = false;
        on(host, 'pointermove', function (e) {
          var r = host.getBoundingClientRect();
          var x = e.clientX - r.left, y = e.clientY - r.top;
          if (!placed) { gsap.set(spot, { x: x, y: y }); gsap.set(inner, { x: R - x, y: R - y }); placed = true; }
          sx(x); sy(y); ix(R - x); iy(R - y);
        });
        on(host, 'pointerenter', function () { gsap.to(spot, { opacity: 1, duration: 0.6, overwrite: 'auto' }); });
        on(host, 'pointerleave', function () { gsap.to(spot, { opacity: 0, duration: 0.6, overwrite: 'auto' }); });
      });
    }

    /* 3.13 Light smooth scrolling (fine pointers only) */
    function setupLenis(on, undo) {
      if (!window.Lenis) return;
      var lenis = new window.Lenis({ lerp: 0.12, smoothWheel: true, wheelMultiplier: 1 });
      state.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      var tick = function (time) { lenis.raf(time * 1000); };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      on(doc, 'click', function (e) {
        var a = e.target.closest && e.target.closest('a[href^="#"]');
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
        var id = a.getAttribute('href').slice(1);
        var target = id && doc.getElementById(id);
        if (!target) return;
        e.preventDefault();
        var header = $('[data-y-header]');
        lenis.scrollTo(target, {
          offset: -((header ? header.offsetHeight : 64) + 16), duration: 1.1,
          onComplete: function () {
            if (!target.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(target.tagName)) target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
          }
        });
        if (window.history && history.replaceState) history.replaceState(null, '', '#' + id);
      });
      undo.push(function () {
        gsap.ticker.remove(tick);
        lenis.destroy();
        state.lenis = null;
      });
    }
  }

  function init() {
    root.classList.add('y-js');
    initHeader();
    initSdiag();
    $$('[data-y-menu-toggle]').forEach(initMenu);
    $$('[data-steps]').forEach(initSteps);
    $$('[data-voices]').forEach(initVoices);
    initLoops();
    try { initMotion(); } catch (err) {
      root.classList.remove('y-intro', 'y-motion');
      if (window.console) console.warn('YAMU motion off:', err);
    }
  }

  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Symptom card diagrams: draw the orange line once the card is in view */
(function () {
  var els = document.querySelectorAll('.p-card__viz');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('is-in'); }); return; }
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
  }, { threshold: 0.4 });
  els.forEach(function (e) { io.observe(e); });
})();
