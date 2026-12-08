/* Pestaña Hoy y ficha de un recorrido: tarjetas del día, instrucciones, ruta a Google Maps, abrir y cerrar un recorrido. */

function diaD() {
  const n = daysTo(DIAD);
  if (n < 0) return '';
  return (
    '<div class="diad"><div class="k">DÍA D · JORNADA ELECTORAL</div><div class="v">' +
    (n === 0 ? '¡Hoy se vota!' : 'Faltan ' + n + ' día' + (n === 1 ? '' : 's')) +
    '</div><div>Domingo 6 de junio de 2027</div></div>'
  );
}
function vot(d) {
  return d.secs.reduce((a, s) => a + SB[s].delta, 0);
}
function mercCard(m) {
  return (
    '<div class="card" style="border:2px solid var(--org)"><div style="font-size:20px;font-weight:800">🛒 Domingo de mercadito</div><div class="mut">' +
    fdate(m.fecha, { weekday: 'long', day: 'numeric', month: 'long' }) +
    '</div><p>Sin recorrido casa por casa. Presencia en el mercado rodante de la zona de esta semana:</p>' +
    m.secs
      .filter((x) => SB[x])
      .map(
        (x, i) =>
          '<div><span class="sem" style="background:' + CAT[SB[x].cat].c + '"></span><b>' + pad(x) + '</b> ' + esc(m.cols[i]) + '</div>',
      )
      .join('') +
    '<p class="mut">Anuncia los recorridos de la semana y levanta gestorías con el botón ＋.</p><button class="btn sec" onclick="openCap()">＋ Registrar gestoría</button></div>'
  );
}
function listHtml(list) {
  return list
    .map((d) => {
      const o = dd(d);
      return (
        '<div class="item' +
        (o.done ? ' done' : '') +
        (cur === d ? ' sel' : '') +
        '" data-d="' +
        d.dia +
        '"><div class="chk">✓</div><div style="flex:1"><div class="t"><span class="sem" style="background:' +
        CM[d.f] +
        '"></span>' +
        fdate(d.fecha) +
        ' · ' +
        d.turno +
        '</div><div class="m">' +
        d.secs.map(pad).join(', ') +
        ' · ' +
        (d.len / 1000).toFixed(1) +
        ' km' +
        (o.sum ? ' · 👍 ' + o.sum.fav : '') +
        '</div></div></div>'
      );
    })
    .join('');
}
function bindList() {
  panel.querySelectorAll('.item[data-d],.go').forEach((e) => (e.onclick = () => openDay(DAYS.find((x) => x.dia == e.dataset.d))));
}
function briefing(d) {
  const o = dd(d),
    c = CM[d.f],
    tc = topCats(d.secs),
    pr = o.prog ? Math.round((100 * d.cum[Math.min(o.prog, d.cum.length - 1)]) / d.len) : 0;
  const ln = d.secs.reduce((a, s) => a + SB[s].ln, 0),
    tal = { fav: 0, ind: 0, con: 0, na: 0 };
  S.tally.filter((t) => d.secs.includes(t.sec)).forEach((t) => tal[t.r]++);
  const leaders = S.caps.filter((k) => k.k === 'Contacto' && d.secs.includes(k.sec));
  return (
    '<button class="back" id="bk">‹ Inicio</button><h1>' +
    fdate(d.fecha, { weekday: 'long', day: 'numeric', month: 'short' }) +
    ' · ' +
    d.turno +
    '</h1>' +
    '<div class="kpi"><div class="card"><div class="big">' +
    (d.len / 1000).toFixed(1) +
    '</div><div class="mut">km</div></div><div class="card"><div class="big">' +
    fmt(ln) +
    '</div><div class="mut">credenciales</div></div><div class="card"><div class="big">' +
    fmt(vot(d)) +
    '</div><div class="mut">votos por sumar</div></div></div>' +
    (pr
      ? '<div class="bar"><i style="width:' + pr + '%;background:var(--ok)"></i></div><div class="mut">' + pr + '% recorrido</div>'
      : '') +
    '<button class="btn" id="stb">' +
    (o.done ? '↻ Recorrer de nuevo' : pr ? '▶ Continuar recorrido' : '▶ Iniciar recorrido') +
    '</button>' +
    '<h2>Ficha de las secciones</h2>' +
    d.secs
      .map((s) => {
        const x = SB[s];
        const t = x.tot || 1;
        return (
          '<div class="card"><div class="row" style="justify-content:space-between"><b>' +
          pad(s) +
          ' · ' +
          esc(x.col.split(',')[0]) +
          '</b><span class="pill" style="background:' +
          CAT[x.cat].c +
          '">' +
          CAT[x.cat].n +
          '</span></div><div class="mut">' +
          esc(x.col) +
          '</div>' +
          '<div style="margin-top:6px">' +
          fmt(x.ln) +
          ' credenciales · meta <b>' +
          fmt(x.meta) +
          '</b> (faltan ' +
          fmt(x.delta) +
          ')</div><div class="res"><span style="width:' +
          (100 * x.fyc) / t +
          '%;background:#c8102e"></span><span style="width:' +
          (100 * x.mc) / t +
          '%;background:#f08a1d"></span><span style="width:' +
          (100 * x.mo) / t +
          '%;background:#8b1a3a"></span><span style="width:' +
          (100 * x.pt) / t +
          '%;background:#c62828"></span></div><div class="mut" style="font-size:12px">2024: PRI-PAN-PRD ' +
          Math.round((100 * x.fyc) / t) +
          '% · MC ' +
          Math.round((100 * x.mc) / t) +
          '% · Morena ' +
          Math.round((100 * x.mo) / t) +
          '% · PT ' +
          Math.round((100 * x.pt) / t) +
          '%</div></div>'
        );
      })
      .join('') +
    (tc.length
      ? '<h3>Lo que más piden aquí</h3>' +
        tc
          .slice(0, 4)
          .map(([k, n]) => PCAT[k] + ' ' + k + ' <b>' + n + '</b>')
          .join(' · ')
      : '') +
    (leaders.length
      ? '<h3>Contactos en la zona</h3>' +
        leaders
          .map(
            (k) =>
              '<div>🤝 <b>' +
              esc(k.nom || k.t.split(',')[0]) +
              '</b>' +
              (k.tel ? ' · <a href="tel:' + k.tel + '">' + k.tel + '</a>' : '') +
              '</div>',
          )
          .join('')
      : '') +
    (tal.fav + tal.ind + tal.con + tal.na
      ? '<h3>Ya registrado aquí</h3>👍 ' + tal.fav + ' · 🤔 ' + tal.ind + ' · 👎 ' + tal.con + ' · 🚪 ' + tal.na
      : '') +
    '<details><summary class="mut">Calles del recorrido (' +
    d.calles.length +
    ')</summary><div class="mut" style="margin-top:6px">' +
    esc(d.calles.join(', ')) +
    '</div></details>' +
    '<div class="row" style="margin-top:10px"><a class="btn sec" target="_blank" rel="noopener" href="' +
    gmUrl(d) +
    '">Google Maps</a><button class="btn sec" id="dn">' +
    (o.done ? '✓ Hecho' : 'Marcar hecho') +
    '</button></div>'
  );
}
function bindBrief() {
  $('bk').onclick = goHome;
  $('stb').onclick = () => startStreet(cur);
  $('dn').onclick = () => {
    const o = dd(cur);
    S.days[dk(cur)] = { ...o, done: !o.done, at: Date.now() };
    if (!o.done && typeof spark === 'function') spark();
    save();
    render();
  };
}
/* --- Hoy: recorridos como filas compactas, sin botón de prueba duplicado --- */
function dayCard(d) {
  const o = dd(d),
    pr = o.prog ? Math.round((100 * d.cum[Math.min(o.prog, d.cum.length - 1)]) / d.len) : 0;
  return (
    '<div class="drow go' +
    (o.done ? ' done' : '') +
    '" data-d="' +
    d.dia +
    '"><div class="dic">' +
    svgIc(d.turno === 'Mañana' ? 'sun' : 'sunset') +
    '</div><div class="dmid"><div class="dt">' +
    d.turno +
    '<span class="mut"> · ' +
    (d.len / 1000).toFixed(1) +
    ' km</span></div>' +
    '<div class="ds">' +
    d.secs.map((s) => '<span><i style="background:' + CAT[SB[s].cat].c + '"></i>' + pad(s) + '</span>').join('') +
    '<em>' +
    esc(SB[d.secs[0]].col.split(',')[0]) +
    (d.secs.length > 1 ? ' y más' : '') +
    '</em></div>' +
    (o.done
      ? '<div class="dok">' + svgIc('check') + ' Hecho' + (o.sum ? ' · ' + o.sum.doors + ' puertas' : '') + '</div>'
      : pr
        ? '<div class="bar"><i style="width:' + pr + '%;background:var(--ok)"></i></div>'
        : '') +
    '</div><div class="dgo">' +
    (o.done ? '' : pr ? 'Seguir' : 'Ver') +
    svgIc('chev') +
    '</div></div>'
  );
}
/* Google Maps: llevar al punto de inicio del recorrido (las rutas de varias paradas a pie no funcionan en la app de Maps) */
function gmUrl(d) {
  const p = d.coords[0];
  return 'https://www.google.com/maps/dir/?api=1&destination=' + p[1] + ',' + p[0];
}
/* Llevar el recorrido completo a Google Maps: por tramos de 10 puntos (lo máximo que acepta Maps), usando las vueltas de la ruta */
let gmOpened = {};
function gmTramos(d) {
  const M = maneuvers(d).map((m) => m.i);
  const idx = [0, ...M.filter((i) => i > 0 && i < d.coords.length - 1), d.coords.length - 1];
  const pts = idx.filter((v, k) => k === 0 || v !== idx[k - 1]);
  const T = [];
  for (let k = 0; k < pts.length - 1; k += 9) {
    T.push(pts.slice(k, Math.min(k + 10, pts.length)));
  }
  return T.map((seg) => {
    const P = seg.map((i) => d.coords[i]),
      ll = (p) => p[1].toFixed(6) + ',' + p[0].toFixed(6);
    const nm = (i) => NT[d.nm[i]] || '';
    return {
      url:
        'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin=' +
        ll(P[0]) +
        '&destination=' +
        ll(P[P.length - 1]) +
        (P.length > 2 ? '&waypoints=' + encodeURIComponent(P.slice(1, -1).map(ll).join('|')) : ''),
      from: nm(seg[0]) || nm(seg[1]),
      to: nm(seg[seg.length - 1]) || nm(seg[seg.length - 2]),
      km: (d.cum[seg[seg.length - 1]] - d.cum[seg[0]]) / 1000,
    };
  });
}
/* ---------- salir de un recorrido: volver a donde estabas o quitarlo del mapa ---------- */
let dayFrom = null;
function openDay(d) {
  if (!cur) dayFrom = { tab, sel, pop: !!sel && $('pop').style.display === 'block', v: { lon: view.lon, lat: view.lat, z: view.z } };
  /* parte 1 · viene de: base */
  parte1: {
    cur = d;
    sel = null;
    hl = null;
    $('pop').style.display = 'none';
    setFollow(false);
    fitBounds(d.coords, 0.12);
    tab = 'hoy';
    render();
  }
}
function dayBack() {
  const f = dayFrom;
  dayFrom = null;
  if (street.on) return;
  if (tab !== 'hoy') {
    cur = null;
    hl = null;
    render();
    reqDraw();
    return;
  }
  cur = null;
  hl = null;
  setFollow(false);
  if (f && f.pop && f.sel) {
    sel = f.sel;
    Object.assign(view, f.v);
    _auto = null;
    render();
    showPop(sel);
    reqDraw();
    return;
  }
  if (f && f.tab && f.tab !== 'hoy') {
    sel = null;
    $('pop').style.display = 'none';
    tab = f.tab;
    Object.assign(view, f.v);
    _auto = null;
    render();
    reqDraw();
    return;
  }
  goHome();
}
function rHoy() {
  /* parte 1 · viene de: base */
  parte1: {
    const t = todayIso();
    let h = '';
    const done = DAYS.filter((d) => dd(d).done).length;
    const first = DAYS[0].fecha,
      lastD = DAYS.at(-1).fecha;
    if (cur) {
      panel.innerHTML = briefing(cur);
      bindBrief();
      break parte1;
    }
    const nD = daysTo(DIAD);
    h +=
      '<div class="hstat">' +
      (nD >= 0 ? '<button class="pill pd" id="hdd">🗳 Día D' + (nD ? ' · ' + nD + ' días' : ' · ¡hoy!') + ' ›</button>' : '') +
      '<span class="pill">✅ ' +
      done +
      '/' +
      DAYS.length +
      ' recorridos</span></div>';
    const mt = MERC.find((m) => m.fecha === t),
      td = DAYS.filter((d) => d.fecha === t);
    if (t < first) {
      h +=
        '<h1>Arranque: ' +
        fdate(first, { weekday: 'long', day: 'numeric', month: 'long' }) +
        '</h1><p class="mut">Primer día de recorridos</p>';
      DAYS.filter((d) => d.cal === 1).forEach((d) => (h += dayCard(d)));
      h += '<button class="btn sec" onclick="startPractice()">🧪 Probar un recorrido aquí <span class="mut">(no cuenta)</span></button>';
    } else if (mt) {
      h += '<h1>Hoy</h1>' + mercCard(mt);
      const nx = DAYS.find((d) => d.fecha > t);
      if (nx) {
        h += '<h2>Siguiente: ' + fdate(nx.fecha, { weekday: 'long', day: 'numeric', month: 'long' }) + '</h2>';
        DAYS.filter((d) => d.cal === nx.cal).forEach((d) => (h += dayCard(d)));
      }
    } else if (td.length) {
      h +=
        '<h1>Hoy · Día ' +
        td[0].cal +
        ' de ' +
        NCAL +
        '</h1><div class="mut">' +
        fdate(t, { weekday: 'long', day: 'numeric', month: 'long' }) +
        '</div>';
      td.forEach((d) => (h += dayCard(d)));
    } else if (t > lastD)
      h +=
        '<h1>' +
        (t === DIAD ? 'Día D' : 'Cierre de campaña') +
        '</h1><p class="mut">' +
        (t === DIAD
          ? 'Jornada electoral: defensa del voto y representantes en las 75 casillas.'
          : 'Recorridos terminados el 2 de junio. Veda del 3 al 5 de junio; la elección es el domingo 6.') +
        '</p>';
    const late = DAYS.filter((d) => d.fecha < t && !dd(d).done);
    if (late.length && t >= first) h += '<h2 class="warn">Atrasados (' + late.length + ')</h2>' + listHtml(late.slice(0, 5));
    const urg = S.caps.filter((k) => k.urg === 'urgente' && k.st && k.st !== 'res').length;
    if (urg)
      h +=
        '<div class="card warnc" onclick="tab=\'cap\';capFilter=\'urg\';render()">🔥 ' +
        urg +
        ' gestoría' +
        (urg > 1 ? 's urgentes' : ' urgente') +
        ' sin resolver ›</div>';
    panel.innerHTML = h;
    bindList();
  }

  /* parte 2 · viene de: agenda y fiscalización */
  parte2: {
    if (cur) break parte2;
    const A = fzAlerts(),
      red = A.filter((a) => a.l === 'r');
    const hs = panel.querySelector('.hstat');
    if (A.length && hs)
      hs.insertAdjacentHTML(
        'beforeend',
        '<button class="pill fzhoy" style="' +
          (red.length ? 'background:#b3261e;color:#fff;border-color:#b3261e' : '') +
          '">📒 ' +
          A.length +
          ' pendiente' +
          (A.length > 1 ? 's' : '') +
          ' INE ›</button>',
      );
    const fh = panel.querySelector('.fzhoy');
    if (fh)
      fh.onclick = () => {
        const g = A[0].go.split(':');
        agSeg = g[0];
        if (g[1]) evFil = g[1];
        tab = 'cal';
        render();
      };
    const hd = $('hdd');
    if (hd)
      hd.onclick = () => {
        tab = 'dd';
        ddv = 'tab';
        render();
      };
  }

  /* parte 3 · viene de: listas compactas */
  parte3: {
    if (cur) break parte3;
    panel.querySelectorAll('button[onclick="startPractice()"]').forEach((b) => b.remove());
    const p = panel.querySelector('h1+p.mut');
    if (p && /Primer día/.test(p.textContent)) p.remove();
  }

  /* parte 4 · viene de: agenda por semana */
  parte4: {
    panel.querySelectorAll('a.btn').forEach((a) => {
      if (a.textContent.trim() === 'Google Maps') a.innerHTML = svgIc('map') + ' Cómo llegar al inicio';
    });
  }

  /* parte 5 · viene de: agenda de hoy y ruta por tramos */
  parte5: {
    if (cur) break parte5;
    const t = todayIso(),
      last = DAYS.at(-1).fecha;
    if (t > last) {
      const h = [...panel.querySelectorAll('h2')].find((e) => /Atrasados/.test(e.textContent));
      if (h) {
        let n = h.nextElementSibling;
        while (n && n.classList.contains('item')) {
          const x = n.nextElementSibling;
          n.remove();
          n = x;
        }
        h.remove();
      }
    }
    if (!can('agenda') && !can('recorridos')) break parte5;
    const E = fzEvents().filter((e) => e.f === t && e.tp !== 'rec' && e.tp !== 'merc' && e.est !== 'cancel');
    const nx = E.length ? null : fzEvents().find((e) => e.f > t && e.tp !== 'rec' && e.tp !== 'merc' && e.est !== 'cancel');
    if (!E.length && !nx) break parte5;
    const row = (e) => {
      const k = AGT[e.tp] || AGT.otr,
        m = agMaps(e);
      return (
        '<div class="hev" data-e="' +
        e.id +
        '" style="--c:' +
        k[1] +
        '"><b class="hevt">' +
        esc(e.hi || '') +
        '</b><div class="hevm"><b>' +
        esc(e.n || AGN[e.tp]) +
        '</b><span>' +
        esc(e.lug || '') +
        '</span></div>' +
        (m ? '<a href="' + m + '" target="_blank" rel="noopener" aria-label="Cómo llegar">' + svgIc('map') + '</a>' : '') +
        '</div>'
      );
    };
    const box = document.createElement('div');
    box.className = 'hevs';
    box.innerHTML =
      '<div class="hevh">' +
      svgIc('cal') +
      (E.length
        ? 'Agenda de hoy'
        : 'Próximo evento · ' +
          new Date(nx.f + 'T12:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' })) +
      '</div>' +
      (E.length ? E : [nx]).map(row).join('');
    const anchor = panel.querySelector('.drow') || panel.querySelector('h1');
    if (anchor) {
      (anchor.classList && anchor.classList.contains('drow') ? anchor : anchor.nextElementSibling || anchor).before(box);
    } else panel.appendChild(box);
    box.querySelectorAll('.hev').forEach(
      (el) =>
        (el.onclick = (ev) => {
          if (ev.target.closest('a')) return;
          const e = evGet(el.dataset.e);
          if (e) agView(e);
        }),
    );
  }

  /* parte 6 · viene de: agenda de hoy y ruta por tramos */
  parte6: {
    if (!cur || !panel.querySelector('#bk')) break parte6;
    const d = cur,
      T = gmTramos(d),
      key = dk(d);
    gmOpened[key] = gmOpened[key] || {};
    const a = [...panel.querySelectorAll('a.btn')].find((x) => /maps/.test(x.href));
    const box = document.createElement('div');
    box.className = 'gmbox';
    box.innerHTML =
      '<div class="gmh">' +
      svgIc('map') +
      '<div><b>Llevar el recorrido a Google Maps</b><div class="mut">Maps acepta hasta 10 puntos por ruta, así que va en ' +
      T.length +
      ' tramos. Abre el 1 y al terminarlo, el siguiente.</div></div></div>' +
      '<div class="gmt">' +
      T.map(
        (t, i) =>
          '<a href="' +
          t.url +
          '" target="_blank" rel="noopener" data-i="' +
          i +
          '" class="' +
          (gmOpened[key][i] ? 'ok' : '') +
          '"><b>' +
          (gmOpened[key][i] ? svgIc('check') : i + 1) +
          '</b><span>' +
          esc(t.from || 'Inicio') +
          (t.to && t.to !== t.from ? ' → ' + esc(t.to) : '') +
          '</span><em>' +
          t.km.toFixed(1) +
          ' km</em></a>',
      ).join('') +
      '</div>' +
      '<div class="mut gmn">Se abre en modo auto: Google Maps no permite rutas a pie con varias paradas. Caminando, usa el modo calle de la app.</div>';
    const anchor = a ? a.closest('.row') || a : panel.querySelector('details');
    if (anchor) anchor.after(box);
    else panel.appendChild(box);
    box.querySelectorAll('.gmt a').forEach((x) =>
      x.addEventListener('click', () => {
        gmOpened[key][x.dataset.i] = 1;
        x.classList.add('ok');
        x.querySelector('b').innerHTML = svgIc('check');
      }),
    );
  }

  /* parte 7 · viene de: saludo y animación */
  parte7: {
    if (cur) break parte7;
    const u = curUser(),
      hr = new Date().getHours(),
      sal = hr < 12 ? 'Buenos días' : hr < 19 ? 'Buenas tardes' : 'Buenas noches';
    const d = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' });
    const g = document.createElement('div');
    g.className = 'hgreet';
    g.innerHTML =
      '<b>' + sal + (u ? ', ' + esc(u.n.split(' ')[0]) : '') + '</b><span>' + d.charAt(0).toUpperCase() + d.slice(1) + '</span>';
    panel.prepend(g);
    const h1 = [...panel.querySelectorAll('h1')].find((e) => /^Hoy/.test(e.textContent));
    if (h1 && h1.nextElementSibling && h1.nextElementSibling.classList.contains('mut')) h1.nextElementSibling.remove();
  }
  /* parte 8 · viene de: mapa: volver y quitar recorrido */
  const b = panel.querySelector('#bk');
  if (!b || !cur) return;
  const f = dayFrom,
    lab =
      f && f.pop && f.sel
        ? 'Volver a la sección ' + pad(f.sel.s)
        : f && f.tab === 'cal'
          ? 'Volver a la agenda'
          : f && f.tab === 'av'
            ? 'Volver a Avance'
            : f && f.tab === 'cap'
              ? 'Volver a Gestorías'
              : f && f.tab === 'dd'
                ? 'Volver a Día D'
                : f && f.tab === 'mas'
                  ? 'Volver a Más'
                  : 'Volver al inicio';
  b.className = 'btn sec sm bk2';
  b.innerHTML = svgIc('chev', 'flip') + ' ' + lab;
  b.onclick = dayBack;
}
