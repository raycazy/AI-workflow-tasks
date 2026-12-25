/* Runs the demos, and only when the reader asks. At rest every demo is its finished frame, written in the HTML and CSS,
   so the page is whole without this file. Timelines live in demos.js, app parts in components.js. */
(() => {
  'use strict';
  const G = window.gsap, root = document.documentElement;
  const media = matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (s, e = document) => e.querySelector(s), $$ = (s, e = document) => [...e.querySelectorAll(s)];
  let chosen = false;
  const still = () => chosen || media.matches || !G;

  const demos = $$('.demo').map((el) => ({
    el, id: el.dataset.demo, stage: $('.stage', el), view: $('.view', el), range: $('.scrub', el),
    head: $('.score__head', el), time: $('.clock', el), clean: [], plays: 0
  }));

  /* Tokens are read from the CSS each time a demo is built, never repeated here. */
  const css = (n) => getComputedStyle(root).getPropertyValue(n).trim();
  const tokens = () => Object.fromEntries(['fast', 'base', 'panel', 'slow', 'enter', 'draw', 'sweep'].map((n) => [n, parseFloat(css('--cw-dur-' + n)) / 1000])
    .concat([['stagger', parseFloat(css('--cw-stagger')) / 1000]]));
  if (G) {
    G.registerPlugin(ScrollTrigger, CustomEase);
    const bezier = (n) => css(n).match(/\(([^)]+)\)/)[1];
    CustomEase.create('cwOut', bezier('--cw-ease-out'));
    CustomEase.create('cwDraw', bezier('--cw-ease-draw'));
    /* The wink has two of its own, as on the homepage. Nothing else uses them. */
    CustomEase.create('cwShut', '0.3, 0, 0.3, 1');
    CustomEase.create('cwWake', '0.2, 0.6, 0.2, 1');
    G.defaults({ ease: 'cwOut' });
  }

  const state = (d, s) => { d.el.dataset.state = s; };
  const slide = (d, p) => { d.range.value = Math.round(p * 100); d.range.style.setProperty('--p', p); }; /* --p is the blue part of the track */
  const paint = (d) => {
    const p = d.tl ? d.tl.progress() : 0;
    if (d.head) d.head.style.transform = `translateX(${p * 100}%)`;
    if (d.time) d.time.textContent = `${Math.round((d.tl ? d.tl.time() : 0) * 1000)} ms`;
    if (d.range && d.tl && !d.tl.paused()) slide(d, d.view.scrollTop / span(d));
  };
  const span = (d) => Math.max(1, d.view.scrollHeight - d.view.clientHeight);
  /* Where a framed page comes to rest. The wins are taller than a narrow frame: there it stops as the homepage's chart does, finished, 22% down the frame, and the slider goes on. */
  const restAt = window.cwRest = (d) => {
    const v = d.view, p = matchMedia('(max-width: 859px)').matches && $('.v-hold .v-plot', v);
    return p ? Math.min(1, (p.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - v.clientHeight * .22) / span(d)) : +v.dataset.rest;
  };
  const rest = (d) => { if (d.view) { d.view.scrollTop = restAt(d) * span(d); slide(d, restAt(d)); } };

  /* Back to the finished frame: everything the timeline touched is handed back to the HTML. */
  function stop(d) {
    if (d.ctx) d.ctx.revert();
    d.clean.splice(0).forEach((f) => f());
    d.ctx = d.tl = null;
    if (d.stage.cwPart) d.stage.cwPart.reset();
    delete d.stage.dataset.live;
  }
  function build(d) {
    stop(d);
    d.stage.dataset.live = '';
    d.ctx = G.context(() => { d.tl = window.cwDemos[d.id](d, tokens()); });
    d.tl.pause();
  }
  /* One thing at a time: whatever still runs goes back to its finished frame. */
  const halt = (but) => { hush(); demos.forEach((d) => { if (d !== but && d.el.dataset.state === 'playing') { stop(d); rest(d); paint(d); state(d, 'rest'); } }); };
  /* The button says Play until its demo has run once. */
  function again(d) {
    if (d.plays++) return;
    const b = $('.replay', d.el); b.lastChild.textContent = 'Replay';
    b.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play', 'Replay')); $('use', b).setAttribute('href', '#i-replay');
  }
  function play(d) {
    halt(d);
    if (still()) { stop(d); rest(d); paint(d); state(d, 'done'); return; }
    again(d); build(d); state(d, 'playing');
    d.tl.eventCallback('onUpdate', () => paint(d));
    d.tl.eventCallback('onComplete', () => {
      paint(d); state(d, 'done');
      if (!d.view) setTimeout(() => { if (d.el.dataset.state === 'done' && d.tl && !d.held) stop(d); });
    });
    /* The first frame is a cut: going back to the start is not part of the move. */
    d.stage.classList.add('mx-cut'); requestAnimationFrame(() => requestAnimationFrame(() => d.stage.classList.remove('mx-cut')));
    d.tl.play(0);
  }

  /* Real clips: they play on a click only, one thing at a time, and never off screen or on a hidden tab. */
  const clips = $$('.take').map((el) => ({ el, v: $('video', el), b: $('.replay', el), time: $('.clock', el) }));
  /* The drawn player, started by hand and not by its replay, follows the same rules. */
  const byHand = (d) => !d.tl && d.stage.dataset.video === 'playing';
  const hush = () => { clips.forEach((c) => c.v.pause()); demos.filter(byHand).forEach(stop); };
  clips.forEach((c) => {
    const word = c.b.lastChild, busy = () => !c.v.paused && !c.v.ended, name = c.b.getAttribute('aria-label').replace('Play: ', '');
    const tell = () => { const now = busy() ? 'Pause' : 'Play'; if (word.textContent !== now) { word.textContent = now; c.b.setAttribute('aria-label', `${now}: ${name}`); $('use', c.b).setAttribute('href', '#i-' + now.toLowerCase()); } c.time.textContent = `${c.v.currentTime.toFixed(2)} s`; };
    const tick = () => { tell(); if (busy()) requestAnimationFrame(tick); };
    c.v.controls = !G; /* without the scripts the browser's own controls stay */
    c.b.addEventListener('click', () => {
      if (busy()) { c.v.pause(); return; }
      halt();
      c.v.play().catch(() => { c.v.controls = true; });
    });
    c.v.addEventListener('play', tick);
    ['pause', 'ended'].forEach((n) => c.v.addEventListener(n, tell));
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });

  /* Nothing starts by itself. A mouse that moves onto a stage and stays a moment plays that demo once, and once more when it comes back.
     Left out: the films and the load test (button only), the three demos whose own move already follows the reader's mouse,
     and a demo the reader has taken over by hand. */
  const STAY = 120, follows = (d) => ['line-hover', 's-read'].includes(d.id) || d.id === 's-follow' && d.stage.cwPart.mouse();
  let over, timer, x, y;
  document.addEventListener('pointermove', (e) => {
    const moved = e.clientX !== x || e.clientY !== y; x = e.clientX; y = e.clientY;
    if (e.pointerType === 'touch' || !moved) return; /* the page scrolled under a resting mouse: not a question */
    const s = e.target.closest('.stage'), d = s && demos.find((v) => v.stage === s);
    if (d === over) return;
    over = d; clearTimeout(timer);
    if (!d || 'click' in d.el.dataset || follows(d)) return;
    timer = setTimeout(() => { if (!still() && !d.hand && !d.held && d.el.dataset.state !== 'playing') play(d); }, STAY);
  });
  document.documentElement.addEventListener('pointerleave', () => { over = null; clearTimeout(timer); });

  if ('IntersectionObserver' in window) {
    const eye = new IntersectionObserver((list) => {
      list.forEach((e) => {
        const d = demos.find((x) => x.stage === e.target);
        if (!e.isIntersecting && (d.ctx || byHand(d)) && !d.held) { stop(d); rest(d); paint(d); state(d, 'rest'); }
      });
    });
    demos.forEach((d) => eye.observe(d.stage));
    const far = new IntersectionObserver((list) => list.forEach((e) => { if (!e.isIntersecting) e.target.pause(); }));
    clips.forEach((c) => far.observe(c.v));
  }

  addEventListener('resize', () => demos.forEach((d) => { if (!d.tl) rest(d); }));

  demos.forEach((d) => {
    state(d, 'rest');
    $('.replay', d.el).addEventListener('click', () => {
      d.el.dataset.clicks = +(d.el.dataset.clicks || 0) + 1; play(d);
    });
    /* A real hand on a live part ends the replay and takes over. From then on only the button plays it. */
    if (d.stage.cwPart) ['pointerdown', 'keydown'].forEach((n) => d.stage.addEventListener(n, (e) => {
      if (!e.isTrusted) return;
      d.hand = true;
      if (d.tl) { stop(d); paint(d); state(d, 'rest'); }
    }, true));
    if (!d.view) return;
    new ResizeObserver(() => { if (d.el.dataset.state !== 'playing') rest(d); }).observe(d.view);
    d.range.addEventListener('input', () => {
      d.hand = true;
      const to = d.range.value / 100, first = !d.tl; d.range.style.setProperty('--p', to);
      /* Back at the top the moves that play once are ready again. */
      if (!still() && (first || !to)) build(d);
      if (d.tl) { d.tl.pause(); state(d, 'done'); }
      const once = first && G ? ScrollTrigger.getAll().filter((s) => s.scroller === d.view && s.vars.once).map((s) => s.animation) : [];
      d.view.scrollTop = to * span(d);
      /* Picked up at the end of the page: what lies above has been seen, so it stands finished. */
      if (once.length) { ScrollTrigger.update(); once.forEach((a) => { if (!a.paused()) a.progress(1); }); }
    });
  });

  /* Reduced motion: the switch, or the system setting, or no GSAP. */
  function motion() {
    root.classList.toggle('still', still()); hush();
    $$('.switch').forEach((b) => { b.setAttribute('aria-checked', still()); b.disabled = media.matches; });
    $$('.switch__why').forEach((p) => { p.hidden = !media.matches; });
    demos.forEach((d) => { stop(d); rest(d); paint(d); state(d, 'rest'); });
  }
  $$('.switch').forEach((b) => b.addEventListener('click', () => { chosen = !chosen; motion(); }));
  media.addEventListener('change', motion);
  motion();
  if (G) root.classList.add('ready');

  /* The index follows the section being read. */
  const links = $$('.index ol a');
  const spy = () => {
    const at = links.filter((a) => $(a.hash).getBoundingClientRect().top < innerHeight * .4).pop();
    links.forEach((a) => { if (a === at) { if (!a.hasAttribute('aria-current')) { a.setAttribute('aria-current', 'true'); const s = a.closest('ol'); s.scrollLeft = a.offsetLeft - s.offsetLeft - 20; } } else a.removeAttribute('aria-current'); });
    if (!at) $('.index ol').scrollLeft = 0;
  };
  let queued;
  addEventListener('scroll', () => { if (!queued) queued = requestAnimationFrame(() => { queued = 0; spy(); }); }, { passive: true });
  spy();

  /* ?hold=logo-build@0.5 stops one demo at half way, for stills and for frame by frame comparison. */
  const hold = new URLSearchParams(location.search).get('hold');
  if (hold && G) document.fonts.ready.then(() => {
    const [id, p] = hold.split('@'), d = demos.find((x) => x.id === id);
    if (!d) return;
    d.held = true; d.stage.scrollIntoView({ block: 'center', behavior: 'instant' });
    build(d); d.tl.progress(+p || 0, false).pause(); paint(d); state(d, 'held');
  });

  /* The frame meter in the last section. */
  window.cwMeter = (d, done) => {
    const gaps = []; let last, on = true;
    const step = (t) => { if (last) gaps.push(t - last); last = t; if (on) requestAnimationFrame(step); };
    requestAnimationFrame(step);
    d.clean.push(() => { on = false; });
    return () => { on = false; done(1000 / (gaps.reduce((a, b) => a + b, 0) / gaps.length), Math.max(...gaps)); };
  };
  window.cwRun = { demos, build, stop, play, still };
})();
