/* Korea Travel Tools — Incheon Airport Late-Night Arrival Planner (2026)
   Vanilla JS, no dependencies. All times KST, minutes counted from 00:00 of the arrival day
   (so 00:40 after midnight = 1480). Data checked 29 December 2026. */

(function () {
  'use strict';

  /* ------------------------------------------------------------------ *
   *  DATA — Incheon Airport Seoul late-night buses (airport.kr, 2026-12-29)
   * ------------------------------------------------------------------ */

  var BUS = {
    N6000: {
      name: 'N6000', bayT1: '6A', bayT2: '28', fare: 17000, child: 10000,
      t1: [1450, 1490, 1530, 1570, 1660, 1700],            // 00:10 00:50 01:30 02:10 03:40 04:20
      t2: [1430, 1470, 1510, 1550, 1640, 1680],            // 23:50 00:30 01:10 01:50 03:20 04:00
      app: false,
      stops: [
        { key: 'songjeong', name: 'Songjeong Station', ko: '송정역', rom: 'Songjeong-yeok', t1: 40, t2: 60 },
        { key: 'yeomchang', name: 'Yeomchang Station', ko: '염창역', rom: 'Yeomchang-yeok', t1: 50, t2: 70 },
        { key: 'expressbus', name: 'Gangnam Express Bus Terminal', ko: '강남고속버스터미널', rom: 'Gangnam Goseuk Beoseu Teomineol', t1: 70, t2: 90 }
      ]
    },
    N6002: {
      name: 'N6002', bayT1: '6A', bayT2: '30', fare: 17000, child: 10000,
      t1: [1440, 1470, 1500, 1540, 1680, 1720],            // 00:00 00:30 01:00 01:40 04:00 04:40
      t2: [1420, 1450, 1480, 1520, 1660, 1700],            // 23:40 00:10 00:40 01:20 03:40 04:20
      app: false,
      stops: [
        { key: 'hongdae', name: 'Hongik Univ. (Hongdae)', ko: '홍대입구', rom: 'Hongdae-ipgu', t1: 45, t2: 65 },
        { key: 'gwanghwamun', name: 'Four Seasons Hotel (Gwanghwamun)', ko: '광화문', rom: 'Gwanghwamun', t1: 60, t2: 80 },
        { key: 'heunginjimun', name: 'Heunginjimun (Dongdaemun)', ko: '흥인지문', rom: 'Heunginjimun', t1: 75, t2: 95 },
        { key: 'cheongnyangni', name: 'Cheongnyangni Station', ko: '청량리역', rom: 'Cheongnyangni-yeok', t1: 90, t2: 110 }
      ]
    },
    N6701: {
      name: 'N6701', bayT1: '3B', bayT2: '18', fare: 18000, child: 12000,
      t1: [1430, 1480, 1540, 1665, 1720],                  // 23:50 00:40 01:40 03:45 04:40
      t2: [1410, 1460, 1520, 1645, 1700],                  // 23:30 00:20 01:20 03:25 04:20
      app: true,
      stops: [
        { key: 'mapo', name: 'Mapo Station', ko: '마포역', rom: 'Mapo-yeok', t1: 50, t2: 70 },
        { key: 'seoulstation', name: 'Seoul Station', ko: '서울역', rom: 'Seoul-yeok', t1: 60, t2: 80 },
        { key: 'euljiro', name: 'Euljiro Entrance (Lotte Hotel)', ko: '을지로입구', rom: 'Euljiro-ipgu', t1: 65, t2: 85 },
        { key: 'ddp', name: 'Dongdaemun Design Plaza (DDP)', ko: '동대문디자인플라자', rom: 'Dongdaemun Dijain Peullaja', t1: 70, t2: 90 }
      ]
    },
    N6703: {
      name: 'N6703', bayT1: '3B', bayT2: '19', fare: 18000, child: 12000,
      t1: [1420, 1460, 1505, 1545, 1670, 1730],            // 23:40 00:20 01:05 01:45 03:50 04:50
      t2: [1400, 1440, 1485, 1525, 1650, 1710],            // 23:20 00:00 00:45 01:25 03:30 04:30
      app: true,
      stops: [
        { key: 'seorae', name: 'Seorae Village', ko: '서래마을', rom: 'Seorae Maeul', t1: 50, t2: 70 },
        { key: 'coex', name: 'COEX (Samseong Station)', ko: '코엑스', rom: 'Kosekseu', t1: 65, t2: 85 },
        { key: 'jamsil', name: 'Jamsil Lotte World', ko: '잠실 롯데월드', rom: 'Jamsil Lotte-woldeu', t1: 70, t2: 90 },
        { key: 'gangbyeon', name: 'Gangbyeon Station', ko: '강변역', rom: 'Gangbyeon-yeok', t1: 80, t2: 100 },
        { key: 'gwangnaru', name: 'Gwangnaru Station', ko: '광나루역', rom: 'Gwangnaru-yeok', t1: 85, t2: 105 }
      ]
    }
  };

  /* ------------------------------------------------------------------ *
   *  DATA — AREX (Airport Railroad) from the airport, 2026 timetable
   * ------------------------------------------------------------------ */

  // Absolute minutes from 00:00 of the arrival day (05:14 = 314; 23:38 = 1418; 00:40 next day = 1480)
  var AREX = {
    T1: { firstAll: 5 * 60 + 14, lastAll: 23 * 60 + 38, lastDmc: 23 * 60 + 56, firstExp: 5 * 60 + 24, lastExp: 22 * 60 + 48, allMin: 59, expMin: 43 },
    T2: { firstAll: 5 * 60 + 8, lastAll: 23 * 60 + 32, lastDmc: 23 * 60 + 50, firstExp: 5 * 60 + 16, lastExp: 22 * 60 + 40, allMin: 66, expMin: 51 }
  };

  var AREX_FARES = {
    seoul: { stop: 'Seoul Station', t1: 4750, t2: 5350, minT1: 59, minT2: 66 },
    hongdae: { stop: 'Hongik Univ.', t1: 4650, t2: 5250, minT1: 51, minT2: 58 }
  };

  /* ------------------------------------------------------------------ *
   *  DATA — destinations
   * ------------------------------------------------------------------ */

  var DESTS = {
    seoulstation: {
      name: 'Seoul Station', ko: '서울역', rom: 'Seoul-yeok',
      arex: 'seoul', afterTaxi: null, afterTaxiMin: 0,
      bus: { route: 'N6701', stopKey: 'seoulstation', thenTaxi: null, thenTaxiMin: 0, alt: 'N6002 also passes nearby at Heunginjimun (Dongdaemun), but N6701 drops you at Seoul Station itself.' },
      taxiDay: [65000, 75000], zone: 'C', intl: 85000, intlDeluxe: 120000, taxiMin: 65, taxiKm: 60,
      hint: 'N6701 stops right at Seoul Station; the AREX all-stop ends here too.'
    },
    myeongdong: {
      name: 'Myeongdong', ko: '명동', rom: 'Myeongdong',
      arex: 'seoul', afterTaxi: [6000, 8000], afterTaxiMin: 8,
      bus: { route: 'N6701', stopKey: 'euljiro', thenTaxi: null, thenTaxiMin: 0, alt: 'The N6701 stop is “Euljiro Entrance (Lotte Hotel)” — about a 7-minute walk to Myeongdong’s main street.' },
      taxiDay: [65000, 78000], zone: 'C', intl: 85000, intlDeluxe: 120000, taxiMin: 65, taxiKm: 60,
      hint: 'N6701 to Euljiro Entrance (Lotte Hotel), then a 7-minute walk into Myeongdong.'
    },
    hongdae: {
      name: 'Hongdae', ko: '홍대', rom: 'Hongdae',
      arex: 'hongdae', afterTaxi: null, afterTaxiMin: 0,
      bus: { route: 'N6002', stopKey: 'hongdae', thenTaxi: null, thenTaxiMin: 0, alt: 'The AREX all-stop stops at Hongik Univ. station — a direct train to Hongdae.' },
      taxiDay: [55000, 65000], zone: 'B', intl: 75000, intlDeluxe: 110000, taxiMin: 55, taxiKm: 52,
      hint: 'N6002 stops at Hongik Univ. (Hongdae); AREX all-stop also stops at Hongik Univ.'
    },
    itaewon: {
      name: 'Itaewon', ko: '이태원', rom: 'Itaewon',
      arex: 'seoul', afterTaxi: [9000, 12000], afterTaxiMin: 10,
      bus: { route: 'N6701', stopKey: 'seoulstation', thenTaxi: [9000, 12000], thenTaxiMin: 10, alt: 'N6703 to Seorae Village (50/70 min) then a ~10-minute taxi also works.' },
      taxiDay: [65000, 78000], zone: 'C', intl: 85000, intlDeluxe: 120000, taxiMin: 65, taxiKm: 62,
      hint: 'No night bus stops in Itaewon itself — ride to Seoul Station (N6701 or AREX), then a 10-minute taxi.'
    },
    gangnam: {
      name: 'Gangnam', ko: '강남', rom: 'Gangnam',
      arex: 'seoul', afterTaxi: [17000, 23000], afterTaxiMin: 20,
      bus: { route: 'N6703', stopKey: 'coex', thenTaxi: [7000, 10000], thenTaxiMin: 10, alt: 'Staying in west Gangnam (Sinnonhyeon, Banpo)? N6000 to Gangnam Express Bus Terminal (70/90 min) + a ~10-minute taxi (≈₩10,000–13,000).' },
      taxiDay: [65000, 80000], zone: 'D', intl: 90000, intlDeluxe: 130000, taxiMin: 70, taxiKm: 65,
      hint: 'N6703 to COEX (Samseong), then a 10-minute taxi to Gangnam station — or N6000 to Gangnam Express Bus Terminal.'
    },
    jamsil: {
      name: 'Jamsil', ko: '잠실', rom: 'Jamsil',
      arex: 'seoul', afterTaxi: [24000, 32000], afterTaxiMin: 25,
      bus: { route: 'N6703', stopKey: 'jamsil', thenTaxi: null, thenTaxiMin: 0, alt: 'The N6703 drops you at Jamsil Lotte World — the closest night bus stop to Lotte World Tower and Jamsil station.' },
      taxiDay: [72000, 88000], zone: 'E', intl: 95000, intlDeluxe: 140000, taxiMin: 75, taxiKm: 72,
      hint: 'N6703 stops at Jamsil Lotte World (70 min from T1).'
    },
    dongdaemun: {
      name: 'Dongdaemun (DDP)', ko: '동대문', rom: 'Dongdaemun',
      arex: 'seoul', afterTaxi: [8000, 11000], afterTaxiMin: 10,
      bus: { route: 'N6701', stopKey: 'ddp', thenTaxi: null, thenTaxiMin: 0, alt: 'N6002 stops at Heunginjimun (Dongdaemun) in 75/95 min for ₩17,000 — a 5-minute walk from DDP.' },
      taxiDay: [65000, 78000], zone: 'D', intl: 90000, intlDeluxe: 130000, taxiMin: 65, taxiKm: 64,
      hint: 'N6701 ends at Dongdaemun Design Plaza (DDP); N6002 also stops at Heunginjimun.'
    },
    yeouido: {
      name: 'Yeouido', ko: '여의도', rom: 'Yeouido',
      arex: 'seoul', afterTaxi: [13000, 17000], afterTaxiMin: 15,
      bus: { route: 'N6701', stopKey: 'mapo', thenTaxi: [9000, 12000], thenTaxiMin: 10, alt: 'No night bus enters Yeouido. N6000 to Yeomchang (50/70 min) + a ~10-minute taxi is the other way.' },
      taxiDay: [58000, 70000], zone: 'B', intl: 75000, intlDeluxe: 110000, taxiMin: 60, taxiKm: 56,
      hint: 'No night bus enters Yeouido — N6701 to Mapo Station, then a ~10-minute taxi.'
    }
  };

  var ZONES = {
    A: 'Gangseo-gu',
    B: 'Yangcheon · Guro · Yeongdeungpo · Mapo · Eunpyeong · Seodaemun',
    C: 'Geumcheon · Gwanak · Dongjak · Yongsan · Jung · Jongno',
    D: 'Seocho · Gangnam · Seongdong · Dongdaemun · Seongbuk · Gangbuk',
    E: 'Songpa · Gangdong · Gwangjin · Jungnang · Nowon · Dobong'
  };

  var NUM_KO = { 1: '한', 2: '두', 3: '세', 4: '네' };
  var NUM_ROM = { 1: 'han', 2: 'du', 3: 'se', 4: 'ne' };
  var NUM_EN = { 1: 'One', 2: 'Two', 3: 'Three', 4: 'Four' };

  var state = { terminal: 'T1', time: 23 * 60 + 30, dest: 'seoulstation', party: 1 };

  /* ------------------------------------------------------------------ *
   *  Helpers
   * ------------------------------------------------------------------ */

  function $(id) { return document.getElementById(id); }

  function pad(n) { return (n < 10 ? '0' : '') + n; }

  function fmt(mins) {
    var m = ((Math.round(mins) % 1440) + 1440) % 1440;
    return pad(Math.floor(m / 60)) + ':' + pad(m % 60);
  }

  function fmtD(mins) {
    return fmt(mins) + (mins >= 1440 ? ' the next day' : '');
  }

  function won(n) {
    return '₩' + Math.round(n).toLocaleString('en-US');
  }

  function r1000(n) { return Math.round(n / 1000) * 1000; }
  function rUp1000(n) { return Math.ceil(n / 1000) * 1000; }

  function nightFactor(pickupMin) {
    var m = ((pickupMin % 1440) + 1440) % 1440;
    if (m >= 23 * 60 || m < 2 * 60) return { factor: 1.4, short: '40% night surcharge', label: '+40% · 23:00–02:00' };
    if (m >= 22 * 60) return { factor: 1.2, short: '20% night surcharge', label: '+20% · 22:00–23:00' };
    if (m >= 2 * 60 && m < 4 * 60) return { factor: 1.2, short: '20% night surcharge', label: '+20% · 02:00–04:00' };
    return { factor: 1, short: 'no night surcharge', label: 'Day rate · 04:00–22:00' };
  }

  function humanWait(mins) {
    if (mins < 60) return mins + ' min';
    var h = Math.floor(mins / 60), r = mins % 60;
    return h + ' h' + (r ? ' ' + r + ' min' : '');
  }

  function svgCheck() {
    return '<span class="status-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg></span>';
  }
  function svgWarn() {
    return '<span class="status-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6M12 17h.01"/></svg></span>';
  }
  function svgX() {
    return '<span class="status-icon" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 6l12 12M18 6 6 18"/></svg></span>';
  }

  function statusBox(kind, strong, text) {
    var icon = kind === 'ok' ? svgCheck() : (kind === 'warn' ? svgWarn() : svgX());
    return '<div class="status-box ' + kind + '">' + icon + '<div><strong>' + strong + '</strong><p>' + text + '</p></div></div>';
  }

  /* ------------------------------------------------------------------ *
   *  Evaluate the three options
   * ------------------------------------------------------------------ */

  function evaluate() {
    var term = state.terminal;
    var t = state.time;
    var d = DESTS[state.dest];
    var party = state.party;

    /* ---- AREX ---- */
    var A = AREX[term];
    var tArex = t + 10;
    var arexStatus; // running | dmc | over | waiting
    if (tArex <= A.lastAll) {
      arexStatus = 'running';
    } else if (tArex <= A.lastDmc) {
      arexStatus = 'dmc';
    } else if (tArex <= 1440) {
      arexStatus = 'over';
    } else if (tArex < 1440 + A.firstAll) {
      arexStatus = 'waiting';
    } else {
      arexStatus = 'running';
    }
    var firstAllAbs = 1440 + A.firstAll;
    var firstExpAbs = 1440 + A.firstExp;
    var arexEarly = tArex >= firstAllAbs && tArex > 1440;
    var waitFirst = firstAllAbs - tArex;
    var expCatchable = (tArex <= A.lastExp) || (tArex >= firstExpAbs);

    var af = AREX_FARES[d.arex];
    var arexFare = term === 'T1' ? af.t1 : af.t2;
    var arexTravelMin = term === 'T1' ? af.minT1 : af.minT2;
    var afterMid = d.afterTaxi ? (d.afterTaxi[0] + d.afterTaxi[1]) / 2 : 0;
    var arexPartyCost = arexFare * party + afterMid;
    var arexPerPerson = arexPartyCost / party;
    var arexWaitEst = arexStatus === 'running' ? 8 : waitFirst;
    var arexTotalMin = arexWaitEst + arexTravelMin + d.afterTaxiMin;

    /* ---- Night bus ---- */
    var b = BUS[d.bus.route];
    var deps = term === 'T1' ? b.t1 : b.t2;
    var tBus = t + 8;
    var upcoming = deps.filter(function (x) { return x >= tBus; });
    var next1 = upcoming.length ? upcoming[0] : null;
    var next2 = upcoming.length > 1 ? upcoming[1] : null;
    var busWait = next1 !== null ? next1 - tBus : null;
    var stop = null;
    for (var i = 0; i < b.stops.length; i++) { if (b.stops[i].key === d.bus.stopKey) stop = b.stops[i]; }
    var stopMin = term === 'T1' ? stop.t1 : stop.t2;
    var busArrive = next1 !== null ? next1 + stopMin : null;
    var busThenTaxiMid = d.bus.thenTaxi ? (d.bus.thenTaxi[0] + d.bus.thenTaxi[1]) / 2 : 0;
    var busPartyCost = b.fare * party + busThenTaxiMid;
    var busPerPerson = busPartyCost / party;
    var busTotalMin = next1 !== null ? busWait + stopMin + d.bus.thenTaxiMin : Infinity;
    var lastBusAbs = deps[deps.length - 1];

    /* ---- Taxi ---- */
    var pickup = t + 5;
    var nf = nightFactor(pickup);
    var toll = 3200;
    var meterLow = r1000(d.taxiDay[0] * nf.factor);
    var meterHigh = r1000(d.taxiDay[1] * nf.factor);
    var taxiLow = r1000(meterLow + toll);
    var taxiHigh = r1000(meterHigh + toll);
    var taxiPerLow = rUp1000(taxiLow / party);
    var taxiPerHigh = rUp1000(taxiHigh / party);
    var taxiTotalMin = 5 + d.taxiMin;
    var intlCheaper = d.intl < taxiLow;

    /* ---- Pick ---- */
    var pick = 'taxi';
    if (arexStatus === 'running') {
      if (state.dest === 'seoulstation' || state.dest === 'hongdae' || state.dest === 'myeongdong' || state.dest === 'dongdaemun' || state.dest === 'itaewon') {
        pick = 'arex';
      } else if (next1 !== null && busWait <= 30) {
        var sArex = arexPartyCost + arexTotalMin * 300;
        var sBus = busPartyCost + busTotalMin * 300;
        pick = sArex <= sBus ? 'arex' : 'bus';
      } else {
        pick = 'arex';
      }
    } else if (arexStatus === 'dmc') {
      pick = next1 !== null ? 'bus' : 'taxi';
    } else {
      if (next1 !== null) {
        if (busWait <= 45) pick = 'bus';
        else if (busWait <= 90) pick = party >= 3 ? 'taxi' : 'bus';
        else pick = 'taxi';
      } else {
        if (arexStatus === 'waiting' && waitFirst <= 75) pick = 'arex';
        else pick = 'taxi';
      }
    }

    return {
      term: term, t: t, d: d, party: party,
      A: A, tArex: tArex, arexStatus: arexStatus, arexEarly: arexEarly, firstAllAbs: firstAllAbs, firstExpAbs: firstExpAbs,
      waitFirst: waitFirst, expCatchable: expCatchable, af: af, arexFare: arexFare, arexTravelMin: arexTravelMin,
      arexPartyCost: arexPartyCost, arexPerPerson: arexPerPerson, arexTotalMin: arexTotalMin, arexWaitEst: arexWaitEst,
      b: b, deps: deps, tBus: tBus, upcoming: upcoming, next1: next1, next2: next2, busWait: busWait,
      stop: stop, stopMin: stopMin, busArrive: busArrive, busPartyCost: busPartyCost, busPerPerson: busPerPerson,
      busTotalMin: busTotalMin, lastBusAbs: lastBusAbs,
      pickup: pickup, nf: nf, meterLow: meterLow, meterHigh: meterHigh, taxiLow: taxiLow, taxiHigh: taxiHigh,
      taxiPerLow: taxiPerLow, taxiPerHigh: taxiPerHigh, taxiTotalMin: taxiTotalMin, intlCheaper: intlCheaper,
      pick: pick
    };
  }

  /* ------------------------------------------------------------------ *
   *  Render
   * ------------------------------------------------------------------ */

  function renderHero(r) {
    var d = r.d, term = r.term, party = r.party;
    var pill = '', title = '', small = '', reason = '';

    if (r.pick === 'arex') {
      if (r.arexStatus === 'running' && r.arexEarly) {
        pill = 'Best pick · AREX train';
        if (d.arex === 'hongdae') {
          title = 'Take the AREX all-stop to Hongik Univ.';
          small = won(r.arexFare) + ' · ' + r.arexTravelMin + ' min';
          reason = 'The first trains are running now. You are out at ' + fmt(r.t) + ' and at the AREX station on B1 by ' + fmt(r.tArex) + ' — all-stop trains leave every 8–15 minutes (' + won(r.arexFare) + ', ' + r.arexTravelMin + ' min to Hongik Univ.). Express starts at ' + fmt(r.firstExpAbs) + ' (' + won(13000) + ').';
        } else if (d.afterTaxi) {
          title = 'Take the AREX to Seoul Station, then a short taxi';
          small = won(r.arexFare) + ' + taxi';
          reason = 'The first trains are running now: all-stop trains leave ' + term + ' every 8–15 minutes from ' + fmt(r.firstAllAbs) + ' (' + won(r.arexFare) + ', ' + r.arexTravelMin + ' min to Seoul Station), then a ' + d.afterTaxiMin + '-minute taxi to ' + d.name + ' (≈' + won(d.afterTaxi[0]) + '–' + won(d.afterTaxi[1]) + ', shared).';
        } else {
          title = 'Take the AREX all-stop to Seoul Station';
          small = won(r.arexFare) + ' · ' + r.arexTravelMin + ' min';
          reason = 'The first trains are running now: all-stop trains leave ' + term + ' every 8–15 minutes from ' + fmt(r.firstAllAbs) + ' for ' + won(r.arexFare) + ' per adult — ' + r.arexTravelMin + ' minutes to Seoul Station. Express starts at ' + fmt(r.firstExpAbs) + ' (' + won(13000) + ').';
        }
      } else if (r.arexStatus === 'running') {
        pill = 'Best pick · AREX train';
        if (d.arex === 'hongdae') {
          title = 'Take the AREX all-stop to Hongik Univ.';
          small = won(r.arexFare) + ' · ' + r.arexTravelMin + ' min';
          reason = 'You are out of arrivals at ' + fmt(r.t) + ' and at the AREX station on B1 by ' + fmt(r.tArex) + '. The last all-stop to Seoul Station leaves ' + term + ' at ' + fmt(r.A.lastAll) + ', and it stops at Hongik Univ. on the way — get off there for Hongdae. ' + won(r.arexFare) + ' per adult, ' + r.arexTravelMin + ' minutes.';
        } else if (d.afterTaxi) {
          title = 'Take the AREX to Seoul Station, then a short taxi';
          small = won(r.arexFare) + ' + taxi';
          reason = 'You are out of arrivals at ' + fmt(r.t) + ' and at the AREX station on B1 by ' + fmt(r.tArex) + '. The last all-stop to Seoul Station leaves ' + term + ' at ' + fmt(r.A.lastAll) + ' — catch it for ' + won(r.arexFare) + ' and ' + r.arexTravelMin + ' minutes, then a ' + d.afterTaxiMin + '-minute taxi to ' + d.name + ' (≈' + won(d.afterTaxi[0]) + '–' + won(d.afterTaxi[1]) + ', shared).';
        } else {
          title = 'Take the AREX all-stop to Seoul Station';
          small = won(r.arexFare) + ' · ' + r.arexTravelMin + ' min';
          reason = 'You are out of arrivals at ' + fmt(r.t) + ' and at the AREX station on B1 by ' + fmt(r.tArex) + '. The last all-stop to Seoul Station leaves ' + term + ' at ' + fmt(r.A.lastAll) + ' — catch it for ' + won(r.arexFare) + ' per adult and ' + r.arexTravelMin + ' minutes. Every 8–15 minutes until then.';
        }
      } else {
        pill = 'Best pick · First train';
        title = 'Wait for the first AREX at ' + fmt(r.firstAllAbs);
        small = won(r.arexFare) + ' · ' + r.arexTravelMin + ' min';
        reason = 'There are no trains or buses for a while. The first all-stop leaves ' + term + ' at ' + fmt(r.firstAllAbs) + ' (in ' + humanWait(r.waitFirst) + ') and reaches ' + r.af.stop + ' in ' + r.arexTravelMin + ' minutes for ' + won(r.arexFare) + '. Express starts at ' + fmt(r.firstExpAbs) + ' (' + won(13000) + ', non-stop).';
      }
    } else if (r.pick === 'bus') {
      pill = 'Best pick · Night bus ' + r.b.name;
      if (d.bus.thenTaxi) {
        title = 'Take ' + r.b.name + ' at ' + fmt(r.next1) + ', then a taxi';
        small = won(r.b.fare) + ' + taxi';
        reason = 'You are at the ' + term + ' bus stop by ' + fmt(r.tBus) + '. ' + r.b.name + ' leaves ' + term + ' bay ' + (term === 'T1' ? r.b.bayT1 : r.b.bayT2) + ' at ' + fmt(r.next1) + ' — in ' + r.busWait + ' min — and reaches ' + r.stop.name + ' at ' + fmtD(r.busArrive) + ' (' + r.stopMin + ' min). From there a ' + d.bus.thenTaxiMin + '-minute taxi covers the last leg (≈' + won(d.bus.thenTaxi[0]) + '–' + won(d.bus.thenTaxi[1]) + ', shared).';
      } else {
        title = 'Take night bus ' + r.b.name + ' at ' + fmt(r.next1);
        small = won(r.b.fare) + ' to ' + r.stop.name.replace(/\s*\(.*\)/, '');
        reason = 'You are at the ' + term + ' bus stop by ' + fmt(r.tBus) + '. ' + r.b.name + ' leaves ' + term + ' bay ' + (term === 'T1' ? r.b.bayT1 : r.b.bayT2) + ' at ' + fmt(r.next1) + ' — in ' + r.busWait + ' min — and drops you at ' + r.stop.name + ' at ' + fmtD(r.busArrive) + ' (' + r.stopMin + ' min). ' + won(r.b.fare) + ' per adult.';
      }
    } else {
      pill = 'Best pick · Taxi';
      title = 'Take a taxi to ' + d.name;
      small = '≈' + won(r.taxiLow) + '–' + won(r.taxiHigh);
      var busLine;
      if (r.next1 !== null) {
        busLine = 'The next night bus (' + r.b.name + ') is ' + fmt(r.next1) + ', ' + humanWait(r.busWait) + ' away';
      } else {
        busLine = 'The last night bus has gone (' + fmt(r.lastBusAbs) + ')';
      }
      var arexLine = r.arexStatus === 'waiting' ? ', and the first AREX is at ' + fmt(r.firstAllAbs) + ' (in ' + humanWait(r.waitFirst) + ')' : '';
      var surchargePart = r.nf.factor > 1 ? ('the night surcharge (' + r.nf.label + ') and the ₩3,200 toll') : 'the ₩3,200 toll (day rate, no night surcharge)';
      reason = busLine + arexLine + '. A metered taxi from the ' + term + ' rank takes about ' + d.taxiMin + ' min and costs ≈' + won(r.taxiLow) + '–' + won(r.taxiHigh) + ', including ' + surchargePart + ' — ≈' + won(r.taxiPerLow) + '–' + won(r.taxiPerHigh) + ' per person' + (party > 1 ? ' split ' + party + ' ways' : '') + '.';
    }

    $('heroPill').textContent = pill;
    $('heroClock').textContent = 'Out ' + fmt(r.t) + ' → AREX station ' + fmt(r.tArex);
    $('heroTitle').innerHTML = title + (small ? ' <small>' + small + '</small>' : '');
    $('heroReason').textContent = reason;

    /* Stats */
    if (r.arexStatus === 'running') {
      $('statArex').textContent = 'Running';
      $('statArexSub').textContent = r.arexEarly ? ('first ' + fmt(r.firstAllAbs) + ' · every 8–15 min') : ('last to Seoul Station ' + fmt(r.A.lastAll) + ' · every 8–15 min');
    } else if (r.arexStatus === 'dmc') {
      $('statArex').textContent = 'DMC only';
      $('statArexSub').textContent = fmt(r.A.lastDmc) + ' — stops short of Seoul Station';
    } else if (r.arexStatus === 'waiting') {
      $('statArex').textContent = fmt(r.firstAllAbs);
      $('statArexSub').textContent = 'first all-stop · in ' + humanWait(r.waitFirst);
    } else {
      $('statArex').textContent = 'None';
      $('statArexSub').textContent = 'first train ' + fmt(r.firstAllAbs);
    }

    if (r.next1 !== null) {
      $('statBus').textContent = r.b.name + ' ' + fmt(r.next1);
      $('statBusSub').textContent = 'in ' + humanWait(r.busWait) + ' · bay ' + (r.term === 'T1' ? r.b.bayT1 : r.b.bayT2);
    } else {
      $('statBus').textContent = 'None';
      $('statBusSub').textContent = 'last left ' + fmt(r.lastBusAbs) + ' · first AREX ' + fmt(r.firstAllAbs);
    }

    var statTaxi = $('statTaxi');
    statTaxi.textContent = won(r.taxiLow) + '–' + won(r.taxiHigh);
    statTaxi.classList.add('compact');
    $('statPer').textContent = won(r.taxiPerLow) + '–' + won(r.taxiPerHigh);
    $('statPerSub').textContent = 'taxi ÷ ' + r.party + (r.party === 1 ? ' traveller' : ' travellers');
  }

  function renderArex(r) {
    var d = r.d, term = r.term, A = r.A;
    var box;
    if (r.arexStatus === 'running' && r.arexEarly) {
      box = statusBox('ok', 'First trains are running from ' + term,
        'All-stop every 8–15 minutes from ' + fmt(r.firstAllAbs) + '; Express from ' + fmt(r.firstExpAbs) + ' (₩13,000).');
    } else if (r.arexStatus === 'running') {
      box = statusBox('ok', 'Trains are still running from ' + term,
        'Last all-stop to Seoul Station: ' + fmt(A.lastAll) + '. ' +
        (r.expCatchable ? 'Express is still running too (last ' + fmt(A.lastExp) + ', ₩13,000).' : 'The Express has finished for the night (last ' + fmt(A.lastExp) + ').'));
    } else if (r.arexStatus === 'dmc') {
      box = statusBox('warn', 'Only the ' + fmt(A.lastDmc) + ' train to Digital Media City remains',
        'It stops three stops short of Seoul Station (Hongik Univ. · Gongdeok · Seoul Station). From DMC a taxi to central Seoul is ≈₩15,000–₩25,000 (15–20 min) — usually slower and dearer than the night bus.');
    } else if (r.arexStatus === 'waiting') {
      box = statusBox('warn', 'First train at ' + fmt(r.firstAllAbs) + ' — in ' + humanWait(r.waitFirst),
        'All-stop from ' + term + ' at ' + fmt(r.firstAllAbs) + ', Express at ' + fmt(r.firstExpAbs) + ' (₩13,000). T1 first: 05:14 all-stop · 05:24 Express. T2 first: 05:08 · 05:16.');
    } else {
      box = statusBox('bad', 'No trains left tonight',
        'The last train (' + fmt(A.lastDmc) + ' to DMC) has gone. The first all-stop leaves ' + term + ' at ' + fmt(r.firstAllAbs) + ' — in ' + humanWait(r.waitFirst) + '.');
    }

    var destLine;
    if (d.arex === 'hongdae') {
      destLine = '<span>Get off at <strong>Hongik Univ.</strong> — the station for Hongdae</span><span>' + r.arexTravelMin + ' min from ' + term + ' · ' + won(r.arexFare) + '</span>';
    } else if (d.afterTaxi) {
      destLine = '<span>Seoul Station → <strong>' + d.name + '</strong> — ' + d.afterTaxiMin + '-min taxi after the train</span><span>≈' + won(d.afterTaxi[0]) + '–' + won(d.afterTaxi[1]) + ' shared</span>';
    } else {
      destLine = '<span>Get off at <strong>Seoul Station</strong> — you are there</span><span>' + r.arexTravelMin + ' min from ' + term + ' · ' + won(r.arexFare) + '</span>';
    }

    $('optArex').innerHTML =
      '<div class="option-head">' +
        '<div class="option-name">' +
          '<h3>AREX Airport Railroad <span class="tag">All-stop · Express</span></h3>' +
          '<p class="option-sub">Incheon Airport ' + term + ' → Seoul Station · station on B1 of the Transportation Center</p>' +
        '</div>' +
        '<div class="option-total"><strong>' + won(r.arexFare) + '</strong><span>all-stop · ' + term + ' · per adult</span></div>' +
      '</div>' +
      box +
      '<ul class="breakdown">' +
        '<li><span>All-stop fare (transit card)</span><span>₩4,750 from T1 · ₩5,350 from T2</span></li>' +
        '<li><span>Express fare (reserved seat)</span><span>₩13,000 adult · ₩9,500 child</span></li>' +
        '<li><span>Last all-stop to Seoul Station</span><span>T1 ' + fmt(AREX.T1.lastAll) + ' · T2 ' + fmt(AREX.T2.lastAll) + '</span></li>' +
        '<li><span>Last Express to Seoul Station</span><span>T1 ' + fmt(AREX.T1.lastExp) + ' · T2 ' + fmt(AREX.T2.lastExp) + '</span></li>' +
        '<li><span>First trains</span><span>T1 ' + fmt(AREX.T1.firstAll) + ' · T2 ' + fmt(AREX.T2.firstAll) + ' (Express ' + fmt(AREX.T1.firstExp) + ' / ' + fmt(AREX.T2.firstExp) + ')</span></li>' +
        '<li><span>Travel time to Seoul Station</span><span>All-stop 59 min T1 · 66 min T2 — Express 43 / 51 min</span></li>' +
        '<li><span>Single-journey card instead of transit card</span><span>+₩100, plus a ₩500 deposit refunded at your destination</span></li>' +
        '<li>' + destLine + '</li>' +
      '</ul>' +
      '<p class="option-alt"><strong>Good to know:</strong> the Express runs non-stop to Seoul Station only (no Hongik Univ. stop) and its timetable is the same every day of the week. All-stop first and last trains are the same on weekends; mid-day minutes can shift a few minutes on weekends and holidays — read the platform display. Follow the <strong>Airport Railroad</strong> signs from arrivals down to B1; platforms are B4 (T1) and B3 (T2). AREX hotline 1599-7788.</p>';
  }

  function renderBus(r) {
    var d = r.d, term = r.term, b = r.b;
    var bay = term === 'T1' ? b.bayT1 : b.bayT2;
    var box;
    if (r.next1 !== null && r.busWait <= 60) {
      box = statusBox('ok', 'Next ' + b.name + ' at ' + fmt(r.next1) + ' — in ' + humanWait(r.busWait),
        'Leaves ' + term + ' ' + (term === 'T1' ? '1F' : 'B1') + ' bay ' + bay + '. ' + (r.next2 !== null ? 'The one after is at ' + fmt(r.next2) + '.' : 'That is the last one of the night.'));
    } else if (r.next1 !== null) {
      box = statusBox('warn', b.name + ' at ' + fmt(r.next1) + ' — a ' + humanWait(r.busWait) + ' wait',
        'This is the schedule gap in the middle of the night. You are at the stop by ' + fmt(r.tBus) + '; the bus leaves ' + term + ' bay ' + bay + '.');
    } else {
      box = statusBox('bad', 'The last ' + b.name + ' has gone',
        'Last departure from ' + term + ' was ' + fmt(r.lastBusAbs) + '. The first AREX all-stop leaves ' + term + ' at ' + fmt(r.firstAllAbs) + '.');
    }

    var t1Times = b.t1.map(fmt).join(' · ');
    var t2Times = b.t2.map(fmt).join(' · ');
    var arrives = r.next1 !== null
      ? fmt(r.busArrive) + (r.busArrive >= 1440 ? ' next day' : '') + ' at ' + r.stop.name + (d.bus.thenTaxi ? ' + ' + d.bus.thenTaxiMin + '-min taxi' : '')
      : '—';

    var stopsLine = b.stops.map(function (s) {
      return s.name + (s.key === r.stop.key ? ' <strong>' + (term === 'T1' ? s.t1 : s.t2) + ' min</strong>' : ' ' + (term === 'T1' ? s.t1 : s.t2) + ' min');
    }).join(' → ');

    $('optBus').innerHTML =
      '<div class="option-head">' +
        '<div class="option-name">' +
          '<h3>Night bus ' + b.name + ' <span class="tag gold">Seoul late-night bus</span></h3>' +
          '<p class="option-sub">' + term + ' ' + (term === 'T1' ? '1F' : 'B1') + ' bay ' + bay + ' · ticket required · rides 23:20–04:50</p>' +
        '</div>' +
        '<div class="option-total"><strong>' + won(b.fare) + '</strong><span>per adult · child ' + won(b.child) + '</span></div>' +
      '</div>' +
      box +
      '<ul class="breakdown">' +
        '<li><span>Your stop — <strong>' + r.stop.name + '</strong> (' + r.stop.ko + ')</span><span>' + r.stopMin + ' min from ' + term + '</span></li>' +
        '<li><span>Arrives</span><span>' + arrives + '</span></li>' +
        '<li><span>Departures from T1 (1F bay ' + b.bayT1 + ')</span><span>' + t1Times + '</span></li>' +
        '<li><span>Departures from T2 (B1 bay ' + b.bayT2 + ')</span><span>' + t2Times + '</span></li>' +
        '<li><span>Route</span><span>' + stopsLine + '</span></li>' +
        '<li><span>Ticket</span><span>Ticket counter or 24h vending machine' + (b.app ? ' · T-money GO app' : '') + ' · T-money NOT accepted on board</span></li>' +
      '</ul>' +
      '<p class="option-alt"><strong>' + b.name + ':</strong> ' + (d.bus.alt || ('Operated by ' + (b.name === 'N6000' || b.name === 'N6002' ? 'Airport Limousine (02-2664-9898)' : 'Korea Airport Limousine (02-2667-0386)') + '.')) + ' T2 departures leave about 20 min before T1. Buy the ticket before you board; staff tickets and discounts are not accepted.</p>';
  }

  function renderTaxi(r) {
    var d = r.d, term = r.term;
    var stands = term === 'T1'
      ? 'T1 1F ranks 5C · 6C · 6D (Seoul taxis); International Taxi 4C'
      : 'T2 1F rank 7C (Seoul taxis); International & Smart Taxi 3C';
    var intlNote = r.intlCheaper
      ? 'At this hour the flat fare is <strong>cheaper than the meter</strong> — including the tolls.'
      : 'In daytime traffic it costs about ₩10,000–₩20,000 more than the meter — worth it for the language and the fixed price.';

    $('optTaxi').innerHTML =
      '<div class="option-head">' +
        '<div class="option-name">' +
          '<h3>Metered taxi to ' + d.name + ' <span class="tag">' + (r.nf.factor > 1 ? 'Night surcharge applies' : 'Day rate') + '</span></h3>' +
          '<p class="option-sub">' + stands + ' — marked ranks only</p>' +
        '</div>' +
        '<div class="option-total"><strong>' + won(r.taxiLow) + '–' + won(r.taxiHigh) + '</strong><span>incl. toll · pickup ' + fmt(r.pickup) + '</span></div>' +
      '</div>' +
      '<ul class="breakdown">' +
        '<li><span>Meter at pickup (' + fmt(r.pickup) + ', ' + r.nf.label + ')</span><span>' + won(r.meterLow) + '–' + won(r.meterHigh) + '</span></li>' +
        '<li><span>Night surcharge</span><span>' + r.nf.label + '</span></li>' +
        '<li><span>Toll — Yeongjong Bridge / Airport Expressway</span><span>₩3,200 (Incheon Bridge ₩2,000)</span></li>' +
        '<li><span>Estimated total</span><span>' + won(r.taxiLow) + '–' + won(r.taxiHigh) + '</span></li>' +
        '<li><span>Per person (party of ' + r.party + ')</span><span>' + won(r.taxiPerLow) + '–' + won(r.taxiPerHigh) + '</span></li>' +
        '<li><span>Travel time</span><span>≈' + d.taxiMin + ' min · ' + d.taxiKm + ' km</span></li>' +
        '<li><span>International Taxi flat — zone ' + d.zone + ' (' + ZONES[d.zone] + ')</span><span>' + won(d.intl) + ' · tolls included · day or night</span></li>' +
        '<li><span>Deluxe / large taxi</span><span>₩7,000 base (3 km) · +20% 22:00–04:00 · International deluxe ' + won(d.intlDeluxe) + '</span></li>' +
      '</ul>' +
      '<p class="option-alt"><strong>International Taxi</strong> is the official fixed-fare service for foreign visitors: English-, Japanese- and Chinese-speaking drivers, fare fixed by Seoul district with the toll included, same price day or night. Book on 1644-2255 or at the information desk; pick up at T1 4C / T2 3C. ' + intlNote + ' <strong>Never accept a ride from anyone who approaches you inside the terminal</strong> — illegal “call vans” have quoted ₩130,000 to Yeouido. Pay at the meter; since December 2025 Seoul taxi receipts print “Meter Fare” and “Toll fee” separately in English. There is no out-of-city surcharge between Incheon Airport and Seoul.</p>';
  }

  function renderPhrases(r) {
    var d = r.d, b = r.b, n = r.party, stop = r.stop;

    var busKo = b.name + ' ' + stop.ko + '행 승차권 ' + NUM_KO[n] + ' 장 주세요.';
    var busRom = b.name + ' ' + stop.rom + '-haeng seung-cha-gwon ' + NUM_ROM[n] + ' jang ju-se-yo.';
    var busEn = '“' + NUM_EN[n] + ' ticket' + (n > 1 ? 's' : '') + ' for ' + b.name + ' to ' + stop.name + ', please.”';

    var taxiKo = d.ko + '까지 가주세요. 미터기 켜주세요.';
    var taxiRom = d.rom + '-kkaji ga-ju-se-yo. Mi-teo-gi kyeo-ju-se-yo.';
    var taxiEn = '“Please take me to ' + d.name + '. Please turn on the meter.”';

    $('phraseBusKo').textContent = busKo;
    $('phraseBusRom').textContent = busRom;
    $('phraseBusEn').textContent = busEn;
    $('phraseTaxiKo').textContent = taxiKo;
    $('phraseTaxiRom').textContent = taxiRom;
    $('phraseTaxiEn').textContent = taxiEn;

    $('phraseBusKo').dataset.big = busKo;
    $('phraseBusRom').dataset.big = busRom;
    $('phraseBusEn').dataset.big = busEn;
    $('phraseTaxiKo').dataset.big = taxiKo;
    $('phraseTaxiRom').dataset.big = taxiRom;
    $('phraseTaxiEn').dataset.big = taxiEn;
  }

  function render() {
    var r = evaluate();

    var best = { arex: $('optArex'), bus: $('optBus'), taxi: $('optTaxi') };
    Object.keys(best).forEach(function (k) { best[k].classList.toggle('is-best', k === r.pick); });

    renderHero(r);
    renderArex(r);
    renderBus(r);
    renderTaxi(r);
    renderPhrases(r);

    $('destHint').textContent = r.d.hint;
    $('timeDisplay').textContent = fmt(r.t);
    $('timeDay').textContent = r.t >= 1440 ? 'next day' : 'tonight';
  }

  /* ------------------------------------------------------------------ *
   *  Events
   * ------------------------------------------------------------------ */

  function setActive(groupSel, el) {
    var nodes = document.querySelectorAll(groupSel);
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].classList.toggle('is-active', nodes[i] === el);
      nodes[i].setAttribute('aria-pressed', nodes[i] === el ? 'true' : 'false');
    }
  }

  function init() {
    var tInput = $('arrivalTime');
    tInput.value = String(state.time);

    var terms = document.querySelectorAll('input[name="terminal"]');
    for (var i = 0; i < terms.length; i++) {
      terms[i].addEventListener('change', function (e) {
        if (e.target.checked) { state.terminal = e.target.value; render(); }
      });
    }

    tInput.addEventListener('input', function () {
      state.time = parseInt(tInput.value, 10);
      clearTimeChips();
      render();
    });

    var timeChips = document.querySelectorAll('.time-chip');
    for (var j = 0; j < timeChips.length; j++) {
      timeChips[j].addEventListener('click', function (e) {
        state.time = parseInt(e.currentTarget.dataset.time, 10);
        tInput.value = String(state.time);
        setActive('.time-chip', e.currentTarget);
        render();
      });
    }

    var destChips = document.querySelectorAll('.dest-chip');
    for (var k = 0; k < destChips.length; k++) {
      destChips[k].addEventListener('click', function (e) {
        state.dest = e.currentTarget.dataset.dest;
        setActive('.dest-chip', e.currentTarget);
        render();
      });
    }

    var partyChips = document.querySelectorAll('.party-chip');
    for (var m = 0; m < partyChips.length; m++) {
      partyChips[m].addEventListener('click', function (e) {
        state.party = parseInt(e.currentTarget.dataset.party, 10);
        setActive('.party-chip', e.currentTarget);
        render();
      });
    }

    $('nightReset').addEventListener('click', function () {
      state = { terminal: 'T1', time: 23 * 60 + 30, dest: 'seoulstation', party: 1 };
      terms[0].checked = true;
      terms[1].checked = false;
      tInput.value = String(state.time);
      clearTimeChips();
      setActive('.dest-chip', document.querySelector('.dest-chip[data-dest="seoulstation"]'));
      setActive('.party-chip', document.querySelector('.party-chip[data-party="1"]'));
      render();
    });

    /* Copy buttons */
    var copyBtns = document.querySelectorAll('.copy-btn[data-copy]');
    for (var c = 0; c < copyBtns.length; c++) {
      copyBtns[c].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        var src = $(btn.dataset.copy);
        var text = src ? src.textContent : '';
        copyText(text, btn);
      });
    }

    /* Show-big buttons */
    var bigBtns = document.querySelectorAll('.show-btn[data-big]');
    for (var b = 0; b < bigBtns.length; b++) {
      bigBtns[b].addEventListener('click', function (e) {
        var which = e.currentTarget.dataset.big;
        if (which === 'bus') {
          $('bigKicker').textContent = 'Show this at the bus ticket counter';
          $('bigKo').textContent = $('phraseBusKo').textContent;
          $('bigRom').textContent = $('phraseBusRom').textContent;
          $('bigEn').textContent = $('phraseBusEn').textContent;
        } else {
          $('bigKicker').textContent = 'Show this to the taxi driver';
          $('bigKo').textContent = $('phraseTaxiKo').textContent;
          $('bigRom').textContent = $('phraseTaxiRom').textContent;
          $('bigEn').textContent = $('phraseTaxiEn').textContent;
        }
        $('bigOverlay').hidden = false;
        document.body.style.overflow = 'hidden';
        $('bigClose').focus();
      });
    }

    $('bigClose').addEventListener('click', closeBig);
    $('bigOverlay').addEventListener('click', function (e) {
      if (e.target === $('bigOverlay')) closeBig();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !$('bigOverlay').hidden) closeBig();
    });

    render();
  }

  function clearTimeChips() {
    var chips = document.querySelectorAll('.time-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].classList.remove('is-active');
      chips[i].setAttribute('aria-pressed', 'false');
    }
  }

  function closeBig() {
    $('bigOverlay').hidden = true;
    document.body.style.overflow = '';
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

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
