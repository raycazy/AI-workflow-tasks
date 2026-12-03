// AB 004 Proposed buy box, shared by proposed.html (with toggle) and proposed-no-toggle.html.
// Every figure is traced in ../DESIGN-NOTES.md (Shopify storefront product JSON read 18 Nov 2026, live kit page).
// % tags use the live section's rule: nearest whole percent (product-homepage-recharge-bundles.liquid, `| round`).
(function () {
  const SUB = {
    6: { price: '£47.94', compare: '£102.00', per: '£7.99', pct: 53, weeks: 12, tag: 'Best Value' },
    4: { price: '£39.00', compare: '£68.00', per: '£9.75', pct: 43, weeks: 8, tag: '<span class="wide-only">Most </span>Popular' },
    3: { price: '£35.00', compare: '£51.00', per: '£11.67', pct: 31, weeks: 6, tag: '' },
    2: { price: '£29.00', compare: '£34.00', per: '£14.50', pct: 15, weeks: 4, tag: '' }
  };
  const ONE = {
    6: { price: '£79.00', per: '£13.17' },
    4: { price: '£59.00', per: '£14.75' },
    3: { price: '£49.00', per: '£16.33' },
    2: { price: '£38.00', per: '£19.00' }
  };
  const ORDER = [6, 4, 3, 2];
  const state = { mode: 'sub', tier: 4 };

  const ICON = {
    check: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.4l3.2 3.1L13 4.6" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    cross: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="#515151" stroke-width="1.6" stroke-linecap="round"/></svg>',
    truck: '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M4 12h24v20H4zM28 19h8l6 7v6H28z" fill="#FFD7E2" stroke="#000" stroke-width="2" stroke-linejoin="round"/><circle cx="13" cy="34" r="4" fill="#fff" stroke="#000" stroke-width="2"/><circle cx="35" cy="34" r="4" fill="#fff" stroke="#000" stroke-width="2"/></svg>',
    shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" fill="none" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M8.3 12.2l2.6 2.5 4.8-5" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1v10M1 6h10" stroke="#888" stroke-width="1.2"/></svg>'
  };

  const gift = (img, val, name) =>
    `<div class="gift"><div class="tile">${val ? `<span class="val"><s>${val}</s></span>` : ''}${img}</div><p><b>FREE</b>${name}</p></div>`;
  const guarantee = `<div class="guarantee"><span>${ICON.shield}</span><p>30 day money back guarantee</p></div>`;

  function openSub(n) {
    const t = SUB[n];
    return `<div class="open">
      <p class="cadence">Every ${t.weeks} weeks: ${n} new sets for ${t.price}</p>
      <ul class="checks"><li>${ICON.check}Cancel, Skip or Edit anytime</li></ul>
      <p class="gifts-label">FREE Gifts With Your First Box</p>
      <div class="gifts">
        ${gift('<img src="assets/gift-lamp.png" alt="UV Lamp">', '£21.00', 'UV Lamp')}
        ${gift('<img src="assets/gift-oil.png" alt="Cuticle Oil">', '£12.00', 'Cuticle Oil')}
        ${gift('<img src="assets/gift-wand.png" alt="Application Wand">', '£8.00', 'Application Wand')}
        ${gift(ICON.truck, '', 'Delivery')}
      </div>
      ${guarantee}
    </div>`;
  }
  function openOne() {
    return `<div class="open">
      <p class="cadence">Delivered once, nothing renews</p>
      <div class="included">
        <div class="tile"><img src="assets/gift-lamp.png" alt="UV Lamp"></div>
        <p><b>FREE</b>UV Lamp included in your kit</p>
      </div>
      <ul class="checks"><li>${ICON.cross}No free Cuticle Oil or Application Wand</li></ul>
      ${guarantee}
    </div>`;
  }

  function tierCard(n) {
    const open = state.tier === n;
    const s = SUB[n], o = ONE[n];
    const sub = state.mode === 'sub';
    const tagL = s.tag ? `<span class="tag-left">${s.tag}</span>` : '';
    const tagR = sub ? `<span class="tag-right">${s.pct}% OFF</span>` : '';
    const per = sub
      ? `<s>£17.00</s><strong>${s.per}</strong><em> a set</em>`
      : `<strong>${o.per}</strong><em> a set</em>`;
    const subline = sub ? `${s.price} first box` : `${o.price} one time`;
    return `<div class="card ${open ? 'is-open' : ''} ${(tagL || tagR) ? 'has-tag' : ''}" data-tier="${n}">
      ${tagL}${tagR}
      <button type="button" class="card-head" data-pick="${n}" aria-pressed="${open}">
        <span class="radio" aria-hidden="true"></span>
        <span class="name">${n} Nail Sets<small>${subline}</small></span>
        <span class="per">${per}</span>
      </button>
      ${open ? (sub ? openSub(n) : openOne()) : ''}
    </div>`;
  }

  // The foot card always offers the other purchase type for the chosen tier; choosing it switches the type.
  function altCard() {
    const n = state.tier;
    if (state.mode === 'sub') {
      return `<div class="card alt">
        <button type="button" class="card-head" data-mode="one">
          <span class="radio" aria-hidden="true"></span>
          <span class="name">One time purchase<small>${n} Nail Sets</small></span>
          <span class="price">${ONE[n].price}</span>
        </button>
        <ul class="lines">
          <li>${ICON.check}Includes FREE UV Lamp</li>
          <li>${ICON.cross}No free Cuticle Oil or Application Wand</li>
        </ul>
      </div>`;
    }
    return `<div class="card alt">
      <button type="button" class="card-head" data-mode="sub">
        <span class="radio" aria-hidden="true"></span>
        <span class="name">Subscribe &amp; save<small>${n} Nail Sets every ${SUB[n].weeks} weeks</small></span>
        <span class="price">${SUB[n].price}</span>
      </button>
      <ul class="lines">
        <li>${ICON.check}${SUB[n].per} a set instead of ${ONE[n].per}</li>
        <li>${ICON.check}Free Cuticle Oil and Application Wand</li>
        <li>${ICON.check}Cancel, Skip or Edit anytime</li>
      </ul>
    </div>`;
  }

  const $ = (id) => document.getElementById(id);

  function render() {
    const sub = state.mode === 'sub';
    const n = state.tier;
    if ($('modeSub')) {
      $('modeSub').setAttribute('aria-pressed', sub);
      $('modeOne').setAttribute('aria-pressed', !sub);
    }
    $('tiers').innerHTML = ORDER.map(tierCard).join('') + altCard();

    // Price row and button follow today's logic.
    $('prWas').hidden = !sub;
    $('prBadge').hidden = !sub;
    if (sub) {
      $('prWas').textContent = SUB[n].compare;
      $('prBadge').textContent = `-${SUB[n].pct}%`;
      $('prNow').textContent = SUB[n].price;
      $('prUnit').textContent = `${SUB[n].per} per set`;
    } else {
      $('prNow').textContent = ONE[n].price;
      $('prUnit').textContent = `${ONE[n].per} per set`;
    }
    $('shipNote').hidden = !sub;

    $('slots').innerHTML = Array.from({ length: n }, (_, i) =>
      `<div class="slot"><div><span>${ICON.plus}</span></div>Design ${i + 1}</div>`).join('');

    $('atc').innerHTML = sub
      ? `Pick your Colours | ${SUB[n].price} <s>${SUB[n].compare}</s>`
      : `Pick your Colours | ${ONE[n].price}`;
  }

  document.addEventListener('click', (e) => {
    const pick = e.target.closest('[data-pick]');
    const mode = e.target.closest('[data-mode]');
    if (pick) { state.tier = Number(pick.dataset.pick); render(); }
    if (mode) { state.mode = mode.dataset.mode; render(); }
  });
  render();
})();
