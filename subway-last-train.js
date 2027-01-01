/* Korea Travel Tools — Seoul Subway Last Train & Night Bus Finder (2027) */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };

  /* ------------------------------------------------------------------ *
   *  Area data — first/last trains from Seoul Metro station timetables
   *  (Seoul Open Data Plaza, collected 28 Dec 2026; cross-checked 23 Dec 2026 & 1 Jan 2027)
   * ------------------------------------------------------------------ */

  var AREAS = {
    hongdae: {
      name: 'Hongdae', ko: '홍대입구', stationKo: '홍대입구역', stationRom: 'Hong-dae-ip-gu-yeok', stationEn: 'Hongik Univ. (Hongdae) Station',
      lat: 37.5572, lng: 126.9245, lines: ['2', 'AREX'],
      rows: [
        { line: 'Line 2', cls: 'l2', dir: 'Inner loop — toward Sinchon · City Hall · Euljiro', first: '05:30', wd: '00:49', we: '23:49', note: 'Last train ends at Euljiro 1-ga. Last one to Seongsu 00:33 (weekdays).' },
        { line: 'Line 2', cls: 'l2', dir: 'Outer loop — toward Hapjeong · Sindorim · Sadang', first: '05:30', wd: '00:50', we: '23:51', note: 'Last train ends at Sindorim. Last one to Seoul Nat’l Univ. 00:36 (weekdays).' },
        { line: 'AREX', cls: 'l4', dir: 'Toward Seoul Station', first: '05:34', wd: '00:31', we: '00:31', note: 'Same time every day.' },
        { line: 'AREX', cls: 'l4', dir: 'Toward Incheon Airport T2', first: '05:28', wd: '23:48', we: '23:48', note: 'Same time every day. Incheon Airport T1 comes before T2.' }
      ],
      lateNote: 'Heading to Gangnam on Line 2? The last train that actually reaches Gangnam leaves Hongdae about 00:15 on weekdays and 23:16 on weekends and holidays — the later 00:49 / 00:50 departures stop short.',
      nights: ['N26', 'N51', 'N62', 'N72', 'N73', 'firefly']
    },
    myeongdong: {
      name: 'Myeongdong', ko: '명동', stationKo: '명동역', stationRom: 'Myeong-dong-yeok', stationEn: 'Myeongdong Station',
      lat: 37.5609, lng: 126.9862, lines: ['4'],
      rows: [
        { line: 'Line 4', cls: 'l4', dir: 'Northbound — toward Chungmuro · Dongdaemun · Hansung Univ.', first: '05:33', wd: '00:50', we: '23:48', note: 'Last train ends at Hansung Univ. Last to Jinjeop 00:04, to Bulamsan 00:32 (weekdays).' },
        { line: 'Line 4', cls: 'l4', dir: 'Southbound — toward Seoul Station · Sadang · Oido', first: '05:43', wd: '00:57', we: '23:57', note: 'The 00:57 train stops at Seoul Station, just two stops away. Last to Sadang 00:38, to Oido 23:08 (weekdays).' }
      ],
      lateNote: 'Myeongdong’s headline 00:57 last train only takes you to Seoul Station. For Sadang or the south end of Line 4, be on board about 20 minutes earlier.',
      nights: ['N16', 'firefly']
    },
    gangnam: {
      name: 'Gangnam', ko: '강남', stationKo: '강남역', stationRom: 'Gang-nam-yeok', stationEn: 'Gangnam Station',
      lat: 37.4979, lng: 127.0276, lines: ['2', 'SB'],
      rows: [
        { line: 'Line 2', cls: 'l2', dir: 'Inner loop — toward Gyodae · Sadang · Sindorim', first: '05:36', wd: '00:46', we: '23:45', note: 'Last train ends at Seoul Nat’l Univ. Last to Sindorim 00:33, to Hongdae 00:21 (weekdays; 23:24 on weekends).' },
        { line: 'Line 2', cls: 'l2', dir: 'Outer loop — toward Yeoksam · Seolleung · Samseong', first: '05:44', wd: '00:54', we: '23:55', note: 'Last train ends at Samseong, three stops on. Last to Seongsu 00:38 (weekdays).' },
        { line: 'Shinbundang', cls: 'l8', dir: 'Toward Sinsa', first: '05:48', wd: '00:36', we: '00:00', note: 'Separate operator — own timetable, not covered by the Climate Card.' },
        { line: 'Shinbundang', cls: 'l8', dir: 'Toward Jeongja · Gwanggyo', first: '05:35', wd: '00:27', we: '23:54', note: 'Last to Gwanggyo 00:03 (weekdays) / 23:30 (weekends).' }
      ],
      lateNote: 'The 00:54 Line 2 train at Gangnam goes only to Samseong. For Jamsil or Seongsu, take an earlier one — and for Hongdae the last train is 00:21 on weekdays, 23:24 on weekends.',
      nights: ['N13', 'N31', 'N37', 'N61', 'N64', 'N75', 'firefly']
    },
    itaewon: {
      name: 'Itaewon', ko: '이태원', stationKo: '이태원역', stationRom: 'I-tae-won-yeok', stationEn: 'Itaewon Station',
      lat: 37.5345, lng: 126.9946, lines: ['6'],
      rows: [
        { line: 'Line 6', cls: 'l6', dir: 'Toward Gongdeok · Eungam', first: '05:38', wd: '00:48', we: '23:59', note: 'Late trains end at Gongdeok. Last one to Eungam 00:13 (weekdays).' },
        { line: 'Line 6', cls: 'l6', dir: 'Toward Hangangjin · Bonghwasan · Sinnae', first: '05:41', wd: '00:48', we: '23:59', note: 'Late trains end at Hangangjin, one stop on. Last to Bonghwasan 00:30, to Sinnae 00:10 (weekdays).' }
      ],
      lateNote: 'Itaewon’s two 00:48 Line 6 last trains barely leave the neighbourhood: one ends at Gongdeok, the other at Hangangjin. On weekends the last train is 23:59.',
      nights: ['N31', 'N72']
    },
    seongsu: {
      name: 'Seongsu', ko: '성수', stationKo: '성수역', stationRom: 'Seong-su-yeok', stationEn: 'Seongsu Station',
      lat: 37.5446, lng: 127.0559, lines: ['2'],
      rows: [
        { line: 'Line 2', cls: 'l2', dir: 'Inner loop — toward Konkuk Univ. · Jamsil · Gangnam', first: '05:30', wd: '00:44', we: '23:42', note: 'Last train ends at Samseong. Last to Seoul Nat’l Univ. 00:24, to Sindorim 00:11 (weekdays).' },
        { line: 'Line 2', cls: 'l2', dir: 'Outer loop — toward Ttukseom · Wangsimni · City Hall', first: '05:30', wd: '00:45', we: '23:42', note: 'Last train ends at Euljiro 1-ga. Last to Hongdae 00:33, to Sindorim 00:22 (weekdays).' },
        { line: 'Line 2 branch', cls: 'l2', dir: 'Toward Sinseol-dong', first: '05:30', wd: '00:51', we: '23:51', note: 'Shuttle along the Seongsu branch.' }
      ],
      lateNote: 'Seongsu shuts about an hour earlier than central Seoul on weekends and holidays: 23:42, against 00:44–00:51 on weekdays.',
      nights: ['N62', 'N73']
    },
    ddp: {
      name: 'Dongdaemun (DDP)', ko: '동대문', stationKo: '동대문역사문화공원역', stationRom: 'Dong-dae-mun-yeok-sa-mun-hwa-gong-won-yeok', stationEn: 'Dongdaemun History & Culture Park (DDP) Station',
      lat: 37.5652, lng: 127.0077, lines: ['2', '4'],
      rows: [
        { line: 'Line 2', cls: 'l2', dir: 'Inner loop — toward Seongsu · Jamsil', first: '05:35', wd: '00:50', we: '23:50', note: 'Last train ends at Seongsu.' },
        { line: 'Line 2', cls: 'l2', dir: 'Outer loop — toward Euljiro · City Hall · Hongdae', first: '05:40', wd: '00:56', we: '23:55', note: 'Last train ends at Euljiro 1-ga. Last to Hongdae 00:44, to Sindorim 00:33 (weekdays).' },
        { line: 'Line 4', cls: 'l4', dir: 'Northbound — toward Hansung Univ. · Jinjeop', first: '05:37', wd: '00:54', we: '23:52', note: 'Last train ends at Hansung Univ.; last to Jinjeop 00:08, to Bulamsan 00:36 (weekdays).' },
        { line: 'Line 4', cls: 'l4', dir: 'Southbound — toward Seoul Station · Sadang', first: '05:39', wd: '00:53', we: '23:53', note: 'Last train ends at Seoul Station; last to Sadang 00:34, to Oido 23:04 (weekdays).' },
        { line: 'Line 5', cls: 'l5', dir: 'Toward Aeogae · Banghwa', first: '05:37', wd: '00:48', we: '23:52', note: 'Last train ends at Aeogae; last to Banghwa 00:09 (weekdays).' },
        { line: 'Line 5', cls: 'l5', dir: 'Toward Gunja · Macheon · Hanam', first: '05:51', wd: '00:44', we: '23:58', note: 'Last train ends at Gunja; last to Macheon 00:10, to Hanam Geomdansan 00:02 (weekdays).' }
      ],
      lateNote: 'DDP is a good late-night hub: three lines, and the 00:56 Line 2 train toward Hongdae (00:44 to Hongdae) or the 00:53 Line 4 to Seoul Station keep you moving on weekdays. On weekends the last trains are about an hour earlier — around 23:50.',
      nights: ['N13', 'N15', 'N16', 'N26', 'N30', 'N51', 'N62', 'firefly']
    },
    jamsil: {
      name: 'Jamsil', ko: '잠실', stationKo: '잠실역', stationRom: 'Jam-sil-yeok', stationEn: 'Jamsil Station',
      lat: 37.5133, lng: 127.1001, lines: ['2', '8'],
      rows: [
        { line: 'Line 2', cls: 'l2', dir: 'Inner loop — toward Samseong · Gangnam', first: '05:40', wd: '00:54', we: '23:54', note: 'Last train ends at Samseong. Last to Gangnam 00:34, to Hongdae 00:09 (weekdays; 23:13 weekends).' },
        { line: 'Line 2', cls: 'l2', dir: 'Outer loop — toward Seongsu · Wangsimni', first: '05:36', wd: '00:50', we: '23:50', note: 'Last train ends at Seongsu.' },
        { line: 'Line 8', cls: 'l8', dir: 'Toward Amsa · Byeollae', first: '05:30', wd: '00:47', we: '23:50', note: 'Last train ends at Amsa; last to Byeollae 00:34 (weekdays).' },
        { line: 'Line 8', cls: 'l8', dir: 'Toward Garak Market · Moran', first: '05:38', wd: '00:54', we: '23:51', note: 'Last train ends at Garak Market; last to Moran 00:35 (weekdays).' }
      ],
      lateNote: 'From Jamsil the last Line 2 train to Hongdae is 00:09 on weekdays but only 23:13 on weekends and holidays — one of the biggest weekday–weekend gaps in Seoul.',
      nights: ['N13', 'N31', 'N73']
    },
    seoulstation: {
      name: 'Seoul Station', ko: '서울역', stationKo: '서울역', stationRom: 'Seo-ul-lyeok', stationEn: 'Seoul Station',
      lat: 37.5547, lng: 126.9707, lines: ['1', '4', 'AREX'],
      rows: [
        { line: 'Line 1', cls: 'l1', dir: 'Northbound — toward City Hall · Dongdaemun · Kwangwoon Univ.', first: '05:20', wd: '00:48', we: '00:00', note: 'Weekday last ends at Dongmyo; last to Kwangwoon Univ. 00:00, to Uijeongbu 23:33 (weekdays).' },
        { line: 'Line 1', cls: 'l1', dir: 'Southbound — toward Guro · Incheon · Suwon', first: '05:19', wd: '00:12', we: '00:07', note: 'Weekday last ends at Guro; last to Incheon 23:33 (weekdays) / 23:26 (weekends).' },
        { line: 'Line 4', cls: 'l4', dir: 'Northbound — toward Myeongdong · Dongdaemun', first: '05:30', wd: '00:47', we: '23:44', note: 'Last train ends at Hansung Univ.; last to Jinjeop 00:00, to Bulamsan 00:28 (weekdays).' },
        { line: 'Line 4', cls: 'l4', dir: 'Southbound — toward Sadang · Oido', first: '05:47', wd: '00:42', we: '23:44', note: 'Last train ends at Sadang; last to Oido 23:12 (weekdays).' },
        { line: 'AREX', cls: 'l4', dir: 'Toward Incheon Airport T2', first: '05:20', wd: '23:40', we: '23:40', note: 'Same every day. All-stop train, about 59 min to T1. Last Express leaves 23:00.' },
        { line: 'GTX-A', cls: 'l5', dir: 'Toward Unjeong', first: '05:30', wd: '00:38', we: '00:38', note: 'Same every day. Not covered by the Climate Card.' }
      ],
      lateNote: 'Seoul Station has the latest trains in central Seoul — 00:58 from City Hall on Line 1, 00:47 on Line 4 here — but the AREX to Incheon Airport leaves at 23:40 every night. If you are flying out, that is your real deadline (see our Incheon Airport guide).',
      nights: ['N15', 'N16', 'N26', 'N30', 'N37', 'N51', 'N62', 'N75', 'firefly']
    },
    cityhall: {
      name: 'City Hall · Gwanghwamun', ko: '시청·광화문', stationKo: '시청역', stationRom: 'Si-cheong-yeok', stationEn: 'City Hall Station (Gwanghwamun is one stop on Line 5)',
      lat: 37.5657, lng: 126.9770, lines: ['1', '2'],
      rows: [
        { line: 'Line 1', cls: 'l1', dir: 'Toward Dongdaemun · Dongducheon', first: '05:23', wd: '00:50', we: '00:02', note: 'Weekend last ends at Kwangwoon Univ.' },
        { line: 'Line 1', cls: 'l1', dir: 'Toward Seoul Station · Incheon', first: '05:28', wd: '00:58', we: '00:05', note: 'Weekend last ends at Guro.' },
        { line: 'Line 2', cls: 'l2', dir: 'Toward Euljiro · Seongsu', first: '05:39', wd: '00:58', we: '23:58', note: 'Last train ends at Euljiro 1-ga.' },
        { line: 'Line 2', cls: 'l2', dir: 'Toward Hongdae · Sinchon', first: '05:32', wd: '00:51', we: '23:51', note: 'Last train ends at Hongik Univ.' }
      ],
      lateNote: 'City Hall has the latest central departures on Line 1 (00:58) and Line 2 (00:58) on weekdays. Timetable shown is City Hall station — Gwanghwamun is one stop away on Line 5, with its own timetable.',
      nights: ['N73', 'N16', 'N26', 'N37', 'N51', 'N75', 'firefly']
    }
  };

  /* ------------------------------------------------------------------ *
   *  14 Seoul Owl buses (올빼미버스) — Seoul Metropolitan Government notice,
   *  page revised 20 March 2026; first/last are departures from the origin stop
   * ------------------------------------------------------------------ */

  var NBUS = {
    N13: { ends: 'Sanggye-dong ↔ Jangji-dong', stops: 'Nowon · Cheongnyangni · Dongdaemun · Sinsa · Gangnam · Jamsil', runs: '23:30–03:40', every: '20–30 min' },
    N15: { ends: 'Ui-dong ↔ Sadang', stops: 'Suyu · Mia · Dongdaemun · Jongno 3-ga · Seoul Station · Noryangjin · Sadang', runs: '23:30–03:30', every: '15–30 min' },
    N16: { ends: 'Dobongsan ↔ Onsu', stops: 'Suyu · Mia · Hyehwa · Dongdaemun · Chungmuro · Myeongdong · Gwanghwamun · Seoul Station · Gongdeok · Yeongdeungpo', runs: '23:50–03:45', every: '20–30 min' },
    N26: { ends: 'Banghwa-dong ↔ Sinnae-dong', stops: 'Hapjeong · Hongdae · Ewha · Seoul Station · Gwanghwamun · Jongno 3-ga · Dongdaemun · Cheongnyangni', runs: '00:00–03:25', every: '20–25 min' },
    N30: { ends: 'Gangil-dong ↔ Seoul Station', stops: 'Cheonho · Dongdaemun · Seoul Station', runs: '23:10–03:50', every: '30–35 min' },
    N31: { ends: 'Gangil-dong ↔ Jeongneung-dong', stops: 'Cheonho · Jamsil · Samseong · Gangnam · Sinsa · Itaewon · Jongno 3-ga · Hyehwa', runs: '23:30–03:50', every: '35–40 min' },
    N37: { ends: 'Jangji-dong ↔ Jingwan-dong', stops: 'Yangjae · Gangnam · Sinsa · Jonggak · Gwanghwamun · Seoul Station · Yeonsinnae', runs: '00:00–03:10', every: '25–30 min' },
    N51: { ends: 'Siheung-dong ↔ Hagye-dong', stops: 'Guro Digital Complex · Sindorim · Yeongdeungpo · Hapjeong · Hongdae · Seoul Station · Gwanghwamun · Dongdaemun', runs: '23:40–03:45', every: '30 min' },
    N61: { ends: 'Sinjeong-dong ↔ Sanggye-dong', stops: 'Sillim · Seoul Nat’l Univ. · Gyodae · Gangnam · Samseong · Cheongdam · Konkuk Univ. · Nowon', runs: '23:40–04:10', every: '10–30 min' },
    N62: { ends: 'Sinjeong-dong ↔ Myeonmok-dong', stops: 'Mokdong · Hapjeong · Hongdae · Ewha · Seoul Station · Jongno 3-ga · Dongdaemun · Wangsimni · Seongsu · Konkuk Univ.', runs: '23:40–03:10', every: '15–20 min' },
    N64: { ends: 'Gaehwa-dong ↔ Yeomgok-dong', stops: 'Mokdong · Yeongdeungpo · Noryangjin · Gyodae · Gangnam · Yeoksam', runs: '23:40–03:15', every: '30–35 min' },
    N72: { ends: 'Susaek-dong ↔ Sinnae-dong', stops: 'Hapjeong · Hongdae · Sinchon · Gongdeok · Itaewon · Cheongnyangni', runs: '23:30–03:45', every: '30–40 min' },
    N73: { ends: 'Gusan-dong ↔ Jangji-dong', stops: 'Hongdae · Ewha · City Hall · Wangsimni · Seongsu · Konkuk Univ. · Jamsil', runs: '23:30–03:35', every: '35 min' },
    N75: { ends: 'Jingwan-dong ↔ Sillim-dong', stops: 'Yeonsinnae · Ewha · Seoul Station · Gwanghwamun · Nonhyeon · Gangnam · Gyodae · Seoul Nat’l Univ.', runs: '23:30–03:50', every: '25–30 min' }
  };

  var FIREFLY = {
    ends: 'Gangnam ↔ Hongdae (Firefly 01 · 반딧불이01)',
    stops: 'Gangnam · Nonhyeon · Express Bus Terminal · Banpo Hangang Park · Seoul Station · Hoehyeon · Myeongdong · Chungmuro · DDP · Euljiro 1-ga · City Hall · Gwanghwamun · Chungjeongno · Ewha · Sinchon · Hongdae',
    runs: 'Leaves Gangnam 23:20–02:10 · about 00:35 from Hongdae',
    every: '20–30 min · 8 runs a night · every day',
    fare: '₩3,000 (seated coach)'
  };

  /* Routes that share no subway line — hand-checked transfers */
  var SPECIAL = {
    'myeongdong>hongdae': { text: 'Line 4 two stops to Seoul Station, then AREX one stop to Hongdae', t: 1 },
    'hongdae>myeongdong': { text: 'AREX one stop to Seoul Station, then Line 4 two stops to Myeongdong', t: 1 },
    'myeongdong>gangnam': { text: 'Line 4 to Sadang (9 stops), then Line 2 to Gangnam (4 stops)', t: 1 },
    'gangnam>myeongdong': { text: 'Line 2 to Sadang (4 stops), then Line 4 to Myeongdong (9 stops)', t: 1 },
    'myeongdong>itaewon': { text: 'Line 4 four stops to Samgakji, then Line 6 two stops to Itaewon', t: 1 },
    'itaewon>myeongdong': { text: 'Line 6 two stops to Samgakji, then Line 4 four stops to Myeongdong', t: 1 },
    'myeongdong>seongsu': { text: 'Line 4 two stops to DDP, then Line 2 six stops to Seongsu', t: 1 },
    'seongsu>myeongdong': { text: 'Line 2 to DDP (6 stops), then Line 4 two stops to Myeongdong', t: 1 },
    'myeongdong>jamsil': { text: 'Line 4 two stops to DDP, then Line 2 east to Jamsil', t: 1 },
    'jamsil>myeongdong': { text: 'Line 2 west to DDP, then Line 4 two stops to Myeongdong', t: 1 },
    'myeongdong>cityhall': { text: 'About a 15-minute walk, or Line 4 to Seoul Station (2 stops) then Line 1 one stop to City Hall', t: 1 },
    'cityhall>myeongdong': { text: 'Line 1 one stop to Seoul Station, then Line 4 two stops to Myeongdong — or a 15-minute walk', t: 1 },
    'itaewon>hongdae': { text: 'Line 6 to Hapjeong (8 stops), then Line 2 one stop to Hongdae', t: 1 },
    'hongdae>itaewon': { text: 'Line 2 one stop to Hapjeong, then Line 6 eight stops to Itaewon', t: 1 },
    'itaewon>gangnam': { text: 'Line 6 two stops to Samgakji, Line 4 five stops to Sadang, then Line 2 four stops to Gangnam', t: 2 },
    'gangnam>itaewon': { text: 'Line 2 to Sadang (4 stops), Line 4 to Samgakji (5 stops), then Line 6 two stops to Itaewon', t: 2 },
    'itaewon>seongsu': { text: 'Line 6 to Sindang (5 stops), then Line 2 five stops to Seongsu', t: 1 },
    'seongsu>itaewon': { text: 'Line 2 five stops to Sindang, then Line 6 five stops to Itaewon', t: 1 },
    'itaewon>ddp': { text: 'Line 6 to Sindang (5 stops), then Line 2 one stop to DDP', t: 1 },
    'ddp>itaewon': { text: 'Line 2 one stop to Sindang, then Line 6 five stops to Itaewon', t: 1 },
    'itaewon>jamsil': { text: 'Line 6 to Sindang (5 stops), then Line 2 east to Jamsil', t: 1 },
    'jamsil>itaewon': { text: 'Line 2 west to Sindang, then Line 6 five stops to Itaewon', t: 1 },
    'itaewon>seoulstation': { text: 'Line 6 two stops to Samgakji, then Line 4 two stops to Seoul Station', t: 1 },
    'seoulstation>itaewon': { text: 'Line 4 two stops to Samgakji, then Line 6 two stops to Itaewon', t: 1 },
    'itaewon>cityhall': { text: 'Line 6 to Gongdeok (4 stops), then Line 5 to Gwanghwamun (4 stops), short walk to City Hall', t: 1 },
    'cityhall>itaewon': { text: 'Line 5 from Gwanghwamun to Gongdeok (4 stops), then Line 6 four stops to Itaewon', t: 1 },
    'gangnam>seoulstation': { text: 'Line 2 to Sadang (4 stops), then Line 4 to Seoul Station (7 stops)', t: 1 },
    'seoulstation>gangnam': { text: 'Line 4 to Sadang (7 stops), then Line 2 to Gangnam (4 stops)', t: 1 },
    'seongsu>seoulstation': { text: 'Line 2 to DDP (6 stops), then Line 4 to Seoul Station (4 stops)', t: 1 },
    'seoulstation>seongsu': { text: 'Line 4 to DDP (4 stops), then Line 2 six stops to Seongsu', t: 1 },
    'jamsil>seoulstation': { text: 'Line 2 west to DDP, then Line 4 to Seoul Station (4 stops)', t: 1 },
    'seoulstation>jamsil': { text: 'Line 4 to DDP (4 stops), then Line 2 east to Jamsil', t: 1 }
  };

  /* ------------------------------------------------------------------ *
   *  Taxi meter — Seoul Metropolitan Government taxi fares, updated 14 Oct 2026
   *  (in force since 1 Feb 2023): standard sedan
   * ------------------------------------------------------------------ */

  var BANDS = {
    day: { key: 'day', label: 'Daytime meter — no surcharge', base: 4800, per: 100, short: '04:00–22:00, no surcharge' },
    n20a: { key: 'n20a', label: '22:00–23:00 — +20% night surcharge', base: 5800, per: 120, short: '22:00–23:00, +20%' },
    n40: { key: 'n40', label: '23:00–02:00 — +40% night surcharge', base: 6700, per: 140, short: '23:00–02:00, +40%' },
    n20b: { key: 'n20b', label: '02:00–04:00 — +20% night surcharge', base: 5800, per: 120, short: '02:00–04:00, +20%' }
  };

  var state = { origin: 'hongdae', dest: 'gangnam', day: 'weekday', band: 'n40' };

  function area(id) { return AREAS[id]; }

  /* ------------------------------------------------------------------ *
   *  Route and deadline helpers
   * ------------------------------------------------------------------ */

  function sharedLine(a, b) {
    var order = ['2', '4', '1', 'AREX'];
    for (var i = 0; i < order.length; i++) {
      if (a.lines.indexOf(order[i]) !== -1 && b.lines.indexOf(order[i]) !== -1) return order[i];
    }
    return null;
  }

  function routeInfo(oId, dId) {
    if (oId === dId) return { same: true, text: 'You are already in ' + area(oId).name + '.', transfers: 0 };
    var o = area(oId), d = area(dId);
    var key = oId + '>' + dId;
    if (SPECIAL[key]) return { same: false, text: SPECIAL[key].text, transfers: SPECIAL[key].t };
    var ln = sharedLine(o, d);
    if (ln === '2') return { same: false, text: 'Line 2, direct — no transfer', transfers: 0 };
    if (ln === '4') return { same: false, text: 'Line 4, direct — no transfer', transfers: 0 };
    if (ln === '1') return { same: false, text: 'Line 1, direct — one stop between City Hall and Seoul Station', transfers: 0 };
    if (ln === 'AREX') return { same: false, text: 'AREX, direct — one stop between Hongdae and Seoul Station', transfers: 0 };
    return { same: false, text: 'No direct line in this list — check Naver Map for the fastest route.', transfers: 1 };
  }

  function deadlineTime(day, transfers) {
    if (day === 'weekday') {
      var m = transfers <= 0 ? 35 : (transfers === 1 ? 15 : 5);
      return '00:' + (m < 10 ? '0' + m : m);
    }
    var w = transfers <= 0 ? 40 : (transfers === 1 ? 25 : 15);
    return '23:' + w;
  }

  /* ------------------------------------------------------------------ *
   *  Taxi estimate
   * ------------------------------------------------------------------ */

  function haversineKm(a, b) {
    var R = 6371;
    var dLat = (b.lat - a.lat) * Math.PI / 180;
    var dLng = (b.lng - a.lng) * Math.PI / 180;
    var la1 = a.lat * Math.PI / 180, la2 = b.lat * Math.PI / 180;
    var h = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(la1) * Math.cos(la2) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function meterFare(km, band) {
    if (km <= 1.6) return Math.round(band.base / 10) * 10;
    var steps = Math.ceil((km - 1.6) * 1000 / 131);
    return Math.round((band.base + steps * band.per) / 10) * 10;
  }

  function taxiEstimate(oId, dId, bandKey) {
    var a = area(oId), b = area(dId);
    var straight = haversineKm(a, b);
    var lowKm = straight * 1.10;
    var highKm = straight * 1.55;
    var band = BANDS[bandKey];
    var low = Math.floor(meterFare(lowKm, band) / 1000) * 1000;
    var high = Math.ceil(meterFare(highKm, band) / 1000) * 1000;
    var dayBand = BANDS.day;
    var dayLow = Math.floor(meterFare(lowKm, dayBand) / 1000) * 1000;
    var dayHigh = Math.ceil(meterFare(highKm, dayBand) / 1000) * 1000;
    return {
      straight: straight, lowKm: lowKm, highKm: highKm,
      low: low, high: high, band: band,
      dayLow: dayLow, dayHigh: dayHigh
    };
  }

  function won(n) { return '₩' + n.toLocaleString('en-US'); }

  /* ------------------------------------------------------------------ *
   *  Rendering
   * ------------------------------------------------------------------ */

  var LINE_CLASS = { 'Line 2': 'l2', 'Line 4': 'l4', 'Line 6': 'l6', 'Line 5': 'l5', 'Line 1': 'l1', 'Line 8': 'l8', 'AREX': 'l4', 'GTX-A': 'l5', 'Shinbundang': 'l8', 'Line 2 branch': 'l2' };

  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function renderLastTrains() {
    var o = area(state.origin);
    var html = '';
    for (var i = 0; i < o.rows.length; i++) {
      var r = o.rows[i];
      var cls = LINE_CLASS[r.line] || r.cls || '';
      html += '<div class="last-row">';
      if (r.dir.indexOf(' — ') !== -1) {
        html += '<div class="last-head"><span class="line-badge ' + cls + '">' + esc(r.line) + '</span><strong>' + esc(r.dir.split(' — ')[0]) + '</strong></div>';
        html += '<div class="last-dir">' + esc(r.dir.split(' — ')[1]) + '</div>';
      } else {
        html += '<div class="last-head"><span class="line-badge ' + cls + '">' + esc(r.line) + '</span><strong>' + esc(r.dir) + '</strong></div>';
      }
      html += '<div class="last-times">';
      html += '<div class="lt wd' + (state.day === 'weekday' ? ' is-picked' : '') + '"><span>Mon–Fri</span><strong>' + r.wd + '</strong></div>';
      html += '<div class="lt we' + (state.day !== 'weekday' ? ' is-picked' : '') + '"><span>Sat · Sun · holiday</span><strong>' + r.we + '</strong></div>';
      html += '<div class="lt first"><span>First train</span><strong>' + r.first + '</strong></div>';
      html += '</div>';
      html += '<p class="last-note">' + esc(r.note) + '</p>';
      html += '</div>';
    }
    $('lastList').innerHTML = html;
    $('lastTitle').textContent = 'Last trains from ' + o.name + ' (' + o.ko + ')';
    $('lastLate').textContent = o.lateNote;
    $('lastMeta').textContent = o.name + ' · ' + o.stationEn + ' · ' + (state.day === 'weekday' ? 'Mon–Fri timetable' : 'Sat / Sun / holiday timetable') + ' highlighted';
  }

  function renderDestination() {
    var o = area(state.origin), d = area(state.dest);
    if (state.origin === state.dest) {
      $('destRoute').textContent = 'You are already in ' + d.name + '. Pick a different destination to plan the ride home.';
      $('destDeadline').innerHTML = '<strong class="k">No train needed</strong><span>Stay in ' + esc(d.name) + ' — night buses and taxis pass here too.</span>';
      $('destNote').textContent = d.name + ' · ' + d.stationEn;
      return;
    }
    var r = routeInfo(state.origin, state.dest);
    $('destRoute').textContent = 'To ' + d.name + ' (' + d.ko + '): ' + r.text + '. Get off at ' + d.stationEn + '.';
    var t = deadlineTime(state.day, r.transfers);
    var dayLabel = state.day === 'weekday' ? 'Weekday night (Mon–Fri)' : 'Saturday · Sunday · public holiday';
    var dl = $('destDeadline');
    dl.className = 'deadline' + (state.day === 'weekday' ? '' : ' warn');
    dl.innerHTML = '<strong class="k">Be on the train by · ' + esc(dayLabel) + '</strong>' +
      '<span class="big-time">' + t + '</span>' +
      '<span>rule of thumb from Seoul Metro’s Dec 2026 central-station last departures (weekdays 00:39–00:58, weekends/holidays 23:44–00:05), with 10–15 min of buffer per transfer. Leave earlier if you are heading to an outer stop.</span>';
    $('destNote').textContent = 'Last trains often stop short of the line end. Check the destination sign on the platform shows your stop or beyond — or put your stop into Naver Map, which only shows trains that actually get you there.';
  }

  function renderNbus() {
    var o = area(state.origin), d = area(state.dest);
    function routeHtml(key) {
      if (key === 'firefly') {
        return '<div class="nbus-row"><div class="nbus-top"><span class="nbus-num firefly">Firefly 01</span><span class="nbus-ends">' + esc(FIREFLY.ends) + '</span></div>' +
          '<div class="nbus-meta"><span>' + esc(FIREFLY.runs) + '</span><span>' + esc(FIREFLY.every) + '</span><span>' + esc(FIREFLY.fare) + '</span></div>' +
          '<p class="nbus-stops">' + esc(FIREFLY.stops) + '</p></div>';
      }
      var n = NBUS[key];
      return '<div class="nbus-row"><div class="nbus-top"><span class="nbus-num">' + key + '</span><span class="nbus-ends">' + esc(n.ends) + '</span></div>' +
        '<div class="nbus-meta"><span>From first stop ' + esc(n.runs) + '</span><span>Every ' + esc(n.every) + '</span><span>₩2,500 with card</span></div>' +
        '<p class="nbus-stops">' + esc(n.stops) + '</p></div>';
    }
    var html = '';
    if (state.origin === state.dest) {
      html += '<p class="taxi-sub">You are staying in ' + esc(o.name) + '. Night buses that pass here:</p>';
    } else {
      html += '<p class="taxi-sub">Owl buses (N routes) that pass through or near <strong>' + esc(o.name) + '</strong>:</p>';
    }
    html += '<div class="nbus-list">';
    for (var i = 0; i < o.nights.length; i++) html += routeHtml(o.nights[i]);
    html += '</div>';
    if (state.origin !== state.dest) {
      var dNights = d.nights.filter(function (k) { return o.nights.indexOf(k) === -1; });
      if (dNights.length) {
        html += '<p class="taxi-sub" style="margin-top:12px">Also near your destination, <strong>' + esc(d.name) + '</strong>:</p><div class="nbus-list">';
        for (var j = 0; j < dNights.length; j++) html += routeHtml(dNights[j]);
        html += '</div>';
      }
    }
    $('nbusList').innerHTML = html;
    var both = state.origin !== state.dest && (o.nights.indexOf('firefly') !== -1 && d.nights.indexOf('firefly') !== -1);
    $('nbusHint').textContent = 'Fare ₩2,500 with a transit card (T-money or Climate Card short-term pass) on the 14 owl buses; Firefly 01 is ₩3,000. Tap on and off. From 21:00 to 07:00 you have 60 minutes to transfer. ' +
      (both ? 'Both your area and your destination are on the Firefly 01 route — that is the fastest cross-town night ride.' : 'Real-time arrival: check Naver Map or the Kakao Map bus screen at the stop.');
  }

  function renderTaxi() {
    var o = area(state.origin), d = area(state.dest);
    if (state.origin === state.dest) {
      $('taxiBox').innerHTML = '<span class="taxi-label">Taxi</span><p class="taxi-fare">₩4,800–5,800</p><p class="taxi-sub">A short hop inside ' + esc(o.name) + ' starts at the base fare (₩4,800 daytime, ₩5,800–6,700 at night for the first 1.6 km). Most rides inside the area never reach the meter’s first jump.</p>';
      return;
    }
    var e = taxiEstimate(state.origin, state.dest, state.band);
    var band = e.band;
    var kmLow = Math.max(1.6, Math.round(e.lowKm)).toFixed(0);
    var kmHigh = Math.max(2, Math.round(e.highKm)).toFixed(0);
    var html = '<span class="taxi-label">Standard taxi meter · ' + esc(band.short) + '</span>';
    html += '<p class="taxi-fare">' + won(e.low) + '–' + Number(e.high).toLocaleString('en-US') + '</p>';
    html += '<p class="taxi-sub">' + esc(o.name) + ' → ' + esc(d.name) + ' · about ' + kmLow + '–' + kmHigh + ' km by road (straight line × 1.1–1.5)</p>';
    html += '<ul class="taxi-facts">';
    html += '<li>Meter (' + esc(band.label) + '): base ' + won(band.base) + ' for the first 1.6 km, then ' + won(band.per) + ' per 131 m (or per 30 sec in traffic).</li>';
    html += '<li>Same ride on the daytime meter: about ' + won(e.dayLow) + '–' + Number(e.dayHigh).toLocaleString('en-US') + '.</li>';
    html += '<li>Estimate only: route, traffic and tolls (bridges, tunnels) are extra. The meter rounds to ₩10; app quotes (Kakao T, Uber) are final.</li>';
    html += '<li>Phone/booking fee: about ₩1,000 by day, ₩2,000 at night. Never a surcharge outside the meter — the night surcharge is already inside the meter.</li>';
    html += '</ul>';
    $('taxiBox').innerHTML = html;
  }

  function renderCard() {
    var d = area(state.dest);
    var ask = d.stationKo + '까지 가는 막차가 몇 시예요?';
    var askRom = d.stationRom + '-kka-ji ga-neun mak-cha-ga myeot si-ye-yo?';
    var taxi = d.stationKo + '으로 가 주세요.';
    var taxiRom = d.stationRom + '-eu-ro ga ju-se-yo.';
    $('cardAskKo').textContent = ask;
    $('cardAskRom').textContent = askRom;
    $('cardAskEn').textContent = 'What time is the last train to ' + d.name + '?';
    $('cardTaxiKo').textContent = taxi;
    $('cardTaxiRom').textContent = taxiRom;
    $('cardTaxiEn').textContent = 'Please take me to ' + d.name + ' Station.';
    $('cardChips').textContent = d.name + ' (' + d.ko + ')';
    state.cardText = ask + '\n' + taxi;
    state.cardRom = askRom + '\n' + taxiRom;
    state.cardEn = '“What time is the last train to ' + d.name + '? Please take me to ' + d.name + ' Station.”';
  }

  function renderAll() {
    renderCard();
    renderLastTrains();
    renderDestination();
    renderNbus();
    renderTaxi();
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

  function init() {
    var chips = document.querySelectorAll('.area-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function (e) {
        var btn = e.currentTarget;
        state.origin = btn.dataset.area;
        for (var k = 0; k < chips.length; k++) {
          var on = chips[k] === btn;
          chips[k].classList.toggle('is-active', on);
          chips[k].setAttribute('aria-pressed', on ? 'true' : 'false');
        }
        renderAll();
      });
    }

    $('dest').addEventListener('change', function (e) { state.dest = e.target.value; renderAll(); });
    $('day').addEventListener('change', function (e) { state.day = e.target.value; renderLastTrains(); renderDestination(); });
    $('band').addEventListener('change', function (e) { state.band = e.target.value; renderTaxi(); });

    $('tripReset').addEventListener('click', function () {
      state.origin = 'hongdae'; state.dest = 'gangnam'; state.day = 'weekday'; state.band = 'n40';
      for (var c = 0; c < chips.length; c++) {
        var on = chips[c].dataset.area === 'hongdae';
        chips[c].classList.toggle('is-active', on);
        chips[c].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      $('dest').value = 'gangnam';
      $('day').value = 'weekday';
      $('band').value = 'n40';
      renderAll();
    });

    $('copyCard').addEventListener('click', function (e) { copyText(state.cardText, e.currentTarget); });
    $('showCard').addEventListener('click', function () {
      openBig('Show this to station staff or your taxi driver', state.cardText, state.cardRom, state.cardEn, true);
    });
    var speakBtn = $('speakCard');
    if ('speechSynthesis' in window) {
      speakBtn.addEventListener('click', function () { speak(state.cardText.replace(/\n/g, ' '), speakBtn); });
    } else {
      speakBtn.hidden = true;
    }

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
        var card = btn.closest('.ph-card');
        if (!card) return;
        var who = card.querySelector('.ph-what');
        openBig(who ? who.textContent : 'Show this',
          card.querySelector('.ph-ko').textContent,
          card.querySelector('.ph-rom').textContent,
          '“' + card.querySelector('.ph-en').textContent + '”', false);
      });
    }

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

    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
