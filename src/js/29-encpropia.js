/* Encuestas propias: se cargan los archivos que saca la app de Encuestas y se ven como capa del mapa y en la ficha de cada sección.
   Solo el candidato y la coordinación. Los archivos traen totales por sección, sin nombres ni teléfonos. */
S.encp = S.encp || [];
const ENCP_C = ['#e3ebf7', '#b9cbea', '#7d9bd1', '#4067b3', '#203f86'],
  ENCP_MIN = 5;
const encpCamp = () => ({ DL02: 'dl02', 'STGO 2027': 'stgo', 'ALLENDE 2027': 'allende' })[document.title] || document.title.toLowerCase();
const encpVer = () => {
  const u = curUser();
  return !u || u.rol === 'c1' || u.rol === 'c2';
};
/* encuesta, pregunta y respuesta elegidas para pintar el mapa */
function encpSel() {
  const P = S.prefs.encp || {},
    e = S.encp.find((x) => x.id === P.id) || S.encp[S.encp.length - 1];
  if (!e) return null;
  const q = e.q.find((x) => x.id === P.q) || e.q[0];
  if (!q) return null;
  const o = q.op.includes(P.o) ? P.o : q.op[0];
  return { e, q, o };
}
function encpPct(sel, s) {
  const r = sel.e.secs[String(+s)] || sel.e.secs[String(s)];
  if (!r) return null;
  const c = r.a[sel.q.id] || {},
    n = Object.values(c).reduce((a, b) => a + b, 0);
  if (!n) return null;
  return { n, v: c[sel.o] || 0, p: (c[sel.o] || 0) / n, c };
}
const encpCorta = (t, n) => (t.length > n ? t.slice(0, n - 1) + '…' : t);

/* ---------- capa ---------- */
LYS.push(['encp', 'Encuestas propias', 'Lo que contestaron en tus encuestas', () => encpVer() && S.encp.length > 0, 'linear-gradient(135deg,' + ENCP_C[1] + ',' + ENCP_C[3] + ',' + ENCP_C[4] + ')']);
let encpCache = null;
const _lyDataEP = lyData;
lyData = function () {
  if (LY() !== 'encp') return _lyDataEP.apply(this, arguments);
  const sel = encpSel(),
    key = sel ? sel.e.id + '|' + sel.e.hecho + '|' + sel.q.id + '|' + sel.o : '';
  if (encpCache && encpCache.key === key) return encpCache;
  const m = {},
    cnt = { pocas: 0, con: 0 };
  if (sel)
    SECS.forEach((x) => {
      if (fueraDeRama(x.s)) return;
      const r = encpPct(sel, x.s);
      if (!r) return;
      if (r.n < ENCP_MIN) {
        m[x.s] = ['#b9bec7', 0.3, r.n + ' resp.'];
        cnt.pocas++;
        return;
      }
      m[x.s] = [ENCP_C[Math.min(4, Math.floor(r.p * 5))], 0.78, Math.round(100 * r.p) + '%'];
      cnt.con++;
    });
  return (encpCache = { k: 'encp', key, m, cnt });
};
const _lyLegendEP = lyLegend;
lyLegend = function () {
  _lyLegendEP.apply(this, arguments);
  const el = $('lylg');
  if (!el || LY() !== 'encp' || (cur && !cur.test)) return;
  const sel = encpSel();
  if (!sel) return;
  el.innerHTML =
    '<b>' +
    svgIc('layers') +
    ' ' +
    esc(encpCorta(sel.o, 22)) +
    '</b><span>0%</span><span class="lygr">' +
    ENCP_C.map((c) => '<i style="background:' +
      c +
      '"></i>').join('') +
    '</span><span>100%</span><span><i style="background:#b9bec7"></i>menos de ' +
    ENCP_MIN +
    '</span>';
};
/* en el menú de capas: qué encuesta, pregunta y respuesta pintar */
const _lyMenuEP = lyMenu;
lyMenu = function () {
  _lyMenuEP.apply(this, arguments);
  if (!encpVer() || !S.encp.length) return;
  const sel = encpSel(),
    h3 = $('mbox').querySelector('h3');
  const box = document.createElement('div');
  box.className = 'encpbox';
  const pinta = () => {
    const s = encpSel();
    box.innerHTML =
      '<h3>Encuesta propia</h3>' +
      '<label class="encpl">Encuesta<select id="ep_e">' +
      S.encp.map((e) => '<option value="' + e.id + '"' + (e.id === s.e.id ? ' selected' : '') + '>' + esc(e.n) + ' · ' + fmt(e.total) + ' resp.</option>').join('') +
      '</select></label><label class="encpl">Pregunta<select id="ep_q">' +
      s.e.q.map((q) => '<option value="' + q.id + '"' + (q.id === s.q.id ? ' selected' : '') + '>' + esc(encpCorta(q.t, 60)) + '</option>').join('') +
      '</select></label><label class="encpl">Pintar el porcentaje que dijo<select id="ep_o">' +
      s.q.op.map((o) => '<option' + (o === s.o ? ' selected' : '') + '>' + esc(o) + '</option>').join('') +
      '</select></label>';
    const set = (k, v) => {
      S.prefs.encp = Object.assign({}, S.prefs.encp, { id: s.e.id, q: s.q.id, o: s.o }, { [k]: v });
      if (k === 'id') S.prefs.encp = { id: v };
      if (k === 'q') S.prefs.encp = { id: s.e.id, q: v };
      S.prefs.layer = 'encp';
      save();
      encpCache = null;
      lyApply();
      reqDraw();
      $('mbox').querySelectorAll('.lyopt').forEach((b) => b.classList.toggle('on', b.dataset.ly === 'encp'));
      pinta();
    };
    $('ep_e').onchange = (e) => set('id', e.target.value);
    $('ep_q').onchange = (e) => set('q', e.target.value);
    $('ep_o').onchange = (e) => set('o', e.target.value);
  };
  if (h3) h3.before(box);
  else $('mbox').appendChild(box);
  if (sel) pinta();
};
/* en la ficha de la sección */
const _showPopEP = showPop;
showPop = function (x) {
  _showPopEP.apply(this, arguments);
  if (!x || !encpVer() || !S.encp.length) return;
  const sel = encpSel();
  if (!sel) return;
  const r = encpPct(sel, x.s),
    p = $('pop'),
    d = document.createElement('div');
  d.className = 'encpp';
  let h = '<div class="vr-h">' + esc(sel.e.n) + (r ? ' · ' + r.n + ' respuestas' : '') + '</div><div class="encpq">' + esc(sel.q.t) + '</div>';
  if (!r) h += '<div class="mut">Sin respuestas en esta sección</div>';
  else {
    h += sel.q.op
      .map((o) => {
        const v = r.c[o] || 0,
          pc = (100 * v) / r.n;
        return (
          '<div class="vr"><div class="vr-t"><span>' +
          esc(o) +
          '</span><b>' +
          Math.round(pc) +
          '% <span class="mut">' +
          v +
          '</span></b></div><div class="vr-b"><i style="width:' +
          pc +
          '%;background:' +
          (o === sel.o ? ENCP_C[4] : ENCP_C[2]) +
          '"></i></div></div>'
        );
      })
      .join('');
    if (r.n < ENCP_MIN) h += '<div class="mut" style="font-size:12px">Pocas respuestas: tómalo con cuidado</div>';
  }
  d.innerHTML = h;
  const ref = p.querySelector('.ppb');
  if (ref) ref.before(d);
  else p.appendChild(d);
};

