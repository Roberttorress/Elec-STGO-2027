/* Día D: casillas, representantes, reporte por pasos, sala de guerra, importación y preparación. */

S.dd = S.dd || {};
S.dd.c = S.dd.c || {};
S.dd.ck = S.dd.ck || {};
S.dd.cfg = S.dd.cfg || {};
const DDP0 = [
  ['PAN', 'PAN', 'd'],
  ['PRI', 'PRI', 'd'],
  ['PRD', 'PRD', 'd'],
  ['CF', 'Combinaciones coalición de Jorge', 'd'],
  ['MOR', 'Morena', 'm'],
  ['PVEM', 'PVEM', 'm'],
  ['PT', 'PT', 'm'],
  ['CO', 'Combinaciones otra coalición', 'm'],
  ['MC', 'Movimiento Ciudadano', 'c'],
  ['NR', 'Candidatos no registrados', 'x'],
  ['NU', 'Votos nulos', 'x'],
];
if (!S.dd.cfg.p) S.dd.cfg.p = DDP0.map((a) => ({ k: a[0], n: a[1], b: a[2] }));
const BLOC = {
  d: ['Jorge (PRI y aliados)', '#c8102e'],
  m: ['Morena y aliados', '#a1252b'],
  c: ['MC', '#f08a1d'],
  x: ['Otros y nulos', '#9e9e9e'],
};
const CASI = (_D.casi || []).map((a, i) => ({ i, s: a[0], lg: a[1], d: a[2], lon: a[3], lat: a[4], ok: a[5], cs: a[6] }));
const casName = (k) => (k === 'B' ? 'Básica' : ({ C: 'Contigua ', S: 'Especial ', E: 'Extraordinaria ' }[k[0]] || '') + k.slice(1));
const _cord = (c) => (c === 'B' ? 0 : c[0] === 'C' ? +c.slice(1) : c[0] === 'E' ? 100 + (+c.slice(1) || 0) : 200 + (+c.slice(1) || 0));
const CASL = [],
  CASM = {};
ZN.forEach((z) =>
  z.secs.forEach((s) => {
    const L = [];
    CASI.filter((g) => g.s === s).forEach((g) => g.cs.forEach((code) => L.push({ code, g })));
    if (!L.length) {
      const n = casOf(s);
      for (let j = 0; j < n; j++) L.push({ code: j ? 'C' + j : 'B', g: null });
    }
    L.sort((a, b) => _cord(a.code) - _cord(b.code));
    L.forEach((o, j) => {
      const c = { id: s + '-' + o.code, s, z: z.i, j, n: L.length, code: o.code, g: o.g };
      CASL.push(c);
      CASM[c.id] = c;
    });
  }),
);
const cg = (id) => S.dd.c[id] || {},
  cset = (id) => S.dd.c[id] || (S.dd.c[id] = {});
const casLabel = (c) => 'Secc. ' + pad(c.s) + ' · ' + casName(c.code);
const lnC = (c) => SB[c.s].ln / c.n,
  totC = (c) => SB[c.s].tot / c.n;
const CORTES = ['10', '12', '14', '16'],
  REF = { 10: 0.15, 12: 0.38, 14: 0.6, 16: 0.8 };
const INC = [
    ['ni', 'Casilla no instalada o instalación tardía'],
    ['rp', 'No dejan entrar o actuar al representante'],
    ['cam', 'Cambio de ubicación de casilla'],
    ['bol', 'Faltan boletas o material electoral'],
    ['prop', 'Propaganda cerca de la casilla'],
    ['coa', 'Presión, coacción o compra de votos'],
    ['vio', 'Violencia o amenazas'],
    ['fun', 'Funcionarios no designados o sustituciones irregulares'],
    ['vln', 'Votan personas sin credencial o fuera de la lista'],
    ['cie', 'Cierre anticipado o irregular'],
    ['esc', 'Irregularidad en el escrutinio'],
    ['otr', 'Otra'],
  ],
  INCN = {};
INC.forEach((a) => (INCN[a[0]] = a[1]));
const GRAV = { b: ['Baja', '#5f6368'], m: ['Media', '#b58900'], g: ['Grave', '#b3261e'] };
const DDT = [
  ['07:30', 'Instalación de casillas'],
  ['08:00', 'Inicia la votación'],
  ['10:00', 'Corte 1 de participación'],
  ['12:00', 'Corte 2'],
  ['14:00', 'Corte 3'],
  ['16:00', 'Corte 4'],
  ['18:00', 'Cierre de la votación (si no hay fila)'],
  ['18:30', 'Escrutinio y cómputo · foto del acta'],
  ['20:00', 'Entrega de paquetes y resultados preliminares'],
];
const DDCK = [
  ['rg', '2027-05-01', 'Definir representantes generales (1 por cada 10 casillas)', 'Asígnalos por zona en Jorgito → Estructura.'],
  ['rc', '2027-05-10', 'Definir propietario y suplente para cada casilla', 'Captura los nombres en cada casilla (pestaña Casillas).'],
  [
    'reg',
    '2027-05-24',
    'Registrar los nombramientos de representantes ante la autoridad electoral',
    'La LGIPE fija el cierre del registro 13 días antes de la elección. Confirma la fecha exacta en el calendario oficial del proceso 2026-2027.',
  ],
  [
    'sust',
    '2027-05-27',
    'Últimas sustituciones de representantes',
    'La ley permite sustituir hasta 10 días antes. Confirma en el calendario oficial.',
  ],
  [
    'cap',
    '2027-05-30',
    'Capacitar a los representantes',
    'Qué revisar al instalar, cómo reportar incidencias, cómo llenar y fotografiar el acta, y cómo usar el modo representante.',
  ],
  [
    'sim',
    '2027-05-31',
    'Simulacro de reportes',
    'Cada representante manda un reporte de prueba por WhatsApp y la sala de guerra lo importa.',
  ],
  [
    'enc',
    '2027-06-01',
    'Revisar la ubicación de casillas (encarte) y armar las rutas de los generales',
    'Verifica que las casillas Básica/Contigua coincidan con las de la app.',
  ],
  [
    'kit',
    '2027-06-04',
    'Kit del representante',
    'Nombramiento, credencial para votar, formato de incidentes, pluma, cargador o batería, saldo o datos, agua y comida.',
  ],
  ['tra', '2027-06-04', 'Transporte y alimentos de representantes', 'Regístralos como gasto de campaña en Agenda → Gastos.'],
  ['sala', '2027-06-05', 'Sala de guerra lista', 'Lugar, internet, cargadores, teléfono que recibe los reportes y abogado de guardia.'],
  ['wa', '2027-06-05', 'Configurar el WhatsApp de la sala de guerra y compartir el link del modo representante', 'En Día D → ⚙️ Ajustes.'],
];
let ddv = 'tab',
  ddf = { z: 'all', st: 'all', q: '' };
const actaSum = (x) => (x.a ? Object.values(x.a).reduce((s, v) => s + (+v || 0), 0) : 0);
const hasActa = (x) => !!(x.a && Object.values(x.a).some((v) => v !== '' && v != null));
function actaChk(c, x) {
  const w = [];
  if (!hasActa(x)) return w;
  const sm = actaSum(x);
  if (x.tv != null && x.tv !== '' && +x.tv !== sm)
    w.push('La suma de votos (' + fmt(sm) + ') no coincide con el total sacado de las urnas (' + fmt(x.tv) + '). Revisa el acta.');
  if (sm > lnC(c) * 1.15 + 30)
    w.push('Hay más votos de los esperados para la casilla (≈' + fmt(Math.round(lnC(c))) + ' electores). Confirma los números.');
  S.dd.cfg.p.forEach((p) => {
    if (x.a[p.k] === '' || x.a[p.k] == null) w.push('Falta capturar ' + p.n + '.');
  });
  return w;
}
function ddTot(list) {
  const r = { cas: 0, inst: 0, rep: 0, inc: 0, incG: 0, act: 0, err: 0, v: {}, b: { d: 0, m: 0, c: 0, x: 0 }, lnA: 0, lnT: 0, co: {} };
  CORTES.forEach((h) => (r.co[h] = { n: 0, v: 0, ref: 0, ln: 0 }));
  (list || CASL).forEach((c) => {
    const x = cg(c.id);
    r.cas++;
    r.lnT += lnC(c);
    if (x.i) r.inst++;
    if (x.rp || x.rs) r.rep++;
    (x.inc || []).forEach((i) => {
      if (!i.r) {
        r.inc++;
        if (i.g === 'g') r.incG++;
      }
    });
    CORTES.forEach((h) => {
      const v = x.co && x.co[h];
      if (v !== '' && v != null) {
        const o = r.co[h];
        o.n++;
        o.v += +v;
        o.ref += REF[h] * totC(c);
        o.ln += lnC(c);
      }
    });
    if (hasActa(x)) {
      r.act++;
      r.lnA += lnC(c);
      if (actaChk(c, x).length) r.err++;
      S.dd.cfg.p.forEach((p) => {
        const v = +x.a[p.k] || 0;
        r.v[p.k] = (r.v[p.k] || 0) + v;
        r.b[p.b] = (r.b[p.b] || 0) + v;
      });
    }
  });
  return r;
}
const now5 = () => {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};
const waNum = () =>
  String(S.dd.cfg.wa || '')
    .replace(/\D/g, '')
    .slice(-10);
