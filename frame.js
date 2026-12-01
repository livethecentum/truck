/* frame.js — 안내 페이지 공통 스크립트
 *
 * 1) APP_URL: Apps Script 웹 앱 배포 주소. **배포 주소가 바뀌면 여기 한 곳만 고치면 됩니다.**
 *    (배포는 [배포 관리 → 수정 → 새 버전]으로 하면 주소가 그대로예요)
 * 2) 떠다니는 음식 장식 (앱 Common.html 의 FOOD_ICONS·FOOD_SKY 와 같은 값 — 앱 쪽을 바꾸면 여기도)
 * 3) 끼워 넣는 틀: <body data-mode="app|owner|admin"> 인 페이지에서
 *    - app   : 주민 화면
 *    - owner : 주소 #t=토큰 → 사장님 화면 (토큰은 # 뒤라 GitHub 서버로 가지 않음)
 *    - admin : 주소 #k=열쇠 → 관리 화면 (PIN 은 화면 안에서 입력)
 *    앱이 그려지면 보내는 'ftm:ready' 신호를 받을 때만 스플래시를 걷음. 8초(사장님·관리 15초)가 지나면 [바로 열기] 버튼.
 * 4) (v2.6~) 주민 화면(app)만 설치형 앱: manifest(display standalone, scope app.html) + sw.js(저장 안 함).
 *    안드로이드 크롬 등이 주는 설치 기회를 잡아 두었다가, 앱 안 [홈 화면] 버튼이 'ftm:install' 을 보내면 설치 창을 띄움.
 *    사장님·관리자는 설치형으로 만들지 말 것 — 설치 앱은 manifest 시작 주소로 열려 # 뒤 열쇠가 빠짐.
 */
var APP_URL = 'https://script.google.com/macros/s/AKfycbwjJjUpcnmtXTRk7pbqFLmmg4b7M1Zb_QZKC-M5d_gabPM1p0hL7juK2tblVztOzl__wg/exec';

