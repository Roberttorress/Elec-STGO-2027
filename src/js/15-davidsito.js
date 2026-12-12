/* Jorgito: resumen del día, propuestas y aviso sobre el mapa. */

let ov = { v: 'est' };
(function () {
  const b = $('dvbot');
  if (!b) return;
  b.innerHTML = DVSVG + '<span id="dvbub">¡Hola! Toca para ver cómo vamos</span>';
  b.onclick = () => openBot();
  const obs = new MutationObserver(() => {
    if ($('modal').style.display !== 'flex') $('mbox').classList.remove('orgbox');
  });
  obs.observe($('modal'), { attributes: true, attributeFilter: ['style'] });
  if (!S.org.seen)
    setTimeout(() => {
      const u = $('dvbub');
      if (u) {
        u.style.display = 'block';
        setTimeout(() => (u.style.display = 'none'), 6000);
      }
    }, 1500);
})();
const PROP0 = [
  {
    id: 'serv',
    ico: '💡',
    t: 'Servicios que sí llegan',
    f: 'Lámpara reportada, lámpara reparada; bache reportado, bache tapado. Con folio y fecha.',
    p: 'BORRADOR para editar: describe aquí, con datos verificados, el problema de alumbrado, baches y recolección de basura en las congregaciones y colonias de Santiago.',
    b: [
      'Reporte con folio y tiempo máximo de atención para alumbrado, baches y basura.',
      'Mapa público de reportes atendidos y pendientes por colonia y congregación.',
      'Cuadrillas por zona: Centro, Norte, Sur y Sierra.',
    ],
    c: 'BORRADOR: competencia directa del Ayuntamiento (servicios públicos municipales).',
    cats: ['Alumbrado', 'Basura', 'Calles'],
  },
  {
    id: 'agua',
    ico: '💧',
    t: 'Agua y drenaje en cada congregación',
    f: 'Que ninguna congregación se quede sin agua sin aviso ni pipa.',
    p: 'BORRADOR para editar: problema del agua y drenaje en Santiago, con fuente.',
    b: [
      'Aviso previo de cortes por colonia y pipa garantizada.',
      'Gestión ante Agua y Drenaje de Monterrey de las obras pendientes del municipio.',
      'Atención especial a las comunidades de la Sierra.',
    ],
    c: 'BORRADOR: coordinación del Ayuntamiento con Agua y Drenaje de Monterrey.',
    cats: ['Agua', 'Drenaje'],
  },
  {
    id: 'cerca',
    ico: '🤝',
    t: 'Presidencia en tu colonia',
    f: 'Un sábado al mes en tu zona, y cada gestoría con folio y respuesta.',
    p: 'En 2024 votó el 60% del padrón de Santiago (26,773 de 44,318 electores). La gente quiere ver a sus autoridades fuera de campaña.',
    b: [
      'Módulo de atención itinerante: un sábado al mes en cada una de las 4 zonas del municipio.',
      'Cada gestoría con folio y respuesta en un máximo de 30 días, con seguimiento por WhatsApp.',
      'Informe público cada 3 meses por colonia y congregación: qué se pidió y qué se resolvió.',
    ],
    c: 'Compromiso de campaña que se opera desde la Presidencia Municipal. Esta misma app ya lleva el registro y seguimiento de gestorías.',
    cats: null,
  },
];
if (!S.props) S.props = JSON.parse(JSON.stringify(PROP0));
function propStats(pr) {
  const G = S.caps.filter((c) => c.k === 'Petición' && !c.test && (!pr.cats || pr.cats.includes(c.cat)));
  const bs = {};
  G.forEach((c) => {
    if (c.sec) bs[c.sec] = (bs[c.sec] || 0) + 1;
  });
  return {
    n: G.length,
    top: Object.entries(bs)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3),
  };
}
function propText(pr) {
  return (
    pr.ico +
    ' *' +
    pr.t +
    '*\n\n💬 "' +
    pr.f +
    '"\n\n📌 *El problema:* ' +
    pr.p +
    '\n\n✅ *Lo que propone Jorge Espronceda:*\n' +
    pr.b.map((x, i) => ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣'][i] + ' ' + x).join('\n') +
    '\n\n🛠️ *Cómo lo va a hacer:* ' +
    pr.c
  );
}
const dvApply = () => document.body.classList.toggle('nodv', !!S.prefs.nodv);
dvApply();
/* ---------- Jorgito: el resumen del día ---------- */
function dvData() {
  const t = todayIso(),
    now = Date.now(),
    gv = can('gestorias_ver'),
    rv = can('recorridos') || can('avance');
  const td = rv ? DAYS.filter((d) => d.fecha === t) : [],
    ev =
      can('agenda') || can('recorridos')
        ? fzEvents()
            .filter((e) => e.f === t && !e.del && e.tp !== 'rec' && e.tp !== 'merc' && e.est !== 'cancel')
            .sort((a, b) => String(a.hi || '').localeCompare(String(b.hi || '')))
        : [];
  const late = rv ? DAYS.filter((d) => d.fecha < t && !dd(d).done) : [],
    done = DAYS.filter((d) => dd(d).done).length;
  const P = gv ? S.caps.filter((c) => gOpen3(c)) : [],
    age = (c) => Math.floor((now - (c.ts || now)) / 864e5),
    urg = P.filter((c) => c.urg === 'urgente'),
    old = P.filter((c) => c.urg !== 'urgente' && et3(c) === 'rec' && age(c) >= 3).sort((a, b) => (a.ts || 0) - (b.ts || 0));
  const res = gv ? S.caps.filter((c) => c.k === 'Petición' && !c.test && et3(c) === 'res').length : 0;
  const fa = typeof fzBoss === 'function' && fzBoss() ? fzAlerts() : [],
    ck = can('diad') ? DDCK.filter((a) => !S.dd.ck[a[0]] && t > a[1]) : [];
  const fav = S.tally.filter((x) => !x.test && x.r === 'fav').length,
    meta = [...new Set(DAYS.flatMap((d) => d.secs))].reduce((a, s) => a + (SB[s].delta || 0), 0);
  let est = null;
  if (can('estructura')) {
    rcSync();
    const o = orgTot();
    est = [o.dir[0] + o.zon[0] + o.sec[0] + o.rg[0], o.dir[1] + o.zon[1] + o.sec[1] + o.rg[1]];
  }
  return {
    t,
    td,
    ev,
    late,
    done,
    P,
    urg,
    old,
    res,
    fa,
    ck,
    fav,
    meta,
    est,
    age,
    gv,
    rv,
    nD: daysTo(DIAD),
    att: late.length + urg.length + fa.length + ck.length,
  };
}
function dvSay(D) {
  const t = D.t,
    cols = (d) => [...new Set(d.flatMap((x) => x.secs.map((s) => tcase((SB[s].col || '').split(',')[0].trim()))))].slice(0, 2).join(' y '),
    n = (k, s, p) => k + ' ' + (k === 1 ? s : p);
  let m;
  const pend = D.td.filter((d) => !dd(d).done);
  if (t === DIAD) m = '¡Hoy se vota! Que no falte ningún representante en las casillas.';
  else if (D.td.length && !pend.length) m = 'Ya quedaron los recorridos de hoy. ¡Bien!';
  else if (pend.length)
    m =
      'Hoy toca recorrer <b>' +
      esc(cols(pend)) +
      '</b>' +
      (D.ev.length ? ' y hay <b>' + n(D.ev.length, 'evento', 'eventos') + '</b>' : '') +
      '.';
  else if (D.ev.length) m = 'Hoy hay <b>' + n(D.ev.length, 'evento', 'eventos') + '</b> en la agenda.';
  else if (t < DAYS[0].fecha)
    m = 'Faltan <b>' + daysTo(DAYS[0].fecha) + ' días</b> para arrancar recorridos. Buen momento para armar la estructura.';
  else if (t > DAYS.at(-1).fecha && t < DIAD) m = 'Veda electoral: no hay actos de campaña. Toca revisar la defensa del voto.';
  else m = 'Hoy no hay recorrido ni eventos. Buen día para dar seguimiento a gestorías.';
  if (D.urg.length) m += ' Ojo: <b>' + n(D.urg.length, 'gestoría urgente', 'gestorías urgentes') + '</b> sin resolver.';
  else if (D.late.length) m += ' Hay <b>' + n(D.late.length, 'recorrido atrasado', 'recorridos atrasados') + '</b>.';
  return m;
}
function dvText(D) {
  const L = [],
    km = (d) => (d.len / 1000).toFixed(1) + ' km',
    f = new Date(D.t + 'T12:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  L.push(
    '🇲🇽 *Resumen del día · Santiago 2027* 💪',
    '📅 ' + f.charAt(0).toUpperCase() + f.slice(1) + (D.nD > 0 ? '\n⏳ Faltan *' + D.nD + ' días* para el Día D' : ''),
    '',
  );
  const H = D.td
    .map(
      (d) => (dd(d).done ? '✅' : '🚶') + ' Recorrido ' + d.turno.toLowerCase() + ' · ' + km(d) + ' · secc. ' + d.secs.map(pad).join(', '),
    )
    .concat(D.ev.map((e) => '📍 ' + (e.hi ? e.hi + ' ' : '') + (e.n || AGN[e.tp] || 'Evento') + (e.lug ? ' · ' + e.lug : '')));
  L.push('🗓️ *Hoy toca*', ...(H.length ? H : ['😌 Sin recorrido ni eventos']), '');
  const A = [];
  if (D.late.length)
    A.push('🔴 ' + D.late.length + ' recorrido' + (D.late.length > 1 ? 's' : '') + ' atrasado' + (D.late.length > 1 ? 's' : ''));
  if (D.fa.length) A.push('🧾 Fiscalización: ' + D.fa.length + ' pendiente' + (D.fa.length > 1 ? 's' : ''));
  if (D.ck.length)
    A.push('🗳️ Día D: ' + D.ck.length + ' paso' + (D.ck.length > 1 ? 's' : '') + ' de preparación vencido' + (D.ck.length > 1 ? 's' : ''));
  if (A.length) L.push('⚠️ *Va atrasado*', ...A, '');
  if (D.gv)
    L.push(
      '🙋 *Gestorías*',
      '📂 ' + D.P.length + ' abiertas' + (D.urg.length ? ' · 🔥 ' + D.urg.length + ' urgentes' : '') + ' · ✅ ' + D.res + ' resueltas',
      '',
    );
  const C = [];
  if (D.rv) C.push('👣 Recorridos: ' + D.done + ' de ' + DAYS.length);
  if (can('avance')) C.push('👍 A favor identificados: ' + fmt(D.fav) + ' de ' + fmt(D.meta) + ' por sumar');
  if (D.est) C.push('🧩 Estructura: ' + D.est[0] + ' de ' + D.est[1] + ' puestos');
  if (C.length) L.push('📈 *Cómo vamos*', ...C, '', '¡Vamos con todo! 💚🤍❤️');
  return L.join('\n').trim();
}
function dvBrief() {
  const box = $('mbox'),
    D = dvData(),
    u = curUser(),
    hr = new Date().getHours(),
    sal = hr < 12 ? '¡Buenos días' : hr < 19 ? '¡Buenas tardes' : '¡Buenas noches',
    pc = (a, b) => (b ? Math.min(100, Math.round((100 * a) / b)) : 0),
    km = (d) => (d.len / 1000).toFixed(1) + ' km';
  const row = (a, ic, col, t, s, r) =>
    '<button class="dvr" ' +
    a +
    ' style="--c:' +
    col +
    '"><i>' +
    svgIc(ic) +
    '</i><span><b>' +
    t +
    '</b>' +
    (s ? '<em>' + s + '</em>' : '') +
    '</span>' +
    (r || svgIc('chev')) +
    '</button>';
  const sd = (d) => fdate(d.fecha, { weekday: 'short', day: 'numeric', month: 'short' });
  const me = (q) => '<div class="dvme">' + q + '</div>',
    ans = (body) => '<div class="dvans"><span class="dvmini">' + DVSVG + '</span><div class="dvansb">' + body + '</div></div>';
  /* encabezado: Jorgito grande con su globo */
  let h =
    '<div class="dvhome dv2"><div class="dvhh"><div class="dvbig">' +
    DVSVG +
    '</div><div class="dvbub"><b>' +
    sal +
    (u ? ', ' + esc(u.n.split(' ')[0]) : '') +
    '!</b><p>' +
    dvSay(D) +
    '</p></div></div>';
  /* preguntas que se tocan */
  const Q = [['hoy', 'sun', '¿Qué hago hoy?']];
  if (D.rv || can('avance') || D.est) Q.push(['vamos', 'chart', '¿Cómo vamos?']);
  if (D.gv || D.late.length || D.fa.length || D.ck.length) Q.push(['urge', 'alert', '¿Qué urge?']);
  h +=
    '<div class="dvq" role="tablist">' +
    Q.map((q, i) => '<button role="tab" data-q="' + q[0] + '"' + (i ? '' : ' class="on" aria-selected="true"') + '>' + svgIc(q[1]) + q[2] + '</button>').join('') +
    (can('propuestas') ? '<button id="dvprop">' + svgIc('mega') + 'Propuestas</button>' : '') +
    '<button id="dvshare">' + svgIc('share') + 'Compartir</button></div>';
  h +=
    '<form class="dvask" id="dvask" autocomplete="off"><input id="dvin" type="text" enterkeyhint="send" placeholder="Pregúntale a Jorgito" aria-label="Pregúntale a Jorgito"><button type="submit" aria-label="Preguntar">' +
    svgIc('msg') +
    '</button></form><section class="dvsec" data-s="chat" hidden><div id="dvchat"></div></section>';

  /* ---- ¿Qué hago hoy? ---- */
  const rec = D.td
    .map((d) => {
      const ok = dd(d).done;
      return (
        '<button class="dvrt' +
        (ok ? ' ok' : '') +
        '" data-day="' +
        d.dia +
        '"><span class="dvth">' +
        vRuta(d, 66) +
        '<span class="dvtn">' +
        svgIc(d.turno === 'Mañana' ? 'sun' : 'sunset') +
        '</span></span><span class="dvrtx"><b>Recorrido de la ' +
        d.turno.toLowerCase() +
        '</b><em>' +
        km(d) +
        ' · secc. ' +
        esc(d.secs.slice(0, 4).map((s) => pad(s)).join(', ')) +
        '</em>' +
        (ok ? '<u class="dvok">' + svgIc('check') + ' Hecho</u>' : '<span class="dvgo"><i>Ver recorrido</i></span>') +
        '</span></button>'
      );
    })
    .join('');
  const evs = D.ev
    .map((e) => {
      const k = AGT[e.tp] || AGT.otr;
      return row(
        'data-ev="' + e.id + '"',
        k[0],
        k[1],
        esc(e.n || AGN[e.tp] || 'Evento'),
        (e.hi ? esc(e.hi) + (e.hf ? '–' + esc(e.hf) : '') + ' · ' : '') + esc(e.lug || AGN[e.tp] || ''),
      );
    })
    .join('');
  const R = [];
  if (D.rv) R.push(['av', D.done / DAYS.length, '#1a9d2b', D.done, 'de ' + DAYS.length, 'recorridos']);
  if (can('avance')) R.push(['av', D.meta ? D.fav / D.meta : 0, '#c8102e', pc(D.fav, D.meta) + '%', fmt(D.fav), 'votos a favor']);
  if (D.est) R.push(['est', D.est[1] ? D.est[0] / D.est[1] : 0, '#7b4fa0', pc(D.est[0], D.est[1]) + '%', D.est[0] + '/' + D.est[1], 'estructura']);
  const rings = R.length
    ? '<div class="dvrings">' + R.map((r) => '<button data-go="' + r[0] + '">' + vRing(r[1], r[2], r[3], r[4], 62) + '<span>' + r[5] + '</span></button>').join('') + '</div>'
    : '';
  h +=
    '<section class="dvsec" data-s="hoy">' +
    me('¿Qué hago hoy?') +
    ans(
      (rec || evs ? rec + evs : '<div class="dvnone">' + svgIc('check') + ' Hoy no hay recorrido ni eventos</div>') +
        (D.nD >= 0 ? '<div class="dvnd"><b>' + D.nD + '</b> días para el Día D</div>' : '') +
        rings,
    ) +
    '</section>';

  /* ---- ¿Qué urge? ---- */
  let U = '';
  if (D.gv) {
    const G = D.urg
      .slice()
      .sort((a, b) => (a.ts || 0) - (b.ts || 0))
      .concat(D.old)
      .slice(0, 6);
    if (G.length)
      U +=
        '<div class="dvcar">' +
        G.map((c) => {
          const a = D.age(c);
          return (
            '<button class="dvuc" data-pet="' +
            c.id +
            '" style="--c:' +
            catC(c.cat) +
            '"><span class="dvuci">' +
            svgIc(CATI[c.cat] || 'pin') +
            '</span><span class="dvucd">' +
            a +
            '<small>' +
            (a === 1 ? 'día' : 'días') +
            '</small></span><b>' +
            esc(c.cat || 'Gestoría') +
            (c.urg === 'urgente' ? ' · urgente' : '') +
            '</b><em>' +
            esc(String(c.t || '').slice(0, 60)) +
            '</em><em>' +
            (c.sec ? 'Secc. ' + pad(c.sec) + ' · ' : '') +
            esc(gCol(c)) +
            '</em></button>'
          );
        }).join('') +
        '</div>' +
        (D.P.length > G.length ? row('data-go="cap"', 'msg', '#5f6670', 'Ver las ' + D.P.length + ' abiertas', '') : '');
    else if (D.P.length) U += row('data-go="cap"', 'msg', '#f29900', D.P.length + ' abierta' + (D.P.length > 1 ? 's' : '') + ', ninguna urgente', 'Ver la lista');
  }
  const A = [];
  if (D.late.length) {
    D.late
      .slice(0, 2)
      .forEach((d) =>
        A.push(row('data-day="' + d.dia + '"', 'route', '#d93025', 'Recorrido del ' + sd(d) + ' · ' + d.turno.toLowerCase(), 'Secc. ' + esc(d.secs.map((s) => pad(s)).join(', ')))),
      );
    if (D.late.length > 2) A.push(row('data-go="av"', 'clock', '#d93025', 'Otros ' + (D.late.length - 2) + ' recorridos atrasados', 'Ver el avance completo'));
  }
  if (D.fa.length) A.push(row('data-go="fz"', 'receipt', '#d93025', 'Fiscalización: ' + D.fa.length + ' pendiente' + (D.fa.length > 1 ? 's' : ''), esc(D.fa[0].t)));
  if (D.ck.length)
    A.push(row('data-go="ddp"', 'ballot', '#d93025', 'Día D: ' + D.ck.length + ' paso' + (D.ck.length > 1 ? 's' : '') + ' vencido' + (D.ck.length > 1 ? 's' : ''), esc(D.ck[0][2])));
  if (U || A.length)
    h +=
      '<section class="dvsec" data-s="urge" hidden>' +
      me('¿Qué urge?') +
      ans((U ? '<h3 class="dvh3">Gestorías</h3>' + U : '') + (A.length ? '<h3 class="dvh3">Va atrasado</h3>' + A.join('') : '') || '<div class="dvnone">' + svgIc('check') + ' Nada urgente</div>') +
      '</section>';

  /* ---- ¿Cómo vamos? ---- */
  const dayOf = (ts) => new Date(ts).toDateString(),
    doneAt = DAYS.filter((d) => dd(d).done && dd(d).at).map((d) => dayOf(dd(d).at)),
    now0 = new Date(),
    mon = new Date(now0.getFullYear(), now0.getMonth(), now0.getDate() - ((now0.getDay() + 6) % 7));
  const wk = [];
  for (let i = 0; i < 7; i++) {
    const x = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + i);
    wk.push({ n: doneAt.filter((k) => k === x.toDateString()).length, fut: x > now0, l: 'LMMJVSD'[i] });
  }
  const wm = Math.max(2, ...wk.map((x) => x.n));
  let racha = 0;
  for (let i = 0; i < 60; i++) {
    const x = new Date(now0.getFullYear(), now0.getMonth(), now0.getDate() - i).toDateString();
    if (doneAt.includes(x)) racha++;
    else if (i > 0) break;
  }
  const quedan = DAYS.filter((d) => d.fecha >= D.t && !dd(d).done).length,
    diasRest = Math.max(1, Math.round((Date.parse('2027-06-02') - Date.parse(D.t)) / 864e5) + 1),
    porDia = Math.ceil((quedan + D.late.length) / diasRest);
  let V = '';
  if (D.rv) {
    V +=
      D.late.length
        ? '<button class="dvlate" data-go="av"><b>' +
          D.late.length +
          '</b><span><strong>recorrido' +
          (D.late.length > 1 ? 's atrasados' : ' atrasado') +
          '</strong>Para ponerte al día: ' +
          porDia +
          ' por día hasta el 2 de junio</span></button>'
        : '<div class="dvlate ok"><b>' + svgIc('check') + '</b><span><strong>Vamos al día</strong>' + D.done + ' de ' + DAYS.length + ' recorridos hechos</span></div>';
    V +=
      '<div class="dvwk"><b>Recorridos de esta semana</b><div class="dvbarsw">' +
      wk.map((x) => '<i class="' + (x.fut ? 'fut' : '') + '" style="height:' + (x.n ? Math.round((100 * x.n) / wm) : 4) + '%"></i>').join('') +
      '</div><div class="dvwkx">' +
      wk.map((x) => '<span>' + x.l + '</span>').join('') +
      '</div></div>';
    if (racha > 1)
      V +=
        '<div class="dvracha"><span>' +
        svgIc('flame') +
        '</span><b>' +
        racha +
        ' días seguidos en la calle</b></div>';
  }
  const B = [];
  if (D.rv) B.push(['av', 'Recorridos', D.done, DAYS.length, '#1a9d2b']);
  if (can('avance')) B.push(['av', 'A favor identificados', D.fav, D.meta, '#c8102e']);
  if (D.est) B.push(['est', 'Estructura cubierta', D.est[0], D.est[1], '#7b4fa0']);
  if (B.length)
    V +=
      '<div class="dvbars">' +
      B.map(
        (b) =>
          '<button data-go="' + b[0] + '"><span>' + b[1] + '</span><b>' + fmt(b[2]) + '<small> / ' + fmt(b[3]) + '</small></b><div class="obar"><i style="width:' + pc(b[2], b[3]) + '%;background:' + b[4] + '"></i></div></button>',
      ).join('') +
      '</div>';
  if (V) h += '<section class="dvsec" data-s="vamos" hidden>' + me('¿Cómo vamos?') + ans(V) + '</section>';
  h += '<button class="btn sec" id="dvclose">Cerrar</button></div>';
  box.innerHTML = h;
  box.scrollTop = 0;
  const go = (f) => {
    closeModal();
    f();
  };
  box
    .querySelectorAll('[data-day]')
    .forEach((b) => (b.onclick = () => go(() => openDay(DAYS.find((d) => String(d.dia) === b.dataset.day)))));
  box.querySelectorAll('[data-ev]').forEach(
    (b) =>
      (b.onclick = () => {
        const e = fzEvents().find((x) => String(x.id) === b.dataset.ev);
        if (e) {
          $('mbox').classList.remove('orgbox');
          agView(e);
        }
      }),
  );
  box.querySelectorAll('[data-pet]').forEach(
    (b) =>
      (b.onclick = () => {
        const c = S.caps.find((x) => x.id === b.dataset.pet);
        if (c) {
          $('mbox').classList.remove('orgbox');
          openPet(c);
        }
      }),
  );
  box.querySelectorAll('[data-go]').forEach(
    (b) =>
      (b.onclick = () => {
        const g = b.dataset.go;
        if (g === 'est') {
          openEst();
          return;
        }
        go(() => {
          if (g === 'fz') {
            openFis();
            return;
          }
          if (g === 'ddp') {
            ddv = 'prep';
            tab = 'dd';
          } else tab = g;
          render();
        });
      }),
  );
  $('dvshare').onclick = () => openLink('https://wa.me/?text=' + encodeURIComponent(dvText(dvData())));
  const pb = $('dvprop');
  if (pb)
    pb.onclick = () => {
      ov = { v: 'prop' };
      rBot();
    };
  $('dvclose').onclick = closeModal;
  const anim = (sec) => {
    if (RMO || !sec) return;
    sec.querySelectorAll('.dvme,.dvans,.dvrt,.dvr,.dvuc,.dvrings button,.dvlate,.dvwk,.dvracha,.dvbars button').forEach((b, i) => {
      b.style.animation = 'none';
      void b.offsetWidth;
      b.style.animation = 'lvIn .32s ease ' + (40 + i * 45) + 'ms both';
    });
  };
  box.querySelectorAll('.dvq [data-q]').forEach(
    (b) =>
      (b.onclick = () => {
        box.querySelectorAll('.dvq [data-q]').forEach((x) => {
          x.classList.toggle('on', x === b);
          x.setAttribute('aria-selected', x === b ? 'true' : 'false');
        });
        box.querySelectorAll('.dvsec').forEach((sec) => (sec.hidden = sec.dataset.s !== b.dataset.q));
        const sec = box.querySelector('.dvsec[data-s="' + b.dataset.q + '"]');
        anim(sec);
        try {
          if (typeof vLiven === 'function') vLiven(sec);
        } catch (e) {}
      }),
  );
  anim(box.querySelector('.dvsec:not([hidden])'));
  dvBadge();
  try {
    dvAskWire(box);
  } catch (e) {
    console.error(e);
  }
}
/* Jorgito ya solo tiene dos caras: el resumen y las propuestas */
function openBot(v) {
  if (v && /^(est|zona|sec|per|metas|bus)$/.test(v.v)) {
    openEst(v);
    return;
  }
  ov = v && /^prop/.test(v.v) && can('propuestas') ? v : { v: 'home' };
  const b = $('mbox');
  b._v = null;
  $('modal').style.display = 'flex';
  b.classList.add('orgbox');
  rBot();
  try {
    if (S.org.day !== todayIso()) {
      S.org.day = todayIso();
      S.org.seen = 1;
      save();
    }
  } catch (e) {}
}
function botHead(msg) {
  return '<div class="dvtop"><div class="dvhead"><div class="dvmini">' + DVSVG + '</div><div class="dvsay">' + msg + '</div></div></div>';
}
function rBot() {
  const box = $('mbox'),
    v = ov.v;
  if (!/^prop/.test(v)) {
    ov = { v: 'home' };
    dvBrief();
    try {
      dvMood();
    } catch (e) {
      console.error(e);
    }
    box._v = 'home';
    return;
  }
  let h = '';
  const back = (l) => '<button class="btn sec sm bk2" id="oback">' + svgIc('chev', 'flip') + ' ' + l + '</button>';
  if (v === 'prop') {
    h =
      botHead(
        'Estas son las <b>propuestas de Jorge</b> para el Santiago 2027. Toca una para ver el argumento completo y la frase para la puerta.',
      ) +
      back('Resumen') +
      S.props
        .map((pr, i) => {
          const st = propStats(pr);
          return (
            '<div class="card oprop" data-i="' +
            i +
            '" style="cursor:pointer"><div class="row" style="gap:10px;align-items:flex-start"><div style="font-size:30px;line-height:1">' +
            esc(pr.ico) +
            '</div><div style="flex:1"><b style="font-size:17px">' +
            esc(pr.t) +
            '</b><div class="mut" style="margin-top:3px">“' +
            esc(pr.f) +
            '”</div>' +
            (st.n
              ? '<div style="margin-top:4px;font-size:13px;font-weight:600;color:var(--acc)">' +
                st.n +
                ' gestoría' +
                (st.n > 1 ? 's' : '') +
                ' de este tema</div>'
              : '') +
            '</div>' +
            svgIc('chev') +
            '</div></div>'
          );
        })
        .join('') +
      '<div class="row"><button class="btn sec" id="opadd">' +
      svgIc('plus') +
      ' Agregar</button><button class="btn sec" id="opall">' +
      svgIc('share') +
      ' Compartir todas</button></div>';
  } else if (v === 'propd') {
    const pr = S.props[ov.i],
      st = propStats(pr);
    h =
      botHead(esc(pr.ico) + ' <b>' + esc(pr.t) + '</b>') +
      back('Propuestas') +
      '<div class="card" style="background:var(--accbg);border-color:transparent"><div class="mut" style="font-size:12px;font-weight:700">FRASE PARA LA PUERTA</div><div style="font-size:17px;font-weight:700;margin-top:3px">“' +
      esc(pr.f) +
      '”</div></div>' +
      '<h3>El problema</h3><p>' +
      esc(pr.p) +
      '</p><h3>Lo que propone</h3>' +
      pr.b
        .map(
          (x, k) =>
            '<div style="display:flex;flex-wrap:nowrap;gap:10px;align-items:flex-start;margin:8px 0"><b style="flex:none;margin-top:1px;width:24px;height:24px;border-radius:12px;background:var(--acc);color:var(--card);display:flex;align-items:center;justify-content:center;font-size:13px">' +
            (k + 1) +
            '</b><div style="flex:1;min-width:0">' +
            esc(x) +
            '</div></div>',
        )
        .join('') +
      '<h3>Cómo lo hará como presidente municipal</h3><p>' +
      esc(pr.c) +
      '</p>' +
      (st.n
        ? '<h3>Lo que dice la calle</h3><div class="card"><b>' +
          st.n +
          '</b> gestoría' +
          (st.n > 1 ? 's' : '') +
          ' registradas de este tema' +
          (st.top.length
            ? '<div class="mut">Secciones con más: ' + st.top.map((t) => pad(t[0]) + ' (' + t[1] + ')').join(', ') + '</div>'
            : '') +
          '</div>'
        : '') +
      '<div class="row"><a class="btn" style="background:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=' +
      encodeURIComponent(propText(pr)) +
      '">' +
      svgIc('share') +
      ' Compartir</a><button class="btn sec" id="opedit">Editar</button></div>';
  } else {
    const pr = ov.i == null ? { ico: '📌', t: '', f: '', p: '', b: ['', '', ''], c: '', cats: null } : S.props[ov.i];
    h =
      botHead(ov.i == null ? 'Nueva propuesta' : 'Editar propuesta') +
      back('Volver') +
      '<div class="row" style="gap:6px"><input id="pico" value="' +
      esc(pr.ico) +
      '" style="flex:none;width:60px;text-align:center;font-size:22px"><input id="pt" placeholder="Título" value="' +
      esc(pr.t) +
      '" style="flex:1"></div><textarea id="pf" rows="2" placeholder="Frase corta para la puerta">' +
      esc(pr.f) +
      '</textarea><textarea id="pp" rows="4" placeholder="El problema (con datos)">' +
      esc(pr.p) +
      '</textarea>' +
      [0, 1, 2]
        .map((k) => '<textarea id="pb' + k + '" rows="2" placeholder="Propuesta ' + (k + 1) + '">' + esc(pr.b[k] || '') + '</textarea>')
        .join('') +
      '<textarea id="pc" rows="3" placeholder="Cómo lo hará como presidente municipal">' +
      esc(pr.c) +
      '</textarea>' +
      '<button class="btn" id="psave">Guardar</button>' +
      (ov.i != null ? '<button class="btn sec" id="pdel" style="color:#b3261e">Borrar propuesta</button>' : '') +
      '<button class="btn sec" id="preset">Restaurar las 3 propuestas originales</button>';
  }
  box.innerHTML = h + '<button class="btn sec" id="obotclose" style="margin-top:14px">Cerrar</button>';
  box.scrollTop = 0;
  if (box._v !== v) {
    if (box._v) animIn(box, 'inF');
    box._v = v;
  }
  bindBot();
}
function bindBot() {
  const box = $('mbox'),
    q = (s, f) => box.querySelectorAll(s).forEach(f),
    on = (id, f) => {
      const e = $(id);
      if (e) e.onclick = f;
    },
    go = (o) => {
      ov = o;
      rBot();
    };
  on('obotclose', closeModal);
  on('oback', () => go(ov.back || (ov.v === 'prop' ? { v: 'home' } : { v: 'prop' })));
  q('.oprop', (e) => (e.onclick = () => go({ v: 'propd', i: +e.dataset.i, back: { v: 'prop' } })));
  on('opadd', () => go({ v: 'prope', i: null, back: { v: 'prop' } }));
  on('opall', () =>
    openLink(
      'https://wa.me/?text=' +
        encodeURIComponent('🇲🇽 *Propuestas de Jorge Espronceda · Santiago 2027*\n\n' + S.props.map(propText).join('\n\n———\n\n')),
    ),
  );
  on('opedit', () => go({ v: 'prope', i: ov.i, back: { v: 'propd', i: ov.i, back: { v: 'prop' } } }));
  on('psave', () => {
    const t = $('pt').value.trim();
    if (!t) {
      toast('Ponle título');
      return;
    }
    const o = {
      ico: $('pico').value.trim() || '📌',
      t,
      f: $('pf').value.trim(),
      p: $('pp').value.trim(),
      b: [0, 1, 2].map((k) => $('pb' + k).value.trim()).filter(Boolean),
      c: $('pc').value.trim(),
    };
    let i = ov.i;
    if (i == null) {
      o.id = 'p' + Date.now();
      o.cats = null;
      S.props.push(o);
      i = S.props.length - 1;
    } else Object.assign(S.props[i], o);
    save(true);
    toast('Propuesta guardada');
    go({ v: 'propd', i, back: { v: 'prop' } });
  });
  on('pdel', () => {
    if (!confirm('¿Borrar esta propuesta?')) return;
    S.props.splice(ov.i, 1);
    save(true);
    go({ v: 'prop' });
  });
  on('preset', () => {
    if (!confirm('¿Restaurar las 3 propuestas originales? Se pierden tus cambios.')) return;
    S.props = JSON.parse(JSON.stringify(PROP0));
    save(true);
    go({ v: 'prop' });
  });
}
/* globo y aviso sobre el botón de Jorgito */
function dvBadge() {
  const b = $('dvbot');
  if (!b) return;
  let g = $('dvbdg');
  if (!g) {
    g = document.createElement('i');
    g.id = 'dvbdg';
    b.appendChild(g);
  }
  let n = 0;
  try {
    n = dvData().att;
  } catch (e) {}
  g.textContent = n > 99 ? '99+' : n;
  g.hidden = !n;
}
(function () {
  const u = $('dvbub');
  if (!u) return;
  setTimeout(() => {
    try {
      dvBadge();
      if (S.org.bub === todayIso() || !S.me) return;
      S.org.bub = todayIso();
      const D = dvData(),
        p = [];
      const k = D.td.filter((d) => !dd(d).done).length;
      if (k) p.push(k + ' recorrido' + (k > 1 ? 's' : ''));
      if (D.ev.length) p.push(D.ev.length + ' evento' + (D.ev.length > 1 ? 's' : ''));
      if (D.urg.length) p.push(D.urg.length + ' urgente' + (D.urg.length > 1 ? 's' : ''));
      u.textContent = p.length ? 'Hoy: ' + p.join(' · ') : 'Toca para ver el resumen de hoy';
      u.style.display = 'block';
      setTimeout(() => {
        u.style.display = 'none';
      }, 6000);
    } catch (e) {}
  }, 1600);
})();
let dvT = 0;
