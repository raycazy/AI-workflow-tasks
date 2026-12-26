// Homepage motion. Loaded with defer. The page is complete without it: every figure, line and photo is already in place.
// It starts by itself. Running it again first undoes the run before. In React: call cazyHome.start() on mount and cazyHome.stop() on unmount.
(function () {
  'use strict';
  if (window.cazyHome) window.cazyHome.stop();

  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  // Times and curves come from tokens.css, so a change there changes the page.
  var root = getComputedStyle(document.documentElement);
  function ease(name) { return root.getPropertyValue('--cw-ease-' + name).trim() || 'ease-out'; }
  function ms(name) { var v = root.getPropertyValue('--cw-' + name).trim(); return (parseFloat(v) || 0) * (/ms$/.test(v) ? 1 : 1000); }
  var undo = [];
  function after(fn) { undo.push(fn); }
  function on(el, name, fn, opts) { el.addEventListener(name, fn, opts); after(function () { el.removeEventListener(name, fn, opts); }); }
  function add(el, parent, before) { parent.insertBefore(el, before || null); after(function () { el.remove(); }); return el; }
  function watch(fn, opts) { var o = new IntersectionObserver(fn, opts); after(function () { o.disconnect(); }); return o; }
  function play(el, frames, opts) { var a = el.animate(frames, opts); after(function () { a.cancel(); }); return a; }

  // ?opened, for the brand bible's frames: the page opens with its opening finished. What is on screen at start() stays still, and the rest still answers.
  var opened = new URLSearchParams(location.search).has('opened');
  if (opened) document.head.appendChild(document.createElement('style')).textContent = '.hero h1 span, .hero.is-run .hero__off, .hero.is-run .hero__off use { animation: none; }';
  function settled(el) { return opened && el.getBoundingClientRect().top < innerHeight; }

  // Header: gets a ground and tightens once the page has moved.
  function header() {
    var head = $('.head');
    if (!head || !('IntersectionObserver' in window)) return;
    var mark = document.createElement('i');
    mark.className = 'head-mark';
    mark.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px;pointer-events:none';
    add(mark, document.body);
    head.classList.add('is-live');
    after(function () { head.classList.remove('is-live', 'is-small'); });
    watch(function (e) { head.classList.toggle('is-small', !e[e.length - 1].isIntersecting); }).observe(mark);
  }

  // Phone menu: a second tap, Escape, a tap outside or choosing a link closes it, and focus goes back to the button. From the keyboard it opens and closes at once.
  function menu() {
    var box = $('.menu'), head = $('.head');
    if (!box || !head) return;
    var button = $('summary', box), panel = $('ul', box);
    function isOpen() { return head.classList.contains('is-menu'); }
    function set(open, now) {
      head.classList.toggle('is-now', !!now);
      if (open) { box.open = true; box.offsetWidth; } // laid out first, so there is something to grow from
      head.classList.toggle('is-menu', open);
      // Gone once it has faded. Opened again before that: the promise fails and it stays.
      if (!open) Promise.all((panel.getAnimations ? panel.getAnimations() : []).map(function (a) { return a.finished; })).then(function () { if (!isOpen()) box.open = false; }, function () {});
    }
    function close(now) { set(false, now); button.focus({ preventScroll: true }); }
    box.classList.add('is-live');
    head.classList.toggle('is-menu', box.open);
    after(function () { box.open = isOpen(); box.classList.remove('is-live'); head.classList.remove('is-menu', 'is-now'); });
    on(button, 'click', function (e) { e.preventDefault(); set(!isOpen(), !e.detail); });
    on(document, 'keydown', function (e) { if (e.key === 'Escape' && isOpen()) close(true); });
    on(document, 'pointerdown', function (e) { if (isOpen() && !box.contains(e.target)) close(); });
    on(head, 'mousedown', function (e) { if (e.target === head) e.preventDefault(); }); // the dimmed page: the press must not take the focus away again
    on(box, 'click', function (e) { if (e.target.closest('a')) close(); });
    on(box, 'focusout', function (e) { if (isOpen() && e.relatedTarget && !box.contains(e.relatedTarget)) set(false, true); }); // tabbed past the last link
  }

  // Wins: hover or focus marks the test being read. CSS does the rest.
  function wins() {
    var plot = $('#wins-grid');
    if (!plot) return;
    var links = $$('.win', plot), over = 0;
    function show() {
      var at = over || links.indexOf(document.activeElement) + 1;
      if (at) plot.dataset.at = at; else delete plot.dataset.at;
    }
    links.forEach(function (win, n) {
      on(win, 'pointerenter', function (e) { if (e.pointerType === 'mouse') { over = n + 1; show(); } });
      on(win, 'pointerleave', function () { over = 0; show(); });
      on(win, 'focus', show);
      on(win, 'blur', function () { setTimeout(show, 0); });
    });
    after(function () { over = 0; delete plot.dataset.at; });
  }

  // The library's own listeners, timer and frame loop: on while the moves run, off a moment after stop(), unless another part of the site still uses it.
  // Its state is kept on the library itself, so a second copy of this script finds it.
  function wake() {
    var real = window.setInterval, listen = gsap.addEventListener;
    clearTimeout(ScrollTrigger.cazyNap);
    if (ScrollTrigger.cazyAsleep) {
      // enable() adds three listeners to gsap each time and disable() leaves them there. The ones from the first time still work.
      gsap.addEventListener = function () {};
      ScrollTrigger.enable();
      gsap.addEventListener = listen;
      ScrollTrigger.cazyAsleep = false;
    }
    // It must not measure on the window's load event: that cuts off a smooth scroll to a link tapped while the page was loading.
    // Setting this makes version 3.12.5 lose the id of its timer, so disable() could not end it. So the timer starts anew here and its id is kept.
    clearInterval(ScrollTrigger.cazyTimer);
    window.setInterval = function () { return (ScrollTrigger.cazyTimer = real.apply(window, arguments)); };
    ScrollTrigger.config({ autoRefreshEvents: 'visibilitychange,DOMContentLoaded,resize', syncInterval: 250 });
    window.setInterval = real;
    ScrollTrigger.config({}); // forgets the 250, which disable() would take for a timer's id
  }
  function nap() {
    // Not at once: its frame loop ends one frame after disable(), and a start() before that would leave two.
    ScrollTrigger.cazyNap = setTimeout(function () {
      if (ScrollTrigger.getAll().length) return;
      ScrollTrigger.disable();
      clearInterval(ScrollTrigger.cazyTimer);
      ScrollTrigger.cazyAsleep = true;
    }, 100);
  }

  // The moves the reader's own scroll drives, both ways: the hero's depth, the wins, the plans line and the closing curve.
  // They need gsap.min.js and ScrollTrigger.min.js, loaded before this file. Without them, or with reduced motion, every part stands finished.
  function moves() {
    if (!window.gsap || !window.ScrollTrigger) return;
    if (['.hero', '.hero__face', '#hero-depth', '#wins-hold', '#wins-title', '#wins-grid', '#lane', '#pay', '.close__tag', '#curve-off-wide', '#curve-off-phone'].some(function (s) { return !$(s); })) return; // another page
    gsap.registerPlugin(ScrollTrigger);
    wake();
    var html = document.documentElement, hero = $('.hero'), plot = $('#wins-grid'), lane = $('#lane'), pay = $('#pay'), band = $('.close'), still = [plot, pay, band].map(settled), media, held = null, dead = false;
    // The page scrolls smoothly to its own links. While the triggers are measured it must jump instead, or they are measured mid way.
    // Reading the value back makes the browser apply it now. Without that Chromium still scrolls smoothly when the library measures.
    function jump() { html.style.scrollBehavior = 'auto'; getComputedStyle(html).scrollBehavior; }
    function landed() {
      if (goal) {
        if (Math.abs(scrollY - spot) < 100) reach(); // the chart's hold or a late font has moved the section, not the reader
        if (document.readyState === 'complete' && (!document.fonts || document.fonts.status === 'loaded')) setTimeout(last, 100);
      }
      if (place && (scrollY < 2 || Math.abs(place - 720 - scrollY) < 2)) { jump(); scrollTo(0, place); }
      place = 0;
      if (held !== null && fits() !== held) refit();
      if (mark && !goal) keep();
      if (wide !== (wide = html.clientWidth) && !mark) note(); // the first measuring: from here on the page knows its reader's place
      html.style.scrollBehavior = '';
    }
    // The reader's place: the first text under the header and how far it stands from the top. Noted as the reader scrolls, put back after every measuring.
    // Without this a tablet turned and turned back loses the chart's 720px: the hold is built twice on the way, and each time the library sets the
    // scroll back to the number from before, which undoes the browser's own correction. The note stays until the reader scrolls, so turning back is exact.
    var texts = $$('main h1, main h2, main h3, main p, main li, main .btn, .foot li'), hold = $('#wins-hold'), mark = null, wide = 0;
    function top(el) { return el.getBoundingClientRect().top; }
    function note() {
      if (html.clientWidth !== wide || (mark && Math.abs(scrollY - mark.now) < 2)) return; // the browser or keep() moved the page, not the reader
      var el = scrollY > 2 && texts.find(function (t) { return top(t) >= 72 && t.offsetHeight; });
      mark = el ? { el: el, top: top(el), y: scrollY, now: scrollY, shape: shape() } : null;
    }
    function keep() {
      jump();
      if (mark.shape === shape()) { scrollTo(0, mark.y); ScrollTrigger.update(); } // the same window again: also the same point of the chart's hold
      var off = top(mark.el) - mark.top, box = hold.closest('.pin-spacer');
      if (box && Math.abs(off) > 1 && hold.contains(mark.el)) off += top(box) - top(hold); // held, it does not move with the page: count from its own place
      scrollBy(0, off);
      mark.now = scrollY;
    }
    function shape() { return html.clientWidth + 'x' + innerHeight; }
    // With a late font the wins above can become one line shorter just as the page is measured for the last time. So look once more, then let go.
    function last() {
      if (!goal || dead) return;
      if (Math.abs(scrollY - spot) < 100) reach();
      html.style.scrollBehavior = '';
      goal = null;
    }
    // Reload and Back: Chromium puts the reader back at its first frame, but not if something scrolled before that, and measuring scrolls. Or it does so
    // before the chart's hold has added its 720px. So the page remembers the place too, and corrects those two cases once, after the first measuring.
    var visit = performance.getEntriesByType('navigation')[0], place = 0;
    function entry() { return 'cazyPlace' + navigation.currentEntry.key; } // this visit in the tab's history, not just this address
    try {
      if (visit && visit.type !== 'navigate' && document.readyState !== 'complete') place = +sessionStorage.getItem(entry()) || 0;
      on(window, 'pagehide', function () { try { sessionStorage.setItem(entry(), Math.round(scrollY)); } catch (e) {} });
    } catch (e) {} // no storage, or an older browser: its own restoring is all there is
    // A fresh visit to a section, as homepage.html#how: Chromium still has its scroll to the section to do when this runs, and does it in the middle of the
    // library's measuring. Then the ranges are wrong, or the scroll is lost. So the page goes there itself, before anything is measured, and again
    // whenever the page is measured until it has loaded. A reader who takes over is left alone.
    var goal = visit && visit.type === 'navigate' && document.readyState !== 'complete' && location.hash.length > 1 ? document.getElementById(location.hash.slice(1)) : null, spot = 0;
    function reach() { jump(); goal.scrollIntoView(); spot = scrollY; }
    if (goal) {
      reach();
      ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (name) { on(window, name, function () { goal = null; }, { passive: true }); });
    }
    // Measure again, but never in the middle of a scroll. (The library's own refresh(true) does nothing on a phone whose width has not changed.)
    function measure() {
      ScrollTrigger.removeEventListener('scrollEnd', measure);
      if (dead) return;
      if (ScrollTrigger.isScrolling()) ScrollTrigger.addEventListener('scrollEnd', measure); else ScrollTrigger.refresh();
    }
    // Pictures that only the moves need come after the page's own.
    function late(fn) { if (document.readyState === 'complete') fn(); else on(window, 'load', fn); }
    // How much of a line still hides on its right. Always in percent: GSAP does not blend percent into px, the line would jump.
    function clip(right) { return 'inset(-40px ' + right + '% -40px -20px)'; }
    function whole(phone) { return clip(phone ? -9 : -2); } // about 20px past the end, so the round end and the glow are not cut

    // 1. The eyes stand nearer than the smile: they leave a little faster as the page moves.
    function depth(phone) {
      var face = $('.hero__face'), box = $('#hero-depth').content.firstElementChild.cloneNode(true), pics = $$('img', box), loaded = false, here = false, gone = false;
      var far = phone ? { ball: -30, lid: -60 } : { ball: -40, lid: -72 };
      var ball = gsap.quickSetter($('.hero__ball', box), 'y', 'px'), lid = gsap.quickSetter($('.hero__lid', box), 'y', 'px');
      var trigger = ScrollTrigger.create({ trigger: hero, start: 0, end: 'bottom top', onUpdate: move, onRefresh: move });
      function move(self) {
        var at = self.progress, wink = $('.hero__wink', face);
        hero.classList.toggle('is-away', self.scroll() > 120);
        if (loaded && !here && (at === 0 || at === 1)) box.classList.toggle('is-here', here = true); // on the same pixels as the photo, so nobody sees them arrive
        if (!here) return;
        ball(at * far.ball); lid(at * far.lid);
        if (wink) wink.style.translate = '0 ' + at * far.lid + 'px'; // the wink closes the eye where it is now
      }
      late(function () {
        if (gone) return;
        face.insertBefore(box, $('.hero__off', face)); // above the pointer light's copy of the face, under the opening light
        Promise.all(pics.map(function (p) { return p.decode(); })).then(function () { loaded = true; if (!gone) move(trigger); }, function () {});
      });
      return function () { var wink = $('.hero__wink', face); gone = true; box.remove(); if (wink) wink.style.translate = ''; hero.classList.remove('is-away'); };
    }

    // 2. The wins: the heading and the chart hold still while the scroll takes the line through the four results. The note and the button below
    // are not held: they stay in the page's own flow, so a browser can always bring them into view.
    // The window must be tall enough for the small header, the figures and the names of the tests. Where it is not, the line is drawn as the chart passes.
    function fits() { return matchMedia('(min-width: 860px)').matches && 88 + lane.getBoundingClientRect().bottom - $('#wins-title').getBoundingClientRect().top + 130 < innerHeight; }
    // The window became too short for the hold, or tall enough again: build it anew. landed() then puts the reader back.
    function refit() {
      media.revert();
      build();
      ScrollTrigger.refresh();
    }
    function chart(phone) {
      var dots = $$('#dots .dot'), hold = held = !phone && fits();
      var t = gsap.timeline({ defaults: { ease: 'none' }, onUpdate: wait, scrollTrigger: hold
        ? { trigger: '#wins-hold', start: 'top 88px', end: '+=720', pin: true, scrub: true }
        : { trigger: $('.plot__box', plot), start: phone ? 'top 22%+=400' : 'top 608px', end: phone ? '+=400' : '+=520', scrub: true } }); // ends with the whole chart in view under the header
      // both copies: the line, and the lighter one that answers a pointer on a result
      t.fromTo($$('svg', lane), { clipPath: clip(100) }, { clipPath: whole(phone), duration: 3 }, 0);
      $$('li', plot).forEach(function (li, n) {
        if (!n) return; // the first result is there from the start, so the chart is never empty
        // Only the picture waits in the dark. Text and figures never go under .72, the page's own floor for a result that is not being read.
        if (phone) t.fromTo($('img', li), { opacity: .24 }, { opacity: 1, duration: .5 }, n - .5).fromTo($('.win__stage b', li), { opacity: .72 }, { opacity: 1, duration: .5 }, n - .5);
        else t.fromTo(li, { '--back': .24 }, { '--back': 1, duration: .5 }, n - .5).fromTo($('.win__stage', li), { y: 16 }, { y: 0, duration: .5 }, n - .5);
        t.fromTo(dots[n], { opacity: 0 }, { opacity: 1, duration: .12 }, n - .06);
      });
      if (hold) t.to({}, { duration: .3 }); // a breath on the finished chart before the page goes on
      // While the line is on its way only the scroll lights a result. Once it is whole, a pointer that really moves, or a key, reads one result at a time.
      function wait() { if (t.time() < 3) plot.classList.toggle('is-waiting', !phone); else if (plot.contains(document.activeElement)) read(); }
      function read() { if (t.time() >= 3) plot.classList.remove('is-waiting'); }
      // Someone who tabs to a result sees the finished chart, not a dim one.
      function key(e) { read(); if (e.target.matches(':focus-visible') && t.progress() < 1 && hold) scrollTo({ top: t.scrollTrigger.end, behavior: 'instant' }); }
      wait();
      plot.addEventListener('focusin', key);
      plot.addEventListener('pointermove', read);
      return function () { plot.removeEventListener('focusin', key); plot.removeEventListener('pointermove', read); plot.classList.remove('is-waiting'); };
    }

    // The plans line and the closing curve lead to a label. The move is placed so that its label is fully lit 220px from the top of the window
    // (24% in a tall one), which leaves room to read it before the header, and at the latest 130px before the page ends.
    // Each move is a set stretch of scroll, so a short window does not make the line run ahead of the reader. lit: the share of the move at which the label is lit.
    function toLabel(trigger, label, length, lit) {
      return { trigger: trigger, end: '+=' + length, scrub: true, start: function () {
        return Math.min(label.getBoundingClientRect().top + scrollY - Math.max(220, innerHeight * .24), html.scrollHeight - innerHeight - 130) - length * lit;
      } };
    }

    // 3. The plans: flat at zero while the page moves, and it rises from the point where a test wins.
    function plans(phone) {
      var line = $('svg', pay), dots = $$('i', pay), words = $$('span', pay);
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: toLabel(pay, words[1], 460, 1) })
        .fromTo(line, { clipPath: clip(100) }, { clipPath: clip(33), duration: 1 }, 0)
        .fromTo($$('#plans-title span')[1], { opacity: .72 }, { opacity: 1, duration: .3 }, .75)
        .fromTo([dots[0], words[0]], { opacity: 0 }, { opacity: 1, duration: .1 }, .95)
        .to(line, { clipPath: whole(phone), duration: .9 }, 1.05)
        .fromTo([dots[1], words[1]], { opacity: 0 }, { opacity: 1, duration: .1 }, 1.85);
    }

    // 4. The closing curve. On a wide screen its label comes first, as the place the line is heading for; on a phone it comes with the point.
    function curve(phone) {
      var pic = $('.close__pic'), cover = $('#curve-off-' + (phone ? 'phone' : 'wide')).content.firstElementChild.cloneNode(true), image = $('image', cover), tag = $('.close__tag');
      pic.insertBefore(cover, tag);
      late(function () { image.setAttribute('href', image.dataset.href); });
      gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: phone ? toLabel(band, tag, 380, 1 / 1.05) : toLabel(band, tag, 365, .9 / 1.05) })
        .fromTo($('.close__run', cover), { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: 1 }, 0)
        .fromTo(tag, { opacity: 0 }, { opacity: 1, duration: phone ? .1 : .15 }, phone ? .9 : .75)
        .set(cover, { autoAlpha: 0 }, 1.05);
      return function () { cover.remove(); };
    }

    function build() {
      media = gsap.matchMedia();
      jump();
      media.add({ wide: '(min-width: 860px)', middle: '(min-width: 768px) and (max-width: 859px)', phone: '(max-width: 767px)', calm: '(prefers-reduced-motion: reduce)' }, function (c) {
        held = null;
        if (c.conditions.calm) return;
        var small = !c.conditions.wide, back = [depth(c.conditions.phone), still[0] || chart(small), still[1] || plans(small), still[2] || curve(small)];
        return function () { back.forEach(function (f) { if (typeof f === 'function') f(); }); };
      });
      html.style.scrollBehavior = '';
    }
    ScrollTrigger.addEventListener('refreshInit', jump);
    ScrollTrigger.addEventListener('refresh', landed);
    on(window, 'scroll', note, { passive: true });
    after(function () {
      dead = true;
      media.revert();
      ScrollTrigger.removeEventListener('refreshInit', jump);
      ScrollTrigger.removeEventListener('refresh', landed);
      ScrollTrigger.removeEventListener('scrollEnd', measure);
      html.style.scrollBehavior = '';
      nap();
    });
    build();
    late(measure);
    // Late fonts can wrap a line anew, and everything below it moves.
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(measure);
    if (window.ResizeObserver) {
      var tall = hero.offsetHeight, size = new ResizeObserver(function () { if (hero.offsetHeight !== tall) { tall = hero.offsetHeight; measure(); } });
      size.observe(hero);
      after(function () { size.disconnect(); });
    }
  }

  // Figures settle once: each digit rolls its last step into place. The text itself never changes and is put back whole.
  function figures() {
    function roll(node, wait) {
      var text = node.data, el = document.createElement('span'), last;
      node.parentNode.replaceChild(el, node);
      function whole() { if (el.parentNode) el.parentNode.replaceChild(node, el); }
      text.split('').forEach(function (c, n) {
        if (c < '0' || c > '9') { el.appendChild(document.createTextNode(c)); return; }
        var box = document.createElement('span'), strip = document.createElement('span'), before = document.createElement('i');
        box.className = 'roll';
        strip.textContent = c;
        before.setAttribute('aria-hidden', 'true');
        before.textContent = (+c + 9) % 10;
        strip.appendChild(before);
        box.appendChild(strip);
        el.appendChild(box);
        last = strip.animate([{ transform: 'translateY(130%)', opacity: 0 }, { opacity: 1, offset: 0.4 }, { transform: 'none', opacity: 1 }], { duration: ms('dur-enter'), delay: wait + n * 50, easing: ease('out'), fill: 'backwards' });
      });
      if (last) last.onfinish = whole; else whole();
      after(whole);
    }
    var seen = watch(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        seen.unobserve(e.target);
        // Already on screen when the page opened: only while the page is still opening.
        if (scrollY < 2 && performance.now() > 2000) return;
        roll(e.target.firstChild, ms('stagger'));
      });
    });
    $$('.spec b, .win__fig').forEach(function (el) { if (!settled(el)) seen.observe(el); });
  }

  // The wink. The half dome above its rim is cut out of the photo already loaded, over a patch of the same dark ground, and squashed onto the rim and back.
  function winker(face) {
    var photo = $('.hero__img'), box = document.createElement('div'), lid, from, busy = false, dead = false, phone = matchMedia('(max-width: 767px)');
    // Photo units: view (x, y, width), dome centre, rim line, half width and height of the cut (past the edge and its glow), soft edge.
    var WIDE = [-97, 0, 1581, 1276, 295.5, 133, 117, 12], PHONE = [120, 280, 1040, 844, 676, 202, 178, 18];
    box.className = 'hero__wink';
    add(box, face);
    after(function () { dead = true; });
    function build() {
      var src = photo.currentSrc, img = new Image(), v = phone.matches ? PHONE : WIDE;
      if (dead || !src || src === from || !photo.naturalWidth) return;
      from = src; lid = null;
      img.src = src;
      img.decode().then(function () {
        if (dead || src !== from) return;
        var k = img.naturalWidth / v[2], soft = v[7], w = 2 * (v[5] + soft), t = v[6] + soft, left = v[3] - w / 2, top = v[4] - t;
        // A soft half ellipse, flat at the rim.
        function cut() {
          var c = document.createElement('canvas'), g = c.getContext('2d');
          c.width = Math.round(w * k); c.height = Math.round(t * k);
          c.style.cssText = 'left:' + (left - v[0]) / v[2] * 100 + '%;width:' + w / v[2] * 100 + '%;top:' + (top - v[1]) * k / img.naturalHeight * 100 + '%;height:' + t * k / img.naturalHeight * 100 + '%';
          g.shadowColor = '#000'; g.shadowBlur = soft * 0.7 * k; g.shadowOffsetX = 9999;
          g.beginPath(); g.ellipse(c.width / 2 - 9999, c.height, v[5] * k, v[6] * k, 0, 0, 7); g.fill();
          g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-in';
          return c;
        }
        var ground = cut(), dome = cut(), g = ground.getContext('2d'), fill = g.createLinearGradient(0, 0, ground.width, 0);
        fill.addColorStop(0, 'rgb(12,16,19)'); fill.addColorStop(0.5, 'rgb(11,14,18)'); fill.addColorStop(1, 'rgb(9,13,16)');
        g.fillStyle = fill; g.fillRect(0, 0, ground.width, ground.height);
        dome.getContext('2d').drawImage(img, (left - v[0]) * k, (top - v[1]) * k, w * k, t * k, 0, 0, dome.width, dome.height);
        box.replaceChildren(ground, dome);
        lid = dome;
      }, function () { from = null; });
    }
    function ready() { (window.requestIdleCallback || setTimeout)(build); }
    if (document.readyState === 'complete') ready(); else on(window, 'load', ready);
    on(photo, 'load', ready); // another size or crop after a resize
    return function () {
      if (!lid || busy) return;
      busy = true;
      box.style.visibility = 'visible';
      lid.animate([{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.3, 1)' }, { transform: 'scaleY(0.04)', offset: 0.4 }, { transform: 'scaleY(0.04)', offset: 0.5, easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)' }, { transform: 'none' }], { duration: ms('dur-panel') }).onfinish = function () { box.style.visibility = ''; busy = false; };
    };
  }

  // The face winks when a visitor reaches for the main button: one wink per reach.
  function winks(hero, face, wink) {
    var down = null;
    function answer() { if (!hero.classList.contains('is-bare')) wink(); }
    function reach(e) { var b = e.target.closest('.btn--main'); if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) answer(); }
    on(hero, 'pointerover', reach);
    on(hero, 'focusin', reach);
    // Touch: a tap on the face, not a scroll and not a link.
    on(hero, 'pointerdown', function (e) { down = e.pointerType === 'touch' ? e : null; });
    on(hero, 'pointerup', function (e) {
      if (!down || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 10 || e.target.closest('a, button')) return;
      var r = $('.hero__wink', face).getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (y > 0.1 && y < 0.84 && x < 0.98 && x > (r.width > r.height ? 0.58 : 0.08)) answer();
    });
  }

  // The face eases a few pixels toward the pointer and a soft light follows it. Mouse only.
  function light(hero, face) {
    var photo = $('.hero__img'), lamp, spot, box, begun = false, dead = false, frame = 0, then = 0;
    var at = { x: 0, y: 0, lx: 0.5, ly: 0.3 }, to = { x: 0, y: 0, lx: 0.5, ly: 0.3 };
    after(function () { dead = true; cancelAnimationFrame(frame); face.style.translate = face.style.willChange = ''; });
    function build() {
      begun = true;
      var copy = new Image();
      copy.className = 'hero__copyface is-wide';
      copy.alt = '';
      copy.src = photo.currentSrc;
      lamp = document.createElement('div');
      lamp.className = 'hero__light is-wide';
      spot = lamp.appendChild(document.createElement('i'));
      copy.decode().then(function () {
        if (dead) return;
        add(lamp, face, face.firstChild);
        add(copy, face, lamp);
        face.style.willChange = 'transform';
        measure();
        if (window.ResizeObserver) { var size = new ResizeObserver(measure); size.observe(hero); after(function () { size.disconnect(); }); }
        wake();
      }, function () { begun = false; });
    }
    // The light's box inside the hero, without the few pixels the face has moved.
    function measure() { var r = hero.getBoundingClientRect(), f = lamp.getBoundingClientRect(); box = { w: r.width, h: r.height, fx: f.left - r.left - at.x, fy: f.top - r.top - at.y, fw: f.width, fh: f.height }; }
    function step(now) {
      var k = 1 - Math.exp(-Math.min(now - then, 50) / 140), far = 0;
      then = now;
      for (var p in at) { at[p] += (to[p] - at[p]) * k; far = Math.max(far, Math.abs(to[p] - at[p]) * (p.charAt(0) === 'l' ? 100 : 1)); }
      face.style.translate = at.x.toFixed(2) + 'px ' + at.y.toFixed(2) + 'px';
      spot.style.transform = 'translate(' + (at.lx * box.fw).toFixed(1) + 'px,' + (at.ly * box.fh).toFixed(1) + 'px)';
      frame = far > 0.04 ? requestAnimationFrame(step) : 0;
    }
    function wake() { if (box && !frame && !dead) { then = performance.now(); frame = requestAnimationFrame(step); } }
    on(hero, 'pointermove', function (e) {
      if (e.pointerType !== 'mouse' || innerWidth < 768) return;
      if (!begun) { if (!photo.complete || !photo.naturalWidth) return; build(); }
      if (!box) return;
      var r = hero.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; // from where the hero is now
      to.x = (x / box.w - 0.5) * 18;
      to.y = (y / box.h - 0.5) * 12;
      to.lx = Math.max(0.04, Math.min(0.96, (x - box.fx) / box.fw));
      to.ly = Math.max(0.04, Math.min(0.96, (y - box.fy) / box.fh));
      lamp.classList.add('is-on');
      wake();
    });
    on(hero, 'pointerleave', function () { if (!box) return; to.x = to.y = 0; lamp.classList.remove('is-on'); wake(); });
  }

  function stop() { while (undo.length) undo.pop()(); }
  function start() {
    stop();
    header();
    menu();
    wins();
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window) || !Element.prototype.animate) return;
    moves();
    figures();
    var hero = $('.hero'), face = $('.hero__face');
    if (!hero || !face || !$('.hero__img')) return;
    winks(hero, face, winker(face));
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) light(hero, face);
  }

  window.cazyHome = { start: start, stop: stop };
  start();
})();
