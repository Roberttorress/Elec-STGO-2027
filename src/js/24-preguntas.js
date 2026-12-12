/* Preguntas a Jorgito: entiende ~10 preguntas comunes escritas de muchas formas
   y contesta con los datos de la app. Sin internet, sin IA y respetando permisos. */

const dvN = (t) =>
  String(t || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[¿?¡!.,;:()"']/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const DVCAT = [
  ['Agua', /\b(agua|fuga|fugas|pipa|pipas|tinaco|sin agua)\b/],
  ['Alumbrado', /\b(luz|luces|lampara|lamparas|alumbrado|foco|focos|luminaria|luminarias|poste|postes)\b/],
  ['Drenaje', /\b(drenaje|alcantarilla|alcantarillas|coladera|coladeras|aguas negras)\b/],
  ['Pavimento', /\b(bache|baches|pavimento|pavimentacion|banqueta|banquetas)\b/],
  ['Basura', /\b(basura|recoleccion|camion de la basura)\b/],
  ['Seguridad', /\b(seguridad|patrulla|patrullas|robo|robos|asalto|policia|vigilancia)\b/],
  ['Salud', /\b(salud|medico|medicina|medicinas|silla de ruedas|doctor|consulta|clinica)\b/],
  ['Empleo', /\b(empleo|empleos|trabajo|chamba)\b/],
  ['Apoyo', /\b(apoyo|apoyos|despensa|despensas|beca|becas)\b/],
  ['Regularización', /\b(regularizacion|regularizar|escritura|escrituras|predio|predios|titulo)\b/],
  ['Parques', /\b(parque|parques|plaza|plazas|area verde|cancha|canchas)\b/],
];
const DVFYC = (typeof CAT !== 'undefined' && CAT.FyC && CAT.FyC.s) || 'Nuestra coalición';
const dvCa = (s) => (typeof caOf === 'function' ? caOf(s) : null);
const DVPART = (x) =>
  [
    [DVFYC, x.fyc || 0],
    ...(/PRI/.test(DVFYC) || !x.pri ? [] : [['PRI', x.pri]]),
    ['MC', x.mc || 0],
    ['Morena', x.mo || 0],
    ['PT', x.pt || 0],
  ].sort((a, b) => b[1] - a[1]);

let DVCOL = null;
function dvColIdx() {
  if (DVCOL) return DVCOL;
  DVCOL = [];
  Object.values(SB).forEach((x) =>
    String(x.col || '')
      .split(',')
      .map((c) => dvN(c))
      .filter((c) => c.length >= 5)
      .forEach((c) => DVCOL.push([c, x.s])),
  );
  DVCOL.sort((a, b) => b[0].length - a[0].length);
  return DVCOL;
}

/* saca de la pregunta: sección, zona, categoría, día */
function dvParse(q) {
  const t = ' ' + dvN(q) + ' ';
  const E = { t, secs: [], z: null, cat: null, urg: /\burgent/.test(t), res: /\bresuelt|\batendid|\bcerrad/.test(t) };
  (t.match(/\b\d{3,4}\b/g) || []).forEach((n) => {
    if (SB[+n] && E.secs.indexOf(+n) < 0) E.secs.push(+n);
  });
  const zm = t.match(/\bzona (\d{1,2})\b/);
  if (zm && ZN[+zm[1] - 1]) E.z = +zm[1] - 1;
  if (!E.secs.length) {
    const hit = dvColIdx().find((c) => t.indexOf(' ' + c[0] + ' ') >= 0);
    if (hit) {
      E.colonia = hit[0];
      E.secs = dvColIdx()
        .filter((c) => c[0] === hit[0])
        .map((c) => c[1])
        .filter((s, i, a) => a.indexOf(s) === i);
    }
  }
  const c = DVCAT.find((k) => k[1].test(t.replace(/focos? rojos?/g, '')));
  if (c) E.cat = c[0];
  /* "mañana" como día, no como turno ("recorrido de la mañana") */
  E.manana = /\b(manana|pasado manana|proximo recorrido|siguiente recorrido|que sigue|lo que sigue)\b/.test(t) && !/\b(la|en la|por la|de la) manana\b/.test(t);
  E.st = /\b(no proced\w*|rechazad\w*)\b/.test(t)
    ? 'np'
    : /\b(en proceso|canalizad\w*|en (la )?dependencia|asignad\w*|en tramite)\b/.test(t)
      ? 'pro'
      : /\b(sin atender|sin asignar|nuevas|recibidas|sin empezar|nadie ha atendido)\b/.test(t)
        ? 'rec'
        : null;
  E.per = /\bhoy\b/.test(t) ? 'hoy' : /\bayer\b/.test(t) ? 'ayer' : /\b(semana|7 dias|siete dias)\b/.test(t) ? 'sem' : /\b(mes|30 dias)\b/.test(t) ? 'mes' : null;
  return E;
}

/* qué quiere: el orden importa */
function dvIntent(E) {
  const t = E.t;
  const has = (r) => r.test(t);
  if (has(/\b(ayuda|que puedo preguntar|que (te )?puedo preguntar|que sabes|como funcionas|que haces|instrucciones)\b/)) return 'ayuda';
  if (has(/\bfocos? rojos?\b/)) return 'urge';
  /* casillas y Día D */
  if (has(/\b(representante\w*|rc\b|rg\b|propietario\w*|suplente\w*)/)) return 'casrep';
  if (has(/\b(actas?|instalad\w*|incidenc\w*|resultados?|vamos ganando|quien va ganando|como vamos en (las )?casillas|conteo|computo|como va el dia d|sala de guerra|participacion de hoy)\b/)) return 'casdd';
  if (has(/\b(casilla\w*|donde (se )?vota\w*|donde votan|donde voto|lugar de votacion)\b/)) return 'cas';
  /* gestorías: variantes */
  const gw = has(/\b(gestori\w*|peticion\w*|piden|pidieron|solicitud\w*|quejas?|reportes?)\b/);
  if (has(/\b(mis gestori\w*|mis peticion\w*|me toca\w*|a mi cargo|asignadas a mi|que tengo que resolver|mis pendientes)\b/)) return 'gmias';
  if ((gw || E.cat) && has(/\b(mas viej\w*|mas antigu\w*|mas tiempo|mas dias|mas atrasad\w*|lleva\w* mas)\b/)) return 'gvieja';
  if (E.st === 'np') return 'gest';
  if (has(/\b(sin seguimiento|sin movimiento|olvidad\w*|abandonad\w*|nadie (ha )?movido|no se han movido|paradas|estancad\w*)\b/)) return 'gsinmov';
  if (has(/\b(donde (hay|piden|se piden) mas|que (seccion|colonia|zona) (pide|tiene) mas|(seccion|colonia|zona) con mas|ranking|top)\b/)) return 'gtop';
  if ((gw || E.cat) && E.per && !E.secs.length) return 'gnuevas';
  if (gw && has(/\b(cuantas (gestori\w*|peticion\w*) (hay|llevamos|tenemos|van)|cuantas llevamos|resumen|como van las (gestori\w*|peticion\w*)|total de (gestori\w*|peticion\w*))\b/) && !E.secs.length && E.z == null && !E.cat && !E.st && !E.res && !E.urg) return 'gres';
  if (has(/\b(casa amiga|casas amigas|donde nos reunimos|donde se reunen|punto de reunion)\b/)) return 'casa';
  if (has(/\b(estructura|promotor|promotores|promovid\w*|manzaner\w*|seccional|seccionales|cuantos nos faltan para la meta de gente)\b/)) return 'estr';
  if (has(/\b(gestori\w*|peticion|peticiones|piden|pidieron|pide|solicitud|solicitudes|quejas?|reportes?)\b/) || (E.cat && !has(/\bestructura\b/))) return 'gest';
  if (has(/\b(atrasad\w*|retrasad\w*|retraso|debemos|nos falto|no hemos ido|faltan? (por )?recorrer|pendientes? de recorrer|sin recorrer|no se hizo|no se hicieron)\b/)) return 'atras';
  if (has(/\b(cuantos dias|dias (faltan|quedan|para)|falta(n)? para (la eleccion|el dia d|la votacion)|cuando (es|son) (la eleccion|las elecciones|el dia d)|cuando votamos|fecha de la eleccion)\b/)) return 'dias';
  if (has(/\b(urge|urgente|urgentes|focos? rojos?|que es lo mas importante|prioridad|prioridades|alertas?|focos rojos|que falta atender)\b/)) return 'urge';
  if (E.manana) return 'manana';
  if (has(/\b(como vamos|como va(mos)? la campana|avance|avances|progreso|llevamos|cuantos recorridos|porcentaje|vamos bien|votos a favor|a favor)\b/) && !E.secs.length && E.z == null) return 'avance';
  if (has(/\b(hoy|que hago|que hacemos|que toca|que tengo|que tenemos|agenda|a donde vamos|donde vamos|donde andamos|que recorremos|ruta de hoy|recorrido de hoy|eventos?)\b/)) return 'hoy';
  if (E.secs.length) return 'sec';
  if (E.z != null) return 'zona';
  if (has(/\b(como vamos|avance)\b/)) return 'avance';
  return null;
}

/* ---------- piezas de respuesta ---------- */
const dvRow = (attrs, ic, t, s) =>
  '<button class="dvr" ' + attrs + '><i>' + svgIc(ic) + '</i><span><b>' + t + '</b>' + (s ? '<em>' + s + '</em>' : '') + '</span>' + svgIc('chev') + '</button>';
const dvSecRow = (s, sub) => dvRow('data-dvs="' + s + '"', 'map', 'Sección ' + pad(s), sub || esc(SB[s].col || ''));
const dvDayRow = (d) =>
  dvRow(
    'data-day="' + d.dia + '"',
    'route',
    'Recorrido del ' + fdate(d.fecha, { weekday: 'short', day: 'numeric', month: 'short' }) + ' · ' + d.turno.toLowerCase(),
    'Secc. ' + esc(d.secs.map((s) => pad(s)).join(', ')) + ' · ' + (d.len / 1000).toFixed(1) + ' km',
  );
const dvNo = (q) => '<p>Eso no lo puedes ver con tu usuario. ' + (q || 'Pídele a un coordinador que te dé permiso.') + '</p>';
const dvPl = (n, a, b) => n + ' ' + (n === 1 ? a : b);
const zLbl = (i) => 'zona ' + (i + 1);
const inZone = (s, z) => {
  const zz = zoneOf(s);
  return zz && zz.i === z;
};

/* ---------- respuestas ---------- */
const DVR = {
  ayuda() {
    return (
      '<p>Puedes escribirme como le hablarías a alguien del equipo. Por ejemplo:</p>' +
      '<div class="dvsug">' +
      DVEJ.map((e) => '<button data-dvq="' + esc(e) + '">' + esc(e) + '</button>').join('') +
      '</div>'
    );
  },
  hoy(E, D) {
    if (!D.rv && !D.ev.length) return dvNo();
    let h = '';
    if (D.td.length) {
      h += '<p>Hoy ' + (D.td.length > 1 ? 'tocan <b>' + D.td.length + ' recorridos</b>' : 'toca <b>1 recorrido</b>') + ':</p>';
      h += D.td.map((d) => dvDayRow(d) + (dd(d).done ? '' : '')).join('');
      const hechos = D.td.filter((d) => dd(d).done).length;
      if (hechos) h += '<p class="mut">Ya ' + (hechos > 1 ? 'se hicieron ' + hechos : 'se hizo 1') + '.</p>';
    } else h += '<p>Hoy no hay recorrido en el plan.</p>';
    if (D.ev.length)
      h +=
        '<p>Y en la agenda:</p>' +
        D.ev.map((e) => dvRow('data-ev="' + e.id + '"', 'clock', esc(e.n || AGN[e.tp] || 'Evento'), (e.hi ? esc(e.hi) + ' · ' : '') + esc(e.lug || ''))).join('');
    if (D.urg.length) h += '<p>Ojo: hay <b>' + dvPl(D.urg.length, 'gestoría urgente', 'gestorías urgentes') + '</b> sin resolver.</p>';
    return h;
  },
  manana(E, D) {
    if (!D.rv) return dvNo();
    const next = DAYS.filter((d) => d.fecha > D.t);
    if (!next.length) return '<p>Ya no quedan recorridos en el plan. Lo que sigue es el Día D.</p>';
    const f = next[0].fecha,
      L = next.filter((d) => d.fecha === f),
      man = new Date(D.t + 'T12:00:00');
    man.setDate(man.getDate() + 1);
    const esMan = f === man.toISOString().slice(0, 10);
    return (
      '<p>' +
      (esMan ? 'Mañana' : 'El próximo recorrido es el <b>' + fdate(f, { weekday: 'long', day: 'numeric', month: 'long' }) + '</b>, y') +
      ' ' +
      (L.length > 1 ? 'tocan ' + L.length + ' recorridos' : 'toca 1 recorrido') +
      ':</p>' +
      L.map(dvDayRow).join('')
    );
  },
  avance(E, D) {
    if (!D.rv && !can('avance')) return dvNo();
    let h = '';
    if (D.rv) {
      const p = Math.round((100 * D.done) / DAYS.length);
      h += '<p>Llevamos <b>' + D.done + ' de ' + DAYS.length + ' recorridos</b> (' + p + '%).';
      h += D.late.length ? ' Hay <b>' + dvPl(D.late.length, 'atrasado', 'atrasados') + '</b>.' : ' Vamos al día.';
      h += '</p>';
    }
    if (can('avance')) h += '<p>A favor identificados: <b>' + fmt(D.fav) + '</b> de una meta de ' + fmt(D.meta) + ' (' + (D.meta ? Math.round((100 * D.fav) / D.meta) : 0) + '%).</p>';
    if (D.est) h += '<p>Estructura: <b>' + fmt(D.est[0]) + ' de ' + fmt(D.est[1]) + '</b> puestos cubiertos.</p>';
    if (D.nD >= 0) h += '<p class="mut">Faltan ' + dvPl(D.nD, 'día', 'días') + ' para el Día D.</p>';
    return h + dvRow('data-go="av"', 'chart', 'Ver el avance completo', '');
  },
  dias(E, D) {
    const n = D.nD;
    const r = n > 0 ? 'Faltan <b>' + dvPl(n, 'día', 'días') + '</b> para el Día D, el domingo 6 de junio de 2027.' : n === 0 ? '<b>Hoy es el Día D.</b>' : 'La elección ya pasó, fue el 6 de junio de 2027.';
    const rest = DAYS.filter((d) => d.fecha >= D.t && !dd(d).done).length;
    return '<p>' + r + '</p>' + (n > 0 && D.rv ? '<p class="mut">Quedan ' + dvPl(rest, 'recorrido', 'recorridos') + ' por hacer antes de la veda del 3 de junio.</p>' : '');
  },
  urge(E, D) {
    let h = '';
    if (D.gv && D.urg.length) {
      h += '<p><b>' + dvPl(D.urg.length, 'gestoría urgente', 'gestorías urgentes') + '</b> sin resolver:</p>';
      h += D.urg
        .slice()
        .sort((a, b) => (a.ts || 0) - (b.ts || 0))
        .slice(0, 4)
        .map((c) => dvRow('data-pet="' + c.id + '"', CATI[c.cat] || 'pin', esc(c.cat || 'Gestoría') + ' · ' + dvPl(D.age(c), 'día', 'días'), esc(String(c.t || '').slice(0, 60))))
        .join('');
    }
    if (D.late.length) h += '<p><b>' + dvPl(D.late.length, 'recorrido atrasado', 'recorridos atrasados') + '</b>. El más viejo:</p>' + dvDayRow(D.late[0]);
    if (D.fa.length) h += dvRow('data-go="fz"', 'receipt', 'Fiscalización: ' + D.fa.length + ' pendiente' + (D.fa.length > 1 ? 's' : ''), esc(D.fa[0].t));
    if (D.ck.length) h += dvRow('data-go="ddp"', 'ballot', 'Día D: ' + D.ck.length + ' paso' + (D.ck.length > 1 ? 's' : '') + ' vencido' + (D.ck.length > 1 ? 's' : ''), esc(D.ck[0][2]));
    return h || '<p>Nada urgente por ahora.</p>';
  },
  atras(E, D) {
    if (!D.rv) return dvNo();
    let L = D.late,
      donde = '';
    if (E.secs.length) {
      L = L.filter((d) => d.secs.some((s) => E.secs.indexOf(s) >= 0));
      donde = ' en ' + (E.secs.length > 1 ? 'esas secciones' : 'la ' + pad(E.secs[0]));
    } else if (E.z != null) {
      L = L.filter((d) => d.secs.some((s) => inZone(s, E.z)));
      donde = ' en la ' + zLbl(E.z);
    }
    if (!L.length) return '<p>No hay recorridos atrasados' + donde + '.</p>';
    return (
      '<p>Hay <b>' +
      dvPl(L.length, 'recorrido atrasado', 'recorridos atrasados') +
      '</b>' +
      donde +
      '. Los más viejos:</p>' +
      L.slice(0, 4).map(dvDayRow).join('') +
      (L.length > 4 ? dvRow('data-go="av"', 'clock', 'Ver los ' + L.length, 'En el avance') : '')
    );
  },
  gest(E, D) {
    if (!D.gv) return dvNo();
    let L = E.res || E.st === 'np' ? S.caps.filter((c) => c.k === 'Petición' && !c.test && et3(c) === (E.st === 'np' ? 'np' : 'res')) : D.P.slice(),
      donde = '';
    if (E.secs.length) {
      L = L.filter((c) => E.secs.indexOf(+c.sec) >= 0);
      donde = E.colonia ? ' en ' + esc(E.colonia.replace(/\b\w/g, (m) => m.toUpperCase())) : ' en la sección ' + E.secs.map(pad).join(', ');
    } else if (E.z != null) {
      L = L.filter((c) => c.sec && inZone(c.sec, E.z));
      donde = ' en la ' + zLbl(E.z);
    }
    if (E.cat) L = L.filter((c) => c.cat === E.cat);
    if (E.st) L = L.filter((c) => et3(c) === E.st);
    if (E.urg) L = L.filter((c) => c.urg === 'urgente');
    const que =
      (E.urg ? 'urgentes ' : '') + (E.cat ? 'de ' + E.cat.toLowerCase() + ' ' : '') + (E.st ? { rec: 'pendientes ', pro: 'en proceso ', np: 'que no proceden ' }[E.st] : '');
    if (!L.length) return '<p>No hay gestorías ' + que + (E.res ? 'resueltas' : 'abiertas') + donde + '.</p>';
    if (E.st === 'np') return '<p><b>' + dvPl(L.length, 'gestoría', 'gestorías') + '</b> marcada' + (L.length > 1 ? 's' : '') + ' como "no procede"' + donde + '.</p>';
    if (E.res) return '<p>Se han resuelto <b>' + L.length + '</b> gestorías ' + que + donde + '.</p>';
    let h = '<p>Hay <b>' + dvPl(L.length, 'gestoría ' + que.trim() + ' abierta', 'gestorías ' + que.trim() + ' abiertas').replace(/  +/g, ' ') + '</b>' + donde + '.';
    if (!E.cat && L.length > 2) {
      const by = {};
      L.forEach((c) => (by[c.cat || 'Otro'] = (by[c.cat || 'Otro'] || 0) + 1));
      const top = Object.entries(by)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map((x) => x[1] + ' de ' + x[0].toLowerCase());
      h += ' Lo que más piden: ' + top.join(', ') + '.';
    }
    h += '</p>';
    h += L.slice()
      .sort((a, b) => (b.urg === 'urgente') - (a.urg === 'urgente') || (a.ts || 0) - (b.ts || 0))
      .slice(0, 4)
      .map((c) =>
        dvRow(
          'data-pet="' + c.id + '"',
          CATI[c.cat] || 'pin',
          esc(c.cat || 'Gestoría') + (c.urg === 'urgente' ? ' · urgente' : '') + ' · ' + dvPl(D.age(c), 'día', 'días'),
          esc(String(c.t || '').slice(0, 60)) + (c.sec ? ' · Secc. ' + pad(c.sec) : ''),
        ),
      )
      .join('');
    return h + (L.length > 4 ? dvRow('data-go="cap"', 'msg', 'Ver todas las gestorías', '') : '');
  },
  estr(E, D) {
    if (!can('estructura')) return dvNo();
    const R = rama();
    let secs = E.secs.slice();
    if (R && R.s) {
      if (secs.length && secs.some((s) => s !== +R.s)) return dvNo('Solo puedes ver la estructura de tu sección, la ' + pad(R.s) + '.');
      secs = [+R.s];
    }
    if (!secs.length && E.z != null) secs = ZN[E.z].secs;
    if (secs.length) {
      const n = { V: 0, mz: 0, pt: 0, pv: 0 },
        h = { sc: 0, mz: 0, pt: 0, pv: 0, tot: 0 };
      secs.forEach((s) => {
        const a = secNeed(s),
          b = secHave(s);
        n.V += a.V;
        n.mz += a.mz;
        n.pt += a.pt;
        n.pv += a.pv;
        h.sc += b.sc;
        h.mz += Math.min(b.mz, a.mz);
        h.pt += Math.min(b.pt, a.pt);
        h.pv += Math.min(b.pv, a.pv);
        h.tot += Math.min(b.tot, a.V);
      });
      const one = secs.length === 1,
        nom = one ? 'la sección ' + pad(secs[0]) : E.z != null && !E.secs.length ? 'la ' + zLbl(E.z) : 'esas secciones';
      const sc = one ? (has('s' + secs[0]) ? 'Seccional: <b>' + esc(op('s' + secs[0]).n) + '</b>.' : 'Todavía <b>no tiene seccional</b>.') : 'Seccionales: <b>' + h.sc + ' de ' + secs.length + '</b>.';
      return (
        '<p>En ' +
        nom +
        ' llevamos <b>' +
        fmt(h.tot) +
        ' de ' +
        fmt(n.V) +
        '</b> personas en la estructura (' +
        (n.V ? Math.round((100 * h.tot) / n.V) : 0) +
        '%).</p><p>' +
        sc +
        ' Manzaneras: <b>' +
        h.mz +
        ' de ' +
        n.mz +
        '</b>. Promotores: <b>' +
        h.pt +
        ' de ' +
        n.pt +
        '</b>. Promovidos: <b>' +
        fmt(h.pv) +
        ' de ' +
        fmt(n.pv) +
        '</b>.</p>' +
        (one ? dvRow('data-est="' + secs[0] + '"', 'users', 'Abrir la estructura de la ' + pad(secs[0]), '') : dvRow('data-est="ter"', 'users', 'Abrir Territorio', ''))
      );
    }
    const o = orgTot();
    const peor = Object.values(SB)
      .map((x) => [x.s, secPct(x.s)])
      .sort((a, b) => a[1] - b[1])
      .slice(0, 3);
    return (
      '<p>En todo el distrito llevamos <b>' +
      fmt(o.tot[0]) +
      ' de ' +
      fmt(o.tot[1]) +
      '</b> personas (' +
      (o.tot[1] ? Math.round((100 * o.tot[0]) / o.tot[1]) : 0) +
      '%).</p><p>Seccionales <b>' +
      o.sec[0] +
      ' de ' +
      o.sec[1] +
      '</b>, manzaneras <b>' +
      o.mz[0] +
      ' de ' +
      o.mz[1] +
      '</b>, promotores <b>' +
      fmt(o.pro[0]) +
      ' de ' +
      fmt(o.pro[1]) +
      '</b>, promovidos <b>' +
      fmt(o.pv[0]) +
      ' de ' +
      fmt(o.pv[1]) +
      '</b>.</p><p>Las más atrasadas:</p>' +
      peor.map((p) => dvRow('data-est="' + p[0] + '"', 'users', 'Sección ' + pad(p[0]), p[1] + '% de su meta')).join('')
    );
  },
  casa(E, D) {
    if (!can('estructura') && !can('diad')) return dvNo();
    if (typeof caOf !== 'function') return '<p>Esta app todavía no tiene Casas Amigas.</p>';
    const L = E.secs.length ? E.secs : E.z != null ? ZN[E.z].secs : null;
    if (!L) {
      const n = Object.values(SB).filter((x) => dvCa(x.s) && dvCa(x.s).dir).length;
      return '<p>Hay <b>' + n + ' de ' + Object.keys(SB).length + '</b> Casas Amigas registradas. Pregúntame por una sección, por ejemplo "¿cuál es la casa amiga de la ' + pad(DAYS[0].secs[0]) + '?"</p>';
    }
    return L.slice(0, 6)
      .map((s) => {
        const c = dvCa(s);
        return c && c.dir
          ? '<p><b>Sección ' + pad(s) + ':</b> ' + esc(c.dir) + (c.ref ? ' · ' + esc(c.ref) : '') + (c.resp ? '. La presta ' + esc(c.resp) : '') + '.</p>'
          : '<p><b>Sección ' + pad(s) + ':</b> todavía no tiene Casa Amiga.</p>';
      })
      .join('');
  },
  sec(E, D) {
    return E.secs
      .slice(0, 3)
      .map((s) => {
        const x = SB[s],
          P = DVPART(x),
          z = zoneOf(s),
          rec = DAYS.filter((d) => d.secs.indexOf(s) >= 0),
          hechos = rec.filter((d) => dd(d).done).length,
          prox = rec.find((d) => !dd(d).done && d.fecha >= D.t);
        let h =
          '<p><b>Sección ' +
          pad(s) +
          '</b>' +
          (z ? ', ' + zLbl(z.i) : '') +
          '. Colonias: ' +
          esc(x.col || '—') +
          '.</p><p>' +
          fmt(x.ln) +
          ' electores. En 2024 ganó <b>' +
          P[0][0] +
          '</b> con ' +
          fmt(P[0][1]) +
          ' votos' +
          (P[0][0] === DVFYC ? '' : '; ' + DVFYC + ' sacó ' + fmt(x.fyc || 0)) +
          '. Votó el ' +
          Math.round(x.pa || 0) +
          '%. Meta: <b>' +
          fmt(x.meta) +
          ' votos</b>.</p>';
        if (D.rv && rec.length)
          h += '<p>Recorridos: ' + hechos + ' de ' + rec.length + ' hechos' + (prox ? '; el siguiente es el ' + fdate(prox.fecha, { weekday: 'short', day: 'numeric', month: 'short' }) : '') + '.</p>';
        if (D.gv) {
          const g = D.P.filter((c) => +c.sec === s).length;
          if (g) h += '<p>' + dvPl(g, 'gestoría abierta', 'gestorías abiertas') + '.</p>';
        }
        if (can('estructura')) h += '<p>Estructura: ' + secPct(s) + '% de la meta.' + (dvCa(s) && dvCa(s).dir ? ' Casa Amiga: ' + esc(dvCa(s).dir) + '.' : '') + '</p>';
        return h + dvSecRow(s, 'Ver en el mapa');
      })
      .join('');
  },
  zona(E, D) {
    const z = ZN[E.z],
      late = D.rv ? D.late.filter((d) => d.secs.some((s) => inZone(s, E.z))).length : 0,
      g = D.gv ? D.P.filter((c) => c.sec && inZone(c.sec, E.z)).length : 0;
    return (
      '<p><b>Zona ' +
      (E.z + 1) +
      '</b>' +
      (z.n ? ' (' + esc(z.n) + ')' : '') +
      ': ' +
      z.secs.length +
      ' secciones, ' +
      fmt(z.ln) +
      ' electores, meta de ' +
      fmt(z.meta) +
      ' votos.</p>' +
      (D.rv ? '<p>' + (late ? dvPl(late, 'recorrido atrasado', 'recorridos atrasados') : 'Sin recorridos atrasados') + '.</p>' : '') +
      (D.gv ? '<p>' + dvPl(g, 'gestoría abierta', 'gestorías abiertas') + '.</p>' : '') +
      (can('estructura') ? dvRow('data-est="ter"', 'users', 'Ver su estructura', '') : '')
    );
  },
};

/* ---------- 10 preguntas más: gestorías y casillas ---------- */
const dvPets = () => S.caps.filter((c) => c.k === 'Petición' && !c.test);
const dvLast = (c) => Math.max(c.ts || 0, ...(c.seg || []).map((x) => x.ts || 0), ...(c.hist || []).map((x) => x.ts || 0));
const dvPetRow = (c, D, extra) =>
  dvRow(
    'data-pet="' + c.id + '"',
    CATI[c.cat] || 'pin',
    esc(c.cat || 'Gestoría') + (c.urg === 'urgente' ? ' · urgente' : '') + ' · ' + (extra || dvPl(D.age(c), 'día', 'días')),
    esc(String(c.t || '').slice(0, 60)) + (c.sec ? ' · Secc. ' + pad(c.sec) : ''),
  );
const dvCasOk = () => can('diad');
const dvLug = (g) => (!g ? '' : g.d ? (g.lg && !/domicilio particular/i.test(g.lg) ? g.lg + ', ' : '') + g.d : g.lg || '');
const dvCasRow = (c) => {
  const g = c.g;
  return g && g.lat
    ? '<a class="dvr" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=' +
        g.lat +
        ',' +
        g.lon +
        '"><i>' +
        svgIc('ballot') +
        '</i><span><b>' +
        esc(casName(c.code)) +
        '</b><em>' +
        esc(dvLug(g) || 'Ver ubicación') +
        '</em></span>' +
        svgIc('chev') +
        '</a>'
    : '<div class="dvr"><i>' + svgIc('ballot') + '</i><span><b>' + esc(casName(c.code)) + '</b><em>Ubicación pendiente del encarte</em></span></div>';
};
Object.assign(DVR, {
  gres(E, D) {
    if (!D.gv) return dvNo();
    const L = dvPets(),
      n = { rec: 0, pro: 0, res: 0, np: 0 };
    L.forEach((c) => (n[et3(c)] = (n[et3(c)] || 0) + 1));
    const res = L.filter((c) => et3(c) === 'res'),
      dias = res
        .map((c) => {
          const h = (c.seg || []).filter((x) => x.et === 'res' || x.et === 'cer').pop() || (c.hist || []).filter((x) => x.st === 'res').pop();
          return h && h.ts && c.ts ? (h.ts - c.ts) / 864e5 : null;
        })
        .filter((x) => x != null && x >= 0);
    const prom = dias.length ? Math.round(dias.reduce((a, b) => a + b, 0) / dias.length) : null;
    return (
      '<p>Llevamos <b>' +
      dvPl(L.length, 'gestoría', 'gestorías') +
      '</b> en total: ' +
      n.rec +
      ' pendientes, ' +
      n.pro +
      ' en proceso, <b>' +
      n.res +
      ' resueltas</b>' +
      (n.np ? ' y ' + n.np + ' que no proceden' : '') +
      '.</p><p>Se ha resuelto el ' +
      (L.length ? Math.round((100 * n.res) / L.length) : 0) +
      '%' +
      (prom != null ? '. En promedio se tardan ' + dvPl(prom, 'día', 'días') + ' en resolverse' : '') +
      '.</p>' +
      dvRow('data-go="cap"', 'msg', 'Ver todas las gestorías', '')
    );
  },
  gvieja(E, D) {
    if (!D.gv) return dvNo();
    let L = D.P.slice();
    if (E.cat) L = L.filter((c) => c.cat === E.cat);
    if (E.secs.length) L = L.filter((c) => E.secs.indexOf(+c.sec) >= 0);
    if (E.z != null) L = L.filter((c) => c.sec && inZone(c.sec, E.z));
    if (!L.length) return '<p>No hay gestorías abiertas con esos datos.</p>';
    L.sort((a, b) => (a.ts || 0) - (b.ts || 0));
    return '<p>Las que llevan más tiempo sin resolverse:</p>' + L.slice(0, 3).map((c) => dvPetRow(c, D)).join('');
  },
  gmias(E, D) {
    if (!D.gv) return dvNo();
    const me = meName();
    if (!me || me === 'Sin usuario') return '<p>Primero entra con tu usuario para saber cuáles te tocan.</p>';
    const fn = dvN(me).split(' ')[0];
    const L = D.P.filter((c) => c.resp && dvN(c.resp).split(' ')[0] === fn);
    if (!L.length) return '<p>No tienes gestorías abiertas a tu cargo. Las que se te asignen aparecerán aquí.</p>';
    return (
      '<p>Tienes <b>' +
      dvPl(L.length, 'gestoría abierta', 'gestorías abiertas') +
      '</b> a tu cargo:</p>' +
      L.sort((a, b) => (b.urg === 'urgente') - (a.urg === 'urgente') || (a.ts || 0) - (b.ts || 0))
        .slice(0, 5)
        .map((c) => dvPetRow(c, D))
        .join('')
    );
  },
  gsinmov(E, D) {
    if (!D.gv) return dvNo();
    const now = Date.now(),
      L = D.P.map((c) => [c, Math.floor((now - dvLast(c)) / 864e5)])
        .filter((x) => x[1] >= 7)
        .sort((a, b) => b[1] - a[1]);
    if (!L.length) return '<p>Todas las gestorías abiertas se han movido en la última semana.</p>';
    return (
      '<p><b>' +
      dvPl(L.length, 'gestoría lleva', 'gestorías llevan') +
      '</b> una semana o más sin ningún movimiento:</p>' +
      L.slice(0, 4)
        .map((x) => dvPetRow(x[0], D, dvPl(x[1], 'día', 'días') + ' sin moverse'))
        .join('')
    );
  },
  gtop(E, D) {
    if (!D.gv) return dvNo();
    const porZona = /\bzona\b/.test(E.t),
      porCol = /\bcolonia\b/.test(E.t),
      by = {};
    D.P.forEach((c) => {
      if (!c.sec) return;
      const k = porZona ? (zoneOf(c.sec) ? 'Zona ' + (zoneOf(c.sec).i + 1) : '—') : porCol ? gCol(c) || '—' : 'Sección ' + pad(c.sec);
      by[k] = (by[k] || 0) + 1;
    });
    const top = Object.entries(by)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    if (!top.length) return '<p>Todavía no hay gestorías abiertas con sección.</p>';
    return (
      '<p>Donde hay más gestorías abiertas:</p><ol class="dvol">' +
      top.map((x) => '<li><b>' + esc(x[0]) + '</b> · ' + dvPl(x[1], 'gestoría', 'gestorías') + '</li>').join('') +
      '</ol>' +
      (!porZona && !porCol ? dvSecRow(+top[0][0].replace(/\D/g, ''), 'Ver la primera en el mapa') : '')
    );
  },
  gnuevas(E, D) {
    if (!D.gv) return dvNo();
    const t0 = new Date(D.t + 'T00:00:00').getTime(),
      d = 864e5,
      [a, b, lbl] = E.per === 'hoy' ? [t0, t0 + d, 'hoy'] : E.per === 'ayer' ? [t0 - d, t0, 'ayer'] : E.per === 'sem' ? [t0 - 6 * d, t0 + d, 'en los últimos 7 días'] : [t0 - 29 * d, t0 + d, 'en los últimos 30 días'];
    let L = dvPets().filter((c) => c.ts >= a && c.ts < b);
    if (E.cat) L = L.filter((c) => c.cat === E.cat);
    const resN = dvPets().filter((c) => et3(c) === 'res' && dvLast(c) >= a && dvLast(c) < b).length;
    return (
      '<p>Se ' +
      (L.length === 1 ? 'capturó <b>1 gestoría' : 'capturaron <b>' + L.length + ' gestorías') +
      (E.cat ? ' de ' + E.cat.toLowerCase() : '') +
      '</b> ' +
      lbl +
      ', y se ' +
      (resN === 1 ? 'resolvió 1' : 'resolvieron ' + resN) +
      '.</p>' +
      L.slice(-3)
        .reverse()
        .map((c) => dvPetRow(c, D))
        .join('')
    );
  },
  cas(E, D) {
    if (!E.secs.length) {
      const by = ZN.map((z) => CASL.filter((c) => c.z === z.i).length);
      return (
        '<p>En el distrito hay <b>' +
        fmt(CASL.length) +
        ' casillas</b> en ' +
        Object.keys(SB).length +
        ' secciones' +
        (E.z != null ? '; en la ' + zLbl(E.z) + ' son <b>' + by[E.z] + '</b>' : ': ' + by.map((n, i) => n + ' en la zona ' + (i + 1)).join(', ')) +
        '.</p><p class="mut">Pregúntame por una sección para ver dónde se instalan, por ejemplo "¿dónde se vota en la ' +
        pad(CASL[0].s) +
        '?"</p>'
      );
    }
    return E.secs
      .slice(0, 3)
      .map((s) => {
        const L = CASL.filter((c) => c.s === s),
          lug = [...new Set(L.map((c) => dvLug(c.g)).filter(Boolean))];
        return (
          '<p>La sección <b>' +
          pad(s) +
          '</b> tiene <b>' +
          dvPl(L.length, 'casilla', 'casillas') +
          '</b>' +
          (lug.length ? ' en ' + dvPl(lug.length, 'lugar', 'lugares') + ': ' + esc(lug.join('; ')) : '') +
          '.</p>' +
          L.map(dvCasRow).join('')
        );
      })
      .join('');
  },
  casrep(E, D) {
    if (!dvCasOk()) return dvNo();
    let L = CASL;
    if (E.secs.length) L = L.filter((c) => E.secs.indexOf(c.s) >= 0);
    else if (E.z != null) L = L.filter((c) => c.z === E.z);
    const sin = L.filter((c) => {
        const x = cg(c.id);
        return !x.rp && !x.rs;
      }),
      solo = L.filter((c) => {
        const x = cg(c.id);
        return (!!x.rp) !== (!!x.rs);
      }).length,
      donde = E.secs.length ? ' de la ' + E.secs.map(pad).join(', ') : E.z != null ? ' de la ' + zLbl(E.z) : '';
    let h =
      '<p>De ' +
      dvPl(L.length, 'casilla', 'casillas') +
      donde +
      ', <b>' +
      (L.length - sin.length) +
      ' tienen representante</b>' +
      (solo ? ' (' + solo + ' solo con propietario o solo suplente)' : '') +
      ' y <b>' +
      sin.length +
      ' no tienen ninguno</b>.</p>';
    if (sin.length && !E.secs.length) {
      const by = {};
      sin.forEach((c) => (by[c.s] = (by[c.s] || 0) + 1));
      const top = Object.entries(by)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3);
      h += '<p>Las secciones con más casillas sin cubrir:</p>' + top.map((x) => dvSecRow(+x[0], dvPl(x[1], 'casilla', 'casillas') + ' sin representante')).join('');
    }
    return h + dvRow('data-go="dd"', 'ballot', 'Abrir Día D', '');
  },
  casdd(E, D) {
    if (!dvCasOk()) return dvNo();
    let L = CASL;
    if (E.secs.length) L = L.filter((c) => E.secs.indexOf(c.s) >= 0);
    else if (E.z != null) L = L.filter((c) => c.z === E.z);
    const r = ddTot(L),
      donde = E.secs.length ? ' en la ' + E.secs.map(pad).join(', ') : E.z != null ? ' en la ' + zLbl(E.z) : '';
    let h =
      '<p>' +
      (donde ? 'Casillas' + donde + ': ' : '') +
      '<b>' +
      r.inst +
      ' de ' +
      r.cas +
      '</b> instaladas, ' +
      r.rep +
      ' con representante y <b>' +
      r.act +
      ' actas</b> capturadas' +
      (r.err ? ' (' + r.err + ' con errores de suma)' : '') +
      '.</p>';
    if (r.inc) h += '<p>Incidencias abiertas: <b>' + r.inc + '</b>' + (r.incG ? ', ' + r.incG + ' graves' : '') + '.</p>';
    if (r.act) {
      const tot = Object.values(r.b).reduce((a, b) => a + b, 0) || 1,
        B = Object.entries(r.b)
          .filter((x) => BLOC[x[0]])
          .sort((a, b) => b[1] - a[1]);
      h +=
        '<p>Con ' +
        Math.round((100 * r.act) / r.cas) +
        '% de actas: ' +
        B.map((x) => (x[0] === 'd' ? '<b>' : '') + BLOC[x[0]][0] + ' ' + fmt(x[1]) + ' (' + Math.round((100 * x[1]) / tot) + '%)' + (x[0] === 'd' ? '</b>' : '')).join(', ') +
        '.</p>';
    } else if (D.nD > 0) h += '<p class="mut">Todavía no es el Día D: faltan ' + dvPl(D.nD, 'día', 'días') + '. Aquí verás el conteo cuando lleguen las actas.</p>';
    return h + dvRow('data-go="dd"', 'ballot', 'Abrir Día D', '');
  },
});