var FOOD_ICONS = {
  fish: "<path d='M2.5 12c2.6-4.6 9.4-5.6 13.6-2l4.4-3.2v10.4L16.1 14c-4.2 3.6-11 2.6-13.6-2z'/><circle cx='6.6' cy='11.2' r='.9'/><path d='M10 9.6c.9 1.5.9 3.3 0 4.8M12.8 9.8c.8 1.4.8 3 0 4.4'/>",
  skewer: "<path d='M3 21 21 3'/><rect x='5.6' y='14' width='4.4' height='4.4' rx='1.4' transform='rotate(45 7.8 16.2)'/><rect x='9.8' y='9.8' width='4.4' height='4.4' rx='1.4' transform='rotate(45 12 12)'/><rect x='14' y='5.6' width='4.4' height='4.4' rx='1.4' transform='rotate(45 16.2 7.8)'/>",
  burger: "<path d='M4 10.5a8 5.5 0 0 1 16 0z'/><path d='M3 13.5c1.5 1 3 1 4.5 0s3-1 4.5 0 3 1 4.5 0 3-1 4.5 0'/><path d='M4 16.5h16'/><path d='M4.5 18.5h15a0 0 0 0 1 0 0 2 2 0 0 1-2 2h-11a2 2 0 0 1-2-2z'/><path d='M9 7.6h.01M12.5 6.8h.01M15 8.2h.01'/>",
  coffee: "<path d='M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z'/><path d='M16 10.5h1.2a2.4 2.4 0 0 1 0 4.8H16'/><path d='M8.5 3.5c-1 1 1 2 0 3M12 3.5c-1 1 1 2 0 3'/><path d='M4 21h13'/>",
  bowl: "<path d='M3 11.5h18a9 7.5 0 0 1-18 0z'/><path d='M6.5 9.5 10 6M10.5 9.5l3.5-3.5M14.5 9.5l2.5-2.5'/><path d='M9 21h6'/>",
  takoyaki: "<path d='M2.5 14h19l-2.2 5.5H4.7z'/><circle cx='7' cy='11' r='3'/><circle cx='12' cy='9.8' r='3'/><circle cx='17' cy='11' r='3'/>",
  hotdog: "<path d='M5 8.5h14a3.5 3.5 0 0 1 0 7H5a3.5 3.5 0 0 1 0-7z'/><path d='M2.5 12h19'/><path d='M6 10.6l1.8 1.4 1.8-1.4 1.8 1.4 1.8-1.4 1.8 1.4 1.8-1.4 1.8 1.4'/>",
  icecream: "<path d='M8 12l4 9.5 4-9.5'/><path d='M6.5 12a5.5 5.5 0 0 1 11 0z'/><path d='M9.3 15.5h5.4'/>",
  potato: "<path d='M3.5 15.5c-1.6-3.6 2.6-8.8 8.3-9.3 5.3-.5 9.5 2.4 8.6 5.8-.9 3.5-6 6.6-10.3 6.4-3.3-.2-5.7-1.1-6.6-2.9z'/><path d='M8 11.5l1 1M12.5 10.5l1 .8M15.8 12.4l.9.6M10.5 15l1 .6'/>",
  donut: "<circle cx='12' cy='12' r='8.5'/><circle cx='12' cy='12' r='2.8'/><path d='M7.5 7.8l.8.6M15.8 7.2l-.4.9M17.6 13.4l-.9.3M9 16.8l.7-.7M5.8 12.6l.9-.2'/>",
  cake: "<path d='M3.5 20.5h17'/><path d='M5 20.5v-7h14v7'/><path d='M5 16.3c1.2 1 2.3 1 3.5 0s2.3-1 3.5 0 2.3 1 3.5 0 2.3-1 3.5 0'/><path d='M8.5 13.5V10.5M12 13.5V10.5M15.5 13.5V10.5'/><path d='M8.5 7.6c-.6.6-.6 1.3 0 1.6.6-.3.6-1 0-1.6zM12 7.6c-.6.6-.6 1.3 0 1.6.6-.3.6-1 0-1.6zM15.5 7.6c-.6.6-.6 1.3 0 1.6.6-.3.6-1 0-1.6z'/>",
  cupcake: "<path d='M6.2 12.5h11.6l-1.7 8H7.9z'/><path d='M10 12.5l.4 8M14 12.5l-.4 8'/><path d='M5.6 12.5a2.9 2.9 0 0 1 1.6-5.3 4.9 4.9 0 0 1 9.6 0 2.9 2.9 0 0 1 1.6 5.3'/><circle cx='12' cy='3.3' r='1'/>",
  macaron: "<path d='M4 9.6C4 6.9 7.6 4.8 12 4.8s8 2.1 8 4.8z'/><path d='M4 14.4c0 2.7 3.6 4.8 8 4.8s8-2.1 8-4.8z'/><rect x='5' y='10.6' width='14' height='2.8' rx='1.4'/>",
  croissant: "<path d='M12 6.5c-3 0-5 2.4-5.6 6.5L4.6 11c-1.5.4-2.4 2-1.9 3.5l1.2 2.6c1 .8 2.6.7 3.5-.3L9 15.2l3 1.3 3-1.3 1.6 1.6c.9 1 2.5 1.1 3.5.3l1.2-2.6c.5-1.5-.4-3.1-1.9-3.5l-1.8 2C17 8.9 15 6.5 12 6.5z'/><path d='M9.3 8.4 10.5 15M14.7 8.4 13.5 15'/>",
  waffle: "<rect x='4' y='4' width='16' height='16' rx='4.5'/><path d='M9.3 4.4v15.2M14.7 4.4v15.2M4.4 9.3h15.2M4.4 14.7h15.2'/>",
  cookie: "<path d='M20.4 12.6A8.5 8.5 0 1 1 11.4 3.6a2.8 2.8 0 0 0 3.4 3.3 2.8 2.8 0 0 0 3.2 3.4 2.4 2.4 0 0 0 2.4 2.3z'/><path d='M8 9.2h.01M12.3 12.6h.01M8.4 15.3h.01M15.2 16.1h.01M10.6 18.6h.01'/>",
  popsicle: "<path d='M7.5 8.5a4.5 4.5 0 0 1 9 0V16a1.5 1.5 0 0 1-1.5 1.5H9A1.5 1.5 0 0 1 7.5 16z'/><path d='M12 17.5V21.5'/><path d='M10.2 7v6'/><path d='M7.5 11.8c1.5.8 3 .8 4.5 0s3-.8 4.5 0'/>",
  pudding: "<path d='M6.5 19.5h11l-1.7-9.3H8.2z'/><path d='M8.2 10.2c.5-2.6 2-4 3.8-4s3.3 1.4 3.8 4'/><path d='M7.8 12.4c1.4.9 2.8.9 4.2 0s2.8-.9 4.2 0'/><path d='M4.5 19.5h15'/>",
  lollipop: "<circle cx='12' cy='8.8' r='5.8'/><path d='M12 8.8c0-1.2 1.6-1.6 2.2-.6.8 1.4-.4 3-2 3.1-2.2.2-3.6-2-2.9-3.9.8-2.4 3.9-3.2 5.9-1.7'/><path d='M12 14.6v6.9'/>",
  twist: "<ellipse cx='5.8' cy='12' rx='2.3' ry='4.2' transform='rotate(35 5.8 12)'/><ellipse cx='9.9' cy='12' rx='2.3' ry='4.2' transform='rotate(35 9.9 12)'/><ellipse cx='14' cy='12' rx='2.3' ry='4.2' transform='rotate(35 14 12)'/><ellipse cx='18.1' cy='12' rx='2.3' ry='4.2' transform='rotate(35 18.1 12)'/>"
};
// [아이콘, 가로 %, 세로 %, 크기 rem, 한 번 움직이는 시간(초), 시작 지점(초), 기울기(도)] — 앞 14개만 휴대폰에서 보임 (v2.5~ 디저트 늘리고 더 빠르게)
var FOOD_SKY = [
  ['cake', 5, 9, 3.25, 15, -2, -10],
  ['coffee', 86, 7, 3, 13, -6, 8],
  ['cupcake', 13, 40, 3.25, 16, -4, 12],
  ['burger', 90, 32, 3.25, 17, -9, -6],
  ['macaron', 4, 67, 3, 14, -7, 6],
  ['donut', 84, 61, 3, 15, -11, -8],
  ['icecream', 44, 92, 2.75, 13, -3, -10],
  ['croissant', 22, 84, 3, 16, -8, 10],
  ['waffle', 70, 87, 2.75, 18, -2, -12],
  ['popsicle', 58, 19, 2.75, 14, -5, 14],
  ['fish', 32, 55, 2.75, 17, -10, -14],
  ['cookie', 76, 47, 2.75, 15, -1, -14],
  ['twist', 52, 72, 2.75, 16, -12, -18],
  ['lollipop', 24, 20, 2.5, 14, -6, 10],
  ['skewer', 62, 5, 2.5, 18, -3, 20],
  ['pudding', 94, 80, 2.75, 15, -9, 6],
  ['takoyaki', 8, 94, 2.5, 17, -4, 8],
  ['hotdog', 40, 30, 2.5, 19, -7, -6],
  ['bowl', 66, 38, 2.5, 16, -13, 4],
  ['potato', 30, 3, 2.5, 18, -2, -16]
];

