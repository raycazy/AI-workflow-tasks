/* Twelve more demos: six for the website, six for the app.
   Load after demos.js and before motion.js. Live parts first (no library), then the replays on window.cwDemos. */
(() => {
  'use strict';
  const $ = (s, e) => e.querySelector(s), $$ = (s, e) => [...e.querySelectorAll(s)];
  const G = window.gsap;

  const css = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  /* Not motion: how long something stays, or how long the pretend server takes. In ms, the clip in seconds. */
  const HOLD = { net: 900, save: 1600, late: 1000, undo: parseFloat(css('--cw-hold-undo')) || 6000, controls: 2000, clip: 6 };
  /* Not motion: how long the replay waits so a person can read. In seconds. */
  const WAIT = .4, READ = .8;
  /* Gesture distances in px, speed in px per ms. */
  const PULL = 64, HALF = .5, ACTION = 96, QUARTER = .25, FLICK = .4;
  /* The wrong halves break the rules on purpose. These values appear nowhere else. */
  const WRONG = { drop: 1, step: .12, spin: .8, count: 1.4 };

  const ms = (n) => parseFloat(css('--cw-dur-' + n));
  const moves = () => ms('fast') > 1;
  const px = (n) => Math.round(n) + ' px';

  const part = (id, make) => { const s = document.querySelector(`[data-demo="${id}"] .stage`); if (s) { s.cwPart = make(s); s.cwPart.reset(); } };
  /* A change of state with no move: the start of a replay, and going back to the finished frame. */
  const cut = (s, fn) => { s.classList.add('mx-cut'); fn(); s.getBoundingClientRect(); s.classList.remove('mx-cut'); };
  const say = (box, key) => $$('[data-k]', box).forEach((e) => e.classList.toggle('is-on', e.dataset.k === key));
  const tries = (s, map) => $$('[data-try]', s).forEach((b) => b.addEventListener('click', () => map[b.dataset.try]()));
  const clock = () => {
    const ids = new Set();
    return {
      after(wait, fn) { const id = setTimeout(() => { ids.delete(id); fn(); }, wait); ids.add(id); },
      clear() { ids.forEach(clearTimeout); ids.clear(); }
    };
  };
  const animate = (el, frames, dur, more) => moves() && el.animate(frames, { duration: ms(dur), easing: css('--cw-ease-out'), ...more });
  const settle = (els) => els.forEach((e) => e.getAnimations().forEach((a) => a.cancel()));

  /* One value takes the place of another: the old one leaves, then the new one arrives. dy is the way it travels. */
  function swap(el, text, dy = 0) {
    if (el.textContent === text) return;
    if (moves()) {
      const old = el.cloneNode(true);
      old.classList.add('mx-old'); old.setAttribute('aria-hidden', 'true'); el.after(old);
      animate(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateY(${-dy}px)` }], 'fast', { fill: 'forwards' }).finished.then(() => old.remove(), () => {});
      animate(el, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], 'base', { delay: ms('fast'), fill: 'backwards' });
    }
    el.textContent = text;
  }
  const unswap = (box) => { $$('.mx-old', box).forEach((e) => { settle([e]); e.remove(); }); settle($$('.mx-fig b, dd', box)); };

  /* Rows that stay glide from where they were. */
  function glide(rows, change) {
    const was = rows.map((r) => r.getBoundingClientRect().top);
    change();
    rows.forEach((r, i) => {
      const dy = was[i] - r.getBoundingClientRect().top;
      if (dy && !r.hidden) animate(r, [{ transform: `translateY(${dy}px)` }, { transform: 'none' }], 'base');
    });
  }

  /* ---------- website ---------- */

  /* The light under the pointer, with the homepage's own values. It draws only while it still has a way to go. */
  part('s-follow', (s) => {
    const NEAR = 140, FRAME = 50, LEAN = [18, 12], EDGE = .04, PULSE = 1000; /* ms, ms, px of a 1440 page, share of the light's box, ms */
    const svg = $('.v-face', s), face = $('.v-move', s), lamp = $('.v-lamp', s), spot = $('.v-spot', s), wink = $('.v-wink', s), lid = $('.v-lid', s), glow = $('.v-glow', s), spark = $('.v-spark', s);
    const BOX = { x: 866, y: 160, w: 550, h: 510 }, REST = { x: 0, y: 0, lx: .5, ly: .3 }, at = { ...REST }, to = { ...REST };
    let frame = 0, then = 0, down;
    const mouse = () => innerWidth >= 768 && matchMedia('(hover: hover) and (pointer: fine)').matches;
    const paint = () => { face.style.transform = `translate(${at.x.toFixed(2)}px, ${at.y.toFixed(2)}px)`; spot.style.transform = `translate(${(BOX.x + at.lx * BOX.w).toFixed(1)}px, ${(BOX.y + at.ly * BOX.h).toFixed(1)}px)`; };
    const step = (now) => {
      const k = 1 - Math.exp(-Math.min(now - then, FRAME) / NEAR); let far = 0; then = now;
      Object.keys(at).forEach((p) => { at[p] += (to[p] - at[p]) * k; far = Math.max(far, Math.abs(to[p] - at[p]) * (p[0] === 'l' ? 100 : 1)); });
      paint(); frame = far > .04 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => { if (!frame) { then = performance.now(); frame = requestAnimationFrame(step); } };
    const near = (v) => Math.max(EDGE, Math.min(1 - EDGE, v));
    const inside = (x, y) => new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse());
    const aim = (x, y) => {
      const r = s.getBoundingClientRect(), p = inside(x, y), px = r.width / 1440 / svg.getScreenCTM().a;
      to.x = ((x - r.left) / r.width - .5) * LEAN[0] * px; to.y = ((y - r.top) / r.height - .5) * LEAN[1] * px;
      to.lx = near((p.x - BOX.x) / BOX.w); to.ly = near((p.y - BOX.y) / BOX.h);
      svg.classList.add('is-live'); lamp.classList.add('is-on'); wake();
    };
    const leave = () => { to.x = to.y = 0; lamp.classList.remove('is-on'); wake(); };
    /* Touch: one pulse of the line and one wink. */
    const answer = () => {
      if (!moves() || glow.getAnimations().length) return;
      svg.classList.add('is-live'); wink.classList.add('is-live');
      lid.animate([{ transform: 'none', easing: 'cubic-bezier(0.3, 0, 0.3, 1)' }, { transform: 'scaleY(0.04)', offset: .4 }, { transform: 'scaleY(0.04)', offset: .5, easing: 'cubic-bezier(0.2, 0.6, 0.2, 1)' }, { transform: 'none' }], { duration: ms('panel') }).finished.then(() => wink.classList.remove('is-live'), () => {});
      spark.animate([{ strokeDashoffset: .14 }, { strokeDashoffset: -.95 }], { duration: ms('enter'), easing: 'cubic-bezier(0.45, 0, 0.3, 1)' });
      spark.animate([{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: ms('enter') });
      glow.animate([{ opacity: 0 }, { opacity: 1, offset: .25 }, { opacity: 1, offset: .5 }, { opacity: 0 }], { duration: PULSE });
    };
    s.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' && !('live' in s.dataset) && mouse() && moves()) aim(e.clientX, e.clientY); });
    s.addEventListener('pointerleave', () => { if (!('live' in s.dataset) && svg.classList.contains('is-live')) leave(); });
    s.addEventListener('pointerdown', (e) => { down = e.pointerType === 'touch' ? e : null; });
    s.addEventListener('pointerup', (e) => {
      if (!down || Math.hypot(e.clientX - down.clientX, e.clientY - down.clientY) > 10) return;
      const p = inside(e.clientX, e.clientY); if (p.x > 840 && p.x < 1450 && p.y > 130 && p.y < 720) answer();
    });
    return {
      aim, leave, answer, mouse, PULSE: PULSE / 1000,
      on: (x, y) => { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM()), r = s.getBoundingClientRect(); return { x: p.x - r.left, y: p.y - r.top }; },
      reset() { cancelAnimationFrame(frame); frame = 0; settle([lid, spark, glow]); wink.classList.remove('is-live'); cut(s, () => { lamp.classList.remove('is-on'); svg.classList.remove('is-live'); }); Object.assign(at, REST); Object.assign(to, REST); paint(); }
    };
  });

  part('w-page', (s) => {
    const home = $('.mx-home', s), study = $('.mx-case', s), big = $('.mx-big', s), wins = $$('.mx-win', s);
    const rest = $$('.mx-in', study), old = [...home.children];
    let live, from = 0;
    const show = (p) => { s.dataset.at = p; home.inert = p !== 'home'; study.inert = p !== 'case'; };
    const fill = (i) => {
      from = i; const d = wins[i].dataset;
      big.textContent = d.fig; $('.mx-name', s).textContent = d.name; $('.mx-brand', s).textContent = d.brand; $('.mx-rpv', s).textContent = d.rpv; $('.mx-sig', s).textContent = d.sig;
    };
    /* Where the figure sits on the card, seen from its place on the case study. */
    const place = (i) => { const a = $('b', wins[i]).getBoundingClientRect(), b = big.getBoundingClientRect(); return { x: a.left - b.left, y: a.top - b.top, scale: a.height / b.height }; };
    const LATER = { immediateRender: false };
    const into = (T, at, i, t, p) => {
      T.call(() => { fill(i); show('both'); }, null, at).set([$('b', wins[i]), ...rest], { opacity: 0 }, at)
        .fromTo(big, { ...p }, { x: 0, y: 0, scale: 1, duration: t.slow, data: 'The result travels', ...LATER }, at)
        .fromTo(old, { opacity: 1 }, { opacity: 0, duration: t.fast, data: 'Old page out', ...LATER }, at)
        .fromTo(rest, { opacity: 0 }, { opacity: 1, duration: t.base, data: 'New page in', ...LATER }, at + t.slow / 2)
        .call(() => show('case'), null, at + t.slow);
      return at + t.slow;
    };
    const back = (T, at, i, t, p) => {
      T.call(() => show('both'), null, at).set([$('b', wins[i]), ...old], { opacity: 0 }, at)
        .fromTo(big, { x: 0, y: 0, scale: 1 }, { ...p, duration: t.panel, data: 'And back', ...LATER }, at)
        .fromTo(rest, { opacity: 1 }, { opacity: 0, duration: t.fast, data: 'Case study out', ...LATER }, at)
        .fromTo(old, { opacity: 0 }, { opacity: 1, duration: t.base, data: 'Results in', ...LATER }, at + t.panel / 2)
        .set($('b', wins[i]), { opacity: 1 }, at + t.panel).call(() => show('home'), null, at + t.panel);
      return at + t.panel;
    };
    const end = () => { if (!live) return; live.kill(); live = null; G.set([big, ...rest, ...old, ...wins.map((w) => $('b', w))], { clearProps: 'all' }); };
    const go = (to, i) => {
      end();
      const done = () => { end(); fill(i); show(to); (to === 'case' ? $('.mx-back', s) : wins[i]).focus({ preventScroll: true }); };
      if (!G || !moves()) return done();
      if (to === 'case') fill(i);
      const t = Object.fromEntries(['fast', 'base', 'panel', 'slow'].map((n) => [n, ms(n) / 1000]));
      live = G.timeline({ onComplete: done }); (to === 'case' ? into : back)(live, 0, i, t, place(i));
    };
    wins.forEach((w, i) => w.addEventListener('click', () => go('case', i)));
    $('.mx-back', s).addEventListener('click', () => go('home', from));
    return { show, fill, place, into, back, wins, reset() { end(); fill(0); show('case'); } };
  });

  part('w-menu', (s) => {
    const site = $('[data-side=right] .mx-site', s), btn = $('.mx-burger', site), list = $('.mx-menu', site);
    const open = (on) => { btn.setAttribute('aria-expanded', on); site.classList.toggle('is-open', on); list.inert = !on; };
    const isOpen = () => btn.getAttribute('aria-expanded') === 'true';
    const byKey = (fn) => cut(s, fn); /* from the keyboard: at once */
    btn.addEventListener('click', (e) => { const go = () => open(!isOpen()); e.detail ? go() : byKey(go); });
    site.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { byKey(() => open(false)); btn.focus(); } });
    site.addEventListener('click', (e) => {
      if (e.target.closest('.mx-burger')) return;
      if (e.target.closest('a')) e.preventDefault();
      if (isOpen() && !e.target.closest('.mx-menu') || e.target.closest('a')) { open(false); btn.focus({ preventScroll: true }); }
    });
    return { open, btn, reset() { cut(s, () => open(true)); } };
  });

  part('w-faq', (s) => {
    const rows = $$('.mx-qa', s);
    const open = (i, on) => { rows[i].classList.toggle('is-open', on); $('button', rows[i]).setAttribute('aria-expanded', on); $('.mx-a', rows[i]).inert = !on; };
    rows.forEach((r, i) => $('button', r).addEventListener('click', () => open(i, !r.classList.contains('is-open'))));
    return { open, rows, set(n) { cut(s, () => rows.forEach((r, i) => open(i, i === n))); }, reset() { this.set(0); } };
  });

  part('w-form', (s) => {
    const form = $('form', s), mail = $('#mx-mail', s), store = $('#mx-store', s), send = $('.mx-send', s), note = $('.mx-note', s), sent = $('.mx-sent', s), c = clock();
    const good = () => /^\S+@\S+\.[a-z]{2,}$/i.test(mail.value);
    let next = 'works';
    const wrong = (on) => { mail.setAttribute('aria-invalid', on); $('.mx-msg', s).classList.toggle('is-on', on); };
    const state = (v) => {
      s.dataset.form = v; say(send, v === 'sent' ? 'idle' : v);
      send.setAttribute('aria-disabled', v === 'sending'); form.setAttribute('aria-busy', v === 'sending');
      mail.readOnly = store.readOnly = v === 'sending';
      form.inert = v === 'sent'; sent.inert = v !== 'sent';
      note.classList.toggle('is-on', v === 'failed');
      if (v === 'failed') note.textContent = 'We could not send it. Your answers are still here.';
      if (v === 'sent') $('.mx-to', s).textContent = mail.value;
    };
    const start = (value) => { c.clear(); mail.value = value; note.textContent = ''; wrong(false); state('idle'); };
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      if (s.dataset.form === 'sending') return;
      wrong(!good()); if (!good()) { mail.focus({ preventScroll: true }); return; }
      const works = next === 'works'; next = 'works';
      state('sending');
      c.after(HOLD.net, () => { state(works ? 'sent' : 'failed'); if (works) sent.focus({ preventScroll: true }); });
    });
    mail.addEventListener('input', () => { if (good()) wrong(false); });
    const from = (value, then) => () => { cut(s, () => start(value)); next = then; };
    tries(s, { works: from('you@yourstore.com', 'works'), fails: from('you@yourstore.com', 'fails'), wrong: from('you@yourstore', 'works') });
    return { state, wrong, send, mail, begin() { cut(s, () => start('you@yourstore')); }, reset() { next = 'works'; cut(s, () => { start('you@yourstore.com'); state('sent'); }); } };
  });

  part('w-video', (s) => {
    const bar = $('.mx-controls', s), seek = $('.mx-seek', s), time = $('.mx-time', s), cap = $('.mx-cap', s), big = $('.mx-play', s), toggle = $('.mx-toggle', s), c = clock();
    const line = $('.mx-curve', s), SCENE = 2; /* the second scene starts at two seconds */
    const at = (t) => '0:0' + Math.floor(t + .001);
    let t = HOLD.clip, last, frame;
    /* The picture at a given second. A real player shows its video here. */
    const draw = (v) => {
      t = v; const two = v >= SCENE, p = moves() ? Math.min(1, Math.max(0, (v - SCENE) / (ms('draw') / 1000))) : +two;
      $('.mx-s1', s).classList.toggle('is-on', !two); $('.mx-s2', s).classList.toggle('is-on', two);
      line.style.clipPath = `inset(-20% ${100 - 102 * (p < .5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2)}% -20% -2%)`;
      cap.textContent = two ? 'Conversion rate rose 25.3%.' : 'The test: the cart button stays in view.';
      seek.value = moves() ? v : Math.floor(v); seek.style.setProperty('--p', seek.value / HOLD.clip); seek.setAttribute('aria-valuetext', `${Math.floor(v)} of ${HOLD.clip} seconds`);
      time.textContent = `${at(v)} / ${at(HOLD.clip)}`;
    };
    const controls = (on) => { bar.classList.toggle('is-on', on); bar.inert = !on && !s.matches(':focus-within'); };
    const state = (v) => {
      s.dataset.video = v; const on = v === 'playing';
      toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
      $('span', big).textContent = v === 'end' ? 'Watch again' : 'Watch'; big.inert = v !== 'poster' && v !== 'end';
      cap.classList.toggle('is-on', v !== 'poster'); controls(v !== 'poster');
    };
    const stop = () => { cancelAnimationFrame(frame); last = 0; c.clear(); };
    const wake = () => { c.clear(); if (s.dataset.video === 'poster') return; controls(true); if (s.dataset.video === 'playing') c.after(HOLD.controls, () => { if (!bar.matches(':focus-within')) controls(false); }); };
    const step = (now) => {
      if (last) draw(Math.min(HOLD.clip, t + (now - last) / 1000));
      last = now;
      if (t >= HOLD.clip) { stop(); state('end'); } else frame = requestAnimationFrame(step);
    };
    const play = () => { stop(); if (t >= HOLD.clip) draw(0); state('playing'); wake(); frame = requestAnimationFrame(step); };
    const pause = () => { stop(); state('paused'); };
    big.addEventListener('click', () => { play(); toggle.focus({ preventScroll: true }); });
    toggle.addEventListener('click', () => (s.dataset.video === 'playing' ? pause() : play()));
    seek.addEventListener('input', () => { const v = +seek.value; stop(); draw(v); state(v >= HOLD.clip ? 'end' : 'paused'); });
    s.addEventListener('pointermove', (e) => { if (e.isTrusted) wake(); });
    s.addEventListener('focusin', wake);
    return { draw, state, controls, stop, big, bar, reset() { stop(); cut(s, () => { draw(HOLD.clip); state('end'); }); } };
  });

  /* ---------- app ---------- */

  part('a-empty', (s) => {
    const box = $('.mx-first', s), none = $('.mx-none', s), list = $('.mx-list', s);
    const show = (v) => { box.dataset.list = v; none.inert = v !== 'none'; list.inert = v !== 'one'; $('.mx-n', s).textContent = v === 'one' ? 1 : 0; };
    $('.btn', none).addEventListener('click', () => { show('one'); $('li', list).focus({ preventScroll: true }); });
    tries(s, { empty: () => show('none') });
    return { show, btn: $('.btn', none), begin() { cut(s, () => show('wait')); }, reset() { cut(s, () => show('one')); } };
  });

  part('a-undo', (s) => {
    const rows = $$('.mx-item', s), bar = $('.mx-undo', s), text = $('p', bar), line = $('.mx-left', s), btn = $('.btn', bar), c = clock();
    let gone, left, since, run;
    const count = () => { $('.mx-n', s).textContent = rows.filter((r) => !r.hidden).length; };
    const bare = (on) => { bar.classList.toggle('is-on', on); bar.inert = !on; };
    /* The clock: 6 seconds in all, stopped while the pointer or the focus is on the bar. */
    const hold = () => { if (!since) return; left -= performance.now() - since; since = 0; c.clear(); if (run) run.pause(); };
    const go = () => { if (since || !gone || !left) return; since = performance.now(); c.after(left, expire); if (run) run.play(); };
    const expire = () => { since = left = 0; gone = null; bare(false); };
    const quiet = () => { c.clear(); since = left = 0; if (run) run.cancel(); run = null; };
    const close = (i, live) => {
      quiet(); settle(rows); gone = rows[i];
      const leave = () => { glide(rows, () => { gone.hidden = true; }); count(); };
      const fade = animate(gone, [{ opacity: 1 }, { opacity: 0 }], 'fast', { fill: 'forwards' }), row = gone;
      if (fade) fade.finished.then(() => { if (row === gone) leave(); fade.cancel(); }, () => {}); else leave();
      text.textContent = moves() ? 'Test closed' : `Test closed. You have ${HOLD.undo / 1000} seconds.`;
      if (bar.classList.contains('is-on')) cut(bar, () => bare(false));
      bare(true);
      if (live) { left = HOLD.undo; if (moves()) run = line.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: HOLD.undo, fill: 'forwards' }); go(); }
    };
    const undo = () => {
      if (!gone) return; const row = gone; quiet(); gone = null; settle(rows);
      glide(rows.filter((r) => r !== row), () => { row.hidden = false; }); count(); bare(false);
      animate(row, [{ opacity: 0 }, { opacity: 1 }], 'base', { delay: ms('base') / 2, fill: 'backwards' });
      return row;
    };
    rows.forEach((r, i) => $('button', r).addEventListener('click', (e) => { close(i, true); if (!e.detail) btn.focus({ preventScroll: true }); }));
    btn.addEventListener('click', () => { const r = undo(); if (r) $('button', r).focus({ preventScroll: true }); });
    bar.addEventListener('pointerenter', hold); bar.addEventListener('focusin', hold);
    ['pointerleave', 'focusout'].forEach((n) => bar.addEventListener(n, () => requestAnimationFrame(() => { if (!bar.matches(':hover, :focus-within')) go(); })));
    const all = (n) => { quiet(); settle(rows); gone = null; rows.forEach((r, i) => { r.hidden = i < n; }); count(); bare(false); };
    tries(s, { all: () => all(0) });
    return { close, undo, expire, line, btn, rows, begin() { cut(s, () => all(0)); }, reset() { cut(s, () => { all(2); gone = rows[1]; text.textContent = moves() ? 'Test closed' : `Test closed. You have ${HOLD.undo / 1000} seconds.`; bare(true); }); } };
  });

  part('a-work', (s) => {
    const box = $('[data-call]', s), btn = $('.mx-call', s), note = $('.mx-note', box), c = clock();
    let next = 'works', clicks = 0, sent = 0;
    const tally = () => { $('.mx-c', box).textContent = clicks; $('.mx-r', box).textContent = sent; };
    const tell = (t) => { note.classList.toggle('is-on', !!t); if (t) note.textContent = t; };
    const state = (v) => {
      box.dataset.call = v; say(btn, v);
      btn.setAttribute('aria-disabled', v === 'working' || v === 'done'); btn.setAttribute('aria-busy', v === 'working');
      tell(v === 'failed' ? 'That did not save. V1 is not called yet.' : '');
    };
    const click = () => {
      clicks++;
      const free = box.dataset.call === 'idle' || box.dataset.call === 'failed';
      if (free) { sent++; state('working'); c.clear(); c.after(HOLD.late, () => tell('Still saving')); }
      tally(); return free;
    };
    const answer = (v) => { c.clear(); state(v); };
    btn.addEventListener('click', () => { if (!click()) return; const v = next === 'works' ? 'done' : 'failed'; next = 'works'; c.after(HOLD.save, () => answer(v)); });
    const start = (then) => { c.clear(); clicks = sent = 0; next = then; cut(s, () => { state('idle'); note.textContent = ''; tally(); }); };
    tries(s, { works: () => start('works'), fails: () => start('fails') });
    return { click, answer, btn, begin() { start('works'); }, reset() { start('works'); clicks = 3; sent = 2; cut(s, () => { state('done'); tally(); }); } };
  });

  part('a-offline', (s) => {
    const box = $('[data-net]', s), why = $('.mx-why', s), when = $('.mx-when', box), btn = $('.mx-again', s), c = clock();
    const SETS = [['+2.4%', '2.55%', '2.49%', '07:10'], ['+2.8%', '2.56%', '2.49%', '09:40'], ['+1.9%', '2.54%', '2.49%', '11:15']];
    let off = false, now = 0;
    const numbers = (n) => { now = n; [['.mx-fig b', 0], ['.mx-v1', 1], ['.mx-ct', 2]].forEach(([q, k]) => swap($(q, box), SETS[n][k])); when.textContent = SETS[n][3]; };
    const state = (v) => {
      const busy = v === 'working'; btn.setAttribute('aria-disabled', busy); if (!busy) box.dataset.net = v; /* a retry keeps the last answer on screen */
      say(btn, { ok: 'refresh', working: 'working' }[v] || 'again');
      const words = { ok: 'Up to date', failed: 'Could not refresh', offline: 'You are offline' }[v];
      if (words && why.textContent !== words) { why.textContent = words; settle([why]); animate(why, [{ opacity: 0 }, { opacity: 1 }], 'fast'); }
    };
    const answer = (v) => { c.clear(); state(v); if (v === 'ok') numbers(Math.min(now + 1, 2)); };
    const ask = (v) => { state('working'); c.clear(); c.after(HOLD.net, () => answer(v)); };
    btn.addEventListener('click', () => { if (btn.getAttribute('aria-disabled') !== 'true') ask(off ? 'offline' : 'ok'); });
    tries(s, { fail: () => { off = false; ask('failed'); }, offline: () => { off = true; answer('offline'); }, online: () => { off = false; ask('ok'); } });
    const still = (n) => { c.clear(); now = n; [['.mx-fig b', 0], ['.mx-v1', 1], ['.mx-ct', 2]].forEach(([q, k]) => { $(q, box).textContent = SETS[n][k]; }); when.textContent = SETS[n][3]; unswap(box); };
    return { state, answer, btn, begin() { off = false; cut(s, () => { still(0); state('ok'); settle([why]); }); }, reset() { off = true; cut(s, () => { still(1); state('offline'); settle([why]); }); } };
  });

  part('a-live', (s) => {
    const box = $('[data-side=right] .mx-panel', s), fig = $('.mx-fig b', box), note = $('.mx-from', box), dir = $('.mx-dir .mx-ico', box);
    const STEPS = [['+2.4%', '2.55%', '9,485', '07:10'], ['+2.8%', '2.56%', '9,612', '09:40'], ['+1.9%', '2.54%', '9,731', '11:15'], ['+3.2%', '2.57%', '9,804', '11:15']];
    const ORDER = [2, 0, 1, 3]; /* the same steps, lowest first */
    const plain = (n) => { ['.mx-v1', '.mx-vis', '.mx-when'].forEach((q, k) => { $(q, box).textContent = STEPS[n][k + 1]; }); };
    let at = 2, tick = 0;
    const words = (up, was) => { dir.dataset.dir = up ? 'up' : 'down'; note.textContent = `${up ? 'Up' : 'Down'} from ${was}`; };
    const later = () => { $('.mx-when', box).textContent ='11:' + (20 + (tick++ % 8) * 5); };
    const next = (by) => { const n = ORDER[ORDER.indexOf(at) + by]; if (n === undefined) return; to(n); later(); };
    const ends = () => { $('[data-try=up]', s).setAttribute('aria-disabled', at === ORDER[3]); $('[data-try=down]', s).setAttribute('aria-disabled', at === ORDER[0]); };
    const to = (n) => {
      const was = STEPS[at][0], up = parseFloat(STEPS[n][0]) > parseFloat(was); at = n;
      ends(); unswap(box); plain(n); if (STEPS[n][0] === was) return;
      swap(fig, STEPS[n][0], up ? 8 : -8); words(up, was);
      $('.sr', box).textContent = `V1 uplift is now ${STEPS[n][0]}, ${up ? 'up' : 'down'} from ${was}`;
    };
    const still = (n, up, was) => { at = n; ends(); unswap(box); fig.textContent = STEPS[n][0]; plain(n); words(up, was); };
    tries(s, {
      up: () => next(1), down: () => next(-1), same: later
    });
    return { to, begin() { still(0, true, '+2.1%'); }, reset() { still(2, false, '+2.8%'); $('.sr', box).textContent = ''; } };
  });

  part('a-touch', (s) => {
    const dev = $('.mx-dev', s), list = $('.mx-pull', s), word = $('.mx-word', s), fill = $('#mx-fill path', s), when = $('.mx-when', s);
    const items = $$('.mx-swipe', s), fronts = $$('.mx-front', s), over = $('.mx-over', s), sheet = $('.mx-sheet', s), scrim = $('.mx-scrim', over), c = clock();
    let last;
    const read = (k, f, m) => { $$('[data-read]', s).forEach((r) => { const on = r.dataset.read === k; r.classList.toggle('is-on', on); if (!on) $$('.mx-f, .mx-m', r).forEach((e) => { e.textContent = '0 px'; }); }); const r = $(`[data-read=${k}]`, s); $('.mx-f', r).textContent = px(f); $('.mx-m', r).textContent = px(m); };
    /* While the finger is down there is no transition. On release the class goes, and CSS takes over from that point. */
    const held = (el, on) => el.classList.toggle('is-held', on);

    /* Pull: half the travel, and stiffer once the refresh is sure. */
    let y = 0;
    const shift = (v) => { y = v; list.style.transform = v ? `translateY(${v}px)` : ''; };
    const arc = (p) => { fill.setAttribute('stroke-dashoffset', 1000 * (1 - p)); };
    const pull = (f) => {
      if (dev.dataset.refresh === 'busy') return;
      f = Math.max(0, f); const m = f * HALF; held(list, true); dev.dataset.refresh = 'pull';
      shift(m > PULL ? PULL + (m - PULL) * .3 : m); arc(Math.min(1, y / PULL));
      word.textContent = y >= PULL ? 'Let go to refresh' : 'Pull to refresh'; read('pull', f, y);
    };
    const fresh = () => { dev.dataset.refresh = 'idle'; when.textContent = '11:15'; shift(0); };
    const refresh = (room) => { dev.dataset.refresh = 'busy'; arc(1); word.textContent = 'Getting new numbers'; if (room) shift(PULL); c.after(HOLD.net, fresh); };
    const pullEnd = () => { held(list, false); if (dev.dataset.refresh !== 'pull') return; if (y >= PULL) refresh(true); else { dev.dataset.refresh = 'idle'; shift(0); } };

    /* Swipe: the full travel up to the width of the button, then stiff. */
    const slide = (i, x) => { fronts[i].style.transform = x ? `translateX(${x}px)` : ''; items[i].classList.toggle('is-open', x < 0); };
    const opened = (i, on) => { slide(i, on ? -ACTION : 0); items[i].dataset.open = on; $('.mx-act', items[i]).tabIndex = on ? 0 : -1; };
    const swipe = (i, f, was = 0) => { held(fronts[i], true); let x = Math.min(0, was + f); if (x < -ACTION) x = -ACTION + (x + ACTION) * .25; slide(i, x); read('swipe', Math.abs(f), -x); return x; };
    const swipeEnd = (i, x, v = 0) => { held(fronts[i], false); const on = v < -FLICK || (v <= FLICK && x <= -ACTION / 2); opened(i, on); $('[data-read=swipe] .mx-m', s).textContent = px(on ? ACTION : 0); };
    const shutRows = () => items.forEach((_, i) => { if (items[i].dataset.open === 'true') opened(i, false); });

    /* Sheet: the full travel, down only. The dim follows it. */
    const tall = () => sheet.offsetHeight;
    const lift = (f) => { const m = Math.max(0, f); held(over, true); sheet.style.transform = `translateY(${m}px)`; scrim.style.opacity = 1 - m / tall(); read('sheet', m, m); return m; };
    const show = (on) => { held(over, false); sheet.style.transform = scrim.style.opacity = ''; over.classList.toggle('is-open', on); over.inert = !on; };
    const liftEnd = (m, v = 0) => show(!(v > FLICK || m > tall() * QUARTER));
    const open = (i) => { shutRows(); last = i; $('.mx-of', s).textContent = $('b', fronts[i]).textContent; $('.mx-cl', s).textContent = $('small', fronts[i]).textContent; show(true); };

    /* One finger, three things it can hold. */
    const drag = (el, axis, on) => {
      let p;
      el.addEventListener('pointerdown', (e) => { if (e.button || e.target.closest('.ib, .mx-act')) return; p = { x: e.clientX, y: e.clientY, at: 0, trail: [[e.timeStamp, axis === 'x' ? e.clientX : e.clientY]] }; });
      el.addEventListener('pointermove', (e) => {
        if (!p) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        if (!p.on) { if (Math.hypot(dx, dy) < 6) return; if ((Math.abs(dx) > Math.abs(dy)) !== (axis === 'x')) { p = null; return; } p.on = true; el.setPointerCapture(e.pointerId); on.start && on.start(); }
        p.trail = [...p.trail, [e.timeStamp, axis === 'x' ? e.clientX : e.clientY]].filter(([t]) => e.timeStamp - t < 100);
        p.at = on.move(axis === 'x' ? dx : dy);
      });
      const end = (e) => {
        if (!p) return; const q = p; p = null; if (!q.on) return;
        const [t, v] = q.trail[0], n = axis === 'x' ? e.clientX : e.clientY, dt = e.timeStamp - t;
        el.dataset.dragged = ''; setTimeout(() => delete el.dataset.dragged);
        on.end(q.at, e.type === 'pointerup' && dt > 0 ? (n - v) / dt : 0);
      };
      el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
    };
    drag(list, 'y', { move: pull, end: pullEnd });
    items.forEach((li, i) => { let was = 0; drag(li, 'x', { start() { was = li.dataset.open === 'true' ? -ACTION : 0; items.forEach((_, n) => { if (n !== i) opened(n, false); }); }, move: (f) => swipe(i, f, was), end: (x, v) => swipeEnd(i, x, v) }); });
    drag(sheet, 'y', { move: lift, end: liftEnd });

    fronts.forEach((b, i) => b.addEventListener('click', () => { if (items[i].hasAttribute('data-dragged') || list.hasAttribute('data-dragged')) return; if (items[i].dataset.open === 'true') return opened(i, false); open(i); $('.mx-shut', s).focus({ preventScroll: true }); }));
    $$('.mx-act', s).forEach((b, i) => b.addEventListener('click', () => { opened(i, false); glide(items, () => { items[i].hidden = true; }); $('.mx-n', s).textContent = items.filter((x) => !x.hidden).length; }));
    $('.mx-refresh', s).addEventListener('click', () => { if (dev.dataset.refresh === 'idle') refresh(true); });
    const shut = () => { show(false); if (last !== undefined) fronts[last].focus({ preventScroll: true }); };
    $('.mx-shut', s).addEventListener('click', shut); scrim.addEventListener('click', shut);
    dev.addEventListener('keydown', (e) => { if (e.key === 'Escape' && over.classList.contains('is-open')) shut(); });

    const clear = () => { c.clear(); settle(items); dev.dataset.refresh = 'idle'; [list, over, ...fronts].forEach((e) => held(e, false)); shift(0); arc(1); word.textContent = 'Pull to refresh'; items.forEach((li, i) => { li.hidden = false; opened(i, false); }); $('.mx-n', s).textContent = items.length; show(false); $$('.mx-f, .mx-m', s).forEach((e) => { e.textContent = '0 px'; }); $$('[data-read]', s).forEach((r) => r.classList.remove('is-on')); };
    return {
      pull, pullEnd, swipe, swipeEnd, lift, liftEnd, open, tall, dev, fronts, sheet, title: $('.mx-title', s), finger: $('.mx-finger', s),
      begin() { cut(s, () => { clear(); when.textContent = '09:40'; }); },
      reset() { cut(s, () => { clear(); when.textContent = '11:15'; opened(1, true); read('swipe', 110, ACTION); }); }
    };
  });

  /* ---------- the replays ---------- */
  if (!G || !window.cwDemos) return;

  const act = (T, at, fn, dur, name) => { T.call(fn, null, at); if (name) T.to({}, { duration: dur, data: name }, at); return at + dur; };
  function pointer(d, T, t) {
    const c = $('.cur', d.stage), box = c.parentNode.getBoundingClientRect();
    T.set(c, { opacity: 1, x: box.width * .82, y: box.height * .9 }, 0);
    return {
      to(el, at, fx = .5, fy = .6) { const r = el.getBoundingClientRect(); T.to(c, { x: r.left - box.left + r.width * fx, y: r.top - box.top + r.height * fy, duration: t.slow, ease: 'cwDraw' }, at); return at + t.slow + .08; },
      away(at) { T.to(c, { opacity: 0, duration: t.fast }, at); }
    };
  }
  /* The pretend click: the button goes down and comes up. Only the look, the replay calls the part itself. */
  const press = (d, T, el, at, t) => { T.call(() => el.classList.add('is-press'), null, at).call(() => el.classList.remove('is-press'), null, at + t.fast); d.clean.push(() => el.classList.remove('is-press')); };

  Object.assign(window.cwDemos, {
    's-follow'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, box = d.stage.getBoundingClientRect(), at = WAIT;
      if (!k.mouse()) { /* touch: a tap on the face */
        const f = $('.mx-finger', d.stage), hit = at + t.fast;
        T.set(f, k.on(1010, 300), 0).fromTo(f, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: t.fast }, at).to(f, { opacity: 0, scale: 1.3, duration: t.fast }, hit)
          .call(k.answer, null, hit).to({}, { duration: k.PULSE + .1 }, hit);
        return T;
      }
      const c = $('.cur', d.stage), o = { x: box.width * .3, y: box.height * .86 };
      /* The part measures from the window, and the page may scroll under a replay. */
      const go = () => { G.set(c, { x: o.x, y: o.y }); const r = d.stage.getBoundingClientRect(); k.aim(r.left + o.x, r.top + o.y); };
      const move = (when, x, y, name) => { T.to(o, { ...k.on(x, y), duration: t.enter, ease: 'cwDraw', onUpdate: go, data: name }, when).to({}, { duration: .42, data: 'The light catches up' }, when + t.enter); return when + t.enter + READ; };
      T.set(c, { opacity: 1, ...o }, 0).to({}, { duration: t.slow, data: 'Light in' }, at);
      let next = move(at, 990, 230, 'Pointer to the sphere');
      next = move(next, 1290, 250, 'Pointer to the half dome');
      next = move(next, 1230, 540, 'Pointer to the smile');
      T.to(c, { opacity: 0, duration: t.fast }, next).call(k.leave, null, next).to({}, { duration: t.slow, data: 'Light out, face back' }, next).to({}, { duration: .9 }, next);
      return T;
    },
    'w-page'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), place = k.place(0);
      T.call(() => k.show('home'), null, 0);
      let at = k.into(T, p.to(k.wins[0], WAIT, .4, .7), 0, t, place) + READ;
      at = k.back(T, p.to($('.mx-back', d.stage), at), 0, t, place) + READ;
      at = k.into(T, p.to(k.wins[0], at, .4, .7), 0, t, place); p.away(at); return T;
    },
    'w-menu'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), bad = $('[data-side=wrong]', d.stage), list = $('.mx-menu', bad), badly = (on) => $('.mx-site', bad).classList.toggle('is-open', on);
      d.clean.push(() => badly(true));
      T.call(() => cut(d.stage, () => { k.open(false); badly(false); }), null, 0).set([list, $('.mx-scrim', bad)], { autoAlpha: 0 }, 0);
      let at = act(T, p.to(k.btn, WAIT), () => k.open(true), t.base, 'Right: open') + READ;
      at = act(T, p.to($('.mx-site', d.stage), at, .5, .97), () => k.open(false), t.fast, 'Right: tap outside') + WAIT;
      at = act(T, p.to(k.btn, at), () => k.open(true), t.base, 'Right: open again'); p.away(at);
      at += READ;
      T.call(() => badly(true), null, at).set(list, { autoAlpha: 1 }, at).to($('.mx-scrim', bad), { autoAlpha: 1, duration: t.base }, at)
        .fromTo(list, { y: -500 }, { y: 0, duration: WRONG.drop, ease: 'bounce.out', data: 'Wrong: drops, bounces', immediateRender: false }, at)
        .fromTo($$('li', list), { opacity: 0, x: -32 }, { opacity: 1, x: 0, duration: WRONG.drop / 2, stagger: WRONG.step, data: 'Wrong: links one by one', immediateRender: false }, at + WRONG.drop / 2)
        .set($$('li', list), { opacity: 0 }, 0);
      return T;
    },
    'w-faq'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), q = (n) => $('button', k.rows[n]);
      /* The pointer aims at where a row will be, so measure each target in the state it is clicked in. */
      const aim = (open, n, at) => { k.set(open); return p.to(q(n), at, .3); };
      T.call(() => k.set(-1), null, 0);
      let at = act(T, aim(-1, 0, WAIT), () => k.open(0, true), t.panel, 'Open') + READ;
      at = act(T, aim(0, 1, at), () => k.open(1, true), t.panel, 'Open the next') + READ;
      at = act(T, at, () => k.open(1, false), t.base, 'Close') ; p.away(at + WAIT); k.set(0); return T;
    },
    'w-form'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), net = HOLD.net / 1000;
      const go = (at, fn, name) => { press(d, T, k.send, at, t); return act(T, at, fn, t.fast, name); };
      T.call(k.begin, null, 0);
      let at = go(p.to(k.send, WAIT), () => k.wrong(true), 'Field error') + READ * 1.5;
      at = act(T, at, () => { k.mail.value = 'you@yourstore.com'; k.wrong(false); }, t.fast, 'Error clears') + WAIT;
      go(at, () => k.state('sending'), 'Sending'); at += net;
      at = act(T, at, () => k.state('failed'), t.fast, 'Failed') + READ * 1.5;
      go(at, () => k.state('sending'), 'Sending again'); at += net;
      p.away(at); T.call(() => k.state('sent'), null, at).to({}, { duration: t.fast, data: 'Form out' }, at);
      act(T, at + t.fast, () => {}, t.slow, 'Confirmation in'); return T;
    },
    'w-video'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), o = { v: 0 }, idle = HOLD.controls / 1000;
      T.call(() => cut(d.stage, () => { k.draw(0); k.state('poster'); }), null, 0);
      const at = p.to(k.big, WAIT); press(d, T, k.big, at, t);
      act(T, at, () => k.state('playing'), t.base, 'Poster out, controls in');
      T.to(o, { v: HOLD.clip, duration: HOLD.clip, ease: 'none', onUpdate: () => k.draw(o.v), data: 'The video' }, at);
      p.away(at + t.base); act(T, at + idle, () => k.controls(false), t.base, 'Controls out');
      T.to($('.cur', d.stage), { opacity: 1, x: '+=60', y: '-=30', duration: t.slow, ease: 'cwDraw' }, at + 4.2);
      act(T, at + 4.2, () => k.controls(true), t.base, 'Controls back'); p.away(at + HOLD.clip - WAIT);
      act(T, at + HOLD.clip, () => { k.draw(HOLD.clip); k.state('end'); }, t.base, 'End'); return T;
    },

    'a-work'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), bad = $('[data-side=wrong]', d.stage), btn = $('.mx-bad-btn', bad), save = HOLD.save / 1000;
      const word = $('.mx-word', btn), spin = $('.mx-spin', btn), sum = (c, r) => { $('.mx-c', bad).textContent = c; $('.mx-r', bad).textContent = r; };
      const badly = (on, c) => { btn.classList.toggle('is-busy', on); word.textContent = on ? 'Calling V1 the winner' : 'Call V1 the winner'; sum(c, c); };
      const hit = (at, name) => { press(d, T, k.btn, at, t); return act(T, at, () => k.click(), t.fast, name); };
      T.call(() => { k.begin(); badly(false, 0); }, null, 0); d.clean.push(() => badly(true, 2));
      let at = p.to(k.btn, WAIT); hit(at, 'Right: working'); hit(at + .5, 'Right: second click, ignored');
      T.to({}, { duration: t.fast, data: 'Right: still saving' }, at + HOLD.late / 1000);
      at = act(T, at + save, () => k.answer('failed'), t.fast, 'Right: failed') + READ;
      hit(at, 'Right: working again'); at = act(T, at + save, () => k.answer('done'), t.fast, 'Right: done'); p.away(at); at += READ;
      T.call(() => badly(true, 1), null, at).call(() => badly(true, 2), null, at + .5)
        .fromTo(spin, { rotation: 0 }, { rotation: 360, duration: WRONG.spin, repeat: 2, ease: 'none', data: 'Wrong: spins, grows', immediateRender: false }, at);
      return T;
    },
    'a-empty'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t);
      T.call(k.begin, null, 0);
      let at = act(T, WAIT, () => k.show('none'), t.base, 'Message in') + READ;
      at = p.to(k.btn, at); press(d, T, k.btn, at, t); T.call(() => k.show('one'), null, at).to({}, { duration: t.fast, data: 'Message out' }, at);
      at = act(T, at + t.fast, () => {}, t.base, 'First item in'); p.away(at); return T;
    },
    'a-undo'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), stay = HOLD.undo / 1000, x = (n) => $('button', k.rows[n]);
      const aim = (hidden, el, at) => { k.rows.forEach((r, i) => { r.hidden = i < hidden; }); return p.to(el, at); };
      const shut = (at, i, name) => { T.call(() => k.close(i), null, at).set(k.line, { scaleX: 1 }, at).to({}, { duration: t.fast + t.base, data: name }, at); return at + t.fast + t.base; };
      T.call(k.begin, null, 0);
      let at = shut(aim(0, x(0), WAIT), 0, 'Close, bar in') + READ;
      at = aim(1, k.btn, at); press(d, T, k.btn, at, t);
      at = act(T, at, () => k.undo(), t.base * 1.5, 'Undo') + READ;
      at = aim(0, x(0), at); shut(at, 0, 'Close again');
      T.fromTo(k.line, { scaleX: 1 }, { scaleX: 0, duration: stay, ease: 'none', data: 'Time left', immediateRender: false }, at);
      p.away(at + READ); at = act(T, at + stay, k.expire, t.fast, 'Bar out') + READ;
      T.to($('.cur', d.stage), { opacity: 1, duration: t.fast }, at);
      at = shut(aim(1, x(1), at), 1, 'The next one'); p.away(at); k.reset(); return T;
    },
    'a-offline'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, p = pointer(d, T, t), net = HOLD.net / 1000, bad = $('[data-side=wrong]', d.stage), gone = $('.mx-gone', bad);
      /* The wrong card gets the same numbers at the same moment, until it throws them away. */
      const same = (fig, v1) => { $('.mx-fig b', bad).textContent = fig; $('.mx-v1', bad).textContent = v1; }; d.clean.push(() => same('+2.8%', '2.56%'));
      const ask = (at) => { press(d, T, k.btn, at, t); act(T, at, () => k.state('working'), t.fast, 'Right: refreshing'); return at + net; };
      T.call(() => { k.begin(); same('+2.4%', '2.55%'); }, null, 0).set(gone, { opacity: 0 }, 0);
      let at = act(T, ask(p.to(k.btn, WAIT)), () => k.answer('failed'), t.fast, 'Right: failed') + READ * 1.5;
      at = act(T, ask(at), () => { k.answer('ok'); same('+2.8%', '2.56%'); }, t.fast + t.base, 'Right: new numbers') + READ; p.away(at);
      at = act(T, at, () => k.answer('offline'), t.fast, 'Right: offline') + READ;
      T.to(gone, { opacity: 1, duration: t.base, data: 'Wrong: numbers gone' }, at); return T;
    },
    'a-live'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, bad = $('[data-side=wrong]', d.stage), b = $('.mx-fig b', bad), flash = $('.mx-flash', bad), o = { v: 0 }, swapped = t.fast + t.base;
      T.call(() => { k.begin(); b.textContent = '+2.4%'; }, null, 0); d.clean.push(() => { b.textContent = '+1.9%'; });
      let at = act(T, READ, () => k.to(1), swapped, 'Right: higher') + READ * 2;
      at = act(T, at, () => k.to(2), swapped, 'Right: lower') + READ;
      [2.8, 1.9].forEach((goal, i) => {
        T.fromTo(o, { v: 0 }, { v: goal, duration: WRONG.count, onUpdate() { b.textContent = `+${o.v.toFixed(1)}%`; }, data: 'Wrong: counts from zero', immediateRender: false }, at)
          .fromTo(flash, { opacity: 1 }, { opacity: 0, duration: WRONG.count / 2, data: i ? undefined : 'Wrong: flashes', immediateRender: false }, at);
        at += WRONG.count + WAIT;
      });
      return T;
    },
    'a-touch'(d, t) {
      const T = G.timeline(), k = d.stage.cwPart, f = k.finger, box = k.dev.getBoundingClientRect(), net = HOLD.net / 1000;
      const spot = (el, fx, fy) => { const r = el.getBoundingClientRect(); return { x: r.left - box.left + r.width * fx, y: r.top - box.top + r.height * fy }; };
      const down = (at, a) => { T.set(f, { x: a.x, y: a.y }, at).fromTo(f, { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: t.fast, immediateRender: false }, at); return at + t.fast; };
      const up = (at) => T.to(f, { opacity: 0, scale: 1.3, duration: t.fast }, at);
      const hand = (at, to, go, name, xy) => { const o = { f: 0 }; T.to(o, { f: to, duration: t.enter, ease: 'cwDraw', onUpdate: () => go(o.f), data: name }, at).to(f, { ...xy, duration: t.enter, ease: 'cwDraw' }, at); return at + t.enter; };
      T.call(k.begin, null, 0);
      const a = spot(k.title, .5, .4), r = spot(k.fronts[0], .4, .5), w = spot(k.fronts[1], .8, .5);
      let at = down(WAIT, a);
      at = hand(at, 150, k.pull, 'Pull, under the finger', { y: a.y + 150 }) + .16;
      up(at); act(T, at, k.pullEnd, t.base, 'Release: waits at 64 px');
      at = act(T, at + net, () => {}, t.panel, 'List closes') + WAIT;
      at = down(at, r); up(at); at = act(T, at, () => k.open(0), t.panel, 'Sheet in') + WAIT;
      const g = { x: box.width / 2, y: box.height - k.tall() + 14 }; at = down(at, g);
      const o = { m: k.tall() * .45 };
      at = hand(at, o.m, k.lift, 'Drag, under the finger', { y: g.y + o.m }) + .08;
      up(at); at = act(T, at, () => k.liftEnd(o.m), t.base, 'Release: sheet leaves') + WAIT;
      at = down(at, w); at = hand(at, -110, (v) => k.swipe(1, v), 'Swipe, under the finger', { x: w.x - 110 }) + .08;
      up(at); act(T, at, () => k.swipeEnd(1, -99), t.base, 'Release: stays open'); return T;
    }
  });
})();