const DVS = (i) => {
  const L = DAYS.flatMap((d) => d.secs).filter((s, j, a) => a.indexOf(s) === j);
  return pad(L[Math.min(i, L.length - 1)] || Object.keys(SB)[0]);
};
const DVEJ = [
  '¿Qué hago hoy?',
  '¿Qué toca mañana?',
  '¿Cómo vamos?',
  '¿Cuántos días faltan?',
  '¿Qué urge?',
  '¿Qué recorridos van atrasados?',
  '¿Qué piden en la ' + DVS(0) + '?',
  'Gestorías de agua en la zona 2',
  'Estructura de la ' + DVS(3) + '',
  '¿Cómo está la sección ' + DVS(1) + '?',
  '¿Cuántas gestorías llevamos?',
  '¿Cuál es la gestoría más vieja?',
  '¿Qué gestorías me tocan?',
  'Gestorías sin movimiento',
  '¿Qué sección pide más?',
  '¿Cuántas gestorías hubo esta semana?',
  'Gestorías en proceso',
  '¿Dónde se vota en la ' + DVS(0) + '?',
  '¿Qué casillas no tienen representante?',
  '¿Cuántas casillas están instaladas?',
];

function dvAnswer(q) {
  const E = dvParse(q),
    D = dvData(),
    k = dvIntent(E);
  if (!k)
    return (
      '<p>No te entendí. Prueba con algo como:</p><div class="dvsug">' +
      DVEJ.slice(0, 5)
        .map((e) => '<button data-dvq="' + esc(e) + '">' + esc(e) + '</button>')
        .join('') +
      '</div>'
    );
  try {
    return DVR[k](E, D);
  } catch (e) {
    console.error(e);
    return '<p>Algo falló al buscar eso. Intenta de otra forma.</p>';
  }
}

