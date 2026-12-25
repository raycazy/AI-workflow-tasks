/* The live app parts. They need no library: state changes here, CSS transitions in motion.css.
   Each stage gets a `part` with the moves a person can make and a reset to the finished frame. */
(() => {
  'use strict';
  const $ = (s, e) => e.querySelector(s), $$ = (s, e) => [...e.querySelectorAll(s)];
  const part = (id, make) => { const stage = document.querySelector(`[data-demo="${id}"] .stage`); if (stage) { stage.cwPart = make(stage); stage.cwPart.reset(); } };
  const inert = (el, off) => { el.inert = off; };

  part('app-button', (s) => ({
    /* The replay shows states a person makes with a pointer or the Tab key. */
    show(el, name, on) { el.classList.toggle('is-' + name, on); },
    reset() { $$('.btn', s).forEach((b) => b.classList.remove('is-hover', 'is-press', 'is-focus')); }
  }));

  part('app-tabs', (s) => {
    const tabs = $$('[role=tab]', s), panels = $$('[role=tabpanel]', s);
    const select = (i) => {
      tabs.forEach((t, n) => { t.setAttribute('aria-selected', n === i); t.tabIndex = n === i ? 0 : -1; });
      panels.forEach((p, n) => { p.classList.toggle('is-on', n === i); inert(p, n !== i); });
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i));
      t.addEventListener('keydown', (e) => {
        const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return;
        const n = (i + k + tabs.length) % tabs.length; select(n); tabs[n].focus();
      });
    });
    return { select, reset() { select(1); } };
  });

  part('app-rows', (s) => {
    const rows = $$('.row', s), count = $('.count', s);
    const select = (i, on) => {
      const b = $('[role=checkbox]', rows[i]);
      b.setAttribute('aria-checked', on ?? b.getAttribute('aria-checked') !== 'true');
      const n = $$('[aria-checked=true]', s).length;
      count.textContent = n ? `${n} selected` : 'None selected';
    };
    rows.forEach((r, i) => r.addEventListener('click', () => select(i)));
    return {
      select, hover(i) { rows.forEach((r, n) => r.classList.toggle('is-hover', n === i)); },
      reset() { this.hover(-1); rows.forEach((r, i) => select(i, i === 1)); }
    };
  });

  const popup = (s) => {
    const btn = $('[aria-expanded]', s), box = $('.pop', s);
    const open = (on) => { btn.setAttribute('aria-expanded', on); box.classList.toggle('is-open', on); inert(box, !on); };
    btn.addEventListener('click', (e) => { box.classList.toggle('no-move', !e.detail); open(btn.getAttribute('aria-expanded') !== 'true'); });
    s.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { box.classList.add('no-move'); open(false); btn.focus(); } });
    s.addEventListener('click', (e) => { if (!e.target.closest('.pop, [aria-expanded]')) open(false); });
    return { open, btn, box, hover(i) { $$('.item', box).forEach((b, n) => b.classList.toggle('is-hover', n === i)); } };
  };
  part('app-menu', (s) => {
    const p = popup(s);
    $$('.item', p.box).forEach((b) => b.addEventListener('click', () => { p.open(false); p.btn.focus(); }));
    return { ...p, reset() { p.box.classList.remove('no-move'); p.hover(-1); p.open(true); } };
  });
  part('app-sheet', (s) => {
    const p = popup(s);
    $$('.close, .scrim', s).forEach((b) => b.addEventListener('click', () => { p.open(false); p.btn.focus({ preventScroll: true }); }));
    return { ...p, reset() { p.box.classList.remove('no-move'); p.open(true); } };
  });

  part('app-toast', (s) => {
    const box = $('.toast', s), text = $('.toast p', s);
    const show = (t) => { text.textContent = t; box.classList.add('is-open'); inert(box, false); };
    const hide = () => { box.classList.remove('is-open'); inert(box, true); };
    $('.btn', s).addEventListener('click', () => { hide(); requestAnimationFrame(() => requestAnimationFrame(() => show('Link copied'))); });
    $('.close', s).addEventListener('click', hide);
    return { show, hide, reset() { show('V1 is live for every visitor'); } };
  });

  part('app-skeleton', (s) => {
    const card = $('.load', s);
    return { ready(on) { card.classList.toggle('is-ready', on); card.setAttribute('aria-busy', !on); }, reset() { this.ready(true); } };
  });

  part('app-win', (s) => {
    const card = $('.win', s);
    return { call(on) { card.classList.toggle('is-won', on); $('.chip', s).lastChild.textContent = on ? 'Winner' : 'Leading'; }, reset() { this.call(true); } };
  });

  part('app-client', (s) => {
    const p = popup(s), items = $$('.item', p.box), name = $('.now', s), sets = $$('.set', s);
    const pick = (i) => {
      name.textContent = items[i].textContent.trim();
      items.forEach((b, n) => b.setAttribute('aria-checked', n === i));
      sets.forEach((v, n) => { v.classList.toggle('is-on', n === i); inert(v, n !== i); });
      p.open(false);
    };
    items.forEach((b, i) => b.addEventListener('click', () => { pick(i); p.btn.focus(); }));
    return { ...p, pick, reset() { p.box.classList.remove('no-move'); p.hover(-1); pick(1); } };
  });

  part('app-drag', (s) => {
    const cols = $$('.lane', s), home = $$('.ticket', s).map((t) => [t, t.parentNode, t.nextElementSibling]);
    const say = $('[aria-live]', s), quick = () => parseFloat(getComputedStyle(s).getPropertyValue('--cw-dur-base'));
    const count = () => cols.forEach((c) => { $('.n', c).textContent = $$('.ticket', c).length; });
    /* Drop: the card lands in its slot and the others make room, all from where they were. */
    const drop = (t, col, before) => {
      const all = $$('.ticket', s), was = all.map((x) => x.getBoundingClientRect());
      t.classList.remove('is-up'); t.style.transform = '';
      const list = $('.slots', col), focused = document.activeElement === t;
      list.insertBefore(t, before === undefined ? list.firstElementChild : before);
      if (focused) t.focus({ preventScroll: true }); /* moving a node in the page drops its focus */
      const ease = getComputedStyle(s).getPropertyValue('--cw-ease-out');
      all.forEach((x, i) => {
        const now = x.getBoundingClientRect(), dx = was[i].left - now.left, dy = was[i].top - now.top;
        if ((dx || dy) && quick() > 1) x.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: quick(), easing: ease });
      });
      count();
    };
    const mark = (col) => cols.forEach((c) => c.classList.toggle('is-over', c === col));
    home.forEach(([t]) => {
      let from;
      t.addEventListener('pointerdown', (e) => { if (e.button) return; from = [e.clientX, e.clientY]; t.setPointerCapture(e.pointerId); t.classList.add('is-up'); });
      t.addEventListener('pointermove', (e) => {
        if (!from) return;
        t.style.transform = `translate(${e.clientX - from[0]}px, ${e.clientY - from[1]}px) scale(1.02)`;
        mark(cols.find((c) => { const r = c.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right; }));
      });
      const end = (e) => {
        if (!from) return; from = null;
        const over = cols.find((c) => c.classList.contains('is-over')); mark();
        const lane = t.closest('.lane');
        if (e.type === 'pointerup' && over && over !== lane) { drop(t, over); say.textContent = `Moved to ${over.dataset.name}`; }
        else drop(t, lane, t.nextElementSibling);
      };
      t.addEventListener('pointerup', end); t.addEventListener('pointercancel', end);
      t.addEventListener('keydown', (e) => {
        const k = { ArrowLeft: 0, ArrowRight: 1 }[e.key]; if (k === undefined || t.closest('.lane') === cols[k]) return;
        e.preventDefault(); drop(t, cols[k]); t.focus(); say.textContent = `Moved to ${cols[k].dataset.name}`;
      });
    });
    return {
      drop, mark, cols,
      reset() {
        mark();
        /* the finished frame: the first card has been moved to the second column */
        home.slice().reverse().forEach(([t, list, next]) => { t.classList.remove('is-up'); t.style.transform = ''; t.getAnimations().forEach((a) => a.cancel()); list.insertBefore(t, next && next.parentNode === list ? next : null); });
        count();
      }
    };
  });

  part('app-error', (s) => {
    const field = $('input', s), msg = $('.msg', s);
    const check = (show) => { field.setAttribute('aria-invalid', show); msg.classList.toggle('is-on', show); };
    $('form', s).addEventListener('submit', (e) => { e.preventDefault(); const bad = !/\.[a-z]{2,}/i.test(field.value); check(bad); if (bad) field.focus({ preventScroll: true }); });
    field.addEventListener('input', () => { if (/\.[a-z]{2,}/i.test(field.value)) check(false); });
    return { check, reset() { field.value = 'mystore'; check(true); $$('.btn', s).forEach((b) => b.classList.remove('is-press')); } };
  });

  /* The point on the line that brightens: used by the hover demo in section 5. */
  part('line-hover', (s) => {
    const dots = $$('.pt', s), tip = $('.tip', s);
    const near = (i) => {
      dots.forEach((d, n) => d.classList.toggle('is-lit', n === i));
      const d = dots[i]; tip.textContent = d.dataset.say;
      tip.style.left = d.dataset.x + '%'; tip.style.top = d.dataset.y + '%'; tip.dataset.end = i === dots.length - 1;
    };
    const plot = $('.plot', s);
    plot.addEventListener('pointermove', (e) => { const r = plot.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 100; near(dots.reduce((b, d, n) => Math.abs(d.dataset.x - x) < Math.abs(dots[b].dataset.x - x) ? n : b, 0)); });
    plot.addEventListener('keydown', (e) => { const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (!k) return; e.preventDefault(); near(Math.max(0, Math.min(dots.length - 1, dots.findIndex((d) => d.classList.contains('is-lit')) + k))); });
    return { near, dots, reset() { near(dots.length - 1); } };
  });

  /* Reading a result: the mouse or the focus marks one, as on the homepage. CSS does the rest. */
  part('s-read', (s) => {
    const hits = $$('.v-hit', s), sets = ['.v-plot > b', '.end', 'li', '.v-prod'].map((q) => $$(q, $('.v-wins', s))); let over = 0;
    const read = (n, by = 'mouse') => { Object.assign($('.v-wins', s).dataset, { at: n, by }); sets.forEach((l) => l.forEach((e, i) => e.classList.toggle('is-read', i === n - 1))); };
    const show = () => (over ? read(over) : read(hits.indexOf(document.activeElement) + 1, 'keys'));
    hits.forEach((h, i) => {
      h.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { over = i + 1; show(); } });
      h.addEventListener('pointerleave', () => { over = 0; show(); });
      h.addEventListener('focus', show); h.addEventListener('blur', () => setTimeout(show));
    });
    return { read, reset() { show(); } };
  });

  /* Framed pages: the fixed header gets its ground once the page has moved 24 px of a 1440 page. It stays dark, also over a light section. */
  document.querySelectorAll('.view').forEach((v) => {
    const head = v.parentNode.querySelector('.v-head');
    if (!head) return;
    const set = () => head.classList.toggle('is-solid', v.scrollTop > v.clientWidth / 60);
    v.addEventListener('scroll', set, { passive: true }); set();
  });
})();