/* ---------- cargar archivos (en Más) ---------- */
function encpCarga(o) {
  if (!o || o.tipo !== 'enc27-camp' || !o.secs || !Array.isArray(o.q)) throw new Error('No es un archivo de la app de Encuestas');
  if (o.camp !== encpCamp()) throw new Error('Ese archivo es de otra campaña');
  const i = S.encp.findIndex((e) => e.id === o.id);
  if (i >= 0) {
    if ((o.hecho || 0) < (S.encp[i].hecho || 0)) throw new Error('Ya tienes una versión más nueva de esa encuesta');
    S.encp[i] = o;
  } else S.encp.push(o);
  S.prefs.encp = { id: o.id };
  encpCache = null;
  save(true);
  return o;
}
(function () {
  const tarjeta = () =>
    '<div class="card encpcard"><b>' +
    svgIc('chart') +
    ' Encuestas propias</b><span class="mut">Carga el archivo que sale de la app de Encuestas y se ve como capa del mapa.</span>' +
    S.encp
      .map(
        (e) =>
          '<div class="encpit"><span><b>' +
          esc(e.n) +
          '</b><em>' +
          fmt(e.total) +
          ' respuestas · ' +
          Object.keys(e.secs).length +
          ' secciones · ' +
          fdate(e.del, { day: 'numeric', month: 'short' }) +
          (e.al !== e.del ? ' al ' + fdate(e.al, { day: 'numeric', month: 'short' }) : '') +
          '</em></span><button class="btn sec sm" data-epv="' +
          e.id +
          '">Ver</button><button class="btn sec sm" data-epx="' +
          e.id +
          '" aria-label="Quitar">' +
          svgIc('trash') +
          '</button></div>',
      )
      .join('') +
    '<label class="btn sec" style="margin:4px 0 0">' +
    svgIc('file') +
    ' Cargar archivo de encuesta<input type="file" id="epin" accept=".json,application/json" style="display:none"></label></div>';
  const pega = () => {
    if (!encpVer() || tab !== 'mas' || panel.querySelector('.encpcard')) return;
    const ref = panel.querySelector('.rescard') || panel.querySelector('#musers');
    if (!ref) return;
    ref.insertAdjacentHTML('afterend', tarjeta());
    $('epin').onchange = async (ev) => {
      const f = ev.target.files[0];
      if (!f) return;
      try {
        const o = encpCarga(JSON.parse(await f.text()));
        S.prefs.layer = 'encp';
        save();
        lyApply();
        reqDraw();
        toast('Encuesta cargada: ' + o.n);
      } catch (e) {
        toast(e.message && !/JSON/.test(e.message) ? e.message : 'No se pudo leer el archivo');
      }
      render();
    };
    panel.querySelectorAll('[data-epv]').forEach(
      (b) =>
        (b.onclick = () => {
          S.prefs.encp = { id: b.dataset.epv };
          S.prefs.layer = 'encp';
          save();
          encpCache = null;
          lyApply();
          reqDraw();
          toast('En el mapa');
        }),
    );
    panel.querySelectorAll('[data-epx]').forEach(
      (b) =>
        (b.onclick = () => {
          const e = S.encp.find((x) => x.id === b.dataset.epx);
          if (!e || !confirm('¿Quitar "' + e.n + '" de la app? El archivo original no se borra.')) return;
          S.encp = S.encp.filter((x) => x !== e);
          if (S.prefs.layer === 'encp' && !S.encp.length) S.prefs.layer = '';
          encpCache = null;
          save(true);
          lyApply();
          reqDraw();
          render();
        }),
    );
  };
  const m0 = rMas;
  rMas = function () {
    m0.apply(this, arguments);
    pega();
  };
})();
