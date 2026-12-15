/* Íconos de línea (trazos SVG) y limpieza de emojis en textos viejos. */

const ICN = {
  check: 'M20 6 9 17l-5-5',
  checkc: 'M22 11.1V12a10 10 0 1 1-5.9-9.1|M22 4 12 14l-3-3',
  msg: 'M21 11.5a8.4 8.4 0 0 1-12.2 7.5L3 21l2-5.6A8.5 8.5 0 1 1 21 11.5z',
  alert: 'M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z|M12 9v4|M12 17h.01',
  hand: 'M18 11V6a2 2 0 0 0-4 0v5|M14 10V4a2 2 0 0 0-4 0v6|M10 10.5V6a2 2 0 0 0-4 0v8|M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.9-6-2.4l-3.6-3.6a2 2 0 0 1 2.8-2.8L7 15',
  up: 'M7 10v12|M15 5.9 14 10h5.8a2 2 0 0 1 2 2.3l-1.4 8A2 2 0 0 1 18.4 22H7V10l4-8a3 3 0 0 1 4 3.9z',
  down: 'M17 14V2|M9 18.1 10 14H4.2a2 2 0 0 1-2-2.3l1.4-8A2 2 0 0 1 5.6 2H17v12l-4 8a3 3 0 0 1-4-3.9z',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2|M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0|M22 21v-2a4 4 0 0 0-3-3.9|M16 3.1a4 4 0 0 1 0 7.8',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2|M12 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0',
  handshake:
    'm11 17 2 2a1 1 0 1 0 3-3|m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.9-3.9a3 3 0 0 0-4.2 0l-.9.9a1 1 0 1 1-3-3l2.8-2.8a5.8 5.8 0 0 1 7.1-.8l.5.3a3 3 0 0 0 2 .4L21 4|m21 3 1 11h-2|M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3|M3 4h8',
  chart: 'M3 3v18h18|M7 16v-3|M12 16V9|M17 16V6',
  ballot: 'M4 13h16v8H4z|M8 13V4h8v9|M10 8.5l1.5 1.5L14.5 7',
  flask: 'M9 3h6|M10 3v6.5L4.6 18.4A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.4-2.6L14 9.5V3|M7 15h10',
  door: 'M13 4h3a2 2 0 0 1 2 2v14|M2 20h3|M13 20h9|M10 12v.01|M13 4.6v16l-7-1.4V5.4a2 2 0 0 1 1.6-2l3-.6A2 2 0 0 1 13 4.6z',
  share: 'M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8|M16 6l-4-4-4 4|M12 2v13',
  walk: 'M13 4m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0|M10 22l1.5-6.5L14 18v4|M8 11l2-3h3l2 4 3 1|M10.5 8.5 9 14',
  pin: 'M12 17v5|M9 10.8V7h6v3.8l2 3.2H7z|M8 3h8',
  mappin: 'M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z|M12 9.5m-2.5 0a2.5 2.5 0 1 0 5 0a2.5 2.5 0 1 0-5 0',
  help: 'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0|M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3|M12 17h.01',
  flame:
    'M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.4-.5-2-1-3-1.1-2.1-.2-4 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.2.4-2.3 1-3.2.3 1.6 1.3 2.7 2.5 2.7z',
  receipt: 'M4 2v20l3-2 2 2 3-2 3 2 2-2 3 2V2l-3 2-2-2-3 2-3-2-2 2z|M8 8h8|M8 12h8|M8 16h5',
  play: 'M6 4l14 8-14 8z',
  search: 'M11 11m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0|M21 21l-4.3-4.3',
  timer: 'M10 2h4|M12 14l3-3|M12 14m-8 0a8 8 0 1 0 16 0a8 8 0 1 0-16 0',
  mic: 'M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z|M19 10v2a7 7 0 0 1-14 0v-2|M12 19v3',
  camera: 'M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3z|M12 13m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  phone:
    'M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z',
  mobile: 'M7 2h10a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2z|M12 18h.01',
  cart: 'M8 21m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0|M19 21m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0|M2 2h3l2.7 12.4a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 2-1.6L22 7H6',
  vol: 'M11 5 6 9H2v6h4l5 4z|M15.5 8.5a5 5 0 0 1 0 7|M19 5a10 10 0 0 1 0 14',
  volx: 'M11 5 6 9H2v6h4l5 4z|M22 9l-6 6|M16 9l6 6',
  inbox: 'M22 12h-6l-2 3h-4l-2-3H2|M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z',
  flag: 'M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z|M4 22v-7',
  clock: 'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0|M12 6v6l4 2',
  book: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20V2H6.5A2.5 2.5 0 0 0 4 4.5z|M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5',
  bulb: 'M9 18h6|M10 22h4|M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z',
  sun: 'M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0|M12 2v2|M12 20v2|M4.9 4.9l1.4 1.4|M17.7 17.7l1.4 1.4|M2 12h2|M20 12h2|M6.3 17.7l-1.4 1.4|M19.1 4.9l-1.4 1.4',
  sunset: 'M12 10V2|M5.2 11.2l1.4 1.4|M2 18h2|M20 18h2|M17.4 12.6l1.4-1.4|M22 22H2|M16 6l-4 4-4-4|M16 18a4 4 0 0 0-8 0',
  ban: 'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0|M4.9 4.9l14.2 14.2',
  mega: 'M3 11l18-5v12L3 14v-3z|M11.6 16.8a3 3 0 1 1-5.8-1.6',
  money: 'M2 6h20v12H2z|M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M6 12h.01|M18 12h.01',
  drop: 'M12 2.7l5.7 5.6a8 8 0 1 1-11.3 0z',
  drain: 'M12 12m-9 0a9 4 0 1 0 18 0a9 4 0 1 0-18 0|M7 12h10|M9 10v4|M15 10v4|M12 9.5v5',
  road: 'M4 22 8 2|M20 22 16 2|M12 2v3|M12 9v4|M12 17v5',
  trash: 'M3 6h18|M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6|M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2|M10 11v6|M14 11v6',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  health: 'M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z|M12 10v5|M9.5 12.5h5',
  brief: 'M2 7h20v13H2z|M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2|M2 13h20',
  gift: 'M3 8h18v4H3z|M12 8v13|M19 12v9H5v-9|M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5',
  file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M8 13h8|M8 17h8',
  tree: 'M12 22v-6|M12 16l-6 .1a2 2 0 0 1-1.6-3.2L12 3l7.6 9.9a2 2 0 0 1-1.6 3.2z',
  map: 'M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z|M9 4v14|M15 6v14',
  refresh: 'M3 12a9 9 0 0 1 15.4-6.4L21 8|M21 3v5h-5|M21 12a9 9 0 0 1-15.4 6.4L3 16|M3 21v-5h5',
  building: 'M3 21h18|M5 21V10|M19 21V10|M9 21v-7|M15 21v-7|M2 10 12 3l10 7z',
  target:
    'M12 12m-10 0a10 10 0 1 0 20 0a10 10 0 1 0-20 0|M12 12m-6 0a6 6 0 1 0 12 0a6 6 0 1 0-12 0|M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
  pencil: 'M17 3a2.8 2.8 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5z',
  lock: 'M5 11h14v11H5z|M7 11V7a5 5 0 0 1 10 0v4',
  qr: 'M3 3h7v7H3z|M14 3h7v7h-7z|M3 14h7v7H3z|M14 14h3v3h-3z|M20 14v.01|M14 20h.01|M17 20h4v-3|M6 6h1v1H6z|M17 6h1v1h-1z|M6 17h1v1H6z',
  print: 'M6 9V2h12v7|M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2|M6 14h12v8H6z',
  clip: 'M8 4H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2|M9 2h6v4H9z',
  save: 'M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z|M17 21v-8H7v8|M7 3v5h8',
  home: 'M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  scale: 'M12 3v18|M5 21h14|M3 7h18|M6 7l-3 7a3 3 0 0 0 6 0z|M18 7l-3 7a3 3 0 0 0 6 0z',
  star: 'M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z',
  cal: 'M3.5 5h17v15.5h-17z|M3.5 10h17|M8 3v4|M16 3v4',
  monitor: 'M2 3h20v14H2z|M8 21h8|M12 17v4',
  pause: 'M6 4h4v16H6z|M14 4h4v16h-4z',
  download: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4|M7 10l5 5 5-5|M12 15V3',
  plus: 'M12 5v14|M5 12h14',
  x: 'M18 6 6 18|M6 6l12 12',
  excel: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z|M14 2v6h6|M8 12l4 6|M12 12l-4 6',
  car: 'M5 17h14|M3 13l2-6h14l2 6v5h-3|M3 13v5h3|M7 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M17 17m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0',
};
const EMO = {
  '✅': 'checkc',
  '💬': 'msg',
  '⚠️': 'alert',
  '⚠': 'alert',
  '🙋': 'hand',
  '👍': 'up',
  '👎': 'down',
  '🤝': 'handshake',
  '📊': 'chart',
  '🗳': 'ballot',
  '🗳️': 'ballot',
  '🧪': 'flask',
  '🚪': 'door',
  '📤': 'share',
  '🚶': 'walk',
  '👥': 'users',
  '👤': 'user',
  '📌': 'pin',
  '🤔': 'help',
  '🔥': 'flame',
  '📍': 'mappin',
  '🧾': 'receipt',
  '▶': 'play',
  '🔎': 'search',
  '🔍': 'search',
  '⏱': 'timer',
  '⏱️': 'timer',
  '🎤': 'mic',
  '🎙️': 'mic',
  '📷': 'camera',
  '⚙️': 'gear',
  '⚙': 'gear',
  '📱': 'mobile',
  '📞': 'phone',
  '🛒': 'cart',
  '🔊': 'vol',
  '🔇': 'volx',
  '📥': 'inbox',
  '🏁': 'flag',
  '⏰': 'clock',
  '🕖': 'clock',
  '📒': 'book',
  '💡': 'bulb',
  '☀️': 'sun',
  '☀': 'sun',
  '🌇': 'sunset',
  '🚫': 'ban',
  '📣': 'mega',
  '💰': 'money',
  '🚰': 'drop',
  '💧': 'drop',
  '🕳️': 'drain',
  '🕳': 'drain',
  '🛣️': 'road',
  '🛣': 'road',
  '🗑️': 'trash',
  '🗑': 'trash',
  '🚔': 'shield',
  '🏥': 'health',
  '💼': 'brief',
  '🤲': 'gift',
  '📄': 'file',
  '🌳': 'tree',
  '🗺': 'map',
  '🗺️': 'map',
  '🔄': 'refresh',
  '🏛️': 'building',
  '🏛': 'building',
  '🎯': 'target',
  '✏️': 'pencil',
  '✏': 'pencil',
  '🔒': 'lock',
  '🔐': 'lock',
  '📋': 'clip',
  '💾': 'save',
  '🏠': 'home',
  '⚖️': 'scale',
  '⚖': 'scale',
  '🎉': 'star',
  '📅': 'cal',
  '🖥️': 'monitor',
  '🖥': 'monitor',
  '⏸': 'pause',
  '⏸️': 'pause',
  '🚗': 'car',
};
const DOTS = { '🔴': '#d93025', '🟠': '#f29900', '🟢': '#1a9d2b', '⚪️': '#bbb', '⚪': '#bbb' };
const svgIc = (n, cls) =>
  '<svg class="ic' +
  (cls ? ' ' + cls : '') +
  '" viewBox="0 0 24 24" aria-hidden="true">' +
  ICN[n]
    .split('|')
    .map((d) => '<path d="' + d + '"/>')
    .join('') +
  '</svg>';