/* ---------- caja para preguntar dentro de Jorgito ---------- */
function dvAskWire(box) {
  const f = box.querySelector('#dvask'),
    inp = box.querySelector('#dvin'),
    chat = box.querySelector('#dvchat');
  if (!f || !inp || !chat) return;
  const show = () => {
    box.querySelectorAll('.dvq [data-q]').forEach((x) => {
      x.classList.remove('on');
      x.setAttribute('aria-selected', 'false');
    });
    box.querySelectorAll('.dvsec').forEach((sec) => (sec.hidden = sec.dataset.s !== 'chat'));
  };
  const ask = (q) => {
    q = String(q || '').trim();
    if (!q) return;
    show();
    const a = document.createElement('div');
    a.innerHTML =
      '<div class="dvme">' +
      esc(q) +
      '</div><div class="dvans"><span class="dvmini">' +
      DVSVG +
      '</span><div class="dvansb">' +
      dvAnswer(q) +
      '</div></div>';
    chat.appendChild(a);
    dvWireAns(a);
    if (!RMO)
      a.querySelectorAll('.dvme,.dvans').forEach((b, i) => {
        b.style.animation = 'lvIn .3s ease ' + i * 80 + 'ms both';
      });
    inp.value = '';
    setTimeout(() => a.scrollIntoView({ block: 'start', behavior: RMO ? 'auto' : 'smooth' }), 30);
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    ask(inp.value);
  };
  box.querySelectorAll('[data-dvq]').forEach((b) => (b.onclick = () => ask(b.dataset.dvq)));
  box._dvAsk = ask;
}
function dvWireAns(root) {
  const go = (fn) => {
    closeModal();
    fn();
  };
  root.querySelectorAll('[data-dvq]').forEach((b) => (b.onclick = () => $('mbox')._dvAsk && $('mbox')._dvAsk(b.dataset.dvq)));
  root.querySelectorAll('[data-day]').forEach((b) => (b.onclick = () => go(() => openDay(DAYS.find((d) => String(d.dia) === b.dataset.day)))));
  root.querySelectorAll('[data-pet]').forEach(
    (b) =>
      (b.onclick = () => {
        const c = S.caps.find((x) => x.id === b.dataset.pet);
        if (c) {
          $('mbox').classList.remove('orgbox');
          openPet(c);
        }
      }),
  );
  root.querySelectorAll('[data-ev]').forEach(
    (b) =>
      (b.onclick = () => {
        const e = fzEvents().find((x) => String(x.id) === b.dataset.ev);
        if (e) {
          $('mbox').classList.remove('orgbox');
          agView(e);
        }
      }),
  );
  root.querySelectorAll('[data-dvs]').forEach(
    (b) =>
      (b.onclick = () =>
        go(() => {
          const x = SB[b.dataset.dvs];
          sel = x;
          try {
            __sheet('min');
          } catch (e) {}
          fitBounds(x.rings[0], 0.3);
          showPop(x);
          reqDraw();
        })),
  );
  root.querySelectorAll('[data-est]').forEach(
    (b) =>
      (b.onclick = () => {
        const v = b.dataset.est;
        if (v === 'ter') openEst({ v: 'ter' });
        else openEst({ v: 'sec', s: +v });
      }),
  );
  root.querySelectorAll('[data-go]').forEach(
    (b) =>
      (b.onclick = () =>
        go(() => {
          const g = b.dataset.go;
          if (g === 'fz') return openFis();
          if (g === 'ddp') {
            ddv = 'prep';
            tab = 'dd';
          } else tab = g;
          render();
        })),
  );
}