const enc2 = (t) => encodeURIComponent(t || '').replace(/[_~*!'()^]/g, (ch) => '%' + ch.charCodeAt(0).toString(16).toUpperCase());
function ddCode(id) {
  const x = cg(id),
    f = ['DD', id, 't=' + (x.t || Date.now())];
  if (x.i) f.push('i=' + x.i.replace(':', ''));
  if (x.rp) f.push('rp=1');
  if (x.rs) f.push('rs=1');
  CORTES.forEach((h) => {
    const v = x.co && x.co[h];
    if (v !== '' && v != null) f.push('c' + h + '=' + +v);
  });
  if (hasActa(x))
    f.push(
      'a=' +
        Object.keys(x.a)
          .filter((k) => x.a[k] !== '' && x.a[k] != null)
          .map((k) => k + '.' + +x.a[k])
          .join(','),
    );
  if (x.tv !== '' && x.tv != null) f.push('tv=' + +x.tv);
  if (x.cl) f.push('cl=' + x.cl.replace(':', ''));
  (x.inc || []).forEach((i) => f.push('x=' + [i.id, i.tp, i.g, enc2(i.tx), i.r ? 1 : 0].join('^')));
  return '#' + f.join('|');
}
function ddMsg(id) {
  const c = CASM[id],
    x = cg(id),
    L = ['🗳 STGO 2027 · Casilla ' + pad(c.s) + ' ' + casName(c.code)];
  L.push(x.i ? '🕖 Instalada ' + x.i : '🕖 Sin instalar');
  L.push('👥 Propietario ' + (x.rp ? '✔' : '✖') + ' · Suplente ' + (x.rs ? '✔' : '✖'));
  const co = CORTES.filter((h) => x.co && x.co[h] !== '' && x.co[h] != null);
  if (co.length) L.push('📊 Votaron: ' + co.map((h) => h + 'h ' + x.co[h]).join(' · '));
  const op_ = (x.inc || []).filter((i) => !i.r);
  if (op_.length) L.push('⚠️ Incidencias abiertas: ' + op_.map((i) => GRAV[i.g][0] + ' - ' + INCN[i.tp]).join('; '));
  if (hasActa(x)) {
    const b = { d: 0, m: 0, c: 0, x: 0 };
    S.dd.cfg.p.forEach((p) => (b[p.b] += +x.a[p.k] || 0));
    L.push(
      '🧾 Acta: Jorge ' +
        b.d +
        ' · Morena y aliados ' +
        b.m +
        ' · MC ' +
        b.c +
        ' · Otros/nulos ' +
        b.x +
        (x.tv !== '' && x.tv != null ? ' · Total urna ' + x.tv : ''),
    );
  }
  if (x.cl) L.push('🔒 Cierre ' + x.cl);
  L.push(ddCode(id));
  return L.join('\n');
}
function ddMerge(o) {
  const x = cset(o.id);
  if (x.t && o.t && o.t <= x.t) return false;
  ['i', 'cl', 'tv'].forEach((k) => {
    if (o[k] != null) x[k] = o[k];
  });
  x.rp = !!o.rp;
  x.rs = !!o.rs;
  if (o.co) x.co = Object.assign(x.co || {}, o.co);
  if (o.a) x.a = o.a;
  const m = {};
  (x.inc || []).forEach((i) => (m[i.id] = i));
  o.inc.forEach((i) => (m[i.id] = i));
  x.inc = Object.values(m);
  x.t = o.t || Date.now();
  return true;
}
function ddParse(txt) {
  const re = /#DD\|(\d+-(?:B|[CSE]\d+))\|(\S*)/g;
  let m;
  const out = [];
  while ((m = re.exec(txt))) {
    if (!CASM[m[1]]) continue;
    const o = { id: m[1], inc: [] };
    m[2].split('|').forEach((kv) => {
      const i = kv.indexOf('=');
      if (i < 0) return;
      const k = kv.slice(0, i),
        v = kv.slice(i + 1);
      if (k === 't') o.t = +v;
      else if (k === 'i' || k === 'cl') o[k] = /^\d{4}$/.test(v) ? v.slice(0, 2) + ':' + v.slice(2) : v;
      else if (k === 'rp' || k === 'rs') o[k] = v === '1';
      else if (/^c\d\d$/.test(k)) (o.co = o.co || {})[k.slice(1)] = +v;
      else if (k === 'tv') o.tv = +v;
      else if (k === 'a') {
        o.a = {};
        v.split(',').forEach((p) => {
          const j = p.lastIndexOf('.');
          if (j > 0) o.a[p.slice(0, j)] = +p.slice(j + 1);
        });
      } else if (k === 'x') {
        const q = v.split('^');
        if (q.length >= 5) {
          let tx = '';
          try {
            tx = decodeURIComponent(q[3]);
          } catch (e) {
            tx = q[3];
          }
          o.inc.push({ id: q[0], tp: INCN[q[1]] ? q[1] : 'otr', g: GRAV[q[2]] ? q[2] : 'm', tx, r: q[4] === '1' });
        }
      }
    });
    out.push(o);
  }
  return out;
}
function stIcons(x) {
  return (
    (x.i ? '🟢' : '⚪️') +
    (x.rp || x.rs ? '👥' : '<span style="opacity:.35">👥</span>') +
    ((x.inc || []).some((i) => !i.r) ? ((x.inc || []).some((i) => !i.r && i.g === 'g') ? '🔴' : '⚠️') : '') +
    (hasActa(x) ? '🧾' : '')
  );
}
function ddList() {
  return CASL.filter((c) => {
    const x = cg(c.id);
    if (ddf.z !== 'all' && c.z != +ddf.z) return false;
    if (ddf.q && pad(c.s).indexOf(ddf.q) < 0) return false;
    return (
      ddf.st === 'all' ||
      (ddf.st === 'ni' && !x.i) ||
      (ddf.st === 'nr' && !(x.rp || x.rs)) ||
      (ddf.st === 'inc' && (x.inc || []).some((i) => !i.r)) ||
      (ddf.st === 'na' && !hasActa(x)) ||
      (ddf.st === 'err' && hasActa(x) && actaChk(c, x).length)
    );
  });
}
function kpi(v, l, c) {
  return (
    '<div class="card" style="flex:1;margin:0;text-align:center;padding:10px 6px"><div class="big" style="font-size:24px' +
    (c ? ';color:' + c : '') +
    '">' +
    v +
    '</div><div class="mut" style="font-size:12px">' +
    l +
    '</div></div>'
  );
}
function blocBars(b, tot) {
  const T = tot || Object.values(b).reduce((s, v) => s + v, 0) || 1;
  return ['d', 'm', 'c', 'x']
    .map(
      (k) =>
        '<div style="margin:6px 0"><div class="row" style="justify-content:space-between"><span><span class="sem" style="background:' +
        BLOC[k][1] +
        '"></span>' +
        BLOC[k][0] +
        '</span><b>' +
        fmt(b[k] || 0) +
        ' <span class="mut">' +
        ((100 * (b[k] || 0)) / T).toFixed(1) +
        '%</span></b></div><div class="obar" style="height:10px"><i style="width:' +
        (100 * (b[k] || 0)) / T +
        '%;background:' +
        BLOC[k][1] +
        '"></i></div></div>',
    )
    .join('');
}
function bindDD() {
  const q = (s, f) => panel.querySelectorAll(s).forEach(f);
  q(
    '[data-ddv]',
    (b) =>
      (b.onclick = () => {
        ddv = b.dataset.ddv;
        chipsKeep(rDD);
        panel.scrollTop = 0;
        animIn(panel, 'inF');
      }),
  );
  q('.dcas', (e) => (e.onclick = () => ddOpen(e.dataset.c)));
  q(
    '.osecr',
    (e) =>
      (e.onclick = () => {
        ddf = { z: 'all', st: 'all', q: pad(e.dataset.s) };
        ddv = 'cas';
        rDD();
      }),
  );
  q(
    '.dck',
    (e) =>
      (e.onclick = () => {
        S.dd.ck[e.dataset.k] = !S.dd.ck[e.dataset.k];
        save(true);
        rDD();
      }),
  );
  const dz = $('dz');
  if (dz) {
    dz.value = ddf.z;
    $('dst').value = ddf.st;
    dz.onchange = () => {
      ddf.z = dz.value;
      rDD();
    };
    $('dst').onchange = (e) => {
      ddf.st = e.target.value;
      rDD();
    };
    const dq = $('dq');
    dq.oninput = () => {
      ddf.q = dq.value.replace(/\D/g, '');
      clearTimeout(dq._t);
      dq._t = setTimeout(() => {
        const p = dq.selectionStart;
        rDD();
        const n = $('dq');
        n.focus();
        try {
          n.setSelectionRange(p, p);
        } catch (e) {}
      }, 350);
    };
  }
  const ds = $('dsend');
  if (ds)
    ds.onclick = () => {
      const r = ddTot();
      const m =
        '🗳 STGO 2027 · Corte ' +
        now5() +
        '\n✅ Instaladas ' +
        r.inst +
        '/' +
        r.cas +
        ' · 👥 Con representante ' +
        r.rep +
        '/' +
        r.cas +
        '\n⚠️ Incidencias abiertas ' +
        r.inc +
        ' (graves ' +
        r.incG +
        ')\n🧾 Actas ' +
        r.act +
        '/' +
        r.cas +
        '\n📊 Jorge ' +
        fmt(r.b.d) +
        ' · Morena y aliados ' +
        fmt(r.b.m) +
        ' · MC ' +
        fmt(r.b.c) +
        ' · Otros/nulos ' +
        fmt(r.b.x);
      openLink('https://wa.me/?text=' + encodeURIComponent(m));
    };
  const dc = $('dcsv');
  if (dc) dc.onclick = ddCsv;
  const rq = $('rq');
  if (rq) {
    rq.oninput = () => {
      const v = rq.value.replace(/\D/g, '');
      const L = v.length >= 3 ? CASL.filter((c) => pad(c.s).indexOf(v) >= 0).slice(0, 30) : [];
      $('rqr').innerHTML = L.map(
        (c) => '<div class="item rpick" data-c="' + c.id + '"><div class="t">' + casLabel(c) + '</div></div>',
      ).join('');
      $('rqr')
        .querySelectorAll('.rpick')
        .forEach(
          (e) =>
            (e.onclick = () => {
              S.dd.my = e.dataset.c;
              save(true);
              rDD();
            }),
        );
    };
  }
  const rc = $('rchg');
  if (rc)
    rc.onclick = () => {
      S.dd.my = null;
      save(true);
      rDD();
    };
  if ($('reped')) ddEditor($('reped'), S.dd.my, 'rep');
  const ig = $('igo');
  if (ig) {
    ig.onclick = () => {
      const L = ddParse($('itx').value);
      let n = 0,
        old = 0;
      L.forEach((o) => (ddMerge(o) ? n++ : old++));
      save(true);
      $('ires').innerHTML =
        '<div class="card" style="border-color:var(--ok)"><b>' +
        (L.length
          ? '✅ ' + n + ' reporte' + (n === 1 ? '' : 's') + ' importado' + (n === 1 ? '' : 's')
          : 'No encontré códigos #DD en el texto') +
        '</b>' +
        (old ? '<div class="mut">' + old + ' ya estaban o eran más viejos</div>' : '') +
        (n ? '<div class="mut">' + [...new Set(L.map((o) => o.id))].map((id) => casLabel(CASM[id])).join(' · ') + '</div>' : '') +
        '</div>';
      if (n) $('itx').value = '';
    };
    $('ipaste').onclick = async () => {
      try {
        $('itx').value = await navigator.clipboard.readText();
      } catch (e) {
        toast('Mantén presionado el cuadro y elige Pegar');
      }
    };
  }
  const cs = $('csave');
  if (cs) {
    const rd = () => {
      panel.querySelectorAll('[data-pn]').forEach((i) => (S.dd.cfg.p[+i.dataset.pn].n = i.value.trim() || S.dd.cfg.p[+i.dataset.pn].n));
      panel.querySelectorAll('[data-pb]').forEach((i) => (S.dd.cfg.p[+i.dataset.pb].b = i.value));
      S.dd.cfg.wa = $('cwa').value.trim();
    };
    cs.onclick = () => {
      rd();
      save(true);
      toast('✅ Ajustes guardados');
      rDD();
    };
    $('padd').onclick = () => {
      rd();
      S.dd.cfg.p.push({ k: 'P' + Date.now().toString(36).slice(-4).toUpperCase(), n: 'Nuevo partido', b: 'x' });
      save(true);
      rDD();
    };
    q(
      '[data-pdel]',
      (b) =>
        (b.onclick = () => {
          if (!confirm('¿Quitar ' + S.dd.cfg.p[+b.dataset.pdel].n + '?')) return;
          rd();
          S.dd.cfg.p.splice(+b.dataset.pdel, 1);
          save(true);
          rDD();
        }),
    );
    $('cclr').onclick = () => {
      if (!confirm('¿Borrar todos los datos del Día D? (simulacro)')) return;
      Object.values(S.dd.c).forEach((x) => {
        ['i', 'cl', 'tv', 'a', 'co', 'inc', 't', 'rp', 'rs'].forEach((k) => delete x[k]);
      });
      save(true);
      toast('Datos del Día D borrados');
      rDD();
    };
  }
}
function ddOpen(id) {
  $('modal').style.display = 'flex';
  ddEditor($('mbox'), id, 'modal');
}
function ddThumbs(id) {
  const t = $('e_th');
  if (!t) return;
  t.innerHTML = '';
  const n = cg(id).ph || 0;
  for (let i = 0; i < n; i++)
    getPhoto('dd_' + id + '_' + i).then((b) => {
      if (!b) return;
      const im = document.createElement('img');
      im.className = 'thumb';
      im.src = URL.createObjectURL(b);
      im.onclick = () => {
        $('photoimg').src = im.src;
        $('photo').style.display = 'flex';
      };
      t.appendChild(im);
    });
}
function ddCsv() {
  const P = S.dd.cfg.p,
    R = [
      ['zona', 'seccion', 'casilla', 'instalada', 'propietario', 'tel_prop', 'presente_prop', 'suplente', 'tel_sup', 'presente_sup'].concat(
        CORTES.map((h) => 'votaron_' + h + 'h'),
        P.map((p) => p.n),
        ['total_urna', 'cierre', 'incidencias_abiertas', 'incidencias'],
      ),
    ];
  CASL.forEach((c) => {
    const x = cg(c.id);
    R.push(
      [
        ZN[c.z].n,
        pad(c.s),
        c.j ? 'C' + c.j : 'B',
        x.i || '',
        x.np || '',
        x.tp || '',
        x.rp ? 'si' : 'no',
        x.ns || '',
        x.ts || '',
        x.rs ? 'si' : 'no',
      ].concat(
        CORTES.map((h) => (x.co && x.co[h] != null ? x.co[h] : '')),
        P.map((p) => (x.a && x.a[p.k] != null ? x.a[p.k] : '')),
        [
          x.tv != null ? x.tv : '',
          x.cl || '',
          (x.inc || []).filter((i) => !i.r).length,
          (x.inc || []).map((i) => GRAV[i.g][0] + ': ' + INCN[i.tp] + (i.tx ? ' - ' + i.tx : '')).join(' | '),
        ],
      ),
    );
  });
  shareFile('dia_d_STGO2027.csv', '﻿' + R.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n'), 'text/csv');
}
/* integración con Hoy */
(function () {
  const q = new URLSearchParams(location.search);
  if (q.has('rep')) {
    tab = 'dd';
    ddv = 'rep';
  }
})();
/* link del representante: lleva el WhatsApp de la sala de guerra y los partidos del acta, porque su teléfono no tiene esa configuración */
function repLink(id) {
  const pp = S.dd.cfg.p.map((p) => [p.k, p.n, p.b]),
    c = { w: waNum(), k: S.dd.cfg.k };
  if (JSON.stringify(pp) !== JSON.stringify(DDP0.map((a) => [a[0], a[1], a[2]]))) c.p = pp;
  return location.origin + location.pathname + '?rep' + (id ? '=' + id : '') + '&c=' + b64e(c);
}
(function () {
  const q = new URLSearchParams(location.search);
  if (!q.has('rep')) return;
  S.prefs.rep = 1;
  const id = q.get('rep');
  if (id && CASM[id]) S.dd.my = id;
  const c = q.get('c') && b64d(q.get('c'));
  if (c) {
    if (c.w) S.dd.cfg.wa = c.w;
    if (c.k) S.dd.cfg.k = String(c.k);
    if (Array.isArray(c.p) && c.p.length) S.dd.cfg.p = c.p.map((a) => ({ k: String(a[0]), n: String(a[1]), b: BLOC[a[2]] ? a[2] : 'x' }));
  }
  guardarSinHoja(true);
})();
if (S.prefs.rep) {
  tab = 'dd';
  ddv = 'rep';
  document.body.classList.add('repmode');
}
function casSt(x) {
  const inc = (x.inc || []).filter((i) => !i.r);
  if (inc.some((i) => i.g === 'g')) return 'g';
  if (inc.length) return 'w';
  if (hasActa(x)) return 'a';
  if (x.i) return 'i';
  return 'n';
}
function ring(p, c, txt, sub) {
  const r = 34,
    C = 2 * Math.PI * r;
  p = Math.max(0, Math.min(1, p || 0));
  return (
    '<svg class="ring" viewBox="0 0 80 80"><circle cx="40" cy="40" r="' +
    r +
    '" fill="none" stroke="var(--line)" stroke-width="8"/><circle class="ringp" cx="40" cy="40" r="' +
    r +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' +
    C.toFixed(1) +
    '" stroke-dashoffset="' +
    (C * (1 - p)).toFixed(1) +
    '" style="--C:' +
    C.toFixed(1) +
    '" transform="rotate(-90 40 40)"/><text x="40" y="' +
    (sub ? 39 : 46) +
    '" text-anchor="middle" font-size="19" font-weight="800" fill="currentColor">' +
    txt +
    '</text>' +
    (sub ? '<text x="40" y="53" text-anchor="middle" font-size="9" fill="var(--mut)">' + sub + '</text>' : '') +
    '</svg>'
  );
}
const DDV = [
  ['tab', 'chart', 'Tablero'],
  ['cas', 'ballot', 'Casillas'],
  ['res', 'receipt', 'Resultados'],
  ['imp', 'inbox', 'Recibir reportes'],
  ['prep', 'checkc', 'Preparación'],
  ['cfg', 'gear', 'Ajustes'],
];
function ddSeg() {
  return (
    '<div class="chips ddseg">' +
    DDV.map(
      (a) => '<button data-ddv="' + a[0] + '" class="' + (ddv === a[0] ? 'on' : '') + '">' + svgIc(a[1]) + ' ' + a[2] + '</button>',
    ).join('') +
    '</div>'
  );
}
function ddList2() {
  return CASL.filter((c) => {
    const x = cg(c.id);
    if (ddf.z !== 'all' && c.z != +ddf.z) return false;
    if (ddf.q && pad(c.s).indexOf(ddf.q) < 0) return false;
    const s = ddf.st;
    return (
      s === 'all' ||
      (s === 'ni' && !x.i) ||
      (s === 'nn' && !(x.np || x.ns)) ||
      (s === 'nr' && !(x.rp || x.rs)) ||
      (s === 'inc' && (x.inc || []).some((i) => !i.r)) ||
      (s === 'na' && !hasActa(x)) ||
      (s === 'err' && hasActa(x) && actaChk(c, x).length)
    );
  });
}
let ddMore = 120;
function stack(b) {
  const T = Object.values(b).reduce((s, v) => s + v, 0) || 1;
  return (
    '<div class="ddstack">' +
    ['d', 'm', 'c', 'x']
      .map((k) => (b[k] ? '<i style="width:' + (100 * b[k]) / T + '%;background:' + BLOC[k][1] + '"></i>' : ''))
      .join('') +
    '</div>'
  );
}
function blocRows(b) {
  const T = Object.values(b).reduce((s, v) => s + v, 0) || 1;
  return (
    '<div class="ddbl">' +
    ['d', 'm', 'c', 'x']
      .map(
        (k) =>
          '<div><i style="background:' +
          BLOC[k][1] +
          '"></i><span>' +
          BLOC[k][0] +
          '</span><b>' +
          fmt(b[k] || 0) +
          '</b><em>' +
          ((100 * (b[k] || 0)) / T).toFixed(1) +
          '%</em></div>',
      )
      .join('') +
    '</div>'
  );
}
function rDD() {
  const t = todayIso(),
    isD = t === DIAD,
    hm = now5();
  if (S.prefs.rep) {
    const my = S.dd.my && CASM[S.dd.my] ? S.dd.my : null;
    panel.innerHTML =
      '<div class="reph"><i>' +
      svgIc('ballot') +
      '</i><div><b>Representante de casilla</b><span>Santiago 2027 · domingo 6 de junio</span></div></div>' +
      (my
        ? '<div class="repc"><div><span>Mi casilla</span><b>' +
          casLabel(CASM[my]) +
          '</b></div><button id="rchg">Cambiar</button></div><div id="reped"></div>'
        : '<div class="card"><b>Elige tu casilla</b><div class="mut">Solo se hace una vez. Escribe tu número de sección y toca tu casilla.</div></div><input id="rq" inputmode="numeric" placeholder="Número de sección (ej. 1504)"><div id="rqr"></div>') +
      '<button class="sglink" id="repexit" style="margin-top:18px;color:var(--mut)">Salir del modo representante</button>';
    bindDD();
    $('repexit').onclick = () => {
      if (!confirm('¿Salir del modo representante? Es solo para el equipo de campaña.')) return;
      S.prefs.rep = 0;
      save(true);
      location.href = location.origin + location.pathname;
    };
    return;
  }
  if (ddv === 'rep') {
    /* parte 1 · viene de: Día D */
    parte1: {
      let h = '<h1>Día D · 6 de junio de 2027</h1>' + ddSeg();
      const t = todayIso(),
        isD = t === '2027-06-06';
      if (ddv === 'tab') {
        const r = ddTot();
        const n = daysTo('2027-06-06');
        h +=
          n > 0
            ? '<div class="diad"><div class="k">JORNADA ELECTORAL</div><div class="v">Faltan ' +
              n +
              ' día' +
              (n === 1 ? '' : 's') +
              '</div><div>Prepárate en ✅ Preparación. Puedes hacer simulacros aquí y borrarlos en Ajustes.</div></div>'
            : '';
        h +=
          '<div class="kpi" style="flex-wrap:wrap;gap:6px">' +
          kpi(r.inst + '<span class="mut" style="font-size:14px">/' + r.cas + '</span>', 'instaladas') +
          kpi(
            r.rep + '<span class="mut" style="font-size:14px">/' + r.cas + '</span>',
            'con representante',
            r.rep < r.cas && isD ? '#b3261e' : '',
          ) +
          kpi(r.inc, 'incidencias abiertas', r.incG ? '#b3261e' : '') +
          kpi(r.act + '<span class="mut" style="font-size:14px">/' + r.cas + '</span>', 'actas') +
          '</div>';
        const al = [];
        const hm = now5();
        if (isD && hm > '08:15' && r.inst < r.cas)
          al.push('🟠 ' + (r.cas - r.inst) + (r.cas - r.inst > 1 ? ' casillas' : ' casilla') + ' sin reporte de instalación');
        if (r.incG) al.push('🔴 ' + r.incG + (r.incG > 1 ? ' incidencias graves' : ' incidencia grave') + ' sin resolver');
        if (r.err) al.push('🧾 ' + r.err + (r.err > 1 ? ' actas' : ' acta') + ' con números que no cuadran');
        if (!waNum()) al.push('⚙️ Falta poner el WhatsApp de la sala de guerra en Ajustes');
        const sinRep = CASL.filter((c) => !(cg(c.id).np || cg(c.id).ns)).length;
        if (sinRep) al.push('👥 ' + sinRep + ' casillas sin nombre de representante asignado');
        if (al.length)
          h +=
            '<div class="card" style="border-color:#b3261e">' +
            al.map((a) => '<div style="margin:3px 0">' + a + '</div>').join('') +
            '</div>';
        h +=
          '<h2>Votos capturados</h2>' +
          (r.act
            ? '<div class="mut">' +
              r.act +
              ' de ' +
              r.cas +
              ' actas (' +
              Math.round((100 * r.act) / r.cas) +
              '%)</div>' +
              blocBars(r.b) +
              (r.act >= Math.ceil(r.cas * 0.1)
                ? '<div class="card"><b>Estimación simple del municipio</b><div class="mut">Escala los votos capturados al padrón total. No es oficial; úsala solo como referencia.</div>' +
                  ['d', 'm', 'c']
                    .map(
                      (k) =>
                        '<div class="row" style="justify-content:space-between"><span><span class="sem" style="background:' +
                        BLOC[k][1] +
                        '"></span>' +
                        BLOC[k][0] +
                        '</span><b>≈ ' +
                        fmt(Math.round((r.b[k] * r.lnT) / r.lnA)) +
                        '</b></div>',
                    )
                    .join('') +
                  '<div class="mut">Meta de Jorge: ' +
                  fmt(Object.values(SB).reduce((a, x) => a + x.meta, 0)) +
                  ' votos</div></div>'
                : '<div class="mut">La estimación aparece con al menos 10% de actas.</div>')
            : '<p class="mut">Aún no hay actas. Se capturan al cierre en cada casilla.</p>');
        h +=
          '<h2>Participación por corte</h2>' +
          CORTES.map((hh) => {
            const o = r.co[hh];
            if (!o.n) return '<div class="mut">' + hh + ':00 · sin reportes</div>';
            const k = o.v / o.ref,
              col = k >= 1 ? 'var(--ok)' : k >= 0.85 ? '#b58900' : '#b3261e';
            return (
              '<div style="margin:6px 0"><div class="row" style="justify-content:space-between"><span>' +
              hh +
              ':00 · ' +
              o.n +
              ' casillas</span><b style="color:' +
              col +
              '">' +
              Math.round(100 * k) +
              '% de lo esperado</b></div><div class="mut">' +
              fmt(o.v) +
              ' votantes · ' +
              ((100 * o.v) / o.ln).toFixed(1) +
              '% del padrón de esas casillas</div><div class="obar"><i style="width:' +
              Math.min(100, 100 * k) +
              '%;background:' +
              col +
              '"></i></div></div>'
            );
          }).join('') +
          '<div class="mut">“Lo esperado” compara con la participación de 2024 en esas casillas y una curva típica por hora. Si va en rojo, activa a los promotores de esa zona.</div>';
        h +=
          '<h2>Horario del día</h2>' +
          DDT.map((a) => {
            const cur_ = isD && hm >= a[0];
            return (
              '<div class="item" style="cursor:default' +
              (cur_ ? ';opacity:.55' : '') +
              '"><b style="width:52px;flex:none">' +
              a[0] +
              '</b><div>' +
              a[1] +
              '</div></div>'
            );
          }).join('');
        h +=
          '<div class="row" style="margin-top:10px"><button class="btn sec" id="dsend">📤 Corte a WhatsApp</button><button class="btn sec" id="dcsv">📊 Exportar CSV</button></div>';
      } else if (ddv === 'cas') {
        const L = ddList();
        h +=
          '<div class="row"><select id="dz" style="flex:1"><option value="all">Todas las zonas</option>' +
          ZN.map((z) => '<option value="' + z.i + '">Zona ' + (z.i + 1) + ' · ' + esc(z.n) + '</option>').join('') +
          '</select><select id="dst" style="flex:1"><option value="all">Todas</option><option value="ni">Sin instalar</option><option value="nr">Sin representante</option><option value="inc">Con incidencia</option><option value="na">Sin acta</option><option value="err">Acta con error</option></select></div><input id="dq" inputmode="numeric" placeholder="Buscar sección" value="' +
          esc(ddf.q) +
          '">' +
          '<div class="mut">' +
          L.length +
          ' casillas · 🟢 instalada · 👥 representante · ⚠️ incidencia · 🧾 acta</div>' +
          L.slice(0, 400)
            .map((c) => {
              const x = cg(c.id);
              return (
                '<div class="item dcas" data-c="' +
                c.id +
                '"><span class="sem" style="background:' +
                CAT[SB[c.s].cat].c +
                ';flex:none"></span><div style="flex:1;min-width:0"><div class="t">' +
                casLabel(c) +
                '</div><div class="m">' +
                (c.g ? esc(c.g.lg) + ' · ' : '') +
                esc(x.np || 'sin representante') +
                (x.i ? ' · instalada ' + x.i : '') +
                '</div></div><div style="flex:none;font-size:18px">' +
                stIcons(x) +
                '</div></div>'
              );
            })
            .join('');
      } else if (ddv === 'res') {
        const r = ddTot();
        h +=
          '<div class="mut">' +
          r.act +
          ' de ' +
          r.cas +
          ' actas capturadas</div>' +
          blocBars(r.b) +
          '<h3>Por partido</h3>' +
          S.dd.cfg.p
            .map(
              (p) =>
                '<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:5px 0"><span><span class="sem" style="background:' +
                BLOC[p.b][1] +
                '"></span>' +
                esc(p.n) +
                '</span><b>' +
                fmt(r.v[p.k] || 0) +
                '</b></div>',
            )
            .join('') +
          '<h3>Por zona</h3>' +
          ZN.map((z) => {
            const zr = ddTot(CASL.filter((c) => c.z === z.i));
            return (
              '<div class="card"><b>Zona ' +
              (z.i + 1) +
              ' · ' +
              esc(z.n) +
              '</b><div class="mut">' +
              zr.act +
              '/' +
              zr.cas +
              ' actas · meta ' +
              fmt(z.meta) +
              '</div>' +
              blocBars(zr.b) +
              '</div>'
            );
          }).join('') +
          '<h3>Por sección (con actas)</h3>' +
          Object.values(SB)
            .map((x) => {
              const cl = CASL.filter((c) => c.s === x.s),
                sr = ddTot(cl);
              return { x, sr };
            })
            .filter((o) => o.sr.act)
            .sort((a, b) => a.sr.b.d - a.sr.b.m - (b.sr.b.d - b.sr.b.m))
            .map((o) => {
              const df = o.sr.b.d - Math.max(o.sr.b.m, o.sr.b.c);
              return (
                '<div class="item osecr" data-s="' +
                o.x.s +
                '"><span class="sem" style="background:' +
                (df >= 0 ? 'var(--ok)' : '#b3261e') +
                ';flex:none"></span><div style="flex:1"><div class="t">' +
                pad(o.x.s) +
                ' · Jorge ' +
                fmt(o.sr.b.d) +
                ' · Morena ' +
                fmt(o.sr.b.m) +
                ' · MC ' +
                fmt(o.sr.b.c) +
                '</div><div class="m">' +
                o.sr.act +
                '/' +
                o.sr.cas +
                ' actas · meta ' +
                fmt(o.x.meta) +
                ' · ' +
                (df >= 0 ? 'gana por ' : 'pierde por ') +
                fmt(Math.abs(df)) +
                '</div></div></div>'
              );
            })
            .join('') +
          '<div class="row" style="margin-top:10px"><button class="btn sec" id="dsend">📤 Resultados a WhatsApp</button><button class="btn sec" id="dcsv">📊 Exportar CSV</button></div>';
      } else if (ddv === 'prep') {
        const done = DDCK.filter((a) => S.dd.ck[a[0]]).length;
        h +=
          '<div class="mut">' +
          done +
          ' de ' +
          DDCK.length +
          ' listos</div><div class="bar"><i style="width:' +
          Math.round((100 * done) / DDCK.length) +
          '%"></i></div>' +
          DDCK.map((a) => {
            const ok = S.dd.ck[a[0]],
              late = !ok && t > a[1];
            return (
              '<div class="item dck" data-k="' +
              a[0] +
              '"><div class="chk" style="' +
              (ok ? 'background:var(--ok);border-color:var(--ok);color:#fff' : '') +
              '">✓</div><div style="flex:1"><div class="t"' +
              (late ? ' style="color:#b3261e"' : '') +
              '>' +
              esc(a[2]) +
              '</div><div class="m">' +
              (late ? '⏰ Vencido · ' : '') +
              fdate(a[1], { weekday: 'short', day: 'numeric', month: 'short' }) +
              (a[3] ? ' · ' + esc(a[3]) : '') +
              '</div></div></div>'
            );
          }).join('') +
          '<h3>Totales a cubrir</h3><div class="card">' +
          fmt(CASL.length) +
          ' casillas → <b>' +
          fmt(CASL.length * 2) +
          '</b> representantes (propietario y suplente) y <b>' +
          ZN.reduce((a, z) => a + z.rg, 0) +
          '</b> representantes generales.<div class="mut">Las casillas Básica/Contigua salen del número de casillas por sección de 2024. Ajusta con el encarte de 2027 si cambian.</div></div>';
      } else if (ddv === 'rep') {
        const my = S.dd.my && CASM[S.dd.my] ? S.dd.my : null;
        if (!my) {
          h +=
            '<div class="card"><b>¿Eres representante de casilla?</b><div class="mut">Elige tu casilla una sola vez. Luego reporta instalación, participación, incidencias y el acta, y mándalo a la sala de guerra por WhatsApp o SMS. Funciona aunque haya mala señal: el reporte se manda cuando tengas.</div></div><input id="rq" inputmode="numeric" placeholder="Número de sección (ej. 1504)"><div id="rqr"></div>';
        } else
          h +=
            '<div class="row" style="justify-content:space-between"><b>Mi casilla: ' +
            casLabel(CASM[my]) +
            '</b><button class="btn sec sm" id="rchg">Cambiar</button></div><div id="reped"></div>';
      } else if (ddv === 'imp') {
        h +=
          '<div class="card"><b>Sala de guerra</b><div class="mut">Copia uno o varios mensajes de los representantes (WhatsApp o SMS) y pégalos aquí. La app reconoce el código #DD de cada mensaje y actualiza el tablero. Si un reporte es más viejo que lo que ya tienes, se ignora.</div></div><textarea id="itx" rows="7" placeholder="Pega aquí los mensajes"></textarea><div class="row"><button class="btn sec" id="ipaste">📋 Pegar</button><button class="btn" id="igo">📥 Importar</button></div><div id="ires"></div>';
      } else if (ddv === 'cfg') {
        h +=
          '<h3>WhatsApp de la sala de guerra</h3><input id="cwa" type="tel" inputmode="tel" placeholder="10 dígitos" value="' +
          esc(S.dd.cfg.wa || '') +
          '"><div class="mut">A este número llegan los reportes de los representantes.</div>' +
          '<h3>Link para representantes</h3><div class="mut">Mándales este link. Al abrirlo entran directo al modo representante (piden el PIN de la app).</div><input readonly value="' +
          esc(location.origin + location.pathname + '?rep') +
          '" onclick="this.select()">' +
          '<h3>Partidos y combinaciones del acta</h3><div class="mut">Ajusta según la boleta de 2027. El color indica a quién se suma.</div>' +
          S.dd.cfg.p
            .map(
              (p, i) =>
                '<div class="row" style="gap:6px"><input data-pn="' +
                i +
                '" value="' +
                esc(p.n) +
                '" style="flex:2"><select data-pb="' +
                i +
                '" style="flex:1">' +
                Object.keys(BLOC)
                  .map((k) => '<option value="' + k + '"' + (p.b === k ? ' selected' : '') + '>' + BLOC[k][0] + '</option>')
                  .join('') +
                '</select><button class="btn sec" data-pdel="' +
                i +
                '" style="flex:none;width:44px;margin:0;padding:10px 0">✕</button></div>',
            )
            .join('') +
          '<button class="btn sec" id="padd">＋ Agregar partido o combinación</button><button class="btn" id="csave">Guardar ajustes</button>' +
          '<h3>Simulacro</h3><button class="btn sec" id="cclr" style="color:#b3261e">Borrar todos los datos del Día D</button><div class="mut">Borra instalación, participación, incidencias y actas. No borra nombres de representantes.</div>';
      }
      panel.innerHTML = h;
      bindDD();
    }
    return;
  }
  let h = '<div class="ddh"><h1>Día D</h1><span>Domingo 6 de junio de 2027</span></div>' + ddSeg();
  const named = CASL.filter((c) => cg(c.id).np || cg(c.id).ns).length,
    ck = DDCK.filter((a) => S.dd.ck[a[0]]).length;
  if (ddv === 'tab') {
    const r = ddTot(),
      n = daysTo(DIAD),
      live = isD || r.inst > 0 || r.act > 0,
      pc = (a, b) => (b ? Math.round((100 * a) / b) : 0);
    if (!live)
      h +=
        '<div class="ddhero pre">' +
        ring(named / r.cas, '#c8102e', pc(named, r.cas) + '%', 'con rep.') +
        '<div><b>' +
        (n > 0 ? 'Faltan ' + n + ' día' + (n === 1 ? '' : 's') : 'La jornada terminó') +
        '</b><span>' +
        named +
        ' de ' +
        r.cas +
        ' casillas ya tienen representante con nombre</span><span>Preparación: ' +
        ck +
        ' de ' +
        DDCK.length +
        ' pasos listos</span><button data-ddv="prep" class="ddgo">Ver qué falta' +
        svgIc('chev') +
        '</button></div></div>';
    else {
      const ph = r.act >= r.cas * 0.05 || hm >= '18:00';
      h +=
        '<div class="ddhero live">' +
        (ph
          ? ring(r.act / r.cas, '#c8102e', pc(r.act, r.cas) + '%', 'actas')
          : ring(r.inst / r.cas, '#1a9d2b', pc(r.inst, r.cas) + '%', 'instaladas')) +
        '<div><b>' +
        (isD ? 'Jornada en curso' : 'Simulacro') +
        ' <i class="mvlive"></i></b><span>' +
        (ph ? r.act + ' de ' + r.cas + ' actas capturadas' : r.inst + ' de ' + r.cas + ' casillas instaladas') +
        '</span>' +
        (r.act
          ? '<span>' +
            (r.b.d >= Math.max(r.b.m, r.b.c)
              ? 'Jorge va arriba por <b>' + fmt(r.b.d - Math.max(r.b.m, r.b.c)) + '</b> votos'
              : 'Jorge va abajo por <b class="warn">' + fmt(Math.max(r.b.m, r.b.c) - r.b.d) + '</b> votos') +
            '</span>'
          : '<span>' + hm + ' h</span>') +
        '</div></div>';
    }
    h +=
      '<div class="ddk"><div><b>' +
      r.inst +
      '</b><span>instaladas</span></div><div><b>' +
      r.rep +
      '</b><span>con representante</span></div><div class="' +
      (r.incG ? 'bad' : r.inc ? 'wrn' : '') +
      '"><b>' +
      r.inc +
      '</b><span>incidencias</span></div><div><b>' +
      r.act +
      '</b><span>actas</span></div></div>';
    if (r.act) h += vTermo(r, vMeta());
    const al = [];
    if (live && (isD ? hm > '08:15' : true) && r.inst < r.cas)
      al.push(['ni', '#f29900', 'clock', r.cas - r.inst + ' sin reporte de instalación']);
    if (r.incG) al.push(['inc', '#d93025', 'alert', r.incG + ' incidencia' + (r.incG > 1 ? 's graves' : ' grave') + ' sin resolver']);
    if (r.err) al.push(['err', '#d93025', 'receipt', r.err + ' acta' + (r.err > 1 ? 's' : '') + ' con números que no cuadran']);
    if (named < r.cas) al.push(['nn', '#5f6670', 'users', r.cas - named + ' casillas sin representante asignado']);
    if (!waNum()) al.push(['wa', '#5f6670', 'gear', 'Falta el WhatsApp de la sala de guerra']);
    if (al.length)
      h +=
        '<div class="ddal">' +
        al
          .map(
            (a) =>
              '<button data-al="' +
              a[0] +
              '" style="--c:' +
              a[1] +
              '"><i>' +
              svgIc(a[2]) +
              '</i><span>' +
              a[3] +
              '</span>' +
              svgIc('chev') +
              '</button>',
          )
          .join('') +
        '</div>';
    h +=
      '<h2>Mapa de casillas <span class="mut">' +
      (live ? 'estado en vivo' : 'cobertura de representantes') +
      '</span></h2><div class="ddleg">' +
      (live
        ? [
            ['n', 'Sin reporte'],
            ['i', 'Instalada'],
            ['a', 'Con acta'],
            ['w', 'Incidencia'],
            ['g', 'Grave'],
          ]
        : [
            ['n', 'Sin nombre'],
            ['h', 'Falta uno'],
            ['i', 'Completa'],
          ]
      )
        .map((a) => '<span><i class="k' + a[0] + '"></i>' + a[1] + '</span>')
        .join('') +
      '</div>' +
      ZN.map((z) => {
        const L = CASL.filter((c) => c.z === z.i);
        return (
          '<div class="ddz"><button class="ddzh" data-zf="' +
          z.i +
          '"><b>Zona ' +
          (z.i + 1) +
          '</b><span>' +
          esc(z.n) +
          '</span>' +
          svgIc('chev') +
          '</button><div class="ddm">' +
          L.map((c) => {
            const x = cg(c.id);
            return '<i data-c="' + c.id + '" class="k' + (live ? casSt(x) : x.np && x.ns ? 'i' : x.np || x.ns ? 'h' : 'n') + '"></i>';
          }).join('') +
          '</div></div>'
        );
      }).join('');
    if (r.act) {
      h += '<h2>Votos capturados <span class="mut">' + r.act + ' de ' + r.cas + ' actas</span></h2>' + stack(r.b) + blocRows(r.b);
      if (r.act >= Math.ceil(r.cas * 0.1))
        h +=
          '<div class="card ddest"><b>Estimación del municipio</b><div class="mut">Escala lo capturado al padrón total. No es oficial; solo referencia.</div><div class="ddbl">' +
          ['d', 'm', 'c']
            .map(
              (k) =>
                '<div><i style="background:' +
                BLOC[k][1] +
                '"></i><span>' +
                BLOC[k][0] +
                '</span><b>≈ ' +
                fmt(Math.round((r.b[k] * r.lnT) / r.lnA)) +
                '</b></div>',
            )
            .join('') +
          '</div><div class="mut">Meta de Jorge: ' +
          fmt(Object.values(SB).reduce((a, x) => a + x.meta, 0)) +
          ' votos</div></div>';
      else h += '<div class="mut">La estimación del municipio aparece con al menos 10% de las actas.</div>';
    }
    if (CORTES.some((hh) => r.co[hh].n))
      h +=
        '<h2>Participación <span class="mut">contra lo esperado</span></h2><div class="ddco">' +
        CORTES.map((hh) => {
          const o = r.co[hh];
          if (!o.n) return '<div class="off"><b>—</b><i style="height:4px"></i><span>' + hh + ':00</span></div>';
          const k = o.v / o.ref,
            col = k >= 1 ? '#1a9d2b' : k >= 0.85 ? '#f29900' : '#d93025';
          return (
            '<div><b style="color:' +
            col +
            '">' +
            Math.round(100 * k) +
            '%</b><i style="height:' +
            Math.max(6, Math.min(64, Math.round(64 * k))) +
            'px;background:' +
            col +
            '"></i><span>' +
            hh +
            ':00</span><em>' +
            o.n +
            ' cas.</em></div>'
          );
        }).join('') +
        '</div><div class="mut">100% = la participación de 2024 a esa hora. En rojo: activa a los promotores de esa zona.</div>';
    h +=
      '<h2>Por zona</h2>' +
      ZN.map((z) => {
        const zr = ddTot(CASL.filter((c) => c.z === z.i)),
          zc = op('z' + z.i),
          tel = (p) =>
            String(p.t || '')
              .replace(/\D/g, '')
              .slice(-10),
          rgs = [...Array(z.rg)].map((_, j) => op('rg' + z.i + '_' + j)).filter((p) => p && p.n);
        return (
          '<div class="ddzc"><div class="ddzt"><b>Zona ' +
          (z.i + 1) +
          ' · ' +
          esc(z.n) +
          '</b>' +
          (zr.incG
            ? '<em class="bad">' + zr.incG + ' grave' + (zr.incG > 1 ? 's' : '') + '</em>'
            : zr.inc
              ? '<em class="wrn">' + zr.inc + ' incid.</em>'
              : '') +
          '</div>' +
          '<div class="ddzb"><span>Instaladas</span><div class="obar"><i style="width:' +
          pc(zr.inst, zr.cas) +
          '%;background:#1a9d2b"></i></div><b>' +
          zr.inst +
          '/' +
          zr.cas +
          '</b></div><div class="ddzb"><span>Actas</span><div class="obar"><i style="width:' +
          pc(zr.act, zr.cas) +
          '%;background:#c8102e"></i></div><b>' +
          zr.act +
          '/' +
          zr.cas +
          '</b></div>' +
          '<div class="ddzp">' +
          (zc && zc.n
            ? '<a href="tel:' + tel(zc) + '">' + svgIc('phone') + esc(zc.n) + ' <em>coord.</em></a>'
            : '<span class="warn">Sin coordinador de zona</span>') +
          rgs.map((p) => '<a href="tel:' + tel(p) + '">' + svgIc('phone') + esc(p.n.split(' ')[0]) + ' <em>gral.</em></a>').join('') +
          '<button data-zf="' +
          z.i +
          '">Ver casillas' +
          svgIc('chev') +
          '</button></div></div>'
        );
      }).join('');
    h +=
      '<details class="sgfold"' +
      (isD ? ' open' : '') +
      '><summary>' +
      svgIc('clock') +
      ' Horario del día' +
      svgIc('chev') +
      '</summary><div class="ddtl">' +
      DDT.map((a) => '<div class="' + (isD && hm >= a[0] ? 'past' : '') + '"><b>' + a[0] + '</b><span>' + a[1] + '</span></div>').join('') +
      '</div></details>';
    h +=
      '<div class="row" style="margin-top:10px"><button class="btn sec" id="dsend">' +
      svgIc('share') +
      ' Corte a WhatsApp</button><button class="btn sec" id="dcsv">' +
      svgIc('excel') +
      ' Exportar</button></div>';
  } else if (ddv === 'cas') {
    const L = ddList2();
    h +=
      '<div class="frow"><input id="dq2" inputmode="numeric" placeholder="Buscar sección" value="' +
      esc(ddf.q) +
      '"><select id="dz2" style="flex:none;width:auto;margin:0"><option value="all">Todas las zonas</option>' +
      ZN.map(
        (z) => '<option value="' + z.i + '"' + (String(ddf.z) === String(z.i) ? ' selected' : '') + '>Zona ' + (z.i + 1) + '</option>',
      ).join('') +
      '</select></div>' +
      '<div class="chips ddf">' +
      [
        ['all', 'Todas'],
        ['ni', 'Sin instalar'],
        ['nn', 'Sin nombre'],
        ['inc', 'Con incidencia'],
        ['na', 'Sin acta'],
        ['err', 'Acta con error'],
      ]
        .map((a) => '<button data-st="' + a[0] + '" class="' + (ddf.st === a[0] ? 'on' : '') + '">' + a[1] + '</button>')
        .join('') +
      '</div><div class="mut" style="margin:2px 0 4px">' +
      L.length +
      ' casilla' +
      (L.length === 1 ? '' : 's') +
      '</div>' +
      L.slice(0, ddMore)
        .map((c) => {
          const x = cg(c.id);
          return (
            '<div class="item dcas" data-c="' +
            c.id +
            '"><i class="ddot k' +
            casSt(x) +
            '"></i><div style="flex:1;min-width:0"><div class="t">' +
            casLabel(c) +
            '</div><div class="m">' +
            esc(x.np || 'Sin representante') +
            (c.g ? ' · ' + esc(c.g.lg) : '') +
            '</div></div><div class="ddic">' +
            (x.i ? '<span class="ok">' + x.i + '</span>' : '') +
            (hasActa(x) ? '<span class="ac">' + svgIc('receipt') + '</span>' : '') +
            '</div></div>'
          );
        })
        .join('') +
      (L.length > ddMore ? '<button class="btn sec" id="ddmore">Ver más (' + (L.length - ddMore) + ')</button>' : '') +
      (L.length ? '' : '<div class="agempty">' + svgIc('ballot') + '<div>Ninguna casilla con ese filtro</div></div>');
  } else if (ddv === 'res') {
    const r = ddTot(),
      lead = r.b.d - Math.max(r.b.m, r.b.c),
      pc = (a, b) => (b ? Math.round((100 * a) / b) : 0);
    if (!r.act)
      h +=
        '<div class="agempty">' +
        svgIc('receipt') +
        '<div>Aún no hay actas capturadas. Los resultados aparecen conforme los representantes mandan su acta al cierre (18:00).</div></div>';
    else {
      h +=
        '<div class="ddhero ' +
        (lead >= 0 ? 'win' : 'lose') +
        '">' +
        ring(r.act / r.cas, lead >= 0 ? '#1a9d2b' : '#d93025', pc(r.act, r.cas) + '%', 'actas') +
        '<div><b>' +
        (lead >= 0 ? 'Jorge va ganando' : 'Jorge va perdiendo') +
        '</b><span>Por <b>' +
        fmt(Math.abs(lead)) +
        '</b> votos con ' +
        r.act +
        ' de ' +
        r.cas +
        ' actas</span></div></div>' +
        vTermo(r, vMeta()) +
        (typeof ddQuickHtml === 'function' ? ddQuickHtml() : '') +
        stack(r.b) +
        blocRows(r.b);
      const mx = Math.max(1, ...S.dd.cfg.p.map((p) => r.v[p.k] || 0));
      h +=
        '<h2>Por partido</h2><div class="ddpp">' +
        S.dd.cfg.p
          .map(
            (p) =>
              '<div><span>' +
              esc(p.n) +
              '</span><div class="obar"><i style="width:' +
              pc(r.v[p.k] || 0, mx) +
              '%;background:' +
              BLOC[p.b][1] +
              '"></i></div><b>' +
              fmt(r.v[p.k] || 0) +
              '</b></div>',
          )
          .join('') +
        '</div>' +
        '<h2>Por zona</h2>' +
        ZN.map((z) => {
          const zr = ddTot(CASL.filter((c) => c.z === z.i));
          return (
            '<div class="ddzc"><div class="ddzt"><b>Zona ' +
            (z.i + 1) +
            ' · ' +
            esc(z.n) +
            '</b><em>' +
            zr.act +
            '/' +
            zr.cas +
            ' actas</em></div>' +
            (zr.act ? vTermo(zr, vMeta(z.secs), 1) + stack(zr.b) + blocRows(zr.b) : '<div class="mut">Sin actas todavía</div>') +
            '</div>'
          );
        }).join('') +
        '<h2>Por sección <span class="mut">de peor a mejor</span></h2>' +
        Object.values(SB)
          .map((x) => ({ x, sr: ddTot(CASL.filter((c) => c.s === x.s)) }))
          .filter((o) => o.sr.act)
          .sort((a, b) => a.sr.b.d - Math.max(a.sr.b.m, a.sr.b.c) - (b.sr.b.d - Math.max(b.sr.b.m, b.sr.b.c)))
          .map((o) => {
            const df = o.sr.b.d - Math.max(o.sr.b.m, o.sr.b.c);
            return (
              '<div class="item osecr" data-s="' +
              o.x.s +
              '"><i class="ddot" style="background:' +
              (df >= 0 ? '#1a9d2b' : '#d93025') +
              '"></i><div style="flex:1;min-width:0"><div class="t">' +
              pad(o.x.s) +
              ' · ' +
              (df >= 0 ? 'gana por ' : 'pierde por ') +
              fmt(Math.abs(df)) +
              '</div><div class="m">Jorge ' +
              fmt(o.sr.b.d) +
              ' · Morena ' +
              fmt(o.sr.b.m) +
              ' · MC ' +
              fmt(o.sr.b.c) +
              ' · ' +
              o.sr.act +
              '/' +
              o.sr.cas +
              ' actas</div></div></div>'
            );
          })
          .join('') +
        '<div class="row" style="margin-top:10px"><button class="btn sec" id="dsend">' +
        svgIc('share') +
        ' Resultados a WhatsApp</button><button class="btn sec" id="dcsv">' +
        svgIc('excel') +
        ' Exportar</button></div>';
    }
  } else if (ddv === 'prep') {
    const late = DDCK.filter((a) => !S.dd.ck[a[0]] && t > a[1]).length;
    h +=
      '<div class="ddhero pre">' +
      ring(ck / DDCK.length, '#1a9d2b', ck + '/' + DDCK.length, 'pasos') +
      '<div><b>Preparación del Día D</b><span>' +
      (late ? '<b class="warn">' + late + ' paso' + (late > 1 ? 's' : '') + ' vencido' + (late > 1 ? 's' : '') + '</b>' : 'Vas en tiempo') +
      '</span><span>' +
      fmt(CASL.length) +
      ' casillas · ' +
      fmt(CASL.length * 2) +
      ' representantes · ' +
      ZN.reduce((a, z) => a + z.rg, 0) +
      ' generales</span></div></div>' +
      '<div class="card ddrep"><div class="row" style="justify-content:space-between"><b>' +
      svgIc('users') +
      ' Representantes de casilla</b><span><b>' +
      named +
      '</b><span class="mut"> / ' +
      CASL.length +
      '</span></span></div><div class="obar"><i style="width:' +
      Math.round((100 * named) / CASL.length) +
      '%;background:#c8102e"></i></div><div class="mut">Llena la plantilla en Excel y pégala aquí; no hace falta capturar casilla por casilla.</div><div class="row" style="margin-top:6px"><button class="btn sec sm" id="rtpl">' +
      svgIc('excel') +
      ' Plantilla</button><button class="btn sec sm" id="rpaste">' +
      svgIc('clip') +
      ' Pegar lista</button><button class="btn sec sm" id="rlink">' +
      svgIc('share') +
      ' Link para el grupo</button><button class="btn sec sm" id="rcred">' +
      svgIc('qr') +
      ' Credenciales</button></div><div id="rpbox"></div></div>' +
      '<h2>Lista de pasos</h2>' +
      DDCK.map((a) => {
        const ok = S.dd.ck[a[0]],
          lt = !ok && t > a[1];
        return (
          '<div class="item dck' +
          (ok ? ' done' : '') +
          '" data-k="' +
          a[0] +
          '"><div class="chk">' +
          svgIc('check') +
          '</div><div style="flex:1;min-width:0"><div class="t"' +
          (lt ? ' style="color:#d93025"' : '') +
          '>' +
          esc(a[2]) +
          '</div><div class="m">' +
          (lt ? 'Vencido · ' : '') +
          fdate(a[1], { weekday: 'short', day: 'numeric', month: 'short' }) +
          (a[3] ? ' · ' + esc(a[3]) : '') +
          '</div></div></div>'
        );
      }).join('');
  } else if (ddv === 'imp') {
    h +=
      '<div class="ddsteps"><div><i>1</i><span>El representante toca <b>Guardar y enviar</b> y te llega su WhatsApp</span></div><div><i>2</i><span>Copia los mensajes (o exporta el chat) y pégalos aquí</span></div><div><i>3</i><span>El tablero se actualiza solo</span></div></div>' +
      '<textarea id="itx" rows="6" placeholder="Pega aquí uno o varios mensajes"></textarea><div class="row"><button class="btn sec" id="ipaste">' +
      svgIc('clip') +
      ' Pegar</button><button class="btn" id="igo">' +
      svgIc('inbox') +
      ' Importar</button></div><label class="btn sec" style="margin-top:4px">' +
      svgIc('file') +
      ' Subir chat exportado (.txt)<input type="file" id="ifile" accept=".txt,text/plain" style="display:none"></label><div id="ires"></div>' +
      '<div class="mut" style="margin-top:8px">La app reconoce el código #DD de cada mensaje. Si un reporte es más viejo que lo que ya tienes, se ignora. Cuando la app tenga servidor, esto será automático.</div>';
  } else if (ddv === 'cfg') {
    h +=
      '<h2>WhatsApp de la sala de guerra</h2><input id="cwa" type="tel" inputmode="tel" placeholder="10 dígitos" value="' +
      esc(S.dd.cfg.wa || '') +
      '"><div class="mut">A este número llegan los reportes. Va incluido en el link de los representantes.</div>' +
      '<h2>Link para representantes</h2><div class="mut">Mándalo al grupo de representantes. Abre directo su pantalla (pide la clave de la app) y ya lleva el WhatsApp y los partidos de abajo. Si cambias algo aquí, vuelve a mandar el link.</div><div class="row" style="margin-top:6px"><button class="btn sec" id="clink">' +
      svgIc('share') +
      ' Compartir link</button><button class="btn sec" id="ctest">' +
      svgIc('play') +
      ' Probar aquí</button></div>' +
      '<h2>Partidos y combinaciones del acta</h2><div class="mut">Ajusta según la boleta de 2027. El bloque indica a quién se suma.</div>' +
      S.dd.cfg.p
        .map(
          (p, i) =>
            '<div class="row" style="gap:6px;flex-wrap:nowrap"><input data-pn="' +
            i +
            '" value="' +
            esc(p.n) +
            '" style="flex:2;min-width:0"><select data-pb="' +
            i +
            '" style="flex:1;min-width:0">' +
            Object.keys(BLOC)
              .map((k) => '<option value="' + k + '"' + (p.b === k ? ' selected' : '') + '>' + BLOC[k][0] + '</option>')
              .join('') +
            '</select><button class="btn sec" data-pdel="' +
            i +
            '" style="flex:none;width:44px;margin:0;padding:10px 0">' +
            svgIc('x') +
            '</button></div>',
        )
        .join('') +
      '<button class="btn sec" id="padd">' +
      svgIc('plus') +
      ' Agregar partido o combinación</button><button class="btn" id="csave">Guardar ajustes</button>' +
      '<h2>Simulacro</h2><button class="btn sec" id="cclr" style="color:#d93025">Borrar los datos del Día D</button><div class="mut">Borra instalación, participación, incidencias y actas. No borra los nombres de representantes.</div>';
  }
  panel.innerHTML = h;
  bindDD();
  const q = (s, f) => panel.querySelectorAll(s).forEach(f),
    go = (st, z) => {
      ddf = { z: z == null ? 'all' : z, st: st || 'all', q: '' };
      ddv = 'cas';
      ddMore = 120;
      rDD();
      panel.scrollTop = 0;
    };
  q(
    '[data-al]',
    (b) =>
      (b.onclick = () => {
        if (b.dataset.al === 'wa') {
          ddv = 'cfg';
          rDD();
          return;
        }
        go(b.dataset.al);
      }),
  );
  q('[data-zf]', (b) => (b.onclick = () => go('all', b.dataset.zf)));
  q('.ddm i', (e) => (e.onclick = () => ddOpen(e.dataset.c)));
  q(
    '.ddf [data-st]',
    (b) =>
      (b.onclick = () => {
        ddf.st = b.dataset.st;
        ddMore = 120;
        rDD();
      }),
  );
  const dz = $('dz2');
  if (dz)
    dz.onchange = () => {
      ddf.z = dz.value;
      rDD();
    };
  const dq = $('dq2');
  if (dq)
    dq.oninput = () => {
      ddf.q = dq.value.replace(/\D/g, '');
      clearTimeout(dq._t);
      dq._t = setTimeout(() => {
        const p = dq.selectionStart;
        rDD();
        const n = $('dq2');
        n.focus();
        try {
          n.setSelectionRange(p, p);
        } catch (e) {}
      }, 350);
    };
  if ($('ddmore'))
    $('ddmore').onclick = () => {
      ddMore += 120;
      rDD();
    };
  if ($('ifile'))
    $('ifile').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      $('itx').value = await f.text();
      $('igo').click();
    };
  const share = async (txt, l) => {
    if (navigator.share) {
      try {
        await navigator.share({ text: txt });
        return;
      } catch (e) {}
    }
    try {
      await navigator.clipboard.writeText(l);
      toast('Link copiado');
    } catch (e) {
      prompt('Copia este link', l);
    }
  };
  const lk = () =>
    share(
      '🗳️ *Representantes STGO 2027*\n📅 El domingo 6 de junio abre este link, elige tu casilla y manda tus reportes desde ahí 📲.\n🔑 La clave de acceso se da en la capacitación.\n¡Gracias por cuidar el voto! 💪\n' +
        repLink(),
      repLink(),
    );
  if ($('clink'))
    $('clink').onclick = () => {
      S.dd.cfg.wa = $('cwa').value.trim();
      save(true);
      lk();
    };
  if ($('rlink')) $('rlink').onclick = lk;
  if ($('rcred')) $('rcred').onclick = () => credAll();
  if ($('ctest'))
    $('ctest').onclick = () => {
      ddv = 'rep';
      rDD();
    };
  if ($('rtpl'))
    $('rtpl').onclick = () => {
      const rows = [['Sección', 'Casilla', 'Lugar', 'Propietario', 'Tel. propietario', 'Suplente', 'Tel. suplente']].concat(
        CASL.map((c) => {
          const x = cg(c.id);
          return [pad(c.s), c.code, c.g ? c.g.lg : '', x.np || '', x.tp || '', x.ns || '', x.ts || ''];
        }),
      );
      shareBlob('representantes_STGO2027.xlsx', makeXlsx([{ name: 'Representantes', rows, w: [9, 9, 40, 28, 16, 28, 16] }]));
    };
  if ($('rpaste'))
    $('rpaste').onclick = () => {
      $('rpbox').innerHTML =
        '<textarea id="rptx" rows="5" placeholder="Copia las filas desde Excel (con o sin encabezado) y pégalas aquí"></textarea><button class="btn" id="rpgo">Cargar representantes</button><div id="rpres"></div>';
      $('rptx').focus();
      $('rpgo').onclick = () => {
        const r = repImport($('rptx').value);
        $('rpres').innerHTML =
          '<div class="card" style="border-color:' +
          (r.n ? '#1a9d2b' : '#d93025') +
          '"><b>' +
          (r.n ? r.n + ' casilla' + (r.n > 1 ? 's' : '') + ' actualizada' + (r.n > 1 ? 's' : '') : 'No reconocí ninguna fila') +
          '</b>' +
          (r.bad.length
            ? '<div class="mut">' +
              r.bad.length +
              ' fila' +
              (r.bad.length > 1 ? 's' : '') +
              ' sin casilla válida: ' +
              esc(r.bad.slice(0, 4).join(' · ')) +
              '</div>'
            : '') +
          '</div>';
        if (r.n) {
          save(true);
          setTimeout(rDD, 1400);
        }
      };
    };
}
/* pegar lista de representantes desde Excel */
function repImport(txt) {
  const R = txt
    .split(/\r?\n/)
    .map((l) => l.split(/\t|;|,(?=(?:[^"]*"[^"]*")*[^"]*$)/).map((c) => c.trim().replace(/^"|"$/g, '')))
    .filter((r) => r.some((c) => c));
  let n = 0;
  const bad = [];
  const code = (v) => {
    v = String(v || '')
      .toUpperCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/\s+/g, '');
    if (/^B(ASICA)?$/.test(v)) return 'B';
    let m = v.match(/^(C|CONTIGUA)(\d+)$/);
    if (m) return 'C' + +m[2];
    m = v.match(/^(E|EXTRAORDINARIA)(\d+)$/);
    if (m) return 'E' + +m[2];
    m = v.match(/^(S|ESPECIAL)(\d+)$/);
    if (m) return 'S' + +m[2];
    return null;
  };
  R.forEach((r) => {
    if (/secci/i.test(r[0]) || /propietario/i.test(r.join(' '))) return;
    const s = +String(r[0]).replace(/\D/g, ''),
      cd = code(r[1]),
      id = s + '-' + cd;
    if (!s || !cd || !CASM[id]) {
      bad.push((r[0] || '?') + ' ' + (r[1] || ''));
      return;
    }
    const rest = r.slice(2),
      isTel = (v) => /^\+?[\d\s()-]{8,}$/.test(v),
      names = rest.filter((v) => v && !isTel(v)),
      tels = rest.filter((v) => v && isTel(v)).map((v) => v.replace(/\D/g, '').slice(-10));
    const lug = CASM[id].g ? CASM[id].g.lg : '';
    const nm = names.filter((v) => v !== lug && v.toUpperCase() !== String(lug).toUpperCase());
    const x = cset(id);
    /* con plantilla (7 columnas) se respeta la posición; si no, se toma el orden */
    if (r.length >= 7) {
      x.np = r[3] || '';
      x.tp = (r[4] || '').replace(/\D/g, '').slice(-10);
      x.ns = r[5] || '';
      x.ts = (r[6] || '').replace(/\D/g, '').slice(-10);
    } else {
      x.np = nm[0] || x.np || '';
      x.ns = nm[1] || x.ns || '';
      x.tp = tels[0] || x.tp || '';
      x.ts = tels[1] || x.ts || '';
    }
    n++;
  });
  return { n, bad };
}
/* editor de casilla por pasos */
function ddEditor(box, id, mode) {
  const c = CASM[id],
    x = cg(id),
    rp = mode === 'rep',
    inc = x.inc || [],
    w = actaChk(c, x),
    hm = now5();
  const done = {
    inst: !!x.i,
    reps: !!(x.np || x.ns),
    part: CORTES.some((h) => x.co && x.co[h] != null && x.co[h] !== ''),
    inc: false,
    acta: hasActa(x) && !w.length,
  };
  let open = box._id === id && box._open ? box._open : !x.i ? 'inst' : hm >= '17:30' || x.cl || hasActa(x) ? 'acta' : 'part';
  box._id = id;
  box._open = open;
  const curCo = CORTES.filter((h) => hm >= h + ':00').slice(-1)[0];
  const sec = (k, ic, title, sum, body) =>
    '<section class="ddx' +
    (open === k ? ' open' : '') +
    (done[k] ? ' done' : '') +
    '" data-x="' +
    k +
    '"><button class="ddxh" type="button"><i>' +
    svgIc(done[k] ? 'check' : ic) +
    '</i><span><b>' +
    title +
    '</b><em>' +
    sum +
    '</em></span>' +
    svgIc('chev') +
    '</button><div class="ddxb">' +
    body +
    '</div></section>';
  const openInc = inc.filter((i) => !i.r).length,
    sm = actaSum(x);
  let h =
    (mode === 'modal'
      ? '<div class="ddeh"><h2>' +
        casLabel(c) +
        '</h2><div class="mut">Zona ' +
        (c.z + 1) +
        ' · ≈' +
        fmt(Math.round(lnC(c))) +
        ' electores · ' +
        esc((SB[c.s].col || '').split(',')[0]) +
        '</div></div>'
      : '') +
    (c.g
      ? '<div class="ddplace">' +
        svgIc('mappin') +
        '<div><b>' +
        esc(c.g.lg) +
        '</b><span>' +
        esc(c.g.d.replace(/\s+/g, ' ').slice(0, 110)) +
        '</span></div><a target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' +
        casPos(c.g).lat +
        ',' +
        casPos(c.g).lon +
        '">' +
        svgIc('map') +
        '<small>Cómo llegar</small></a></div>'
      : '') +
    sec(
      'inst',
      'clock',
      'Instalación',
      x.i ? 'Instalada a las ' + x.i : 'Sin reportar',
      '<button class="btn ddbig' +
        (x.i ? ' did' : '') +
        '" id="e_inow" type="button">' +
        svgIc(x.i ? 'refresh' : 'check') +
        (x.i ? ' Actualizar a la hora de ahorita' : ' La casilla ya se instaló') +
        '</button><label class="ddlb">Hora de instalación<input id="e_i" type="time" value="' +
        esc(x.i || '') +
        '"></label>' +
        '<div class="ddtg"><label><input type="checkbox" id="e_rp" ' +
        (x.rp ? 'checked' : '') +
        '><span>Propietario presente</span></label><label><input type="checkbox" id="e_rs" ' +
        (x.rs ? 'checked' : '') +
        '><span>Suplente presente</span></label></div>',
    ) +
    sec(
      'reps',
      'users',
      'Representantes',
      (x.np || 'Sin propietario') + (x.ns ? ' · ' + x.ns : ''),
      '<div class="ddlb">Propietario</div><div class="cq2"><input id="e_np" placeholder="Nombre" value="' +
        esc(x.np || '') +
        '"><input id="e_tp" type="tel" inputmode="tel" placeholder="Teléfono" value="' +
        esc(x.tp || '') +
        '"></div><div class="ddlb">Suplente</div><div class="cq2"><input id="e_ns" placeholder="Nombre" value="' +
        esc(x.ns || '') +
        '"><input id="e_ts" type="tel" inputmode="tel" placeholder="Teléfono" value="' +
        esc(x.ts || '') +
        '"></div>' +
        (!rp && (x.tp || x.ts)
          ? '<div class="row" style="margin-top:6px">' +
            [
              ['tp', 'np'],
              ['ts', 'ns'],
            ]
              .filter((a) => x[a[0]])
              .map(
                (a) =>
                  '<a class="btn sec sm" target="_blank" rel="noopener" href="https://wa.me/52' +
                  String(x[a[0]]).replace(/\D/g, '').slice(-10) +
                  '?text=' +
                  encodeURIComponent(
                    'Hola ' +
                      (x[a[1]] || '').split(' ')[0] +
                      ', eres representante de la casilla ' +
                      pad(c.s) +
                      ' ' +
                      casName(c.code) +
                      (c.g ? ' (' + c.g.lg + ')' : '') +
                      '. El domingo 6 de junio abre este link para mandar tus reportes. La clave de acceso se da en la capacitación.\n' +
                      repLink(id),
                  ) +
                  '">' +
                  svgIc('msg') +
                  ' Mandar link a ' +
                  esc((x[a[1]] || 'rep.').split(' ')[0]) +
                  '</a>',
              )
              .join('') +
            '</div>'
          : ''),
    ) +
    sec(
      'part',
      'chart',
      'Participación',
      done.part
        ? CORTES.filter((hh) => x.co && x.co[hh] != null && x.co[hh] !== '')
            .map((hh) => hh + 'h: ' + x.co[hh])
            .join(' · ')
        : 'Cuántos han votado a las 10, 12, 14 y 16 h',
      '<div class="mut">Cuenta las marcas en la lista nominal a cada hora.</div><div class="ddcos">' +
        CORTES.map(
          (hh) =>
            '<label class="' +
            (curCo === hh ? 'now' : '') +
            '"><b>' +
            hh +
            ':00</b><input id="e_c' +
            hh +
            '" type="number" inputmode="numeric" min="0" value="' +
            esc(x.co && x.co[hh] != null ? x.co[hh] : '') +
            '"><span>esperado ≈' +
            fmt(Math.round(REF[hh] * totC(c))) +
            '</span></label>',
        ).join('') +
        '</div>',
    ) +
    sec(
      'inc',
      'alert',
      'Incidencias',
      inc.length ? (openInc ? openInc + ' abierta' + (openInc > 1 ? 's' : '') : 'Todas resueltas') : 'Sin incidencias',
      inc
        .map(
          (i, k) =>
            '<div class="ddinc" style="--c:' +
            GRAV[i.g][1] +
            '"><div><b>' +
            esc(INCN[i.tp]) +
            '</b><em>' +
            GRAV[i.g][0] +
            (i.h ? ' · ' + i.h : '') +
            '</em></div>' +
            (i.tx ? '<p>' + esc(i.tx) + '</p>' : '') +
            '<label class="sw"><input type="checkbox" data-ir="' +
            k +
            '" ' +
            (i.r ? 'checked' : '') +
            '> Resuelta</label></div>',
        )
        .join('') +
        '<div class="ddlb">Reportar una incidencia</div><select id="e_xt">' +
        INC.map((a) => '<option value="' + a[0] + '">' + a[1] + '</option>').join('') +
        '</select><div class="ddgr">' +
        Object.keys(GRAV)
          .map(
            (k) =>
              '<button type="button" data-g="' +
              k +
              '" class="' +
              (k === 'm' ? 'on' : '') +
              '" style="--c:' +
              GRAV[k][1] +
              '">' +
              GRAV[k][0] +
              '</button>',
          )
          .join('') +
        '</div><textarea id="e_xx" rows="2" placeholder="Qué pasó, a qué hora y quién lo vio"></textarea><button class="btn sec" id="e_xadd" type="button">' +
        svgIc('plus') +
        ' Agregar incidencia</button><div class="mut">Si es grave: avisa al abogado de guardia y pide que se asiente en la hoja de incidentes.</div>',
    ) +
    sec(
      'acta',
      'receipt',
      'Cierre y acta',
      hasActa(x) ? (w.length ? 'Revisa: no cuadra' : 'Acta capturada · ' + fmt(sm) + ' votos') : 'Se llena al cierre (18:00)',
      '<label class="ddlb">Hora de cierre<input id="e_cl" type="time" value="' +
        esc(x.cl || '') +
        '"></label><div class="ddlb">Votos por partido, tal como vienen en el acta</div><div class="ddacta">' +
        S.dd.cfg.p
          .map(
            (p) =>
              '<label style="--c:' +
              BLOC[p.b][1] +
              '"><span>' +
              esc(p.n) +
              '</span><input data-av="' +
              p.k +
              '" type="number" inputmode="numeric" min="0" value="' +
              esc(x.a && x.a[p.k] != null ? x.a[p.k] : '') +
              '"></label>',
          )
          .join('') +
        '</div>' +
        '<label class="ddlb">Total de votos sacados de la urna<input id="e_tv" type="number" inputmode="numeric" min="0" value="' +
        esc(x.tv != null ? x.tv : '') +
        '"></label><div class="ddsum" id="e_sum"></div>' +
        (w.length
          ? '<div class="sgalert" style="align-items:flex-start">' + svgIc('alert') + '<div>' + w.map(esc).join('<br>') + '</div></div>'
          : '') +
        '<label class="btn sec" style="margin-top:8px">' +
        svgIc('camera') +
        ' Foto del acta<input id="e_ph" type="file" accept="image/*" capture="environment" style="display:none"></label><div id="e_th"></div>',
    ) +
    '<div class="ddfoot">' +
    (rp
      ? '<button class="btn ddsend" id="e_send" type="button">' +
        svgIc('msg') +
        ' Guardar y enviar</button><div class="ddalt"><button id="e_save" type="button">Solo guardar</button><button id="e_sms" type="button">Enviar por SMS</button></div>'
      : '<div class="row"><button class="btn" id="e_save" type="button">' +
        svgIc('save') +
        ' Guardar</button><button class="btn sec" id="e_send" type="button">' +
        svgIc('msg') +
        ' Enviar</button></div>') +
    (rp && !waNum()
      ? '<div class="mut warn" style="text-align:center">Falta el número de la sala de guerra: pide a tu coordinador el link actualizado.</div>'
      : '') +
    '</div>';
  box.innerHTML = h;
  if (mode === 'modal') box.scrollTop = 0;
  box.querySelectorAll('.ddxh').forEach(
    (b) =>
      (b.onclick = () => {
        const s = b.parentNode,
          k = s.dataset.x,
          was = s.classList.contains('open');
        box.querySelectorAll('.ddx').forEach((z) => z.classList.remove('open'));
        if (!was) {
          s.classList.add('open');
          box._open = k;
          setTimeout(() => s.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
        } else box._open = '-';
      }),
  );
  let gsel = 'm';
  box.querySelectorAll('[data-g]').forEach(
    (b) =>
      (b.onclick = () => {
        gsel = b.dataset.g;
        box.querySelectorAll('[data-g]').forEach((z) => z.classList.toggle('on', z === b));
      }),
  );
  const sumUp = () => {
    let s = 0,
      any = false;
    box.querySelectorAll('[data-av]').forEach((i) => {
      if (i.value !== '') {
        s += +i.value || 0;
        any = true;
      }
    });
    const tv = $('e_tv').value,
      el = $('e_sum');
    if (!any) {
      el.innerHTML = '';
      return;
    }
    const okk = tv !== '' && +tv === s;
    el.className = 'ddsum ' + (tv === '' ? '' : okk ? 'ok' : 'bad');
    el.innerHTML =
      'Suma de partidos: <b>' +
      fmt(s) +
      '</b>' +
      (tv === '' ? '' : okk ? ' · coincide con la urna' : ' · no coincide con la urna (' + fmt(+tv) + ')');
  };
  box.querySelectorAll('[data-av]').forEach((i) => (i.oninput = sumUp));
  $('e_tv').oninput = sumUp;
  sumUp();
  const read = () => {
    const y = cset(id);
    y.i = $('e_i').value;
    y.np = $('e_np').value.trim();
    y.tp = $('e_tp').value.trim();
    y.rp = $('e_rp').checked;
    y.ns = $('e_ns').value.trim();
    y.ts = $('e_ts').value.trim();
    y.rs = $('e_rs').checked;
    y.co = y.co || {};
    CORTES.forEach((hh) => {
      const v = $('e_c' + hh).value;
      if (v === '') delete y.co[hh];
      else y.co[hh] = Math.max(0, +v);
    });
    y.cl = $('e_cl').value;
    const a = {};
    let any = false;
    box.querySelectorAll('[data-av]').forEach((i) => {
      if (i.value !== '') {
        a[i.dataset.av] = Math.max(0, +i.value);
        any = true;
      } else a[i.dataset.av] = '';
    });
    y.a = any ? a : null;
    const tv = $('e_tv').value;
    y.tv = tv === '' ? null : Math.max(0, +tv);
    box.querySelectorAll('[data-ir]').forEach((i) => {
      if (y.inc && y.inc[+i.dataset.ir]) y.inc[+i.dataset.ir].r = i.checked;
    });
    y.t = Date.now();
    return y;
  };
  const re = () => {
    ddEditor(box, id, mode);
    if (mode === 'modal' && tab === 'dd') {
      const st = panel.scrollTop;
      rDD();
      panel.scrollTop = st;
    }
  };
  $('e_inow').onclick = () => {
    $('e_i').value = now5();
    if (rp) $('e_rp').checked = true;
    read();
    save(true);
    toast('Instalación registrada' + (rp ? '. Ahora toca Guardar y enviar.' : ''));
    re();
  };
  $('e_xadd').onclick = () => {
    const y = read();
    (y.inc = y.inc || []).push({
      id: Date.now().toString(36),
      tp: $('e_xt').value,
      g: gsel,
      tx: $('e_xx').value.trim(),
      r: false,
      h: now5(),
    });
    save(true);
    toast('Incidencia agregada' + (rp ? '. Toca Guardar y enviar.' : ''));
    box._open = 'inc';
    re();
  };
  $('e_save').onclick = () => {
    read();
    save(true);
    toast('Guardado');
    re();
  };
  const send = (sms) => {
    read();
    if (rp && hasActa(cg(id)) && !cg(id).lk) cset(id).lk = Date.now();
    save(true);
    const msg = ddMsg(id);
    openLink(
      sms
        ? 'sms:' + (waNum() ? '+52' + waNum() : '') + '&body=' + encodeURIComponent(msg)
        : 'https://wa.me/' + (waNum() ? '52' + waNum() : '') + '?text=' + encodeURIComponent(msg),
    );
    const y = cset(id);
    y.sent = Date.now();
    save(true);
    re();
  };
  $('e_send').onclick = () => send(false);
  if ($('e_sms')) $('e_sms').onclick = () => send(true);
  $('e_ph').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const b = await shrink(f);
    const y = cset(id);
    y.ph = (y.ph || 0) + 1;
    await putPhoto('dd_' + id + '_' + (y.ph - 1), b);
    save(true);
    ddThumbs(id);
    toast('Foto del acta guardada');
  };
  ddThumbs(id);
}
