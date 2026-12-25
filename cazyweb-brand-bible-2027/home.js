// The home answers its reader: the cover face, the six doors, the figures. The page is complete without it. Load after move.js.
(function () {
  'use strict';
  var html = document.documentElement;
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var NS = 'http://www.w3.org/2000/svg';

  swatches();
  times();
  if (!window.bbMove) { return; }
  var M = window.bbMove, dur = function (n) { return M.ms('dur-' + n) / 1000; };
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', function () {
    var undo = [cover(), doors(), line(), figures()];
    M.settle($('#use'), [$('#use')].concat($$('.bb-home-use__a')));
    M.settle($('#glance'), [$('#glance'), $('#glance + .bb-lead')]);
    $$('.bb-rule').forEach(function (r) { M.settle(r, $$('.bb-rule__text, .bb-sws, .bb-home-face, .bb-home-face + .bb-home-spec', r)); });
    M.settle($('#never'), [$('#never')].concat($$('.bb-home-never__i')));
    return function () { undo.forEach(function (f) { if (f) f(); }); };
  });

  /* 1. The cover face: the hero's light follows the pointer or a finger, the face leans toward a mouse, and it winks on a click, a tap or Enter.
     Everything is measured on the 1440 by 810 cover. The phone picture is the same render, cut from x 453.75 to 986.25. */
  function cover() {
    var stage = $('.bb-home-cover'), face = $('.bb-home-cover__face'), off = [], dead = false;
    var W = 1440, H = 810, LIGHT = { x: 505, y: 110, w: 425, h: 390 }, DOME = { x: 821.7, y: 217, rx: 100, ry: 84, soft: 8 };
    function on(el, name, fn, opts) { el.addEventListener(name, fn, opts); off.push(function () { el.removeEventListener(name, fn, opts); }); }
    function shown() { return $$('.bb-home-cover__img').filter(function (i) { return i.getClientRects().length; })[0]; }
    function part(tag, cls, parent) { var e = document.createElement(tag); e.className = cls; parent.appendChild(e); return e; }
    var phone = matchMedia('(max-width: 767px)');
    var copy = part('img', 'bb-home-cover__copy', face), lamp = part('div', 'bb-home-cover__light', face), spot = part('i', '', lamp), lid = part('div', 'bb-home-cover__lid', face), dome = null, from = '';
    copy.alt = '';
    face.insertBefore(copy, face.firstChild);

    /* The dome above its rim is cut out of the picture already loaded, over a patch of the same ground. From homepage.js */
    function build() {
      var photo = shown(), src = photo && photo.currentSrc, img = new Image();
      if (dead || !src || src === from || !photo.naturalWidth) return;
      from = src; dome = null;
      copy.src = src;
      img.src = src;
      img.decode().then(function () {
        if (dead || src !== from) return;
        var ox = phone.matches ? 453.75 : 0, k = img.naturalWidth / (phone.matches ? 532.5 : W), light = html.classList.contains('bb-light');
        var w = 2 * (DOME.rx + DOME.soft), h = DOME.ry + DOME.soft, left = DOME.x - w / 2, top = DOME.y - h;
        function cut() {
          var c = document.createElement('canvas'), g = c.getContext('2d');
          c.width = Math.round(w * k); c.height = Math.round(h * k);
          c.style.cssText = 'left:' + left / W * 100 + '%;top:' + top / H * 100 + '%;width:' + w / W * 100 + '%;height:' + h / H * 100 + '%';
          g.shadowColor = '#000'; g.shadowBlur = DOME.soft * .7 * k; g.shadowOffsetX = 9999;
          g.beginPath(); g.ellipse(c.width / 2 - 9999, c.height, DOME.rx * k, DOME.ry * k, 0, 0, 7); g.fill();
          g.shadowColor = 'transparent'; g.globalCompositeOperation = 'source-in';
          return c;
        }
        var ground = cut(), top2 = cut(), g = ground.getContext('2d'), fill = g.createLinearGradient(0, 0, ground.width, 0);
        /* The ground on both sides of the dome, read from the two pictures */
        fill.addColorStop(0, light ? 'rgb(243,245,247)' : 'rgb(17,19,23)'); fill.addColorStop(1, light ? 'rgb(243,245,247)' : 'rgb(14,15,19)');
        g.fillStyle = fill; g.fillRect(0, 0, ground.width, ground.height);
        top2.getContext('2d').drawImage(img, (left - ox) * k, top * k, w * k, h * k, 0, 0, top2.width, top2.height);
        lid.replaceChildren(ground, top2);
        dome = top2;
      }, function () { from = ''; });
    }
    var soon = function () { (window.requestIdleCallback || setTimeout)(build); };
    if (document.readyState === 'complete') soon(); else on(window, 'load', soon);
    $$('.bb-home-cover__img').forEach(function (i) { on(i, 'load', soon); });
    /* The unlit patch belongs to the theme the page opened in: a change of theme ends the opening line at once */
    var lit = html.classList.contains('bb-light');
    var theme = new MutationObserver(function () { if (lit !== html.classList.contains('bb-light')) face.classList.remove('bb-on-run'); soon(); }); theme.observe(html, { attributes: true, attributeFilter: ['class'] });

    /* A button over the face, so the wink is there for Tab and Enter too */
    var b = part('button', 'bb-home-cover__wink', face), busy = false;
    b.type = 'button'; b.setAttribute('aria-label', 'Make the face wink');
    on(b, 'click', function () {
      if (!dome || busy) return;
      busy = true; lid.style.visibility = 'visible';
      dome.animate([{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.3, 1)' }, { transform: 'scaleY(0.04)', offset: .4 }, { transform: 'scaleY(0.04)', offset: .5, easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)' }, { transform: 'none' }], { duration: M.ms('dur-panel') })
        .onfinish = function () { lid.style.visibility = ''; busy = false; };
    });

    var at = { x: 0, y: 0, lx: .5, ly: .3 };
    var move = M.follow(at, function (v) {
      face.style.translate = v.x.toFixed(2) + 'px ' + v.y.toFixed(2) + 'px';
      spot.style.transform = 'translate(' + (v.lx * lamp.offsetWidth).toFixed(1) + 'px,' + (v.ly * lamp.offsetHeight).toFixed(1) + 'px)';
    });
    function aim(px, py, lean) {
      var r = stage.getBoundingClientRect(), f = lamp.getBoundingClientRect();
      var to = { lx: Math.max(.04, Math.min(.96, (px - f.left + at.x) / f.width)), ly: Math.max(.04, Math.min(.96, (py - f.top + at.y) / f.height)) };
      if (lean) { to.x = ((px - r.left) / r.width - .5) * 18; to.y = ((py - r.top) / r.height - .5) * 12; face.classList.add('bb-on-lean'); }
      lamp.classList.add('bb-on');
      move.to(to);
    }
    function rest() { lamp.classList.remove('bb-on'); move.to({ x: 0, y: 0 }); }
    on(stage, 'pointermove', function (e) { if (e.pointerType === 'mouse') aim(e.clientX, e.clientY, true); });
    on(stage, 'pointerleave', function (e) { if (e.pointerType === 'mouse') rest(); });
    /* Touch: the light is under the finger while it is down. The page scrolls as always. */
    function finger(e) { var t = e.touches[0]; if (t) aim(t.clientX, t.clientY, false); }
    on(stage, 'touchstart', finger, { passive: true });
    on(stage, 'touchmove', finger, { passive: true });
    on(stage, 'touchend', rest); on(stage, 'touchcancel', rest);
    return function () { dead = true; theme.disconnect(); move.stop(); off.forEach(function (f) { f(); }); [copy, lamp, lid, b].forEach(function (e) { e.remove(); }); face.style.translate = ''; face.classList.remove('bb-on-lean'); };
  }

  /* 2. The six doors: the scroll draws the line, and each picture rises as the line reaches it. The line sets off as the chart comes in, and
     the chart then holds still for 500px of scroll where it fits the window. On a narrow or low window it does not hold: the same line is drawn while the chart passes. */
  function doors() {
    var box = $('.bb-home-doors .bb-wrap'), chart = $('.bb-home-chart'), ink = $('.bb-home-chart__line'), pics = $$('.bb-home-door__img'), tl, held, hold;
    var at = $$('.bb-home-chart .bb-home-dot').map(function (d) { return +d.getAttribute('cx') / 1000; });
    function fits() { return innerWidth >= 1240 && box.offsetHeight + 32 <= innerHeight; }
    function build() {
      held = fits();
      if (held) hold = ScrollTrigger.create({ trigger: box, start: 'center center', end: '+=500', pin: true });
      tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: held
        ? { trigger: chart, start: function () { return hold.start - innerHeight * .35; }, end: function () { return hold.end - 60; }, scrub: true }
        : { trigger: chart, start: 'top 80%', end: 'bottom 95%', scrub: true } });
      tl.fromTo(ink, { clipPath: 'inset(-24px 100% -24px -24px)' }, { clipPath: 'inset(-24px 0% -24px -24px)', duration: 1 }, 0);
      pics.forEach(function (p, n) { tl.fromTo(p, { yPercent: 101 }, { yPercent: 0, duration: .14, ease: 'cwOut' }, Math.max(0, at[n] - .02)); });
    }
    function drop() { if (tl.scrollTrigger) tl.scrollTrigger.kill(true); tl.kill(); if (hold) { hold.kill(true); hold = null; } gsap.set([ink].concat(pics), { clearProps: 'all' }); }
    build();
    var again = function () { if (held !== fits()) { drop(); build(); ScrollTrigger.refresh(); } };
    addEventListener('resize', again);

    /* The door in hand lights the line up to its own point. The same move as the results on the homepage. */
    var lit = $('.bb-home-chart__svg').cloneNode(false);
    lit.setAttribute('class', 'bb-home-chart__svg bb-home-chart__lit');
    lit.appendChild($('.bb-home-chart__path').cloneNode()); ink.appendChild(lit);
    var links = $$('.bb-home-door__a'), off = [];
    function show() {
      var n = links.findIndex(function (a) { return a.matches(':hover'); });
      if (n < 0) n = links.indexOf(document.activeElement);
      lit.style.clipPath = n < 0 ? '' : 'inset(-24px ' + (100 - at[n] * 100) + '% -24px -24px)';
      chart.toggleAttribute('data-at', n >= 0);
    }
    links.forEach(function (a) { ['pointerenter', 'pointerleave', 'focus', 'blur'].forEach(function (e) { var f = function (x) { if (x.pointerType !== 'touch') requestAnimationFrame(show); }; a.addEventListener(e, f); off.push(function () { a.removeEventListener(e, f); }); }); });
    return function () { removeEventListener('resize', again); drop(); off.forEach(function (f) { f(); }); lit.remove(); chart.removeAttribute('data-at'); };
  }

  /* 3. The line: drawn by the scroll, once. It never goes back. */
  function line() {
    var el = $('.bb-home-ink'), t = gsap.fromTo(el, { clipPath: 'inset(-24px 100% -24px -24px)' }, { clipPath: 'inset(-24px 0% -24px -24px)', ease: 'none', paused: true });
    var keep = function (s) { if (s.progress > t.progress()) t.progress(s.progress); };
    ScrollTrigger.create({ trigger: el, start: 'top 85%', end: 'top 40%', onUpdate: keep, onRefresh: keep });
  }

  /* 4. The durations: every figure rolls in and every bar runs once, each in its own time, so the short ones are home first */
  function figures() {
    var rows = $$('.bb-time'), rolls = [];
    M.arrive($('.bb-times'), '75%', function () {
      rows.forEach(function (row, n) {
        rolls.push(M.roll($('.bb-copy', row).firstChild, n * M.ms('stagger')));
        run(row);
      });
    });
    return function () { rolls.forEach(function (r) { r.stop(); }); };
  }
  function run(row) {
    var bar = $('.bb-time__run', row), name = row.getAttribute('data-token'), still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var time = getComputedStyle(html).getPropertyValue(name).trim(), long = parseFloat(time) * (/ms$/.test(time) ? 1 : 1000), curve = getComputedStyle(html).getPropertyValue(/draw/.test(name) ? '--cw-ease-draw' : '--cw-ease-out').trim();
    bar.getAnimations().forEach(function (a) { a.cancel(); });
    if (!still) bar.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: long, easing: curve });
    /* The run bar stays a moment, then hands back to the grey one that shows the scale */
    var stay = still ? 1000 : long + 600;
    bar.animate([{ opacity: 1 }, { opacity: 1, offset: .92 }, { opacity: 0 }], { duration: stay });
  }

  /* Press a row to feel its duration */
  function times() {
    $$('.bb-time').forEach(function (row) {
      var b = document.createElement('button'), bar = document.createElement('b');
      b.type = 'button'; b.className = 'bb-time__try';
      b.setAttribute('aria-label', 'Run ' + $('.bb-copy', row).textContent.trim());
      bar.className = 'bb-time__run'; $('.bb-time__bar', row).appendChild(bar);
      row.appendChild(b);
      b.addEventListener('click', function () { run(row); });
    });
    var say = $('.bb-home-feel'); if (say) say.hidden = false;
  }

  /* A color shows its copy sign on hover and focus, and a tick once copied. bible.js swaps the sign. */
  function swatches() {
    $$('.bb-sw__main').forEach(function (b) {
      var s = document.createElementNS(NS, 'svg'), u = document.createElementNS(NS, 'use');
      s.setAttribute('class', 'bb-i bb-sw__sign'); s.setAttribute('viewBox', '0 0 256 256'); s.setAttribute('aria-hidden', 'true');
      u.setAttribute('href', '#bb-i-copy'); s.appendChild(u); b.appendChild(s);
    });
  }
})();
