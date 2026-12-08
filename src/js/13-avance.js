/* Pestaña Avance: veredicto, votos a favor, ritmo y dónde ir. */

function rAv() {
  const t = todayIso(),
    now = Date.now(),
    RT = S.tally.filter((x) => !x.test),
    P = S.caps.filter((k) => k.k === 'Petición' && !k.test);
  const done = DAYS.filter((d) => dd(d).done),
    hh = new Date().getHours() * 60 + new Date().getMinutes();
  const due = DAYS.filter((d) => d.fecha < t || (d.fecha === t && hh >= (d.turno === 'Mañana' ? 13 * 60 : 20 * 60))).length,
    diff = done.length - due;
  const secs = [...new Set(DAYS.flatMap((d) => d.secs))],
    meta = secs.reduce((a, s) => a + (SB[s].delta || 0), 0);
  const c = { fav: 0, ind: 0, con: 0, na: 0 };
  RT.forEach((x) => c[x.r]++);
  const doors = RT.length;
  const left = DAYS.length - done.length,
    perRec = done.length ? c.fav / done.length : 0,
    proj = Math.round(c.fav + perRec * left),
    nD = daysTo(DIAD);
  const visited = new Set([...DONESEC, ...(window.DONEPART || [])]);
  const pc = (a, b) => (b ? Math.min(100, Math.round((100 * a) / b)) : 0);
  let h = '<h1>Avance</h1>';
  /* 1. veredicto */
  const pre = t < DAYS[0].fecha,
    post = t > DAYS.at(-1).fecha;
  let vt, vc, vs;
  if (pre) {
    vt = 'Arranca el 5 de abril';
    vc = '#c8102e';
    vs = DAYS.length + ' recorridos planeados · meta de ' + fmt(meta) + ' votos por sumar';
  } else if (diff >= 0) {
    vt = post ? 'Campaña terminada' : 'Vamos al día';
    vc = '#1a9d2b';
    vs = done.length + ' de ' + DAYS.length + ' recorridos' + (diff > 0 ? ' · ' + diff + ' adelantados' : '');
  } else {
    vt = 'Vamos atrasados ' + -diff + ' recorrido' + (diff === -1 ? '' : 's');
    vc = '#d93025';
    vs = done.length + ' hechos de ' + due + ' que tocaban a la fecha';
  }
  h +=
    '<div class="avv" style="--c:' +
    vc +
    '"><div><b>' +
    vt +
    '</b><span>' +
    vs +
    '</span></div>' +
    (nD >= 0 ? '<em><b>' + nD + '</b>días al Día D</em>' : '') +
    '</div>';
  /* barra del plan: hecho / atrasado / por venir */
  h +=
    '<div class="avplan"><i style="width:' +
    pc(done.length, DAYS.length) +
    '%;background:#1a9d2b"></i><i style="width:' +
    pc(Math.max(0, due - done.length), DAYS.length) +
    '%;background:#d93025"></i></div><div class="avleg"><span><i style="background:#1a9d2b"></i>Hechos ' +
    done.length +
    '</span>' +
    (due > done.length ? '<span><i style="background:#d93025"></i>Atrasados ' + (due - done.length) + '</span>' : '') +
    '<span><i style="background:var(--line)"></i>Por venir ' +
    (DAYS.length - Math.max(due, done.length)) +
    '</span></div>';
  /* plan contra realidad: recorridos acumulados planeados y hechos */
  if (!pre) h += avBurn(t, due, done.length, nD);
  /* 2. votos */
  h +=
    '<h2>Votos a favor identificados</h2><div class="avbig"><b>' +
    fmt(c.fav) +
    '</b><span>de ' +
    fmt(meta) +
    ' por sumar · ' +
    pc(c.fav, meta) +
    '%</span></div><div class="avbar"><i style="width:' +
    pc(c.fav, meta) +
    '%"></i>' +
    (done.length && !post ? '<s style="left:' + pc(proj, meta) + '%"></s>' : '') +
    '</div>';
  if (done.length && !post)
    h +=
      '<div class="mut avnote">A este ritmo (' +
      perRec.toFixed(0) +
      ' a favor por recorrido) llegarías a <b>' +
      fmt(proj) +
      '</b> para el 2 de junio' +
      (proj < meta ? ', te faltarían ' + fmt(meta - proj) + '.' : '. ✓ Alcanza la meta.') +
      '</div>';
  if (doors)
    h +=
      '<div class="avt">' +
      Object.keys(TALLY)
        .map(
          (k) =>
            '<div style="--c:' +
            TALLY[k].c +
            '"><b>' +
            fmt(c[k]) +
            '</b><span>' +
            TALLY[k].n +
            '</span><i style="width:' +
            pc(c[k], doors) +
            '%"></i></div>',
        )
        .join('') +
      '</div><div class="mut avnote">' +
      fmt(doors) +
      ' puertas tocadas en ' +
      visited.size +
      ' de ' +
      secs.length +
      ' secciones</div>';
  /* 3. últimos 7 días */
  const days7 = [...Array(7)].map((_, i) => addD(t, i - 6)),
    byD = days7.map((f) => RT.filter((x) => new Date(x.ts).toISOString().slice(0, 10) === f || isoLocal(x.ts) === f).length),
    mx = Math.max(1, ...byD);
  if (!pre)
    h +=
      '<h2>Puertas por día <span class="mut">últimos 7 días</span></h2><div class="av7">' +
      days7
        .map((f, i) => {
          const d = new Date(f + 'T12:00');
          return (
            '<div><span class="v">' +
            (byD[i] || '') +
            '</span><i style="height:' +
            Math.max(3, Math.round((70 * byD[i]) / mx)) +
            'px"></i><em>' +
            d.toLocaleDateString('es-MX', { weekday: 'short' }).replace('.', '').slice(0, 2) +
            '</em></div>'
          );
        })
        .join('') +
      '</div>';
  /* 4. a dónde ir: secciones con más votos por sumar aún sin visitar */
  const todo = secs
    .filter((s) => !visited.has(s))
    .sort((a, b) => (SB[b].delta || 0) - (SB[a].delta || 0))
    .slice(0, 5);
  if (todo.length)
    h +=
      '<h2>Dónde rinde más ir <span class="mut">sin visitar, más votos por sumar</span></h2>' +
      avMapa(visited, todo) +
      todo
        .map((s, i) => {
          const nx = DAYS.find((d) => d.secs.includes(s) && !dd(d).done);
          return (
            '<div class="srow avs" data-s="' +
            s +
            '"><span><span class="avn">' +
            (i + 1) +
            '</span><b>' +
            pad(s) +
            '</b> ' +
            esc((SB[s].col || '').split(',')[0]) +
            '</span><span><b>' +
            fmt(SB[s].delta) +
            '</b> <em>' +
            (nx ? fdate(nx.fecha, { day: 'numeric', month: 'short' }) : 'sin fecha') +
            '</em></span></div>'
          );
        })
        .join('');
  const best = secs
    .map((s) => ({ s, st: secStats(s) }))
    .filter((r) => r.st.doors)
    .sort((a, b) => b.st.fav / (SB[b.s].delta || 1) - a.st.fav / (SB[a.s].delta || 1))
    .slice(0, 5);
  if (best.length)
    h +=
      '<h2>Secciones con mejor avance</h2>' +
      best
        .map((r) => {
          const p = pc(r.st.fav, SB[r.s].delta);
          return (
            '<div class="srow avs" data-s="' +
            r.s +
            '"><span><b>' +
            pad(r.s) +
            '</b> ' +
            esc((SB[r.s].col || '').split(',')[0]) +
            '</span><span>' +
            r.st.fav +
            '/' +
            SB[r.s].delta +
            '</span></div><div class="bar"><i style="width:' +
            p +
            '%;background:var(--ok)"></i></div>'
          );
        })
        .join('');
  /* 5. gestorías: cumplimiento y responsables */
  if (P.length) {
    const res = P.filter((k) => k.st === 'res'),
      open = P.filter((k) => k.st !== 'res'),
      old = open.filter((k) => now - k.ts > 7 * 864e5);
    const tms = res
      .map((k) => {
        const e =
          (k.seg || []).filter((s) => s.tipo === 'et' && ETST[s.et] === 'res').slice(-1)[0] ||
          (k.hist || []).filter((x) => x.st === 'res').slice(-1)[0];
        return e ? (e.ts - k.ts) / 864e5 : null;
      })
      .filter((x) => x != null && x >= 0);
    const avg = tms.length ? tms.reduce((a, b) => a + b, 0) / tms.length : null;
    h +=
      '<h2>Gestorías</h2><div class="avk"><div><b style="color:#1a9d2b">' +
      pc(res.length, P.length) +
      '%</b><span>resueltas</span></div><div><b>' +
      (avg == null ? '—' : avg < 1 ? '<1' : avg.toFixed(1)) +
      '</b><span>días en resolver</span></div><div><b style="color:' +
      (old.length ? '#d93025' : 'inherit') +
      '">' +
      old.length +
      '</b><span>abiertas +7 días</span></div></div>';
    const R = {};
    P.forEach((k) => {
      const n = k.resp || (k.st === 'res' ? '—' : 'Sin asignar');
      R[n] = R[n] || { o: 0, r: 0 };
      k.st === 'res' ? R[n].r++ : R[n].o++;
    });
    const rows = Object.entries(R)
      .filter(([n]) => n !== '—')
      .sort((a, b) => b[1].o - a[1].o);
    if (rows.length)
      h +=
        '<div class="avr"><div class="avrh"><span>Quién las atiende</span><span>pend.</span><span>resueltas</span></div>' +
        rows
          .map(
            ([n, v]) =>
              '<div><span class="' +
              (n === 'Sin asignar' ? 'warn' : '') +
              '">' +
              esc(n) +
              '</span><b class="' +
              (v.o ? 'o' : '') +
              '">' +
              v.o +
              '</b><b>' +
              v.r +
              '</b></div>',
          )
          .join('') +
        '</div>';
    const m = {};
    P.forEach((k) => (m[k.cat] = (m[k.cat] || 0) + 1));
    const E = Object.entries(m).sort((a, b) => b[1] - a[1]),
      mm = E[0][1];
    h +=
      '<h2>Qué pide la gente</h2><div class="pgrid">' +
      E.map(
        ([k, v]) =>
          '<div><span>' +
          svgIc(CATI[k] || 'pin') +
          esc(k) +
          '</span><b>' +
          v +
          '</b><i style="width:' +
          Math.round((100 * v) / mm) +
          '%"></i></div>',
      ).join('') +
      '</div>';
  } else h += '<h2>Gestorías</h2><p class="mut">Aún no hay gestorías.</p>';
  panel.innerHTML = h;
  panel.querySelectorAll('.avs').forEach(
    (e) =>
      (e.onclick = () => {
        const x = SB[e.dataset.s];
        sel = x;
        fitBounds(x.rings[0], 0.3);
        showPop(x);
        try {
          __sheet('mid');
        } catch (_) {}
      }),
  );
}

