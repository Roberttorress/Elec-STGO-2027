/* Capa "Encuesta nov 2026" (Hora Cero, 11–14 nov 2026). Solo candidato y administradores.
   Los datos vienen cifrados en data.js (window.__ENC); se abren con la clave de la encuesta, que se pide una vez por teléfono.
   Modos: intención por alianza · conocimiento de Jorge · escenarios 1 a 4 (quién va adelante y por cuánto). Al tocar una sección se ven los datos de la encuesta. */
var ENC = null,
  ENC_K = 'stgo27_enck';
/* colores de candidatos en la encuesta: Jorge verde, Morena vino, Arturo Cavazos naranja */
const ENC_COL = { pp: '#1e8e3e', mo: '#7b1e3a', mc: '#f07d00', ot: '#9e9e9e' },
  ENC_CON = ['#e7ecf5', '#b9c8e6', '#7d9bd1', '#4067b3', '#203f86'];
/* escala por ventaja de Jorge / PRI-PAN, con tonos bien distintos entre sí */
const ENC_V = [
  ['v3', '#0b5d1e', 'Gana por 30+'],
  ['v2', '#1e8e3e', 'Gana por 15–30'],
  ['v1', '#86c995', 'Gana por 5–15'],
  ['v0', '#ffd23f', 'Ventaja menor a 5'],
  ['emp', '#8a94a6', 'Empate'],
  ['mo', '#7b1e3a', 'Gana Morena'],
  ['mc', '#f07d00', 'Gana MC'],
];
const encBanda = (j, k) => (Math.abs(j) < 0.05 ? 'emp' : j < 0 ? k : j >= 30 ? 'v3' : j >= 15 ? 'v2' : j >= 5 ? 'v1' : 'v0');
const encColB = (b) => ENC_V.find((v) => v[0] === b)[1];
const encMode = () => (/^(int|con|e[1-4])$/.test(S.prefs.encM || '') ? S.prefs.encM : 'int');
/* escenario n (0-3): quién va adelante y por cuánto */
function encEsc(r, i) {
  const e = r.esc[i],
    v = [
      ['pp', e[0]],
      ['mo', e[1]],
      ['mc', e[2]],
    ].sort((a, b) => b[1] - a[1]);
  return { k: v[0][0], m: v[0][1] - v[1][1], j: e[0] - Math.max(e[1], e[2]) };
}
async function encAbrir(clave, guardar) {
  if (!window.__ENC || !window.crypto || !crypto.subtle) return false;
  try {
    const E = window.__ENC,
      b = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0)),
      base = await crypto.subtle.importKey('raw', new TextEncoder().encode(String(clave).trim().toLowerCase()), 'PBKDF2', false, ['deriveKey']),
      k = await crypto.subtle.deriveKey({ name: 'PBKDF2', salt: b(E.s), iterations: E.it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']),
      pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b(E.iv) }, k, b(E.ct));
    ENC = JSON.parse(new TextDecoder().decode(pt));
    if (guardar)
      try {
        localStorage.setItem(ENC_K, String(clave).trim().toLowerCase());
      } catch (e) {}
    lyCache = null;
    return true;
  } catch (e) {
    return false;
  }
}
function encAuto() {
  if (ENC || !fzBoss()) return;
  let c = null;
  try {
    c = localStorage.getItem(ENC_K);
  } catch (e) {}
  if (c)
    encAbrir(c, false).then((ok) => {
      if (ok && /^(enc|pel|gob)$/.test(LY())) lyApply();
      pelStrip();
    });
}
function encPedir(luego) {
  $('mbox').innerHTML =
    '<h2 style="margin:0 46px 4px 0">🔒 Encuesta nov 2026</h2><div class="mut" style="margin-bottom:10px">Los datos de la encuesta están cifrados. Escribe la clave de la encuesta (solo se pide una vez en este teléfono).</div>' +
    '<input id="encpw" type="password" autocomplete="off" autocapitalize="none" placeholder="Clave de la encuesta" style="width:100%">' +
    '<div id="encerr" class="mut" style="color:#d93025;margin-top:6px;min-height:18px"></div>' +
    '<button class="btn" id="encok">Abrir</button><button class="btn sec" id="encno" style="margin-top:8px">Cancelar</button>';
  $('modal').style.display = 'flex';
  const ir = async () => {
    $('encok').disabled = true;
    const ok = await encAbrir($('encpw').value, true);
    $('encok').disabled = false;
    if (!ok) {
      $('encerr').textContent = 'Clave incorrecta.';
      return;
    }
    closeModal();
    lyApply();
    if (luego) luego();
  };
  $('encok').onclick = ir;
  $('encpw').onkeydown = (e) => {
    if (e.key === 'Enter') ir();
  };
  $('encno').onclick = closeModal;
  setTimeout(() => $('encpw').focus(), 50);
}
const encSec = (s) => ENC && ENC.secs[String(s)];
const encMarg = (n) => Math.round(98 / Math.sqrt(n));
/* quién va adelante por alianza (P3) */
function encLider(r) {
  const v = [
    ['pp', r.q3[0]],
    ['mo', r.q3[1]],
    ['mc', r.q3[2]],
  ].sort((a, b) => b[1] - a[1]);
  return { k: v[0][0], m: v[0][1] - v[1][1] };
}
/* escenarios donde Jorge no va primero */
function encAlertas(r) {
  const out = [];
  r.esc.forEach((e, i) => {
    const otro = Math.max(e[1], e[2]);
    if (otro >= e[0]) out.push(i);
  });
  return out;
}
/* peor escenario de Jorge en una sección: el de menor ventaja */
function encPeor(r) {
  let w = null;
  r.esc.forEach((e, i) => {
    const E = encEsc(r, i);
    if (!w || E.j < w.j) w = Object.assign(E, { i });
  });
  return w;
}
/* Índice de peligro (0–100), calculado fuera de la app con tools/stgo_indice_peligro.py y guardado cifrado en r.pel */
const PEL = [
  ['p4', '#7a0019', 'Muy alto (45+)'],
  ['p3', '#d93025', 'Alto (35–45)'],
  ['p2', '#f29900', 'Medio (25–35)'],
  ['p1', '#ffd23f', 'Moderado (15–25)'],
  ['p0', '#1a9d2b', 'Bajo (<15)'],
];
const pelBanda = (v) => (v >= 45 ? 'p4' : v >= 35 ? 'p3' : v >= 25 ? 'p2' : v >= 15 ? 'p1' : 'p0');
const pelNivel = (v) => ({ p4: 'Muy alto', p3: 'Alto', p2: 'Medio', p1: 'Moderado', p0: 'Bajo' })[pelBanda(v)];
const PEL_F = {
  caida: ['Caída contra 2024', (v) => (v.caida > 0 ? 'PRI-PAN ' + v.p24.toFixed(0) + '% en 2024 → ' + (v.p24 - v.caida).toFixed(0) + '% hoy' : 'No cayó contra 2024')],
  noc: ['No conocen a Jorge', null],
  riv: ['Rival conocido y bien visto', (v) => v.riv + ': lo ubica ' + v.rivc + '% · buena opinión ' + v.rivo + '%'],
  rech: ['Rechazo a PRI-PAN', null],
  ind: ['Indecisos', null],
};
LYS.push(['pel', 'Índice de peligro', 'Todos los factores de la encuesta en un número por sección · solo candidato y admins', () => fzBoss(), 'linear-gradient(135deg,#1a9d2b,#ffd23f,#f29900,#d93025,#7a0019)']);
LYS.push(['enc', 'Encuesta nov 2026', 'Intención de voto y conocimiento de Jorge · solo candidato y admins', () => fzBoss(), 'linear-gradient(135deg,#1e8e3e 0 40%,#7b1e3a 40% 70%,#f07d00 70%)']);
/* Capa "Gobernador (encuesta)": preguntas 15 y 16 por sección. Adrián verde, MC naranja, Clara Luz (Morena) vino */
const GOB_COL = ['#1e8e3e', '#f07d00', '#7b1e3a', '#c7c7c7'],
  GOB_K = ['pp', 'mc', 'mo'],
  GOB_N = [
    ['Adrián de la Garza', 'Mariana Rodríguez', 'Clara Luz Flores', 'No sabe / no contestó'],
    ['Adrián de la Garza', 'Félix Arratia', 'Clara Luz Flores', 'No sabe / no contestó'],
  ];
