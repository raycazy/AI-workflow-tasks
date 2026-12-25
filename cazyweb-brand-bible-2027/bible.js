// The brand bible: the rail, the theme switch, copy on click, the live frame and the blue line. Load with defer.
(function () {
  'use strict';
  var html = document.documentElement, rail = document.getElementById('bb-rail');
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var still = matchMedia('(prefers-reduced-motion: reduce)');
  var root = html.getAttribute('data-bb-root') || './';
  var slim = html.getAttribute('data-bb-rail') === 'slim';
  var chapter = html.getAttribute('data-bb-chapter') || '';
  var bare = html.classList.contains('bb-bare');
  /* Dark and light exist in the app only, so only the App chapter and the Tests hub have the switch */
  var modes = chapter === 'app' && html.getAttribute('data-bb-theme') !== 'host', hub = modes && slim && window.cwHub;
  /* One finished piece of the Promotion chapter: a page of its own beside the chapter's index */
  var piece = slim && chapter === 'promotion' && !/(\/|\/index\.html)$/.test(location.pathname);

  var CHAPTERS = ['brand', 'website', 'app', 'promotion', 'motion', 'developers']; /* their numbers are their places here */

  /* Links: written from the site root, so the site works under any path */
  $$('[data-bb-href]').forEach(function (a) { a.setAttribute('href', (root + a.getAttribute('data-bb-href')) || './'); });

  startHub();
  if (rail) startRail();
  startCopy();
  startFrames();
  startLines();
  startPlay();

  function startRail() {
    rail.classList.add(slim ? 'bb-is-slim' : 'bb-is-full');
    var themes = $('[data-bb-themes]', rail);
    if (hub) { themes.className = 'bb-seg'; rail.querySelector('.bb-bar').insertBefore(themes, $('.bb-bar__open', rail)); }
    else if (!modes || slim) themes.remove();
    var name = '';
    $$('.bb-nav__link', rail).forEach(function (a) {
      if (a.getAttribute('data-bb-for') !== chapter) return;
      a.setAttribute('aria-current', slim ? 'true' : 'page');
      name = a.textContent;
    });
    if (name) {
      var num = document.createElement('span');
      num.className = 'bb-bar__num'; num.textContent = CHAPTERS.indexOf(chapter) + 1;
      $('.bb-bar__label', rail).replaceChildren(num, ' ' + name);
    }
    if (piece) { $('.bb-bar__back', rail).href = root + 'promotion/'; $('.bb-bar__backword', rail).textContent = ' to Promotion'; }

    /* The index of this chapter, from its own sections: <section id="colour" data-bb-section="Colour"> */
    var marks = slim ? [] : $$('[data-bb-section][id]'), here = $('.bb-nav__link[aria-current]', rail);
    if (marks.length && here) {
      var ul = document.createElement('ul');
      ul.className = 'bb-nav__sub';
      marks.forEach(function (s) {
        var li = document.createElement('li'), a = document.createElement('a');
        li.className = 'bb-nav__subitem'; a.className = 'bb-nav__sublink';
        a.href = '#' + s.id; a.textContent = s.getAttribute('data-bb-section');
        li.appendChild(a); ul.appendChild(li);
      });
      here.parentNode.classList.add('bb-nav__item--here');
      here.parentNode.appendChild(ul);
    }

    startSheet();
    startTheme();
    var open = $('.bb-bar__open', rail);
    var live = $('.bb-live__page');
    function full() { var q = new URLSearchParams(location.search); q.set('bar', 'off'); open.href = location.pathname + '?' + q + location.hash; }
    if (live) open.href = live.getAttribute('src');
    else { full(); open.addEventListener('pointerdown', full); open.addEventListener('focus', full); } /* the page may have changed its own address since it opened */
    if (bare) return;
    if (piece) fitPiece();
    if (slim && document.body.classList.contains('bb-host')) makeRoom();

    /* The line. It starts level with the chapter you are in and grows as you read. */
    var side = $('.bb-side', rail), line = $('.bb-side__line', rail), dot = $('.bb-side__dot', rail), flat = $('.bb-bar__line', rail);
    var from = 0, tall = 1, queued = false;
    var subs = $$('.bb-side .bb-nav__sublink', rail), box = $('.bb-side .bb-nav__sub', rail), last = -2;
    function measure() {
      var s = side.getBoundingClientRect(), b = here && here.getBoundingClientRect();
      tall = s.height || 1; from = b && b.height ? b.top - s.top + b.height / 2 : 0; /* on the home it starts at the top */
      paint();
    }
    function paint() {
      queued = false;
      var w = window, doc = html;
      if (live) try { w = live.contentWindow; doc = w.document.documentElement || html; } catch (e) { w = window; doc = html; }
      var room = doc.scrollHeight - w.innerHeight, p = room > 0 ? Math.min(1, Math.max(0, w.scrollY / room)) : 0;
      var y = from + p * (tall - 24 - from);
      line.style.transform = 'scaleY(' + (y / tall).toFixed(4) + ')';
      dot.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
      dot.style.opacity = y < 6 ? 0 : 1;
      flat.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      if (!subs.length) return;
      var now = -1;
      marks.forEach(function (m, n) { if (m.getBoundingClientRect().top < innerHeight * .4) now = n; });
      if (p > .995) now = marks.length - 1;
      $$('.bb-nav__sublink', rail).forEach(function (a) {
        a.getAttribute('href') === (now < 0 ? '' : '#' + marks[now].id) ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
      });
      if (now !== last) { last = now; follow(); }
    }
    /* A long list of sections follows the reader, and says at which edge it goes on */
    function follow() {
      if (last < -1 || !subs.length) return;
      var row = subs[Math.max(last, 0)].getBoundingClientRect(), b = box.getBoundingClientRect();
      if (row.top < b.top + 40) box.scrollTop -= b.top + 40 - row.top;
      else if (row.bottom > b.bottom - 40) box.scrollTop += row.bottom - b.bottom + 40;
      more();
    }
    function more() {
      var rest = box.scrollHeight - box.clientHeight;
      box.setAttribute('data-bb-more', (box.scrollTop > 1 ? 'up ' : '') + (box.scrollTop < rest - 1 ? 'down' : ''));
    }
    if (box) {
      box.addEventListener('scroll', more, { passive: true });
      if ('ResizeObserver' in window) new ResizeObserver(follow).observe(box); else addEventListener('resize', follow);
      rail.addEventListener('click', function (e) {
        var a = e.target.closest('.bb-side .bb-nav__sublink'), s = a && document.getElementById(a.getAttribute('href').slice(1));
        if (!s || e.metaKey || e.ctrlKey || e.shiftKey) return;
        setTimeout(function () { s.tabIndex = -1; s.focus({ preventScroll: true }); });
      });
    }
    var onScroll = function () { if (!queued) { queued = true; requestAnimationFrame(paint); } };
    addEventListener('scroll', onScroll, { passive: true });
    if (live) live.addEventListener('load', function () {
      try { live.contentWindow.addEventListener('scroll', onScroll, { passive: true }); } catch (e) {}
      if (document.activeElement === document.body) live.focus(); /* so the arrow keys turn its pages */
    });
    addEventListener('resize', measure);
    addEventListener('load', measure);
    if ('ResizeObserver' in window) new ResizeObserver(measure).observe(document.body);
    if (document.fonts) document.fonts.ready.then(measure);
    measure();
    /* Pages with their own arrow key turning keep it, but not while a rail control has the focus */
    rail.addEventListener('keydown', function (e) { if (/^(Arrow|Page|Home|End| $)/.test(e.key)) e.stopPropagation(); });
  }

  /* A page we did not write: its fixed and sticky parts move down by the height of the bar.
     Nothing else of that page is changed. */
  function makeRoom() {
    var BAR = 48, moved = new Map(), wait = false;
    var scroller = function (el) {
      for (var p = el.parentElement; p && p !== document.body; p = p.parentElement) if (/(auto|scroll|hidden)/.test(getComputedStyle(p).overflowY)) return true;
      return false;
    };
    function undo(el) { var o = moved.get(el); if (o) { el.style.top = o.top; el.style.height = o.height; moved.delete(el); } }
    function look(el) {
      if (rail.contains(el) || el.closest('dialog')) return;
      undo(el);
      var cs = getComputedStyle(el), pos = cs.position, top = parseFloat(cs.top);
      if ((pos !== 'fixed' && pos !== 'sticky') || isNaN(top)) return;
      if (pos === 'fixed' ? top >= BAR || top < 0 : scroller(el)) return;
      moved.set(el, { top: el.style.top, height: el.style.height });
      if (Math.abs(parseFloat(cs.height) - innerHeight) < 1) el.style.height = 'calc(100vh - ' + BAR + 'px)';
      el.style.top = top + BAR + 'px';
    }
    function all() { wait = false; $$('body *').forEach(look); }
    var pad = parseFloat(getComputedStyle(html).scrollPaddingTop) || 0;
    html.style.scrollPaddingTop = pad + BAR + 'px';
    all();
    addEventListener('load', all);
    addEventListener('resize', function () { if (!wait) { wait = true; requestAnimationFrame(all); } });
    new MutationObserver(function (list) { list.forEach(function (m) { if (m.target !== document.body && m.target !== html) look(m.target); }); })
      .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class', 'open', 'hidden'] });
  }

  /* A piece has a fixed size, such as 1920 by 1080. On a screen that is narrower it is shown whole, under a bar of normal size. */
  function fitPiece() {
    var el = $$('body > *').filter(function (n) { return n !== rail && !/^(svg|script|style)$/i.test(n.tagName); })[0], meta = $('meta[name="viewport"]');
    if (!el) return;
    if (meta) meta.content = 'width=device-width, initial-scale=1';
    var box = document.createElement('div');
    el.parentNode.insertBefore(box, el); box.appendChild(el);
    function fit() {
      var w = el.offsetWidth, k = Math.min(1, html.clientWidth / w);
      el.style.transformOrigin = '0 0'; el.style.transform = k < 1 ? 'scale(' + k + ')' : '';
      box.style.cssText = k < 1 ? 'overflow:hidden;height:' + el.offsetHeight * k + 'px' : '';
    }
    fit(); addEventListener('resize', fit); addEventListener('load', fit);
  }

  function startSheet() {
    var sheet = $('.bb-sheet', rail), scrim = $('.bb-scrim', rail), btn = $('.bb-bar__name', rail), timer;
    var list = $('.bb-side .bb-nav', rail).cloneNode(true), foot = document.createElement('div');
    sheet.appendChild(list);
    foot.className = 'bb-sheet__foot';
    var themes = $('[data-bb-themes]', rail);
    if (themes) { var t = themes.cloneNode(true); t.className = 'bb-seg'; foot.appendChild(t); }
    foot.insertAdjacentHTML('beforeend', '<button class="bb-sheet__close" type="button" aria-label="Close"><svg class="bb-i" viewBox="0 0 256 256" aria-hidden="true"><use href="#bb-i-x"/></svg></button>');
    sheet.appendChild(foot);
    var isOpen = false;
    function show() {
      clearTimeout(timer); isOpen = true;
      sheet.hidden = scrim.hidden = false;
      sheet.getBoundingClientRect();
      sheet.setAttribute('data-on', ''); scrim.setAttribute('data-on', '');
      btn.setAttribute('aria-expanded', 'true');
      ($('.bb-nav__link[aria-current]', sheet) || $('.bb-nav__link', sheet)).focus({ preventScroll: true });
    }
    function hide(keep) {
      if (!isOpen) return;
      isOpen = false;
      sheet.removeAttribute('data-on'); scrim.removeAttribute('data-on');
      btn.setAttribute('aria-expanded', 'false');
      timer = setTimeout(function () { sheet.hidden = scrim.hidden = true; }, still.matches ? 0 : 220);
      if (!keep) btn.focus({ preventScroll: true });
    }
    btn.addEventListener('click', function () { isOpen ? hide() : show(); });
    scrim.addEventListener('click', function () { hide(); });
    sheet.addEventListener('click', function (e) { if (e.target.closest('.bb-sheet__close')) hide(); else if (e.target.closest('a')) hide(true); });
    rail.addEventListener('keydown', function (e) {
      if (!isOpen) return;
      if (e.key === 'Escape') { e.stopPropagation(); hide(); return; }
      if (e.key !== 'Tab') return;
      var stops = $$('a, button', sheet).filter(function (n) { return n.getClientRects().length; }), first = stops[0], last = stops[stops.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === sheet)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    addEventListener('resize', function () { if (!slim && innerWidth >= 1024) hide(true); });
  }

  /* Theme: the App chapter turns itself, the Tests hub turns through its own setting. Every other page is dark. */
  function startTheme() {
    if (!$('[data-bb-themes]', rail)) return;
    function show() {
      var light = html.classList.contains('cw-light');
      if (hub) html.classList.toggle('bb-light', light); else hubLinks();
      $$('[data-bb-theme-set]', rail).forEach(function (b) { b.setAttribute('aria-pressed', String((b.getAttribute('data-bb-theme-set') === 'light') === light)); });
    }
    function set(t) {
      t = t === 'light' ? t : 'dark';
      if (hub) { if (hub.S.theme !== t) hub.set({ theme: t }); }
      else { html.classList.toggle('cw-light', t === 'light'); html.classList.toggle('bb-light', t === 'light'); }
      show();
    }
    rail.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bb-theme-set]'); if (!b) return;
      set(b.getAttribute('data-bb-theme-set'));
      try { localStorage.setItem('bb-theme', b.getAttribute('data-bb-theme-set')); } catch (x) {}
    });
    addEventListener('storage', function (e) { if (e.key === 'bb-theme') set(e.newValue); });
    if (hub && !bare) {
      /* A mode in the address wins, then the saved choice. The hub can also turn itself, from its own menu. */
      if (!/[?&]theme=/.test(location.search)) try { if (localStorage.getItem('bb-theme') === 'light') set('light'); } catch (x) {}
      new MutationObserver(show).observe(html, { attributes: true, attributeFilter: ['class'] });
    }
    show();
  }

  /* The Tests hub has its own light theme, asked for in its address. A link written with a theme keeps it. */
  function hubTheme(url) {
    if (!/tests-hub\//.test(url)) return url;
    url = url.replace(/&theme=light\b/, '');
    if (!html.classList.contains('bb-light')) return url;
    var m = url.match(/^([^?#]*)(\?[^#]*)?(#.*)?$/);
    return m[1] + (m[2] || '?bar=on') + '&theme=light' + (m[3] || '');
  }
  function hubLink(a) { if (a && !a.hasAttribute('data-bb-keep')) a.setAttribute('href', hubTheme(a.getAttribute('href'))); }
  function hubLinks() { $$('a[href*="tests-hub/"]').forEach(hubLink); $$('iframe').forEach(hubFrame); }
  /* A hub that is already open in a frame changes in place, so the reader keeps the test they opened */
  function hubFrame(f) {
    try {
      var w = f.contentWindow, t = html.classList.contains('bb-light') ? 'light' : 'dark';
      if (/tests-hub\//.test(w.location.pathname) && w.cwHub && w.cwHub.S.theme !== t) w.cwHub.set({ theme: t });
    } catch (e) {}
  }
  function startHub() {
    if (slim) return;
    $$('a[href*="tests-hub/"][href*="theme="]').forEach(function (a) { a.setAttribute('data-bb-keep', ''); });
    ['pointerdown', 'focusin'].forEach(function (n) { document.addEventListener(n, function (e) { hubLink(e.target.closest && e.target.closest('a[href*="tests-hub/"]')); }, true); }); /* a chapter may give a link a new address */
    document.addEventListener('load', function (e) { if (e.target.tagName === 'IFRAME') hubFrame(e.target); }, true);
  }

  /* Copy: data-bb-copy="value" on a button, or data-bb-copy-block on the button of a code box */
  function startCopy() {
    var toast = rail && $('.bb-toast', rail), timer;
    function write(text) {
      return navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(text).catch(function () { return select(text); }) : select(text);
    }
    /* Browsers inside other apps often refuse the clipboard, so the older way is the second try */
    function select(text) {
      return new Promise(function (ok, no) {
        var t = document.createElement('textarea'), had = document.activeElement;
        t.value = text; t.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.appendChild(t); t.select();
        var done = document.execCommand('copy'); t.remove(); if (had) had.focus({ preventScroll: true }); done ? ok() : no();
      });
    }
    function say(text) { if (!toast) return; clearTimeout(timer); toast.textContent = text; toast.setAttribute('data-on', ''); timer = setTimeout(function () { toast.removeAttribute('data-on'); }, 1800); }
    function icon(b, id) { var u = $('.bb-i use', b); if (u) u.setAttribute('href', id); }
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bb-copy], [data-bb-copy-block]'); if (!b) return;
      var block = b.hasAttribute('data-bb-copy-block') && $('.bb-code', b.closest('.bb-codebox'));
      var text = block ? block.textContent : b.getAttribute('data-bb-copy');
      if (!text || !text.trim()) return say('Nothing to copy yet');
      write(text).then(function () {
        say('Copied ' + (block ? block.getAttribute('data-block') || 'the code' : text));
        b.setAttribute('data-done', ''); icon(b, '#bb-i-check');
        clearTimeout(b.bbTimer); b.bbTimer = setTimeout(function () { b.removeAttribute('data-done'); icon(b, '#bb-i-copy'); }, 1800);
      }, function () { say('Your browser blocked the copy. Select the text instead.'); });
    });
    $$('.bb-code').forEach(function (p) { p.tabIndex = 0; });
  }

  /* A live page in a frame. It loads when it is nearly in view, and is scaled to fit its stage. */
  function startFrames() {
    $$('[data-bb-frame]').forEach(function (box) {
      var stage = $('.bb-frame__stage', box), view = $('.bb-frame__view', box), src = root + box.getAttribute('data-bb-frame');
      var size = innerWidth < 768 ? 390 : 1440;
      function fit() {
        /* data-bb-real: the page at its real size, as wide as the stage, never scaled */
        if (box.hasAttribute('data-bb-real')) {
          var full = stage.clientWidth;
          view.style.width = (size === 390 ? Math.min(390, full) : full) + 'px'; view.style.height = stage.style.height = Math.round(Math.min(760, Math.max(440, innerHeight - 190))) + 'px';
          view.style.transform = 'translateX(-50%)';
          $$('[data-bb-width]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-bb-width') === size)); });
          return;
        }
        /* A phone is shown at its real size on a wide screen. A frame that stays in view while the reader scrolls is no taller than the window. */
        var w = stage.clientWidth, tall = size === 390 ? 844 : 900, h = size === 390 ? Math.min(844, w * 844 / 390) : w * .625, cs = getComputedStyle(box);
        if (size === 390 && cs.position === 'sticky') h = Math.min(h, Math.max(w * .625, innerHeight - parseFloat(cs.top) - (box.offsetHeight - stage.offsetHeight) - 24));
        stage.style.height = Math.round(h) + 2 + 'px';
        var k = Math.min(w / size, h / tall);
        view.style.width = size + 'px'; view.style.height = tall + 'px';
        view.style.transform = 'translateX(' + (-size * k / 2) + 'px) scale(' + k + ')';
        $$('[data-bb-width]', box).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.getAttribute('data-bb-width') === size)); });
      }
      box.addEventListener('click', function (e) { var b = e.target.closest('[data-bb-width]'); if (b) { size = +b.getAttribute('data-bb-width'); fit(); } });
      if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box);
      addEventListener('resize', fit);
      fit();
      $$('[data-bb-frame-open]', box).forEach(function (a) { a.href = hubTheme(src); });
      if (window.self !== window.top) return; /* never a frame inside a frame */
      var see = new IntersectionObserver(function (e) { if (e.some(function (x) { return x.isIntersecting; })) { if (!view.getAttribute('src')) view.src = hubTheme(src); see.disconnect(); } }, { rootMargin: '300px' });
      see.observe(stage);
    });
  }

  /* The blue line runs once, when it comes into view */
  function startLines() {
    if (still.matches || !('IntersectionObserver' in window)) return;
    $$('.bb-draw').forEach(function (l) {
      if (l.getBoundingClientRect().top < innerHeight * .7) return;
      l.setAttribute('data-bb-wait', '');
      var see = new IntersectionObserver(function (e) {
        if (!e[e.length - 1].isIntersecting) return;
        see.disconnect(); l.setAttribute('data-bb-run', ''); l.removeAttribute('data-bb-wait');
      }, { rootMargin: '0px 0px -40% 0px' });
      see.observe(l);
    });
  }

  /* A motion sample: data-bb-play runs its own line, data-bb-play="all" runs every line in [data-bb-play-set] */
  function startPlay() {
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-bb-play]'); if (!b) return;
      if (b.getAttribute('data-bb-play') !== 'all') { b.toggleAttribute('data-bb-on'); return; }
      var all = $$('[data-bb-play-set] [data-bb-play]'), on = !b.hasAttribute('data-bb-ran');
      b.toggleAttribute('data-bb-ran', on);
      all.forEach(function (s) { s.toggleAttribute('data-bb-on', on); });
    });
  }
})();
