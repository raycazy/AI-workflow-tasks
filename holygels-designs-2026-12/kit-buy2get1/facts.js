/* Every price, value and set the prototype shows, with its source. NOTES.md is written from this file. */
window.HG_FACTS = {
  firstBox: { value: 34.00, label: 'First box price (2 paid designs, 1 free design, free starter kit)', src: 'Assumed: art direction card and brief default, Hassan to confirm (tracker row 6 says "about £34")' },
  renewal: { value: 34.00, label: 'Renewal price per box (2 designs)', src: 'Assumed: art direction card default. Store today: 2-Set Bundle (essential, SKU 2NAILSETS) is £29.00, compare at £34.00, plans every 4, 6 or 8 weeks at 0% (admin read 3 Dec)' },
  cadence: { value: 4, label: 'Weeks between renewal boxes', src: 'Tracker row 6: "2 designs every 4 weeks"' },
  firstRenewal: { value: 6, label: 'Weeks from first box to first renewal', src: 'Hassan, Figma comment #76 (10 Dec): "6 weeks", pinned on "8 weeks" in the plan line. Was 8 (tracker row 6: "starts after 8 weeks")' },
  designValue: { value: 17.00, label: 'Value of one design set (struck price)', src: 'Compare at price on all 243 published, available designs (admin read 3 Dec). Selling prices today: £15.30 on 152, £17.00 on 50, £14.45 on 38, one each at £13.60, £9.99, £7.99' },
  lamp: { value: 20.00, label: 'UV Lamp value', src: 'Kit gift variant uv-procure-lamp (SKU "A - Lamp") £20.00 (admin read 3 Dec), set by the copy review in fix round 1. The live page tile and product uv-led-lamp show £21.00' },
  oil: { value: 12.00, label: 'Cuticle Oil value', src: 'Live kit page gift tile £12.00; variant cuticle-oil (SKU CO) £12.00 (admin read 3 Dec)' },
  wand: { value: 8.00, label: 'Application Wand value', src: 'Live kit page gift tile £8.00; variant application-wand (SKU "A - Wand") £8.00 (admin read 3 Dec)' },
  delivery: { value: 2.99, label: 'Delivery value on the first box', src: 'Delivery charged on kit orders when the bundle rule failed (brand preferences, 29 Oct). Free delivery on the first box is assumed: £34 is under the £40 store threshold, so the new SKU must join the "Bundle free shipping" rule' },
  otpPrice: { value: 49.00, label: 'One time price, 3 designs and the UV lamp (PROPOSED)', src: 'Proposed for Hassan #75 (10 Dec): above the £34 subscription box, below 3 x £17. Same as the live one time kit of 3 sets plus lamp, basic-starter-bundle £49 (read 26 Oct and 18 Nov). Was 2 designs at £38' },
  otpSets: { value: 3, label: 'Designs in the one time box', src: 'Hassan #75 read with the brief: the one time box is the same 3 designs as the buy 2 get 1 box, without the free gifts' },
  upsells: { value: [
    { id: 15563534139777, t: 'Limited Edition Mocha Beauty Bag', price: 16.00, img: 'https://cdn.shopify.com/s/files/1/0789/0570/4766/files/BrownBeautyBag01_dc8edf39-bedb-4202-9f77-2a2f4ba371d3.png?v=1791967681&width=300' },
    { id: 15051882299777, t: 'Gloss Top Coat', price: 12.00, img: 'https://cdn.shopify.com/s/files/1/0789/0570/4766/files/GlossTopCoat01.png?v=1769441719&width=300' }
  ], label: 'Summary upsells (Hassan #73)', src: 'holygels.com/products.json read 10 Dec 2026: titles, prices (compare at equal) and images' },
  otpLamp: { value: 'included', label: 'One time kit contents', src: 'SKU names the lamp; theme adds the lamp as a bundle selection on every one time kit (kit-buybox-tier-cards DESIGN-NOTES, unverified on a real 2 set order). No oil, no wand: the gift rule triggers on subscription pairs only' },
  otpDelivery: { value: 'free over £40 (UK)', label: 'One time delivery', src: 'One time kit SKUs are not on the "Bundle free shipping" rule, but the proposed £49 is over the £40 store threshold, so UK delivery is free by the store wide rule (was charged at £38)' },
  threshold: { value: 40, label: 'Store free delivery threshold', src: 'Live announcement bar "Free UK delivery on orders over £40"; brand preferences 30 Oct' },
  rating: { value: '4.8 from 8,440 reviews, 500,000+ manis done at home', label: 'Rating line', src: 'Loox store wide 4.8 from 8,440 (29 Oct), set by the copy review in fix round 1. The live kit page title area says Excellent 4.9' },
  guarantee: { value: '30 day money back guarantee', label: 'Guarantee', src: 'Live announcement bar and kit offer card' },
  hemaFree: { value: 'HEMA and TPO free', label: 'Ingredient claim', src: 'Checkout USP "HEMA & TPO Free" traced to the site (brand preferences, 29 Oct)' },
  damageFree: { value: 'Damage free removal', label: 'Removal claim', src: 'Live buy box tick "Damage free removal (no acetone)"' },
  apply: { value: 'Apply in 10 minutes', label: 'Apply time', src: 'Live buy box tick "Easy to apply in 10 mins at home"' },
};
(function () {
  var F = window.HG_FACTS;
  F.totalValueOn = { value: +(2 * F.designValue.value + F.designValue.value + F.lamp.value + F.oil.value + F.wand.value + F.delivery.value).toFixed(2), label: 'Total value, plan on', src: 'Computed: 3 designs at £17 + lamp £20 + oil £12 + wand £8 + delivery £2.99' };
  F.perSetOn = { value: +(F.firstBox.value / 3).toFixed(2), label: 'Per set, first box', src: 'Computed: £34 over 3 designs' };
  F.perSetOff = { value: +(F.otpPrice.value / F.otpSets.value).toFixed(2), label: 'Per set, one time', src: 'Computed: £49 over 3 designs (proposed price)' };
})();
