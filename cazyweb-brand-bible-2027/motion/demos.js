/* One function per demo. Each gets (d, t): the demo and the motion tokens in seconds.
   It returns a timeline that ends on the frame the HTML already shows.
   `data` on a tween is its name in the score under the demo. */
(() => {
  'use strict';
  if (!window.gsap) return;
  const G = gsap, $ = (s, e) => e.querySelector(s), $$ = (s, e) => [...e.querySelectorAll(s)];

  /* Not motion: how long the replay waits so a person can read, and how fast its pretend hand scrolls. */
  const WAIT = .4, READ = .8, HAND = 2.4;
  /* The usual length of a film shot: three beats at 75 beats a minute. */
  const SHOT = 2.4;
  /* Where a part starts inside a sequence, in seconds. These are positions, not durations; the specs list them. */
  const AT = { word: .88, light: .44, line: .4, plateText: .24, wink: .88, digit: .05 };
  /* The wrong halves in section 1 break the rules on purpose. These values appear nowhere else. */
  const WRONG = { slow: .72, shake: .08, hop: .24, step: .1, pulse: .8 };

  const tl = (o) => G.timeline(o);
  let uid = 0;

  /* ---- shared moves ---- */

  /* Uncover an SVG shape along a path, by a mask. The shape itself is never touched.
     Path length is set to 1000 because GSAP rounds dash values to whole pixels: with a length of 1 the line would jump. */
  function uncover(d, el, path, width, soft = 0) {
    const svg = el.ownerSVGElement, ns = 'http://www.w3.org/2000/svg', id = 'mask-' + ++uid;
    const m = document.createElementNS(ns, 'mask'), p = document.createElementNS(ns, 'path');
    m.id = id; m.setAttribute('maskUnits', 'userSpaceOnUse');
    const [x, y, w, h] = svg.getAttribute('viewBox').split(' ').map(Number);
    Object.entries({ x: x - 40, y: y - 40, width: w + 80, height: h + 80 }).forEach(([k, v]) => m.setAttribute(k, v));
    Object.entries({ d: path, pathLength: 1000, fill: 'none', stroke: '#fff', 'stroke-width': width, 'stroke-dasharray': '1000 1100' }).forEach(([k, v]) => p.setAttribute(k, v));
    if (soft) { /* light over a picture: the front fades, so no cut shows on the chrome */
      const f = document.createElementNS(ns, 'filter'), b = document.createElementNS(ns, 'feGaussianBlur');
      f.id = id + '-soft'; f.setAttribute('filterUnits', 'userSpaceOnUse');
      ['x', 'y', 'width', 'height'].forEach((k) => f.setAttribute(k, m.getAttribute(k)));
      b.setAttribute('stdDeviation', soft); f.append(b); m.append(f); p.setAttribute('filter', `url(#${f.id})`);
    }
    m.append(p); svg.prepend(m); el.style.mask = `url(#${id})`;
    d.clean.push(() => { m.remove(); el.style.mask = ''; });
    return { p, el };
  }
  function draw(T, u, at, dur, name, ease = 'cwDraw', from = 0) {
    T.fromTo(u.p, { strokeDashoffset: 1000 * (1 - from) }, { strokeDashoffset: 0, duration: dur, ease, data: name }, at)
      .set(u.el, { mask: 'none' }, at + dur);
  }
  /* The middle of the smile, from the cut end round to the top. Both ends run past the shape so the cuts stay exact. */
  const SMILE = 'M21.95 131.05A89.3 89.3 0 0 0 185.28 81.11V70', SMILE_W = 54;
  /* The homepage's rim light: the inner edge of the smile, #rim-wide in homepage.html. */
  const HERO = 'M979.6 471.9 C989.9 482.7 999.3 494.8 1010.6 504.3 C1021.9 513.8 1034.2 522.5 1047.3 529.1 C1060.4 535.7 1074.8 540.8 1089.2 543.8 C1103.5 546.8 1118.9 548.2 1133.4 547.2 C1148.0 546.1 1162.8 542.7 1176.7 537.6 C1190.6 532.6 1204.2 524.8 1216.7 516.8 C1229.2 508.8 1241.6 500.2 1251.8 489.6 C1262.0 479.0 1271.3 466.2 1277.8 453.0 C1284.4 439.7 1288.3 424.5 1290.9 409.9 C1293.6 395.2 1292.7 379.9 1293.6 364.9';
  const CURVE = 'M-20 658 C60 696 150 732 240 753 C320 772 400 780 480 778 C560 776 640 766 720 746 C800 724 880 690 960 644 C1000 620 1040 588 1080 555 C1120 518 1160 474 1200 422 C1230 380 1260 326 1290 250';

  const lines = (T, els, at, t, name) => T.fromTo(els, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: t.enter, stagger: t.stagger, data: name }, at);
  const appear = (T, els, at, dur, name) => T.fromTo(els, { opacity: 0 }, { opacity: 1, duration: dur, data: name }, at);
  /* Hidden until its start, or the round end of the stroke shows as a dot before the line runs. */
  const rise = (T, els, at, dur, name) => T.set(els, { opacity: 0, immediateRender: true }, 0).set(els, { opacity: 1 }, at).fromTo(els, { clipPath: 'inset(-20% 100% -20% -2%)' }, { clipPath: 'inset(-20% -2% -20% -2%)', duration: dur, ease: 'cwDraw', data: name }, at);
  /* A figure in a film: it climbs from four fifths of its value. On the website it rolls, see below. */
  function settle(d, T, els, at, dur, name) {
    els = [].concat(els);
    const goal = els[0].dataset.to, n = parseFloat(goal), text = (v) => (n < 0 ? '-' : '+') + Math.abs(v).toFixed(1) + '%', o = { v: n * .8 };
    const show = () => els.forEach((e) => { e.textContent = text(o.v); });
    els.forEach((e) => { e.style.width = getComputedStyle(e).width; }); /* the figure keeps its place while digits change */
    d.clean.push(() => els.forEach((e) => { e.textContent = goal; e.style.width = ''; }));
    T.call(() => { o.v = n * .8; show(); }, null, 0).fromTo(o, { v: n * .8 }, { v: n, duration: dur, onUpdate: show, data: name }, at);
  }
  /* The website's figure: each digit rolls its last step into place, as on the homepage. The text is put back whole afterwards. */
  function roll(d, T, el, t, names = [], at = 0) {
    let end = at; const goal = el.textContent, whole = () => { el.textContent = goal; }; d.clean.push(whole);
    el.replaceChildren(...[...goal].map((c, n) => {
      if (!/\d/.test(c)) return c;
      const box = document.createElement('span'), strip = document.createElement('span'), old = document.createElement('i'), o = { p: 0 };
      const put = () => { strip.style.transform = `translateY(${130 * (1 - o.p)}%)`; strip.style.opacity = Math.min(1, o.p / .4); };
      box.className = 'roll'; old.setAttribute('aria-hidden', 'true'); old.textContent = (+c + 9) % 10; strip.append(c, old); box.append(strip); put();
      const start = at + t.stagger + n * AT.digit; end = start + t.enter;
      T.fromTo(o, { p: 0 }, { p: 1, duration: t.enter, onUpdate: put, data: names.shift() }, start);
      return box;
    }));
    T.call(whole, null, end);
    return end;
  }
  /* One wink, the same everywhere and the same as on the homepage: shut at 40% of its time, open again from the middle. */
  const lid = (T, el, at, t, name, o = { svgOrigin: '156.453 49.7119' }, shut = .04) => {
    T.fromTo(el, { scaleY: 1, ...o }, { scaleY: shut, duration: t.panel * .4, ease: 'cwShut', ...o }, at)
      .to(el, { scaleY: 1, duration: t.panel * .5, ease: 'cwWake' }, at + t.panel * .5).to({}, { duration: t.panel, data: name }, at);
    return at + t.panel * .5;
  };
  /* The build. Works on several copies at once, so a wide and a tall frame stay together. */
  function build(d, T, scopes, at, t, named = true) {
    const all = (s) => scopes.flatMap((e) => $$(s, e)), n = (x) => named ? x : undefined;
    T.fromTo(all('.l-eye'), { y: -26, opacity: 0 }, { y: 0, opacity: 1, duration: t.panel, data: n('Eye lands') }, at)
      .fromTo(all('.l-dome'), { scaleY: .06, svgOrigin: '156.453 49.7119' }, { scaleY: 1, duration: t.panel, data: n('Wink opens') }, at + t.base)
      .fromTo(all('.l-dome'), { opacity: 0 }, { opacity: 1, duration: .001 }, at + t.base);
    all('.l-smile').forEach((s, i) => draw(T, uncover(d, s, SMILE, SMILE_W), at + t.panel, t.enter, i ? undefined : n('Smile draws')));
    const w = all('.l-word');
    if (w.length) T.fromTo(w, { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: t.slow, data: n('Wordmark settles') }, at + AT.word);
    return at + AT.word;
  }
  /* A frame that crops the picture on the left: the line starts at the edge of the frame, with its tip inside it, so it shows from the first frame. */
  function entry(p, el, inside = 60) {
    const svg = el.ownerSVGElement, f = svg.closest('.frame, .stage').getBoundingClientRect(), edge = new DOMPoint(f.left, f.top).matrixTransform(svg.getScreenCTM().inverse()).x;
    if (edge <= 0) return 0;
    const all = p.getTotalLength(); let n = 0;
    while (n < 1 && p.getPointAtLength(all * n).x < edge) n += .005;
    return n && Math.min(1, n + inside / all);
  }
  const lights = (d, T, els, path, width, at, dur, name, soft = 22) => els.forEach((e, i) => { const u = uncover(d, e, path, width, soft); draw(T, u, at, dur, i ? undefined : name, 'cwDraw', entry(u.p, e)); });

  /* The pretend pointer: travels to a thing, then acts. */
  function pointer(d, T, t) {
    const s = d.stage, c = $('.cur', s), box = c.parentNode.getBoundingClientRect();
    T.set(c, { opacity: 1, x: box.width * .82, y: box.height * .9 }, 0);
    const spot = (el, fx = .5, fy = .6) => { const r = el.getBoundingClientRect(); return { x: r.left - box.left + r.width * fx, y: r.top - box.top + r.height * fy }; };
    return {
      c, spot,
      to(el, at, fx, fy) { T.to(c, { ...spot(el, fx, fy), duration: t.slow, ease: 'cwDraw' }, at); return at + t.slow + .08; },
      away(at) { T.to(c, { opacity: 0, duration: t.fast }, at); }
    };
  }
  /* CSS runs the live parts. This empty tween only marks the same time in the score. */
  const act = (T, at, fn, dur, name) => { T.call(fn, null, at); if (name) T.to({}, { duration: dur, data: name }, at); return at + dur; };

  /* A framed page: a hand scrolls it, the pattern answers through ScrollTrigger. */
  function scroll(d, make, tail = 0, hand = HAND) {
    const v = d.view, end = cwRest(d) * (v.scrollHeight - v.clientHeight);
    v.scrollTop = 0; /* triggers fire on creation when the page already stands past them */
    make((o) => ({ scroller: v, ...o }));
    ScrollTrigger.refresh();
    d.clean.push(() => ScrollTrigger.getAll().filter((s) => s.scroller === v).forEach((s) => s.kill()));
    return tl().fromTo(v, { scrollTop: 0 }, { scrollTop: end, duration: hand, ease: 'sine.inOut' }).to({}, { duration: tail + .2 });
  }
  const once = (view, st) => tl({ scrollTrigger: st });
  /* The homepage's scroll moves run on its own numbers, from chart(), toLabel(), plans(), curve() and depth() in homepage.js.
     One pixel of the homepage is one --u of the frame. --u is a 1440th of a wide frame and a 640th of a narrow one. */
  const small = () => matchMedia('(max-width: 859px)').matches, unit = (v) => v.clientWidth / (small() ? 640 : 1440);
  const follow = (st) => tl({ defaults: { ease: 'none' }, scrollTrigger: { scrub: true, ...st } });
  const clip = (right) => ({ clipPath: `inset(-20% ${right}% -20% -2%)` });
  /* The label a line leads to is fully lit 220 px from the top (24% of a tall window), at the latest 130 px before the page ends. lit: the share of the way at which that is. */
  const toLabel = (v, label, length, lit) => ({
    start: () => Math.min(label.getBoundingClientRect().top - v.getBoundingClientRect().top + v.scrollTop - Math.max(220 * unit(v), v.clientHeight * .24), v.scrollHeight - v.clientHeight - 130 * unit(v)) - length * lit * unit(v),
    end: () => '+=' + length * unit(v)
  });

  const side = (d, s) => $(`[data-side=${s}]`, d.stage);
  const all = (d, s) => $$(s, d.stage);

  /* ---- the shots of a film, used by the frames in section 8 and by the film ---- */
  const shots = {
    Face(d, T, e, at, t, n) {
      /* From one edge of the face to the other. The frame knows where that is: --from and --to, in % of its width. */
      const s = e.flatMap((x) => $$('.sweep', x)), i = e.flatMap((x) => $$('.sweep img', x)), edge = (k, way) => (_, el) => way * parseFloat(getComputedStyle(el).getPropertyValue(k));
      T.set(s, { opacity: 1 }, at).fromTo(s, { xPercent: edge('--from', 1) }, { xPercent: edge('--to', 1), duration: t.draw, ease: 'cwDraw', data: n && 'Light crosses' }, at)
        .fromTo(i, { xPercent: edge('--from', -1) }, { xPercent: edge('--to', -1), duration: t.draw, ease: 'cwDraw' }, at).set(s, { opacity: 0 }, at + t.draw);
    },
    say(d, T, e, at, t, n) { e.forEach((x, i) => lines(T, $$('.ln', x), at, t, n && !i ? 'Two lines settle' : undefined)); },
    Curve(d, T, e, at, t, n) { lights(d, T, e.flatMap((x) => $$('.on', x)), CURVE, 190, at, t.draw, n && 'Line rises'); },
    Result(d, T, e, at, t, n) {
      const q = (s) => e.flatMap((x) => $$(s, x));
      settle(d, T, q('.num'), at, t.enter, n && 'Figure settles');
      rise(T, q('.rise'), at + AT.line, t.draw, n && 'Line draws');
      appear(T, q('.end, .t4'), at + AT.line + t.draw, t.base, n && 'Point and label');
    },
    Win(d, T, e, at, t, n) {
      const q = (s) => e.flatMap((x) => $$(s, x));
      T.fromTo(q('.dim'), { opacity: .72 }, { opacity: 0, duration: t.enter, data: n && 'Light warms' }, at);
      lid(T, q('.lid'), at + AT.wink, t, n && 'Wink', { svgOrigin: '1325 376' }); /* the type stands from the first frame: the light leads */
    },
    End(d, T, e, at, t, n) {
      const w = build(d, T, e, at, t, !!n), u = e.flatMap((x) => $$('.url', x));
      if (u.length) T.fromTo(u, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: t.enter, data: n && 'Address settles' }, w);
    }
  };
  const OF = { Face: 'Face', Promise: 'say', Curve: 'Curve', Idea: 'say', Result: 'Result', 'White room': 'say', Win: 'Win', 'End card': 'End' };

  /* A film is a cut list on its screen, data-cut="Result:4000|End card:2400". Every cut takes its shots from the one storyboard. */
  function film(d, t) {
    const T = tl(), screen = $('.screen', d.stage), reel = document.createElement('div'), tall = !screen.matches('.f169'), cut = screen.dataset.cut.split('|'); let at = 0;
    reel.className = 'reel'; screen.append(reel); d.clean.push(() => reel.remove());
    cut.forEach((c, n) => {
      const [name, ms] = c.split(':'), len = ms / 1000, s = document.querySelector(`.board20 [data-name="${name}"]`).firstElementChild.cloneNode(true);
      s.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; if (tall && i.dataset.tall) i.src = i.dataset.tall; });
      reel.append(s);
      T.set(s, { opacity: 0 }, 0).set(s, { opacity: 1 }, at);
      shots[OF[name]](d, T, [s], at, t);
      at += len; T.set(s, { opacity: n === cut.length - 1 ? 1 : 0 }, at).to({}, { duration: len, data: name }, at - len);
    });
    return T;
  }

  window.cwDemos = {
    /* 1. principles: the right half first, then the wrong one */
    'p-answer'(d, t) {
      const T = tl(), r = side(d, 'right'), w = side(d, 'wrong'), b = $('.btn', r), p = pointer(d, T, t);
      T.set($('.fig', r), { opacity: .001 }, 0);
      const a = p.to(b, .1);
      act(T, a, () => b.classList.add('is-press'), t.fast);
      act(T, a + t.fast, () => b.classList.remove('is-press'), 0);
      d.clean.push(() => b.classList.remove('is-press'));
      T.set($('.fig', r), { opacity: 1 }, a + t.fast);
      const z = roll(d, T, $('.num', r), t, ['Right: first digit', 'Right: second digit', 'Right: last digit'], a + t.fast);
      p.away(z);
      T.fromTo($('.btn', w), { rotation: 0 }, { rotation: 4, duration: WRONG.shake, repeat: 7, yoyo: true, ease: 'none', data: 'Wrong: shakes on its own' }, z + READ)
        .set($('.btn', w), { rotation: 0 });
      return T;
    },
    'p-one'(d, t) {
      const T = tl(), r = side(d, 'right'), w = side(d, 'wrong');
      lines(T, $$('.ln', r), 0, t, 'Right: heading');
      rise(T, $('.rise', r), AT.light, t.draw, 'Right: line');
      const a = AT.light + t.draw;
      appear(T, $('.end', r), a, t.base, 'Right: point');
      const b = a + READ;
      T.fromTo($$('.ln', w), { x: -120, opacity: 0 }, { x: 0, opacity: 1, duration: WRONG.slow, data: 'Wrong: heading' }, b)
        .fromTo($('.rise', w), { y: 80, opacity: 0 }, { y: 0, opacity: 1, duration: WRONG.slow, data: 'Wrong: line' }, b)
        .fromTo($('.end', w), { x: 120, scale: 3, opacity: 0 }, { x: 0, scale: 1, opacity: 1, duration: WRONG.slow, data: 'Wrong: point' }, b);
      return T;
    },
    'p-fast'(d, t) {
      const T = tl(), pop = (s) => $('.mini-pop', side(d, s)), from = { scale: .97, opacity: 0, transformOrigin: '0 0' };
      T.set([pop('right'), pop('wrong')], { opacity: 0 }, 0)
        .fromTo(pop('right'), from, { scale: 1, opacity: 1, duration: t.base, data: 'Right: open', immediateRender: false }, WAIT)
        .fromTo(pop('wrong'), from, { scale: 1, opacity: 1, duration: WRONG.slow, ease: 'power3.in', data: 'Wrong: open', immediateRender: false }, WAIT + t.base + READ);
      return T;
    },
    'p-line'(d, t) {
      const T = tl(), r = side(d, 'right'), w = side(d, 'wrong');
      rise(T, $('.rise', r), 0, t.draw, 'Right: line');
      roll(d, T, $('.num', r), t, ['Right: first digit', 'Right: second digit', 'Right: last digit']);
      appear(T, $('.end', r), t.draw, t.base, 'Right: point');
      const b = t.draw + t.base + READ;
      T.fromTo($$('.chars i', w), { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: WRONG.hop, stagger: WRONG.step, ease: 'back.out(4)', data: 'Wrong: characters' }, b)
        .fromTo($$('.plot', w), { opacity: 0 }, { opacity: 1, duration: WRONG.slow, data: 'Wrong: line fades' }, b);
      return T;
    },
    'p-loop'(d, t) {
      const T = tl(), r = side(d, 'right'), w = side(d, 'wrong');
      rise(T, $('.rise', r), 0, t.slow, 'Right: line');
      T.fromTo($('.end', r), { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: t.slow, data: 'Right: one accent' }, t.slow);
      T.fromTo($('.ring', w), { opacity: .8, scale: .6 }, { opacity: 0, scale: 2.6, duration: WRONG.pulse, repeat: 3, ease: 'none', data: 'Wrong: pulses on' }, t.slow * 2 + READ);
      return T;
    },

    /* 2. tokens */
    't-ease'(d, t) {
      const T = tl();
      all(d, '.curve').forEach((c) => {
        const name = c.dataset.ease, ease = { out: 'cwOut', draw: 'cwDraw', none: 'none' }[name], run = $('.run', c), f = G.parseEase(ease), box = c.querySelector('svg').getBoundingClientRect(), k = box.width / 108, o = { p: 0 };
        T.fromTo(o, { p: 0 }, { p: 1, duration: t.draw, ease: 'none', onUpdate() { run.style.transform = `translate(${(o.p - 1) * 100 * k}px, ${(1 - f(o.p)) * 100 * k}px)`; }, data: name === 'none' ? 'none' : 'ease-' + name }, 0)
          .fromTo($('.rail i', c), { xPercent: -100 }, { xPercent: 0, duration: t.draw, ease }, 0);
        d.clean.push(() => { run.style.transform = ''; });
      });
      return T;
    },
    't-dur'(d, t) {
      const T = tl();
      ['fast', 'base', 'panel', 'slow', 'enter', 'draw', 'sweep'].forEach((n, i) => T.fromTo(all(d, '.rail i')[i], { xPercent: -100 }, { xPercent: 0, duration: t[n], data: n }, 0));
      return T;
    },

    /* 3. logo */
    'logo-build'(d, t) { const T = tl(); build(d, T, [d.stage], 0, t); return T; },
    'logo-wink'(d, t) { const T = tl(); lid(T, $('.l-dome', d.stage), 0, t, 'Wink'); return T; },
    'logo-win'(d, t) {
      const T = tl(), open = lid(T, $('.l-dome', d.stage), 0, t, 'Wink'), arc = $('.arc path', d.stage), dot = $('.arc circle', d.stage);
      T.set([arc, dot], { opacity: 0 }, 0).set(arc, { opacity: 1, strokeDasharray: '1000 1100' }, open)
        .fromTo(arc, { strokeDashoffset: 1000 }, { strokeDashoffset: 0, duration: t.slow, ease: 'cwDraw', data: 'Line rises' }, open)
        .to(dot, { opacity: 1, duration: t.fast }, open + t.slow - t.fast)
        .to([arc, dot], { opacity: 0, duration: t.base, data: 'Line leaves' }, open + t.slow + WAIT);
      return T;
    },
    'logo-load'(d, t) {
      const T = tl(), s = $('.loadmark .l-smile', d.stage), u = uncover(d, s, SMILE, SMILE_W), pct = $('.pct', d.stage);
      T.set($('.ghost', d.stage), { opacity: 1 }, 0);
      d.clean.push(() => { pct.textContent = '100%'; });
      [0, .32, .64, 1].forEach((v, i, a) => {
        if (!i) { T.set(u.p, { strokeDashoffset: 1000 }, 0).call(() => { pct.textContent = '0%'; }, null, 0); return; }
        const at = .2 + (i - 1) * (t.slow + WAIT);
        T.fromTo(u.p, { strokeDashoffset: 1000 * (1 - a[i - 1]) }, { strokeDashoffset: 1000 * (1 - v), duration: t.slow, immediateRender: false, data: `Step to ${v * 100}%` }, at)
          .call(() => { pct.textContent = v * 100 + '%'; }, null, at);
      });
      return T.set(s, { mask: 'none' }).set($('.ghost', d.stage), { opacity: 0 });
    },
    'logo-icon'(d, t) {
      const T = tl(), tile = $('.tile', d.stage), m = $('.mk', d.stage), name = $('.phone p', d.stage), box = $('.phone', d.stage).getBoundingClientRect(), k = 84 / box.width;
      T.set(name, { opacity: 1 }, 0).set(tile, { scaleX: k, scaleY: 84 / box.height, borderRadius: '22%/22%' }, 0).set(m, { scale: .56, transformOrigin: '50% 50%' }, 0)
        .to([tile, m], { scaleX: (i) => (i ? .56 : k) * .95, scaleY: (i) => (i ? .56 : 84 / box.height) * .95, duration: t.fast, data: 'Press' }, WAIT)
        .to(name, { opacity: 0, duration: t.fast }, WAIT + t.fast)
        .to(tile, { scaleX: 1, scaleY: 1, borderRadius: '0%/0%', duration: t.slow, data: 'Ground opens' }, WAIT + t.fast)
        .to(m, { scaleX: 1, scaleY: 1, duration: t.slow }, WAIT + t.fast);
      lid(T, $('.l-dome', d.stage), WAIT + t.fast + t.slow, t, 'Wink');
      return T;
    },

    /* 4. type */
    'type-head'(d, t) { const T = tl(); lines(T, all(d, '.ln'), 0, t, 'Two lines'); return T; },
    'type-num'(d, t) { const T = tl(); roll(d, T, $('.num', d.stage), t, ['First digit', 'Second digit', 'Last digit']); return T; },
    'type-label'(d, t) {
      const T = tl(); rise(T, $('.rise', d.stage), 0, t.slow, 'Line'); appear(T, all(d, '.end, .lab'), t.slow, t.base, 'Label'); return T;
    },

    /* 5. the blue line */
    'line-scroll'(d, t) {
      const p = $('.plot', d.stage);
      return scroll(d, (st) => {
        G.fromTo($('.rise', p), { clipPath: 'inset(-20% 103% -20% -2%)' }, { clipPath: 'inset(-20% -2% -20% -2%)', ease: 'none', scrollTrigger: st({ trigger: p, start: 'center 98%', end: 'center 50%', scrub: true }) });
        G.fromTo($('.end', p), { opacity: 0 }, { opacity: 1, duration: t.base, scrollTrigger: st({ trigger: p, start: 'center 51%', toggleActions: 'play none none reverse' }) });
      });
    },
    'line-reveal'(d, t) { const T = tl(); rise(T, $('.rise', d.stage), 0, t.draw, 'Line'); appear(T, all(d, '.end'), t.draw, t.base, 'Point'); return T; },
    'line-hover'(d, t) {
      const T = tl(), k = d.stage.cwPart, p = pointer(d, T, t); let at = .1;
      [1, 2, 4].forEach((i) => { at = p.to(k.dots[i], at, .5, 2.4) - .2; act(T, at, () => k.near(i), t.fast, 'Point brightens'); at += WAIT; });
      p.away(at + t.fast); return T;
    },

    /* 6. website */
    's-hero'(d, t) {
      const T = tl(); lines(T, all(d, '.v-hero .ln'), 0, t, 'Heading');
      lights(d, T, all(d, '.v-hero .on'), HERO, 140, AT.light, t.draw, 'Rim light comes on', 8); return T;
    },
    's-reveal'(d, t) {
      const h = $('.v-list .ln', d.stage);
      return scroll(d, (st) => lines(once(d.view, st({ trigger: h, start: 'top 75%', once: true })), h, 0, t), t.base);
    },
    's-depth'(d) {
      const h = $('.v-hero', d.stage), far = matchMedia('(max-width: 767px)').matches ? [30, 60] : [40, 72], k = unit(d.view) / $('.lit', h).getScreenCTM().a; /* page pixels to units of the photo */
      return scroll(d, (st) => {
        const T = follow(st({ trigger: h, start: 'top top', end: 'bottom top' }));
        ['.v-far-ball', '.v-far-lid'].forEach((s, i) => T.fromTo($(`.v-depth ${s}`, h), { y: 0 }, { y: -far[i] * k, duration: 1 }, 0));
      }).to(d.view, { scrollTop: h.offsetHeight * .3, duration: HAND / 2, ease: 'sine.inOut', repeat: 1, yoyo: true }, 0); /* down while the eyes are still in view, and back up */
    },
    's-wins'(d, t) {
      const v = d.view, hold = $('.v-hold', v), plot = $('.v-plot', v), phone = small(), px = unit(v), q = (s) => $$(s, hold);
      const row = q('li > b').filter((b) => b.offsetWidth), figs = row.length ? row : q('.v-plot > b');
      hold.classList.add('is-long'); d.clean.push(() => hold.classList.remove('is-long'));
      return scroll(d, (st) => {
        const T = follow(st(phone ? { trigger: plot, start: `top 22%+=${400 * px}`, end: `+=${400 * px}` } : { trigger: hold, start: 'top top', end: `+=${720 * px}` }));
        T.fromTo($('.rise', plot), clip(100), { ...clip(-2), duration: 3 }, 0);
        [1, 2, 3].forEach((n) => { /* the first result is lit from the start */
          T.fromTo(q('.v-prod')[n], { opacity: .24, y: phone ? 0 : 16 * px }, { opacity: 1, y: 0, duration: .5 }, n - .5)
            .fromTo(q('.end')[n], { opacity: 0 }, { opacity: 1, duration: .12 }, n - .06);
          /* The words never go under 72%. In a wide window they start once their picture has come up to that. */
          if (phone) T.fromTo(q('.v-plot > b')[n], { opacity: .72 }, { opacity: 1, duration: .5 }, n - .5);
          else T.fromTo([q('.v-plot > b')[n], q('li')[n]], { opacity: .72 }, { opacity: 1, duration: .184 }, n - .184);
        });
        if (!phone) T.to({}, { duration: .3 });
        figs.forEach((f) => roll(d, once(v, st({ trigger: f, start: 'top bottom', once: true })), f, t));
      }, 0, HAND * 1.75);
    },
    's-read'(d, t) {
      const T = tl(), k = d.stage.cwPart, h = all(d, '.v-hit'), p = pointer(d, T, t); let at = .1;
      [[1, 'Line up to the second result'], [3, 'Line up to the last result'], [2, 'Line back to the third']].forEach(([i, name]) => { at = act(T, p.to(h[i], at, .84, .5), () => k.read(i + 1), t.slow, name) + WAIT; });
      p.away(at); act(T, at, () => k.read(0), t.slow, 'Line lets go'); return T;
    },
    's-plans'(d) {
      const p = $('.v-pay', d.stage), line = $('.rise', p), dots = $$('.end', p), won = $('.v-won', p), up = $('.v-up', p);
      return scroll(d, (st) => {
        follow(st(toLabel(d.view, up, 460, 1))).fromTo(line, clip(100), { ...clip(33), duration: 1 }, 0)
          .fromTo($$('.v-zero span', p)[1], { opacity: .72 }, { opacity: 1, duration: .3 }, .75)
          .fromTo([dots[0], won], { opacity: 0 }, { opacity: 1, duration: .1 }, .95)
          .to(line, { ...clip(-2), duration: .9 }, 1.05)
          .fromTo([dots[1], up], { opacity: 0 }, { opacity: 1, duration: .1 }, 1.85);
      });
    },
    's-light'(d) { return scroll(d, () => {}); },
    's-pin'(d, t) {
      const two = $('.v-two', d.stage), pin = $('.v-pin', d.stage);
      two.classList.add('is-stacked'); pin.classList.add('is-long');
      d.clean.push(() => { two.classList.remove('is-stacked'); pin.classList.remove('is-long'); });
      return scroll(d, (st) => {
        G.fromTo($('.rise', pin), { clipPath: 'inset(-20% 103% -20% -2%)' }, { clipPath: 'inset(-20% -2% -20% -2%)', ease: 'none', scrollTrigger: st({ trigger: pin, start: 'top top', end: 'bottom bottom', scrub: true }) });
        G.fromTo($('.end', pin), { opacity: 0 }, { opacity: 1, duration: t.base, scrollTrigger: st({ trigger: pin, start: 'bottom bottom+=4', toggleActions: 'play none none reverse' }) });
        tl({ scrollTrigger: st({ trigger: pin, start: '25% top', toggleActions: 'play none none reverse' }) })
          .fromTo($('.one', two), { opacity: 1 }, { opacity: 0, duration: t.fast })
          .fromTo($('.two', two), { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: t.slow });
      }, t.slow);
    },
    's-close'(d) {
      const c = $('.v-close', d.stage), tag = $('.v-tag', c), phone = small(), u = uncover(d, $('.on', c), CURVE, 190, 10);
      return scroll(d, (st) => {
        follow(st(phone ? toLabel(d.view, tag, 380, 1 / 1.05) : toLabel(d.view, tag, 365, .9 / 1.05)))
          .fromTo(u.p, { strokeDashoffset: 1000 * (1 - entry(u.p, u.el, 0)) }, { strokeDashoffset: 0, duration: 1 }, 0)
          .fromTo(tag, { opacity: 0 }, { opacity: 1, duration: phone ? .1 : .15 }, phone ? .9 : .75)
          .set(u.el, { mask: 'none' }, 1.05);
      });
    },

    /* 7. app: the pointer acts, the live part answers with its own CSS */
    'app-button'(d, t) {
      const T = tl(), k = d.stage.cwPart, [a, b] = all(d, '.btn'), p = pointer(d, T, t); let at = p.to(a, .1);
      at = act(T, at, () => k.show(a, 'hover', true), t.fast, 'Hover') + WAIT;
      at = act(T, at, () => k.show(a, 'press', true), t.fast, 'Press');
      at = act(T, at, () => k.show(a, 'press', false), t.fast, 'Release') + WAIT;
      T.call(() => k.show(a, 'hover', false), null, at);
      at = act(T, p.to(b, at), () => k.show(b, 'hover', true), t.base, 'Hover: the arrow slides') + WAIT;
      p.away(at); T.call(() => k.show(b, 'hover', false), null, at);
      at = act(T, at + WAIT, () => k.show(b, 'focus', true), 0, 'Focus ring, by Tab key');
      T.to({}, { duration: READ }, at); return T;
    },
    'app-tabs'(d, t) {
      const T = tl(), k = d.stage.cwPart, b = all(d, '.tab'), p = pointer(d, T, t); let at = .1;
      [0, 2, 1].forEach((i) => { at = act(T, p.to(b[i], at), () => k.select(i), t.fast, 'Tint moves') + WAIT; });
      p.away(at); return T;
    },
    'app-rows'(d, t) {
      const T = tl(), k = d.stage.cwPart, r = all(d, '.row'), p = pointer(d, T, t);
      T.call(() => k.select(1, false), null, 0);
      let at = act(T, p.to(r[0], .1, .4), () => k.hover(0), t.fast, 'Hover') + WAIT / 2;
      at = act(T, p.to(r[1], at, .4) - .2, () => k.hover(1), t.fast, 'Hover') + WAIT;
      at = act(T, at, () => k.select(1, true), t.fast, 'Select') + WAIT;
      p.away(at); T.call(() => k.hover(-1), null, at); return T;
    },
    'app-menu'(d, t) {
      const T = tl(), k = d.stage.cwPart, p = pointer(d, T, t), it = all(d, '.item');
      T.call(() => k.open(false), null, 0);
      let at = act(T, p.to(k.btn, WAIT), () => k.open(true), t.base, 'Open') + WAIT;
      at = act(T, p.to(it[1], at), () => k.hover(1), t.fast, 'Hover') + WAIT;
      at = act(T, at, () => { k.hover(-1); k.open(false); }, t.fast, 'Close') + READ;
      at = act(T, p.to(k.btn, at), () => k.open(true), t.base, 'Open again');
      p.away(at); return T;
    },
    'app-sheet'(d, t) {
      const T = tl(), k = d.stage.cwPart, p = pointer(d, T, t), x = p.spot($('.close', d.stage));
      T.call(() => k.open(false), null, 0);
      let at = act(T, p.to(k.btn, WAIT), () => k.open(true), t.panel, 'In') + READ;
      T.to(p.c, { ...x, duration: t.slow, ease: 'cwDraw' }, at);
      at = act(T, at + t.slow + .08, () => k.open(false), t.base, 'Out') + WAIT;
      at = act(T, p.to(k.btn, at), () => k.open(true), t.panel, 'In again');
      p.away(at); return T;
    },
    'app-toast'(d, t) {
      const T = tl(), k = d.stage.cwPart, p = pointer(d, T, t);
      T.call(k.hide, null, 0);
      let at = act(T, p.to($('.btn', d.stage), WAIT) + t.fast, () => k.show('Link copied'), t.base, 'In') + 1.6;
      p.away(at); at = act(T, at, k.hide, t.fast, 'Out') + READ;
      act(T, at, () => k.show('V1 is live for every visitor'), t.base, 'In, the next one'); return T;
    },
    'app-skeleton'(d, t) {
      const T = tl(), k = d.stage.cwPart; T.call(() => k.ready(false), null, 0);
      act(T, 1.2, () => k.ready(true), t.base, 'Content fades in'); return T;
    },
    'app-chart'(d, t) {
      const T = tl(); rise(T, $('.rise', d.stage), 0, t.slow, 'Line');
      appear(T, [$('.end:not(.c)', d.stage), $('.lab:not(.lab--c)', d.stage)], t.slow, t.fast, 'Value'); return T;
    },
    'app-win'(d, t) {
      const T = tl(), k = d.stage.cwPart, f = $('.face', d.stage);
      T.call(() => k.call(false), null, 0).set(f, { opacity: 0 }, 0);
      const at = act(T, READ, () => k.call(true), t.base, 'Leading to Winner');
      T.fromTo(f, { opacity: 0, scale: .94 }, { opacity: 1, scale: 1, duration: t.panel, data: 'Face appears', immediateRender: false }, at);
      lid(T, $('.w', f), at + t.panel + .16, t, 'Wink', { transformOrigin: '50% 29%' }, .2);
      return T;
    },
    'app-client'(d, t) {
      const T = tl(), k = d.stage.cwPart, p = pointer(d, T, t), it = all(d, '.item');
      T.call(() => k.pick(0), null, 0);
      let at = act(T, p.to(k.btn, WAIT), () => k.open(true), t.base, 'Open') + WAIT / 2;
      at = act(T, p.to(it[1], at), () => k.hover(1), t.fast, 'Hover') + WAIT;
      at = act(T, at, () => { k.hover(-1); k.pick(1); }, t.fast, 'Close and change'); p.away(at + WAIT); return T;
    },
    'app-drag'(d, t) {
      const T = tl(), k = d.stage.cwPart, c = $('[data-move]', d.stage), p = pointer(d, T, t), end = c.getBoundingClientRect(), put = $('.slots', k.cols[0]);
      put.prepend(c); const from = c.getBoundingClientRect(), a = p.spot(c, .6, .6); k.reset();
      const o = { p: 0 }, dx = end.left - from.left, dy = end.top - from.top + 10;
      T.call(() => { put.prepend(c); $$('.lane', d.stage).forEach((l) => { $('.n', l).textContent = $$('.ticket', l).length; }); }, null, 0)
        .to(p.c, { ...a, duration: t.slow, ease: 'cwDraw' }, WAIT);
      let at = act(T, WAIT + t.slow + .08, () => c.classList.add('is-up'), t.fast, 'Lift');
      T.to(o, { p: 1, duration: t.enter, ease: 'cwDraw', data: 'The hand moves', onUpdate() { c.style.transform = `translate(${o.p * dx}px, ${o.p * dy}px) scale(1.02)`; if (o.p > .5) k.mark(k.cols[1]); } }, at)
        .to(p.c, { x: a.x + dx, y: a.y + dy, duration: t.enter, ease: 'cwDraw' }, at);
      at = act(T, at + t.enter + .16, () => { k.mark(); k.drop(c, k.cols[1]); }, t.base, 'Land');
      p.away(at + WAIT); return T;
    },
    'app-error'(d, t) {
      const T = tl(), k = d.stage.cwPart, b = $('.btn', d.stage), p = pointer(d, T, t);
      T.call(() => k.check(false), null, 0);
      let at = act(T, p.to(b, WAIT), () => b.classList.add('is-press'), t.fast);
      act(T, at, () => { b.classList.remove('is-press'); k.check(true); }, t.fast, 'Border and message'); p.away(at + READ); return T;
    },

    /* 8. video */
    'v-open'(d, t) {
      const T = tl(), a = all(d, '.a'), b = all(d, '.b');
      T.set(b, { opacity: 0 }, 0); shots.Face(d, T, a, 0, t, 1);
      T.set(b, { opacity: 1 }, SHOT); shots.End(d, T, b, SHOT, t, 1); return T;
    },
    'v-title'(d, t) { const T = tl(); shots.say(d, T, all(d, '.frame'), 0, t, 1); T.to({}, { duration: SHOT - T.duration() }); return T; },
    'v-result'(d, t) { const T = tl(); shots.Result(d, T, all(d, '.frame'), 0, t, 1); return T; },
    'v-lower'(d, t) {
      const T = tl(), p = all(d, '.plate'), shut = 'inset(0% 100% 0% 0%)', open = 'inset(0% 0% 0% 0%)';
      const enter = (at, n) => T.fromTo(p, { clipPath: shut }, { clipPath: open, duration: t.slow, data: n }, at)
        .fromTo(all(d, '.plate p'), { opacity: 0 }, { opacity: 1, duration: t.base, immediateRender: false }, at + AT.plateText);
      T.set(p, { clipPath: shut }, 0); enter(WAIT, 'Plate in');
      T.to(p, { clipPath: shut, duration: t.base, data: 'Plate out' }, WAIT + t.slow + 1.6);
      enter(WAIT + t.slow + 1.6 + t.base + WAIT, 'In again'); return T;
    },
    'v-screen'(d, t) {
      const T = tl();
      all(d, '.frame').forEach((f, i) => {
        const w = $('.win-app', f), hit = $('.hit', f), c = $('.cur', f), tap = $('.tap', f), F = f.getBoundingClientRect(), n = (x) => i ? undefined : x;
        G.set(w, { scale: 1, x: 0, y: 0 });
        const r = hit.getBoundingClientRect(), x = r.left - F.left + r.width * .5, y = r.top - F.top + r.height * .55;
        T.set(w, { scale: 1, x: 0, y: 0 }, 0).set(c, { opacity: 1 }, 0).set(tap, { x, y, opacity: 0 }, 0)
          .call(() => hit.classList.remove('is-on'), null, 0)
          .fromTo(c, { x: F.width * .86, y: F.height * .86 }, { x, y, duration: t.enter, ease: 'cwDraw', data: n('Pointer') }, .2)
          .fromTo(tap, { opacity: 1, scale: .3 }, { opacity: 0, scale: 1, duration: t.slow, data: n('Click, one ring'), immediateRender: false }, .2 + t.enter + .4)
          .call(() => hit.classList.add('is-on'), null, .2 + t.enter + .4)
          .to(c, { opacity: 0, duration: t.fast }, 1.8);
        d.clean.push(() => hit.classList.add('is-on'));
        const css = getComputedStyle(w);
        T.to(w, { scale: +css.getPropertyValue('--zoom'), xPercent: parseFloat(css.getPropertyValue('--zx')), yPercent: parseFloat(css.getPropertyValue('--zy')), duration: t.enter, ease: 'cwDraw', data: n('Moves in') }, 1.8);
      });
      return T;
    },
    'v-cut'(d, t) {
      const T = tl(), b = all(d, '.b'), k = all(d, '.blade');
      T.set(b, { opacity: 1 }, 0).set(b, { opacity: 0 }, READ).to({}, { duration: .04, data: 'Cut' }, READ);
      const at = READ * 2.5;
      T.set(b, { opacity: 1, clipPath: 'inset(0% 100% 0% 0%)' }, at).set(k, { opacity: 1 }, at)
        .to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: t.enter, ease: 'cwDraw', data: 'Wipe' }, at)
        .fromTo(k, { xPercent: -100 }, { xPercent: 0, duration: t.enter, ease: 'cwDraw' }, at).set(k, { opacity: 0 }, at + t.enter);
      return T;
    },
    'v-end'(d, t) { const T = tl(); shots.End(d, T, all(d, '.frame'), 0, t, 1); return T; },
    'film': film, 'film-tall': film, 'film-social': film,

    /* 9. */
    'meter'(d, t) {
      const T = tl(), fps = $('.fps', d.stage), worst = $('.worst', d.stage); let end;
      T.call(() => { end = window.cwMeter(d, (a, w) => { fps.textContent = `${a.toFixed(0)} frames a second`; worst.textContent = `slowest frame ${w.toFixed(0)} ms`; }); }, null, .001);
      build(d, T, [d.stage], 0, t, false); rise(T, $('.rise', d.stage), 0, t.draw, 'Line'); T.set($('.end', d.stage), { opacity: 0 }, 0).set($('.end', d.stage), { opacity: 1 }, t.draw); lines(T, all(d, '.ln'), 0, t, 'Headline');
      T.to({}, { duration: 1.36, data: 'Logo build' }, 0);
      T.call(() => end && end()); return T;
    }
  };
})();
