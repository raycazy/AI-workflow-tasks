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
