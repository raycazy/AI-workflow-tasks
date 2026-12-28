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
/* Apply: one question per screen. Posts to GHL only when the form has data-hook (launch build). */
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
    var picked = steps[cur].querySelector('input[type="radio"]:checked');
    if (radios.length && !picked) { if (err) err.hidden = false; radios[0].focus(); return; }
    if (picked && picked.dataset.end) { end(picked.dataset.end); return; }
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
  function end(key) {
    clearTimeout(timer);
    if (document.querySelector('[data-end-screen]:not([hidden])')) return;
    form.hidden = true;
    var scr = document.querySelector('[data-end-screen="' + key + '"]');
    if (!scr) return;
    scr.hidden = false;
    if (bar) bar.style.width = '100%';
    window.scrollTo(0, 0);
    scr.querySelector('.ap-q').focus({ preventScroll: true });
  }
  document.querySelectorAll('[data-restart]').forEach(function (b) {
    b.addEventListener('click', function () {
      form.reset();
      document.querySelectorAll('[data-end-screen]').forEach(function (x) { x.hidden = true; });
      form.querySelectorAll('.ap-err').forEach(function (x) { x.hidden = true; });
      form.hidden = false;
      show(0, true);
    });
  });
  function val(n) { var el = form.querySelector('[name="' + n + '"]:checked') || form.querySelector('[name="' + n + '"]'); return el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : ''; }
  var sending = false;
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (sending) return;
    var step = steps[cur], err = step.querySelector('.ap-err');
    var name = form.querySelector('[name="name"]'), email = form.querySelector('[name="email"]'), phone = form.querySelector('[name="phone"]');
    [name, email, phone].forEach(function (f) { f.removeAttribute('aria-invalid'); });
    var bad = null, msg = '';
    if (!name.value.trim()) { bad = name; msg = 'Please add your name.'; }
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) { bad = email; msg = 'Please add a valid email address.'; }
    else if (phone.value.replace(/\D/g, '').length < 10) { bad = phone; msg = 'Please add a phone number so we can reach you about the call.'; }
    else if (!form.querySelector('[name="privacy"]').checked) { bad = form.querySelector('[name="privacy"]'); msg = 'Please accept the privacy policy to continue.'; }
    if (bad) { if (bad.type !== 'checkbox') bad.setAttribute('aria-invalid', 'true'); err.textContent = ''; err.hidden = false; setTimeout(function () { err.textContent = msg; }, 50); bad.focus(); return; }
    err.hidden = true;
    var parts = name.value.trim().split(/\s+/), first = parts[0] || '', last = parts.slice(1).join(' ');
    var attr = {}, sess = ymAttr();
    Object.keys(sess).forEach(function (k) { if (k !== 'landing_page' && k !== 'referrer') attr[k] = sess[k]; });
    attr.landing_page = window.location.origin + window.location.pathname;
    if (sess.referrer || document.referrer) attr.referrer = sess.referrer || document.referrer;
    if (sess.landing_page && sess.landing_page !== attr.landing_page) attr.first_page = sess.landing_page;
    var fields = {
      website: val('website'), application_business_type: val('sell'),
      application_revenue: val('revenue'), application_target_revenue: val('target'), application_ad_spend: val('adspend'),
      application_timing: val('timing'), application_challenge: val('obstacle'), showup: val('showup'),
      privacy_consent: val('privacy') ? 'Yes' : 'No', sms_consent: val('sms_consent') ? 'Yes' : 'No'
    };
    Object.keys(attr).forEach(function (k) { fields[k] = attr[k]; });
    var payload = { firstName: first, lastName: last, email: email.value.trim(), phone: phone.value.trim(), source: 'website', submitted_at: new Date().toISOString() };
    Object.keys(fields).forEach(function (k) { payload[k] = fields[k]; });
    payload.customFields = fields;
    var btn = form.querySelector('[data-submit]'), lbl = btn.querySelector('span');
    sending = true; btn.disabled = true; lbl.textContent = 'Sending';
    var done = function () { sending = false; booked(first, last, payload.email, payload.phone, attr); };
    if (!form.dataset.hook) { done(); return; }
    var ctl = window.AbortController ? new AbortController() : null, finished = false;
    var finish = function () { if (finished) return; finished = true; done(); };
    var guard = setTimeout(function () { if (ctl) ctl.abort(); finish(); }, 8000);
    fetch(form.dataset.hook, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), keepalive: true, signal: ctl ? ctl.signal : undefined })
      .catch(function (x) { if (window.console) console.error('Apply webhook error', x); })
      .then(function () { clearTimeout(guard); finish(); });
  });
  function booked(first, last, email, phone, attr) {
    var id = form.dataset.booking;
    end('booked');
    if (!id) return;
    var q = '?first_name=' + encodeURIComponent(first) + '&last_name=' + encodeURIComponent(last) + '&email=' + encodeURIComponent(email) + '&phone=' + encodeURIComponent(phone);
    Object.keys(attr).forEach(function (k) { q += '&' + k + '=' + encodeURIComponent(attr[k]); });
    var url = 'https://api.leadconnectorhq.com/widget/booking/' + id + q;
    if (window.innerWidth < 768) {
      var a = document.querySelector('[data-cal-link]'); a.href = url; a.hidden = false;
    } else {
      var box = document.querySelector('[data-cal]');
      var f = document.createElement('iframe');
      f.src = url; f.id = id + '_' + Date.now(); f.title = 'Book your call'; f.width = '100%'; f.height = '900'; f.style.border = '0';
      box.appendChild(f); box.hidden = false;
      var sc = document.createElement('script'); sc.src = 'https://link.msgsndr.com/js/form_embed.js'; sc.async = true; document.body.appendChild(sc);
    }
  }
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

/* attribution for the Apply webhook: UTM and click ids, first page and referrer, kept for the session */
function ymAttr() {
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id', 'fbclid', 'gclid'];
  var saved = {};
  try { saved = JSON.parse(sessionStorage.getItem('ym_attr') || '{}'); } catch (x) {}
  var qs = new URLSearchParams(window.location.search), now = {};
  keys.forEach(function (k) { var v = qs.get(k); if (v) now[k] = v; });
  if (Object.keys(now).length || !saved.landing_page) {
    now.landing_page = window.location.origin + window.location.pathname;
    if (document.referrer && document.referrer.indexOf(window.location.origin) !== 0) now.referrer = document.referrer;
    else if (saved.referrer) now.referrer = saved.referrer;
    saved = now;
    try { sessionStorage.setItem('ym_attr', JSON.stringify(saved)); } catch (x) {}
  }
  return saved;
}
ymAttr();
