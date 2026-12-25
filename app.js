/* Korea Travel Tools — calculators (vanilla JS, no dependencies)
   All numbers are checked against 2026 sources (see index.html sources). */
(function () {
  'use strict';

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function fmtKRW(n) {
    var v = Math.round(Number(n) || 0);
    return '\u20A9' + v.toLocaleString('en-US');
  }
  function fmtNum(n) { return (Number(n) || 0).toLocaleString('en-US'); }
  function toNum(v, fallback) {
    var n = parseFloat(String(v == null ? '' : v).replace(/,/g, ''));
    return isFinite(n) ? n : fallback;
  }
  function clampInt(v, lo, hi, fallback) {
    var n = toNum(v, fallback);
    n = Math.round(n);
    if (!isFinite(n)) n = fallback;
    return Math.min(hi, Math.max(lo, n));
  }
  function clampNum(v, lo, hi, fallback) {
    var n = toNum(v, fallback);
    if (!isFinite(n)) n = fallback;
    return Math.min(hi, Math.max(lo, n));
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------------ */
  /* Tabs                                                                */
  /* ------------------------------------------------------------------ */

  var tabs = $$('[role="tab"]');
  var PANEL_ID = { 'transit': 'transit', 'tax-refund': 'tax-refund' };
  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tabFromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'transit' || h === 'tax-refund') return h;
    if (h === 'panel-transit') return 'transit';
    if (h === 'panel-tax') return 'tax-refund';
    return null;
  }

  function activateTab(name, opts) {
    opts = opts || {};
    var tab = tabs.filter(function (t) { return t.dataset.tab === name; })[0] || tabs[0];
    var panelId = PANEL_ID[tab.dataset.tab];
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on ? 'true' : 'false');
      t.tabIndex = on ? 0 : -1;
    });
    Object.keys(PANEL_ID).forEach(function (key) {
      var p = document.getElementById(PANEL_ID[key]);
      if (p) p.hidden = PANEL_ID[key] !== panelId;
    });
    if (opts.focus) tab.focus();
    if (opts.updateHash !== false) {
      try { history.replaceState(null, '', '#' + tab.dataset.tab); } catch (e) {}
    }
    if (opts.scroll) {
      var panel = document.getElementById(panelId);
      if (panel) {
        var top = panel.getBoundingClientRect().top + window.pageYOffset - 78;
        window.scrollTo({ top: top, behavior: prefersReduced ? 'auto' : 'smooth' });
      }
    }
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      activateTab(tab.dataset.tab, { updateHash: true });
    });
    tab.addEventListener('keydown', function (e) {
      var idx = i;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') idx = (i + 1) % tabs.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') idx = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') idx = 0;
      else if (e.key === 'End') idx = tabs.length - 1;
      else return;
      e.preventDefault();
      activateTab(tabs[idx].dataset.tab, { focus: true, updateHash: true });
    });
  });

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('[data-tab-link]') : null;
    if (!link) return;
    e.preventDefault();
    var name = link.getAttribute('data-tab-link');
    activateTab(name, { updateHash: true, scroll: true });
  });

  window.addEventListener('hashchange', function () {
    var name = tabFromHash();
    if (name) activateTab(name, { updateHash: false, scroll: true });
  });

  var startTab = tabFromHash();
  if (startTab) activateTab(startTab, { updateHash: false, scroll: true });

  /* ------------------------------------------------------------------ */
  /* Transit card calculator                                             */
  /* ------------------------------------------------------------------ */

  var TR = {
    subway: 1550,
    bus: 1500,
    tmCard: 3000,
    climateCard: 3000,
    wowKiosk: 6000,
    wowOnline: 5500,
    wowTransfer: 500,
    arexDefault: 4750,
    sbDefault: 3000,
    passes: [[7, 20000], [5, 15000], [3, 10000], [2, 8000], [1, 5000]]
  };

  function climatePlan(days) {
    var dp = new Array(days + 1);
    dp[0] = { cost: 0, passes: [] };
    function better(a, b) {
      if (!b) return true;
      if (a.cost !== b.cost) return a.cost < b.cost;
      if (a.passes.length !== b.passes.length) return a.passes.length < b.passes.length;
      var as = a.passes.slice().sort(function (x, y) { return y - x; });
      var bs = b.passes.slice().sort(function (x, y) { return y - x; });
      for (var i = 0; i < as.length; i++) {
        if (as[i] !== bs[i]) return as[i] > bs[i];
      }
      return false;
    }
    for (var d = 1; d <= days; d++) {
      var best = null;
      for (var k = 0; k < TR.passes.length; k++) {
        var len = TR.passes[k][0], price = TR.passes[k][1];
        var prev = dp[Math.max(0, d - len)];
        var cand = { cost: prev.cost + price, passes: prev.passes.concat([len]) };
        if (better(cand, best)) best = cand;
      }
      dp[d] = best;
    }
    var passes = dp[days].passes.slice().sort(function (a, b) { return b - a; });
    var priceOf = { 1: 5000, 2: 8000, 3: 10000, 5: 15000, 7: 20000 };
    return {
      cost: dp[days].cost,
      passes: passes,
      coveredDays: passes.reduce(function (s, p) { return s + p; }, 0),
      desc: passes.map(function (p) { return p + '-day pass ' + fmtKRW(priceOf[p]); }).join(' + ')
    };
  }

  var transitForm = $('#transitForm');
  var transitOut = $('#transitResult');
  var daysInput = $('#days');
  var subwayInput = $('#subwayPerDay');
  var busInput = $('#busPerDay');
  var arexSelect = $('#arexMode');
  var arexFareRow = $('#arexFareRow');
  var arexFareInput = $('#arexFare');
  var sbRidesInput = $('#sbRides');
  var sbFareInput = $('#sbFare');
  var dayChips = $$('.day-chip');

  function readTransit() {
    var days = clampInt(daysInput.value, 1, 30, 3);
    var subwayPd = clampInt(subwayInput.value, 0, 20, 0);
    var busPd = clampInt(busInput.value, 0, 20, 0);
    var arexMode = arexSelect.value;
    var arexFare = clampInt(arexFareInput.value, 0, 20000, TR.arexDefault);
    var sbRidesRaw = clampInt(sbRidesInput.value, 0, 400, 0);
    var sbFare = clampInt(sbFareInput.value, 0, 20000, TR.sbDefault);
    var wowMode = ($('input[name="wow"]:checked') || {}).value || 'kiosk';
    var payMode = ($('input[name="pay"]:checked') || {}).value || 'cash';
    return {
      days: days, subwayPd: subwayPd, busPd: busPd,
      arexMode: arexMode, arexFare: arexFare,
      sbRidesRaw: sbRidesRaw, sbFare: sbFare,
      wowMode: wowMode, payMode: payMode
    };
  }

  function computeTransit(inp) {
    var days = inp.days;
    var subwayTotal = inp.subwayPd * days;
    var busTotal = inp.busPd * days;
    var sbRides = Math.min(inp.sbRidesRaw, subwayTotal);
    var coveredSubway = subwayTotal - sbRides;
    var seoulRideCost = coveredSubway * TR.subway + busTotal * TR.bus;
    var sbCost = sbRides * inp.sbFare;
    var arrival = inp.arexMode === 'arrival' || inp.arexMode === 'both';
    var departure = inp.arexMode === 'departure' || inp.arexMode === 'both';
    var arexArr = arrival ? inp.arexFare : 0;
    var arexDep = departure ? inp.arexFare : 0;

    var tmRides = seoulRideCost + sbCost + arexArr + arexDep;
    var tmTotal = TR.tmCard + tmRides;

    var plan = climatePlan(days);
    var climateTrips = plan.cost + sbCost + arexArr; // departure AREX covered by the pass on departure day
    var climateTotal = TR.climateCard + climateTrips;

    var wowCard = inp.wowMode === 'online' ? TR.wowOnline : TR.wowKiosk;
    var wowTransferFee = inp.payMode === 'foreign' ? TR.wowTransfer : 0;
    var wowRides = seoulRideCost + sbCost + arexArr + arexDep;
    var wowTotal = wowCard + wowTransferFee + wowRides;

    return {
      inp: inp, days: days, subwayTotal: subwayTotal, busTotal: busTotal,
      coveredSubway: coveredSubway, sbRides: sbRides, sbCost: sbCost,
      seoulRideCost: seoulRideCost, arexArr: arexArr, arexDep: arexDep,
      tmRides: tmRides, tmTotal: tmTotal,
      plan: plan, climateTrips: climateTrips, climateTotal: climateTotal,
      wowCard: wowCard, wowTransferFee: wowTransferFee, wowRides: wowRides, wowTotal: wowTotal
    };
  }

  function rideLines(c) {
    var lines = [];
    if (c.coveredSubway > 0) {
      lines.push({ label: 'Subway rides (' + fmtNum(c.coveredSubway) + ' \u00D7 ' + fmtKRW(TR.subway) + ')', value: fmtKRW(c.coveredSubway * TR.subway) });
    }
    if (c.busTotal > 0) {
      lines.push({ label: 'Seoul bus rides (' + fmtNum(c.busTotal) + ' \u00D7 ' + fmtKRW(TR.bus) + ')', value: fmtKRW(c.busTotal * TR.bus) });
    }
    if (c.sbRides > 0) {
      lines.push({ label: 'Shinbundang / GTX (' + fmtNum(c.sbRides) + ' \u00D7 ' + fmtKRW(c.inp.sbFare) + ')', value: fmtKRW(c.sbCost) });
    }
    if (c.arexArr > 0) {
      lines.push({ label: 'AREX airport \u2192 Seoul', value: fmtKRW(c.arexArr) });
    }
    if (c.arexDep > 0) {
      lines.push({ label: 'AREX Seoul \u2192 airport', value: fmtKRW(c.arexDep) });
    }
    if (!lines.length) {
      lines.push({ label: 'Rides', value: fmtKRW(0) });
    }
    return lines;
  }

  function optionHTML(o) {
    return '' +
      '<article class="option' + (o.best ? ' is-best' : '') + '">' +
        '<div class="option-head">' +
          '<div>' +
            '<div class="option-name"><h3>' + esc(o.name) + '</h3>' + (o.tag ? '<span class="tag' + (o.tagGold ? ' gold' : '') + '">' + esc(o.tag) + '</span>' : '') + '</div>' +
            '<p class="option-sub">' + esc(o.sub) + '</p>' +
          '</div>' +
          '<div class="option-total"><strong>' + fmtKRW(o.total) + '</strong><span>total incl. card fee</span></div>' +
        '</div>' +
        '<ul class="breakdown">' + o.lines.map(function (l) {
          return '<li' + (l.free ? ' class="is-free"' : '') + '><span>' + esc(l.label) + '</span><span>' + esc(l.value) + '</span></li>';
        }).join('') + '</ul>' +
        '<p class="option-alt">' + o.alt + '</p>' +
      '</article>';
  }

  function renderTransit() {
    var inp = readTransit();
    var c = computeTransit(inp);

    // Sync chip highlight
    dayChips.forEach(function (ch) {
      ch.classList.toggle('is-active', Number(ch.dataset.days) === c.days);
      ch.setAttribute('aria-pressed', Number(ch.dataset.days) === c.days ? 'true' : 'false');
    });

    var totalRidesPerDay = inp.subwayPd + inp.busPd;
    var options = {
      tmoney: {
        key: 'tmoney', name: 'T-money',
        sub: 'Pay per ride \u00B7 reloadable nationwide',
        total: c.tmTotal,
        lines: rideLines(c).concat([{ label: 'T-money card (one-time)', value: fmtKRW(TR.tmCard) }]),
        alt: 'Total without card fee: <strong>' + fmtKRW(c.tmRides) + '</strong> (if you already own a T-money card).'
      },
      climate: {
        key: 'climate', name: 'Climate Card short-term pass',
        sub: 'Unlimited Seoul subway + Seoul buses \u00B7 ' + c.plan.desc,
        total: c.climateTotal,
        lines: (function () {
          var lines = [{ label: 'Climate Card pass: ' + c.plan.desc, value: fmtKRW(c.plan.cost) }];
          if (c.sbRides > 0) lines.push({ label: 'Shinbundang / GTX \u2014 not covered (' + fmtNum(c.sbRides) + ' \u00D7 ' + fmtKRW(inp.sbFare) + ')', value: fmtKRW(c.sbCost) });
          if (c.arexArr > 0) lines.push({ label: 'AREX airport \u2192 Seoul \u2014 not covered (no boarding at ICN)', value: fmtKRW(c.arexArr) });
          if (c.arexDep > 0) lines.push({ label: 'AREX Seoul \u2192 airport \u2014 covered on day ' + c.days + ' by your pass', value: 'Free', free: true });
          lines.push({ label: 'Physical Climate Card (one-time)', value: fmtKRW(TR.climateCard) });
          return lines;
        })(),
        alt: 'Total without card fee: <strong>' + fmtKRW(c.climateTrips) + '</strong>' +
          (c.plan.coveredDays > c.days
            ? ' \u00B7 Your ' + c.plan.passes[0] + '-day pass covers ' + c.plan.coveredDays + ' days, so it runs past day ' + c.days + '.'
            : '')
      },
      wowpass: {
        key: 'wowpass', name: 'WOWPASS',
        sub: 'Prepaid card + separate T-money balance \u00B7 same fares as T-money',
        total: c.wowTotal,
        lines: (function () {
          var lines = rideLines(c);
          if (c.wowTransferFee > 0) lines.push({ label: 'App transfer to T-money balance (1 \u00D7 ' + fmtKRW(TR.wowTransfer) + ')', value: fmtKRW(c.wowTransferFee) });
          lines.push({ label: 'WOWPASS card fee (' + (inp.wowMode === 'online' ? 'pre-booked online' : 'kiosk') + ')', value: fmtKRW(c.wowCard) });
          return lines;
        })(),
        alt: 'Total without card fee: <strong>' + fmtKRW(c.wowTotal - c.wowCard) + '</strong> \u00B7 Top up the T-money balance separately \u2014 the shopping balance does not open subway gates.'
      }
    };

    var list = [options.tmoney, options.climate, options.wowpass];
    var payForeign = inp.payMode === 'foreign';
    var recKey;

    if (payForeign) {
      recKey = 'wowpass';
    } else {
      recKey = list.reduce(function (best, o) { return o.total < best.total ? o : best; }, list[0]).key;
    }

    list.forEach(function (o) { o.best = o.key === recKey; });

    var rec = options[recKey];
    var others = list.filter(function (o) { return o.key !== recKey; }).sort(function (a, b) { return a.total - b.total; });
    var next = others[0];
    var cheapestAny = list.slice().sort(function (a, b) { return a.total - b.total; })[0];

    var dayWord = c.days > 1 ? 'days' : 'day';
    var rideWord = totalRidesPerDay === 1 ? 'ride' : 'rides';
    var savings = next.total - rec.total;
    var reason, stats, pillText, recTag, recTagGold = false;

    if (payForeign) {
      pillText = 'Recommended \u00B7 no cash';
      recTag = 'Best without cash';
      recTagGold = true;
      reason = 'With no Korean cash, WOWPASS is the one card you can top up with a foreign card: move money to its T-money balance in the app (\u20A9500 per transfer) and tap to ride.';
      var diff = c.wowTotal - cheapestAny.total;
      stats = [
        { label: 'Estimated total', value: fmtKRW(c.wowTotal), sub: 'incl. card and 1 app transfer' },
        { label: 'Cash-free option', value: 'WOWPASS', sub: 'T-money top-ups are cash only' },
        { label: 'Extra vs ' + cheapestAny.name.split(' ')[0], value: (diff > 0 ? '+' : '') + fmtKRW(diff), sub: 'cost of skipping cash' }
      ];
    } else if (recKey === 'climate') {
      pillText = 'Recommended';
      recTag = 'Best value';
      reason = 'Unlimited Seoul subway and bus rides for ' + c.plan.desc + ' fits ' + totalRidesPerDay + ' ' + rideWord + ' a day over ' + c.days + ' ' + dayWord + ' \u2014 ' +
        (savings > 0
          ? 'it saves ' + fmtKRW(savings) + ' against the next-cheapest card, even after the \u20A93,000 physical card.'
          : 'it ties with ' + next.name + ' on price and keeps every ride prepaid.');
      stats = [
        { label: 'Estimated total', value: fmtKRW(rec.total), sub: 'incl. \u20A93,000 physical card' },
        { label: savings > 0 ? 'You save' : 'Tie', value: savings > 0 ? fmtKRW(savings) : fmtKRW(0), sub: 'vs ' + next.name },
        { label: 'Rides covered', value: 'Unlimited', sub: 'Seoul subway + Seoul buses' }
      ];
    } else if (recKey === 'tmoney') {
      pillText = 'Recommended';
      recTag = 'Best value';
      if (totalRidesPerDay === 0) {
        reason = 'No Seoul rides entered yet \u2014 add your subway and bus rides above. T-money is the simplest all-round card: one \u20A93,000 card, loaded with cash as you go.';
      } else if (savings > 0) {
        reason = 'At ' + totalRidesPerDay + ' ' + rideWord + ' a day, pay-as-you-go costs ' + fmtKRW(c.tmRides) + ' in fares and beats ' + next.name + ' by ' + fmtKRW(savings) + ' \u2014 and T-money also works outside Seoul, on taxis and in convenience stores.';
      } else {
        reason = 'Ties with ' + next.name + ' at ' + fmtKRW(rec.total) + ' \u2014 choose T-money for simplicity: it works nationwide and needs no registration.';
      }
      stats = [
        { label: 'Estimated total', value: fmtKRW(rec.total), sub: 'incl. \u20A93,000 T-money card' },
        { label: savings > 0 ? 'You save' : 'Tie', value: savings > 0 ? fmtKRW(savings) : fmtKRW(0), sub: 'vs ' + next.name },
        { label: 'Fares only', value: fmtKRW(c.tmRides), sub: 'without the card fee' }
      ];
    } else {
      pillText = 'Recommended';
      recTag = 'Best value';
      reason = 'WOWPASS is the cheapest option for this trip.';
      stats = [{ label: 'Estimated total', value: fmtKRW(rec.total), sub: 'incl. card fee' }];
    }

    // Cash-only warnings when the traveller has no Korean cash
    if (payForeign) {
      options.tmoney.alt += ' <strong>Heads-up:</strong> T-money top-ups are cash only.';
      options.climate.alt += ' <strong>Heads-up:</strong> station recharge kiosks take cash or a Korean-issued card.';
    }

    // Small data note if sbRidesRaw got capped
    var capNote = '';
    if (inp.sbRidesRaw > c.sbRides) {
      capNote = '<p class="hint" style="margin-top:2px;">Only ' + fmtNum(c.subwayTotal) + ' subway ride(s) are in your trip, so ' + fmtNum(c.sbRides) + ' Shinbundang / GTX ride(s) were counted.</p>';
    }

    transitOut.innerHTML = '' +
      '<section class="hero-result">' +
        '<div class="result-topline"><span class="pill"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>' + esc(pillText) + '</span><span class="result-kicker">Best card for your trip</span></div>' +
        '<h3>' + esc(rec.name) + '</h3>' +
        '<p class="result-reason">' + esc(reason) + '</p>' +
        '<div class="result-stats">' + stats.map(function (s) {
          return '<div class="result-stat"><span class="label">' + esc(s.label) + '</span><span class="value">' + esc(s.value) + '</span><span class="sub">' + esc(s.sub) + '</span></div>';
        }).join('') + '</div>' +
      '</section>' +
      '<div class="option-list">' +
        list.map(function (o) {
          var copy = Object.assign({}, o, o.best ? { tag: recTag, tagGold: recTagGold } : {});
          // Always show the recommendation tag only on the recommended card
          return optionHTML(copy);
        }).join('') +
      '</div>' +
      capNote;
  }

  if (transitForm) {
    transitForm.addEventListener('input', renderTransit);
    transitForm.addEventListener('change', function (e) {
      var t = e.target;
      if (t === daysInput) daysInput.value = clampInt(daysInput.value, 1, 30, 3);
      else if (t === subwayInput) subwayInput.value = clampInt(subwayInput.value, 0, 20, 0);
      else if (t === busInput) busInput.value = clampInt(busInput.value, 0, 20, 0);
      else if (t === arexFareInput) arexFareInput.value = clampInt(arexFareInput.value, 0, 20000, TR.arexDefault);
      else if (t === sbRidesInput) sbRidesInput.value = clampInt(sbRidesInput.value, 0, 400, 0);
      else if (t === sbFareInput) sbFareInput.value = clampInt(sbFareInput.value, 0, 20000, TR.sbDefault);
      renderTransit();
    });
    dayChips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        daysInput.value = ch.dataset.days;
        renderTransit();
      });
    });
    $('#transitReset').addEventListener('click', function () {
      daysInput.value = 3;
      subwayInput.value = 3;
      busInput.value = 1;
      arexSelect.value = 'both';
      arexFareInput.value = TR.arexDefault;
      sbRidesInput.value = 0;
      sbFareInput.value = TR.sbDefault;
      var payCash = $('input[name="pay"][value="cash"]');
      if (payCash) payCash.checked = true;
      var wowKiosk = $('input[name="wow"][value="kiosk"]');
      if (wowKiosk) wowKiosk.checked = true;
      syncTransitVisibility();
      renderTransit();
    });
  }

  function syncTransitVisibility() {
    if (!arexSelect) return;
    arexFareRow.hidden = arexSelect.value === 'none';
  }
  if (arexSelect) arexSelect.addEventListener('change', syncTransitVisibility);
  syncTransitVisibility();

  /* ------------------------------------------------------------------ */
  /* Tax refund calculator                                               */
  /* ------------------------------------------------------------------ */

  var CUR = {
    USD: { rate: 1335.11, dec: 2 },
    JPY: { rate: 8.2478, dec: 0 },
    EUR: { rate: 1428.57, dec: 2 },
    CNY: { rate: 199.32, dec: 2 },
    TWD: { rate: 40.365, dec: 0 },
    HKD: { rate: 170.39, dec: 2 },
    GBP: { rate: 1706.48, dec: 2 },
    AUD: { rate: 869.57, dec: 2 },
    CAD: { rate: 930.23, dec: 2 },
    SGD: { rate: 1027.75, dec: 2 },
    THB: { rate: 39.341, dec: 2 },
    VND: { rate: 0.05142, dec: 0 },
    PHP: { rate: 20.817, dec: 2 },
    MYR: { rate: 321.23, dec: 2 },
    IDR: { rate: 0.0724, dec: 0 }
  };

  var TAX = {
    min: 15000,
    immediateCap: 1000000,
    tripCap: 5000000,
    cityCap: 6000000
  };

  /* Global Tax Free refund table: [min, max, refund KRW] — one receipt, tax included */
  var BANDS = [
    [15000, 29999, 1000], [30000, 49999, 2000], [50000, 74999, 3000], [75000, 99999, 5000],
    [100000, 124999, 7000], [125000, 149999, 8000], [150000, 174999, 9000], [175000, 199999, 10000],
    [200000, 224999, 12000], [225000, 249999, 13000], [250000, 274999, 15000], [275000, 299999, 17000],
    [300000, 324999, 19000], [325000, 349999, 21000], [350000, 374999, 23000], [375000, 399999, 25000],
    [400000, 424999, 27000], [425000, 449999, 28000], [450000, 474999, 30000], [475000, 499999, 32000],
    [500000, 549999, 35000], [550000, 599999, 37000], [600000, 649999, 41000], [650000, 699999, 45000],
    [700000, 749999, 50000], [750000, 799999, 53000], [800000, 849999, 57000], [850000, 899999, 60000],
    [900000, 949999, 65000], [950000, 999999, 68000],
    [1000000, 1099999, 75000], [1100000, 1199999, 80000], [1200000, 1299999, 90000], [1300000, 1399999, 95000],
    [1400000, 1499999, 105000], [1500000, 1599999, 110000], [1600000, 1699999, 115000], [1700000, 1799999, 127000],
    [1800000, 1899999, 135000], [1900000, 1999999, 140000], [2000000, 2099999, 150000], [2100000, 2199999, 155000],
    [2200000, 2299999, 160000], [2300000, 2399999, 170000], [2400000, 2499999, 177000], [2500000, 2599999, 185000],
    [2600000, 2699999, 190000], [2700000, 2799999, 200000], [2800000, 2899999, 210000], [2900000, 2999999, 215000],
    [3000000, 3099999, 225000], [3100000, 3199999, 230000], [3200000, 3299999, 235000], [3300000, 3399999, 240000],
    [3400000, 3499999, 250000], [3500000, 3599999, 260000], [3600000, 3699999, 270000], [3700000, 3799999, 280000],
    [3800000, 3899999, 285000], [3900000, 3999999, 290000], [4000000, 4099999, 300000], [4100000, 4199999, 310000],
    [4200000, 4299999, 315000], [4300000, 4399999, 320000], [4400000, 4499999, 333000], [4500000, 4599999, 340000],
    [4600000, 4699999, 350000], [4700000, 4799999, 360000], [4800000, 4899999, 370000], [4900000, 4999999, 380000],
    [5000000, 5099999, 390000], [5100000, 5199999, 400000], [5200000, 5299999, 410000], [5300000, 5399999, 420000],
    [5400000, 5499999, 430000], [5500000, 5599999, 440000], [5600000, 5699999, 450000], [5700000, 5799999, 460000],
    [5800000, 5899999, 470000], [5900000, 5999999, 480000]
  ];

  function refundFor(price) {
    if (price < TAX.min) return { refund: 0, band: 'Under \u20A915,000' };
    if (price >= 6000000) {
      var vat = price / 11;
      var refund = Math.floor((vat * 0.9) / 100) * 100;
      return { refund: refund, band: '\u20A96,000,000+' };
    }
    for (var i = 0; i < BANDS.length; i++) {
      var b = BANDS[i];
      if (price >= b[0] && price <= b[1]) {
        return { refund: b[2], band: fmtKRW(b[0]) + '\u2013' + fmtKRW(b[1]) };
      }
    }
    return { refund: 0, band: '\u2014' };
  }

  function fmtMoney(amount, code) {
    var cfg = CUR[code] || { dec: 2 };
    var d = cfg.dec;
    try {
      return new Intl.NumberFormat('en-US', {
        style: 'currency', currency: code,
        minimumFractionDigits: d, maximumFractionDigits: d
      }).format(amount);
    } catch (e) {
      return code + ' ' + Number(amount).toFixed(d);
    }
  }

  function fmtRate(v) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return '';
    if (n >= 100) return n.toFixed(2);
    if (n >= 10) return n.toFixed(3);
    return n.toFixed(4);
  }

  var taxForm = $('#taxForm');
  var taxOut = $('#taxResult');
  var amountInput = $('#amount');
  var claimedField = $('#claimedField');
  var claimedInput = $('#claimed');
  var currencySelect = $('#currency');
  var rateInput = $('#rate');
  var ratePrefix = $('#ratePrefix');
  var rateSource = $('#rateSource');
  var refreshBtn = $('#refreshRate');
  var methodHint = $('#methodHint');
  var amountChips = $$('.amount-chip');

  function methodValue() {
    return ($('input[name="method"]:checked') || {}).value || 'immediate';
  }

  function readTax() {
    var amount = clampInt(amountInput.value, 0, 100000000, 0);
    var claimed = clampInt(claimedInput.value, 0, 10000000, 0);
    var code = currencySelect.value;
    var rate = clampNum(rateInput.value, 0.0001, 10000, CUR[code] ? CUR[code].rate : 1335.11);
    return { amount: amount, claimed: claimed, code: code, rate: rate, method: methodValue() };
  }

  function renderTax() {
    var inp = readTax();
    var price = inp.amount;
    var res = refundFor(price);
    var refund = res.refund;
    var pct = price > 0 ? (refund / price) * 100 : 0;
    var net = price - refund;
    var vatInside = price / 11;

    amountChips.forEach(function (ch) {
      var on = Number(ch.dataset.amount) === price;
      ch.classList.toggle('is-active', on);
      ch.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    ratePrefix.textContent = '1 ' + inp.code + ' = \u20A9';

    var method = inp.method;
    claimedField.hidden = method !== 'immediate';
    methodHint.textContent = method === 'immediate'
      ? 'Tax is taken off at the till. One purchase must be under \u20A91,000,000 and immediate refunds this trip can total \u20A95,000,000 at most.'
      : 'Get a refund slip and claim it at an airport kiosk or counter (no upper limit) or a city refund desk (one receipt up to \u20A96,000,000, card guarantee).';

    // Eligibility & status
    var statusType = 'ok';
    var statusTitle = '';
    var statusMsg = '';
    var receiptsOk = price >= TAX.min;
    var perOk = price < TAX.immediateCap;
    var tripTotal = inp.claimed + price;
    var tripOk = tripTotal <= TAX.tripCap;

    if (!receiptsOk) {
      statusType = 'bad';
      statusTitle = 'No refund \u2014 below the \u20A915,000 minimum';
      statusMsg = 'A receipt must be \u20A915,000 or more (tax included) to qualify. Two receipts from the same shop cannot be combined, so this purchase gets nothing back.';
    } else if (method === 'immediate') {
      if (!perOk) {
        statusType = 'warn';
        statusTitle = 'Too big for an immediate refund';
        statusMsg = 'One purchase must be under \u20A91,000,000 including tax (\u20A91,000,000 exactly does not qualify). Ask the shop for a refund slip and claim it at the airport kiosk or a city refund desk instead.';
      } else if (!tripOk) {
        statusType = 'warn';
        statusTitle = 'Over the \u20A95,000,000 trip cap';
        statusMsg = 'With ' + fmtKRW(inp.claimed) + ' already refunded at the till this trip, this purchase would bring your total to ' + fmtKRW(tripTotal) + '. Immediate refunds are capped at \u20A95,000,000 per trip \u2014 use the airport refund for this one.';
      } else {
        statusType = 'ok';
        statusTitle = 'Eligible for an immediate refund';
        statusMsg = 'At participating shops you pay ' + fmtKRW(net) + ' at the till. One purchase is under \u20A91,000,000 and your trip total stays at ' + fmtKRW(tripTotal) + ' of the \u20A95,000,000 cap.';
      }
    } else {
      if (price > TAX.cityCap) {
        statusType = 'ok';
        statusTitle = 'Claim it at the airport refund desk';
        statusMsg = 'Airport refunds have no upper limit. City refund desks (Myeongdong, Hongdae, etc.) only handle one receipt up to \u20A96,000,000 with a card guarantee.';
      } else {
        statusType = 'ok';
        statusTitle = 'Refund after departure \u2014 claim before you fly';
        statusMsg = 'Scan your passport and refund slips at an airport kiosk before check-in, then collect the refund after security. Goods must leave Korea within 3 months of purchase.';
      }
    }

    var capListHTML = '';
    if (method === 'immediate') {
      capListHTML = '' +
        '<ul class="cap-list">' +
          '<li><span>This receipt is under \u20A91,000,000 (tax included)</span><span class="cap-check' + (perOk ? '' : ' no') + '">' + fmtKRW(price) + ' ' + (perOk ? '\u2713' : '\u2717') + '</span></li>' +
          '<li><span>Immediate refunds this trip: ' + fmtKRW(inp.claimed) + ' + this purchase \u2264 \u20A95,000,000</span><span class="cap-check' + (tripOk ? '' : ' no') + '">' + fmtKRW(tripTotal) + ' ' + (tripOk ? '\u2713' : '\u2717') + '</span></li>' +
        '</ul>';
    }

    var currencyValue = refund / inp.rate;
    var netValue = net / inp.rate;
    var vatValue = vatInside / inp.rate;

    var reason = price <= 0
      ? 'Enter the total on one receipt to see your estimated refund.'
      : (refund > 0
          ? 'That is about ' + pct.toFixed(1) + '% of a ' + fmtKRW(price) + ' receipt, straight back off what you paid.'
          : 'Receipts under \u20A915,000 do not qualify for a VAT refund.');

    var rateNote = fmtRate(inp.rate);

    taxOut.innerHTML = '' +
      '<section class="hero-result">' +
        '<div class="result-topline"><span class="pill">Estimated refund</span><span class="result-kicker">Korea tourist VAT refund \u00B7 2026</span></div>' +
        '<h3>' + fmtKRW(refund) + '<small>\u2248 ' + fmtMoney(currencyValue, inp.code) + '</small></h3>' +
        '<p class="result-reason">' + esc(reason) + '</p>' +
        '<div class="result-stats">' +
          '<div class="result-stat"><span class="label">Refund rate</span><span class="value">' + pct.toFixed(1) + '%</span><span class="sub">of ' + fmtKRW(price) + '</span></div>' +
          '<div class="result-stat"><span class="label">You pay after refund</span><span class="value">' + fmtKRW(net) + '</span><span class="sub">\u2248 ' + fmtMoney(netValue, inp.code) + '</span></div>' +
          '<div class="result-stat"><span class="label">Refund band</span><span class="value" style="font-size:1.05rem;">' + esc(res.band) + '</span><span class="sub">Global Tax Free table</span></div>' +
        '</div>' +
      '</section>' +
      '<div class="status-box' + (statusType === 'ok' ? '' : ' ' + statusType) + '" role="status">' +
        '<span class="status-icon" aria-hidden="true">' +
          (statusType === 'ok'
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6M12 17h.01"/></svg>') +
        '</span>' +
        '<div><strong>' + esc(statusTitle) + '</strong><p>' + esc(statusMsg) + '</p></div>' +
      '</div>' +
      capListHTML +
      '<div class="stat-grid">' +
        '<div class="stat-card"><span class="label">Refund in ' + esc(inp.code) + '</span><span class="value">' + esc(fmtMoney(currencyValue, inp.code)) + '</span><span class="sub">1 ' + esc(inp.code) + ' = \u20A9' + esc(rateNote) + '</span></div>' +
        '<div class="stat-card"><span class="label">VAT inside the price</span><span class="value">' + fmtKRW(vatInside) + '</span><span class="sub">\u2248 ' + esc(fmtMoney(vatValue, inp.code)) + ' \u00B7 price \u00F7 11</span></div>' +
        '<div class="stat-card"><span class="label">Receipt total</span><span class="value">' + fmtKRW(price) + '</span><span class="sub">\u2248 ' + esc(fmtMoney(price / inp.rate, inp.code)) + '</span></div>' +
      '</div>';
  }

  function renderRefundTable() {
    var tbody = $('#refundTable tbody');
    if (!tbody) return;
    var html = '<tr><td>Under \u20A915,000</td><td>\u20A90</td><td>0%</td></tr>';
    for (var i = 0; i < BANDS.length; i++) {
      var b = BANDS[i];
      var loPct = (b[2] / b[0]) * 100;
      var hiPct = (b[2] / b[1]) * 100;
      html += '<tr><td>' + fmtKRW(b[0]) + ' \u2013 ' + fmtKRW(b[1]) + '</td><td>' + fmtKRW(b[2]) + '</td><td>' + hiPct.toFixed(1) + '\u2013' + loPct.toFixed(1) + '%</td></tr>';
    }
    html += '<tr><td>\u20A96,000,000 and up</td><td>90% of the VAT</td><td>\u2248 8.2%</td></tr>';
    tbody.innerHTML = html;
  }

  if (taxForm) {
    taxForm.addEventListener('input', renderTax);
    taxForm.addEventListener('change', function (e) {
      var t = e.target;
      if (t === amountInput) amountInput.value = clampInt(amountInput.value, 0, 100000000, 0);
      else if (t === claimedInput) claimedInput.value = clampInt(claimedInput.value, 0, 10000000, 0);
      else if (t === currencySelect) {
        var code = currencySelect.value;
        if (CUR[code]) {
          rateInput.value = fmtRate(CUR[code].rate);
          rateSource.textContent = 'Reference rate, 25 Dec 2026.';
        }
      } else if (t === rateInput) {
        rateInput.value = clampNum(rateInput.value, 0.0001, 10000, CUR[currencySelect.value] ? CUR[currencySelect.value].rate : 1335.11);
      }
      renderTax();
    });
    amountChips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        amountInput.value = ch.dataset.amount;
        renderTax();
      });
    });
    $('#taxReset').addEventListener('click', function () {
      amountInput.value = 100000;
      claimedInput.value = 0;
      currencySelect.value = 'USD';
      rateInput.value = fmtRate(CUR.USD.rate);
      rateSource.textContent = 'Reference rate, 25 Dec 2026.';
      var imm = $('input[name="method"][value="immediate"]');
      if (imm) imm.checked = true;
      renderTax();
    });
    if (refreshBtn) {
      refreshBtn.addEventListener('click', function () {
        var code = currencySelect.value;
        var oldText = refreshBtn.textContent;
        refreshBtn.disabled = true;
        refreshBtn.textContent = 'Fetching live rate\u2026';
        fetch('https://open.er-api.com/v6/latest/KRW', { cache: 'no-store' })
          .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
          .then(function (data) {
            var perWon = data && data.rates && data.rates[code];
            if (!perWon) throw new Error('No rate for ' + code);
            rateInput.value = fmtRate(1 / perWon);
            rateSource.textContent = 'Live rate from exchangerate-api.com \u00B7 updated ' + new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '.';
            refreshBtn.disabled = false;
            refreshBtn.textContent = 'Refresh live rate';
            renderTax();
          })
          .catch(function () {
            rateSource.textContent = 'Couldn\u2019t fetch a live rate \u2014 using the built-in 25 Dec 2026 reference rate.';
            refreshBtn.disabled = false;
            refreshBtn.textContent = oldText;
          });
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */

  renderRefundTable();
  if (transitForm) renderTransit();
  if (taxForm) renderTax();
})();
