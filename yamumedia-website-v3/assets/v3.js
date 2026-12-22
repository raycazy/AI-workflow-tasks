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
/* only one testimonial plays at a time */
document.addEventListener('play', function (ev) { document.querySelectorAll('.voices video').forEach(function (o) { if (o !== ev.target) o.pause(); }); }, true);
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