const EMOKEYS = Object.keys(EMO)
  .concat(Object.keys(DOTS))
  .sort((a, b) => b.length - a.length);
const EMORE = new RegExp('(' + EMOKEYS.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')\\uFE0F?\\s?', 'gu');
const PICT = /[\u{1F000}-\u{1FAFF}]️?\s?/gu;
function deEmoji(root) {
  const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => {
      const p = n.parentNode;
      if (!p || /^(SCRIPT|STYLE|TEXTAREA|INPUT)$/.test(p.nodeName) || p.closest('.keepemo,#cv')) return NodeFilter.FILTER_REJECT;
      EMORE.lastIndex = 0;
      PICT.lastIndex = 0;
      return EMORE.test(n.nodeValue) || PICT.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
    },
  });
  const L = [];
  while (tw.nextNode()) L.push(tw.currentNode);
  L.forEach((n) => {
    const p = n.parentNode;
    if (p.nodeName === 'OPTION' || p.nodeName === 'TITLE') {
      n.nodeValue = n.nodeValue.replace(EMORE, '').replace(PICT, '');
      return;
    }
    const h = n.nodeValue
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(EMORE, (m, k) => (EMO[k] ? svgIc(EMO[k]) : '<i class="dotc" style="background:' + DOTS[k] + '"></i>'))
      .replace(PICT, '');
    const t = document.createElement('template');
    t.innerHTML = h;
    p.replaceChild(t.content, n);
  });
}
let _dq = [],
  _de = false;
