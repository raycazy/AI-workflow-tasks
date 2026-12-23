/* v3: testimonial cards swap the poster for the video (with captions) on click. Nothing else needs JS. */
(function () {
  document.querySelectorAll('[data-video]').forEach(function (b) {
    b.addEventListener('click', function () {
      var v = document.createElement('video');
      v.controls = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('aria-label', b.getAttribute('aria-label').replace('Play the video', 'Video'));
      var s = document.createElement('source'); s.src = b.dataset.video; s.type = 'video/mp4'; v.appendChild(s);
      var t = document.createElement('track'); t.kind = 'captions'; t.srclang = 'en'; t.label = 'English'; t.src = b.dataset.vtt; t.default = true; v.appendChild(t);
      var wrap = document.createElement('div'); wrap.className = 'vo__media'; wrap.appendChild(v);
      b.replaceWith(wrap);
      v.play().catch(function () {});
      v.focus();
    }, { once: true });
  });
})();
/* only one testimonial plays at a time (muted hover previews are left out both ways) */
document.addEventListener('play', function (ev) {
  if (ev.target.classList && ev.target.classList.contains('vo__prev')) return;
  document.querySelectorAll('video:not(.vo__prev)').forEach(function (o) { if (o !== ev.target) o.pause(); });
}, true);
/* hover: a muted 5 second loop on mouse devices; a click still opens the full video with sound */
(function () {
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  document.querySelectorAll('[data-video] img[data-preview]').forEach(function (img) {
    var b = img.closest('[data-video]'), pv;
    b.addEventListener('pointerenter', function (ev) {
      if (ev.pointerType && ev.pointerType !== 'mouse') return;
      if (!pv) {
        pv = document.createElement('video');
        pv.className = 'vo__prev'; pv.muted = true; pv.setAttribute('muted', ''); pv.loop = true; pv.playsInline = true;
        pv.preload = 'none'; pv.setAttribute('aria-hidden', 'true'); pv.tabIndex = -1; pv.src = img.dataset.preview;
        img.insertAdjacentElement('afterend', pv);
      }
      b.classList.add('is-previewing');
      pv.play().catch(function () {});
    });
    b.addEventListener('pointerleave', function () { b.classList.remove('is-previewing'); if (pv) pv.pause(); });
  });
})();
/* Apply: one question per screen (static preview, nothing is sent) */
(function () {
  var form = document.querySelector('[data-steps]');
  if (!form) return;
  var steps = [].slice.call(form.querySelectorAll('[data-step]'));
  var bar = document.querySelector('[data-step-bar]'), live = form.querySelector('[data-step-live]');
  var cur = 0, total = steps.length;
  function show(i, focus) {
    cur = Math.max(0, Math.min(total - 1, i));
    steps.forEach(function (s, k) { s.hidden = k !== cur; });
    if (bar) bar.style.width = ((cur + 1) / total * 100) + '%';
    if (live) live.textContent = 'Question ' + (cur + 1) + ' of ' + total;
    if (focus) { var f = steps[cur].querySelector('[data-required]') || steps[cur].querySelector('.ap-q'); if (f) f.focus({ preventScroll: true }); window.scrollTo(0, 0); }
  }
  function next() {
    var req = steps[cur].querySelector('[data-required]');
    var err = steps[cur].querySelector('.ap-err');
    if (req && !req.value.trim()) { req.setAttribute('aria-invalid', 'true'); if (err) err.hidden = false; req.focus(); return; }
    if (req) req.removeAttribute('aria-invalid');
    if (err) err.hidden = true;
    var radios = steps[cur].querySelectorAll('input[type="radio"]');
    if (radios.length && !steps[cur].querySelector('input[type="radio"]:checked')) { if (err) err.hidden = false; radios[0].focus(); return; }
    show(cur + 1, true);
  }
  var ptr = false, timer;
  form.addEventListener('pointerdown', function (e) { ptr = !!e.target.closest('.ap-tile'); });
  form.addEventListener('keydown', function () { ptr = false; }, true);
  form.addEventListener('change', function (e) {
    if (e.target.type !== 'radio') return;
    var re = e.target.closest('.ap-step').querySelector('.ap-err'); if (re) re.hidden = true;
    var at = cur, byPointer = ptr; ptr = false;
    clearTimeout(timer);
    if (byPointer) timer = setTimeout(function () { if (cur === at) next(); }, 220);
  });
  form.addEventListener('click', function (e) {
    if (e.target.closest('[data-next]')) next();
    if (e.target.closest('[data-back]')) show(cur - 1, true);
  });
  form.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('input[data-required], input[type="radio"]')) { e.preventDefault(); next(); } });
  form.addEventListener('input', function (e) {
    if (e.target.matches('[data-required]') && e.target.value.trim()) { e.target.removeAttribute('aria-invalid'); var er = e.target.closest('.ap-step').querySelector('.ap-err'); if (er) er.hidden = true; }
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  show(0, false);
})();
/* mobile menu closes after a tap on one of its links */
document.querySelectorAll('.mnav a').forEach(function (a) { a.addEventListener('click', function () { var d = a.closest('details'); if (d) d.open = false; }); });
/* mobile menu also closes on Escape or a tap outside it */
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.querySelectorAll('.mnav[open]').forEach(function (d) { d.open = false; d.querySelector('summary').focus(); }); });
document.addEventListener('click', function (e) { document.querySelectorAll('.mnav[open]').forEach(function (d) { if (!d.contains(e.target)) d.open = false; }); });

/* logo carousel pause button (E homepage) */
document.documentElement.classList.add('js-mq');
document.querySelectorAll('[data-marquee-toggle]').forEach(function (b) {
  var m = b.closest('section').querySelector('[data-marquee]');
  var label = b.querySelector('span');
  var ic = b.querySelector('svg path');
  b.addEventListener('click', function () {
    var on = !m.classList.contains('is-paused');
    m.classList.toggle('is-paused', on);
    label.textContent = on ? 'Play logos' : 'Pause logos';
    if (ic) ic.setAttribute('d', on ? 'M7 5l12 7-12 7z' : 'M8 5v14M16 5v14');
  });
});