/* (v4.0~) 연말 장식 — 앱 Common.html 의 XMAS_ICONS·XMAS_SKY·SNOW 와 같은 값. 12월 한 달, 이 기기 날짜 기준
   (앱 안은 서버 설정 SEASON 을 따르고, 안내 페이지는 서버에 묻지 않으므로 날짜만 봄) */
var FTM_SEASON = new Date().getMonth() === 11 && !(document.body && document.body.getAttribute('data-mode') === 'admin') ? 'xmas' : '';   // 관리 페이지는 장식 없음
if (FTM_SEASON) document.documentElement.setAttribute('data-season', FTM_SEASON);
var XMAS_ICONS = {
  tree: "<path d='M12 3l4 5h-2.2l3.7 4.5h-2.3L19 17H5l3.8-4.5H6.5L10.2 8H8z'/><path d='M12 17v4M9.5 21h5'/>",
  ornament: "<circle cx='12' cy='14' r='6'/><rect x='10' y='5.5' width='4' height='2.5' rx='.8'/><path d='M12 5.5V3.5'/><path d='M6.6 12.2c3.4 1.6 7.4 1.6 10.8 0'/>",
  sock: "<path d='M9 3h6v9l3 3.2a3 3 0 0 1-2.2 5H12.5A3.5 3.5 0 0 1 9 16.7z'/><path d='M9 6.5h6'/>",
  cane: "<path d='M8 21V9a5 5 0 0 1 10 0v1.5h-3V9a2 2 0 0 0-4 0v12z'/><path d='M8 13l3 1.5M8 17l3 1.5M9.3 5.6l2.2 2M14 4.3l-.6 2.8'/>",
  snowman: "<circle cx='12' cy='7.5' r='3.5'/><circle cx='12' cy='16' r='5.5'/><path d='M10.8 7h.01M13.2 7h.01M12 14h.01M12 17h.01'/><path d='M6.8 14.5l-3-2M17.2 14.5l3-2'/>",
  gift: "<rect x='4' y='10' width='16' height='10' rx='1.5'/><rect x='3' y='7' width='18' height='3' rx='1'/><path d='M12 7v13'/><path d='M12 7c-1.5-3.5-5.5-3-4.5-.6.6 1.3 3 .9 4.5.6zM12 7c1.5-3.5 5.5-3 4.5-.6-.6 1.3-3 .9-4.5.6z'/>",
  flake: "<path d='M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9'/><path d='M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2'/>",
  hat: "<path d='M5 17c.6-6 4-10.5 8.5-10.5 3 0 4.8 1.8 5.3 4.3'/><path d='M15.5 17c-.6-2.8-.2-4.9 1.6-6.3'/><rect x='3' y='17' width='14.5' height='3.5' rx='1.75'/><circle cx='18.9' cy='12.4' r='1.8'/>",
  deer: "<ellipse cx='12' cy='15' rx='4' ry='5'/><path d='M9.5 10.5C8 9 7 7 7.2 4.5M7.3 7.2 5 6.2M14.5 10.5c1.5-1.5 2.5-3.5 2.3-6M16.7 7.2l2.3-1'/><path d='M8.2 12.8l-2.7-1.2M15.8 12.8l2.7-1.2M10.4 14h.01M13.6 14h.01'/><circle cx='12' cy='17.6' r='1.1'/>",
  bell: "<path d='M6 17c1.5-1.5 2-3.5 2-6a4 4 0 0 1 8 0c0 2.5.5 4.5 2 6z'/><path d='M10.5 19.5a1.5 1.5 0 0 0 3 0M12 5V3.5'/>",
  star: "<path d='M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.4 6.9 19.3 8 13.5l-4.3-4 5.8-.7z'/>",
  mitten: "<path d='M8 20v-3.2C5.5 14.5 5 12 5.5 9.5 6 7 8 5.5 10.5 5.5S15 7 15 9.5v1l1.6-1.5a1.6 1.6 0 0 1 2.3 2.2L15.5 15v5z'/><path d='M8 17h7.5'/>"
};
// FOOD_SKY 와 같은 자리. 마지막 값은 색(r 빨강 · g 초록 · y 금색, 없으면 평소 장식 색) — 앞 14개만 휴대폰에서 보임
var XMAS_SKY = [
  ['tree', 5, 9, 3.25, 15, -2, -8, 'g'],
  ['coffee', 86, 7, 3, 13, -6, 8],
  ['ornament', 13, 40, 3, 16, -4, 10, 'r'],
  ['cake', 90, 32, 3.25, 17, -9, -6],
  ['snowman', 4, 67, 3.25, 14, -7, 6],
  ['gift', 84, 61, 3, 15, -11, -8, 'r'],
  ['cane', 44, 92, 2.75, 13, -3, -10, 'r'],
  ['fish', 22, 84, 3, 16, -8, 10],
  ['star', 70, 87, 2.75, 18, -2, -12, 'y'],
  ['sock', 58, 19, 2.75, 14, -5, 14, 'g'],
  ['deer', 32, 55, 3, 17, -10, -10, 'y'],
  ['cookie', 76, 47, 2.75, 15, -1, -14],
  ['hat', 52, 72, 2.75, 16, -12, -14, 'r'],
  ['bell', 24, 20, 2.5, 14, -6, 10, 'y'],
  ['flake', 62, 5, 2.5, 18, -3, 20],
  ['mitten', 94, 80, 2.75, 15, -9, 6, 'g'],
  ['takoyaki', 8, 94, 2.5, 17, -4, 8],
  ['cupcake', 40, 30, 2.5, 19, -7, -6],
  ['flake', 66, 38, 2.5, 16, -13, 4],
  ['donut', 30, 3, 2.5, 18, -2, -16]
];
// 내리는 눈: [가로 %, 크기 rem, 떨어지는 시간(초), 시작 지점(초), 옆으로 흔들리는 폭 rem]
var SNOW = [[4, .3, 13, -2, 1.5], [12, .45, 17, -9, -2], [21, .25, 11, -5, 1], [29, .4, 15, -12, -1.5], [38, .3, 12, -1, 2], [47, .5, 18, -7, -1],
  [56, .25, 10, -4, 1.5], [64, .4, 16, -11, -2], [73, .3, 13, -6, 1], [81, .45, 17, -3, -1.5], [89, .25, 11, -8, 2], [96, .35, 14, -13, -1]];