const gobMode = () => (S.prefs.gobM === 'g2' ? 1 : 0);
function gobEsc(e) {
  const v = [0, 1, 2].map((i) => [i, e[i]]).sort((a, b) => b[1] - a[1]);
  return { i: v[0][0], k: GOB_K[v[0][0]], m: v[0][1] - v[1][1], j: e[0] - Math.max(e[1], e[2]) };
}
LYS.push(['gob', 'Gobernador (encuesta)', 'Quién va adelante para gobernador en cada sección · solo candidato y admins', () => fzBoss(), 'linear-gradient(135deg,#1e8e3e 0 45%,#f07d00 45% 72%,#7b1e3a 72%)']);
const _lyData21 = lyData;
lyData = function () {
  if (LY() === 'pel') {
    if (lyCache && lyCache.k === 'pel' + (ENC ? 1 : 0)) return lyCache;
    const m = {},
      cnt = {};
    SECS.forEach((x) => {
      const r = encSec(x.s);
      let b = 'sin',
        c = '#b9bec7',
        a = 0.12,
        t = ENC ? 's/d' : '';
      if (r && r.pel) {
        b = pelBanda(r.pel.i);
        c = PEL.find((v) => v[0] === b)[1];
        a = 0.8;
        t = String(r.pel.i);
      }
      m[x.s] = [c, a, t];
      cnt[b] = (cnt[b] || 0) + 1;
    });
    return (lyCache = { k: 'pel' + (ENC ? 1 : 0), m, cnt });
  }
  if (LY() === 'gob') {
    const gi = gobMode();
    if (lyCache && lyCache.k === 'gob' + gi + (ENC ? 1 : 0)) return lyCache;
    const m = {},
      cnt = {};
    SECS.forEach((x) => {
      const r = encSec(x.s);
      let b = 'sin',
        c = '#b9bec7',
        a = 0.12,
        t = ENC ? 's/d' : '';
      if (r && r.gob) {
        const G = gobEsc(r.gob[gi]);
        b = encBanda(G.j, G.k);
        c = encColB(b);
        a = 0.78;
        t = (G.j > 0 ? '+' : '') + Math.round(G.j);
      }
      m[x.s] = [c, a, t];
      cnt[b] = (cnt[b] || 0) + 1;
    });
    return (lyCache = { k: 'gob' + gi + (ENC ? 1 : 0), m, cnt });
  }
  if (LY() !== 'enc') return _lyData21();
  if (lyCache && lyCache.k === 'enc' + encMode() + (ENC ? 1 : 0)) return lyCache;
  const m = {},
    cnt = {};
  const add = (s, c, a, g, sub) => {
    m[s] = [c, a, sub];
    cnt[g] = (cnt[g] || 0) + 1;
  };
  const md = encMode();
  SECS.forEach((x) => {
    const r = encSec(x.s);
    if (!r) {
      add(x.s, '#b9bec7', 0.12, 'sin', ENC ? 's/d' : '');
      return;
    }
    if (md === 'con') {
      const v = r.con[0],
        i = v >= 70 ? 4 : v >= 55 ? 3 : v >= 40 ? 2 : v >= 25 ? 1 : 0;
      add(x.s, ENC_CON[i], 0.85, 'c' + i, Math.round(v) + '%');
    } else if (md[0] === 'e') {
      const E = encEsc(r, +md[1] - 1),
        b = encBanda(E.j, E.k);
      add(x.s, encColB(b), 0.78, b, (E.j > 0 ? '+' : '') + Math.round(E.j));
    } else {
      const L = encLider(r),
        b = encBanda(L.k === 'pp' ? L.m : -L.m, L.k);
      add(x.s, encColB(b), 0.78, b, '+' + Math.round(L.k === 'pp' ? L.m : -L.m));
    }
  });
  return (lyCache = { k: 'enc' + md + (ENC ? 1 : 0), m, cnt });
};
const _lyLegend21 = lyLegend;
lyLegend = function () {
  _lyLegend21();
  const el = $('lylg');
  if (!el || (cur && !cur.test)) return;
  if (LY() === 'pel') {
    const c = lyData().cnt,
      chip = (col, t) => '<span><i style="background:' + col + '"></i>' + t + '</span>';
    let h = '<b>' + svgIc('layers') + ' Índice de peligro</b>';
    if (!ENC) h += '<span>🔒 toca para abrir</span>';
    else {
      PEL.forEach((v) => {
        if (c[v[0]]) h += chip(v[1], v[2] + ' ' + c[v[0]]);
      });
      if (c.sin) h += chip('#b9bec7', 'Sin datos ' + c.sin);
    }
    el.innerHTML = h;
    return;
  }
  if (LY() === 'gob') {
    const c = lyData().cnt,
      chip = (col, t) => '<span><i style="background:' + col + '"></i>' + t + '</span>',
      nm = { v3: 'Adrián gana por 30+', v2: 'Adrián gana por 15–30', v1: 'Adrián gana por 5–15', v0: 'Adrián, ventaja menor a 5', emp: 'Empate', mo: 'Gana Clara Luz (Morena)', mc: 'Gana ' + (gobMode() ? 'Arratia' : 'Mariana') + ' (MC)' };
    let h = '<b>' + svgIc('layers') + ' Gobernador · escenario ' + (gobMode() + 1) + '</b>';
    if (!ENC) h += '<span>🔒 toca para abrir</span>';
    else {
      ENC_V.forEach((v) => {
        if (c[v[0]]) h += chip(v[1], nm[v[0]] + ' ' + c[v[0]]);
      });
      if (c.sin) h += chip('#b9bec7', 'Sin datos ' + c.sin);
    }
    el.innerHTML = h;
    return;
  }
  if (LY() !== 'enc') return;
  const chip = (col, t) => '<span><i style="background:' + col + '"></i>' + t + '</span>',
    md = encMode(),
    c = lyData().cnt;
  let h = '<b>' + svgIc('layers') + ' Encuesta nov 2026</b>';
  if (!ENC) h += '<span>🔒 toca para abrir</span>';
  else if (md === 'con')
    h += '<span>Conocen a Jorge: menos</span><span class="lygr">' + ENC_CON.map((x) => '<i style="background:' + x + '"></i>').join('') + '</span><span>más</span>';
  else {
    if (md[0] === 'e') h += '<span>Esc. ' + md[1] + ' · ventaja de Jorge</span>';
    else h += '<span>Ventaja PRI-PAN</span>';
    ENC_V.forEach((v) => {
      if (c[v[0]]) h += chip(v[1], v[2] + ' ' + c[v[0]]);
    });
  }
  if (ENC && c.sin) h += chip('#b9bec7', 'Sin datos ' + c.sin);
  el.innerHTML = h;
};
/* menú de capas: si la capa es la encuesta, agrega los modos y el resumen general */
const _lyMenu21 = lyMenu;
lyMenu = function () {
  _lyMenu21();
  const box = $('mbox'),
    b = box.querySelector('.lyopt[data-ly="enc"]'),
    bp = box.querySelector('.lyopt[data-ly="pel"]'),
    bg = box.querySelector('.lyopt[data-ly="gob"]');
  if (bg) {
    bg.onclick = () => {
      S.prefs.layer = 'gob';
      save();
      if (!ENC) {
        encPedir(() => lyMenu());
        return;
      }
      lyApply();
      lyMenu();
    };
    if (LY() === 'gob' && ENC) {
      const d = document.createElement('div');
      d.className = 'encmd';
      d.innerHTML =
        '<div class="mut" style="margin:2px 0 6px">Escenario:</div><div class="chips">' +
        [
          ['g1', 'Escenario 1 · vs Mariana Rodríguez'],
          ['g2', 'Escenario 2 · vs Félix Arratia'],
        ]
          .map((a, i) => '<button data-gm="' + a[0] + '" class="' + (gobMode() === i ? 'on' : '') + '">' + a[1] + '</button>')
          .join('') +
        '</div>';
      bg.after(d);
      d.querySelectorAll('[data-gm]').forEach(
        (x) =>
          (x.onclick = () => {
            S.prefs.gobM = x.dataset.gm;
            save();
            lyApply();
            lyMenu();
          }),
      );
    }
  }
  if (bp)
    bp.onclick = () => {
      S.prefs.layer = 'pel';
      save();
      if (!ENC) {
        encPedir(() => lyMenu());
        return;
      }
      lyApply();
      closeModal();
    };
  if (!b) return;
  b.onclick = () => {
    S.prefs.layer = 'enc';
    save();
    if (!ENC) {
      encPedir(() => lyMenu());
      return;
    }
    lyApply();
    lyMenu();
  };
  if (LY() !== 'enc' || !ENC) return;
  const md = encMode(),
    d = document.createElement('div');
  d.className = 'encmd';
  d.innerHTML =
    '<div class="mut" style="margin:2px 0 6px">Pintar las secciones por:</div><div class="chips">' +
    [
      ['int', 'Intención de voto'],
      ['con', 'Conocimiento de Jorge'],
      ['e1', 'Escenario 1 · vs Villalón'],
      ['e2', 'Escenario 2 · vs Marroquín'],
      ['e3', 'Escenario 3 · vs R. Martínez'],
      ['e4', 'Escenario 4 · vs Reyna'],
    ]
      .map((a) => '<button data-em="' + a[0] + '" class="' + (md === a[0] ? 'on' : '') + '">' + a[1] + '</button>')
      .join('') +
    '</div><button class="btn sec" id="encgen" style="margin:8px 0 4px">📊 Ver resultado general de la encuesta</button>';
  b.after(d);
  d.querySelectorAll('[data-em]').forEach(
    (x) =>
      (x.onclick = () => {
        S.prefs.encM = x.dataset.em;
        save();
        lyApply();
        lyMenu();
      }),
  );
  $('encgen').onclick = encGeneral;
};
/* barras reutilizando el estilo de la ficha de resultados */
function encBar(t, v, col, sub) {
  return (
    '<div class="vr"><div class="vr-t"><span>' +
    t +
    '</span><b>' +
    v.toFixed(1) +
    '%</b></div><div class="vr-b"><i style="width:' +
    Math.min(100, v) +
    '%;background:' +
    col +
    '"></i></div>' +
    (sub ? '<div class="vr-s">' + sub + '</div>' : '') +
    '</div>'
  );
}
function encBloque(r, gen, ei) {
  ei = ei || 0;
  const esc1 = r.esc[ei],
    nm = ENC.esc_n,
    opB = r.op[0] + r.op[1];
  let h =
    '<div class="vr-h">¿Por cuál partido o alianza votaría?</div>' +
    encBar('PRI-PAN', r.q3[0], ENC_COL.pp) +
    encBar('Morena-PT-PVEM', r.q3[1], ENC_COL.mo) +
    encBar('Movimiento Ciudadano', r.q3[2], ENC_COL.mc) +
    encBar('Otro', r.q3[3], '#9e9e9e') +
    encBar('Ninguno / no sé', r.q3[4], '#c7c7c7');
  r.esc.forEach((e, i) => {
    if (!gen && i !== ei) return;
    h +=
      '<div class="vr-h">' +
      (i === 0 ? 'Si hoy fuera la elección (escenario 1)' : 'Escenario ' + (i + 1)) +
      '</div>' +
      encBar('Jorge Espronceda', e[0], ENC_COL.pp) +
      encBar(nm[i] + ' (Morena-PT-PVEM)', e[1], ENC_COL.mo) +
      encBar('Arturo Cavazos (MC)', e[2], ENC_COL.mc) +
      encBar('No sabe / no contestó', e[3], '#c7c7c7');
  });
  if (!gen)
    h +=
      '<div class="vr-s" style="margin-top:4px">Otros escenarios · Jorge: ' +
      r.esc
        .map((e, i) => {
          if (i === ei) return '';
          const riv = e[1] >= e[2] ? [nm[i].split(' ')[0], e[1]] : ['Cavazos', e[2]];
          return 'esc. ' + (i + 1) + ': ' + e[0].toFixed(0) + '% vs ' + riv[0] + ' ' + riv[1].toFixed(0) + '%';
        })
        .filter(Boolean)
        .join(' · ') +
      '</div>';
  h +=
    '<div class="vr-h">¿Conoce a Jorge Espronceda?</div>' +
    encBar('Lo conoce', r.con[0], '#4067b3') +
    encBar('Ha oído hablar de él', r.con[1], '#7d9bd1') +
    encBar('No lo conoce', r.con[2], '#c7c7c7', 'Opinión de quienes lo conocen: ' + opB.toFixed(0) + '% buena o muy buena · ' + r.op[2].toFixed(0) + '% regular · ' + (r.op[3] + r.op[4]).toFixed(0) + '% mala') +
    '<div class="vr-h">¿Por cuál nunca votaría?</div>' +
    encBar('PRI-PAN', r.q4[0], ENC_COL.pp) +
    encBar('Morena-PT-PVEM', r.q4[1], ENC_COL.mo) +
    encBar('Movimiento Ciudadano', r.q4[2], ENC_COL.mc) +
    '<div class="vr-h">Gestión del alcalde David de la Peña</div>' +
    encBar('Aprueba', r.q1[0], '#1a9d2b') +
    encBar('Desaprueba', r.q1[1], '#d93025');
  return h;
}
const _showPop21 = showPop;
showPop = function (x) {
  if (!x || !/^(enc|pel|gob)$/.test(LY()) || !ENC) return _showPop21(x);
  const p = $('pop'),
    r = encSec(x.s);
  p.style.display = 'block';
  const cab =
    '<div class="pph"><div><b>Sección ' +
    pad(x.s) +
    '</b><span>' +
    esc((x.col || '').split(',')[0].trim()) +
    '</span></div><button class="x" aria-label="Cerrar" onclick="$(\'pop\').style.display=\'none\';sel=null;reqDraw()">✕</button></div>';
  if (!r) {
    p.innerHTML =
      cab +
      '<div class="ppw">Sin datos de encuesta en esta sección</div><div class="vr-s" style="padding:0 2px 8px">La encuesta de noviembre no levantó entrevistas aquí (secciones de la sierra 2106, 2107 y 2108).</div>';
    return;
  }
  if (LY() === 'pel' && r.pel) return encPopPel(x, r, cab, p);
  if (LY() === 'gob') return gobPop(r, cab, p);
  const md = encMode(),
    ei = md[0] === 'e' ? +md[1] - 1 : 0,
    EJ = encEsc(r, ei),
    L = encLider(r),
    al = encAlertas(r),
    nomL = { pp: 'PRI-PAN', mo: 'Morena-PT-PVEM', mc: 'MC' }[L.k],
    p24 = x.tot ? ((100 * x.fyc) / x.tot).toFixed(1) : '—';
  p.innerHTML =
    cab +
    '<div class="ppw"><span class="sem" style="background:' +
    (md[0] === 'e' ? (Math.abs(EJ.j) < 0.05 ? '#8a94a6' : ENC_COL[EJ.k]) : ENC_COL[L.k]) +
    '"></span>' +
    (md[0] !== 'e'
      ? '<b>' + nomL + '</b> adelante por ' + L.m.toFixed(1) + ' pts'
      : Math.abs(EJ.j) < 0.05
        ? '<b>Empate</b> en el escenario ' + (ei + 1)
        : '<b>' + { pp: 'Jorge', mo: ENC.esc_n[ei], mc: 'Arturo Cavazos' }[EJ.k] + '</b> adelante por ' + EJ.m.toFixed(1) + ' pts · escenario ' + (ei + 1)) +
    '</div>' +
    '<div class="ppk"><div><b>' +
    r.esc[ei][0].toFixed(0) +
    '%</b><span>Jorge (esc. ' +
    (ei + 1) +
    ')</span></div><div><b>' +
    (EJ.j > 0 ? '+' : '') +
    EJ.j.toFixed(1) +
    '</b><span>ventaja (pts)</span></div><div><b>' +
    r.con[0].toFixed(0) +
    '%</b><span>lo conoce</span></div></div>' +
    (al.length
      ? '<div class="ppl"><div>⚠️<span>Jorge no va primero en ' +
        (al.length === 1 ? 'el escenario ' : 'los escenarios ') +
        al.map((i) => i + 1).join(', ') +
        '</span></div></div>'
      : '') +
    (r.n < 30 ? '<div class="ppl"><div>ℹ️<span>Pocas entrevistas (' + r.n + '): tómalo como referencia</span></div></div>' : '') +
    '<div class="ppd">' +
    encBloque(r, false, ei) +
    '<div class="vr-f">En 2024 el PRI-PAN-PRD sacó ' +
    p24 +
    '% aquí.<br>Encuesta Hora Cero · 11–14 nov 2026 · ' +
    r.n +
    ' entrevistas en esta sección · margen aprox. ±' +
    encMarg(r.n) +
    ' pts</div></div>';
  p.scrollTop = 0;
};
/* Ficha del índice de peligro (diseño E: resumen arriba, detalle completo al tocar "Ver todo el detalle") */
const PEL_TXT = {
  caida: ['Caída contra 2024', (r, v) => (v.caida > 0 ? 'PRI-PAN ' + v.p24.toFixed(0) + '% → ' + (v.p24 - v.caida).toFixed(0) + '%' : 'no cayó')],
  noc: ['No lo conocen', (r) => r.con[2].toFixed(0) + '% no lo conoce'],
  riv: ['Rival fuerte', (r, v) => v.riv.split(' ')[0] + ': lo ubica ' + v.rivc + '%, le cae bien a ' + v.rivo + '%'],
  rech: ['Rechazo a PRI-PAN', (r) => r.q4[0].toFixed(0) + '% nunca votaría'],
  ind: ['Indecisos', (r) => r.q3[4].toFixed(0) + '% no sabe'],
};
function pelFila(k, val, r, v) {
  const d = PEL_TXT[k];
  return (
    '<div class="pelf"><div><b>' +
    d[0] +
    '</b><span>' +
    esc(d[1](r, v)) +
    '</span></div><i><u style="width:' +
    val +
    '%;background:' +
    (val >= 70 ? '#d93025' : val >= 40 ? '#f29900' : '#9aa1ad') +
    '"></u></i></div>'
  );
}
function pelEsc(r) {
  return r.esc
    .map((e, i) => {
      const bad = e[0] <= Math.max(e[1], e[2]),
        seg = [
          [e[0], '#1e8e3e', '#fff'],
          [e[1], '#7b1e3a', '#fff'],
          [e[2], '#f07d00', '#2b1500'],
          [e[3], '#d5d9e0', '#3b4250'],
        ]
          .filter((q) => q[0] > 0)
          .map((q) => '<u style="flex:' + q[0] + ';background:' + q[1] + ';color:' + q[2] + '">' + (q[0] >= 9 ? Math.round(q[0]) : '') + '</u>')
          .join('');
      return '<div class="pele' + (bad ? ' bad' : '') + '"><span>Esc. ' + (i + 1) + (bad ? ' ⚠' : '') + '</span><i title="vs ' + esc(ENC.esc_n[i]) + ' y Cavazos">' + seg + '</i></div>';
    })
    .join('');
}
function encPopPel(x, r, cab, p) {
  const P = r.pel,
    b = pelBanda(P.i),
    col = PEL.find((v) => v[0] === b)[1],
    wi = P.w,
    e = r.esc[wi];
  const fs = Object.keys(PEL_TXT)
    .map((k) => [k, P.f[k]])
    .sort((a, c) => c[1] - a[1]);
  const pr = Math.round(P.p[wi]);
  p.innerHTML =
    '<div class="pph"><div><b>Sección ' +
    pad(x.s) +
    '</b><span>' +
    esc((x.col || '').split(',')[0].trim()) +
    ' · ' +
    r.n +
    ' entrevistas</span></div><div class="pelscore"><b style="color:' +
    col +
    '">' +
    P.i +
    '</b><span style="color:' +
    col +
    '">Peligro ' +
    pelNivel(P.i).toLowerCase() +
    '</span></div><button class="x" aria-label="Cerrar" onclick="$(\'pop\').style.display=\'none\';sel=null;reqDraw()">✕</button></div>' +
    '<div class="ppk"><div><b>' +
    (pr < 1 ? '<1' : pr) +
    '%</b><span>prob. de perder</span></div><div><b>' +
    e[0].toFixed(0) +
    '%</b><span>Jorge (esc. ' +
    (wi + 1) +
    ')</span></div><div><b>' +
    r.con[0].toFixed(0) +
    '%</b><span>lo conoce</span></div></div>' +
    (r.n < 30 ? '<div class="ppl"><div>ℹ️<span>Pocas entrevistas: el modelo se apoya más en el resultado general</span></div></div>' : '') +
    '<div class="pelh">Por qué</div>' +
    fs
      .slice(0, 3)
      .map((f) => pelFila(f[0], f[1], r, P.v))
      .join('') +
    '<div class="pelh">Los 4 escenarios</div>' +
    pelEsc(r) +
    '<div class="pelleg"><span><i style="background:#1e8e3e"></i>Jorge</span><span><i style="background:#7b1e3a"></i>Morena-PT-PVEM</span><span><i style="background:#f07d00"></i>Cavazos</span><span><i style="background:#d5d9e0"></i>No sabe</span></div>' +
    '<button class="btn sec pelmas" id="pelmas">Ver todo el detalle</button>' +
    '<div class="ppd" id="peldet" hidden>' +
    fs
      .slice(3)
      .map((f) => pelFila(f[0], f[1], r, P.v))
      .join('') +
    '<div class="vr-h">Probabilidad de que Jorge no quede primero</div>' +
    P.p.map((v, i) => encBar('Escenario ' + (i + 1) + ' · vs ' + ENC.esc_n[i].split(' ')[0] + ' y Cavazos', v, v >= 25 ? '#d93025' : v >= 10 ? '#f29900' : '#1a9d2b')).join('') +
    encBloque(r, false, wi) +
    '<div class="vr-f">' +
    esc(ENC.modelo || '') +
    '<br>Encuesta Hora Cero · 11–14 nov 2026 · ' +
    r.n +
    ' entrevistas en esta sección.</div></div>';
  $('pelmas').onclick = () => {
    const d = $('peldet');
    d.hidden = !d.hidden;
    $('pelmas').textContent = d.hidden ? 'Ver todo el detalle' : 'Ocultar detalle';
  };
  p.scrollTop = 0;
}
/* franja "Atender primero" sobre el mapa: las 5 secciones con más peligro */
function pelStrip() {
  let el = $('pelstrip');
  const ok = LY() === 'pel' && ENC && !window.MAE && !(cur && !cur.test);
  if (!ok) {
    if (el) el.hidden = true;
    return;
  }
  if (!el) {
    const mw = $('mapwrap');
    if (!mw) return;
    el = document.createElement('div');
    el.id = 'pelstrip';
    mw.appendChild(el);
  }
  const top = SECS.filter((x) => encSec(x.s) && encSec(x.s).pel)
    .sort((a, b) => encSec(b.s).pel.i - encSec(a.s).pel.i)
    .slice(0, 5);
  el.hidden = false;
  el.innerHTML =
    '<span class="pst">Atender primero</span>' +
    top
      .map((x) => {
        const v = encSec(x.s).pel.i;
        return '<button data-s="' + x.s + '" class="' + (sel && sel.s === x.s ? 'on' : '') + '"><i style="background:' + PEL.find((q) => q[0] === pelBanda(v))[1] + '"></i>' + x.s + ' · ' + v + '</button>';
      })
      .join('');
  el.querySelectorAll('button').forEach(
    (b) =>
      (b.onclick = () => {
        const x = SECS.find((q) => q.s === +b.dataset.s);
        sel = x;
        fitBounds(x.rings[0], 0.45);
        showPop(x);
        reqDraw();
        pelStrip();
      }),
  );
}
function gobPop(r, cab, p) {
  const gi = gobMode(),
    e = r.gob[gi],
    G = gobEsc(e),
    lid = GOB_N[gi][G.i],
    esc2 = (k) =>
      '<div class="vr-h">Gobernador · escenario ' +
      (k + 1) +
      (k === gi ? ' (en el mapa)' : '') +
      '</div>' +
      r.gob[k].map((v, i) => encBar(GOB_N[k][i], v, GOB_COL[i])).join('');
  p.innerHTML =
    cab +
    '<div class="ppw"><span class="sem" style="background:' +
    (Math.abs(G.m) < 0.05 ? '#8a94a6' : GOB_COL[G.i]) +
    '"></span>' +
    (Math.abs(G.m) < 0.05 ? '<b>Empate</b> en el escenario ' + (gi + 1) : '<b>' + lid + '</b> adelante por ' + G.m.toFixed(1) + ' pts · escenario ' + (gi + 1)) +
    '</div><div class="ppk"><div><b>' +
    e[0].toFixed(0) +
    '%</b><span>Adrián</span></div><div><b>' +
    (G.j > 0 ? '+' : '') +
    G.j.toFixed(1) +
    '</b><span>ventaja de Adrián</span></div><div><b>' +
    e[3].toFixed(0) +
    '%</b><span>no sabe</span></div></div>' +
    (r.n < 30 ? '<div class="ppl"><div>ℹ️<span>Pocas entrevistas (' + r.n + '): tómalo como referencia</span></div></div>' : '') +
    '<div class="ppd">' +
    esc2(gi) +
    esc2(1 - gi) +
    '<div class="vr-f">Encuesta Hora Cero · 11–14 nov 2026 · ' +
    r.n +
    ' entrevistas en esta sección · margen aprox. ±' +
    encMarg(r.n) +
    ' pts</div></div>';
  p.scrollTop = 0;
}
function encGeneral() {
  const g = ENC.gen,
    gb = g.gob;
  $('mbox').innerHTML =
    '<h2 style="margin:0 46px 2px 0">Encuesta nov 2026 · Santiago</h2><div class="mut" style="margin-bottom:8px">' +
    esc(ENC.fuente) +
    '</div>' +
    encBloque(g, true) +
    '<div class="vr-h">Gobernador · escenario 1</div>' +
    gb[1].map((v, i) => encBar(gb[0][i], v, GOB_COL[i])).join('') +
    '<div class="vr-h">Gobernador · escenario 2</div>' +
    gb[3].map((v, i) => encBar(gb[2][i], v, GOB_COL[i])).join('') +
    '<button class="btn sec" id="encx" style="margin-top:12px">Cerrar</button>';
  $('modal').style.display = 'flex';
  $('mbox').scrollTop = 0;
  $('encx').onclick = closeModal;
}
/* la simbología de la encuesta bloqueada pide la clave al tocarla */
document.addEventListener(
  'click',
  (e) => {
    if (e.target.closest && e.target.closest('#lylg') && /^(enc|pel|gob)$/.test(LY()) && !ENC) {
      e.stopImmediatePropagation();
      encPedir();
    }
  },
  true,
);
/* los botones de capas guardaron el menú original al crearse: que usen el nuevo */
if ($('lybtn')) $('lybtn').onclick = () => lyMenu();
if ($('lylg')) $('lylg').onclick = () => lyMenu();
const _lyApply21 = lyApply;
lyApply = function () {
  encAuto();
  _lyApply21();
  pelStrip();
};
const _showPop21b = showPop;
showPop = function (x) {
  _showPop21b(x);
  const p = $('pop');
  if (p) p.classList.toggle('pelpop', !!(x && LY() === 'pel' && ENC && encSec(x.s)));
  pelStrip();
};
setTimeout(encAuto, 1200);
