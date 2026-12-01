/* El estado S de la app: se lee del teléfono al abrir y se guarda con save(). También calcula qué secciones ya se recorrieron. */

let S = {};
try {
  S = JSON.parse(localStorage.getItem('stgo27v1') || 'null') || {};
} catch (e) {}
if (!S.v) {
  let old = {};
  try {
    old = JSON.parse(localStorage.getItem('stgo27v0') || '{}');
  } catch (e) {}
  S = { v: 3, days: {}, caps: old.caps || [], tally: [], prefs: { voice: true, hc: false } };
}
S.days = S.days || {};
S.caps = S.caps || [];
S.tally = S.tally || [];
S.prefs = S.prefs || { voice: true, hc: false };
let saveT = null;
/* Escribe el estado en el teléfono. Con now=true lo hace de inmediato; si no, espera 0.4 s para juntar cambios. */
function guardarLocal(now) {
  clearTimeout(saveT);
  const w = () => {
    try {
      localStorage.setItem('stgo27v1', JSON.stringify(S));
    } catch (e) {
      toast('⚠️ Memoria llena: exporta un respaldo en Más');
    }
  };
  now ? w() : (saveT = setTimeout(w, 400));
}
const RESET_ID = 'r20261118';
if (S.resetId !== RESET_ID) {
  if (S.tally.length || S.caps.length || Object.keys(S.days).length) {
    try {
      localStorage.setItem('stgo27v1_bk_' + RESET_ID, JSON.stringify(S));
    } catch (e) {}
  }
  S.days = {};
  S.tally = [];
  S.caps = [];
  S.resetId = RESET_ID;
  try {
    indexedDB.deleteDatabase('stgo27photos');
  } catch (e) {}
  guardarLocal(true);
}
const dk = (d) => 'd' + d.dia,
  dd = (d) => S.days[dk(d)] || {};
let DONESEC = new Set();
function calcSeccionesHechas() {
  const m = {};
  DAYS.forEach((d) =>
    d.secs.forEach((s) => {
      (m[s] = m[s] || []).push(d);
    }),
  );
  DONESEC = new Set(
    Object.keys(m)
      .filter((s) => m[s].every((d) => dd(d).done))
      .map(Number),
  );
}
/* Guarda y recalcula qué secciones ya se recorrieron, sin avisar a la hoja de Drive. */
function guardarSinHoja() {
  const r = guardarLocal.apply(this, arguments);
  const n = DONESEC.size;
  recalcDone();
  if (DONESEC.size !== n) reqDraw();
  if (window.MAE) mvRender();
  return r;
}
calcSeccionesHechas();
/* Secciones recorridas: gris fuerte si ya se hicieron todos sus recorridos; gris claro si ya se pasó por ahí al menos una vez */
window.DONEPART = new Set();
function recalcDone() {
  calcSeccionesHechas();
  const P = new Set();
  DAYS.forEach((d) => {
    const o = dd(d);
    if (o.done || o.prog)
      d.secs.forEach((s) => {
        if (!DONESEC.has(s)) P.add(s);
      });
  });
  window.DONEPART = P;
}
recalcDone();
/* Guardado normal: escribe en el teléfono, recalcula lo recorrido, programa el envío a la hoja de Drive
   y refresca la simbología del mapa y el aviso de Jorgito. */
function save() {
  const r = guardarSinHoja.apply(this, arguments);
  if (gsCfg()) {
    clearTimeout(gsTimer);
    gsTimer = setTimeout(gsFlush, 1500);
  }
  lyCache = null;
  gClCache = null;
  clearTimeout(lyT);
  lyT = setTimeout(() => {
    lyLegend();
    if (LY() !== 'res') reqDraw();
  }, 60);
  clearTimeout(dvT);
  dvT = setTimeout(dvBadge, 400);
  return r;
}
