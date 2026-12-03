// Holy Gels "Shop by look" menu mock: drawer and Shop All panel behaviour, plus state flags for the page tools.
// Flags: ?open=1 opens the drawer (phone) or the panel (desktop) with no transition; ?flow=1 lays the drawer in page flow;
// ?season=jan shows the January season photo; ?still=1 pauses the announcement ticker.
(function () {
  var q = new URLSearchParams(location.search);
  var root = document.documentElement;
  if (q.get('season') === 'jan') root.classList.add('is-jan');
  if (q.get('still') === '1') root.classList.add('is-still');
  if (q.get('flow') === '1') root.classList.add('is-flow');

  var desk = window.matchMedia('(min-width: 1024px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');

  // ---------------- phone drawer ----------------
  var drawer = document.getElementById('hgn-drawer');
  var burger = document.getElementById('hgn-burger');
  var closeBtn = document.getElementById('hgn-close');
  function focusables() {
    return Array.prototype.filter.call(drawer.querySelectorAll('a[href], button'), function (el) { return el.offsetParent !== null || el === closeBtn; });
  }
  function openDrawer(instant) {
    if (instant) root.classList.add('no-anim');
    drawer.classList.add('is-open');
    drawer.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('hgn-lock');
    if (!instant) setTimeout(function () { closeBtn.focus({ preventScroll: true }); }, reduce.matches ? 0 : 60);
    if (instant) requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('no-anim'); }); });
  }
  function closeDrawer() {
    drawer.classList.remove('is-open');
    drawer.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('hgn-lock');
    burger.focus({ preventScroll: true });
  }
  burger.addEventListener('click', function () { openDrawer(false); });
  closeBtn.addEventListener('click', closeDrawer);
  drawer.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { e.preventDefault(); closeDrawer(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // ---------------- desktop Shop All panel ----------------
  var trigger = document.getElementById('hgn-shopall');
  var panel = document.getElementById('hgn-panel');
  var header = document.getElementById('hgn-header');
  var tOpen, tClose;
  function setPanel(open, instant) {
    clearTimeout(tOpen); clearTimeout(tClose);
    if (instant) root.classList.add('no-anim');
    panel.classList.toggle('is-open', open);
    panel.setAttribute('aria-hidden', open ? 'false' : 'true');
    trigger.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (instant) requestAnimationFrame(function () { requestAnimationFrame(function () { root.classList.remove('no-anim'); }); });
  }
  var hoverable = window.matchMedia('(hover: hover) and (pointer: fine)');
  function enter() { if (!desk.matches || !hoverable.matches) return; clearTimeout(tClose); tOpen = setTimeout(function () { setPanel(true); }, 120); }
  function leave() { if (!desk.matches || !hoverable.matches) return; clearTimeout(tOpen); tClose = setTimeout(function () { setPanel(false); }, 150); }
  trigger.addEventListener('mouseenter', enter);
  trigger.addEventListener('mouseleave', leave);
  panel.addEventListener('mouseenter', function () { clearTimeout(tClose); });
  panel.addEventListener('mouseleave', leave);
  trigger.addEventListener('click', function (e) {
    if (!desk.matches) return;
    // with a mouse, hover has already opened the panel, so a click follows the link as live does;
    // touch and keyboard (or a click before hover intent fires) open the panel first
    if (hoverable.matches && panel.classList.contains('is-open')) return;
    e.preventDefault();
    setPanel(!panel.classList.contains('is-open'));
  });
  header.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('is-open')) { setPanel(false); trigger.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (panel.classList.contains('is-open') && !header.contains(e.target)) setPanel(false);
  });

  // ---------------- countdown in the promo slot (to midnight UK time, as a daily offer clock) ----------------
  var clock = document.querySelectorAll('[data-clock] b');
  function tick() {
    var now = new Date();
    var uk = new Date(now.toLocaleString('en-US', { timeZone: 'Europe/London' }));
    var left = Math.max(0, Math.floor((new Date(uk.getFullYear(), uk.getMonth(), uk.getDate() + 1) - uk) / 1000));
    var v = [Math.floor(left / 3600), Math.floor(left / 60) % 60, left % 60];
    for (var i = 0; i < 3 && i < clock.length; i++) clock[i].textContent = String(v[i]).padStart(2, '0');
  }
  if (q.get('still') !== '1') { tick(); setInterval(tick, 1000); }

  // ---------------- state flags ----------------
  if (q.get('open') === '1') {
    if (desk.matches) setPanel(true, true); else if (q.get('flow') !== '1') openDrawer(true);
  }
  if (q.get('flow') === '1') { drawer.classList.add('is-open'); drawer.setAttribute('aria-hidden', 'false'); }
})();