/* (v4.0~) 날씨 아이콘 — 앱 Common.html 의 WX_ICONS·wxIcon 과 같은 값 */
var WX_ICONS = {
  clear: "<circle cx='12' cy='12' r='4.2'/><path d='M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M5.5 18.5l1.7-1.7M16.8 7.2l1.7-1.7'/>",
  night: "<path d='M19.5 14.2A8 8 0 0 1 9.8 4.5a8 8 0 1 0 9.7 9.7z'/><path d='M16.5 4.2v2.6M15.2 5.5h2.6'/>",
  cloudy: "<circle cx='8' cy='8' r='3'/><path d='M8 2.6v1.3M2.6 8h1.3M4.2 4.2l.9.9M11.8 4.2l-.9.9'/><path d='M9 19.5h8.5a3.6 3.6 0 0 0 .5-7.2A5.4 5.4 0 0 0 8 13.6a3 3 0 0 0 1 5.9z'/>",
  overcast: "<path d='M7 18.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 10.1 4.2 4.2 0 0 0 7 18.5z'/><path d='M9.5 7.3A4.4 4.4 0 0 1 17.6 8'/>",
  fog: "<path d='M7 14h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 5.6 4.2 4.2 0 0 0 7 14z'/><path d='M5 17.5h14M7.5 20.5h9'/>",
  rain: "<path d='M7 14.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 6.1 4.2 4.2 0 0 0 7 14.5z'/><path d='M8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3'/>",
  snow: "<path d='M7 14.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 6.1 4.2 4.2 0 0 0 7 14.5z'/><path d='M8 18h.01M12 18h.01M16 18h.01M10 21h.01M14 21h.01'/>",
  storm: "<path d='M7 14.5h10a4 4 0 0 0 .6-7.95A6 6 0 0 0 6.2 6.1 4.2 4.2 0 0 0 7 14.5z'/><path d='M12.8 13.5l-2.3 3.6h3l-2.3 3.9'/>"
};
/** 날씨 종류 → 아이콘 이름 (밤의 맑음은 달) */
function wxIcon(kind, day) { return kind === 'clear' && !day ? 'night' : (WX_ICONS[kind] ? kind : 'overcast'); }

