/* Every price, value and set the prototype shows, with its source. NOTES.md is written from this file. */
window.HG_FACTS = {
  firstBox: { value: 34.00, label: 'First box price (2 paid designs, 1 free design, free starter kit)', src: 'Assumed: art direction card and brief default, Hassan to confirm (tracker row 6 says "about £34")' },
  renewal: { value: 34.00, label: 'Renewal price per box (2 designs)', src: 'Assumed: art direction card default. Store today: 2-Set Bundle (essential, SKU 2NAILSETS) is £29.00, compare at £34.00, plans every 4, 6 or 8 weeks at 0% (admin read 3 Dec)' },
  cadence: { value: 4, label: 'Weeks between renewal boxes', src: 'Tracker row 6: "2 designs every 4 weeks"' },
  firstRenewal: { value: 8, label: 'Weeks from first box to first renewal', src: 'Tracker row 6: "starts after 8 weeks"' },
  designValue: { value: 17.00, label: 'Value of one design set (struck price)', src: 'Compare at price on all 243 published, available designs (admin read 3 Dec). Selling prices today: £15.30 on 152, £17.00 on 50, £14.45 on 38, one each at £13.60, £9.99, £7.99' },
  lamp: { value: 20.00, label: 'UV Lamp value', src: 'Kit gift variant uv-procure-lamp (SKU "A - Lamp") £20.00 (admin read 3 Dec), set by the copy review in fix round 1. The live page tile and product uv-led-lamp show £21.00' },
  oil: { value: 12.00, label: 'Cuticle Oil value', src: 'Live kit page gift tile £12.00; variant cuticle-oil (SKU CO) £12.00 (admin read 3 Dec)' },
  wand: { value: 8.00, label: 'Application Wand value', src: 'Live kit page gift tile £8.00; variant application-wand (SKU "A - Wand") £8.00 (admin read 3 Dec)' },
  delivery: { value: 2.99, label: 'Delivery value on the first box', src: 'Delivery charged on kit orders when the bundle rule failed (brand preferences, 29 Oct). Free delivery on the first box is assumed: £34 is under the £40 store threshold, so the new SKU must join the "Bundle free shipping" rule' },
  otpPrice: { value: 38.00, label: 'One time price, 2 designs', src: 'basic-starter-bundle variant "2 Sets", SKU "Starter Bundle - 2 sets + Lamp", £38.00 (admin read 3 Dec)' },
  otpLamp: { value: 'included', label: 'One time kit contents', src: 'SKU names the lamp; theme adds the lamp as a bundle selection on every one time kit (kit-buybox-tier-cards DESIGN-NOTES, unverified on a real 2 set order). No oil, no wand: the gift rule triggers on subscription pairs only' },
  otpDelivery: { value: 'charged', label: 'One time delivery', src: 'One time kit SKUs are not on the "Bundle free shipping" rule and £38 is under the £40 store threshold, so delivery is worked out at checkout' },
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
  F.perSetOff = { value: +(F.otpPrice.value / 2).toFixed(2), label: 'Per set, one time', src: 'Computed: £38 over 2 designs' };
})();
