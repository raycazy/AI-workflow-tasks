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

  // A chart line that draws once when it comes into view. Held at its first frame until then, so the finished line never shows before it draws.
  function draws(box, dots, times) {
    if (!box) return;
    var runs = [play($('svg', box), [{ clipPath: 'inset(-40px 100% -40px -20px)' }, { clipPath: 'inset(-40px -20px -40px -20px)' }], { duration: ms('dur-draw'), easing: ease('draw') })];
    dots.forEach(function (dot, n) {
      runs.push(play(dot, [{ opacity: 0 }, { opacity: 1 }], { duration: ms('dur-base'), delay: times[n], easing: ease('out'), fill: 'backwards' }));
    });
    runs.forEach(function (run) { run.pause(); });
    var seen = watch(function (entries) {
      if (!entries.some(function (e) { return e.isIntersecting; })) return;
      seen.disconnect();
      runs.forEach(function (run) { run.play(); });
    }, { rootMargin: '0px 0px -12% 0px' });
    seen.observe(box);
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
    $$('.spec b, .win__fig').forEach(function (el) { seen.observe(el); });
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
        fill.addColorStop(0, 'rgb(13,17,20)'); fill.addColorStop(0.5, 'rgb(12,15,19)'); fill.addColorStop(1, 'rgb(10,14,17)');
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

  // The blue line answers the main button: one pulse per reach.
  function pulses(hero, face, wink) {
    var busy = false, down = null;
    function pulse() {
      if (busy || hero.classList.contains('is-bare')) return;
      var show = $$('.hero__pulse', face).filter(function (s) { return getComputedStyle(s).display !== 'none'; });
      if (show.length < 2) return;
      busy = true;
      wink();
      $('use', show[1]).animate([{ strokeDashoffset: 0.14 }, { strokeDashoffset: -0.95 }], { duration: ms('dur-enter'), easing: 'cubic-bezier(0.45, 0, 0.3, 1)' });
      show[1].animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.75 }, { opacity: 0 }], { duration: ms('dur-enter') });
      show[0].animate([{ opacity: 0 }, { opacity: 1, offset: 0.25 }, { opacity: 1, offset: 0.5 }, { opacity: 0 }], { duration: 1000 }).onfinish = function () { busy = false; };
    }
    // On the section, because the heading switch replaces the button.
    function reach(e) { var b = e.target.closest('.btn--main'); if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) pulse(); }
    on(hero, 'pointerover', reach);
    on(hero, 'focusin', reach);
    // Touch: a tap on the face, not a scroll and not a link.
    on(hero, 'pointerdown', function (e) { down = e.pointerType === 'touch' ? e : null; });
    on(hero, 'pointerup', function (e) {
      if (!down || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 10 || e.target.closest('a, button')) return;
      var r = $('.hero__wink', face).getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      if (y > 0.1 && y < 0.84 && x < 0.98 && x > (r.width > r.height ? 0.58 : 0.08)) pulse();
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
    draws($('#lane'), $$('#dots .dot'), [0, 540, 860, 1200]);
    draws($('#pay'), $$('#pay i'), [780, 1200]);
    figures();
    var hero = $('.hero'), face = $('.hero__face');
    if (!hero || !face) return;
    pulses(hero, face, winker(face));
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) light(hero, face);
  }

  window.cazyHome = { start: start, stop: stop };
  start();
})();