/* (v4.0~) 스플래시의 푸드트럭 그림 (세 페이지 공통, 직접 그림). 연말에는 뿔·빨간 코·지붕 위 선물(.tk-x)이 보임 */
var FTM_TRUCK = "<svg viewBox='0 0 40 26' aria-hidden='true' focusable='false'><rect x='1.5' y='18.6' width='36.8' height='2' rx='1' fill='#18202E'/><rect x='2' y='5' width='24.5' height='14.4' rx='2' fill='#FFC527' stroke='#18202E' stroke-width='1.3'/><path d='M26.5 8.6h6l5.2 5.6v5.2H26.5z' fill='#F4F6F2' stroke='#18202E' stroke-width='1.3' stroke-linejoin='round'/><path d='M28.6 10.6h3.2l3.1 3.4h-6.3z' fill='#9CC3E8' stroke='#18202E' stroke-width='1'/><rect x='5.6' y='9.4' width='14' height='5.8' rx='.8' fill='#2C3341'/><path d='M5.6 15.2h14' stroke='#F4F6F2' stroke-width='1.2' stroke-linecap='round'/><path d='M4.4 6.8h16.4l1.4 3.4H3z' fill='#D8323C' stroke='#18202E' stroke-width='1'  stroke-linejoin='round'/><path d='M7.9 6.8l-.7 3.4h3l.3-3.4zM13.7 6.8l.3 3.4h3l-.7-3.4z' fill='#F4F6F2'/><circle cx='10' cy='11.9' r='1.1' fill='#FFE9B8'/><path d='M8.2 15.2a1.8 1.8 0 0 1 3.6 0z' fill='#FFE9B8'/><path d='M22.4 9.4h2.2v8h-2.2z' fill='none' stroke='#18202E' stroke-width='.9'/><circle cx='37' cy='16.6' r='.9' fill='#FFE08A'/><circle cx='10.5' cy='21.4' r='3.3' fill='#18202E' stroke='#C3C8D0' stroke-width='1'/><circle cx='10.5' cy='21.4' r='1.1' fill='#C3C8D0'/><circle cx='31' cy='21.4' r='3.3' fill='#18202E' stroke='#C3C8D0' stroke-width='1'/><circle cx='31' cy='21.4' r='1.1' fill='#C3C8D0'/><g class='tk-x'><path d='M29.8 8.6V5.2M29.8 7l-1.9-1.5M29.8 5.9l1.6-1.5M33 8.9V6M33 7.3l1.7-1.3M33 6.6l-1.3-1.2' fill='none' stroke='#C9A24B' stroke-width='1.2' stroke-linecap='round'/><circle cx='38.2' cy='14.6' r='1.9' fill='#E5323C' stroke='#18202E' stroke-width='.8'/><circle cx='37.6' cy='14' r='.5' fill='#fff' fill-opacity='.8'/><rect x='9' y='1.6' width='5.2' height='3.4' rx='.5' fill='#2FA36B' stroke='#18202E' stroke-width='.8'/><path d='M11.6 1.6v3.4M9 3.3h5.2' stroke='#FFE08A' stroke-width='.9'/><path d='M11.6 1.6c-.9-1.4-2.4-.9-1.9 0zM11.6 1.6c.9-1.4 2.4-.9 1.9 0z' fill='#FFE08A' stroke='#18202E' stroke-width='.5'/></g></svg>";

