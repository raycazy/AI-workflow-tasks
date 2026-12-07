/* Live page behaviour around the buy box: gallery thumbs and arrows, FAQ tabs, footer folds on phones. */
(function () {
  var main = document.getElementById('gallery-main');
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('#gal-thumbs button'));
  var at = 0;
  function show(i) {
    at = (i + thumbs.length) % thumbs.length;
    main.src = thumbs[at].getAttribute('data-src');
    thumbs.forEach(function (t, k) { t.classList.toggle('is-on', k === at); });
  }
  thumbs.forEach(function (t, k) { t.addEventListener('click', function () { show(k); }); });
  document.getElementById('gal-prev').addEventListener('click', function () { show(at - 1); });
  document.getElementById('gal-next').addEventListener('click', function () { show(at + 1); });

  var tabs = Array.prototype.slice.call(document.querySelectorAll('.hgfaq__tabs button'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.hgfaq__panel'));
  tabs.forEach(function (t) {
    t.addEventListener('click', function () {
      var key = t.getAttribute('data-faq');
      tabs.forEach(function (o) { var on = o === t; o.classList.toggle('is-on', on); o.setAttribute('aria-selected', on ? 'true' : 'false'); });
      panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== key; });
    });
  });

  Array.prototype.slice.call(document.querySelectorAll('.hgfoot__col--fold .hgfoot__h')).forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      b.parentNode.classList.toggle('is-open', open);
    });
  });
})();