/* gráfica de recorridos acumulados: raya gris lo planeado, verde lo hecho */
function avBurn(t, due, done, nD) {
  const ds = [...new Set(DAYS.map((d) => d.fecha))].sort(),
    T0 = Date.parse(ds[0]),
    T1 = Date.parse(ds.at(-1)),
    W = 360,
    H = 140,
    X = (f) => 14 + ((W - 26) * (Date.parse(f) - T0)) / Math.max(1, T1 - T0),
    Y = (v) => H - 20 - ((H - 32) * v) / DAYS.length;
  let cum = 0,
    plan = '';
  ds.forEach((f) => {
    cum += DAYS.filter((d) => d.fecha === f).length;
    plan += (plan ? 'L' : 'M') + X(f).toFixed(1) + ' ' + Y(cum).toFixed(1);
  });
  /* lo hecho, por la fecha en que se marcó (o la del plan si no hay) */
  const at = DAYS.filter((d) => dd(d).done).map((d) => (dd(d).at ? isoLocal(dd(d).at) : d.fecha)),
    tt = t > ds.at(-1) ? ds.at(-1) : t < ds[0] ? ds[0] : t;
  let real = 'M' + X(ds[0]).toFixed(1) + ' ' + Y(0).toFixed(1),
    cr = 0;
  ds.filter((f) => f <= tt).forEach((f) => {
    cr = at.filter((a) => a <= f).length;
    real += 'L' + X(f).toFixed(1) + ' ' + Y(cr).toFixed(1);
  });
  cr = at.length;
  const xt = X(tt),
    gap = due - done;
  return (
    '<div class="card avburn"><b>Plan contra realidad</b><div class="mut">Raya gris: lo planeado · verde: lo hecho</div><svg viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" role="img" aria-label="' +
    done +
    ' recorridos hechos de ' +
    due +
    ' que tocaban"><line x1="14" y1="' +
    Y(0) +
    '" x2="' +
    (W - 12) +
    '" y2="' +
    Y(0) +
    '" stroke="var(--line)"/><path d="' +
    plan +
    '" fill="none" stroke="var(--mut)" stroke-width="2" stroke-dasharray="5 5"/><path class="avreal" d="' +
    real +
    '" fill="none" stroke="#1a9d2b" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><line x1="' +
    xt +
    '" y1="8" x2="' +
    xt +
    '" y2="' +
    Y(0) +
    '" stroke="#d93025" stroke-width="2"/><text x="' +
    (xt + 5) +
    '" y="18" font-size="11" font-weight="700" fill="#d93025">hoy</text><circle cx="' +
    xt +
    '" cy="' +
    Y(due) +
    '" r="5" fill="var(--card)" stroke="var(--mut)" stroke-width="2"/><circle cx="' +
    xt +
    '" cy="' +
    Y(cr) +
    '" r="6" fill="#1a9d2b" stroke="var(--card)" stroke-width="2"/><text x="14" y="' +
    (H - 4) +
    '" font-size="11" fill="var(--mut)">' +
    fdate(ds[0], { day: 'numeric', month: 'short' }) +
    '</text><text x="' +
    (W - 12) +
    '" y="' +
    (H - 4) +
    '" font-size="11" fill="var(--mut)" text-anchor="end">' +
    fdate(ds.at(-1), { day: 'numeric', month: 'short' }) +
    '</text></svg><div class="avbn"><div><b style="color:#1a9d2b">' +
    done +
    '</b>hechos</div><div><b>' +
    due +
    '</b>tocaban a hoy</div><div><b style="color:' +
    (gap > 0 ? '#d93025' : '#1a9d2b') +
    '">' +
    Math.abs(gap) +
    '</b>' +
    (gap > 0 ? 'atrasados' : 'adelantados') +
    '</div>' +
    (nD >= 0 ? '<div><b>' + nD + '</b>días al Día D</div>' : '') +
    '</div></div>'
  );
}
/* mapa del municipio: verde lo recorrido, números donde rinde más ir */
function avMapa(visited, todo) {
  const G = vProj(360, 8);
  let h = '<div class="card avmapa"><svg viewBox="0 0 360 ' + G.h + '" role="img" aria-label="Mapa de secciones recorridas y siguientes">';
  Object.keys(SB).forEach((s) => {
    h += '<path d="' + G.path(SB[s].rings[0]) + '" fill="' + (visited.has(+s) ? '#1a9d2b99' : 'var(--avm,#e3e7ec)') + '" stroke="var(--card)" stroke-width="1"/>';
  });
  todo.forEach((s, i) => {
    const R = SB[s].rings[0];
    let cx = 0,
      cy = 0;
    R.forEach(([a, b]) => {
      const q = G.P(a, b);
      cx += q[0];
      cy += q[1];
    });
    cx /= R.length;
    cy /= R.length;
    h +=
      '<circle cx="' +
      cx.toFixed(1) +
      '" cy="' +
      cy.toFixed(1) +
      '" r="11" fill="#c8102e" stroke="#fff" stroke-width="2.5"/><text x="' +
      cx.toFixed(1) +
      '" y="' +
      (cy + 4).toFixed(1) +
      '" font-size="12" font-weight="800" fill="#fff" text-anchor="middle">' +
      (i + 1) +
      '</text>';
  });
  return h + '</svg><div class="vzleg"><span><i style="background:#1a9d2b99"></i>Recorrida</span><span><i style="background:#c8102e;border-radius:50%"></i>Siguientes con más votos por sumar</span></div></div>';
}
