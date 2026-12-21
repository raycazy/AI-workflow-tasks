/*
  YAMU design system v2 (December 2026)
  Small vanilla script for yamumedia.com. Load it with defer from the page head,
  src="assets/js/yamu.js", or place it at the end of the body.

  Features
    1. Header: adds .is-scrolled once the page moves
    2. Mobile menu: [data-y-menu-toggle] opens the element named in aria-controls
    3. Explorer: [data-y-explorer] becomes tabs on wide containers, accordion on narrow ones
    4. Scroll reveals: [data-reveal], with [data-reveal-stagger] on a parent
  No frameworks, no innerHTML.
*/
(function () {
  'use strict';

  var doc = document;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var SVG_NS = 'http://www.w3.org/2000/svg';

  function icon(pathD, cls) {
    var svg = doc.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '24');
    svg.setAttribute('height', '24');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.setAttribute('class', 'y-icon ' + (cls || ''));
    var path = doc.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', pathD);
    svg.appendChild(path);
    return svg;
  }
  var ARROW = 'M5 12h14M13 6l6 6-6 6';

  /* 1. Header ---------------------------------------------------------- */
  function initHeader() {
    var headers = doc.querySelectorAll('[data-y-header]');
    if (!headers.length) return;
    var ticking = false;
    function update() {
      var scrolled = window.scrollY > 4;
      for (var i = 0; i < headers.length; i++) headers[i].classList.toggle('is-scrolled', scrolled);
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; window.requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* 2. Mobile menu ----------------------------------------------------- */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

  function initMenu(toggle) {
    var menu = doc.getElementById(toggle.getAttribute('aria-controls'));
    if (!menu) return;
    var isOpen = false;
    var closeTimer = null;

    function focusables() {
      return Array.prototype.filter.call(menu.querySelectorAll(FOCUSABLE), function (el) {
        return el.offsetParent !== null || el === doc.activeElement;
      });
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); close(true); return; }
      if (e.key !== 'Tab') return;
      var f = focusables();
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    }
    function open() {
      if (isOpen) return;
      isOpen = true;
      window.clearTimeout(closeTimer);
      menu.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      doc.body.classList.add('y-lock');
      window.requestAnimationFrame(function () {
        menu.classList.add('is-open');
        var f = focusables();
        if (f.length) f[0].focus();
      });
      doc.addEventListener('keydown', onKey);
    }
    function close(returnFocus) {
      if (!isOpen) return;
      isOpen = false;
      menu.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      doc.body.classList.remove('y-lock');
      doc.removeEventListener('keydown', onKey);
      closeTimer = window.setTimeout(function () { menu.hidden = true; }, reduceMotion ? 0 : 240);
      if (returnFocus) toggle.focus();
    }

    toggle.addEventListener('click', function () { isOpen ? close(true) : open(); });
    menu.addEventListener('click', function (e) {
      var t = e.target.closest('[data-y-menu-close], a[href]');
      if (t) close(t.hasAttribute('data-y-menu-close'));
    });
    window.addEventListener('resize', function () {
      if (isOpen && toggle.offsetParent === null) close(false);
    });
  }

  /* 3. Explorer -------------------------------------------------------- */
  var explorerCount = 0;

  function initExplorer(el) {
    if (el.__yExplorer) return el.__yExplorer;
    explorerCount += 1;
    var base = el.id || ('y-explorer-' + explorerCount);
    var itemsWrap = el.querySelector('.y-explorer__items');
    var items = Array.prototype.slice.call(itemsWrap.querySelectorAll('.y-explorer__item'));
    var total = items.length;
    var breakpoint = parseInt(el.getAttribute('data-y-explorer') || '720', 10) || 720;
    var mode = null;
    var active = 0;

    var tablist = doc.createElement('div');
    tablist.className = 'y-explorer__tabs';
    tablist.setAttribute('role', 'tablist');
    tablist.setAttribute('aria-orientation', 'vertical');
    if (el.getAttribute('aria-label')) tablist.setAttribute('aria-label', el.getAttribute('aria-label'));

    var parts = items.map(function (item, i) {
      var toggle = item.querySelector('.y-explorer__toggle');
      var panel = item.querySelector('.y-explorer__panel');
      var num = toggle.querySelector('.y-explorer__num');
      var label = toggle.querySelector('.y-explorer__label');
      toggle.id = toggle.id || (base + '-h' + (i + 1));
      panel.id = panel.id || (base + '-p' + (i + 1));
      toggle.setAttribute('type', 'button');
      toggle.setAttribute('aria-controls', panel.id);
      if (toggle.getAttribute('aria-expanded') === 'true' && item.hasAttribute('data-open')) active = i;

      var tab = doc.createElement('button');
      tab.type = 'button';
      tab.className = 'y-explorer__tab';
      tab.id = base + '-t' + (i + 1);
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      if (num) tab.appendChild(num.cloneNode(true));
      var tabLabel = doc.createElement('span');
      tabLabel.className = 'y-explorer__label';
      tabLabel.textContent = label ? label.textContent : toggle.textContent;
      tab.appendChild(tabLabel);
      tab.appendChild(icon(ARROW));
      tablist.appendChild(tab);

      /* Panel heading for tabs mode */
      var counter = doc.createElement('p');
      counter.className = 'y-explorer__big';
      counter.setAttribute('aria-hidden', 'true');
      counter.textContent = (num ? num.textContent.trim() : String(i + 1)) + ' / ' + (total < 10 ? '0' + total : total);
      var title = doc.createElement('p');
      title.className = 'y-explorer__title-lg';
      title.setAttribute('aria-hidden', 'true');
      title.textContent = tabLabel.textContent;
      if (el.classList.contains('y-explorer--quotes')) counter.hidden = true;
      panel.insertBefore(title, panel.firstChild);
      panel.insertBefore(counter, panel.firstChild);

      toggle.addEventListener('click', function () {
        var expanded = toggle.getAttribute('aria-expanded') === 'true';
        setExpanded(i, !expanded);
        if (!expanded) active = i;
      });
      toggle.addEventListener('keydown', function (e) { accordionKeys(e, i); });
      tab.addEventListener('click', function () { select(i, false); });
      return { item: item, toggle: toggle, panel: panel, tab: tab, counter: counter };
    });

    el.insertBefore(tablist, itemsWrap);
    tablist.addEventListener('keydown', function (e) {
      var i = active;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') i = (active + 1) % total;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') i = (active - 1 + total) % total;
      else if (e.key === 'Home') i = 0;
      else if (e.key === 'End') i = total - 1;
      else return;
      e.preventDefault();
      select(i, true);
    });

    function accordionKeys(e, i) {
      var next = null;
      if (e.key === 'ArrowDown') next = (i + 1) % total;
      else if (e.key === 'ArrowUp') next = (i - 1 + total) % total;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = total - 1;
      if (next === null) return;
      e.preventDefault();
      parts[next].toggle.focus();
    }

    function setExpanded(i, open) {
      parts[i].toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      parts[i].panel.hidden = !open;
    }

    function select(i, focus) {
      active = i;
      parts.forEach(function (p, k) {
        var on = k === i;
        p.tab.setAttribute('aria-selected', on ? 'true' : 'false');
        p.tab.tabIndex = on ? 0 : -1;
        if (mode === 'tabs') p.panel.hidden = !on;
        p.toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
      });
      if (focus) parts[i].tab.focus();
    }

    function setMode(next) {
      if (next === mode) return;
      mode = next;
      if (mode === 'tabs') {
        el.classList.add('is-tabs');
        parts.forEach(function (p) {
          p.panel.setAttribute('role', 'tabpanel');
          p.panel.setAttribute('aria-labelledby', p.tab.id);
          p.panel.tabIndex = 0;
        });
        select(active, false);
      } else {
        el.classList.remove('is-tabs');
        parts.forEach(function (p, k) {
          p.panel.removeAttribute('role');
          p.panel.removeAttribute('aria-labelledby');
          p.panel.removeAttribute('tabindex');
          setExpanded(k, k === active);
        });
      }
    }

    function measure(width) { setMode(width >= breakpoint ? 'tabs' : 'accordion'); }
    if ('ResizeObserver' in window) {
      new ResizeObserver(function (entries) { measure(entries[0].contentRect.width); }).observe(el);
    } else {
      window.addEventListener('resize', function () { measure(el.clientWidth); });
    }
    measure(el.clientWidth);

    var api = { select: function (i) { select(i, false); } };
    el.__yExplorer = api;
    return api;
  }

  /* 4. Scroll reveals -------------------------------------------------- */
  var observer = null;
  function reveal(scope) {
    var context = scope || doc;
    var groups = context.querySelectorAll('[data-reveal-stagger]');
    Array.prototype.forEach.call(groups, function (g) {
      var kids = g.querySelectorAll('[data-reveal]');
      Array.prototype.forEach.call(kids, function (k, i) { k.style.setProperty('--y-reveal-i', String(Math.min(i, 8))); });
    });
    var els = context.querySelectorAll('[data-reveal]:not(.is-in)');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(els, function (e) { e.classList.add('is-in'); });
      return;
    }
    if (!observer) {
      observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    }
    Array.prototype.forEach.call(els, function (e) { observer.observe(e); });
  }

  function init() {
    initHeader();
    Array.prototype.forEach.call(doc.querySelectorAll('[data-y-menu-toggle]'), initMenu);
    Array.prototype.forEach.call(doc.querySelectorAll('[data-y-explorer]'), initExplorer);
    reveal();
  }

  window.YAMU = { initExplorer: initExplorer, reveal: reveal };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init);
  else init();
})();