/** 떠다니는 장식을 parent 맨 앞에 넣음 (연말에는 전구 줄·눈도) */
function ftmFoodSky(parent) {
  var xmas = FTM_SEASON === 'xmas';
  var el = document.createElement('div');
  el.className = 'food-sky';
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = (xmas ? XMAS_SKY : FOOD_SKY).map(function (f) {
    return '<i' + (f[7] ? ' class="c-' + f[7] + '"' : '') + ' style="left:' + f[1] + '%;top:' + f[2] + '%;width:' + f[3] + 'rem;height:' + f[3] + 'rem;--r:' + f[6] + 'deg;' +
      'animation-duration:' + f[4] + 's;animation-delay:' + f[5] + 's"><svg viewBox="0 0 24 24" focusable="false">' + (FOOD_ICONS[f[0]] || XMAS_ICONS[f[0]]) + '</svg></i>';
  }).join('');
  parent.insertBefore(el, parent.firstChild);
  if (!xmas) return;
  var li = document.createElement('div');
  li.className = 'lights';
  li.setAttribute('aria-hidden', 'true');
  parent.insertBefore(li, parent.firstChild);
  var sn = document.createElement('div');
  sn.className = 'snow';
  sn.setAttribute('aria-hidden', 'true');
  sn.innerHTML = SNOW.map(function (f) {
    return '<i style="left:' + f[0] + '%;width:' + f[1] + 'rem;height:' + f[1] + 'rem;--sway:' + f[4] + 'rem;animation-duration:' + f[2] + 's;animation-delay:' + f[3] + 's"></i>';
  }).join('');
  parent.insertBefore(sn, parent.firstChild);
}

