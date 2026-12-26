/* Korea Travel Tools — Taxi Show-Me Korean Address Card (vanilla JS, no dependencies)
   Addresses checked 26 Dec 2026 against Kakao Map / road-name address listings. */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  /* ------------------------------------------------------------------ */
  /* Places (verified addresses)                                         */
  /* ------------------------------------------------------------------ */

  var PLACES = [
    { id: 'icn-t1', en: 'Incheon Airport – Terminal 1', ko: '인천국제공항 제1여객터미널', addr: '인천광역시 영종구 공항로 272' },
    { id: 'icn-t2', en: 'Incheon Airport – Terminal 2', ko: '인천국제공항 제2여객터미널', addr: '인천광역시 영종구 제2터미널대로 446' },
    { id: 'seoul-station', en: 'Seoul Station (KTX)', ko: '서울역', addr: '서울특별시 용산구 한강대로 405' },
    { id: 'myeongdong', en: 'Myeongdong Station', ko: '명동역', addr: '서울특별시 중구 퇴계로 지하 126' },
    { id: 'gyeongbokgung', en: 'Gyeongbokgung Palace', ko: '경복궁', addr: '서울특별시 종로구 사직로 161' },
    { id: 'nseoultower', en: 'N Seoul Tower', ko: 'N서울타워', addr: '서울특별시 용산구 남산공원길 105' },
    { id: 'namsan-cablecar', en: 'Namsan Cable Car', ko: '남산케이블카', addr: '서울특별시 중구 소파로 83' },
    { id: 'bukchon', en: 'Bukchon Hanok Village', ko: '북촌한옥마을', addr: '서울특별시 종로구 북촌로 53' },
    { id: 'insadong', en: 'Insadong', ko: '인사동 문화의거리', addr: '서울특별시 종로구 인사동10길 11-4' },
    { id: 'gwangjang', en: 'Gwangjang Market', ko: '광장시장', addr: '서울특별시 종로구 창경궁로 88' },
    { id: 'ddp', en: 'Dongdaemun Design Plaza (DDP)', ko: '동대문디자인플라자', addr: '서울특별시 중구 을지로 281' },
    { id: 'namdaemun', en: 'Namdaemun Market', ko: '남대문시장', addr: '서울특별시 중구 남대문시장4길 21' },
    { id: 'hongdae', en: 'Hongdae (Hongik Univ. Station)', ko: '홍대입구역', addr: '서울특별시 마포구 양화로 지하 160' },
    { id: 'itaewon', en: 'Itaewon Station', ko: '이태원역', addr: '서울특별시 용산구 이태원로 지하 177' },
    { id: 'gangnam', en: 'Gangnam Station', ko: '강남역', addr: '서울특별시 강남구 강남대로 지하 396' },
    { id: 'coex', en: 'COEX', ko: '코엑스', addr: '서울특별시 강남구 영동대로 513' },
    { id: 'lotte-world', en: 'Lotte World', ko: '롯데월드', addr: '서울특별시 송파구 올림픽로 240' },
    { id: 'express-bus', en: 'Express Bus Terminal Station', ko: '고속터미널역', addr: '서울특별시 서초구 신반포로 지하 188' },
    { id: 'yeouido-hangang', en: 'Yeouido Hangang Park', ko: '여의도한강공원', addr: '서울특별시 영등포구 여의동로 330' },
    { id: 'seoul-forest', en: 'Seoul Forest', ko: '서울숲', addr: '서울특별시 성동구 뚝섬로 273' }
  ];

  var STORE_KEY = 'korea-travel-tools:taxi-card:v1';

  /* ------------------------------------------------------------------ */
  /* Elements                                                            */
  /* ------------------------------------------------------------------ */

  var grid = $('#placeGrid');
  var searchInput = $('#placeSearch');
  var ownName = $('#ownName');
  var ownAddress = $('#ownAddress');
  var ownStatus = $('#ownStatus');
  var ownClear = $('#ownClear');
  var dcName = $('#dcName');
  var dcAddress = $('#dcAddress');
  var dcEn = $('#dcEn');
  var cardNote = $('#cardNote');
  var showBtn = $('#showBtn');
  var speakBtn = $('#speakBtn');
  var copyBtn = $('#copyBtn');
  var showStage = $('#showStage');
  var showName = $('#showName');
  var showAddress = $('#showAddress');
  var showEn = $('#showEn');
  var showClose = $('#showClose');

  var state = { id: 'gyeongbokgung', en: 'Gyeongbokgung Palace', ko: '경복궁', addr: '서울특별시 종로구 사직로 161' };
  var lastPresetId = 'gyeongbokgung';
  var mode = 'preset'; // 'preset' | 'custom'
  var wakeLock = null;
  var fsRequested = false;

  /* ------------------------------------------------------------------ */
  /* Helpers                                                             */
  /* ------------------------------------------------------------------ */

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify({ state: state, mode: mode })); } catch (e) { /* ignore */ }
  }

  function restore() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || !data.state) return;
      if (data.mode === 'custom' && (data.state.ko || data.state.addr)) {
        mode = 'custom';
        state = { id: null, en: data.state.en || '', ko: data.state.ko || '', addr: data.state.addr || '' };
        ownName.value = data.state.ko || '';
        ownAddress.value = data.state.addr || '';
      } else if (data.state.id) {
        var found = PLACES.filter(function (p) { return p.id === data.state.id; })[0];
        if (found) { mode = 'preset'; state = copyPlace(found); lastPresetId = found.id; }
      }
    } catch (e) { /* ignore */ }
  }

  function copyPlace(p) {
    return { id: p.id, en: p.en, ko: p.ko, addr: p.addr };
  }

  function displayParts() {
    if (mode === 'custom') {
      var ko = (state.ko || '').trim();
      var addr = (state.addr || '').trim();
      if (ko && addr) return { name: ko, address: addr, en: 'Your own place' };
      if (ko) return { name: ko, address: '', en: 'Your own place' };
      if (addr) return { name: addr, address: '', en: 'Your own place' };
      return null;
    }
    return { name: state.ko, address: state.addr, en: state.en };
  }

  /* ------------------------------------------------------------------ */
  /* Render                                                              */
  /* ------------------------------------------------------------------ */

  function renderPlaces(filter) {
    var q = (filter || '').trim().toLowerCase();
    var list = PLACES.filter(function (p) {
      if (!q) return true;
      return (p.en + ' ' + p.ko + ' ' + p.addr).toLowerCase().indexOf(q) !== -1;
    });
    grid.textContent = '';
    if (!list.length) {
      var empty = document.createElement('p');
      empty.className = 'place-empty';
      empty.textContent = 'No popular place matches “' + filter.trim() + '”. Type the Korean name or address in “Your own place” below.';
      grid.appendChild(empty);
      return;
    }
    list.forEach(function (p) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'place-btn';
      btn.dataset.id = p.id;
      btn.setAttribute('aria-pressed', mode === 'preset' && state.id === p.id ? 'true' : 'false');
      var en = document.createElement('span');
      en.className = 'pb-en';
      en.textContent = p.en;
      var ko = document.createElement('span');
      ko.className = 'pb-ko';
      ko.lang = 'ko';
      ko.textContent = p.ko;
      btn.appendChild(en);
      btn.appendChild(ko);
      grid.appendChild(btn);
    });
  }

  function render() {
    var parts = displayParts();
    if (!parts) {
      // Nothing custom typed and a preset is active; fall back to the last preset.
      mode = 'preset';
      state = copyPlace(PLACES.filter(function (p) { return p.id === lastPresetId; })[0] || PLACES[4]);
      parts = displayParts();
    }
    if (mode === 'preset') lastPresetId = state.id;
    dcName.textContent = parts.name;
    dcAddress.textContent = parts.address;
    dcAddress.hidden = !parts.address;
    dcEn.textContent = parts.en;
    dcEn.hidden = !parts.en;

    showName.textContent = parts.name;
    showAddress.textContent = parts.address;
    showAddress.hidden = !parts.address;
    showEn.textContent = parts.en;
    showEn.hidden = !parts.en;

    if (mode === 'custom') {
      ownStatus.textContent = 'Showing your own place on the card.';
      ownStatus.classList.add('is-live');
    } else {
      ownStatus.textContent = 'Using “' + state.en + '”.';
      ownStatus.classList.remove('is-live');
    }

    $$('.place-btn', grid).forEach(function (b) {
      b.setAttribute('aria-pressed', mode === 'preset' && b.dataset.id === state.id ? 'true' : 'false');
    });

    save();
    if (document.body.classList.contains('is-showing')) fitShow();
  }

  /* ------------------------------------------------------------------ */
  /* Custom place inputs                                                 */
  /* ------------------------------------------------------------------ */

  function onOwnInput() {
    var ko = ownName.value.trim();
    var addr = ownAddress.value.trim();
    if (!ko && !addr) {
      if (mode === 'custom') {
        mode = 'preset';
        var found = PLACES.filter(function (p) { return p.id === lastPresetId; })[0] || PLACES[4];
        state = copyPlace(found);
        render();
      }
      return;
    }
    mode = 'custom';
    state = { id: null, en: '', ko: ko, addr: addr };
    render();
  }

  ownName.addEventListener('input', onOwnInput);
  ownAddress.addEventListener('input', onOwnInput);
  ownClear.addEventListener('click', function () {
    ownName.value = '';
    ownAddress.value = '';
    mode = 'preset';
    state = copyPlace(PLACES.filter(function (p) { return p.id === lastPresetId; })[0] || PLACES[4]);
    render();
    ownName.focus();
  });

  /* ------------------------------------------------------------------ */
  /* Place grid + search                                                 */
  /* ------------------------------------------------------------------ */

  grid.addEventListener('click', function (e) {
    var btn = e.target.closest ? e.target.closest('.place-btn') : null;
    if (!btn) return;
    var p = PLACES.filter(function (x) { return x.id === btn.dataset.id; })[0];
    if (!p) return;
    mode = 'preset';
    state = copyPlace(p);
    ownName.value = '';
    ownAddress.value = '';
    render();
  });

  searchInput.addEventListener('input', function () {
    renderPlaces(searchInput.value);
  });

  /* ------------------------------------------------------------------ */
  /* Speak (Web Speech API)                                              */
  /* ------------------------------------------------------------------ */

  var canSpeak = 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';

  function koVoice() {
    if (!canSpeak) return null;
    var voices = window.speechSynthesis.getVoices() || [];
    for (var i = 0; i < voices.length; i++) {
      if ((voices[i].lang || '').toLowerCase().indexOf('ko') === 0) return voices[i];
    }
    return null;
  }

  function speak(text) {
    if (!canSpeak) return false;
    try {
      window.speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(text);
      u.lang = 'ko-KR';
      u.rate = 0.85;
      var v = koVoice();
      if (v) u.voice = v;
      window.speechSynthesis.speak(u);
      return true;
    } catch (e) {
      return false;
    }
  }

  if (!canSpeak) {
    speakBtn.disabled = true;
    speakBtn.title = 'This browser cannot read text aloud';
    $$('.ph-btn[data-say]').forEach(function (b) { b.disabled = true; });
  }
  if (canSpeak && typeof window.speechSynthesis.onvoiceschanged !== 'undefined') {
    // Voice list loads asynchronously in Chrome; nothing to do, koVoice() re-reads it each call.
  }

  speakBtn.addEventListener('click', function () {
    var parts = displayParts();
    if (!parts) return;
    var text = parts.name + (parts.address ? '. ' + parts.address : '') + '. 여기로 가 주세요.';
    if (speak(text)) noteTemp('Reading it aloud in Korean…');
  });

  /* ------------------------------------------------------------------ */
  /* Copy                                                                */
  /* ------------------------------------------------------------------ */

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  var noteTimer = null;
  function noteTemp(msg) {
    var original = 'Turn your screen brightness up when you show it. Nothing you type leaves this device.';
    cardNote.textContent = msg;
    if (noteTimer) clearTimeout(noteTimer);
    noteTimer = setTimeout(function () { cardNote.textContent = original; }, 2200);
  }

  copyBtn.addEventListener('click', function () {
    var parts = displayParts();
    if (!parts) return;
    var text = parts.name + (parts.address ? '\n' + parts.address : '');
    copyText(text).then(function (ok) {
      noteTemp(ok ? 'Copied: ' + parts.name : 'Could not copy — select the text on the card instead.');
    });
  });

  $$('.ph-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.hasAttribute('data-say')) {
        var said = speak(btn.getAttribute('data-say'));
        var old = btn.textContent;
        btn.textContent = said ? 'Playing…' : 'N/A';
        setTimeout(function () { btn.textContent = old; }, 1400);
        return;
      }
      var text = btn.getAttribute('data-copy') || '';
      var label = btn.textContent;
      copyText(text).then(function (ok) {
        btn.classList.add('is-done');
        btn.textContent = ok ? 'Copied' : 'Failed';
        setTimeout(function () {
          btn.classList.remove('is-done');
          btn.textContent = label;
        }, 1400);
      });
    });
  });

  /* ------------------------------------------------------------------ */
  /* Full-screen show mode                                               */
  /* ------------------------------------------------------------------ */

  function fitEl(el, maxPx, minPx, maxHeight) {
    el.style.fontSize = maxPx + 'px';
    var size = maxPx;
    var guard = 0;
    while (guard++ < 200 && size > minPx &&
      (el.scrollWidth > el.clientWidth + 1 || el.getBoundingClientRect().height > maxHeight + 1)) {
      size -= Math.max(1, Math.round(size * 0.05));
      el.style.fontSize = size + 'px';
    }
  }

  function fitShow() {
    if (!document.body.classList.contains('is-showing')) return;
    var card = showStage.querySelector('.show-card');
    var kicker = showStage.querySelector('.show-kicker');
    var cardH = card.clientHeight;
    if (cardH <= 0) return;

    var vw = window.innerWidth || 360;
    var vh = window.innerHeight || 640;

    // Reset to CSS defaults before measuring.
    showName.style.fontSize = '';
    showAddress.style.fontSize = '';

    var kickerH = kicker.offsetHeight;
    var enH = showEn.hidden ? 0 : showEn.offsetHeight;
    var gaps = 40;
    var nameMax = Math.max(120, Math.min(cardH * 0.5, vh * 0.34));
    var maxNamePx = Math.min(vw * 0.13, 170);
    fitEl(showName, maxNamePx, 26, nameMax);

    if (!showAddress.hidden) {
      var used = kickerH + showName.getBoundingClientRect().height + enH + gaps;
      var addrMax = Math.max(54, cardH - used);
      var maxAddrPx = Math.min(vw * 0.058, 68);
      fitEl(showAddress, maxAddrPx, 15, addrMax);
    }
  }

  function requestWakeLock() {
    try {
      if ('wakeLock' in navigator && navigator.wakeLock.request) {
        navigator.wakeLock.request('screen').then(function (lock) {
          wakeLock = lock;
          lock.addEventListener('release', function () { wakeLock = null; });
        }).catch(function () { /* ignore */ });
      }
    } catch (e) { /* ignore */ }
  }

  function releaseWakeLock() {
    try { if (wakeLock && wakeLock.release) wakeLock.release(); } catch (e) { /* ignore */ }
    wakeLock = null;
  }

  function openShow() {
    document.body.classList.add('is-showing');
    fitShow();
    requestAnimationFrame(fitShow);
    requestWakeLock();
    if (showStage.requestFullscreen) {
      fsRequested = true;
      try {
        var p = showStage.requestFullscreen();
        if (p && p.catch) p.catch(function () { fsRequested = false; });
      } catch (e) { fsRequested = false; }
    }
    try { showClose.focus(); } catch (e) { /* ignore */ }
  }

  function closeShow(exitFs) {
    document.body.classList.remove('is-showing');
    releaseWakeLock();
    if (exitFs !== false && document.fullscreenElement && document.exitFullscreen) {
      try { document.exitFullscreen(); } catch (e) { /* ignore */ }
    }
    fsRequested = false;
  }

  showBtn.addEventListener('click', openShow);
  showClose.addEventListener('click', function () { closeShow(true); });

  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && document.body.classList.contains('is-showing')) {
      closeShow(false);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('is-showing')) {
      closeShow(true);
    }
  });

  var resizeTimer = null;
  window.addEventListener('resize', function () {
    if (!document.body.classList.contains('is-showing')) return;
    if (resizeTimer) clearTimeout(resizeTimer);
    resizeTimer = setTimeout(fitShow, 120);
  });

  /* ------------------------------------------------------------------ */
  /* Init                                                                */
  /* ------------------------------------------------------------------ */

  restore();
  renderPlaces('');
  render();
})();
