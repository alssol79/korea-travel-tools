/* Korea Travel Tools — Korean Kiosk & Café Order Translator Card (2026)
   Vanilla JS, no dependencies. Builds the Korean sentence you say at the counter
   and powers the phrase cards (filter, copy, show-big, read aloud). */

(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------ *
   *  DATA — café / fast-food drinks (Korean menu names)
   * ------------------------------------------------------------------ */

  var DRINKS = {
    americano:   { ko: '아메리카노',          rom: 'A-me-ri-ka-no',          en: 'Americano',        temps: ['hot', 'ice'] },
    latte:       { ko: '카페라떼',            rom: 'ka-pe ra-te',            en: 'café latte',       temps: ['hot', 'ice'] },
    vanilla:     { ko: '바닐라라떼',          rom: 'ba-nil-la ra-te',        en: 'vanilla latte',    temps: ['hot', 'ice'] },
    cappuccino:  { ko: '카푸치노',            rom: 'ka-pu-chi-no',           en: 'cappuccino',       temps: ['hot'] },
    decaf:       { ko: '디카페인 아메리카노', rom: 'di-ka-pe-in A-me-ri-ka-no', en: 'decaf americano', temps: ['hot', 'ice'] },
    coldbrew:    { ko: '콜드브루',            rom: 'kol-deu-beu-ru',         en: 'cold brew',        temps: ['ice'] },
    milktea:     { ko: '밀크티',              rom: 'mil-keu ti',             en: 'milk tea',         temps: ['hot', 'ice'] },
    greentea:    { ko: '녹차라떼',            rom: 'nok-cha ra-te',          en: 'green tea latte',  temps: ['hot', 'ice'] },
    hotchoco:    { ko: '핫초코',              rom: 'hat-cho-ko',             en: 'hot chocolate',    temps: ['hot'] },
    strawberry:  { ko: '딸기라떼',            rom: 'ttal-gi ra-te',          en: 'strawberry latte', temps: ['ice'] },
    smoothie:    { ko: '스무디',              rom: 'seu-mu-di',              en: 'smoothie',         temps: ['ice'] },
    ade:         { ko: '에이드',              rom: 'e-i-deu',                en: 'ade',              temps: ['ice'] }
  };

  var TEMP = {
    hot: { ko: '따뜻한 ', rom: 'Tta-tteut-han ', en: 'hot ' },
    ice: { ko: '아이스 ', rom: 'A-i-seu ', en: 'iced ' }
  };

  var SIZE = {
    regular: { ko: '',      rom: '',       en: '' },
    large:   { ko: ' 라지', rom: ' ra-ji', en: 'large ' }
  };

  var QTY = {
    1: { ko: '한\u00A0잔', rom: 'han jan', en: 'One' },
    2: { ko: '두\u00A0잔', rom: 'du jan',  en: 'Two' },
    3: { ko: '세\u00A0잔', rom: 'se jan',  en: 'Three' },
    4: { ko: '네\u00A0잔', rom: 'ne jan',  en: 'Four' }
  };

  var OPTS = {
    lessice:   { ko: '얼음 적게',     rom: 'eo-reum jeok-ge',     en: 'less ice' },
    noice:     { ko: '얼음 빼고',     rom: 'eo-reum ppae-go',     en: 'no ice' },
    lesssweet: { ko: '덜 달게',       rom: 'deol dal-ge',         en: 'less sweet' },
    nosyrup:   { ko: '시럽 빼고',     rom: 'si-reop ppae-go',     en: 'no syrup' },
    shot:      { ko: '샷 추가',       rom: 'syat chu-ga',         en: 'an extra shot' },
    mild:      { ko: '연하게',        rom: 'yeon-ha-ge',          en: 'mild (weaker)' }
  };

  var PLACE = {
    togo: { ko: '포장으로 주세요.', rom: 'po-jang-eu-ro ju-se-yo.', en: 'to go, please.' },
    here: { ko: '매장에서 마실게요.', rom: 'mae-jang-e-seo ma-sil-ge-yo.', en: 'for here, please.' }
  };

  var TEMP_HINT = {
    americano: 'Americano, latte and most drinks come hot or iced. Iced is usually ₩500–₩1,000 more at budget chains.',
    cappuccino: 'Cappuccino is served hot only on most Korean kiosks.',
    decaf: 'Decaf americano is a separate menu item at Mega, Compose and Ediya — hot or iced.',
    coldbrew: 'Cold brew is iced only.',
    hotchoco: 'Hot chocolate is hot only.',
    strawberry: 'Strawberry latte is iced only.',
    smoothie: 'Smoothies and ades are iced only.',
    ade: 'Smoothies and ades are iced only.'
  };

  var state = { drink: 'americano', temp: 'ice', size: 'regular', qty: 1, opts: [], place: 'togo' };

  function buildOrder() {
    var d = DRINKS[state.drink];
    var t = TEMP[state.temp];
    var s = SIZE[state.size];
    var q = QTY[state.qty];
    var opts = state.opts.map(function (k) { return OPTS[k]; });
    var place = PLACE[state.place];

    var ko = t.ko + d.ko + s.ko + ' ' + q.ko;
    var rom = t.rom + d.rom + s.rom + ' ' + q.rom;
    var en = q.en + ' ' + s.en + t.en + d.en;

    if (opts.length) {
      ko += ', ' + opts.map(function (o) { return o.ko; }).join(', ') + ' 해서 ' + place.ko;
      rom += ', ' + opts.map(function (o) { return o.rom; }).join(', ') + ' hae-seo ' + place.rom;
      en += ', ' + opts.map(function (o) { return o.en; }).join(', ') + ', ' + place.en;
    } else {
      ko += ', ' + place.ko;
      rom += ', ' + place.rom;
      en += ', ' + place.en;
    }

    return {
      ko: ko,
      rom: rom,
      en: en.charAt(0).toUpperCase() + en.slice(1),
      chips: []
    };
  }

  function renderOrder() {
    var o = buildOrder();
    $('orderKo').textContent = o.ko;
    $('orderRom').textContent = o.rom;
    $('orderEn').textContent = o.en;
    var labels = [];
    labels.push(DRINKS[state.drink].en);
    labels.push(state.temp === 'ice' ? 'iced' : 'hot');
    if (state.size === 'large') labels.push('large');
    if (state.qty > 1) labels.push('×' + state.qty);
    labels.push(state.place === 'togo' ? 'to go' : 'for here');
    $('orderChips').textContent = labels.join(' · ');
  }

  function applyTempAvailability() {
    var d = DRINKS[state.drink];
    var inputs = document.querySelectorAll('input[name="temp"]');
    for (var i = 0; i < inputs.length; i++) {
      var allowed = d.temps.indexOf(inputs[i].value) !== -1;
      inputs[i].disabled = !allowed;
      if (!allowed && inputs[i].checked) inputs[i].checked = false;
    }
    if (d.temps.indexOf(state.temp) === -1) {
      state.temp = d.temps[0];
      var pick = document.querySelector('input[name="temp"][value="' + state.temp + '"]');
      if (pick) pick.checked = true;
    }
    $('tempHint').textContent = TEMP_HINT[state.drink] || 'Pick hot or iced — the price can differ.';
  }

  function syncQuickDrinks() {
    var chips = document.querySelectorAll('.quick-drink');
    for (var i = 0; i < chips.length; i++) {
      var on = chips[i].dataset.drink === state.drink;
      chips[i].classList.toggle('is-active', on);
      chips[i].setAttribute('aria-pressed', on ? 'true' : 'false');
    }
  }

  function setActive(selector, el) {
    var nodes = document.querySelectorAll(selector);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle('is-active', nodes[i] === el);
      nodes[i].setAttribute('aria-pressed', nodes[i] === el ? 'true' : 'false');
    }
  }

  /* ------------------------------------------------------------------ *
   *  Show-big overlay + copy + speak
   * ------------------------------------------------------------------ */

  function openBig(kicker, ko, rom, en) {
    $('bigKicker').textContent = kicker;
    $('bigKo').textContent = ko;
    $('bigRom').textContent = rom;
    $('bigEn').textContent = en;
    $('bigOverlay').hidden = false;
    document.body.classList.add('big-open');
    document.body.style.overflow = 'hidden';
    hideAds(true);
    $('bigClose').focus();
  }

  /* AdSense anchor ads set visibility: visible !important on their own iframes,
     so hide the whole ad unit inline while the full-screen card is open. */
  function hideAds(hide) {
    var units = document.querySelectorAll('ins.adsbygoogle');
    for (var i = 0; i < units.length; i++) {
      if (hide) {
        units[i].setAttribute('data-big-display', units[i].style.getPropertyValue('display'));
        units[i].style.setProperty('display', 'none', 'important');
      } else {
        var prev = units[i].getAttribute('data-big-display') || '';
        units[i].style.removeProperty('display');
        if (prev) units[i].style.display = prev;
        units[i].removeAttribute('data-big-display');
      }
    }
  }

  function closeBig() {
    $('bigOverlay').hidden = true;
    document.body.classList.remove('big-open');
    document.body.style.overflow = '';
    hideAds(false);
  }

  function copyText(text, btn) {
    var original = btn.textContent;
    function done() {
      btn.textContent = 'Copied ✓';
      window.setTimeout(function () { btn.textContent = original; }, 1800);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
    } else {
      fallbackCopy(text);
      done();
    }
  }

  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); } catch (err) { /* ignore */ }
    document.body.removeChild(ta);
  }

  function speak(text, btn) {
    if (!('speechSynthesis' in window)) return;
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ko-KR';
    u.rate = 0.85;
    var original = btn.textContent;
    u.onstart = function () { btn.textContent = 'Reading…'; };
    u.onend = function () { btn.textContent = original; };
    u.onerror = function () { btn.textContent = original; };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }

  function init() {
    /* ---- Order builder ---- */
    var drinkSel = $('drink');
    drinkSel.addEventListener('change', function () {
      state.drink = drinkSel.value;
      applyTempAvailability();
      syncQuickDrinks();
      renderOrder();
    });

    var quick = document.querySelectorAll('.quick-drink');
    for (var i = 0; i < quick.length; i++) {
      quick[i].addEventListener('click', function (e) {
        state.drink = e.currentTarget.dataset.drink;
        drinkSel.value = state.drink;
        applyTempAvailability();
        syncQuickDrinks();
        renderOrder();
      });
    }

    var temps = document.querySelectorAll('input[name="temp"]');
    for (var t = 0; t < temps.length; t++) {
      temps[t].addEventListener('change', function (e) {
        if (e.target.checked) { state.temp = e.target.value; renderOrder(); }
      });
    }

    var sizes = document.querySelectorAll('input[name="size"]');
    for (var s = 0; s < sizes.length; s++) {
      sizes[s].addEventListener('change', function (e) {
        if (e.target.checked) { state.size = e.target.value; renderOrder(); }
      });
    }

    var places = document.querySelectorAll('input[name="place"]');
    for (var p = 0; p < places.length; p++) {
      places[p].addEventListener('change', function (e) {
        if (e.target.checked) { state.place = e.target.value; renderOrder(); }
      });
    }

    var qtyChips = document.querySelectorAll('.qty-chip');
    for (var q = 0; q < qtyChips.length; q++) {
      qtyChips[q].addEventListener('click', function (e) {
        state.qty = parseInt(e.currentTarget.dataset.qty, 10);
        setActive('.qty-chip', e.currentTarget);
        renderOrder();
      });
    }

    var optBoxes = document.querySelectorAll('input[name="opt"]');
    for (var o = 0; o < optBoxes.length; o++) {
      optBoxes[o].addEventListener('change', function () {
        var opts = [];
        for (var k = 0; k < optBoxes.length; k++) {
          if (optBoxes[k].checked) opts.push(optBoxes[k].value);
        }
        state.opts = opts;
        renderOrder();
      });
    }

    $('orderReset').addEventListener('click', function () {
      state = { drink: 'americano', temp: 'ice', size: 'regular', qty: 1, opts: [], place: 'togo' };
      drinkSel.value = 'americano';
      for (var k = 0; k < optBoxes.length; k++) optBoxes[k].checked = false;
      document.querySelector('input[name="size"][value="regular"]').checked = true;
      document.querySelector('input[name="place"][value="togo"]').checked = true;
      setActive('.qty-chip', document.querySelector('.qty-chip[data-qty="1"]'));
      applyTempAvailability();
      syncQuickDrinks();
      renderOrder();
    });

    $('copyOrder').addEventListener('click', function (e) {
      copyText($('orderKo').textContent, e.currentTarget);
    });

    $('showOrder').addEventListener('click', function () {
      openBig('Show this at the counter', $('orderKo').textContent, $('orderRom').textContent, '“' + $('orderEn').textContent + '”');
    });

    var speakBtn = $('speakOrder');
    if ('speechSynthesis' in window) {
      speakBtn.addEventListener('click', function () { speak($('orderKo').textContent, speakBtn); });
    } else {
      speakBtn.hidden = true;
    }

    /* ---- Phrase cards: copy ---- */
    var copyBtns = document.querySelectorAll('.copy-btn[data-copy]');
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var src = $(btn.dataset.copy);
        if (src) copyText(src.textContent, btn);
      });
    }

    /* ---- Phrase cards: show big ---- */
    var bigBtns = document.querySelectorAll('.show-btn[data-big]');
    for (var b = 0; b < bigBtns.length; b++) {
      bigBtns[b].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var which = btn.dataset.big;
        if (which === 'decline') {
          openBig('Show this to the staff', $('phraseDeclineKo').textContent, $('phraseDeclineRom').textContent, '“' + $('phraseDeclineEn').textContent + '”');
          return;
        }
        if (which === 'staff') {
          openBig('Show this to the staff', $('phraseStaffKo').textContent, $('phraseStaffRom').textContent, '“' + $('phraseStaffEn').textContent + '”');
          return;
        }
        var card = btn.closest('.ph-card');
        if (!card) return;
        var who = card.querySelector('.ph-what');
        openBig(who ? who.textContent : 'Show this to the staff',
          card.querySelector('.ph-ko').textContent,
          card.querySelector('.ph-rom').textContent,
          '“' + card.querySelector('.ph-en').textContent + '”');
      });
    }

    /* ---- Phrase cards: filter ---- */
    var filters = document.querySelectorAll('.phrase-filter .chip');
    var cards = document.querySelectorAll('.ph-card');
    for (var f = 0; f < filters.length; f++) {
      filters[f].addEventListener('click', function (e) {
        var chip = e.currentTarget;
        var cat = chip.dataset.filter;
        setActive('.phrase-filter .chip', chip);
        var shown = 0;
        for (var k = 0; k < cards.length; k++) {
          var ok = cat === 'all' || cards[k].dataset.cat === cat;
          cards[k].hidden = !ok;
          if (ok) shown++;
        }
        $('phraseCount').textContent = shown + (shown === 1 ? ' phrase' : ' phrases');
      });
    }

    $('bigClose').addEventListener('click', closeBig);
    $('bigOverlay').addEventListener('click', function (e) {
      if (e.target === $('bigOverlay')) closeBig();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('bigOverlay').hidden) closeBig();
    });

    applyTempAvailability();
    syncQuickDrinks();
    renderOrder();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
