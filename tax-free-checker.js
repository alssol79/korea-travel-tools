/* Korea Travel Tools — Korea Instant Tax-Free Eligibility Checker & Receipt Tracker
   Rules: Presidential Decree 35947 (in force 2 Jan 2026), Korea Tourism Organization
   Comprehensive Tax Refund Guide, VisitKorea convenience-store immediate refund guide,
   Olive Young Myeongdong Town guide, Seoul Economic Daily (17 Nov 2026).
   Refund bands: Global Tax Free published table. Checked 28 December 2026. */

(function () {
  "use strict";

  var MIN = 15000;
  var PER_CAP = 1000000;   // strictly under
  var TRIP_CAP = 5000000;  // less than or equal to
  var CITY_CAP = 6000000;
  var STORAGE_KEY = "ktt_taxfree_trip_v1";

  var STORES = {
    oliveyoung: {
      label: "Olive Young",
      hint: "Most Olive Young branches give the instant refund at a staffed counter — look for the Tax Free sign, not the self-checkout kiosk.",
      note: "<strong>Olive Young:</strong> VisitKorea listed 468 tax-refund branches, 456 of them offering the instant (till) refund, in late 2026. Show your physical passport before paying. Hygiene products, shopping bags and dried fruit do not count toward the total. Coupons and sale prices come off first, so the ₩15,000 minimum applies to what you actually pay. Self-checkout kiosks normally can't do it — use a staffed counter."
    },
    convenience: {
      label: "Convenience store",
      hint: "Only participating branches: look for the 'Immediate Tax Refund' or 'Tax-Refund 운영점' sticker at the door or counter.",
      note: "<strong>Convenience store (CU · GS25 · 7-Eleven):</strong> About 2,000 branches do instant refunds — CU ~800, GS25 ~690, 7-Eleven ~500 and expanding (Seoul, Jeju and Busan tourist areas; November 2026). Excluded: cigarettes, alcohol (soju, beer), non-taxed goods such as plain milk, fruit, vegetables and sanitary pads, and ready-made food (CU's list). A snack run rarely reaches ₩15,000 — put everything in one payment."
    },
    department: {
      label: "Department store",
      hint: "Many department-store counters give a refund slip rather than an instant discount — ask the counter or the store's tax refund desk.",
      note: "<strong>Department store:</strong> Instant refunds are available at some counters; others issue a tax refund slip to claim at the store's refund desk, a city refund counter or the airport. Ask before you pay, and bring your physical passport."
    },
    other: {
      label: "Other Tax Free shop",
      hint: "Look for the 'Tax Free' or 'Tax Refund' logo at the entrance or till — only registered shops can give a refund.",
      note: "<strong>Other Tax Free shops:</strong> Musinsa Standard's main Seoul stores, Gentle Monster HAUS NOWHERE and many pharmacies and small shops with a Tax Free logo are on the list. Being a tax refund shop does not always mean the tax comes off at the till — ask for the instant refund before paying."
    }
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
    if (price < MIN) return { refund: 0, band: "Under ₩15,000" };
    if (price >= 6000000) {
      var vat = price / 11;
      return { refund: Math.floor((vat * 0.9) / 100) * 100, band: "₩6,000,000+" };
    }
    for (var i = 0; i < BANDS.length; i++) {
      var b = BANDS[i];
      if (price >= b[0] && price <= b[1]) {
        return { refund: b[2], band: fmtWon(b[0]) + "–" + fmtWon(b[1]) };
      }
    }
    return { refund: 0, band: "—" };
  }

  function fmtWon(n) {
    return "₩" + Math.round(n).toLocaleString("en-US");
  }

  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function clampInt(input, min, max, fallback) {
    var v = parseInt(input.value, 10);
    if (isNaN(v)) v = fallback;
    if (v < min) v = min;
    if (v > max) v = max;
    return v;
  }

  // ---------- DOM ----------
  var form = document.getElementById("checkForm");
  var amountInput = document.getElementById("amount");
  var storeChips = document.querySelectorAll(".store-chip");
  var amountChips = document.querySelectorAll(".amount-chip");
  var storeHint = document.getElementById("storeHint");
  var resetBtn = document.getElementById("checkReset");
  var resultEl = document.getElementById("checkResult");
  var statusEl = document.getElementById("checkStatus");
  var capsEl = document.getElementById("checkCaps");
  var storeNoteEl = document.getElementById("storeNote");
  var addBtn = document.getElementById("addReceipt");
  var addNote = document.getElementById("addNote");
  var tripList = document.getElementById("tripList");
  var tripEmpty = document.getElementById("tripEmpty");
  var tripUsedEl = document.getElementById("tripUsed");
  var tripRefundEl = document.getElementById("tripRefund");
  var tripLeftEl = document.getElementById("tripLeft");
  var tripGaugeFill = document.getElementById("tripGaugeFill");
  var tripGaugeText = document.getElementById("tripGaugeText");
  var tripCountEl = document.getElementById("tripCount");
  var clearTripBtn = document.getElementById("clearTrip");
  var copyBtn = document.getElementById("copyPhrase");
  var phraseKo = document.getElementById("phraseKo");

  var clearArmed = false;
  var clearTimer = null;
  var copyTimer = null;

  function getVal(name) {
    var els = document.getElementsByName(name);
    for (var i = 0; i < els.length; i++) if (els[i].checked) return els[i].value;
    return "";
  }

  function setVal(name, value) {
    var els = document.getElementsByName(name);
    for (var i = 0; i < els.length; i++) els[i].checked = (els[i].value === value);
  }

  function selectedStore() {
    var cur = document.querySelector(".store-chip.is-active");
    var key = cur ? cur.getAttribute("data-store") : "oliveyoung";
    return STORES[key] ? key : "oliveyoung";
  }

  function setStore(key) {
    if (!STORES[key]) key = "oliveyoung";
    storeChips.forEach(function (c) {
      var on = c.getAttribute("data-store") === key;
      c.classList.toggle("is-active", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  // ---------- Stored receipts ----------
  function loadReceipts() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      var arr = JSON.parse(raw);
      if (!Array.isArray(arr)) return [];
      return arr.filter(function (r) {
        return r && typeof r.amount === "number" && r.amount > 0;
      });
    } catch (e) {
      return [];
    }
  }

  function saveReceipts(arr) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(arr));
    } catch (e) { /* storage blocked — tracker works for this visit only */ }
  }

  function tripSpent(receipts) {
    return receipts.reduce(function (sum, r) { return sum + r.amount; }, 0);
  }

  function tripRefundTotal(receipts) {
    return receipts.reduce(function (sum, r) { return sum + (r.refund || 0); }, 0);
  }

  // ---------- Read state ----------
  function readState() {
    var amount = clampInt(amountInput, 0, 50000000, 0);
    var passport = getVal("passport") === "yes";
    var sign = getVal("sign") || "yes";
    return { store: selectedStore(), amount: amount, passport: passport, sign: sign };
  }

  // ---------- Render result ----------
  function render() {
    var st = readState();
    var receipts = loadReceipts();
    var spent = tripSpent(receipts);
    var amount = st.amount;
    var res = refundFor(amount);
    var refund = res.refund;
    var pct = amount > 0 ? (refund / amount) * 100 : 0;

    var minOk = amount >= MIN;
    var perOk = amount > 0 && amount < PER_CAP;
    var tripWith = spent + amount;
    var tripOk = tripWith <= TRIP_CAP;
    var passportOk = st.passport;
    var signOk = st.sign === "yes";
    var signNo = st.sign === "no";
    var instantOk = minOk && perOk && tripOk && passportOk && signOk;
    var instantTotal = instantOk ? refund : 0;
    var payAtTill = instantOk ? (amount - refund) : amount;
    var tripAfter = instantOk ? tripWith : spent;
    var tripLeft = Math.max(0, TRIP_CAP - tripAfter);

    // Store hint
    storeHint.textContent = STORES[st.store].hint;

    // Amount chips
    amountChips.forEach(function (ch) {
      var on = Number(ch.getAttribute("data-amount")) === amount;
      ch.classList.toggle("is-active", on);
      ch.setAttribute("aria-pressed", on ? "true" : "false");
    });

    // ---- Hero result card ----
    var reason;
    if (amount <= 0) {
      reason = "Enter the total on one receipt (VAT included, before the refund comes off) to check your instant refund.";
    } else if (refund > 0) {
      reason = "That is about " + pct.toFixed(1) + "% of a " + fmtWon(amount) + " receipt using Global Tax Free's refund table. Refund operators' tables differ by a few hundred won — the figure on your receipt is final.";
    } else {
      reason = "Receipts under ₩15,000 do not qualify for a VAT refund of any kind.";
    }

    var statPayLabel = instantOk ? "You pay at the till" : "You pay at the till";
    var statPaySub = instantOk ? "with the instant refund" : "pay full price first";
    var statTripLabel = instantOk ? "Trip cap after this" : "Trip cap used so far";
    var statTripSub = instantOk ? "of ₩5,000,000 · " + fmtWon(tripLeft) + " left" : "of ₩5,000,000 · this one won't count";

    resultEl.innerHTML =
      '<section class="hero-result">' +
        '<div class="result-topline"><span class="pill">Instant refund check</span><span class="result-kicker">Korea VAT refund · 2026 rules</span></div>' +
        '<h3>' + fmtWon(refund) + '<small>' + (refund > 0 ? '≈ ' + pct.toFixed(1) + '% · ' + res.band : 'no refund on this receipt') + '</small></h3>' +
        '<p class="result-reason">' + esc(reason) + '</p>' +
        '<div class="result-stats four">' +
          '<div class="result-stat"><span class="label">Receipt total</span><span class="value">' + fmtWon(amount) + '</span><span class="sub">VAT included</span></div>' +
          '<div class="result-stat"><span class="label">' + statPayLabel + '</span><span class="value">' + fmtWon(payAtTill) + '</span><span class="sub">' + statPaySub + '</span></div>' +
          '<div class="result-stat"><span class="label">Instant refund now</span><span class="value">' + fmtWon(instantTotal) + '</span><span class="sub">' + (instantOk ? 'taken off at the till' : 'not available at the till') + '</span></div>' +
          '<div class="result-stat"><span class="label">' + statTripLabel + '</span><span class="value">' + fmtWon(tripAfter) + '</span><span class="sub">' + statTripSub + '</span></div>' +
        '</div>' +
      '</section>';

    // ---- Verdict status box ----
    var type = "ok";
    var icon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';
    var title, msg;
    var warnIcon = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 7v6M12 17h.01"/></svg>';

    if (amount <= 0) {
      type = "";
      title = "Type a receipt total to begin";
      msg = "For example ₩30,000 or ₩100,000. One receipt = one check; receipts from the same shop cannot be added together to reach the minimum.";
    } else if (!minOk) {
      type = "bad";
      icon = warnIcon;
      title = "Not eligible — under the ₩15,000 minimum";
      msg = "Add " + fmtWon(MIN - amount) + " more to this receipt (eligible items only) to reach ₩15,000. Two receipts from the same shop cannot be combined, and there is no refund of any kind below the minimum.";
    } else if (!perOk) {
      type = "warn";
      icon = warnIcon;
      title = "Too big for an instant refund — ₩1,000,000 or more";
      msg = "One purchase must be under ₩1,000,000 including tax (exactly ₩1,000,000 does not qualify). Ask the staff to split the payment into two receipts under ₩1,000,000 each — otherwise pay full price and claim at the airport or a city refund desk (up to ₩6,000,000 per receipt).";
    } else if (!tripOk) {
      type = "warn";
      icon = warnIcon;
      title = "Over the ₩5,000,000 trip cap";
      msg = "With " + fmtWon(spent) + " already in your tracker, this purchase would take your instant-refund total to " + fmtWon(tripWith) + ". Pay full price for this one and claim at the airport or a city refund desk instead — the cap counts every instant-refund purchase since you entered Korea.";
    } else if (!passportOk) {
      type = "warn";
      icon = warnIcon;
      title = "No physical passport — no instant refund";
      msg = "Shops have to scan the physical passport at the till; a phone photo, copy or ARC card is not accepted. You'll pay full price — ask for a tax refund slip and claim it at the airport kiosk or a city refund desk. You can still get about " + fmtWon(refund) + " back that way.";
    } else if (signNo) {
      type = "warn";
      icon = warnIcon;
      title = "No Tax Free sign — this shop may not refund";
      msg = "Only shops registered as tax refund stores can give a refund, and instant refund is an option they choose to offer. Ask at the counter first: if they are a Tax Free shop but don't do instant refunds, take the refund slip and claim at the airport or a city desk.";
    } else if (!signOk) {
      type = "warn";
      icon = warnIcon;
      title = "Ask before you pay — is it an instant-refund shop?";
      msg = "This estimate assumes the shop offers the instant refund. Look for the Tax Free / Immediate Tax Refund sticker or logotype at the door or till. If the cashier says no, ask for a refund slip and claim " + fmtWon(refund) + " at the airport or a city refund desk.";
    } else {
      type = "";
      title = "Eligible — pay " + fmtWon(payAtTill) + " at the till";
      msg = "Hand over your physical passport before paying (say “여권으로 즉시환급 해주세요”). The tax comes off the price, so you save about " + fmtWon(refund) + " (" + pct.toFixed(1) + "%). Keep the receipt and goods unopened for the airport — you take them out of Korea within 3 months.";
    }

    statusEl.className = "status-box" + (type ? " " + type : "");
    statusEl.setAttribute("role", "status");
    statusEl.innerHTML =
      '<span class="status-icon" aria-hidden="true">' + icon + '</span>' +
      '<div><strong>' + esc(title) + '</strong><p>' + esc(msg) + '</p></div>';

    // ---- Checks list ----
    function row(label, ok, text, maybe) {
      var cls = maybe ? "cap-check ask" : (ok ? "cap-check" : "cap-check no");
      var mark = maybe ? "Ask" : (ok ? "✓" : "✗");
      return '<li><span>' + label + '</span><span class="' + cls + '">' + text + ' ' + mark + '</span></li>';
    }
    var capsHTML = '<ul class="cap-list">' +
      row("₩15,000 minimum on this receipt", minOk, fmtWon(amount)) +
      row("Under ₩1,000,000 for one purchase", perOk, fmtWon(amount)) +
      row("Trip total stays ≤ ₩5,000,000", tripOk, fmtWon(spent + (amount > 0 ? amount : 0))) +
      row("Physical passport with you", passportOk, passportOk ? "Yes" : "No") +
      row("Store offers the instant refund", signOk, st.sign === "notsure" ? "Not sure" : (signOk ? "Yes" : "No"), st.sign === "notsure") +
      '</ul>';
    capsEl.innerHTML = capsHTML;

    // ---- Store note ----
    storeNoteEl.innerHTML =
      '<div class="option-head"><div class="option-name"><h3>' + esc(STORES[st.store].label) + ' — what counts</h3><span class="tag">Store rules</span></div></div>' +
      '<p class="store-note-body">' + STORES[st.store].note + '</p>';

    // ---- Add to trip button ----
    if (instantOk) {
      addBtn.disabled = false;
      addBtn.textContent = "Add " + fmtWon(amount) + " to my trip";
    } else {
      addBtn.disabled = true;
      addBtn.textContent = amount <= 0 ? "Enter a receipt total to add" : "Only instant-eligible receipts can be added";
    }

    renderTracker(receipts);
  }

  function renderTracker(receipts) {
    var spent = tripSpent(receipts);
    var refunded = tripRefundTotal(receipts);
    var left = Math.max(0, TRIP_CAP - spent);
    var pct = Math.min(100, (spent / TRIP_CAP) * 100);

    tripUsedEl.textContent = fmtWon(spent);
    tripRefundEl.textContent = fmtWon(refunded);
    tripLeftEl.textContent = fmtWon(left);
    tripCountEl.textContent = receipts.length + (receipts.length === 1 ? " receipt saved" : " receipts saved");
    tripGaugeFill.style.width = pct.toFixed(1) + "%";
    tripGaugeFill.classList.toggle("near", pct >= 85);
    var gauge = tripGaugeFill.parentElement;
    if (gauge) gauge.setAttribute("aria-valuenow", String(spent));
    tripGaugeText.textContent = fmtWon(spent) + " of ₩5,000,000 used · " + pct.toFixed(1) + "%";

    if (!receipts.length) {
      tripList.innerHTML = "";
      tripEmpty.hidden = false;
      return;
    }
    tripEmpty.hidden = true;
    var html = "";
    receipts.forEach(function (r, idx) {
      var s = STORES[r.store] ? STORES[r.store].label : "Tax Free shop";
      var date = "";
      if (r.ts) {
        try {
          date = new Date(r.ts).toLocaleDateString("en-US", { month: "short", day: "numeric" });
        } catch (e) { date = ""; }
      }
      html += '<li class="trip-item">' +
        '<div class="trip-item-main">' +
          '<span class="trip-store">' + esc(s) + '</span>' +
          '<span class="trip-meta">' + esc(date) + (date ? " · " : "") + 'refund ' + fmtWon(r.refund || refundFor(r.amount).refund) + '</span>' +
        '</div>' +
        '<div class="trip-item-right">' +
          '<strong>' + fmtWon(r.amount) + '</strong>' +
          '<button type="button" class="trip-remove" data-idx="' + idx + '" aria-label="Remove ' + esc(s) + ' receipt of ' + fmtWon(r.amount) + '">Remove</button>' +
        '</div>' +
      '</li>';
    });
    tripList.innerHTML = html;
    tripList.querySelectorAll(".trip-remove").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var i = parseInt(btn.getAttribute("data-idx"), 10);
        var arr = loadReceipts();
        if (i >= 0 && i < arr.length) {
          arr.splice(i, 1);
          saveReceipts(arr);
          render();
        }
      });
    });
  }

  // ---------- Events ----------
  function bind() {
    if (!form) return;

    form.addEventListener("input", function (e) {
      if (e.target === amountInput) {
        addNote.textContent = "";
        render();
      }
    });
    form.addEventListener("change", function (e) {
      var t = e.target;
      if (t === amountInput) {
        amountInput.value = clampInt(amountInput, 0, 50000000, 0);
      }
      addNote.textContent = "";
      render();
    });

    storeChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        setStore(chip.getAttribute("data-store"));
        addNote.textContent = "";
        render();
      });
    });

    amountChips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        amountInput.value = chip.getAttribute("data-amount");
        addNote.textContent = "";
        render();
      });
    });

    resetBtn.addEventListener("click", function () {
      setStore("oliveyoung");
      amountInput.value = 30000;
      setVal("passport", "yes");
      setVal("sign", "yes");
      addNote.textContent = "";
      render();
    });

    addBtn.addEventListener("click", function () {
      var st = readState();
      var receipts = loadReceipts();
      var spent = tripSpent(receipts);
      var res = refundFor(st.amount);
      var ok = st.amount >= MIN && st.amount < PER_CAP && spent + st.amount <= TRIP_CAP && st.passport && st.sign === "yes";
      if (!ok) return;
      receipts.push({ store: st.store, amount: st.amount, refund: res.refund, ts: Date.now() });
      saveReceipts(receipts);
      addNote.textContent = "Added — " + fmtWon(res.refund) + " refunded. Your trip total is now " + fmtWon(spent + st.amount) + " of ₩5,000,000. Enter your next receipt above.";
      amountInput.value = "";
      render();
    });

    clearTripBtn.addEventListener("click", function () {
      if (!clearArmed) {
        clearArmed = true;
        clearTripBtn.textContent = "Tap again to clear the trip";
        clearTripBtn.classList.add("is-armed");
        clearTimer = setTimeout(function () {
          clearArmed = false;
          clearTripBtn.textContent = "Start a new trip";
          clearTripBtn.classList.remove("is-armed");
        }, 8000);
      } else {
        clearTimeout(clearTimer);
        clearArmed = false;
        clearTripBtn.textContent = "Start a new trip";
        clearTripBtn.classList.remove("is-armed");
        saveReceipts([]);
        addNote.textContent = "";
        render();
      }
    });

    if (copyBtn && phraseKo) {
      copyBtn.addEventListener("click", function () {
        var text = phraseKo.textContent.trim();
        function done() {
          copyBtn.textContent = "Copied ✓";
          clearTimeout(copyTimer);
          copyTimer = setTimeout(function () { copyBtn.textContent = "Copy Korean text"; }, 1800);
        }
        function fallback() {
          try {
            var ta = document.createElement("textarea");
            ta.value = text;
            ta.setAttribute("readonly", "");
            ta.style.position = "fixed";
            ta.style.opacity = "0";
            document.body.appendChild(ta);
            ta.select();
            document.execCommand("copy");
            document.body.removeChild(ta);
            done();
          } catch (e) {
            copyBtn.textContent = "Select the text to copy";
          }
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else {
          fallback();
        }
      });
    }
  }

  function init() {
    bind();
    if (!document.querySelector(".store-chip.is-active")) setStore("oliveyoung");
    render();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
