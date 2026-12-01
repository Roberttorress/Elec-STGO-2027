/* Datos del municipio que vienen en data.js (secciones, recorridos, calles), catálogos y utilidades de texto, fecha y geometría. */

const BUILD = '__BUILD__',
  _D = window.__D;
function dec(a) {
  const o = [];
  let x = 0,
    y = 0;
  for (let k = 0; k < a.length; k += 2) {
    x += a[k];
    y += a[k + 1];
    o.push([x / 1e5, y / 1e5]);
  }
  return o;
}
const DAYS = _D.days.map((d) => {
    d.coords = dec(d.c);
    delete d.c;
    return d;
  }),
  MERC = _D.merc,
  NT = _D.NT,
  OUTER = dec(_D.outer);
const SECS = _D.secs.map((x) => {
  x.rings = x.r.map(dec);
  delete x.r;
  return x;
});
const SEG = (() => {
  const a = _D.seg,
    o = [];
  let x = 0,
    y = 0;
  for (let k = 0; k < a.length; k += 4) {
    x += a[k];
    y += a[k + 1];
    o.push([x / 1e5, y / 1e5, (x + a[k + 2]) / 1e5, (y + a[k + 3]) / 1e5]);
  }
  return o;
})();
delete window.__D;
const DIAD = '2027-06-06';
const CM = { 1: '#c8102e', 2: '#c8102e', 3: '#c8102e', 4: '#c8102e' };
const CAT = {
  FyC: { c: '#c8102e', n: 'Ganó PRI-PAN-PRD', s: 'PRI-PAN-PRD' },
  MC: { c: '#f07d00', n: 'Ganó MC', s: 'MC' },
  Morena: { c: '#8a1538', n: 'Ganó Morena', s: 'Morena' },
  PT: { c: '#e0a800', n: 'Ganó PT', s: 'PT' },
  PVEM: { c: '#2e9d4f', n: 'Ganó PVEM', s: 'PVEM' },
  VIDA: { c: '#7b4fa0', n: 'Ganó VIDA', s: 'VIDA' },
};
SECS.forEach((x) => {
  x.cat0 = x.cat;
  const v = [
    ['FyC', x.fyc],
    ['MC', x.mc],
    ['Morena', x.mo],
    ['PT', x.pt],
    ['PVEM', x.pv],
    ['VIDA', x.vi],
  ].sort((a, b) => b[1] - a[1]);
  x.cat = v[0][0];
  x.w2 = v[1][0];
  x.mgv = v[0][1] - v[1][1];
  x.mg = x.tot ? x.mgv / x.tot : 0;
});
const PCAT = {
  Alumbrado: '💡',
  Agua: '🚰',
  Drenaje: '🕳️',
  Pavimento: '🛣️',
  Basura: '🗑️',
  Seguridad: '🚔',
  Salud: '🏥',
  Empleo: '💼',
  Apoyo: '🤲',
  Regularización: '📄',
  Parques: '🌳',
  Otro: '📌',
};
const KL = (k) => (k === 'Petición' ? 'Gestoría' : k);
const KIND = { Petición: '🙋', Contacto: '🤝', Incidencia: '⚠️', Nota: '💬' };
const STAT = { pend: ['Pendiente', '#d93025'], gest: ['En proceso', '#f29900'], res: ['Resuelta', '#1a9d2b'] };
const TALLY = {
  fav: { e: '👍', n: 'A favor', c: '#1a9d2b' },
  ind: { e: '🤔', n: 'Indeciso', c: '#d9a400' },
  con: { e: '👎', n: 'En contra', c: '#b3261e' },
  na: { e: '🚪', n: 'No abrió', c: '#777' },
};
const SB = {};
SECS.forEach((x) => (SB[x.s] = x));
DAYS.forEach((d) => {
  d.secs = d.secs.filter((s) => SB[s]);
});
const pad = (s) => String(s).padStart(4, '0'),
  fmt = (n) => Number(n).toLocaleString('es-MX'),
  $ = (id) => document.getElementById(id);
const esc = (t) =>
  String(t == null ? '' : t)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
const fdate = (iso, o) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', o || { weekday: 'short', day: 'numeric', month: 'short' });
const todayIso = () => {
  const t = new Date();
  return t.getFullYear() + '-' + String(t.getMonth() + 1).padStart(2, '0') + '-' + String(t.getDate()).padStart(2, '0');
};
const daysTo = (iso) => Math.round((new Date(iso + 'T12:00:00') - new Date(todayIso() + 'T12:00:00')) / 864e5);
const NCAL = Math.max(...DAYS.map((d) => d.cal));
const KX = 111320 * Math.cos((25.74 * Math.PI) / 180),
  KY = 110574;
const dm = (a, b) => Math.hypot((a[0] - b[0]) * KX, (a[1] - b[1]) * KY);
function segDist(p, a, b) {
  const ax = a[0] * KX,
    ay = a[1] * KY,
    bx = b[0] * KX,
    by = b[1] * KY,
    px = p[0] * KX,
    py = p[1] * KY,
    l2 = (bx - ax) ** 2 + (by - ay) ** 2;
  let t = l2 ? ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return [Math.hypot(px - (ax + t * (bx - ax)), py - (ay + t * (by - ay))), t];
}
function inside(x, y, r) {
  let ins = false;
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const xi = r[i][0],
      yi = r[i][1],
      xj = r[j][0],
      yj = r[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) ins = !ins;
  }
  return ins;
}
SECS.forEach((x) => {
  let a = 180,
    b = -180,
    c = 90,
    d = -90;
  x.rings.forEach((r) =>
    r.forEach((p) => {
      a = Math.min(a, p[0]);
      b = Math.max(b, p[0]);
      c = Math.min(c, p[1]);
      d = Math.max(d, p[1]);
    }),
  );
  x.bb = [a, c, b, d];
});
const secAt = (lo, la) =>
  SECS.find((x) => lo >= x.bb[0] && lo <= x.bb[2] && la >= x.bb[1] && la <= x.bb[3] && x.rings.some((r) => inside(lo, la, r)));
DAYS.forEach((d) => {
  let L = 0;
  d.cum = [0];
  for (let i = 0; i < d.coords.length - 1; i++) {
    L += dm(d.coords[i], d.coords[i + 1]);
    d.cum.push(L);
  }
  d.len = L;
});
const addD = (iso, n) => {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
};
