/* Korea Travel Tools — KTX Route Fare & Travel Time Calculator
   Data: Korail KTX fare table effective 1 September 2026 and KTX timetable
   (2026-11-01), cross-checked 27 December 2026. One-way adult fares, KRW. */

(function () {
  "use strict";

  var SEOUL_AREA = ["Seoul", "Yongsan", "Suseo", "Cheongnyangni"];

  var STATIONS = {
    Seoul: { en: "Seoul", kr: "서울역" },
    Yongsan: { en: "Yongsan", kr: "용산역" },
    Suseo: { en: "Suseo (Gangnam)", kr: "수서역" },
    Cheongnyangni: { en: "Cheongnyangni", kr: "청량리역" },
    Daejeon: { en: "Daejeon", kr: "대전역" },
    Dongdaegu: { en: "Dongdaegu (Daegu)", kr: "동대구역" },
    Singyeongju: { en: "Singyeongju (Gyeongju)", kr: "신경주역" },
    Ulsan: { en: "Ulsan", kr: "울산역" },
    Busan: { en: "Busan", kr: "부산역" },
    Pohang: { en: "Pohang", kr: "포항역" },
    Gangneung: { en: "Gangneung", kr: "강릉역" },
    Jinju: { en: "Jinju", kr: "진주역" },
    Masan: { en: "Masan", kr: "마산역" },
    Jeonju: { en: "Jeonju", kr: "전주역" },
    YeosuExpo: { en: "Yeosu-Expo", kr: "여수엑스포역" },
    GwangjuSongjeong: { en: "Gwangju Songjeong", kr: "광주송정역" },
    Iksan: { en: "Iksan", kr: "익산역" },
    Mokpo: { en: "Mokpo", kr: "목포역" },
    Suncheon: { en: "Suncheon", kr: "순천역" },
    Andong: { en: "Andong", kr: "안동역" }
  };

  /* std / first = adult one-way fare in won; fast = fastest scheduled time in
     minutes; typical = median time where measured (Korail timetable Sep–Dec 2026);
     superior = the top class on that line is "superior" (우등실), not first (특실). */
  var ROUTES = [
    // ---- From Seoul Station ----
    { from: "Seoul", to: "Daejeon", std: 21600, first: 31300, fast: 54 },
    { from: "Seoul", to: "Dongdaegu", std: 39000, first: 56600, fast: 98, typical: 115 },
    { from: "Seoul", to: "Singyeongju", std: 44500, first: 64500, fast: 118 },
    { from: "Seoul", to: "Ulsan", std: 48400, first: 70200, fast: 129 },
    { from: "Seoul", to: "Busan", std: 54400, first: 78900, fast: 138, typical: 164 },
    { from: "Seoul", to: "Pohang", std: 48800, first: 70800, fast: 135 },
    { from: "Seoul", to: "Gangneung", std: 27600, first: 33100, fast: 111, superior: true },
    { from: "Seoul", to: "Jinju", std: 53100, first: 77000, fast: 202 },
    { from: "Seoul", to: "Masan", std: 48600, first: 70500, fast: 177 },
    { from: "Seoul", to: "Jeonju", std: 31900, first: 46300, fast: 102 },
    { from: "Seoul", to: "YeosuExpo", std: 45700, first: 66300, fast: 183 },
    { from: "Seoul", to: "GwangjuSongjeong", std: 42400, first: 61500, fast: 123 },
    // ---- From Yongsan (Honam / Jeolla lines) ----
    { from: "Yongsan", to: "Iksan", std: 29300, first: 42500, fast: 67 },
    { from: "Yongsan", to: "Jeonju", std: 31600, first: 45800, fast: 88 },
    { from: "Yongsan", to: "GwangjuSongjeong", std: 42000, first: 60900, fast: 96, typical: 121 },
    { from: "Yongsan", to: "Mokpo", std: 48000, first: 69600, fast: 142 },
    { from: "Yongsan", to: "Suncheon", std: 42300, first: 61300, fast: 151 },
    { from: "Yongsan", to: "YeosuExpo", std: 45400, first: 65800, fast: 168 },
    // ---- From Suseo (former SRT, now KTX) ----
    { from: "Suseo", to: "Daejeon", std: 20100, first: 29100, fast: 47 },
    { from: "Suseo", to: "Dongdaegu", std: 37500, first: 54400, fast: 89 },
    { from: "Suseo", to: "Ulsan", std: 47000, first: 68200, fast: 121 },
    { from: "Suseo", to: "Busan", std: 52900, first: 76700, fast: 131 },
    { from: "Suseo", to: "Pohang", std: 47400, first: 68700, fast: 138 },
    { from: "Suseo", to: "Jinju", std: 51500, first: 74700, fast: 204 },
    { from: "Suseo", to: "Masan", std: 47200, first: 68400, fast: 178 },
    { from: "Suseo", to: "Jeonju", std: 30400, first: 44100, fast: 101 },
    { from: "Suseo", to: "GwangjuSongjeong", std: 40900, first: 59300, fast: 96 },
    { from: "Suseo", to: "Mokpo", std: 46800, first: 67900, fast: 140 },
    { from: "Suseo", to: "Suncheon", std: 41200, first: 59700, fast: 159 },
    { from: "Suseo", to: "YeosuExpo", std: 44200, first: 64100, fast: 183 },
    // ---- From Cheongnyangni (Gangneung / Jungang lines) ----
    { from: "Cheongnyangni", to: "Gangneung", std: 26000, first: 31200, fast: 87, superior: true },
    { from: "Cheongnyangni", to: "Andong", std: 27700, first: 33200, fast: 110, superior: true }
  ];

  // Every route is sold in both directions at the same fare.
  var ALL = [];
  ROUTES.forEach(function (r) {
    ALL.push({ from: r.from, to: r.to, std: r.std, first: r.first, fast: r.fast, typical: r.typical || null, superior: !!r.superior });
    ALL.push({ from: r.to, to: r.from, std: r.std, first: r.first, fast: r.fast, typical: r.typical || null, superior: !!r.superior });
  });

  function findRoute(from, to) {
    for (var i = 0; i < ALL.length; i++) {
      if (ALL[i].from === from && ALL[i].to === to) return ALL[i];
    }
    return null;
  }

  function destinationsFrom(from) {
    var out = [];
    ALL.forEach(function (r) { if (r.from === from) out.push(r.to); });
    out.sort(function (a, b) { return label(a).localeCompare(label(b)); });
    return out;
  }

  function originsList() {
    var seen = {};
    ALL.forEach(function (r) { seen[r.from] = true; });
    var seoul = SEOUL_AREA.filter(function (s) { return seen[s]; });
    var rest = Object.keys(seen).filter(function (s) { return SEOUL_AREA.indexOf(s) === -1; });
    rest.sort(function (a, b) { return label(a).localeCompare(label(b)); });
    return seoul.concat(rest);
  }

  function label(key) { return STATIONS[key] ? STATIONS[key].en : key; }
  function kr(key) { return STATIONS[key] ? STATIONS[key].kr : ""; }

  function fmtWon(n) {
    return "₩" + Math.round(n).toLocaleString("en-US");
  }

  function fmtDur(min) {
    if (min == null) return "—";
    var h = Math.floor(min / 60), m = min % 60;
    if (h === 0) return m + " min";
    return h + "h" + (m ? " " + m + "m" : "");
  }

  function round100(n) { return Math.round(n / 100) * 100; }

  // ---------- DOM ----------
  var fromSel = document.getElementById("fromStation");
  var toSel = document.getElementById("toStation");
  var adultsIn = document.getElementById("adults");
  var childrenIn = document.getElementById("children");
  var swapBtn = document.getElementById("swapBtn");
  var resetBtn = document.getElementById("ktxReset");
  var heroEl = document.getElementById("ktxHero");
  var altEl = document.getElementById("ktxAlt");
  var breakdownEl = document.getElementById("ktxBreakdown");
  var passBody = document.getElementById("passBody");
  var passNote = document.getElementById("passNote");
  var refDayInputs = document.getElementsByName("refDay");
  var refWhen = document.getElementById("refWhen");
  var refundOut = document.getElementById("refundOut");
  var refundRows = document.getElementById("refundRows");
  var firstSegLabel = document.getElementById("firstSegLabel");
  var classHint = document.getElementById("classHint");
  var glanceBody = document.getElementById("glanceBody");

  function getVal(name) {
    var els = document.getElementsByName(name);
    for (var i = 0; i < els.length; i++) if (els[i].checked) return els[i].value;
    return "";
  }

  function setVal(name, value) {
    var els = document.getElementsByName(name);
    for (var i = 0; i < els.length; i++) els[i].checked = (els[i].value === value);
  }

  function fillOrigins() {
    var origins = originsList();
    var html = "";
    var seoul = origins.filter(function (s) { return SEOUL_AREA.indexOf(s) !== -1; });
    var rest = origins.filter(function (s) { return SEOUL_AREA.indexOf(s) === -1; });
    html += '<optgroup label="Seoul departure stations">';
    seoul.forEach(function (s) { html += '<option value="' + s + '">' + label(s) + " (" + kr(s) + ")</option>"; });
    html += "</optgroup>";
    html += '<optgroup label="Other cities">';
    rest.forEach(function (s) { html += '<option value="' + s + '">' + label(s) + " (" + kr(s) + ")</option>"; });
    html += "</optgroup>";
    fromSel.innerHTML = html;
  }

  function fillDestinations(keepTo) {
    var from = fromSel.value;
    var dests = destinationsFrom(from);
    var html = "";
    var seoul = dests.filter(function (s) { return SEOUL_AREA.indexOf(s) !== -1; });
    var rest = dests.filter(function (s) { return SEOUL_AREA.indexOf(s) === -1; });
    if (seoul.length) {
      html += '<optgroup label="Seoul area">';
      seoul.forEach(function (s) { html += '<option value="' + s + '">' + label(s) + " (" + kr(s) + ")</option>"; });
      html += "</optgroup>";
    }
    if (rest.length) {
      html += '<optgroup label="Destinations">';
      rest.forEach(function (s) { html += '<option value="' + s + '">' + label(s) + " (" + kr(s) + ")</option>"; });
      html += "</optgroup>";
    }
    toSel.innerHTML = html;
    if (keepTo && dests.indexOf(keepTo) !== -1) {
      toSel.value = keepTo;
    } else if (from === "Seoul") {
      toSel.value = dests.indexOf("Busan") !== -1 ? "Busan" : dests[0];
    } else if (from === "Yongsan") {
      toSel.value = dests.indexOf("GwangjuSongjeong") !== -1 ? "GwangjuSongjeong" : dests[0];
    } else if (from === "Suseo") {
      toSel.value = dests.indexOf("Busan") !== -1 ? "Busan" : dests[0];
    } else if (from === "Cheongnyangni") {
      toSel.value = dests.indexOf("Gangneung") !== -1 ? "Gangneung" : dests[0];
    } else if (dests.indexOf("Seoul") !== -1) {
      toSel.value = "Seoul";
    } else {
      toSel.value = dests[0];
    }
  }

  function clampInt(input, min, max, fallback) {
    var v = parseInt(input.value, 10);
    if (isNaN(v)) v = fallback;
    if (v < min) v = min;
    if (v > max) v = max;
    return v;
  }

  // ---------- Fare math ----------
  function computeState() {
    var route = findRoute(fromSel.value, toSel.value);
    var adults = clampInt(adultsIn, 1, 9, 1);
    var children = clampInt(childrenIn, 0, 9, 0);
    var cls = getVal("cls") === "first" ? "first" : "std";
    var trip = getVal("trip") === "round" ? "round" : "one";
    return { route: route, adults: adults, children: children, cls: cls, trip: trip };
  }

  function fareFor(route, cls) {
    return cls === "first" ? route.first : route.std;
  }

  function partyTotal(st) {
    var fare = fareFor(st.route, st.cls);
    var childFare = round100(fare * 0.5);
    var oneWay = st.adults * fare + st.children * childFare;
    return st.trip === "round" ? oneWay * 2 : oneWay;
  }

  // ---------- Render ----------
  function renderHero(st) {
    var r = st.route;
    if (!r) { heroEl.innerHTML = ""; return; }
    var fare = fareFor(r, st.cls);
    var otherFare = st.cls === "first" ? r.std : r.first;
    var diff = Math.abs(r.first - r.std);
    var total = partyTotal(st);
    var clsName = st.cls === "first" ? (r.superior ? "Superior class" : "First class") : "Standard class";
    var otherName = st.cls === "first" ? "Standard class" : (r.superior ? "Superior class" : "First class");
    var paxParts = [];
    paxParts.push(st.adults + (st.adults === 1 ? " adult" : " adults"));
    if (st.children > 0) paxParts.push(st.children + (st.children === 1 ? " child" : " children"));
    var perText = (st.adults === 1 && st.children === 0 && st.trip === "one")
      ? "per adult, one way"
      : "total for " + paxParts.join(" + ") + " · " + clsName.toLowerCase() + " · " + (st.trip === "round" ? "round trip" : "one way");
    var typicalSub = r.typical ? "Typical train " + fmtDur(r.typical) : "Stopping trains take longer";
    var roundPerAdult = r.std * 2;
    var reason = "Korail's fare table in force since 1 September 2026 (KTX and SRT merged into one network; fares fell about 10%). " +
      (r.superior ? "This line's top class is Superior (우등실), not First (특실). " : "") +
      "Some trains on the same route are cheaper and slower (for example Seoul–Busan via Suwon or Gupo costs ₩48,000–₩49,300 and takes up to 3h 21m).";

    heroEl.innerHTML =
      '<div class="hero-result ktx-hero-result">' +
        '<div class="result-topline">' +
          '<span class="pill">2026 fare</span>' +
          '<span class="result-kicker">Korail KTX fare table · 1 Sep 2026</span>' +
        "</div>" +
        '<h3 class="result-route"><span>' + label(r.from) + '</span> <span class="arr">→</span> <span>' + label(r.to) + '</span> <span class="kr">' + kr(r.from) + " → " + kr(r.to) + "</span></h3>" +
        '<div class="fare-line"><span class="fare-big">' + fmtWon(total) + '</span><span class="fare-per">' + perText + "</span></div>" +
        '<div class="result-stats four">' +
          '<div class="result-stat"><span class="label">Adult, one way</span><span class="value">' + fmtWon(fare) + '</span><span class="sub">' + clsName + "</span></div>" +
          '<div class="result-stat"><span class="label">Fastest train</span><span class="value">' + fmtDur(r.fast) + '</span><span class="sub">' + typicalSub + "</span></div>" +
          '<div class="result-stat"><span class="label">' + otherName + '</span><span class="value">' + fmtWon(otherFare) + '</span><span class="sub">' + (st.cls === "first" ? "−" : "+") + fmtWon(diff) + " per adult</span></div>" +
          '<div class="result-stat"><span class="label">Round trip</span><span class="value">' + fmtWon(roundPerAdult) + '</span><span class="sub">per adult · standard</span></div>' +
        "</div>" +
        '<p class="result-reason">' + reason + "</p>" +
      "</div>";
  }

  function renderAlt(st) {
    var r = st.route;
    if (!r) { altEl.innerHTML = ""; return; }
    var curIsSeoulOrigin = SEOUL_AREA.indexOf(r.from) !== -1;
    var cands = ALL.filter(function (x) {
      if (curIsSeoulOrigin) return x.to === r.to && x.from !== r.from && SEOUL_AREA.indexOf(x.from) !== -1;
      return x.from === r.from && x.to !== r.to && SEOUL_AREA.indexOf(x.to) !== -1;
    });
    if (!cands.length) { altEl.innerHTML = ""; return; }

    // Cheapest alternative
    cands.sort(function (a, b) { return a.std - b.std; });
    var alt = cands[0];
    if (alt.std === r.std && alt.from === r.from) { altEl.innerHTML = ""; return; }

    var cheaper = alt.std < r.std;
    var diff = Math.abs(alt.std - r.std);
    var altStationKey = curIsSeoulOrigin ? alt.from : alt.to;
    var altStation = label(altStationKey);
    var classWord = alt.superior ? "superior" : "first";
    var line;
    if (cheaper) {
      line = curIsSeoulOrigin
        ? "From <strong>" + altStation + "</strong> the same trip is <strong>" + fmtWon(alt.std) + "</strong> — save <strong>" + fmtWon(diff) + " per adult</strong> (" + classWord + " " + fmtWon(alt.first) + "), fastest " + fmtDur(alt.fast) + "."
        : "Arriving at <strong>" + altStation + "</strong> instead costs <strong>" + fmtWon(alt.std) + "</strong> — save <strong>" + fmtWon(diff) + " per adult</strong> (" + classWord + " " + fmtWon(alt.first) + "), fastest " + fmtDur(alt.fast) + ".";
    } else {
      line = curIsSeoulOrigin
        ? "This is already the cheapest departure station for this destination among Seoul's stations. Leaving from <strong>" + altStation + "</strong> costs " + fmtWon(alt.std) + " (" + fmtWon(diff) + " more per adult), fastest " + fmtDur(alt.fast) + "."
        : "This is already the cheapest arrival station in Seoul for this route. Arriving at <strong>" + altStation + "</strong> costs " + fmtWon(alt.std) + " (" + fmtWon(diff) + " more per adult), fastest " + fmtDur(alt.fast) + ".";
    }
    var extra = "";
    if (cands.length > 1) {
      var more = cands.filter(function (c) { return c !== alt; }).map(function (c) {
        return (curIsSeoulOrigin ? "from " : "to ") + label(curIsSeoulOrigin ? c.from : c.to) + " " + fmtWon(c.std);
      });
      extra = " Also: " + more.join(", ") + ".";
    }
    var labelText = curIsSeoulOrigin ? "Alternative departure station" : "Alternative arrival station";
    var btnText = "Switch to " + label(alt.from) + " → " + label(alt.to);
    altEl.innerHTML =
      '<div class="option alt-option">' +
        '<div class="alt-head"><span class="tag gold">' + labelText + '</span><h3>' + (cheaper ? "Save " + fmtWon(diff) + " per adult" : "Already the cheapest station") + "</h3></div>" +
        '<p class="alt-body">' + line + extra + "</p>" +
        '<div class="alt-actions"><button type="button" class="alt-btn" data-from="' + alt.from + '" data-to="' + alt.to + '">' + btnText + "</button></div>" +
        '<p class="alt-body">' + (curIsSeoulOrigin
          ? "Seoul has five KTX stations. Since 1 September 2026 the former SRT trains from Suseo run as KTX, sold on the same korail.com English site and KORAIL+ app."
          : "All Seoul-area stations are sold on the same korail.com English site.") + "</p>" +
      "</div>";
    var btn = altEl.querySelector(".alt-btn");
    if (btn) {
      btn.addEventListener("click", function () {
        fromSel.value = btn.getAttribute("data-from");
        fillDestinations(btn.getAttribute("data-to"));
        render();
      });
    }
  }

  function renderBreakdown(st) {
    var r = st.route;
    if (!r) { breakdownEl.innerHTML = ""; return; }
    var fare = fareFor(r, st.cls);
    var childFare = round100(fare * 0.5);
    var oneWay = st.adults * fare + st.children * childFare;
    var total = st.trip === "round" ? oneWay * 2 : oneWay;
    var clsName = st.cls === "first" ? (r.superior ? "Superior" : "First") : "Standard";
    var rows = "";
    rows += "<li><span>Adults × " + st.adults + " — " + fmtWon(fare) + " each, one way</span><span>" + fmtWon(st.adults * fare) + "</span></li>";
    if (st.children > 0) {
      rows += "<li><span>Children 6–12 × " + st.children + " — 50% (" + fmtWon(childFare) + " each)</span><span>" + fmtWon(st.children * childFare) + "</span></li>";
    }
    if (st.trip === "round") {
      rows += "<li><span>Round trip — same fare both ways</span><span>" + fmtWon(oneWay) + " × 2</span></li>";
    }
    var notes = [];
    notes.push("Children under 6 ride free without a seat (two per adult); the 50% child fare is Korail's standard child rate for ages 6–12.");
    notes.push("No early-bird pricing: the KTX fare is fixed. Limited online-special (10–30%) and youth discount seats exist, and sell out first.");
    notes.push("Korail has no Korean-phone requirement on its English site: you book as a non-member with an email address and a 6–13 digit numeric password.");
    if (r.superior) notes.push("On this line the top class is Superior (우등실), which is priced like first class.");
    notes.push("Not included: Korail mileage, discounts, or the KORAIL PASS. Fares change — the fare shown on the booking screen is final.");

    breakdownEl.innerHTML =
      '<div class="option">' +
        '<div class="option-head">' +
          '<div class="option-name"><h3>Fare breakdown</h3><span class="tag">' + clsName + " · " + (st.trip === "round" ? "round trip" : "one way") + "</span></div>" +
          '<div class="option-total"><strong>' + fmtWon(total) + "</strong><span>total</span></div>" +
        "</div>" +
        '<ul class="breakdown">' + rows + "</ul>" +
        '<ul class="ktx-note-list">' + notes.map(function (n) { return "<li><span>" + n + "</span></li>"; }).join("") + "</ul>" +
      "</div>";
  }

  function renderPass(st) {
    var r = st.route;
    if (!r) return;
    var passes = [
      { days: 2, price: 131000 },
      { days: 3, price: 186000 },
      { days: 4, price: 234000 },
      { days: 5, price: 275000 }
    ];
    var dayValue = r.std * (st.trip === "round" ? 2 : 1); // per adult, standard class
    var bestSavings = 0, bestDays = 0;
    var calc = passes.map(function (p) {
      var perDay = p.price / p.days;
      var savings = dayValue - perDay;
      if (savings > bestSavings) { bestSavings = savings; bestDays = p.days; }
      return { days: p.days, price: p.price, perDay: perDay, savings: savings, totalSave: savings * p.days };
    });

    var html = "";
    calc.forEach(function (c) {
      var pays = c.savings > 0;
      var verdict = pays
        ? '<span class="pass-verdict yes">Pays off</span>'
        : '<span class="pass-verdict no">Not worth it</span>';
      var note = pays
        ? "saves " + fmtWon(c.totalSave) + " over " + c.days + " days"
        : fmtWon(-c.savings) + " short per day";
      html += '<tr' + (pays && c.days === bestDays ? ' class="is-best"' : "") + ">" +
        "<td><strong>" + c.days + "-day select pass</strong></td>" +
        '<td class="num" data-per="' + fmtWon(c.perDay) + ' / day">' + fmtWon(c.price) + "</td>" +
        '<td class="num">' + fmtWon(c.perDay) + "</td>" +
        '<td class="num">' + note + "</td>" +
        "<td>" + verdict + "</td>" +
        "</tr>";
    });
    passBody.innerHTML = html;
    passNote.innerHTML = "<strong>Your trip is worth " + fmtWon(dayValue) + " per adult per travel day</strong> (" +
      (st.trip === "round" ? "round trip" : "one way") + ", standard class). A pass pays off only if <em>every</em> travel day you pick costs at least what one day of the pass costs (see the per-day column). " +
      "Seats are not included: reserve up to two rides per day, free, from 07:00 two months ahead. Subways, AREX and first class are not covered (first class costs extra).";
  }

  // ---------- Refund calculator ----------
  var REFUND_RATES = {
    weekday: { d2: 0, d1: 0, d3h: 0, l3h: 0.05, a20: 0.15, a60: 0.40, aarr: 0.70, after: 1 },
    weekend: { d2: 400, d1: 0.05, d3h: 0.10, l3h: 0.20, a20: 0.30, a60: 0.40, aarr: 0.70, after: 1 }
  };

  var REFUND_LABELS = {
    d2: "2 or more days before departure",
    d1: "The day before",
    d3h: "On departure day, more than 3 hours before",
    l3h: "Within 3 hours of departure",
    a20: "After departure, within 20 minutes",
    a60: "20–60 minutes after departure",
    aarr: "60+ minutes after departure, before arrival",
    after: "After the train arrives"
  };

  function feeFor(dayType, when, amount) {
    var rule = REFUND_RATES[dayType][when];
    if (rule === 0) return { fee: 0, pct: 0 };
    if (rule === 400) return { fee: Math.min(400, amount), pct: null };
    if (rule === 1) return { fee: amount, pct: 100 };
    var fee = Math.max(400, Math.round(amount * rule));
    if (fee > amount) fee = amount;
    return { fee: fee, pct: Math.round(rule * 100) };
  }

  function renderRefund(st) {
    var r = st.route;
    if (!r) return;
    var dayType = getVal("refDay") === "weekend" ? "weekend" : "weekday";
    var when = refWhen.value;
    var fare = fareFor(r, st.cls);
    var childFare = round100(fare * 0.5);
    var ticketAmt = st.adults * fare + st.children * childFare; // one-way ticket(s)
    var clsName = st.cls === "first" ? (r.superior ? "superior" : "first") : "standard";

    var res = feeFor(dayType, when, ticketAmt);
    var refund = ticketAmt - res.fee;
    var feeLabel = res.pct === null ? "minimum fee" : res.pct + "%";
    var boxClass = res.fee === 0 ? "" : (res.pct === 100 ? " bad" : " warn");
    var title, desc;

    if (res.fee === 0) {
      title = "Free cancellation — you get " + fmtWon(ticketAmt) + " back";
      desc = "A " + (dayType === "weekend" ? "Friday–Sunday / public-holiday" : "Monday–Thursday") + " train cancelled " + REFUND_LABELS[when].toLowerCase() + " carries no fee.";
    } else if (res.pct === 100) {
      title = "No refund — the fee is 100% (" + fmtWon(ticketAmt) + ")";
      desc = "Once the train has reached its destination, the ticket has no refund value.";
    } else {
      title = "Fee " + fmtWon(res.fee) + " (" + feeLabel + ") — you get " + fmtWon(refund) + " back";
      desc = (dayType === "weekend" ? "Friday–Sunday or public-holiday train" : "Monday–Thursday train") + ", cancelled " + REFUND_LABELS[when].toLowerCase() +
        ". Calculated on one-way " + clsName + " tickets for your party (" + fmtWon(ticketAmt) + ")" +
        (st.trip === "round" ? "; a round trip has two tickets, so apply this per leg." : ".") +
        (when === "a20" || when === "a60" || when === "aarr" ? " After departure, refunds are handled at a station ticket counter only." : "");
    }

    refundOut.innerHTML =
      '<div class="status-box' + boxClass + '">' +
        '<span class="status-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>' +
        "<div><strong>" + title + "</strong><p>" + desc + "</p></div>" +
      "</div>";

    var rows = "";
    Object.keys(REFUND_RATES[dayType]).forEach(function (key) {
      var res2 = feeFor(dayType, key, ticketAmt);
      var rateLabel = res2.pct === null ? "₩400 min" : res2.pct + "%";
      if (res2.pct === 0) rateLabel = "Free";
      if (res2.pct === 100) rateLabel = "100%";
      rows += '<li' + (key === when ? ' class="is-current"' : "") + "><span>" + REFUND_LABELS[key] + "</span><span><strong>" +
        (res2.fee === 0 ? "₩0" : (res2.fee >= ticketAmt ? fmtWon(ticketAmt) : fmtWon(res2.fee))) +
        "</strong> (" + rateLabel + ")</span></li>";
    });
    refundRows.innerHTML = rows;
  }

  function renderGlance() {
    var html = "";
    ROUTES.forEach(function (r) {
      html += "<tr>" +
        "<td>" + label(r.from) + " → " + label(r.to) + "</td>" +
        '<td class="num">' + fmtWon(r.std) + "</td>" +
        '<td class="num">' + fmtWon(r.first) + " <span style=\"color:var(--muted)\">(" + (r.superior ? "Superior" : "First") + ")</span></td>" +
        '<td class="num">' + fmtDur(r.fast) + "</td>" +
        "</tr>";
    });
    if (glanceBody) glanceBody.innerHTML = html;
  }

  function renderClassUi(st) {
    var r = st.route;
    if (!r) return;
    if (r.superior) {
      firstSegLabel.innerHTML = "Superior class<small>우등실</small>";
      classHint.textContent = "This line (KTX-Eum / Jungang) has no first class — the top class is Superior (우등실).";
    } else {
      firstSegLabel.innerHTML = "First class<small>특실</small>";
      classHint.textContent = "First class is " + fmtWon(r.first - r.std) + " more per adult on this route (" + fmtWon(r.first) + " vs " + fmtWon(r.std) + "): wider seat, more legroom.";
    }
  }

  function render() {
    var st = computeState();
    if (!st.route) return;
    renderClassUi(st);
    renderHero(st);
    renderAlt(st);
    renderBreakdown(st);
    renderPass(st);
    renderRefund(st);
  }

  function init() {
    fillOrigins();
    fromSel.value = "Seoul";
    fillDestinations("Busan");
    renderGlance();
    if (refWhen && !refWhen.value) refWhen.value = "l3h";

    fromSel.addEventListener("change", function () {
      fillDestinations(null);
      render();
    });
    toSel.addEventListener("change", render);
    [adultsIn, childrenIn].forEach(function (el) {
      el.addEventListener("input", render);
      el.addEventListener("blur", function () {
        el.value = clampInt(el, el === adultsIn ? 1 : 0, 9, el === adultsIn ? 1 : 0);
        render();
      });
    });
    document.querySelectorAll('input[name="cls"]').forEach(function (el) { el.addEventListener("change", render); });
    document.querySelectorAll('input[name="trip"]').forEach(function (el) { el.addEventListener("change", render); });
    refDayInputs.forEach(function (el) { el.addEventListener("change", render); });
    refWhen.addEventListener("change", render);

    swapBtn.addEventListener("click", function () {
      var a = fromSel.value, b = toSel.value;
      fromSel.value = b;
      fillDestinations(a);
      render();
    });

    document.querySelectorAll(".quick-routes .chip").forEach(function (chip) {
      chip.addEventListener("click", function () {
        fromSel.value = chip.getAttribute("data-from");
        fillDestinations(chip.getAttribute("data-to"));
        document.querySelectorAll(".quick-routes .chip").forEach(function (c) { c.classList.remove("is-active"); });
        chip.classList.add("is-active");
        render();
      });
    });

    resetBtn.addEventListener("click", function () {
      fromSel.value = "Seoul";
      fillDestinations("Busan");
      adultsIn.value = 1;
      childrenIn.value = 0;
      setVal("cls", "std");
      setVal("trip", "one");
      refWhen.value = "l3h";
      document.querySelectorAll(".quick-routes .chip").forEach(function (c) { c.classList.remove("is-active"); });
      var firstChip = document.querySelector('.quick-routes .chip[data-from="Seoul"][data-to="Busan"]');
      if (firstChip) firstChip.classList.add("is-active");
      render();
    });

    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