/* ---------- 끼워 넣는 틀 ---------- */
(function () {
  var mode = document.body && document.body.getAttribute('data-mode');
  if (!mode) return;
  var wait = document.getElementById('wait'), frame = document.getElementById('app');
  ftmFoodSky(wait);
  var tk = wait.querySelector('.truck');
  if (tk) tk.innerHTML = FTM_TRUCK;

  // (v4.0~) 지난번에 앱이 알려 준 날씨(1시간 안)를 스플래시 위쪽에 — 주민 화면만. 이 기기에만 저장, 날씨 값뿐(개인 정보 없음)
  var WX_KEY = 'ftm_wx';
  function wxClean(w) {
    if (!w || typeof w.t !== 'number' || !(w.t > -60 && w.t < 60) || !WX_ICONS[w.kind]) return null;
    var txt = function (v, n) { return String(v == null ? '' : v).replace(/[^가-힣A-Za-z0-9 ·]/g, '').slice(0, n); };
    return { t: Math.round(w.t), kind: w.kind, day: !!w.day, label: txt(w.label, 8), place: txt(w.place, 16), at: /^\d{2}:\d{2}$/.test(w.at) ? w.at : '' };
  }
  function wxShow(w) {
    var box = document.getElementById('wx');
    if (!box || !w) return;
    box.textContent = '';
    var ic = document.createElement('span'); ic.className = 'wx-i';
    ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + WX_ICONS[wxIcon(w.kind, w.day)] + '</svg>';   // 아이콘은 이 파일의 고정 그림만
    var t = document.createElement('b'); t.textContent = w.t + '°';
    var l = document.createElement('span'); l.className = 'wx-l'; l.textContent = w.label;
    var s = document.createElement('span'); s.className = 'wx-s'; s.textContent = [w.place, w.at ? w.at + ' 기준' : ''].filter(Boolean).join(' · ');
    box.appendChild(ic); box.appendChild(t); box.appendChild(l); box.appendChild(s);
    box.hidden = false;
  }
  if (mode === 'app') {
    try {
      var saved = JSON.parse(localStorage.getItem(WX_KEY) || 'null');
      if (saved && Date.now() - Number(saved.saved) < 3600000) wxShow(wxClean(saved.w));
    } catch (e) { /* 저장 불가·형식 오류면 날씨 없이 */ }
  }

  // 홈 화면 아이콘(앱 모드)으로 열었는지 — 관리 [이용 현황] 에서 셈 (기기에 따라 일반 열람으로 보일 수 있음)
  var home = false;
  try { home = window.navigator.standalone === true || window.matchMedia('(display-mode: standalone)').matches; } catch (e) { home = false; }
  var src = APP_URL + '?via=landing' + (home ? '&src=home' : ''), direct = APP_URL;
  var installEvt = null;
  if (mode === 'app') {
    window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
    window.addEventListener('appinstalled', function () { installEvt = null; });
    try { if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js', { scope: './app.html' }).catch(function () {}); } catch (e) { /* 설치 기능만 빠짐 */ }
  }
  if (mode === 'owner' || mode === 'admin') {
    var name = mode === 'owner' ? 't' : 'k';
    var m = new RegExp('^#' + name + '=([A-Za-z0-9_-]{40,100})$').exec(location.hash || '');
    // 링크가 바뀌면(다른 링크를 붙여넣는 등) 새로 엶
    window.addEventListener('hashchange', function () { location.reload(); });
    if (!m) {
      document.getElementById('msg').textContent = document.body.getAttribute('data-bad') || '링크가 올바르지 않아요.';
      document.querySelector('.lot').hidden = true;
      return;
    }
    src = APP_URL + '?p=' + mode + '&via=landing' + (home ? '&src=home' : '') + '&' + name + '=' + m[1];
    direct = APP_URL + '?p=' + mode + '&' + name + '=' + m[1];
  }
  document.getElementById('direct').href = direct;
  // 오늘 날짜는 휴대폰 시계로 바로 표시 (데이터를 기다리지 않음)
  var d = new Date(), W = ['일', '월', '화', '수', '목', '금', '토'];
  document.getElementById('today').textContent = (d.getMonth() + 1) + '월 ' + d.getDate() + '일 ' + W[d.getDay()] + '요일';
  // (v3.4~) 사장님·관리 화면은 시트를 읽느라 몇 초 걸려서 [바로 열기]를 15초 뒤에 (주민 화면은 8초)
  var slow = setTimeout(function () { wait.classList.add('is-slow'); }, mode === 'app' ? 8000 : 15000);
  // 앱이 실제로 그려졌을 때만 스플래시를 걷음 (iframe load 는 구글 오류 화면이어도 일어나서 믿을 수 없음)
  window.addEventListener('message', function (e) {
    if (!/\.googleusercontent\.com$|^https:\/\/script\.google\.com$/.test(e.origin)) return;
    if (e.data === 'ftm:ready') {
      clearTimeout(slow);
      wait.classList.add('out');
      setTimeout(function () { wait.hidden = true; }, 350);
    } else if (mode === 'app' && typeof e.data === 'string' && e.data.length < 300 && e.data.indexOf('ftm:wx:') === 0) {
      // 앱이 알려 준 날씨를 다음 방문 스플래시용으로 저장 (값을 걸러서, 글자는 한글·영문·숫자만)
      try { var w = wxClean(JSON.parse(e.data.slice(7))); if (w) localStorage.setItem(WX_KEY, JSON.stringify({ w: w, saved: Date.now() })); } catch (x) { /* 무시 */ }
    } else if (e.data === 'ftm:install' && mode === 'app') {
      // 앱 안 [홈 화면] 버튼 → 설치 창. 답은 보낸 창에만, 결과 단어만 (데이터 없음)
      var reply = function (r) { try { e.source.postMessage('ftm:install:' + r, e.origin); } catch (x) { /* 무시 */ } };
      var ev = installEvt;
      if (!ev) { reply('none'); return; }
      installEvt = null;
      var shown = function () {
        reply('shown');
        if (ev.userChoice) ev.userChoice.then(function (c) { reply(c && c.outcome === 'accepted' ? 'accepted' : 'dismissed'); }, function () {});
      };
      try {
        var p = ev.prompt();
        if (p && p.then) p.then(shown, function () { installEvt = ev; reply('none'); }); else shown();
      } catch (x) { installEvt = ev; reply('none'); }
    }
  });
  frame.src = src;
})();
