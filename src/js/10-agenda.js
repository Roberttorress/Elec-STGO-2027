/* Agenda: semana, eventos del día, ver y editar un evento. */

/* --- Agenda: un renglón por día (mañana y tarde juntos) --- */
function rCal() {
  const done = DAYS.filter((d) => dd(d).done).length,
    t = todayIso();
  let h =
    diaD() +
    '<h1>Calendario</h1><div class="agsum"><div class="bar"><i style="width:' +
    Math.round((100 * done) / DAYS.length) +
    '%"></i></div><span><b>' +
    done +
    '</b>/' +
    DAYS.length +
    ' recorridos · ' +
    NCAL +
    ' días · ' +
    MERC.length +
    ' mercaditos</span></div>';
  const byDate = {};
  DAYS.forEach((d) => (byDate[d.fecha] = byDate[d.fecha] || []).push(d));
  const dates = Object.keys(byDate).sort();
  const row = (f) => {
    const L = byDate[f],
      dt = new Date(f + 'T12:00'),
      all = L.every((d) => dd(d).done);
    return (
      '<div class="arow' +
      (f === t ? ' today' : '') +
      (all ? ' alldone' : '') +
      '"><div class="adate"><span>' +
      dt.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '') +
      '</span><b>' +
      dt.getDate() +
      '</b></div><div class="aturns">' +
      L.map((d) => {
        const o = dd(d);
        return (
          '<button class="tchip go' +
          (o.done ? ' done' : '') +
          '" data-d="' +
          d.dia +
          '">' +
          svgIc(o.done ? 'check' : d.turno === 'Mañana' ? 'sun' : 'sunset') +
          '<span>' +
          d.secs.map(pad).join(' · ') +
          '</span><em>' +
          (d.len / 1000).toFixed(1) +
          ' km</em></button>'
        );
      }).join('') +
      '</div></div>'
    );
  };
  const merc = (m) => {
    const dt = new Date(m.fecha + 'T12:00');
    return (
      '<div class="arow merc"><div class="adate"><span>dom</span><b>' +
      dt.getDate() +
      '</b></div><div class="aturns"><div class="tchip mchip">' +
      svgIc('cart') +
      '<span>Mercadito · ' +
      esc(m.cols.slice(0, 2).join(', ')) +
      '</span></div></div></div>'
    );
  };
  const pre = dates.filter((f) => f < MERC[0].fecha);
  if (pre.length) h += '<h2>Primera semana <span class="mut">abril</span></h2>' + pre.map(row).join('');
  MERC.forEach((m, i) => {
    const nx = MERC[i + 1] ? MERC[i + 1].fecha : '9999';
    const ds = dates.filter((f) => f > m.fecha && f < nx);
    h += '<h2>Semana del ' + fdate(m.fecha, { day: 'numeric', month: 'long' }) + '</h2>' + merc(m) + ds.map(row).join('');
  });
  h +=
    '<h2>Cierre</h2><div class="arow"><div class="adate"><span>3–5</span><b>jun</b></div><div class="aturns"><div class="tchip mchip">' +
    svgIc('pause') +
    '<span>Veda electoral · sin actos de campaña</span></div></div></div><div class="arow dday"><div class="adate"><span>dom</span><b>6</b></div><div class="aturns"><div class="tchip mchip">' +
    svgIc('vote') +
    '<span><b>Día D</b> · defensa del voto en las casillas</span></div></div></div>';
  panel.innerHTML = h;
  bindList();
  const td = panel.querySelector('.arow.today');
  if (td && tab === 'cal') setTimeout(() => td.scrollIntoView({ block: 'center' }), 60);
}
let agDay = null;
const AGT = {
  rec: ['walk', '#009a44'],
  merc: ['cart', '#009a44'],
  reu: ['home', '#c8102e'],
  mit: ['mega', '#c8102e'],
  pri: ['handshake', '#c8102e'],
  med: ['mic', '#7b4fa0'],
  deb: ['scale', '#7b4fa0'],
  cie: ['star', '#ce1126'],
  otr: ['pin', '#5f6670'],
};
const AGN = {
  rec: 'Recorrido',
  merc: 'Mercadito',
  reu: 'Reunión vecinal',
  mit: 'Mitin o evento',
  pri: 'Reunión privada',
  med: 'Entrevista o medios',
  deb: 'Debate',
  cie: 'Cierre de campaña',
  otr: 'Evento',
};
function agItems(f) {
  return fzEvents().filter((e) => e.f === f && !e.del);
}
function agPlace(e) {
  if (e.tp === 'rec') {
    const d = DAYS.find((x) => 'r' + x.dia === e.id);
    if (d) return [...new Set(d.secs.map((s) => (SB[s].col || '').split(',')[0].trim()))].slice(0, 3).join(', ');
  }
  return e.lug || '';
}
function agMaps(e) {
  if (e.tp === 'rec') {
    const d = DAYS.find((x) => 'r' + x.dia === e.id);
    if (d) return gmUrl(d);
  }
  if (e.lat && e.lon) return 'https://www.google.com/maps/dir/?api=1&destination=' + e.lat + ',' + e.lon;
  if (e.lug) return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(e.lug + ', Santiago, N.L.');
  if (e.sec && SB[e.sec]) {
    const R = SB[e.sec].rings[0],
      c = R.reduce((a, q) => [a[0] + q[0] / R.length, a[1] + q[1] / R.length], [0, 0]);
    return 'https://www.google.com/maps/dir/?api=1&destination=' + c[1] + ',' + c[0];
  }
  return '';
}
function agMonday(f) {
  const d = new Date(f + 'T12:00');
  return addD(f, -((d.getDay() + 6) % 7));
}
function agRender() {
  const t = todayIso();
  if (!agDay) agDay = t;
  const mon = agMonday(agDay),
    wk = [...Array(7)].map((_, i) => addD(mon, i)),
    edit = can('agenda');
  const md = new Date(agDay + 'T12:00'),
    mes = md.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });
  let h =
    '<div class="agh"><h1>Agenda</h1><div class="aghb">' +
    (agDay !== t ? '<button id="aghoy">Hoy</button>' : '') +
    (edit ? '<button id="agadd" class="pr">' + svgIc('plus') + ' Evento</button>' : '') +
    '</div></div>' +
    '<div class="agm"><button id="agprev" aria-label="Semana anterior">' +
    svgIc('chev') +
    '</button><b>' +
    mes.charAt(0).toUpperCase() +
    mes.slice(1) +
    '</b><button id="agnext" aria-label="Semana siguiente">' +
    svgIc('chev') +
    '</button></div>' +
    '<div class="agw" id="agw">' +
    wk
      .map((f) => {
        const d = new Date(f + 'T12:00'),
          L = agItems(f),
          sp = f === DIAD ? 'dd' : f >= '2027-06-03' && f < '2027-06-06' ? 'veda' : '';
        return (
          '<button data-f="' +
          f +
          '" class="' +
          (f === agDay ? 'on ' : '') +
          (f === t ? 'today ' : '') +
          sp +
          '"><span>' +
          d.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '').slice(0, 3) +
          '</span><b>' +
          d.getDate() +
          '</b><i>' +
          (sp === 'dd'
            ? '<em style="background:#ce1126"></em>'
            : L.slice(0, 4)
                .map((e) => '<em style="background:' + (AGT[e.tp] || AGT.otr)[1] + '"></em>')
                .join('')) +
          '</i></button>'
        );
      })
      .join('') +
    '</div>';
  const L = agItems(agDay),
    dl = md.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  h +=
    '<div class="agday"><b>' +
    dl.charAt(0).toUpperCase() +
    dl.slice(1) +
    '</b><span class="mut">' +
    (L.length ? L.length + (L.length === 1 ? ' actividad' : ' actividades') : '') +
    '</span></div>';
  if (agDay === DIAD)
    h +=
      '<div class="agban dd">' +
      svgIc('vote') +
      '<div><b>Día D · jornada electoral</b><div>Instalación 7:30 · votación 8:00 a 18:00 · actas al cierre</div></div></div>';
  else if (agDay >= '2027-06-03' && agDay < DIAD)
    h +=
      '<div class="agban veda">' + svgIc('pause') + '<div><b>Veda electoral</b><div>Sin actos de campaña ni propaganda</div></div></div>';
  const agItem = (e, st, nar) => {
        const k = AGT[e.tp] || AGT.otr,
          d = e.tp === 'rec' ? DAYS.find((x) => 'r' + x.dia === e.id) : null,
          done = d ? dd(d).done : e.est === 'hecho',
          canc = e.est === 'cancel',
          pl = agPlace(e);
        return (
          '<div class="agi' +
          (nar ? ' nar' : '') +
          (done ? ' done' : '') +
          (canc ? ' canc' : '') +
          '" data-e="' +
          e.id +
          '" style="--c:' +
          (d ? (d.turno === 'Mañana' ? '#e8a200' : '#d9541e') : k[1]) +
          (st || '') +
          '">' +
          (d ? '<span class="agth">' + vRuta(d, 50) + '</span>' : '')+'<div class="agt"><b>' +
          esc(e.hi || '') +
          '</b><span>' +
          esc(e.hf || '') +
          '</span></div><div class="agc"><div class="agc1"><i>' +
          svgIc(done ? 'check' : k[0]) +
          '</i><div><b>' +
          esc(e.tp === 'rec' ? 'Recorrido ' + (e.n.includes('Mañana') ? 'de la mañana' : 'de la tarde') : e.n || AGN[e.tp]) +
          '</b><div class="mut">' +
          (st && e.hi ? '<span class="agtm">' + esc(e.hi) + (e.hf ? '–' + esc(e.hf) : '') + '</span>' : '') +
          esc(pl) +
          (d ? ' · ' + (d.len / 1000).toFixed(1) + ' km' : '') +
          '</div>' +
          (canc ? '<div class="agst">Cancelado</div>' : done ? '<div class="agst ok">Hecho</div>' : '') +
          '</div></div>' +
          (canc
            ? ''
            : '<div class="aga">' +
              (d ? '<button data-go="' + d.dia + '">' + svgIc('route') + ' Ver recorrido</button>' : '') +
              (agMaps(e) ? '<a href="' + agMaps(e) + '" target="_blank" rel="noopener">' + svgIc('map') + ' Cómo llegar</a>' : '') +
              '</div>') +
          '</div></div>'
        );
  };
  /* resumen del día */
  if (L.length) {
    const R = L.map((e) => (e.tp === 'rec' ? DAYS.find((x) => 'r' + x.dia === e.id) : null)).filter(Boolean),
      km = R.reduce((a, d) => a + d.len, 0) / 1000,
      ns = new Set(R.flatMap((d) => d.secs)).size,
      ne = L.length - R.length;
    h +=
      '<div class="agsum">' +
      (R.length ? '<div><b>' + R.length + '</b>' + (R.length === 1 ? 'recorrido' : 'recorridos') + '</div><div><b>' + km.toFixed(1) + ' km</b>a pie</div><div><b>' + ns + '</b>secciones</div>' : '') +
      (ne ? '<div><b>' + ne + '</b>' + (ne === 1 ? 'evento' : 'eventos') + '</div>' : '') +
      '</div>';
  }
  /* línea de tiempo: cada actividad ocupa el alto de lo que dura */
  const hm = (x) => {
    const m = String(x || '').match(/^(\d{1,2}):(\d{2})/);
    return m ? +m[1] + +m[2] / 60 : null;
  };
  const T = L.map((e) => {
      const a0 = hm(e.hi);
      let a1 = hm(e.hf);
      if (a0 != null && (a1 == null || a1 <= a0)) a1 = a0 + 1;
      return { e, a0, a1 };
    }),
    timed = T.filter((x) => x.a0 != null).sort((x, y) => x.a0 - y.a0),
    loose = T.filter((x) => x.a0 == null);
  if (loose.length) h += '<div class="agtl">' + loose.map((x) => agItem(x.e)).join('') + '</div>';
  if (timed.length) {
    const PX = 58,
      h0 = Math.min(8, Math.floor(timed[0].a0)),
      h1 = Math.max(21, Math.ceil(Math.max(...timed.map((x) => x.a1)))),
      Y = (v) => (v - h0) * PX;
    /* columnas cuando dos actividades se enciman */
    const cols = [];
    let grp = [],
      gEnd = -1;
    const flush = () => {
      const n = Math.max(...grp.map((x) => x.col)) + 1;
      grp.forEach((x) => (x.n = n));
      grp = [];
    };
    timed.forEach((x) => {
      if (x.a0 >= gEnd && grp.length) {
        flush();
        cols.length = 0;
      }
      let c = cols.findIndex((end) => end <= x.a0);
      if (c < 0) c = cols.length;
      cols[c] = x.a1;
      x.col = c;
      grp.push(x);
      gEnd = Math.max(gEnd, x.a1);
    });
    if (grp.length) flush();
    let rail = '';
    for (let hh = h0; hh <= h1; hh++) rail += '<span class="agh0" style="top:' + Y(hh) + 'px">' + String(hh).padStart(2, '0') + ':00</span><i class="agh1" style="top:' + Y(hh) + 'px"></i>';
    const nowH = agDay === t ? new Date().getHours() + new Date().getMinutes() / 60 : null;
    h +=
      '<div class="agtl2" style="height:' +
      (Y(h1) + 8) +
      'px">' +
      rail +
      timed
        .map((x) =>
          agItem(
            x.e,
            ';top:' +
              (Y(x.a0) + 2) +
              'px;height:' +
              Math.max(PX - 4, (x.a1 - x.a0) * PX - 4) +
              'px;left:calc(' +
              (100 * x.col) / x.n +
              '% + 8px);width:calc(' +
              100 / x.n +
              '% - 10px)',
            x.n > 1,
          ),
        )
        .join('') +
      (nowH != null && nowH >= h0 && nowH <= h1
        ? '<div class="agnow" style="top:' + Y(nowH) + 'px"><span>Ahora ' + new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit', hour12: false }) + '</span></div>'
        : '') +
      '</div>';
  }
  if (!L.length)
    h +=
      '<div class="agempty">' +
      svgIc('cal') +
      '<div>Nada agendado este día' +
      (edit ? '<button id="agadd2">' + svgIc('plus') + ' Agregar evento</button>' : '') +
      '</div></div>';
  const nx = fzEvents()
    .filter((e) => e.f > agDay && e.est !== 'cancel')
    .slice(0, 3);
  if (nx.length)
    h +=
      '<h2>Lo que sigue</h2>' +
      nx
        .map((e) => {
          const k = AGT[e.tp] || AGT.otr,
            d = new Date(e.f + 'T12:00');
          return (
            '<button class="agnx" data-f="' +
            e.f +
            '" style="--c:' +
            k[1] +
            '"><span class="agnd"><b>' +
            d.getDate() +
            '</b>' +
            d.toLocaleDateString('es-MX', { month: 'short' }).replace('.', '') +
            '</span><span class="agnt"><b>' +
            esc(e.tp === 'rec' ? 'Recorrido · ' + (e.n.includes('Mañana') ? 'mañana' : 'tarde') : e.n || AGN[e.tp]) +
            '</b><em>' +
            esc((e.hi || '') + ' · ' + agPlace(e)) +
            '</em></span>' +
            svgIc('chev') +
            '</button>'
          );
        })
        .join('');
  panel.innerHTML = h;
  const go = (f) => {
    agDay = f;
    agRender();
  };
  panel.querySelectorAll('#agw [data-f],.agnx').forEach((b) => (b.onclick = () => go(b.dataset.f)));
  $('agprev').onclick = () => go(addD(agDay, -7));
  $('agnext').onclick = () => go(addD(agDay, 7));
  if ($('aghoy')) $('aghoy').onclick = () => go(t);
  [$('agadd'), $('agadd2')].forEach((b) => {
    if (b) b.onclick = () => agEdit(null);
  });
  panel.querySelectorAll('[data-go]').forEach(
    (b) =>
      (b.onclick = (ev) => {
        ev.stopPropagation();
        openDay(DAYS.find((x) => x.dia == b.dataset.go));
      }),
  );
  panel.querySelectorAll('.aga a').forEach((a) => (a.onclick = (ev) => ev.stopPropagation()));
  panel.querySelectorAll('.agi').forEach(
    (el) =>
      (el.onclick = () => {
        const e = evGet(el.dataset.e);
        if (!e) return;
        if (e.tp === 'rec') {
          const d = DAYS.find((x) => 'r' + x.dia === e.id);
          if (d) openDay(d);
        } else agView(e);
      }),
  );
  /* deslizar la semana */
  const w = $('agw');
  let x0 = null;
  w.addEventListener(
    'touchstart',
    (ev) => {
      x0 = ev.touches[0].clientX;
    },
    { passive: true },
  );
  w.addEventListener(
    'touchend',
    (ev) => {
      if (x0 == null) return;
      const dx = ev.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 50) go(addD(agDay, dx < 0 ? 7 : -7));
    },
    { passive: true },
  );
}
/* ficha de evento (lo que necesita el chofer: hora, lugar y cómo llegar) */
function agView(e) {
  const k = AGT[e.tp] || AGT.otr,
    m = agMaps(e),
    d = new Date(e.f + 'T12:00').toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
  $('mbox').innerHTML =
    '<div class="agv"><div class="agvh" style="--c:' +
    k[1] +
    '"><i>' +
    svgIc(k[0]) +
    '</i><div><div class="mut">' +
    AGN[e.tp] +
    '</div><h2>' +
    esc(e.n || AGN[e.tp]) +
    '</h2></div></div>' +
    '<div class="agvr">' +
    svgIc('clock') +
    '<div><b>' +
    d.charAt(0).toUpperCase() +
    d.slice(1) +
    '</b><div>' +
    esc(e.hi || '') +
    (e.hf ? ' a ' + esc(e.hf) : '') +
    '</div></div></div>' +
    '<div class="agvr">' +
    svgIc('mappin') +
    '<div><b>' +
    esc(e.lug || 'Lugar por confirmar') +
    '</b>' +
    (e.sec ? '<div class="mut">Sección ' + pad(e.sec) + '</div>' : '') +
    '</div></div>' +
    (e.resp
      ? '<div class="agvr">' + svgIc('user') + '<div><b>' + esc(e.resp) + '</b><div class="mut">Contacto del evento</div></div></div>'
      : '') +
    (e.nt ? '<div class="agvr">' + svgIc('pencil') + '<div>' + esc(e.nt) + '</div></div>' : '') +
    (e.est === 'cancel' ? '<div class="sgalert">' + svgIc('ban') + ' Evento cancelado</div>' : '') +
    (m
      ? '<a class="btn" target="_blank" rel="noopener" href="' +
        m +
        '" style="display:flex;align-items:center;justify-content:center;gap:8px">' +
        svgIc('map') +
        ' Cómo llegar</a>'
      : '') +
    '<div class="row" style="gap:8px;margin-top:8px">' +
    (can('agenda') ? '<button class="btn sec" id="agved">' + svgIc('pencil') + ' Editar</button>' : '') +
    (fzBoss() ? '<button class="btn sec" id="agvfz">' + svgIc('receipt') + ' Fiscalización</button>' : '') +
    '</div><button class="btn sec" id="agvx">Cerrar</button></div>';
  $('modal').style.display = 'flex';
  $('mbox').scrollTop = 0;
  $('agvx').onclick = closeModal;
  if ($('agved')) $('agved').onclick = () => agEdit(e);
  if ($('agvfz')) $('agvfz').onclick = () => evOpen(e.id);
}
/* editor sencillo (sin datos de fiscalización) */
function agEdit(e0) {
  const nuevo = !e0,
    e = e0
      ? Object.assign({}, e0)
      : {
          id: 'e' + Date.now(),
          tp: 'reu',
          n: '',
          f: agDay || todayIso(),
          hi: '18:00',
          hf: '19:30',
          lug: '',
          sec: '',
          pub: 1,
          on: 0,
          est: 'prog',
        };
  const tps = Object.keys(AGN).filter((k) => k !== 'rec' && k !== 'merc');
  $('mbox').innerHTML =
    '<div class="agv"><h2 style="margin:0 0 10px">' +
    (nuevo ? 'Nuevo evento' : 'Editar evento') +
    '</h2>' +
    (e.auto ? '<p class="mut">Viene del plan de recorridos: puedes ajustar hora y lugar.</p>' : '') +
    '<label class="agf">Qué es<input id="ae_n" value="' +
    esc(e.n) +
    '" placeholder="Ej. Reunión con vecinos de El Barro"></label>' +
    (e.auto
      ? ''
      : '<label class="agf">Tipo<select id="ae_tp">' +
        tps.map((k) => '<option value="' + k + '"' + (k === e.tp ? ' selected' : '') + '>' + AGN[k] + '</option>').join('') +
        '</select></label>') +
    '<div class="agf2"><label class="agf">Día<input type="date" id="ae_f" value="' +
    e.f +
    '"></label><label class="agf">Inicia<input type="time" id="ae_hi" value="' +
    esc(e.hi || '') +
    '"></label><label class="agf">Termina<input type="time" id="ae_hf" value="' +
    esc(e.hf || '') +
    '"></label></div>' +
    '<label class="agf">Lugar (dirección)<input id="ae_lug" value="' +
    esc(e.lug || '') +
    '" placeholder="Calle, número y colonia"></label>' +
    '<label class="agf">Contacto en el lugar<input id="ae_resp" value="' +
    esc(e.resp || '') +
    '" placeholder="Nombre y teléfono"></label>' +
    '<label class="agf">Notas<textarea id="ae_nt" rows="2" placeholder="Qué llevar, quién recibe…">' +
    esc(e.nt || '') +
    '</textarea></label>' +
    '<label class="sw"><input type="checkbox" id="ae_c" ' +
    (e.est === 'cancel' ? 'checked' : '') +
    '> Cancelado</label>' +
    '<div class="row" style="gap:8px;margin-top:10px"><button class="btn sec" id="ae_x">Cancelar</button><button class="btn" id="ae_ok">Guardar</button></div>' +
    (!nuevo && !e.auto && can('borrar') ? '<button class="sglink warn" id="ae_del" style="color:#d93025">Borrar evento</button>' : '') +
    '</div>';
  $('modal').style.display = 'flex';
  $('mbox').scrollTop = 0;
  $('ae_x').onclick = closeModal;
  $('ae_ok').onclick = () => {
    const v = (id) => ($(id) ? $(id).value.trim() : '');
    e.n = v('ae_n');
    if (!e.n && !e.auto) {
      toast('Escribe qué es');
      $('ae_n').focus();
      return;
    }
    if ($('ae_tp')) e.tp = v('ae_tp');
    e.f = v('ae_f') || e.f;
    e.hi = v('ae_hi');
    e.hf = v('ae_hf');
    e.lug = v('ae_lug');
    e.resp = v('ae_resp');
    e.nt = v('ae_nt');
    e.est = $('ae_c').checked ? 'cancel' : e.est === 'cancel' ? 'prog' : e.est;
    evSet(e);
    save(true);
    closeModal();
    agDay = e.f;
    toast('Evento guardado');
    if (tab === 'cal') render();
  };
  if ($('ae_del'))
    $('ae_del').onclick = () => {
      if (!confirm('¿Borrar este evento?')) return;
      delete S.fz.ev[e.id];
      save(true);
      closeModal();
      render();
    };
}
