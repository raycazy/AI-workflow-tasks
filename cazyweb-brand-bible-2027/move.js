// What the pages that move share: the tokens read as GSAP times and curves, the figure roll, and a value that eases after the pointer.
// Load after gsap, ScrollTrigger and CustomEase, with defer. Every page is complete without it.
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger || !window.CustomEase) return;
  gsap.registerPlugin(ScrollTrigger, CustomEase);
  var css = function (n) { return getComputedStyle(document.documentElement).getPropertyValue(n).trim(); };
  var ms = function (n) { var v = css('--cw-' + n); return (parseFloat(v) || 0) * (/ms$/.test(v) ? 1 : 1000); };
  var curve = function (n) { return css(n).match(/\(([^)]+)\)/)[1]; };
  CustomEase.create('cwOut', curve('--cw-ease-out'));
  CustomEase.create('cwDraw', curve('--cw-ease-draw'));

  /* A figure settles once: each digit rolls its last step into place. The text is put back whole. From homepage.js */
  function roll(node, wait) {
    var text = node.data, el = document.createElement('span'), strips = [];
    node.parentNode.replaceChild(el, node);
    text.split('').forEach(function (c) {
      if (c < '0' || c > '9') { el.appendChild(document.createTextNode(c)); return; }
      var box = document.createElement('span'), strip = document.createElement('span'), before = document.createElement('i');
      box.className = 'bb-roll'; strip.textContent = c;
      before.setAttribute('aria-hidden', 'true'); before.textContent = (+c + 9) % 10;
      strip.appendChild(before); box.appendChild(strip); el.appendChild(box); strips.push(strip);
    });
    function whole() { if (el.parentNode) el.parentNode.replaceChild(node, el); }
    var t = gsap.timeline({ delay: (wait || 0) / 1000, onComplete: whole });
    strips.forEach(function (s, n) {
      t.fromTo(s, { yPercent: 130 }, { yPercent: 0, duration: ms('dur-enter') / 1000, ease: 'cwOut' }, n * .05)
        .fromTo(s, { opacity: 0 }, { opacity: 1, duration: ms('dur-enter') / 1000 * .4, ease: 'none' }, n * .05);
    });
    return { stop: function () { t.kill(); whole(); } };
  }

  /* Values that ease toward where the pointer is. Nothing runs while they have arrived. The smoothing is the homepage's. */
  function follow(at, draw) {
    var to = Object.assign({}, at), frame = 0, then = 0;
    function step(now) {
      var k = 1 - Math.exp(-Math.min(now - then, 50) / 140), far = 0;
      then = now;
      for (var p in at) { at[p] += (to[p] - at[p]) * k; far = Math.max(far, Math.abs(to[p] - at[p]) * (p.charAt(0) === 'l' ? 100 : 1)); }
      draw(at);
      frame = far > .04 ? requestAnimationFrame(step) : 0;
    }
    return {
      to: function (v) { Object.assign(to, v); if (!frame) { then = performance.now(); frame = requestAnimationFrame(step); } },
      stop: function () { cancelAnimationFrame(frame); frame = 0; }
    };
  }

  /* Runs fn once when the element comes in, unless it is already on screen or above it */
  function arrive(el, at, fn) {
    if (el.getBoundingClientRect().top < innerHeight) return null;
    return ScrollTrigger.create({ trigger: el, start: 'top ' + at, once: true, onEnter: fn });
  }

  /* A group settles in: each part 16px up and in, one stagger apart, once. Parts already on screen stay as they are. */
  function settle(trigger, parts) {
    if (trigger.getBoundingClientRect().top < innerHeight) return;
    gsap.fromTo(parts, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: ms('dur-enter') / 1000, stagger: ms('stagger') / 1000, ease: 'cwOut', clearProps: 'transform,opacity', scrollTrigger: { trigger: trigger, start: 'top 75%', once: true } });
  }

  window.bbMove = { ms: ms, roll: roll, follow: follow, arrive: arrive, settle: settle };
})();
