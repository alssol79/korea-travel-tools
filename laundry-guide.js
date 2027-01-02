/* Korea Travel Tools — Korean Coin Laundry Button Translator & Cost Estimator (2027) */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------ *
   *  Price & time data — ranges assembled from 2026–2027 sources:
   *  Cleantopia FAQ (washer ₩3,000–4,500, dryer ₩3,500–4,500, ~60 min),
   *  WashEnjoy branch boards (Munhyeon, Cheonggye, Cheonan),
   *  Laundry24 posted price list, and one Seoul shop photographed Dec 2026.
   *  Shops set their own prices — treat these as estimates.
   * ------------------------------------------------------------------ */

  var COURSES = {
    quick: { name: 'Quick', ko: '쾌속세탁', sub: 'cold · 1 wash + 2 rinses' },
    standard: { name: 'Standard', ko: '표준세탁', sub: 'cold · 1 wash + 3 rinses' },
    warm: { name: 'Warm standard', ko: '표준온수세탁', sub: 'warm · 1 wash + 3 rinses' },
    anti: { name: 'Antibacterial / premium', ko: '항균 · 프리미엄', sub: 'antibacterial or 2-wash cycle' },
    heavy: { name: 'Heavy soil', ko: '찌든때', sub: 'soak + wash · stains' },
    bedding: { name: 'Bedding / down', ko: '이불 · 침구', sub: 'duvet, blanket, down' }
  };

  var LOADS = {
    small: {
      name: 'Small', ko: '소량', sub: 'a few days of clothes (≤10 kg)',
      prices: { quick: [3500, 4500], standard: [3500, 4500], warm: [4000, 5000], anti: [4500, 6000], heavy: [4500, 6000], bedding: [5500, 7000] },
      minutes: { quick: [30, 36], standard: [30, 40], warm: [30, 40], anti: [40, 48], heavy: [37, 47], bedding: [35, 40] }
    },
    regular: {
      name: 'Regular', ko: '보통', sub: '15–20 kg · one person’s week',
      prices: { quick: [4000, 4500], standard: [4000, 5500], warm: [4500, 6000], anti: [5000, 7000], heavy: [5000, 7000], bedding: [6000, 7500] },
      minutes: { quick: [30, 36], standard: [30, 44], warm: [30, 44], anti: [40, 52], heavy: [37, 50], bedding: [35, 40] }
    },
    large: {
      name: 'Large', ko: '대형', sub: '23–28 kg · family load, jackets',
      prices: { quick: [4500, 6500], standard: [5000, 7500], warm: [5500, 8000], anti: [6000, 9000], heavy: [6500, 9500], bedding: [6500, 9000] },
      minutes: { quick: [30, 36], standard: [35, 45], warm: [35, 45], anti: [40, 52], heavy: [37, 52], bedding: [35, 40] }
    },
    bedding: {
      name: 'Bedding', ko: '이불', sub: 'duvet · 28–33 kg drum',
      prices: { quick: [6000, 7500], standard: [6000, 8500], warm: [6500, 9000], anti: [7000, 9500], heavy: [6500, 10000], bedding: [6500, 9000] },
      minutes: { quick: [30, 36], standard: [30, 45], warm: [30, 45], anti: [40, 52], heavy: [37, 52], bedding: [35, 45] }
    }
  };

  var DRYERS = {
    none: { name: 'No dryer', label: 'no dryer', price: [0, 0], minutes: [0, 0] },
    d30: { name: '30-minute dryer', label: '30-min dryer', price: [4000, 6000], minutes: [24, 30] },
    d40: { name: '40-minute dryer', label: '40-min dryer', price: [4000, 6500], minutes: [40, 40] },
    d50: { name: '50-minute dryer', label: '50-min dryer', price: [5000, 7000], minutes: [50, 50] },
    allinone: { name: 'All-in-one 세탁+건조', label: 'all-in-one ~70 min', price: [8500, 13000], minutes: [70, 70] }
  };

  var SHEET = 500;
  var BAG = 500;

  var HELP = {
    find: { who: 'Ask a passer-by or at your hotel desk', ko: '가까운 셀프 빨래방이 어디예요?', rom: 'Ga-kka-un sel-peu ppal-lae-bang-i eo-di-ye-yo?', en: 'Where is the nearest self-service laundromat?' },
    changer: { who: 'Show the shop staff or the operator', ko: '동전 교환기가 안 돼요.', rom: 'Dong-jeon gyo-hwan-gi-ga an dwae-yo.', en: 'The coin changer isn\u2019t working.' },
    stopped: { who: 'Show the shop staff or call the operator', ko: '세탁기가 멈췄어요.', rom: 'Se-tak-gi-ga meom-chwot-eo-yo.', en: 'The washing machine has stopped.' },
    card: { who: 'At the kiosk or shop counter', ko: '카드 결제가 안 돼요.', rom: 'Ka-deu gyeol-je-ga an dwae-yo.', en: 'My card payment isn\u2019t going through.' },
    howto: { who: 'Point at the machine', ko: '세탁기 사용법을 알려주세요.', rom: 'Se-tak-gi sa-yong-beop-eul al-lyeo-ju-se-yo.', en: 'Please show me how to use this washing machine.' }
  };

  var state = {
    load: 'regular',
    course: 'standard',
    dryer: 'd30',
    sheet: false,
    bag: false,
    help: 'find',
    helpText: ''
  };

  function won(n) { return '₩' + n.toLocaleString('en-US'); }
  function range(a) { return a[0] === a[1] ? won(a[0]) : won(a[0]) + '–' + won(a[1]).slice(1); }
  function rangeLong(a) { return a[0] === a[1] ? won(a[0]) : won(a[0]) + '–' + won(a[1]); }
  function ceilTo(n, step) { return Math.ceil(n / step) * step; }

  function estimate() {
    var load = LOADS[state.load];
    var course = COURSES[state.course];
    var dryer = DRYERS[state.dryer];
    var extras = (state.sheet ? SHEET : 0) + (state.bag ? BAG : 0);

    if (state.dryer === 'allinone') {
      var totalLow = dryer.price[0] + extras;
      var totalHigh = dryer.price[1] + extras;
      return {
        totalLow: totalLow, totalHigh: totalHigh,
        title: 'All-in-one wash + dry',
        sub: 'About 70 minutes in one drum · ' + load.name + ' load',
        chips: ['All-in-one 세탁+건조', extras ? 'Extras ' + won(extras) : 'No extras'],
        rows: [
          ['All-in-one washer-dryer (세탁+건조)', rangeLong(dryer.price) + ' · ~70 min'],
          ['Extras', extras ? won(extras) : '—'],
          ['Total', rangeLong([totalLow, totalHigh])]
        ],
        note: '<strong>All-in-one replaces the washer and dryer.</strong> Read the door label first: a 세탁+건조 drum washes and dries; a washer-only 세탁기 leaves clothes wet. A duvet usually fits a 28–33 kg drum.'
      };
    }

    var wPrice = load.prices[state.course];
    var wMin = load.minutes[state.course];
    var dPrice = dryer.price;
    var dMin = dryer.minutes;
    var totalLow = wPrice[0] + dPrice[0] + extras;
    var totalHigh = wPrice[1] + dPrice[1] + extras;
    var timeLow, timeHigh;
    if (state.dryer === 'none') {
      timeLow = wMin[0];
      timeHigh = wMin[1] + 5;
    } else {
      timeLow = wMin[0] + dMin[0] + 5;
      timeHigh = wMin[1] + dMin[1] + 10;
    }

    var note;
    if (state.dryer === 'none') {
      note = '<strong>No dryer:</strong> clothes come out spun but damp. Many shops let you use a dryer only — a 24–40 minute cycle is ₩3,500–6,500.';
    } else if (state.load === 'bedding' && state.course !== 'bedding' && state.course !== 'heavy') {
      note = '<strong>Washing a duvet?</strong> Choose the <strong>이불 · 침구 (Bedding)</strong> course in a 28–33 kg drum — one Seoul shop charges ₩7,000 for a 35-minute bedding wash.';
    } else if (state.course === 'quick') {
      note = '<strong>Quick wash</strong> uses one fewer rinse. Use 표준 (Standard) for towels or heavy soil, and check the board in the shop — prices differ by branch and drum size.';
    } else if (state.load === 'bedding') {
      note = '<strong>Bedding:</strong> a 20 kg drum takes about two large duvets, a 28 kg drum two to three. Do not overfill — the 적정선 fill line is the limit.';
    } else {
      note = '<strong>Prices are estimates.</strong> Every shop sets its own board and machines differ: Cleantopia’s published range starts at ₩3,000 for a wash and ₩3,500 for a dry. The kiosk screen shows the real price before you pay.';
    }

    return {
      totalLow: totalLow, totalHigh: totalHigh,
      title: course.name + ' wash' + (state.dryer === 'none' ? '' : ' + ' + dryer.label),
      sub: load.name + ' load (' + load.ko + ') · about ' + timeLow + '–' + timeHigh + ' minutes',
      chips: [load.name + ' · ' + load.ko, course.ko, dryer.label],
      rows: [
        ['Washer · ' + course.name + ' (' + course.ko + ')', range(wPrice) + ' · ~' + wMin[0] + '–' + wMin[1] + ' min'],
        ['Dryer', state.dryer === 'none' ? '—' : range(dPrice) + ' · ' + dryer.label],
        ['Extras', extras ? won(extras) : '—'],
        ['Total', rangeLong([totalLow, totalHigh])]
      ],
      note: note
    };
  }

  function renderEstimate() {
    var e = estimate();
    var coins = ceilTo(e.totalHigh / 500, 1);
    var cash = Math.max(10000, ceilTo(e.totalHigh, 5000));

    $('estTotal').textContent = rangeLong([e.totalLow, e.totalHigh]);
    $('estSub').textContent = e.title + ' · ' + e.sub;
    if ($('estChips')) $('estChips').textContent = e.title;

    var pills = '';
    for (var i = 0; i < e.chips.length; i++) pills += '<span class="pill soft">' + e.chips[i] + '</span>';
    pills += '<span class="pill soft">Cash backup ' + won(cash) + '</span>';
    pills += '<span class="pill soft">≈ ' + coins + ' × ₩500 coins</span>';
    $('estPills').innerHTML = pills;

    var rows = '';
    for (var r = 0; r < e.rows.length; r++) {
      rows += '<li><span>' + e.rows[r][0] + '</span><span>' + e.rows[r][1] + '</span></li>';
    }
    $('estBreakdown').innerHTML = rows;
    $('estNote').innerHTML = e.note;
  }

  /* ------------------------------------------------------------------ *
   *  Help card
   * ------------------------------------------------------------------ */

  function renderHelp() {
    var h = HELP[state.help];
    $('helpWho').textContent = h.who;
    $('helpKo').textContent = h.ko;
    $('helpRom').textContent = h.rom;
    $('helpEn').textContent = h.en;
    state.helpText = h.ko;
  }

  /* ------------------------------------------------------------------ *
   *  Show-big overlay + copy + speak
   * ------------------------------------------------------------------ */

  function openBig(kicker, ko, rom, en, isCard) {
    $('bigKicker').textContent = kicker;
    $('bigKo').textContent = ko;
    $('bigKo').classList.toggle('big-card', !!isCard);
    $('bigRom').textContent = rom || '';
    $('bigEn').textContent = en || '';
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

  /* ------------------------------------------------------------------ *
   *  Button translator: filter + search
   * ------------------------------------------------------------------ */

  function applyFilter() {
    var cat = state.cat || 'all';
    var q = (state.query || '').trim().toLowerCase();
    var cards = document.querySelectorAll('.btn-card');
    var shown = 0;
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      var okCat = cat === 'all' || c.getAttribute('data-cat') === cat;
      var okQ = !q || c.textContent.toLowerCase().indexOf(q) !== -1;
      var ok = okCat && okQ;
      c.hidden = !ok;
      if (ok) shown++;
    }
    $('btnCount').textContent = shown + (shown === 1 ? ' button' : ' buttons');
    $('btnEmpty').hidden = shown !== 0;
  }

  function init() {
    var loadChips = document.querySelectorAll('.load-chip');
    for (var i = 0; i < loadChips.length; i++) {
      loadChips[i].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        state.load = btn.dataset.load;
        for (var k = 0; k < loadChips.length; k++) {
          var on = loadChips[k] === btn;
          loadChips[k].classList.toggle('is-active', on);
          loadChips[k].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        if (state.load === 'bedding' && state.course === 'quick') {
          state.course = 'bedding';
          $('course').value = 'bedding';
        }
        renderEstimate();
      });
    }

    $('course').addEventListener('change', function (e) { state.course = e.target.value; renderEstimate(); });
    $('dryer').addEventListener('change', function (e) { state.dryer = e.target.value; renderEstimate(); });
    $('extraSheet').addEventListener('change', function (e) { state.sheet = e.target.checked; renderEstimate(); });
    $('extraBag').addEventListener('change', function (e) { state.bag = e.target.checked; renderEstimate(); });

    $('estReset').addEventListener('click', function () {
      state.load = 'regular'; state.course = 'standard'; state.dryer = 'd30'; state.sheet = false; state.bag = false;
      for (var c = 0; c < loadChips.length; c++) {
        var on = loadChips[c].dataset.load === 'regular';
        loadChips[c].classList.toggle('is-active', on);
        loadChips[c].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      $('course').value = 'standard';
      $('dryer').value = 'd30';
      $('extraSheet').checked = false;
      $('extraBag').checked = false;
      renderEstimate();
    });

    /* help card chips */
    var helpChips = document.querySelectorAll('.help-chips .chip');
    for (var h = 0; h < helpChips.length; h++) {
      helpChips[h].addEventListener('click', function (e) {
        var chip = e.currentTarget;
        state.help = chip.dataset.help;
        for (var k = 0; k < helpChips.length; k++) {
          var on = helpChips[k] === chip;
          helpChips[k].classList.toggle('is-active', on);
          helpChips[k].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        renderHelp();
      });
    }

    $('copyHelp').addEventListener('click', function (e) { copyText(state.helpText, e.currentTarget); });
    $('showHelp').addEventListener('click', function () {
      var hh = HELP[state.help];
      openBig('Show this at the laundromat', hh.ko, hh.rom, '“' + hh.en + '”', true);
    });
    var speakHelpBtn = $('speakHelp');
    if ('speechSynthesis' in window) {
      speakHelpBtn.addEventListener('click', function () { speak(state.helpText, speakHelpBtn); });
    } else {
      speakHelpBtn.hidden = true;
    }

    /* button cards: copy / show big / speak */
    var copyBtns = document.querySelectorAll('.copy-btn[data-copy]');
    for (var c2 = 0; c2 < copyBtns.length; c2++) {
      copyBtns[c2].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var src = $(btn.dataset.copy);
        if (src) copyText(src.textContent, btn);
      });
    }

    var speakBtns = document.querySelectorAll('.speak-btn[data-speak]');
    for (var s = 0; s < speakBtns.length; s++) {
      speakBtns[s].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var src = $(btn.dataset.speak);
        if (src) speak(src.textContent, btn);
      });
    }

    var bigBtns = document.querySelectorAll('.show-btn[data-big]');
    for (var b = 0; b < bigBtns.length; b++) {
      bigBtns[b].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var card = btn.closest('.btn-card');
        if (!card) return;
        var cat = card.querySelector('.btn-cat');
        openBig(cat ? cat.textContent + ' · show this button' : 'Show this',
          card.querySelector('.btn-ko').textContent,
          card.querySelector('.btn-rom').textContent,
          '“' + card.querySelector('.btn-en').textContent + '”', false);
      });
    }

    /* translator filters + search */
    var filters = document.querySelectorAll('.cat-filter .chip');
    for (var ff = 0; ff < filters.length; ff++) {
      filters[ff].addEventListener('click', function (e) {
        var chip = e.currentTarget;
        state.cat = chip.dataset.filter;
        for (var m = 0; m < filters.length; m++) {
          filters[m].classList.toggle('is-active', filters[m] === chip);
          filters[m].setAttribute('aria-pressed', filters[m] === chip ? 'true' : 'false');
        }
        applyFilter();
      });
    }
    $('btnSearch').addEventListener('input', function (e) { state.query = e.target.value; applyFilter(); });

    $('bigClose').addEventListener('click', closeBig);
    $('bigOverlay').addEventListener('click', function (e) {
      if (e.target === $('bigOverlay')) closeBig();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('bigOverlay').hidden) closeBig();
    });

    renderEstimate();
    renderHelp();
    applyFilter();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
