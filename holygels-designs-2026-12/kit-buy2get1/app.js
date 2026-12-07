/* Holy Gels Starter Kit, buy 2 get 1 free: buy box and box builder prototype. No store calls. */
(function () {
  'use strict';
  var D = window.HG_DATA, F = window.HG_FACTS, MOT = {};
  window.HG_MOTION.forEach(function (m) { MOT[m.id] = m; });
  var q = new URLSearchParams(location.search);
  var SETTLE = q.has('settle') || q.has('proof');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  function still() { return SETTLE || reduce.matches; }
  if (SETTLE) document.documentElement.classList.add('no-anim');

  /* Motion config to CSS variables */
  (function () {
    var css = ':root{';
    window.HG_MOTION.forEach(function (m) {
      css += '--m-' + m.id + '-d:' + m.d + 'ms;--m-' + m.id + '-e:' + (m.e === 'none' || m.e === 'physics' ? 'linear' : m.e) + ';--m-' + m.id + '-delay:' + (m.delay || 0) + 'ms;';
      if (m.d2) css += '--m-' + m.id + '-d2:' + m.d2 + 'ms;';
    });
    var s = document.createElement('style'); s.textContent = css + '}'; document.head.appendChild(s);
  })();

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var money = function (v) { return '£' + Number(v).toFixed(2); };
  var short = function (v) { return '£' + (Number(v) % 1 ? Number(v).toFixed(2) : String(Number(v))); };
  var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var isPhone = function () { return window.innerWidth < 768; };
  var icon = function (id) { return '<svg class="i"><use href="#i-' + id + '"/></svg>'; };
  var design = function (h) { return D.designs[h]; };
  var KIT = [
    { k: 'lamp', name: 'UV Lamp', img: 'assets/kit/gift-lamp.jpg', v: F.lamp.value },
    { k: 'oil', name: 'Cuticle Oil', img: 'assets/kit/gift-oil.jpg', v: F.oil.value },
    { k: 'wand', name: 'Application Wand', img: 'assets/kit/gift-wand.jpg', v: F.wand.value },
  ];
  var LOCK = '<svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2"/><circle cx="12" cy="16" r="1"/><path class="lock-shackle" d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';
  var GIFT = '<svg viewBox="0 0 24 24"><g class="gift-lid"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"/></g><path d="M12 8v13M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/></svg>';
  var DASH = '<svg class="bslot__dash" viewBox="0 0 66 66" preserveAspectRatio="none"><rect x="1" y="1" width="64" height="64" rx="8"/></svg>';

  /* State */
  var S = { plan: 'on', paid: [null, null], free: [null], phase: 'paid', open: false, swap: null, prev: null, added: false, tab: 'all' };
  var bb = $('#bb'), sheet = $('#bb-sheet');

  /* ---------- Buy box ---------- */
  function renderGalleryThumbs() {
    if (!$('#gallery-thumbs')) return; /* the live gallery is static markup now */
    var picks = ['rose-champagne', 'wine-red', 'precious-red', 'classic-white-french-tip'].filter(design);
    $('#gallery-thumbs').innerHTML = '<img src="assets/kit/starter-kit.jpg" alt="">' + picks.map(function (h) { return '<img src="' + design(h).img + '" alt="' + esc(design(h).t) + '">'; }).join('');
  }
  function renderPageSlots() {
    var on = S.plan === 'on';
    var labels = ['Design 1', 'Design 2'];
    var html = '';
    var firstEmpty = S.paid.indexOf(null);
    for (var i = 0; i < 2; i++) {
      var h = S.paid[i];
      html += '<button class="pslot' + (h ? ' is-filled' : '') + (i === firstEmpty ? ' is-next' : '') + (i === 0 ? ' is-first' : '') + '" data-slot="' + i + '" aria-label="' + (h ? 'Change ' + labels[i] + ', ' + esc(design(h).t) : 'Choose ' + labels[i]) + '">' +
        '<span class="pslot__box">' + (h ? '<img src="' + design(h).img + '" alt="">' : icon('plus')) +
        '<svg class="ants" viewBox="0 0 100 100" preserveAspectRatio="none"><rect x="1" y="1" width="98" height="98" rx="9" vector-effect="non-scaling-stroke"/></svg></span>' +
        '<span class="pslot__label">' + (h ? esc(design(h).t) : labels[i]) + '</span></button>';
    }
    var f = S.free[0];
    html += '<button class="pslot pslot--free' + (f ? ' is-filled' : '') + '" data-slot="2" aria-label="' + (on ? 'Choose your free design' : 'UV lamp, included') + '">' +
      '<span class="tag tag--slot tag--free">Free</span><span class="tag tag--slot tag--incl">Included</span>' +
      '<span class="pslot__box"><span class="pslot__main">' + (f ? '<img src="' + design(f).img + '" alt="">' : icon('plus')) + '</span>' +
      '<span class="pslot__alt"><img src="assets/kit/gift-lamp.jpg" alt=""></span></span>' +
      '<span class="pslot__label">' + (on ? (f ? esc(design(f).t) : 'Free design') : 'UV lamp') + '</span></button>';
    html += '<button class="pslot pslot--kit pslot--extra" data-slot="3" aria-label="Free gifts"' + (on ? '' : ' tabindex="-1"') + '>' +
      '<span class="pslot__box"><span class="giftstack">' + KIT.map(function (k) { return '<img src="' + k.img + '" alt="">'; }).join('') + '</span></span><span class="pslot__label">Free gifts</span></button>';
    $('#pslots').innerHTML = html;
  }
  function renderKitList() {
    var rows = KIT.map(function (k) {
      return '<li class="kitrow"><span class="kitrow__img"><img src="' + k.img + '" alt=""></span><span class="kitrow__name">' + k.name + '</span><s class="kitrow__was">' + money(k.v) + '</s><span class="tag">Free</span></li>';
    });
    rows.push('<li class="kitrow"><span class="kitrow__img">' + icon('truck') + '</span><span class="kitrow__name">Delivery</span><s class="kitrow__was">' + money(F.delivery.value) + '</s><span class="tag">Free</span></li>');
    $('#kit').innerHTML = '<div class="kitwrap"><div><h3 class="kit__title" id="kit-title">Free with your first box</h3><ul class="kit__list" id="kit-list">' + rows.join('') + '</ul></div></div>';
  }
  function renderOfferText() {
    var on = S.plan === 'on';
    $('#offer').classList.toggle('is-on', on);
    $('#plan-switch').setAttribute('aria-checked', on ? 'true' : 'false');
    $('#offer-title').textContent = on ? 'Buy 2, get 1 free' : 'Pick your designs';
    $('#offer-sub').textContent = on ? 'First box: 3 designs and the free gifts for ' + short(F.firstBox.value) : '2 designs, one time. UV lamp included.';
    $('#offer-price').textContent = money(on ? F.perSetOn.value : F.perSetOff.value);
    $('#offer-per').textContent = on ? 'per set, first box' : 'per set';
    var done = S.added;
    $('#main-btn-label').textContent = done ? 'Add to cart' : 'Pick your designs';
    $('#main-btn-price').textContent = money(on ? F.firstBox.value : F.otpPrice.value);
    var was = $('#main-btn-was'); was.textContent = 'Worth ' + money(F.totalValueOn.value); was.hidden = !on;
    $('#sticky-btn').textContent = done ? 'Add to cart' : 'Pick your designs';
  }
  function renderBuyBox() { renderPageSlots(); renderOfferText(); }

  $('#plan-switch').addEventListener('click', function () {
    S.plan = S.plan === 'on' ? 'off' : 'on';
    S.paid = [null, null]; S.free = [null]; S.phase = 'paid'; S.added = false; S.swap = null;
    renderBuyBox();
  });
  $('#main-btn').addEventListener('click', function () { openBuilder(); });
  if ($('#strip-btn')) $('#strip-btn').addEventListener('click', function () { if (S.plan !== 'on') { S.plan = 'on'; renderBuyBox(); } openBuilder(); });
  $('#sticky-btn').addEventListener('click', function () { openBuilder(); });
  $('#pslots').addEventListener('click', function (e) {
    var b = e.target.closest('.pslot'); if (!b) return;
    var i = +b.dataset.slot;
    openBuilder();
    var filled = i < 2 ? S.paid[i] : (i === 2 ? S.free[0] : null);
    var stepFull = i < 2 ? S.paid.indexOf(null) === -1 : S.free[0];
    if (filled && stepFull && S.plan === 'on') setTimeout(function () { startSwap(i); }, still() ? 0 : 60);
  });

  /* Sticky bar on phones once the main button has scrolled away */
  (function () {
    var bar = $('#sticky'), btn = $('#main-btn');
    function set(show) {
      bar.classList.toggle('is-on', show); bar.setAttribute('aria-hidden', show ? 'false' : 'true');
      $('#sticky-btn').tabIndex = show ? 0 : -1;
    }
    window.hgStickyCheck = function () { set(btn.getBoundingClientRect().bottom < 0 && !S.open); };
    /* Jumps (Home key, anchor links) can skip from above the button to below it without an intersection change */
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () { tick = false; window.hgStickyCheck(); });
    }, { passive: true });
    if (!('IntersectionObserver' in window)) return;
    new IntersectionObserver(function (en) {
      var e = en[0];
      set(!e.isIntersecting && e.boundingClientRect.top < 0 && !S.open);
    }).observe(btn);
  })();

  /* ---------- Builder ---------- */
  function otp() { return S.plan === 'off'; }
  function slotsSpec() {
    var spec = [{ kind: 'paid', i: 0, label: 'Design 1' }, { kind: 'paid', i: 1, label: 'Design 2' }];
    if (!otp()) { spec.push({ kind: 'free', i: 0, label: 'Free design' }); spec.push({ kind: 'kit', label: 'Free gifts' }); }
    return spec;
  }
  function renderBSlots(landIndex) {
    var p = S.phase, html = '';
    var firstPaid = S.paid.indexOf(null);
    slotsSpec().forEach(function (s, idx) {
      var cls = ['bslot', 'bslot--' + s.kind], h = null, ic = icon('plus');
      if (s.kind === 'paid') {
        h = S.paid[s.i];
        if (!h && p === 'paid' && S.swap === null && s.i === firstPaid) cls.push('is-active');
      } else if (s.kind === 'free') {
        h = S.free[0]; ic = LOCK;
        if (p === 'paid') cls.push('is-locked');
        if (p === 'unlock') cls.push('is-unlocked', 'lock-open');
        if (!h && p === 'free' && S.swap === null) { cls.push('is-active', 'lock-open'); }
      } else {
        ic = GIFT;
        var kitDone = (p === 'kit' || p === 'cart') && S.swap === null;
        cls.push(kitDone ? 'is-kitdone' : 'is-kitpending');
        if (kitDone) cls.push('has-check');
      }
      if (h) { cls.push('is-filled'); if (p !== 'cart') cls.push('is-editable'); if ((p === 'unlock' || p === 'kit') && S.swap === null) cls.push('has-check'); }
      if (S.swap === idx) cls.push('is-swapping');
      if (landIndex === idx) cls.push('land');
      var label = s.kind === 'paid' ? (otp() ? s.label : s.label) : s.label;
      html += '<button class="' + cls.join(' ') + '" data-idx="' + idx + '" aria-label="' + (h ? 'Change ' + s.label + ', ' + esc(design(h).t) : s.label) + '"' + (s.kind === 'kit' ? ' tabindex="-1"' : '') + '>' +
        '<span class="bslot__box">' + DASH + '<span class="bslot__icon">' + ic + '</span>' + (h ? '<img class="bslot__img" src="' + design(h).img + '" alt="">' : '') +
        (s.kind === 'kit' ? '<span class="giftstack">' + KIT.map(function (k) { return '<img src="' + k.img + '" alt="">'; }).join('') + '</span>' : '') +
        '<span class="bslot__check">' + icon('check') + '</span><span class="bslot__swapbadge">' + icon('swap') + '</span></span>' +
        '<span class="bslot__label">' + label + '</span></button>';
    });
    $('#bslots').innerHTML = html;
  }
  $('#bslots').addEventListener('click', function (e) {
    var b = e.target.closest('.bslot'); if (!b) return;
    var idx = +b.dataset.idx;
    if (b.classList.contains('is-editable')) startSwap(idx);
  });

  function headText() {
    var p = S.phase;
    if (S.swap !== null) {
      var lab = S.swap === 2 ? 'Changing your free design' : 'Changing design ' + (S.swap + 1);
      return [lab, 'Pick a <em>new</em> design.'];
    }
    var n = S.paid.filter(Boolean).length;
    if (otp()) {
      if (p === 'cart') return ['', 'Your <em>box</em>'];
      return ['One time · Your designs', n === 0 ? 'Pick your first <em>design</em>.' : 'Now your <em>second</em>.'];
    }
    if (p === 'paid') return ['Step 1 of 3 · Your designs', n === 0 ? 'Pick your first <em>design</em>.' : 'Now your <em>second</em>.'];
    if (p === 'unlock') return ['Step 2 of 3 · Unlocked', 'Nice <em>pick</em>.'];
    if (p === 'free') return ['Step 2 of 3 · Free design', 'Pick your <em>free</em> design.'];
    if (p === 'kit') return ['Step 3 of 3 · Your free gifts', 'Box <em>complete</em>.'];
    return ['', 'Your <em>box</em>'];
  }
  function renderHead(animate) {
    var t = headText();
    var lab = $('#bb-label'), tit = $('#bb-title'), wrap = $('#bb-headtext');
    if (lab.textContent === t[0] && tit.innerHTML === t[1]) return;
    lab.textContent = t[0]; tit.innerHTML = t[1];
    if (animate && !still()) { wrap.classList.remove('is-swap'); void wrap.offsetWidth; wrap.classList.add('is-swap'); }
  }
  function renderProgress() {
    var on = { paid: 1, unlock: 2, free: 2, kit: 3, cart: 3 }[S.phase] || 1;
    if (S.swap !== null) on = S.swap < 2 ? 1 : 2;
    $$('#bb-progress span').forEach(function (s, i) { s.classList.toggle('is-on', i < on); });
  }

  /* Tabs and cards */
  function renderTabs() {
    $('#tabs').innerHTML = '<span class="tabs__base" aria-hidden="true"></span>' + D.tabs.map(function (t) {
      return '<button class="tab' + (t.key === S.tab ? ' is-on' : '') + '" role="tab" aria-selected="' + (t.key === S.tab) + '" data-tab="' + t.key + '">' + t.label + '<span class="tab__n">' + t.count + '</span></button>';
    }).join('');
    var base = $('.tabs__base'); base.style.width = $('#tabs').scrollWidth + 'px';
  }
  $('#tabs').addEventListener('click', function (e) {
    var b = e.target.closest('.tab'); if (!b) return;
    S.tab = b.dataset.tab; renderTabs(); renderCards(); $('#car-track').scrollLeft = 0; updateArrows();
  });
  function groupList() { return (S.swap !== null) ? null : (S.phase === 'free' ? S.free : S.paid); }
  function countIn(h) { var g = groupList(); return g ? g.filter(function (x) { return x === h; }).length : 0; }
  function renderCards() {
    var tab = D.tabs.filter(function (t) { return t.key === S.tab; })[0];
    var freeStep = S.phase === 'free' && S.swap === null;
    $('#car-track').innerHTML = tab.items.map(function (h, i) {
      var d = design(h), n = countIn(h);
      return '<div class="card' + (n ? ' is-picked' : '') + '" data-h="' + h + '" data-i="' + i + '" role="button" tabindex="0" aria-label="Add ' + esc(d.t) + '">' +
        '<div class="card__media"><img src="' + d.img + '" alt="' + esc(d.t) + ' gel nail wraps" loading="' + (i < 6 ? 'eager' : 'lazy') + '">' +
        (d.best ? '<span class="card__badge">Bestseller</span>' : '') +
        '<span class="card__pill card__add">' + icon('plus') + (freeStep ? 'Add for free' : 'Add') + '</span>' +
        '<span class="card__pill card__step"><button class="card__minus" aria-label="Remove one">' + icon('minus') + '</button><span class="card__n">' + (n || 1) + '</span><button class="card__plus" aria-label="Add one more">' + icon('plus') + '</button></span>' +
        '</div><p class="card__name">' + esc(d.t) + '</p></div>';
    }).join('');
  }
  function refreshCards() {
    $$('#car-track .card').forEach(function (c) {
      var n = countIn(c.dataset.h);
      c.classList.toggle('is-picked', n > 0);
      $('.card__n', c).textContent = n || 1;
      var add = $('.card__add', c);
      add.innerHTML = icon('plus') + (S.phase === 'free' && S.swap === null ? 'Add for free' : 'Add');
    });
  }
  $('#car-track').addEventListener('click', function (e) {
    var c = e.target.closest('.card'); if (!c) return;
    if (e.target.closest('.card__minus')) { removeOne(c.dataset.h); return; }
    pick(c.dataset.h, c);
  });
  $('#car-track').addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); pick(e.target.dataset.h, e.target); }
  });
  function updateArrows() {
    var t = $('#car-track');
    $('#car-prev').disabled = t.scrollLeft < 4;
    $('#car-next').disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 4;
  }
  $('#car-track').addEventListener('scroll', updateArrows, { passive: true });
  $('#car-prev').addEventListener('click', function () { var t = $('#car-track'); t.scrollBy({ left: -t.clientWidth, behavior: still() ? 'auto' : 'smooth' }); });
  $('#car-next').addEventListener('click', function () { var t = $('#car-track'); t.scrollBy({ left: t.clientWidth, behavior: still() ? 'auto' : 'smooth' }); });

  /* Picking */
  var busy = false;
  function pick(h, card) {
    if (busy) return;
    if (S.swap !== null) {
      var idx = S.swap;
      if (idx < 2) S.paid[idx] = h; else S.free[0] = h;
      renderBSlots(idx); renderBuyBox();
      busy = true;
      later(MOT.swapback.d, function () { busy = false; S.swap = null; setPhase(S.prev || 'kit', true); });
      return;
    }
    var g = S.phase === 'free' ? S.free : (S.phase === 'paid' ? S.paid : null);
    if (!g) return;
    var at = g.indexOf(null);
    if (at === -1) { if (card && !still()) { card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake'); } return; }
    g[at] = h;
    var slotIdx = S.phase === 'free' ? 2 : at;
    renderBSlots(slotIdx); refreshCards(); renderHead(true); renderBuyBox();
    if (g.indexOf(null) === -1) {
      busy = true;
      if (S.phase === 'paid' && !otp()) {
        later(MOT.shackle.delay, function () { var s = $('.bslot--free'); if (s) s.classList.add('lock-open'); });
        later(MOT.phase.d, function () { busy = false; setPhase('unlock', true); });
      } else if (S.phase === 'paid' && otp()) {
        later(MOT.phase.other, function () { busy = false; setPhase('cart', true); });
      } else {
        later(MOT.phase.other, function () { busy = false; setPhase('kit', true); });
      }
    }
  }
  function removeOne(h) {
    var g = S.phase === 'free' ? S.free : S.paid;
    var last = g.lastIndexOf(h); if (last === -1) return;
    g.splice(last, 1); g.push(null);
    var packed = g.filter(Boolean); while (packed.length < g.length) packed.push(null);
    for (var i = 0; i < g.length; i++) g[i] = packed[i];
    renderBSlots(); refreshCards(); renderHead(true); renderBuyBox();
  }
  function startSwap(idx) {
    if (S.phase === 'unlock') return;
    S.prev = S.phase;
    S.swap = idx;
    setPhase(S.phase, true);
    var h = idx < 2 ? S.paid[idx] : S.free[0];
    var k = $('#keep-btn'); k.hidden = false; k.textContent = 'Keep ' + design(h).t;
  }
  $('#keep-btn').addEventListener('click', function () { S.swap = null; setPhase(S.prev || 'kit', true); });

  /* Phases */
  function setPhase(p, animate) {
    var phone = isPhone();
    var before = sheet.getBoundingClientRect();
    var prevPhase = S.phase;
    S.phase = p;
    bb.dataset.phase = 'none';
    var wine = p === 'unlock' || p === 'kit';
    bb.classList.toggle('is-wine', wine && S.swap === null);
    bb.classList.toggle('is-otp', otp());
    var viewId = S.swap !== null ? 'view-pick' : ({ paid: 'view-pick', free: 'view-pick', unlock: 'view-unlock', kit: 'view-kit', cart: 'view-cart' }[p]);
    $$('.bb__view').forEach(function (v) { v.hidden = v.id !== viewId; v.classList.remove('is-enter'); });
    if (S.swap === null) $('#keep-btn').hidden = true;
    renderBSlots(); renderHead(animate); renderProgress();
    if (viewId === 'view-pick') { refreshCards(); updateArrows(); }
    if (p === 'kit') renderKitView();
    if (p === 'cart') renderCart();
    if (p === 'unlock') fitCollage();
    var v = $('#' + viewId);
    void bb.offsetWidth;
    bb.dataset.phase = (S.swap !== null) ? 'swap' : p;
    if (animate && !still()) {
      v.classList.add('is-enter');
      var after = sheet.getBoundingClientRect();
      if (S.open && Math.abs(after.height - before.height) > 1) {
        sheet.animate([{ height: before.height + 'px' }, { height: after.height + 'px' }], { duration: MOT.height.d, easing: MOT.height.e });
      }
      if (p === 'unlock' && S.swap === null) unlockFx();
      if (p === 'kit' && prevPhase === 'free' && S.swap === null) kitFx();
    }
    if (p === 'cart') armShip();
    if (viewId === 'view-pick') sheet.scrollTop = 0;
  }
  function fitCollage() {
    var z = isPhone() ? Math.max(0.8, Math.min(1.3, (window.innerHeight - 520) / 300)) : 1;
    $('#collage').style.setProperty('--z', z.toFixed(3));
    var picks = (D.tabs.filter(function (t) { return t.key === 'xmas'; })[0].items).slice(0, 4);
    $$('#collage .tile img').forEach(function (im, i) { var d = design(picks[i]); im.src = d.img; im.alt = ''; });
  }
  function renderKitView() {
    $('#kitv-list').innerHTML = KIT.map(function (k, i) {
      return '<li class="kitv__row" style="animation-delay:' + (MOT.kitrows.delay + MOT.kitrows.stagger * i) + 'ms"><span class="kitv__img"><img src="' + k.img + '" alt=""></span><span class="kitv__name">' + k.name + '</span><span class="kitv__meta"><s class="kitv__was">' + money(k.v) + '</s><span class="tag">Free</span></span></li>';
    }).join('');
  }
  function renderCart() {
    var lines = S.paid.map(function (h, i) {
      var d = design(h);
      return '<li class="cline"><span class="cline__img"><img src="' + d.img + '" alt=""></span><span><p class="cline__name">' + esc(d.t) + '</p><p class="cline__sub">' + (otp() ? 'One time' : 'Design ' + (i + 1)) + '</p></span><span class="cline__price">' + (otp() ? '' : money(F.designValue.value)) + '</span></li>';
    });
    if (otp()) lines.push('<li class="cline"><span class="cline__img"><img src="assets/kit/gift-lamp.jpg" alt=""></span><span><p class="cline__name">UV Lamp</p><p class="cline__sub">Included</p></span><span class="cline__price"></span></li>');
    $('#cart-lines').innerHTML = lines.join('');
    if (!otp()) {
      var f = design(S.free[0]);
      var rows = '<li class="frow"><span class="frow__img"><img src="' + f.img + '" alt=""></span><span>' + esc(f.t) + '</span><s class="frow__was">' + money(F.designValue.value) + '</s><span class="tag">Free</span></li>';
      KIT.forEach(function (k, i) { rows += '<li class="frow' + (i === 0 ? ' frow--div' : '') + '"><span class="frow__img"><img src="' + k.img + '" alt=""></span><span>' + k.name + '</span><s class="frow__was">' + money(k.v) + '</s><span class="tag">Free</span></li>'; });
      $('#freebox-list').innerHTML = rows;
      $('#ship-was').textContent = money(F.delivery.value);
      $('#planline').innerHTML = '<strong>Your subscription:</strong> 2 new designs for ' + short(F.renewal.value) + ' every ' + F.cadence.value + ' weeks, starting ' + F.firstRenewal.value + ' weeks after this box. It renews automatically until you cancel. Skip, swap designs or cancel anytime in your account. The free design and free gifts come in this first box only.';
      $('#tot-value').textContent = money(F.totalValueOn.value);
      $('#tot-total').textContent = money(F.firstBox.value);
      $('#checkout-btn').textContent = 'Add to cart · ' + money(F.firstBox.value);
    } else {
      $('#planline').innerHTML = '<strong>One time order.</strong> Nothing renews. Delivery is worked out at checkout.';
      $('#tot-total').textContent = money(F.otpPrice.value);
      $('#checkout-btn').textContent = 'Add to cart · ' + money(F.otpPrice.value);
    }
  }

  /* Open and close */
  function openBuilder() {
    if (S.open) return;
    S.open = true;
    bb.classList.add('is-open'); bb.setAttribute('aria-hidden', 'false');
    document.documentElement.classList.add('bb-locked');
    $('#sticky').classList.remove('is-on');
    var p = S.phase;
    if (S.added) p = 'cart';
    if (otp() && S.paid.indexOf(null) === -1) p = 'cart';
    if (!S.tabsDone) { renderTabs(); renderCards(); S.tabsDone = true; }
    setPhase(p, false);
    sheet.focus({ preventScroll: true });
  }
  function closeBuilder(force) {
    if (!S.open) return;
    var finished = S.phase === 'kit' || S.phase === 'cart';
    var any = S.paid.some(Boolean) || S.free.some(Boolean);
    if (!force && !finished && any) { showConfirm(); return; }
    if (finished) S.added = true;
    S.swap = null; $('#keep-btn').hidden = true;
    S.open = false;
    bb.classList.remove('is-open', 'is-dragging'); bb.setAttribute('aria-hidden', 'true');
    sheet.style.transform = ''; $('#bb-backdrop').style.opacity = '';
    document.documentElement.classList.remove('bb-locked');
    renderBuyBox();
  }
  function showConfirm() { $('#confirm').hidden = false; $('#confirm-keep').focus(); }
  $('#confirm-keep').addEventListener('click', function () { $('#confirm').hidden = true; });
  $('#confirm-scrim').addEventListener('click', function () { $('#confirm').hidden = true; });
  $('#confirm-leave').addEventListener('click', function () {
    $('#confirm').hidden = true;
    S.paid = [null, null]; S.free = [null]; S.phase = 'paid'; S.swap = null;
    closeBuilder(true); refreshCards();
  });
  $('#bb-close').addEventListener('click', function () { closeBuilder(false); });
  $('#bb-backdrop').addEventListener('click', function () { closeBuilder(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !S.open) return;
    if (!$('#confirm').hidden) { $('#confirm').hidden = true; return; }
    closeBuilder(false);
  });
  $('#unlock-btn').addEventListener('click', function () { setPhase('free', true); });
  $('#kit-btn').addEventListener('click', function () { setPhase('cart', true); });
  $('#checkout-btn').addEventListener('click', function () { /* prototype: checkout is not wired */ });

  /* Drag to close (phone) */
  (function () {
    var y0 = null, t0 = 0, dy = 0, h = 1, active = false, fromTop = false;
    sheet.addEventListener('touchstart', function (e) {
      if (!isPhone() || !S.open) return;
      var inHead = e.target.closest('#bb-handle, #bb-head, #bb-progress');
      fromTop = !!inHead || sheet.scrollTop <= 0;
      if (!fromTop || e.target.closest('.car__track, .tabs')) { y0 = null; return; }
      y0 = e.touches[0].clientY; t0 = performance.now(); dy = 0; h = sheet.getBoundingClientRect().height; active = false;
    }, { passive: true });
    sheet.addEventListener('touchmove', function (e) {
      if (y0 === null) return;
      dy = e.touches[0].clientY - y0;
      if (!active && dy > 6) { active = true; bb.classList.add('is-dragging'); }
      if (active) { sheet.style.transform = 'translate3d(0,' + Math.max(0, dy) + 'px,0)'; $('#bb-backdrop').style.opacity = String(Math.max(0, 1 - dy / h)); }
    }, { passive: true });
    sheet.addEventListener('touchend', function () {
      if (y0 === null) return;
      var v = dy / Math.max(1, performance.now() - t0);
      y0 = null; if (!active) return;
      bb.classList.remove('is-dragging');
      if (dy > Math.min(140, h * 0.25) || v > 0.55) { sheet.style.transform = ''; $('#bb-backdrop').style.opacity = ''; closeBuilder(false); if (S.open) { sheet.animate([{ transform: 'translate3d(0,' + dy + 'px,0)' }, { transform: 'none' }], { duration: MOT.drag.d, easing: MOT.drag.e }); } }
      else { sheet.style.transform = ''; $('#bb-backdrop').style.opacity = ''; sheet.animate([{ transform: 'translate3d(0,' + dy + 'px,0)' }, { transform: 'none' }], { duration: MOT.drag.d, easing: MOT.drag.e }); }
    });
  })();

  /* ---------- Effects ---------- */
  var timers = [];
  function later(ms, fn) { if (still()) { fn(); return; } timers.push(setTimeout(fn, ms)); }
  function center(el) { var r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }
  function unlockFx() {
    later(MOT.confetti.delay, function () { var b = $('#collage .badge'); var c = center(b); burst(c.x, c.y, MOT.confetti.count, MOT.confetti.power, true); });
  }
  function kitFx() {
    var slot = $('.bslot--kit'); if (!slot) return;
    slot.classList.add('gift-pop');
    var c = center($('.bslot__box', slot));
    if (still()) return;
    var layer = $('#chips');
    KIT.forEach(function (k, i) {
      var chip = document.createElement('span'); chip.className = 'chip'; chip.innerHTML = '<img src="' + k.img + '" alt="">';
      chip.style.left = c.x + 'px'; chip.style.top = c.y + 'px'; chip.style.opacity = '0'; layer.appendChild(chip);
      var x = (i - 1) * 44, up = -(62 + (i % 2) * 10);
      setTimeout(function () {
        var a = chip.animate([
          { transform: 'translate(0,0) scale(.2)', opacity: 0 },
          { transform: 'translate(' + x + 'px,' + up + 'px) scale(1.05)', opacity: 1, offset: 0.45 },
          { transform: 'translate(' + x + 'px,' + up + 'px) scale(1)', opacity: 1, offset: 0.75 },
          { transform: 'translate(' + x + 'px,' + (up - 26) + 'px) scale(.85)', opacity: 0 },
        ], { duration: MOT.chips.d, easing: MOT.chips.e, fill: 'forwards' });
        a.onfinish = function () { chip.remove(); };
      }, MOT.chips.delay + MOT.chips.stagger * i);
    });
    later(MOT.kitconfetti.delay, function () { burst(c.x, c.y, MOT.kitconfetti.count, MOT.kitconfetti.power, true); });
  }

  /* Confetti on a canvas: physics from FLOW.md section 3 */
  var cv = $('#confetti'), cx = cv.getContext('2d'), parts = [], rings = [], raf = null;
  var COLORS = ['#FF006C', '#FF91B5', '#FFD7E2', '#FFFFFF', '#F7B4CA', '#EA4884', '#FFCEE2', '#93001C'];
  function sizeCanvas() { var dpr = window.devicePixelRatio || 1; cv.width = innerWidth * dpr; cv.height = innerHeight * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); }
  function burst(x, y, count, power, wave) {
    if (still()) return;
    if (isPhone()) count = Math.round(count * 0.55);
    for (var i = 0; i < count; i++) {
      var up = Math.random() < 0.7;
      var a = up ? (-90 + (Math.random() * 2 - 1) * 121) * Math.PI / 180 : Math.random() * Math.PI * 2;
      var sp = (5 + Math.pow(Math.random(), 0.55) * 11) * power;
      var r = Math.random(), shape = r < 0.55 ? 'paper' : (r < 0.8 ? 'dot' : 'ribbon');
      parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 2.5 * power, shape: shape,
        w: shape === 'paper' ? 6 + Math.random() * 5 : (shape === 'dot' ? 5 + Math.random() * 3 : 3.5),
        h: shape === 'paper' ? 9 + Math.random() * 6 : (shape === 'dot' ? 0 : 14 + Math.random() * 10),
        rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.3, tilt: Math.random() * 6.28, wob: Math.random() * 6.28,
        life: 130 + Math.random() * 70, age: 0, c: COLORS[(Math.random() * COLORS.length) | 0] });
    }
    rings.push({ x: x, y: y, r: 14, max: 90 + 70 * power, a: 0.55 });
    if (wave) setTimeout(function () { burst(x, y, Math.round(count / (isPhone() ? 0.55 : 1) * 0.45), power * 0.7, false); }, 100);
    if (!raf) { sizeCanvas(); raf = requestAnimationFrame(tick); }
  }
  function tick() {
    cx.clearRect(0, 0, innerWidth, innerHeight);
    rings = rings.filter(function (g) {
      g.r += (g.max - g.r) * 0.12; g.a -= 0.022; if (g.a <= 0) return false;
      cx.globalAlpha = g.a; cx.strokeStyle = '#FFD7E2'; cx.lineWidth = 2.5; cx.beginPath(); cx.arc(g.x, g.y, g.r, 0, 6.283); cx.stroke(); return true;
    });
    parts = parts.filter(function (p) {
      p.age++; if (p.age > p.life) return false;
      p.vx *= 0.962; p.vy = p.vy * 0.962 + 0.2; p.wob += 0.1; p.x += p.vx + Math.sin(p.wob) * 0.9; p.y += p.vy; p.rot += p.vr; p.tilt += 0.08;
      cx.globalAlpha = p.age > p.life - 50 ? Math.max(0, (p.life - p.age) / 50) : 1;
      cx.fillStyle = p.c; cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot);
      if (p.shape === 'dot') { cx.beginPath(); cx.arc(0, 0, p.w / 2, 0, 6.283); cx.fill(); }
      else if (p.shape === 'paper') { cx.scale(1, Math.cos(p.tilt)); cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      else { cx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); }
      cx.restore(); return true;
    });
    cx.globalAlpha = 1;
    if (parts.length || rings.length) raf = requestAnimationFrame(tick); else { raf = null; cx.clearRect(0, 0, innerWidth, innerHeight); }
  }

  /* Free delivery bar: starts when fully on screen */
  var shipObs = null;
  function armShip() {
    var ship = $('#ship'), fill = $('#ship-fill'), van = $('#ship-van');
    if (otp()) return;
    if (still()) { fill.style.transform = 'none'; van.style.transform = 'none'; return; }
    var w = $('.ship__bar').getBoundingClientRect().width;
    fill.style.transform = 'scaleX(0)'; van.style.transform = 'translateX(' + (-w) + 'px)';
    if (shipObs) shipObs.disconnect();
    var go = function () {
      if (shipObs) shipObs.disconnect();
      var o = { duration: MOT.ship.d, easing: MOT.ship.e, fill: 'forwards' };
      fill.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], o);
      van.animate([{ transform: 'translateX(' + (-w) + 'px)' }, { transform: 'translateX(0)' }], o).onfinish = function () {
        fill.style.transform = 'none'; van.style.transform = 'none';
        $('#ship-free').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 450, easing: 'cubic-bezier(.22,1,.36,1)' });
        shipBurst();
      };
      $('svg', van).animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-1.5px)' }], { duration: 200, iterations: 7, direction: 'alternate', easing: 'ease-in-out' });
    };
    shipObs = new IntersectionObserver(function (en) { if (en[0].intersectionRatio >= 0.99) go(); }, { root: sheet, threshold: [0.99] });
    setTimeout(function () { shipObs && shipObs.observe(ship); }, 250);
  }
  function shipBurst() {
    var host = $('#ship-burst'); host.innerHTML = '';
    for (var i = 0; i < 28; i++) {
      var p = document.createElement('i'); p.style.background = COLORS[i % COLORS.length === 3 ? 0 : i % COLORS.length]; host.appendChild(p);
      var a = (-160 + Math.random() * 140) * Math.PI / 180, d = 30 + Math.random() * 60;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 }, { transform: 'translate(' + Math.cos(a) * d + 'px,' + (Math.sin(a) * d + 40) + 'px) rotate(' + (Math.random() * 540) + 'deg)', opacity: 0 }],
        { duration: 1000 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
    }
  }

  /* ---------- Deep linked states for renders (?state=, &settle) ---------- */
  var P = { a: 'rose-champagne', b: 'wine-red', f: 'precious-red' };
  Object.keys(P).forEach(function (k) { if (!design(P[k])) P[k] = D.tabs[1].items[k === 'a' ? 0 : (k === 'b' ? 1 : 2)]; });
  function reset(plan) {
    timers.forEach(clearTimeout); timers = []; busy = false;
    if (S.open) { S.open = false; bb.classList.remove('is-open'); document.documentElement.classList.remove('bb-locked'); }
    $('#confirm').hidden = true;
    S.plan = plan || 'on'; S.paid = [null, null]; S.free = [null]; S.phase = 'paid'; S.swap = null; S.prev = null; S.added = false; S.tab = 'all';
    S.tabsDone = false; renderBuyBox(); window.scrollTo(0, 0);
  }
  var STATES = {
    'buybox-on': function () { reset('on'); },
    'buybox-off': function () { reset('off'); },
    'step1': function () { reset('on'); openBuilder(); },
    'pick1': function () { reset('on'); S.paid = [P.a, null]; renderBuyBox(); openBuilder(); },
    'unlock': function () { reset('on'); S.paid = [P.a, P.b]; S.phase = 'unlock'; renderBuyBox(); openBuilder(); },
    'free': function () { reset('on'); S.paid = [P.a, P.b]; S.phase = 'free'; renderBuyBox(); openBuilder(); },
    'kit': function () { reset('on'); S.paid = [P.a, P.b]; S.free = [P.f]; S.phase = 'kit'; renderBuyBox(); openBuilder(); },
    'swap': function () { STATES.kit(); startSwap(0); },
    'confirm': function () { STATES.pick1(); showConfirm(); },
    'cart': function () { STATES.kit(); setPhase('cart', false); },
    'cart-bottom': function () { STATES.cart(); sheet.scrollTop = sheet.scrollHeight; },
    'otp-step1': function () { reset('off'); openBuilder(); },
    'otp-cart': function () { reset('off'); S.paid = [P.a, P.b]; S.phase = 'cart'; renderBuyBox(); openBuilder(); },
    'buybox-added': function () { STATES.cart(); closeBuilder(false); window.scrollTo(0, 0); },
    'sticky': function () { reset('on'); var b = $('#main-btn'); var y = b.getBoundingClientRect().bottom + window.scrollY + 40; document.body.style.minHeight = (y + window.innerHeight + 40) + 'px'; window.scrollTo(0, y); requestAnimationFrame(window.hgStickyCheck); },
  };
  window.HG_STATE = function (n) { STATES[n](); };

  /* Init */
  renderGalleryThumbs(); renderKitList(); renderBuyBox(); renderTabs(); renderCards(); S.tabsDone = true; renderBSlots(); renderProgress();
  var proof = q.get('proof');
  var seq = proof === 'view' ? ['step1', 'pick1', 'unlock', 'free', 'kit', 'swap', 'confirm', 'cart', 'cart-bottom', 'otp-step1', 'otp-cart', 'sticky']
    : (proof === 'full' ? ['buybox-on', 'buybox-off', 'buybox-added'] : null);
  var start = q.get('state') || (seq ? seq[0] : null);
  if (start && STATES[start]) {
    var fire = function () { STATES[start](); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fire); else fire();
  }
  if (seq) {
    var at = 0, pn = $('#proof-next'); pn.hidden = false;
    pn.addEventListener('click', function () { at = Math.min(seq.length - 1, at + 1); STATES[seq[at]](); });
  }
  window.addEventListener('resize', function () { if (S.phase === 'unlock') fitCollage(); });
})();
