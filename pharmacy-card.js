/* Korea Travel Tools — Korean Pharmacy "Show the Pharmacist" Symptom Card (2026) */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  var SYMPTOMS = {
    headache: {
      en: 'Headache', ko: '두통이 있어요.', rom: 'Du-tong-i it-seo-yo.',
      cvs: 'yes', cvsText: 'Tylenol 500 mg (8 tablets) is on the convenience-store list.',
      pharmText: 'Ibuprofen, migraine tablets and stronger pain relievers — the pharmacist chooses after asking about your symptoms.'
    },
    fever: {
      en: 'Fever', ko: '열이 나요.', rom: 'Yeol-i na-yo.',
      cvs: 'yes', cvsText: 'Tylenol 500 mg for adults; children’s Tylenol suspension and children’s Brufen syrup.',
      pharmText: 'Larger packs, child doses chosen by weight, fever patches and thermometers.'
    },
    sorethroat: {
      en: 'Sore throat', ko: '목이 아파요.', rom: 'Mok-i a-pa-yo.',
      cvs: 'limited', cvsText: 'Painkillers only (Tylenol 500 mg) — no throat spray or lozenges.',
      pharmText: 'Throat sprays, lozenges, medicated gargle and anti-inflammatory painkillers.'
    },
    cough: {
      en: 'Cough', ko: '기침이 나요.', rom: 'Gi-chim-i na-yo.',
      cvs: 'no', cvsText: 'No cough medicine of its own — only cold products for runny nose and aches.',
      pharmText: 'Cough syrups and tablets for a dry or chesty cough — ask which one fits.'
    },
    cold: {
      en: 'Cold — runny nose, sneezing', ko: '감기 기운이 있어요. 콧물이 나요.', rom: 'Gam-gi gi-un-i it-seo-yo. Kot-mul-i na-yo.',
      cvs: 'yes', cvsText: 'Pancol-A liquid (3 bottles) and Panpirin-T tablets (3 tablets).',
      pharmText: 'Full cold and flu remedies, nasal sprays and antihistamines.'
    },
    bodyache: {
      en: 'Body aches / flu feeling', ko: '몸살이 나요.', rom: 'Mom-sal-i na-yo.',
      cvs: 'yes', cvsText: 'Tylenol 500 mg, Panpirin-T.',
      pharmText: 'Anti-inflammatory painkillers and cold-and-flu combination medicines.'
    },
    indigestion: {
      en: 'Indigestion / heavy stomach', ko: '소화가 안 돼요.', rom: 'So-hwa-ga an dwae-yo.',
      cvs: 'yes', cvsText: 'Festal Gold, Festal Plus, Bearse and Dr. Bearse digestive tablets.',
      pharmText: 'Liquid digestives, antacids and stronger digestive enzymes.'
    },
    stomachache: {
      en: 'Stomach ache', ko: '배가 아파요.', rom: 'Bae-ga a-pa-yo.',
      cvs: 'no', cvsText: 'Only digestive enzymes — nothing for stomach cramps or pain.',
      pharmText: 'Antispasmodics, antacids and reflux medicines — the pharmacist will ask where and how it hurts.'
    },
    diarrhea: {
      en: 'Diarrhea', ko: '설사를 해요.', rom: 'Seol-sa-reul hae-yo.',
      cvs: 'no', cvsText: 'Anti-diarrheals are not on the convenience-store list.',
      pharmText: 'Anti-diarrheals (Smecta, Lopmin, Jeongnohwan) and rehydration salts.'
    },
    constipation: {
      en: 'Constipation', ko: '변비예요.', rom: 'Byeon-bi-ye-yo.',
      cvs: 'no', cvsText: 'Not available at convenience stores.',
      pharmText: 'Laxatives and stool softeners over the counter — ask the pharmacist.'
    },
    allergy: {
      en: 'Allergy / hives', ko: '알레르기 증상이 있어요. 두드러기가 나요.', rom: 'Al-le-reu-gi jeung-sang-i it-seo-yo. Du-deu-reo-gi-ga na-yo.',
      cvs: 'no', cvsText: 'Antihistamines are not on the convenience-store list.',
      pharmText: 'Antihistamines (Zyrtec, Claritin, Allegra) and anti-itch cream — pharmacy only.'
    },
    period: {
      en: 'Menstrual cramps', ko: '생리통이 심해요.', rom: 'Saeng-ni-tong-i sim-hae-yo.',
      cvs: 'limited', cvsText: 'Tylenol 500 mg only — ibuprofen tablets are not sold at convenience stores.',
      pharmText: 'Ibuprofen products for period pain (e.g. Easyen 6 Eve), Women’s Tylenol and heat patches.'
    },
    motion: {
      en: 'Motion sickness', ko: '멀미가 나요.', rom: 'Meol-mi-ga na-yo.',
      cvs: 'no', cvsText: 'Not available at convenience stores.',
      pharmText: 'Motion-sickness tablets (Bonaling) and behind-the-ear patches (Kimite) — patches go on hours before travel.'
    },
    cut: {
      en: 'Cut, scrape or blister', ko: '상처가 났어요. 발에 물집이 났어요.', rom: 'Sang-cheo-ga nas-seo-yo. Bal-e mul-jip-i nas-seo-yo.',
      cvs: 'no', cvsText: 'Convenience stores sell ordinary bandages and blister plasters, but no ointment or antiseptic.',
      pharmText: 'Antiseptic, antibiotic ointment, liquid bandage and larger dressings.'
    },
    bite: {
      en: 'Insect bite / itch', ko: '벌레에 물렸어요. 가려워요.', rom: 'Beol-le-e mul-lyeot-seo-yo. Ga-ryeo-wo-yo.',
      cvs: 'no', cvsText: 'Not available at convenience stores.',
      pharmText: 'Anti-itch cream, antihistamine tablets and cooling gel.'
    },
    eye: {
      en: 'Eye irritation / dryness', ko: '눈이 가려워요. 눈이 건조해요.', rom: 'Nun-i ga-ryeo-wo-yo. Nun-i geon-jo-hae-yo.',
      cvs: 'no', cvsText: 'Not available at convenience stores.',
      pharmText: 'Eye drops (artificial tears, anti-allergy drops) — pharmacy only.'
    }
  };

  var DURATIONS = {
    today: { ko: '오늘부터 아파요.', rom: 'O-neul-bu-teo a-pa-yo.', en: 'It started today.' },
    d2: { ko: '이틀 전부터 아파요.', rom: 'I-teul jeon-bu-teo a-pa-yo.', en: 'It started two days ago.' },
    week: { ko: '일주일 넘게 아파요.', rom: 'Il-ju-il neom-ge a-pa-yo.', en: 'It has lasted more than a week.' },
    none: { ko: '', rom: '', en: '' }
  };

  var AGES = {
    under2: { ko: '2세 미만', en: 'a child under 2' },
    a26: { ko: '만 2~6세', en: 'a child aged 2–6' },
    a711: { ko: '만 7~11세', en: 'a child aged 7–11' },
    a1217: { ko: '만 12~17세', en: 'a teenager aged 12–17' }
  };

  var VERDICT = { yes: 'Yes', limited: 'Only partly', no: 'No' };

  var state = {
    symptom: 'headache',
    person: 'adult',
    age: 'a26',
    duration: 'today',
    pregnant: false,
    breastfeeding: false,
    allergy: false,
    meds: false
  };

  function buildCard() {
    var s = SYMPTOMS[state.symptom];
    var d = DURATIONS[state.duration];
    var ko1 = s.ko + (d.ko ? ' ' + d.ko : '');
    var rom1 = s.rom + (d.rom ? ' ' + d.rom : '');
    var en1 = s.en + (d.en ? ' ' + d.en : '');

    var personKo, personEn;
    if (state.person === 'child') {
      var a = AGES[state.age];
      personKo = '어린이 (' + a.ko + ')';
      personEn = a.en;
    } else {
      personKo = '성인';
      personEn = 'an adult';
    }

    var preg;
    if (state.pregnant) { preg = '임신 중이에요.'; }
    else if (state.breastfeeding) { preg = '수유 중이에요.'; }
    else { preg = '아니에요.'; }

    var allergy = state.allergy ? '있어요.' : '없어요.';
    var meds = state.meds ? '먹고 있어요.' : '없어요.';

    var lines = [
      '증상: ' + ko1,
      '복용 대상: ' + personKo,
      '임신·수유: ' + preg,
      '약 알레르기: ' + allergy,
      '복용 중인 약: ' + meds,
      '처방전 없이 살 수 있는 약 주세요.'
    ];

    var enParts = [en1, 'For ' + personEn + '.'];
    if (state.pregnant) enParts.push('I am pregnant.');
    else if (state.breastfeeding) enParts.push('I am breastfeeding.');
    else enParts.push('Not pregnant or breastfeeding.');
    enParts.push(state.allergy ? 'I have a medicine allergy.' : 'No medicine allergy.');
    enParts.push(state.meds ? 'I am taking other medicines.' : 'I take no other medicines.');
    enParts.push('Please give me medicine I can buy without a prescription.');

    return { ko: lines.join('\n'), rom: rom1, en: enParts.join(' '), symptom: s, chipEn: s.en, chipKo: personKo };
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    return n;
  }

  function renderWhere(s) {
    var cvsRow = $('whereCvs');
    cvsRow.className = 'where-row cvs-' + s.cvs;
    cvsRow.innerHTML = '';
    cvsRow.appendChild(el('strong', 'where-name', '24-hour convenience store'));
    var v = el('span', 'verdict ' + s.cvs, VERDICT[s.cvs]);
    cvsRow.appendChild(v);
    cvsRow.appendChild(document.createTextNode(s.cvsText));

    var phRow = $('wherePharm');
    phRow.innerHTML = '';
    phRow.appendChild(el('strong', 'where-name', 'Pharmacy (약국)'));
    phRow.appendChild(el('span', 'verdict yes', 'Yes'));
    phRow.appendChild(document.createTextNode(s.pharmText));
  }

  function renderCard() {
    var c = buildCard();
    $('cardKo').textContent = c.ko;
    $('cardRom').textContent = c.rom;
    $('cardEn').textContent = c.en;
    $('cardChips').textContent = c.chipEn + ' · ' + (state.person === 'child' ? 'child' : 'adult');
    renderWhere(c.symptom);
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

  function syncPerson() {
    $('childAgeWrap').hidden = state.person !== 'child';
  }

  function init() {
    var chips = document.querySelectorAll('.sym-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        state.symptom = btn.dataset.sym;
        for (var k = 0; k < chips.length; k++) {
          var on = chips[k] === btn;
          chips[k].classList.toggle('is-active', on);
          chips[k].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        renderCard();
      });
    }

    var personRadios = document.querySelectorAll('input[name="person"]');
    for (var p = 0; p < personRadios.length; p++) {
      personRadios[p].addEventListener('change', function (e) {
        state.person = e.target.value;
        syncPerson();
        renderCard();
      });
    }

    $('childAge').addEventListener('change', function (e) {
      state.age = e.target.value;
      renderCard();
    });

    $('duration').addEventListener('change', function (e) {
      state.duration = e.target.value;
      renderCard();
    });

    var flagBoxes = document.querySelectorAll('input[name="flag"]');
    for (var f = 0; f < flagBoxes.length; f++) {
      flagBoxes[f].addEventListener('change', function (e) {
        state[e.target.value] = e.target.checked;
        renderCard();
      });
    }

    $('cardReset').addEventListener('click', function () {
      state.symptom = 'headache'; state.person = 'adult'; state.age = 'a26'; state.duration = 'today';
      state.pregnant = false; state.breastfeeding = false; state.allergy = false; state.meds = false;
      for (var c = 0; c < chips.length; c++) {
        var on = chips[c].dataset.sym === 'headache';
        chips[c].classList.toggle('is-active', on);
        chips[c].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      document.querySelector('input[name="person"][value="adult"]').checked = true;
      document.querySelector('input[name="person"][value="child"]').checked = false;
      $('childAge').value = 'a26';
      $('duration').value = 'today';
      for (var f2 = 0; f2 < flagBoxes.length; f2++) flagBoxes[f2].checked = false;
      syncPerson();
      renderCard();
    });

    $('copyCard').addEventListener('click', function (e) {
      copyText($('cardKo').textContent, e.currentTarget);
    });

    $('showCard').addEventListener('click', function () {
      openBig('Show this to the pharmacist', $('cardKo').textContent, $('cardRom').textContent, '“' + $('cardEn').textContent + '”', true);
    });

    var speakBtn = $('speakCard');
    if ('speechSynthesis' in window) {
      speakBtn.addEventListener('click', function () { speak($('cardKo').textContent, speakBtn); });
    } else {
      speakBtn.hidden = true;
    }

    /* ---- Phrase cards: copy ---- */
    var copyBtns = document.querySelectorAll('.copy-btn[data-copy]');
    for (var c2 = 0; c2 < copyBtns.length; c2++) {
      copyBtns[c2].addEventListener('click', function (e) {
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
        var card = btn.closest('.ph-card');
        if (!card) return;
        var who = card.querySelector('.ph-what');
        openBig(who ? who.textContent : 'Show this to the pharmacist',
          card.querySelector('.ph-ko').textContent,
          card.querySelector('.ph-rom').textContent,
          '“' + card.querySelector('.ph-en').textContent + '”', false);
      });
    }

    /* ---- Phrase cards: filter ---- */
    var filters = document.querySelectorAll('.phrase-filter .chip');
    var cards = document.querySelectorAll('.ph-card');
    for (var ff = 0; ff < filters.length; ff++) {
      filters[ff].addEventListener('click', function (e) {
        var chip = e.currentTarget;
        var cat = chip.dataset.filter;
        var all = document.querySelectorAll('.phrase-filter .chip');
        for (var m = 0; m < all.length; m++) {
          all[m].classList.toggle('is-active', all[m] === chip);
          all[m].setAttribute('aria-pressed', all[m] === chip ? 'true' : 'false');
        }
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

    syncPerson();
    renderCard();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
