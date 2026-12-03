/* Lennox Beauty chat widget — self-contained, no dependencies, no API keys.
   Scripted brain (intent matching + guided chips). Every answer is traceable to
   copy already published on the homepage, the Silk Serum page and the Nail Drill page —
   do not add claims here that the site doesn't make.
   Knows all three products. On /nail-drill and /lash-kit the generic answers (what is it,
   price, how to use, guarantee, buy) are about that product; everywhere else they are
   about the serum. The Lash Kit came in 2026-10-04: until then a visitor on the page the
   ads send traffic to was greeted about the serum.
   Contact is email only — the phone number came off the widget on 2026-09-23.
   Drop-in: <script src="chatbot.js" defer></script> */
(function () {
  'use strict';

  var EMAIL = 'Lennoxsupport@gmail.com';
  var EMAIL_LINK = '<a href="mailto:' + EMAIL + '">' + EMAIL + '</a>';
  var ON_DRILL = /nail-drill/.test(location.pathname);
  var ON_LASH = /lash-kit/.test(location.pathname);
  var ON_ROLL = /roll-on/.test(location.pathname);
  var ON_LINE = /line-smoother/.test(location.pathname);
  var SHOP_URL = ON_DRILL ? '/nail-drill' : ON_LASH ? '/lash-kit' : ON_ROLL ? '/roll-on' : ON_LINE ? '/line-smoother' : '/silk-serum';
  var PRODUCT = ON_DRILL ? 'The Nail Drill' : ON_LASH ? 'The Lash Kit'
              : ON_ROLL ? 'The Smoothing Roll-On' : ON_LINE ? 'The Line Smoother' : 'The Silk Serum';

  /* ---------- styles (brand tokens mirrored from the site) ---------- */
  var css = [
    '.lcb-launcher{position:fixed;right:20px;bottom:calc(20px + var(--lcb-lift,0px));z-index:9990;width:58px;height:58px;border-radius:50%;border:0;cursor:pointer;',
    'background:linear-gradient(135deg,#8a7357 0%,#6f5c42 100%);color:#fff;display:flex;align-items:center;justify-content:center;',
    'box-shadow:0 10px 30px rgba(111,92,66,.38);transition:transform .25s ease,box-shadow .25s ease}',
    '.lcb-launcher:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 16px 40px rgba(111,92,66,.5)}',
    '.lcb-launcher:focus-visible{outline:2px solid #141414;outline-offset:3px}',
    '.lcb-launcher svg{width:26px;height:26px}',
    '.lcb-launcher .lcb-ico-close{display:none}',
    '.lcb-open .lcb-launcher .lcb-ico-chat{display:none}',
    '.lcb-open .lcb-launcher .lcb-ico-close{display:block}',
    '.lcb-ring{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(138,115,87,.55);animation:lcbring 2.6s ease-out infinite;pointer-events:none}',
    '@keyframes lcbring{0%{transform:scale(1);opacity:.75}100%{transform:scale(1.55);opacity:0}}',
    '.lcb-panel{position:fixed;right:20px;bottom:calc(90px + var(--lcb-lift,0px));z-index:9991;width:min(370px,calc(100vw - 40px));',
    'max-height:min(580px,calc(100vh - 130px - var(--lcb-lift,0px)));',
    'display:none;flex-direction:column;overflow:hidden;border-radius:16px;border:1px solid #ececec;',
    'background:#fff;box-shadow:0 24px 60px rgba(20,20,20,.18);font-family:Inter,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#141414}',
    '.lcb-open .lcb-panel{display:flex;animation:lcbpop .28s cubic-bezier(.22,.61,.36,1)}',
    '@keyframes lcbpop{from{opacity:0;transform:translateY(14px) scale(.98)}to{opacity:1;transform:none}}',
    '.lcb-head{display:flex;align-items:center;gap:11px;padding:14px 16px;background:#faf9f7;border-bottom:1px solid #ececec}',
    '.lcb-avatar{width:38px;height:38px;border-radius:50%;flex:none;background:linear-gradient(135deg,#8a7357,#6f5c42);display:flex;align-items:center;justify-content:center;',
    'font-family:"Cormorant Garamond",Georgia,serif;font-weight:600;font-size:1.15rem;color:#fff}',
    '.lcb-head-t{flex:1;min-width:0}',
    '.lcb-head-t b{display:block;font-family:"Cormorant Garamond",Georgia,serif;font-size:1.05rem;font-weight:600;letter-spacing:.06em;text-transform:uppercase}',
    '.lcb-head-t span{display:flex;align-items:center;gap:6px;font-size:.7rem;color:#5c5c5c}',
    '.lcb-dot{width:6px;height:6px;border-radius:50%;background:#4ba373;flex:none}',
    '.lcb-x{background:none;border:0;color:#5c5c5c;cursor:pointer;padding:6px;border-radius:8px;line-height:0}',
    '.lcb-x:hover{color:#141414;background:#ececec}',
    '.lcb-msgs{flex:1;overflow-y:auto;padding:16px 14px;display:flex;flex-direction:column;gap:9px;background:#fff;scrollbar-width:thin}',
    '.lcb-msg{max-width:86%;padding:10px 13px;border-radius:13px;font-size:.875rem;line-height:1.6;white-space:pre-line;overflow-wrap:break-word}',
    '.lcb-msg a{color:#6f5c42;font-weight:600;text-decoration:underline}',
    '.lcb-bot{align-self:flex-start;background:#faf9f7;border:1px solid #ececec;border-bottom-left-radius:4px}',
    '.lcb-user{align-self:flex-end;background:#8a7357;color:#fff;border-bottom-right-radius:4px}',
    '.lcb-typing{align-self:flex-start;display:flex;gap:5px;padding:12px 15px;background:#faf9f7;border:1px solid #ececec;border-radius:13px;border-bottom-left-radius:4px}',
    '.lcb-typing i{width:6px;height:6px;border-radius:50%;background:#b3a897;animation:lcbb 1.2s ease-in-out infinite}',
    '.lcb-typing i:nth-child(2){animation-delay:.15s}.lcb-typing i:nth-child(3){animation-delay:.3s}',
    '@keyframes lcbb{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-4px);opacity:1}}',
    '.lcb-chips{display:flex;flex-wrap:wrap;gap:7px;align-self:flex-start;max-width:96%}',
    '.lcb-chip{background:#fff;border:1px solid #d8cfc1;color:#6f5c42;font-size:.78rem;font-weight:600;',
    'padding:8px 13px;border-radius:999px;cursor:pointer;transition:background .18s,border-color .18s;font-family:inherit}',
    '.lcb-chip:hover{background:#faf9f7;border-color:#8a7357}',
    '.lcb-foot{display:flex;gap:8px;padding:11px;border-top:1px solid #ececec;background:#fff}',
    '.lcb-in{flex:1;background:#faf9f7;border:1px solid #ececec;border-radius:11px;color:#141414;font-size:16px;padding:11px 13px;outline:none;font-family:inherit}',
    '.lcb-in:focus{border-color:#8a7357;background:#fff}',
    '.lcb-send{width:42px;height:42px;flex:none;border:0;border-radius:11px;cursor:pointer;background:#141414;color:#fff;display:flex;align-items:center;justify-content:center}',
    '.lcb-send:hover{background:#8a7357}',
    '.lcb-brand{text-align:center;font-size:.65rem;color:#9b9b9b;padding:0 0 9px;background:#fff}',
    '.lcb-brand a{color:inherit}',
    '@media(max-width:480px){.lcb-panel{right:10px;left:10px;width:auto;bottom:calc(82px + var(--lcb-lift,0px));',
    'max-height:calc(100dvh - 110px - var(--lcb-lift,0px))}.lcb-launcher{right:16px;bottom:calc(16px + var(--lcb-lift,0px))}}',
    '@media(prefers-reduced-motion:reduce){.lcb-ring{animation:none}.lcb-open .lcb-panel{animation:none}.lcb-typing i{animation:none}}'
  ].join('');

  /* ---------- content ----------
     Sourced from the live site. If site copy changes, change these too. */
  var T = {
    greet: "Hi 👋 I'm the Lennox assistant.\nAsk me anything about The Silk Serum — how it works, what it smells like, or when it would arrive.\n\nWhat would you like to know?",

    what: "The Silk Serum is a featherweight leave-in mist — a 100ml spray bottle, not a heavy oil.\n\nTwo or three sprays through mid-lengths and ends lays the hair cuticle flat, so flyaways smooth out and static disappears. The nozzle throws a very fine mist, so it spreads evenly instead of landing in wet patches — that's what keeps it feeling weightless rather than greasy.\n\nThe whole routine takes about sixty seconds.",

    pricing: "<b>The Silk Serum</b> — one 100ml bottle is $24.99, and the price per bottle drops if you take more:\n\n• 1 bottle — $24.99\n• 3 bottles — $38.99 ($13.00 each)\n• 5 bottles — $54.99 ($11.00 each)\n\nFree US shipping on every order. No subscription, no fine print.",

    shipping: "Orders are dispatched within 1–2 business days and typically arrive 7–13 days later, tracked the whole way.\n\nThe tracking number is emailed to you the moment it ships. US shipping is free on every order.",

    ingredients: "Honest answer: we don't publish a full INCI list on the site yet — the complete ingredient list is printed on the bottle itself.\n\nIf you have a specific allergy or something you need to avoid, email " + EMAIL_LINK + " before you order and we'll check the current batch for you. I'd rather you ask than guess.",

    howto: "Start with dry or towel-dried hair — no prep, no rinsing.\n\n1. Mist 2–3 sprays over mid-lengths and ends, about a hand's width away\n2. Comb it through\n3. Air dry or blow-dry as usual\n\nIt's a leave-in, so it stays put. Takes about a minute.",

    greasy: "No — that's rather the point of it.\n\nIt's a weightless leave-in mist, not an oil you pour on. The fine spray spreads a very thin, even layer and dries down silky instead of sitting on top of your hair. If coconut or castor oil burned you before, this feels completely different.",

    hairtype: "Yes. It smooths the cuticle without relaxing your pattern — curls stay curls, minus the halo of frizz.\n\nSafe for colour-treated hair as well.",

    results: "Flyaways smooth immediately, from the first application.\n\nThe full effect — hair that stays smooth through humid days — builds over 2–4 weeks of regular use. That's why most people take the 3-bottle set.",

    guarantee: "30 days, no risk.\n\nUse it for a month. If your hair isn't noticeably smoother, email " + EMAIL_LINK + " and we refund every cent — you don't even ship the bottle back. No returns, no forms.",

    maker: "Straight answer: we don't make The Silk Serum ourselves — it's produced by a manufacturing partner, and the bottle that arrives carries their label rather than ours.\n\nWe'd rather tell you that up front than have it surprise you at the door.",

    lasts: "One 100ml bottle is roughly 2–3 months of daily use.\n\nSo the 3-bottle set is about 7 months, and the 5-bottle set is about a year.",

    scent: "It's a perfumed mist, so the scent is part of the product rather than an afterthought — soft and warm, noticeable when you first spray, then settling into your hair through the day.\n\nIt won't fight your perfume.",

    nosub: "No subscription and no fine print. It's a one-time purchase — you buy it once, it ships once.",

    collection: "Three are live today:\n\n• <a href=\"/lash-kit\"><b>The Lash Kit</b></a> — DIY lash clusters, $24.99\n• <a href=\"/nail-drill\"><b>The Nail Drill</b></a> — cordless, up to 35,000 rpm, $49.99\n• <a href=\"/silk-serum\"><b>The Silk Serum</b></a> — the daily leave-in mist, from $24.99\n\nTwo more are in development: the Sleek Stick and the Heat Shield. <a href=\"/catalog\">See the catalog →</a>",

    support: "A real person handles these — email:\n\n✉️ " + EMAIL_LINK + "\n\nOrder questions, refunds, anything I couldn't answer. Put your order number in and it gets sorted faster.",

    buy: "You can start with a single bottle at $24.99, or take 3 or 5 and pay less per bottle.\n\n<a href=\"" + SHOP_URL + "\">See the sizes →</a>",

    fallback: "I'll be honest — I'm a scripted assistant, so that one is outside what I know.\n\nA person can help: email " + EMAIL_LINK + ". Or ask me about the price, shipping, or how to use it.",

    thanks: "Any time. Anything else about " + PRODUCT + "?",

    hi: "Hi! Ask me anything about " + PRODUCT + " — the price, shipping, or how to use it.",

    /* ---- The Nail Drill. Every line here is on nail-drill.html or the maker's own spec
       sheet and video that page is built from. No nail-health claims. ---- */
    drill: "The Nail Drill is a cordless electric nail drill for at-home manicures — held like a pen, with a speed display on the body.\n\nUp to 35,000 rpm, + / − to set the speed, and a forward/reverse button so it works left- or right-handed.",

    d_pricing: "<b>The Nail Drill</b> is $49.99 — grey, pink or green, same price.\n\nFree US shipping. No subscription, no fine print.",

    d_box: "<b>The Nail Drill</b> comes with:\n\n• The drill\n• A stainless steel bit set\n• A flame bit (the one for gel)\n• Sanding bands\n• A USB-C cable",

    d_battery: "800 mAh battery. About 3 hours to charge over USB-C, then 5–6 hours of running — no cord while you work.",

    d_gel: "Yes — it runs up to 35,000 rpm. Use the flame bit, start at a low speed and let the bit do the work.",

    d_howto: "1. Hold the power button for 2 seconds to turn it on\n2. + / − to set the speed — start low\n3. F/R switches the spin direction\n4. A short press pauses it and shows the battery level\n5. Hold power for 2 seconds to turn it off",

    d_colours: "Three: grey, pink and green. Same drill, same box, same price — pick on the page before you add to cart.",

    d_guarantee: "30 days, no risk.\n\nIf it isn't for you, email " + EMAIL_LINK + " and we refund every cent — you keep it, no returns to mail, no forms.",

    d_maker: "Straight answer: we don't build the drill ourselves — it's made by a manufacturing partner, and it may carry their markings rather than ours.\n\nWe'd rather tell you that up front than have it surprise you at the door.",

    d_buy: "It's $49.99 in grey, pink or green, with free US shipping.\n\n<a href=\"/nail-drill\">Pick a colour →</a>",

    /* ---- The Lash Kit. Every line here is on lash-kit.html. The tray numbers are
       volume grades, not lengths — never print a length. No eye-safety, sensitivity
       or lash-growth claims (see the claim-level comment at the top of that page). ---- */
    lash: "The Lash Kit is DIY lash clusters you apply at home — D curl, thin band.\n\nFour trays of clusters, a 2-in-1 bond & seal pen and an applicator tweezer, plus a lash brush. Everything you need is in the box.",

    l_pricing: "<b>The Lash Kit</b> is $24.99, with free US shipping.\n\n• 2 kits — $37.48 (second kit half off)\n• Add The Silk Serum for $12.50 with one kit\n\nNo subscription, no fine print.",

    l_box: "<b>The Lash Kit</b> comes with:\n\n• Four trays of D-curl clusters\n• A 2-in-1 bond & seal (5 ml each, one pen, two ends)\n• An applicator tweezer\n• A lash brush",

    l_howto: "Bond, place, seal:\n\n1. Bond — under your natural lashes\n2. Place — a cluster with the tweezer, press\n3. Seal — the other end of the same pen\n4. Brush — blend with the spoolie\n\nStart with a few and build.",

    l_hold: "The bond and seal are made to hold for up to 72 hours.",

    l_trays: "The numbers are volume — higher is denser.\n\n• 30·40·80·100 — a lighter look\n• 120·150·80·100 — a fuller one\n\nSame price either way; pick on the page before you add to cart.",

    l_guarantee: "30 days, no risk.\n\nIf it isn't for you, email " + EMAIL_LINK + " and we refund every cent — you keep it, no returns to mail, no forms.",

    l_maker: "Straight answer: we don't make the clusters ourselves — they come from a manufacturing partner, and the trays may carry their markings rather than ours.\n\nWe'd rather tell you that up front than have it surprise you at the door.",

    l_buy: "It's $24.99 with free US shipping — or two for $37.48.\n\n<a href=\"/lash-kit\">Pick your trays →</a>"
  };

  /* Asked by name, the serum answer is the serum answer on every page. */
  T.what_serum = T.what;

  /* "What's in the box" means the product on the page; off a product page it stays
     the drill's answer, as it always was. */
  T.box = ON_LASH ? T.l_box : T.d_box;

  if (ON_LASH) {
    T.greet = "Hi 👋 I'm the Lennox assistant.\nAsk me anything about The Lash Kit — what's in the box, which trays to pick, how they go on, or when it would arrive.\n\nWhat would you like to know?";
    T.what = T.lash;
    T.pricing = T.l_pricing;
    T.howto = T.l_howto;
    T.guarantee = T.l_guarantee;
    T.maker = T.l_maker;
    T.buy = T.l_buy;
  }

  /* On the drill page the generic questions are about the drill. */
  /* Without this branch the roll-on page greeted cold paid traffic as the Silk Serum
     and pointed its CTA at /silk-serum. Answers must match roll-on.html: 60-day refund,
     8-15 days, appearance wording only - no treats, prevents or heals. */
  if (ON_ROLL) {
    T.greet = "Hi, I am the Lennox assistant.\nAsk me anything about The Smoothing Roll-On - where it goes, what is in it, the 60 days, or when it would arrive.\n\nWhat would you like to know?";
    T.roll = "The Smoothing Roll-On is a 50ml roller for the look of bumps two or three days after a shave or wax - bikini line, underarms, legs.\n\nRoller ball, nothing to rinse, once or twice a day on clean dry skin.";
    T.r_pricing = "<b>The Smoothing Roll-On</b> is sold in pairs.\n\n\u2022 2 bottles - $34.99 ($17.50 each)\n\u2022 3 bottles - $44.97 ($14.99 each)\n\nFree US shipping, and 60 days to change your mind.";
    T.r_box = "<b>Two 50ml roller bottles</b>, boxed.\n\nOn the box: BHA, AHA, PHA, niacinamide and licorice.";
    T.r_where = "Bikini line, underarms, legs - anywhere you shave or wax.\n\nNot your face, not broken skin, and away from your eyes.";
    T.r_sting = "It is an acid formula, so it can tingle for a minute on thin skin.\n\nPatch test inside your arm first and keep it off fresh nicks. If it stings properly, rinse it off - and email us, that is a refund.";
    T.refund = "Sixty days from the day it lands. Every cent back and you keep the bottles - nothing to post, no form.\n\nEmail " + EMAIL_LINK + ".";
    T.ship = "Free US shipping, tracked. Dispatched in 1-2 business days, delivered 7-13 days after that.\n\nThe real dates are printed on the page, counted from today.";
    T.parcel = "Plain - it comes in the maker\'s own box and the name Lennox is not on it. One parcel, tracked.";
    T.buy = T.r_pricing;
    T.box = T.r_box;
  }

  if (ON_DRILL) {
    T.greet = "Hi 👋 I'm the Lennox assistant.\nAsk me anything about The Nail Drill — speed, battery, what's in the box, or when it would arrive.\n\nWhat would you like to know?";
    T.what = T.drill;
    T.pricing = T.d_pricing;
    T.howto = T.d_howto;
    T.guarantee = T.d_guarantee;
    T.maker = T.d_maker;
    T.buy = T.d_buy;
  }

  /* Line Smoother. Answers must match line-smoother.html: 60 days, 8-15 days, makeup prep,
     appearance wording only - no Botox, no "reduces wrinkles". */
  if (ON_LINE) {
    T.greet = "Hi, I am the Lennox assistant.\nAsk me anything about The Line Smoother - how to use it, where it goes, the 60 days, or when it would arrive.\n\nWhat would you like to know?";
    T.what = "The Line Smoother is a 15g makeup primer for fine lines. Glide the gold tip along the line, pat it in, wait a minute, then foundation - it fills the look of the line so makeup sits smooth instead of settling in.";
    T.pricing = "<b>The Line Smoother</b>\n\n\u2022 1 tube - $34.99\n\u2022 2 tubes - $54.99 ($27.50 each)\n\u2022 Buy 2, get 1 free - $69.98 ($23.33 each)\n\nFree US shipping, and 60 days to change your mind.";
    T.howto = "1. Skin care first, let it sink in.\n2. Glide the gold tip along each line - a thin layer.\n3. Pat in, wait a minute, then foundation.\n\nIt also works over makeup to touch up.";
    T.ingredients = "Glycerin, panthenol (pro-vitamin B5) and arginine. Alcohol-free and fragrance-free.";
    T.box = "One 15g tube per pack you choose, in a cream box printed Line Smoother. The Lennox name is not on the box.";
    T.ls_where = "Crow's feet, under the eyes, above the lip, forehead lines, between the brows - anywhere foundation settles into a line.\n\nKeep it out of the eye itself, and off broken skin.";
    T.refund = "Sixty days from the day it lands. Every cent back and you keep the tube - nothing to post, no form.\n\nEmail " + EMAIL_LINK + ".";
    T.guarantee = T.refund;
    T.ship = "Free US shipping, tracked. Dispatched in 1-2 business days, delivered 7-13 days after that.\n\nThe real dates are printed on the page, counted from today.";
    T.shipping = T.ship;
    T.parcel = T.box;
    T.buy = T.pricing;
  }

  var CHIPS_MAIN = ON_LINE ? [
    ['How do I use it?', 'howto'],
    ['Where does it go?', 'ls_where'],
    ['Price', 'pricing'],
    ['When would it arrive?', 'ship'],
    ['The 60 days', 'refund']
  ] : ON_ROLL ? [
    ['Where does it go?', 'r_where'],
    ['Will it sting?', 'r_sting'],
    ['When would it arrive?', 'ship'],
    ['The 60 days', 'refund']
  ] : ON_LASH ? [
    ['What is it?', 'what'],
    ['Price', 'pricing'],
    ["What's in the box?", 'box'],
    ['Which trays?', 'l_trays'],
    ['Shipping', 'shipping']
  ] : ON_DRILL ? [
    ['What is it?', 'what'],
    ['Price', 'pricing'],
    ["What's in the box?", 'd_box'],
    ['Battery', 'd_battery'],
    ['Shipping', 'shipping']
  ] : [
    ['What is it?', 'what'],
    ['Price & offer', 'pricing'],
    ['Shipping', 'shipping'],
    ["What's in it?", 'ingredients'],
    ['How to use', 'howto']
  ];
  var CHIPS_AFTER = [
    [ON_DRILL || ON_LASH || ON_ROLL || ON_LINE ? 'Buy it' : 'Claim the offer', 'buy'],
    ['Shipping', 'shipping'],
    ['Guarantee', 'guarantee'],
    ['Talk to a human', 'support']
  ];

  /* Order matters — most specific patterns first. */
  var INTENTS = [
    /* Problems with an existing order go to a human FIRST — before the shipping
       policy answer, which otherwise swallows "my order never arrived". */
    { k: /nev(er|ah) (arrived|came|showed)|not arrived|hasn'?t (arrived|come|shipped)|didn'?t (arrive|come|get)|still waiting|lost|missing|stolen|wrong (item|product|order|address)|damaged|broken|leak|empty bottle|refund my|cancel my|charged twice|double charged/i, r: 'support' },
    /* Drill-only questions: specific enough to route correctly on any page. */
    /* Lash questions, ahead of the drill's: "bond" and "band" otherwise collide.
       An intent with r: null only applies on its own page and is skipped elsewhere. */
    { k: /\bhold\b|stay on|72|come off|remov|how long (do|will|does) (they|the lashes|the clusters) (last|stay|hold)/i, r: ON_LASH ? 'l_hold' : null },
    { k: /trays?\b|\b(30|40|80|100|120|150) ?d\b|thin band/i, r: 'l_trays' },
    { k: /volume|which (set|one)|denser|fuller|lighter/i, r: ON_LASH ? 'l_trays' : null },
    { k: /how (do|to) (i )?(put|apply|stick)|put (them|it) on/i, r: ON_LASH ? 'l_howto' : null },
    { k: /\bbond\b|\bseal\b|\bglue\b|tweezer|spoolie/i, r: ON_LASH ? 'l_howto' : 'lash' },
    { k: /in the box|what (comes|do i get)|what'?s included/i, r: 'box' },
    { k: /drill bits?|which bits|sanding|\bbands?\b|usb-?c cable/i, r: 'd_box' },
    { k: /batter|recharg|charging|how long to charge|charge (it|time)|\bmah\b|cordless|how long (does it )?run/i, r: 'd_battery' },
    { k: /\bgel\b|acrylic|polish|strong enough|powerful|\brpm\b|speed|how fast/i, r: 'd_gel' },
    /* Not "colour-treated", which is the serum's hair-type question. */
    { k: /colou?rs?\b(?![- ]?treat)|\bgr[ae]y\b|\bpink\b|\bgreen\b/i, r: 'd_colours' },
    { k: /turn (it )?on|power button|f\/?r|reverse|direction|left[- ]handed/i, r: 'd_howto' },
    { k: /nail drill|the drill|\bdrill\b|manicure|nail file|e-?file/i, r: 'drill' },
    { k: /lash|cluster|eyelash|falsies|false lashes/i, r: 'lash' },
    { k: /silk serum|serum|frizz|leave-?in|mist/i, r: 'what_serum' },
    { k: /eelhoe|ouzhini|who makes|who manufact|manufacturer|label on|different (brand|name)|not lennox|whose brand/i, r: 'maker' },
    { k: /greas|oily|heavy|weigh (it|my hair) down|residue|buildup|build-up|sticky/i, r: 'greasy' },
    { k: /curl|coil|textur|colou?r[- ]?treated|dyed|bleach|relax|perm|fine hair|thick hair|straight hair|hair type/i, r: 'hairtype' },
    { k: /ingredient|inci|what'?s in it|whats in it|formula|contain|paraben|sulfate|sulphate|silicone|vegan|cruelty|allerg/i, r: 'ingredients' },
    { k: /ship|deliver|arrive|dispatch|track|usps|postage|customs|when (will|would) i get|how long.*(arrive|deliver|ship|take to)/i, r: 'shipping' },
    { k: /refund|guarantee|money[- ]?back|return|risk|if it doesn'?t work|not satisfied/i, r: 'guarantee' },
    { k: /how (do|should) i use|how to use|how much (do|should) i use|apply|application|direction|instruction|wet or dry|how many pumps|routine/i, r: 'howto' },
    { k: /how long until|how long before|see (a )?(difference|result)|does it (really )?work|effective|actually work/i, r: 'results' },
    { k: /how long does (a |one )?bottle|last|how many months|bottle size|100 ?ml|supply|run out/i, r: 'lasts' },
    { k: /scent|smell|fragrance|perfum|odou?r/i, r: 'scent' },
    { k: /subscri|recurring|auto[- ]?ship|cancel|charge me again|monthly/i, r: 'nosub' },
    { k: /price|pricing|cost|how much|\$|cheap|expensive|deal|offer|bogo|buy one|free bottle|discount|promo|coupon/i, r: 'pricing' },
    { k: /repair mask|sleek stick|silk mist|collection|other product|else do you (sell|have)|coming soon|full routine/i, r: 'collection' },
    { k: /support|human|real person|speak to|talk to|contact|customer service|where('?s| is) my order|order (status|issue|problem)|complain/i, r: 'support' },
    { k: /buy|order now|purchase|checkout|check out|shop|add to cart|claim|get it|where can i get/i, r: 'buy' },
    { k: /what is|tell me about|about the|silk serum|the product|explain/i, r: 'what' },
    { k: /thank|thanks|great|awesome|perfect|lovely|cool|nice|ok(ay)?$/i, r: 'thanks' },
    { k: /^(hi|hey|hello|yo|hiya|sup|good (morning|afternoon|evening))\b/i, r: 'hi' }
  ];

  /* ---------- widget ---------- */
  var root, msgs, input;

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function scrollDown() { msgs.scrollTop = msgs.scrollHeight; }

  function addMsg(text, who) {
    var m = el('div', 'lcb-msg ' + (who === 'user' ? 'lcb-user' : 'lcb-bot'));
    if (who === 'user') { m.textContent = text; } else { m.innerHTML = text; }
    msgs.appendChild(m);
    scrollDown();
  }

  function addChips(list) {
    var old = msgs.querySelector('.lcb-chips');
    if (old) old.remove();
    var wrap = el('div', 'lcb-chips');
    list.forEach(function (c) {
      var b = el('button', 'lcb-chip', c[0]);
      b.type = 'button';
      b.addEventListener('click', function () {
        addMsg(c[0], 'user');
        wrap.remove();
        route(c[1]);
      });
      wrap.appendChild(b);
    });
    msgs.appendChild(wrap);
    scrollDown();
  }

  function botSay(text, chips) {
    var t = el('div', 'lcb-typing', '<i></i><i></i><i></i>');
    msgs.appendChild(t);
    scrollDown();
    setTimeout(function () {
      t.remove();
      addMsg(text, 'bot');
      if (chips) addChips(chips);
    }, 450 + Math.min(text.length * 3, 650));
  }

  function route(key) {
    var text = T[key] || T.fallback;
    var chips = (key === 'fallback' || key === 'thanks' || key === 'hi') ? CHIPS_MAIN : CHIPS_AFTER;
    botSay(text, chips);
  }

  function handleFree(text) {
    for (var i = 0; i < INTENTS.length; i++) {
      if (INTENTS[i].r && INTENTS[i].k.test(text)) { route(INTENTS[i].r); return; }
    }
    route('fallback');
  }

  function send() {
    var v = input.value.trim();
    if (!v) return;
    addMsg(v, 'user');
    input.value = '';
    var chips = msgs.querySelector('.lcb-chips');
    if (chips) chips.remove();
    handleFree(v);
  }

  function toggle(open) {
    var isOpen = root.classList.contains('lcb-open');
    var next = open != null ? open : !isOpen;
    root.classList.toggle('lcb-open', next);
    var l = root.querySelector('.lcb-launcher');
    l.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (next) {
      if (!msgs.childElementCount) botSay(T.greet, CHIPS_MAIN);
      setTimeout(function () { input.focus(); }, 300);
    }
  }

  /* Product pages show a fixed buy bar along the bottom — exactly where paid traffic
     lands, and exactly where this launcher sits. Lift the widget above it so it can
     never cover the buy button. Self-adjusting, so it's a no-op on pages without one.

     Measured off the bounding rect, not display/offsetHeight: the theme's .sticky-atc
     is always rendered and slides in and out with a transform, so "is it showing" is a
     question about where it is on screen, not whether it is in the layout. That is also
     why this has to run on scroll — an earlier version only listened for resize and
     never noticed a bar that appears halfway down the page.

     This function owns --lcb-lift. Nothing else should set it: it is written on the
     widget's own root, so a value set on documentElement loses to it and the two
     silently disagree. That happened, and the launcher sat on top of Add to cart. */
  function applyLift() {
    var lift = 0;
    var vh = window.innerHeight || document.documentElement.clientHeight;
    var bars = document.querySelectorAll('.sticky-atc, .sticky-cta');
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i], cs = getComputedStyle(b);
      if (cs.display === 'none' || cs.visibility === 'hidden' || cs.position !== 'fixed') continue;
      var r = b.getBoundingClientRect();
      // How much of the bar is actually inside the viewport, from the bottom up.
      var showing = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (showing > 1) lift = Math.max(lift, showing);
    }
    root.style.setProperty('--lcb-lift', lift ? Math.round(lift + 8) + 'px' : '0px');
  }

  var liftQueued = false;
  function queueLift() {
    if (liftQueued) return;
    liftQueued = true;
    requestAnimationFrame(function () { liftQueued = false; applyLift(); });
  }

  function build() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    root = el('div');
    root.innerHTML =
      '<button class="lcb-launcher" type="button" aria-label="Chat about ' + PRODUCT + '" aria-expanded="false">' +
      '<span class="lcb-ring"></span>' +
      '<svg class="lcb-ico-chat" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>' +
      '<svg class="lcb-ico-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
      '</button>' +
      '<div class="lcb-panel" role="dialog" aria-label="Lennox Beauty assistant">' +
      '<div class="lcb-head">' +
      '<div class="lcb-avatar">L</div>' +
      '<div class="lcb-head-t"><b>Lennox</b><span><span class="lcb-dot"></span>Replies instantly</span></div>' +
      '<button class="lcb-x" type="button" aria-label="Close chat"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg></button>' +
      '</div>' +
      '<div class="lcb-msgs" aria-live="polite"></div>' +
      '<div class="lcb-foot">' +
      '<input class="lcb-in" type="text" placeholder="Ask about the ' + (ON_DRILL ? 'drill' : ON_ROLL ? 'roll-on' : ON_LINE ? 'smoother' : 'serum') + '…" aria-label="Ask about ' + PRODUCT + '" maxlength="300">' +
      '<button class="lcb-send" type="button" aria-label="Send"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4z"/></svg></button>' +
      '</div>' +
      '<div class="lcb-brand">Automated assistant · <a href="mailto:' + EMAIL + '">' + EMAIL + '</a></div>' +
      '</div>';
    document.body.appendChild(root);
    applyLift();
    window.addEventListener('resize', queueLift);
    window.addEventListener('orientationchange', queueLift);
    // The buy bar slides in partway down the page, so scroll is the event that matters.
    window.addEventListener('scroll', queueLift, { passive: true });
    // …and it slides rather than snaps, so catch the end of that transition too.
    document.addEventListener('transitionend', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('sticky-atc')) applyLift();
    });

    msgs = root.querySelector('.lcb-msgs');
    input = root.querySelector('.lcb-in');
    root.querySelector('.lcb-launcher').addEventListener('click', function () { toggle(); });
    root.querySelector('.lcb-x').addEventListener('click', function () { toggle(false); });
    root.querySelector('.lcb-send').addEventListener('click', send);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') send(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && root.classList.contains('lcb-open')) toggle(false);
    });

    // in-page anchors inside bot messages should close the panel so the target is visible
    msgs.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (a && a.getAttribute('href') && a.getAttribute('href').charAt(0) === '#') toggle(false);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', build);
  } else {
    build();
  }
})();