new MutationObserver((ms) => {
  ms.forEach((m) => m.addedNodes.forEach((n) => _dq.push(n)));
  if (_de) return;
  _de = true;
  queueMicrotask(() => {
    _de = false;
    const q = _dq;
    _dq = [];
    q.forEach((n) => {
      if (!n.isConnected) return;
      if (n.nodeType === 1) deEmoji(n);
      else if (n.nodeType === 3 && n.parentNode) deEmoji(n.parentNode);
    });
  });
}).observe(document.body, { childList: true, subtree: true });
document.addEventListener('DOMContentLoaded', () => deEmoji(document.body));
/* --- Avance: "Qué pide la gente" en cuadrícula compacta --- */
/* --- Más: agrupado y plegado; sin buscador repetido --- */
/* --- íconos extra --- */
Object.assign(ICN, {
  chev: 'm9 18 6-6-6-6',
  filter: 'M22 3H2l8 9.5V19l4 2v-8.5L22 3z',
  vote: 'm9 12 2 2 4-4|M5 19V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12|M22 19H2',
});
Object.assign(ICN, {
  route:
    ICN.route ||
    'M6 19m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M18 5m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0|M8 19h8.5a3.5 3.5 0 0 0 0-7h-9a3.5 3.5 0 0 1 0-7H16',
});
Object.assign(ICN, {
  layers: 'M12 3 3 8l9 5 9-5-9-5z|M3 12.5l9 5 9-5|M3 17l9 5 9-5',
  route: 'M6 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M18 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6z|M9 16h5a4 4 0 0 0 4-4v-1',
});
