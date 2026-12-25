// The scroll stage: each website move plays at full width from the page's own scroll, and one strip says what is moving.
// Values are the motion chapter's specs. The scroll distances and the order inside each move are the homepage's: chart(), plans(), curve() and depth() in its homepage.js. Load after gsap, move.js, components.js and more-demos.js. The page is complete without it.
(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var html = document.documentElement, still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  app();
  if (!window.bbMove) { html.classList.remove('is-live'); return; } // no strip: the written specs come back
  var M = window.bbMove, dur = function (n) { return M.ms('dur-' + n) / 1000; }, NS = 'http://www.w3.org/2000/svg';
  var AT = { light: .44 }; // where the light starts inside its move, in seconds: from the spec
  var CURVE = 'M-20 658 C60 696 150 732 240 753 C320 772 400 780 480 778 C560 776 640 766 720 746 C800 724 880 690 960 644 C1000 620 1040 588 1080 555 C1120 518 1160 474 1200 422 C1230 380 1260 326 1290 250';
  var CLIP = { from: 'inset(-20% 103% -20% -2%)', to: 'inset(-20% -2% -20% -2%)' };
  var moves = {}, played = {}, uid = 0, now = '', strip = $('.live-strip'), state;

  function make(tag, parent, at) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); parent.appendChild(e); return e; }
  /* The homepage's rim light: a patch of the unlit edge lies over the photo and is wiped away along the edge. Stroke and blur are the homepage's */
  function rim(off) {
    var box = { x: 940, y: 350, width: 400, height: 240 }, m = make('mask', off.ownerSVGElement, Object.assign({ id: 'live-rim', maskUnits: 'userSpaceOnUse' }, box));
    make('feGaussianBlur', make('filter', m, Object.assign({ id: 'live-rim-s', filterUnits: 'userSpaceOnUse' }, box)), { stdDeviation: 8 });
    make('rect', m, Object.assign({ fill: '#fff' }, box));
    return { path: make('path', make('g', m, { filter: 'url(#live-rim-s)' }), { d: off.dataset.rim, pathLength: 1, fill: 'none', stroke: '#000', 'stroke-width': 140, 'stroke-dasharray': '1 1' }), off: off, drop: function () { m.remove(); off.style.mask = off.style.visibility = ''; } };
  }
  /* Uncovers a lit picture along its line. From the motion chapter's demos.js */
  function uncover(el, path, width) {
    var id = 'live-' + ++uid, all = { x: -40, y: -40, width: 1680, height: 980 };
    var m = make('mask', el.ownerSVGElement, Object.assign({ id: id, maskUnits: 'userSpaceOnUse' }, all));
    make('feGaussianBlur', make('filter', m, Object.assign({ id: id + 's', filterUnits: 'userSpaceOnUse' }, all)), { stdDeviation: 12 });
    var p = make('path', m, { d: path, pathLength: 1000, fill: 'none', stroke: '#fff', 'stroke-width': width, 'stroke-dasharray': '1000 1100', filter: 'url(#' + id + 's)' });
    return { mask: 'url(#' + id + ')', path: p, el: el, drop: function () { m.remove(); el.style.mask = ''; } };
  }
  function settle(T, els, at) { T.fromTo(els, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: dur('enter'), stagger: M.ms('stagger') / 1000 }, at); }
  /* A move tied to the reader's scroll, both ways. Its clock is its distance in px, so nothing in it runs by itself */
  function follow(name, at, fill, seen) {
    moves[name] = { at: 0 };
    function now(s) { moves[name].at = s.progress; clock(name); if (seen) seen(s.progress); }
    fill(gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: Object.assign({ scrub: true, invalidateOnRefresh: true, onUpdate: now, onRefresh: now }, at) }));
  }
  function clip(right) { return { clipPath: 'inset(-40px ' + right + '% -40px -20px)' }; } // how much of a line still hides on its right
  /* A line that leads to a label: the homepage's distance, whole when the label stands at rest(). On the homepage that is about 220 px down the window.
     Here the bar and the strip take some of the window, so it is just under the header, and more of the line can be seen on its way */
  function toLabel(trigger, label, length, rest) {
    return { trigger: trigger, end: '+=' + length, start: function () { return label.getBoundingClientRect().top + scrollY - rest() - length; } };
  }
  function under() { return Math.max(top() + $('.live-head .v-head').offsetHeight + 8, innerHeight * .24 - strip.offsetHeight); }
  function top() { return Math.round($('.live-site').getBoundingClientRect().top + scrollY); } // the height of the bar over the page

  gsap.matchMedia().add({ calm: '(prefers-reduced-motion: reduce)', narrow: '(max-width: 859px)', wide: '(min-width: 860px)', phone: '(max-width: 767px)', tall: '(min-width: 860px) and (min-height: 700px)' }, function (c) {
    if (c.conditions.calm) return;
    var undo = [], rolls = [], narrow = c.conditions.narrow, whole = narrow ? -9 : -2;
    function timed(name, fill) {
      var T = gsap.timeline({ paused: true, defaults: { ease: 'cwOut' }, onUpdate: function () { clock(name); } });
      fill(T);
      moves[name] = { T: T, play: function () { T.restart(); } };
      if (played[name]) T.progress(1, true); // the window only changed its size: nothing plays a second time by itself
      return function () { if (!T.time()) T.play(); played[name] = true; };
    }
    function when(trigger, start, fn) { ScrollTrigger.create({ trigger: trigger, start: start, once: true, onEnter: fn }); }

    // 1. The hero: the heading, then the light, once the picture is here
    var hero = $('#move-hero'), lamp = rim($('.off', hero));
    undo.push(lamp.drop);
    var open = timed('hero', function (T) { settle(T, $$('.ln', hero), 0); lamp.off.style.mask = 'url(#live-rim)';
      T.set(lamp.off, { visibility: 'visible' }, 0).fromTo(lamp.path, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: dur('draw'), ease: 'cwDraw' }, AT.light).set(lamp.off, { visibility: 'hidden' }, AT.light + dur('draw')); });
    lamp.off.style.visibility = 'visible';
    html.classList.add('is-held'); // from here the timeline holds the first frame, not the style sheet
    if (document.readyState === 'complete') open(); else window.addEventListener('load', open, { once: true });

    // 3. The eyes stand nearer than the smile: they leave a little faster as the page moves. They lie on the same pixels as the photo, so they come in unseen, at rest
    var eyes = $('.v-depth', hero), ahead = c.conditions.phone ? { ball: 30, lid: 60 } : { ball: 40, lid: 72 }, here = false;
    undo.push(function () { eyes.style.visibility = ''; });
    follow('depth', { trigger: hero, start: function () { return 'top ' + top(); }, end: 'bottom top' }, function (T) {
      ['ball', 'lid'].forEach(function (n) { T.fromTo($('.v-far-' + n, eyes), { y: 0 }, { y: function () { return -ahead[n] / eyes.ownerSVGElement.getScreenCTM().a; }, duration: 1 }, 0); });
    }, function (at) { if (!here && document.readyState === 'complete' && (at === 0 || at === 1)) { here = true; eyes.style.visibility = 'visible'; } });

    // 4. A section heading settles
    when('#move-reveal .v-h2', 'top 75%', timed('reveal', function (T) { settle(T, $$('#move-reveal .ln'), 0); }));

    // 5. The wins: the scroll takes the line through the four results. The style sheet holds the chart for 720 px where the window is wide and tall enough
    var wins = $('#move-wins'), plot = $('.v-plot', wins), hall = $('.v-hold', wins), held = getComputedStyle($('.v-wins', wins)).position === 'sticky', q = function (s, n) { return $$(s, wins)[n]; };
    var upto = function () { return top() + $('.live-head .v-head').offsetHeight + 24; }; // not held: the line is whole when the chart meets the header
    follow('wins', held ? { trigger: hall, start: function () { return 'top ' + top(); }, end: '+=720' } : narrow ? { trigger: plot, start: 'top 22%+=400', end: '+=400' } : { trigger: plot, start: function () { return 'top ' + (upto() + 520); }, end: '+=520' }, function (T) {
      T.fromTo($('.rise', plot), clip(100), Object.assign(clip(whole), { duration: 3 }), 0);
      [1, 2, 3].forEach(function (n) { // the first result is lit from the start, so the chart is never empty
        T.fromTo(q('.v-prod', n), { opacity: .24, y: narrow ? 0 : 16 }, { opacity: 1, y: 0, duration: .5 }, n - .5).fromTo(q('.end', n), { opacity: 0 }, { opacity: 1, duration: .12 }, n - .06);
        // the words never go under 72%. In a wide window they start once their picture has come up to that
        if (narrow) T.fromTo(q('.v-plot > b', n), { opacity: .72 }, { opacity: 1, duration: .5 }, n - .5);
        else T.fromTo([q('.v-plot > b', n), q('li', n)], { opacity: .72 }, { opacity: 1, duration: .184 }, n - .184);
      });
      if (held) T.to({}, { duration: .3 }); // a breath on the finished chart
    });

    // 6. The figures roll. The roll keeps its own time; this timeline is its clock
    var figs = $$('#move-roll .live-fig b'), count = timed('roll', function (T) { T.to({}, { duration: dur('enter') + M.ms('stagger') / 1000 + .15 }); });
    function roll() { rolls.forEach(function (r) { r.stop(); }); rolls = figs.map(function (el) { return M.roll(el.firstChild, M.ms('stagger')); }); }
    var again = moves.roll.play;
    moves.roll.play = function () { again(); roll(); };
    when('#move-roll .live-fig', 'top 88%', function () { if (!played.roll) roll(); count(); });

    // 7. The statement: the style sheet holds it for one more stage where the window is tall enough. The line follows the scroll and the words change half way.
    var pin = $('#move-pin'), long = $('.v-pin', pin), stick = $('.v-stick', pin), two = $('.v-two', pin), hold = getComputedStyle(stick).position === 'sticky';
    var far = function () { return long.offsetHeight - stick.offsetHeight; };
    var from = function (part) { return function () { return hold ? 'top+=' + Math.round(far() * part) + ' ' + top() : 'top ' + (70 - 60 * part) + '%'; }; };
    moves.pin = { at: 0 };
    gsap.fromTo($('.rise', pin), { clipPath: CLIP.from }, { clipPath: CLIP.to, ease: 'none', scrollTrigger: { trigger: long, start: from(0), end: from(1), scrub: true, onUpdate: function (s) { moves.pin.at = s.progress; clock('pin'); } } });
    gsap.fromTo($('.end', pin), { opacity: 0 }, { opacity: 1, duration: dur('base'), ease: 'cwOut', scrollTrigger: { trigger: long, start: from(.99), toggleActions: 'play none none reverse' } });
    if (hold) {
      two.classList.add('is-stacked'); undo.push(function () { two.classList.remove('is-stacked'); });
      gsap.timeline({ defaults: { ease: 'cwOut' }, scrollTrigger: { trigger: long, start: from(.5), toggleActions: 'play none none reverse' } })
        .fromTo($('.one', two), { opacity: 1 }, { opacity: 0, duration: dur('fast') })
        .fromTo($('.two', two), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: dur('slow') });
    }

    // 8. The plans line: flat at zero, and it rises from the point where a test wins
    var pay = $('.v-pay', $('#move-plans')), rise = $('.rise', pay), dots = $$('.end', pay), won = $('.v-won', pay), up = $('.v-up', pay);
    follow('plans', toLabel(pay, up, 460, under), function (T) {
      T.fromTo(rise, clip(100), Object.assign(clip(33), { duration: 1 }), 0)
        .fromTo($$('.v-zero span', pay)[1], { opacity: .72 }, { opacity: 1, duration: .3 }, .75)
        .fromTo([dots[0], won], { opacity: 0 }, { opacity: 1, duration: .1 }, .95)
        .to(rise, Object.assign(clip(whole), { duration: .9 }), 1.05)
        .fromTo([dots[1], up], { opacity: 0 }, { opacity: 1, duration: .1 }, 1.85);
    });

    // 9. The closing curve. In a wide window its figure comes first, as the place the line is heading for. In a narrow one it comes with the point
    var close = $('#move-close'), tag = $('.v-tag', close), curve = uncover($('.on', close), CURVE, 190);
    undo.push(curve.drop);
    curve.el.style.mask = curve.mask;
    // It starts where the curve enters the screen: a phone crops the first third
    var spot = function (share) { return curve.path.getPointAtLength(curve.path.getTotalLength() * share).matrixTransform(curve.el.getScreenCTM()); };
    var edge = function () { var n = 0; while (n < 1000 && spot(n / 1000).x < 0) n += 5; return 1000 - n; };
    follow('close', narrow ? toLabel(close, tag, 380, function () { return 202 + top(); }) : toLabel(close, tag, 365, under), function (T) {
      T.fromTo(curve.path, { strokeDashoffset: edge }, { strokeDashoffset: 0, duration: 1 }, 0)
        .fromTo(tag, { opacity: 0 }, { opacity: 1, duration: narrow ? .1 : .15 }, narrow ? .9 : .75).set({}, {}, 1.05);
    });

    return function () { undo.concat(rolls.map(function (r) { return r.stop; })).forEach(function (f) { f(); }); moves = {}; };
  });

  // 2. The header: a ground and a tighter row once the page has moved 24 px. A state, so it is there with reduced motion too.
  var head = $('.live-head .v-head');
  function solid() { head.classList.toggle('is-solid', scrollY > 24); clock('head'); }

  /* The strip: the written spec of the move on screen, with its clock. The specs stay in the page for a screen reader. */
  state = $('.live-strip__at', strip);
  var button = $('button', strip), site = $('.live-site'), specs = $$('[data-move]');
  strip.hidden = false; button.hidden = still;
  function clock(name) {
    if (name !== now) return;
    var m = moves[name], text = '';
    if (name === 'head') text = head.classList.contains('is-solid') ? 'Tight' : 'Open';
    else if (still) text = 'Finished';
    else if (m && 'at' in m) text = Math.round(m.at * 100) + '% of its scroll';
    else if (m) text = Math.round(m.T.time() * 1000).toLocaleString('en-US') + ' of ' + Math.round(m.T.duration() * 1000).toLocaleString('en-US') + ' ms';
    if (state.textContent !== text) state.textContent = text;
  }
  function show(name) {
    if (name === now) return;
    now = name;
    strip.classList.toggle('is-low', name === 'close'); strip.classList.remove('is-open'); // on a phone the curve needs the room: a tap brings the spec back
    var from = $('[data-move="' + name + '"]'), n = specs.indexOf(from) + 1;
    $('.live-strip__n', strip).textContent = n + ' of ' + specs.length;
    $('.live-strip__name', strip).textContent = $('h2', from).textContent;
    ['what', 'token', 'when'].forEach(function (k) { $('.live-strip__' + k, strip).innerHTML = $('.' + k, from).innerHTML; });
    button.setAttribute('aria-disabled', String(!(moves[name] && moves[name].play))); // it keeps its place and the focus
    clock(name);
  }
  function look() {
    solid();
    var on = scrollY > 96 ? 'depth' : scrollY > 24 ? 'head' : 'hero';
    specs.forEach(function (s) { var box = document.getElementById('move-' + s.dataset.move); if (box && s.dataset.move !== 'hero' && box.getBoundingClientRect().top < innerHeight * .6) on = s.dataset.move; });
    show(on);
    var away = site.getBoundingClientRect().bottom < innerHeight * .7;
    strip.classList.toggle('is-away', away); strip.inert = away;
  }
  addEventListener('scroll', look, { passive: true }); addEventListener('resize', look); look();
  button.addEventListener('click', function () { var m = moves[now]; if (m && m.play) m.play(); });
  strip.addEventListener('click', function () { strip.classList.toggle('is-open'); });

  /* The hub's parts start ready to be used, not on their finished frame. The parts themselves are the motion chapter's. */
  function app() {
    if (still) html.classList.add('still');
    ['a-undo', 'a-touch'].forEach(function (id) { var s = $('[data-demo="' + id + '"] .stage'); if (s && s.cwPart) s.cwPart.begin(); });
    var rows = $('[data-demo="app-rows"] .stage'); if (rows && rows.cwPart) $$('.row', rows).forEach(function (r, n) { rows.cwPart.select(n, false); });
    sheet();
  }

  /* A row opens its sheet, and the call is made in it: the chapter's sheet and its working button, put together as in the hub */
  function sheet() {
    var box = $('#live-hub'), drawer = $('.drawer', box), rows = $$('.live-row', box), work = $('[data-demo="a-work"] .stage', box), from = null;
    if (!work || !work.cwPart) return;
    function set(row, typed) {
      var was = from; from = row;
      rows.forEach(function (r) { r.setAttribute('aria-expanded', String(r === row)); });
      drawer.classList.toggle('no-move', !!typed); // opened or closed from the keyboard: at once
      if (row) { $('.live-of', drawer).textContent = $('b', row).textContent; $('.live-cl', drawer).textContent = $('small', row).textContent; work.cwPart.begin(); }
      drawer.classList.toggle('is-open', !!row); drawer.inert = !row;
      if (row && typed) $('.close', drawer).focus({ preventScroll: true });
      if (!row && was) was.focus({ preventScroll: true });
    }
    rows.forEach(function (r) { r.addEventListener('click', function (e) { set(r, !e.detail); }); });
    $$('.close, .scrim', drawer).forEach(function (b) { b.addEventListener('click', function (e) { set(null, b.matches('.close') && !e.detail); }); });
    box.addEventListener('keydown', function (e) { if (e["key"] === 'Escape' && from) set(null, true); });
    set(null);
  }
})();
