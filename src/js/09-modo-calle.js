/* Modo calle: seguir el recorrido con GPS, voz, conteo de puertas y cierre del recorrido. */

const street = { on: false, d: null, i: 0, man: [], next: null, said: -1, t0: 0, sec: null, near: new Set(), off: false };
function maneuvers(d) {
  const C = d.coords,
    N = d.nm,
    out = [];
  const brg = (i) => (Math.atan2((C[i + 1][0] - C[i][0]) * KX, (C[i + 1][1] - C[i][1]) * KY) * 180) / Math.PI;
  for (let j = 1; j < C.length - 1; j++) {
    if (d.cum[j + 1] - d.cum[j] < 4) continue;
    let i = j - 1;
    while (i > 0 && d.cum[i + 1] - d.cum[i] < 4) i--;
    let a = brg(j) - brg(i);
    a = ((a + 540) % 360) - 180;
    const nc = N[j] !== N[i] && NT[N[j]];
    let t = null;
    if (Math.abs(a) > 150) t = 'u';
    else if (a > 35) t = 'r';
    else if (a < -35) t = 'l';
    else if (nc) t = 's';
    if (t) out.push({ i: j, t, name: NT[N[j]] || '' });
  }
  return out.filter((m, k) => k === 0 || d.cum[m.i] - d.cum[out[k - 1].i] > 8 || m.t !== out[k - 1].t);
}
const TXT = { r: 'Gira a la derecha', l: 'Gira a la izquierda', u: 'Da vuelta en U', s: 'Sigue derecho' },
  ICO = { r: '↱', l: '↰', u: '⤸', s: '↑' };
function startPractice() {
  const c = me ? [me.lon, me.lat] : [view.lon, view.lat];
  startStreet({
    dia: 0,
    cal: 0,
    turno: 'Prueba',
    f: 1,
    secs: [],
    fecha: todayIso(),
    coords: [c, [c[0] + 1e-6, c[1]]],
    nm: [0],
    calles: [],
    test: true,
    cum: [0, 0],
    len: 1,
  });
}
function startStreet(d) {
  cur = d;
  Object.assign(street, {
    km: 0,
    lastP: null,
    endAsk: false,
    on: true,
    d,
    i: d.test ? 0 : dd(d).prog || 0,
    man: maneuvers(d),
    next: null,
    said: -1,
    t0: Date.now(),
    sec: null,
    near: new Set(),
    off: false,
    tal: { fav: 0, ind: 0, con: 0, na: 0 },
    caps: 0,
    urg: 0,
    start: S.tally.length,
  });
  document.body.classList.add('street');
  setFollow(true);
  resize();
  view.z = 17.5;
  if (d.coords[street.i]) {
    view.lon = d.coords[street.i][0];
    view.lat = d.coords[street.i][1];
  }
  gpsOn(() => {
    view.lon = me.lon;
    view.lat = me.lat;
    reqDraw();
  });
  wake(true);
  updStreet();
  renderTallyBar();
  reqDraw();
}
function updStreet() {
  const d = street.d;
  if (!d) return;
  if (d.test) {
    $('nav').innerHTML =
      '<div class="navrow"><div class="navico">🧪</div><div style="flex:1;min-width:0"><div class="navmain">Recorrido de prueba</div><div class="navsub">Camina libre y prueba los botones' +
      (street.sec ? ' · secc. ' + pad(street.sec.s) : '') +
      '</div></div></div>';
    $('navp').innerHTML =
      '<div class="row" style="justify-content:space-between;font-size:14px"><span>🚶 ' +
      (street.km / 1000).toFixed(2) +
      ' km caminados</span><span>⏱ ' +
      mins(Date.now() - street.t0) +
      '</span></div>';
    return;
  }
  const i = street.i;
  street.next = street.man.find((m) => m.i > i) || null;
  const nx = street.next;
  const done = d.cum[Math.min(i, d.cum.length - 1)],
    left = (d.len - done) / 1000,
    pct = Math.round((100 * done) / d.len);
  const nm = NT[d.nm[Math.min(i, d.nm.length - 1)]] || '(calle sin nombre)';
  let dist = null;
  if (nx) {
    dist = d.cum[nx.i] - done;
    if (me) {
      const p = [me.lon, me.lat];
      dist = Math.max(0, dist - segDist(p, d.coords[i], d.coords[i + 1])[1] * (d.cum[i + 1] - d.cum[i]));
    }
  }
  $('nav').innerHTML = street.off
    ? '<div class="navoff">Fuera de ruta' +
      (me && d.coords[i] ? ' · estás a ' + Math.round(metros(me, { lon: d.coords[i][0], lat: d.coords[i][1] }) / 10) * 10 + ' m' : '') +
      '<small>Sigue la línea punteada hasta el tramo grueso</small></div>'
    : '<div class="navrow"><div class="navico">' +
      (nx ? ICO[nx.t] : '🏁') +
      '</div><div style="flex:1;min-width:0"><div class="navmain">' +
      (nx
        ? (dist != null ? Math.round(dist / 5) * 5 + ' m · ' : '') +
          TXT[nx.t] +
          (nx.name && nx.t !== 'u' ? ' en <b>' + esc(nx.name) + '</b>' : '')
        : 'Llegando al final del recorrido') +
      '</div><div class="navsub">Vas en: ' +
      esc(nm) +
      '</div></div></div>';
  $('navp').innerHTML =
    '<div class="bar"><i style="width:' +
    pct +
    '%;background:var(--ok)"></i></div><div class="row" style="justify-content:space-between;font-size:13px"><span>' +
    pct +
    '% · faltan ' +
    left.toFixed(1) +
    ' km</span><span>⏱ ' +
    mins(Date.now() - street.t0) +
    '</span></div>';
  if (S.prefs.voice && nx && dist != null && dist < 35 && street.said !== nx.i) {
    street.said = nx.i;
    speak(TXT[nx.t] + (nx.name && nx.t !== 'u' ? ' en ' + nx.name : ''));
  }
  if (nx === null && pct >= 97 && !street.endAsk) {
    street.endAsk = true;
    toast('🏁 Recorrido completo. Toca Terminar para enviar el reporte', 8000);
  }
}
const mins = (ms) => {
  const m = Math.round(ms / 6e4);
  return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0');
};
function speak(t) {
  try {
    const u = new SpeechSynthesisUtterance(t);
    u.lang = 'es-MX';
    u.rate = 1.05;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  } catch (e) {}
}
function renderTallyBar() {
  const t = street.tal;
  $('tbar').innerHTML =
    Object.keys(TALLY)
      .map(
        (k) =>
          '<button class="tb" data-r="' +
          k +
          '" style="--c:' +
          TALLY[k].c +
          '"><span class="e">' +
          TALLY[k].e +
          '</span><span class="n">' +
          t[k] +
          '</span><span class="l">' +
          TALLY[k].n +
          '</span></button>',
      )
      .join('') + '<button class="tb und" id="und"><span class="e">↶</span><span class="l">Deshacer</span></button>';
  $('tbar')
    .querySelectorAll('.tb[data-r]')
    .forEach((b) => (b.onclick = () => tally(b.dataset.r)));
  $('und').onclick = undo;
}
function tally(r) {
  const s = me ? secAt(me.lon, me.lat) : null;
  S.tally.push({
    r,
    ts: Date.now(),
    lon: me ? +me.lon.toFixed(5) : null,
    lat: me ? +me.lat.toFixed(5) : null,
    sec: s ? s.s : street.d ? street.d.secs[0] : null,
    d: street.d ? street.d.dia : null,
    test: street.d && street.d.test ? 1 : 0,
  });
  street.tal[r]++;
  save();
  renderTallyBar();
  flash(TALLY[r].c);
  if (navigator.vibrate) navigator.vibrate(30);
}
function undo() {
  if (S.tally.length <= street.start) {
    toast('Nada que deshacer');
    return;
  }
  const t = S.tally.pop();
  street.tal[t.r]--;
  save();
  renderTallyBar();
  toast('Deshecho: ' + TALLY[t.r].e + ' ' + TALLY[t.r].n);
}
function flash(c) {
  const f = $('flash');
  f.style.background = c;
  f.style.opacity = 0.35;
  setTimeout(() => (f.style.opacity = 0), 180);
}
$('send').onclick = () => endStreet();
$('sexit').onclick = () => {
  if (confirm('¿Salir del modo calle? El avance queda guardado.')) leaveStreet();
};
$('sfab').onclick = () => openCap();
$('scon').onclick = () => openCap('Contacto');
$('svoice').onclick = () => {
  S.prefs.voice = !S.prefs.voice;
  save();
  $('svoice').textContent = S.prefs.voice ? '🔊' : '🔇';
  toast(S.prefs.voice ? 'Voz activada' : 'Voz desactivada');
};
function leaveStreet() {
  street.on = false;
  gpsOff();
  if (street.d && street.d.test) cur = null;
  document.body.classList.remove('street');
  wake(false);
  setFollow(false);
  resize();
  render();
}
function endStreet() {
  if (street.d && street.d.test) return endPractice();
  const d = street.d,
    o = dd(d),
    t = street.tal,
    doors = t.fav + t.ind + t.con + t.na,
    pct = Math.round((100 * d.cum[Math.min(street.i, d.cum.length - 1)]) / d.len);
  const caps = S.caps.filter((k) => k.ts >= street.t0),
    pets = caps.filter((k) => k.k === 'Petición'),
    cats = {};
  pets.forEach((k) => (cats[k.cat] = (cats[k.cat] || 0) + 1));
  const sum = {
    doors,
    fav: t.fav,
    ind: t.ind,
    con: t.con,
    na: t.na,
    pets: pets.length,
    cons: caps.filter((k) => k.k === 'Contacto').length,
    km: +(d.cum[Math.min(street.i, d.cum.length - 1)] / 1000).toFixed(1),
    pct,
    min: Math.round((Date.now() - street.t0) / 6e4),
  };
  const rep =
    '📍 Recorrido ' +
    fdate(d.fecha, { weekday: 'short', day: 'numeric', month: 'short' }) +
    ' · ' +
    d.turno +
    '\nSecciones: ' +
    d.secs.map(pad).join(', ') +
    '\n⏱ ' +
    mins(Date.now() - street.t0) +
    ' · 🚶 ' +
    sum.km +
    ' km (' +
    pct +
    '% de la ruta)\n🚪 Puertas: ' +
    doors +
    ' · 👍 ' +
    t.fav +
    ' · 🤔 ' +
    t.ind +
    ' · 👎 ' +
    t.con +
    ' · 🚫 ' +
    t.na +
    '\n🙋 Gestorías: ' +
    pets.length +
    (pets.length
      ? ' (' +
        Object.entries(cats)
          .map(([k, n]) => k + ' ' + n)
          .join(', ') +
        ')'
      : '') +
    '\n🤝 Contactos: ' +
    sum.cons;
  $('mbox').innerHTML =
    '<h2 style="margin-top:0">🏁 Fin del recorrido</h2><div class="kpi"><div class="card"><div class="big">' +
    doors +
    '</div><div class="mut">puertas</div></div><div class="card"><div class="big" style="color:var(--ok)">' +
    t.fav +
    '</div><div class="mut">a favor</div></div><div class="card"><div class="big">' +
    pct +
    '%</div><div class="mut">ruta</div></div></div><pre class="rep">' +
    esc(rep) +
    '</pre>' +
    '<a class="btn" style="background:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=' +
    encodeURIComponent(rep) +
    '">💬 Enviar reporte por WhatsApp</a><label class="sw"><input type="checkbox" id="mdone" ' +
    (pct >= 85 ? 'checked' : '') +
    '> Marcar recorrido como hecho</label><div class="row"><button class="btn sec" id="mback">Seguir caminando</button><button class="btn" id="mok">Terminar</button></div>';
  $('modal').style.display = 'flex';
  $('mback').onclick = () => closeModal();
  $('mok').onclick = () => {
    const was = dd(d).done;
    S.days[dk(d)] = { ...dd(d), done: $('mdone').checked || o.done, at: Date.now(), sum };
    if (!was && S.days[dk(d)].done && typeof spark === 'function') spark();
    save(true);
    closeModal();
    leaveStreet();
  };
}
function endPractice() {
  const t = street.tal,
    doors = t.fav + t.ind + t.con + t.na,
    caps = S.caps.filter((k) => k.ts >= street.t0),
    pets = caps.filter((k) => k.k === 'Petición');
  const rep =
    '🧪 RECORRIDO DE PRUEBA · ' +
    fdate(todayIso(), { weekday: 'short', day: 'numeric', month: 'short' }) +
    '\n⏱ ' +
    mins(Date.now() - street.t0) +
    ' · 🚶 ' +
    (street.km / 1000).toFixed(2) +
    ' km\n🚪 Puertas: ' +
    doors +
    ' · 👍 ' +
    t.fav +
    ' · 🤔 ' +
    t.ind +
    ' · 👎 ' +
    t.con +
    ' · 🚫 ' +
    t.na +
    '\n🙋 Gestorías: ' +
    pets.length +
    ' · 🤝 Contactos: ' +
    caps.filter((k) => k.k === 'Contacto').length;
  $('mbox').innerHTML =
    '<h2 style="margin-top:0">🧪 Fin de la prueba</h2><pre class="rep">' +
    esc(rep) +
    '</pre><a class="btn" style="background:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=' +
    encodeURIComponent(rep) +
    '">💬 Enviar reporte de prueba</a><p class="mut">Lo registrado en la prueba queda marcado 🧪 y no cuenta en Avance. Bórralo en Más cuando quieras.</p><div class="row"><button class="btn sec" id="mback">Seguir probando</button><button class="btn" id="mok">Terminar</button></div>';
  $('modal').style.display = 'flex';
  $('mback').onclick = () => closeModal();
  $('mok').onclick = () => {
    closeModal();
    leaveStreet();
    goHome();
  };
}
/* km caminados también en recorridos reales (antes solo contaba en la práctica) */
function onFix() {
  const d = street.d;
  if (d && !d.test && me && me.acc < 40) {
    const p = [me.lon, me.lat];
    if (street.lastP) {
      const g = dm(street.lastP, p);
      if (g > 3 && g < 200) street.km += g;
    }
    street.lastP = p;
  }
  /* parte 1 · viene de: base */
  parte1: {
    const d = street.d,
      C = d.coords,
      p = [me.lon, me.lat];
    if (d.test) {
      if (me.acc < 40) {
        if (street.lastP) {
          const g = dm(street.lastP, p);
          if (g > 3 && g < 200) street.km += g;
        }
        street.lastP = p;
      }
    } else {
      let best = 1e9,
        bi = street.i;
      const lo = Math.max(0, street.i - 25),
        hi = Math.min(C.length - 2, street.i + 250);
      for (let k = lo; k <= hi; k++) {
        const r = segDist(p, C[k], C[k + 1]);
        if (r[0] < best) {
          best = r[0];
          bi = k;
        }
      }
      if (best > 70) {
        let gb = 1e9,
          gi = bi;
        for (let k = 0; k < C.length - 1; k++) {
          const r = segDist(p, C[k], C[k + 1]);
          if (r[0] < gb) {
            gb = r[0];
            gi = k;
          }
        }
        if (gb < 40) {
          best = gb;
          bi = gi;
        }
      }
      street.off = best > 45 && me.acc < 40;
      if (!street.off) {
        street.i = bi;
        const o = dd(d);
        if (bi > (o.prog || 0)) {
          S.days[dk(d)] = { ...o, prog: bi };
          save();
        }
      }
    }
    const s = secAt(me.lon, me.lat);
    if (s && s !== street.sec) {
      if (street.sec)
        toast('📍 Entraste a la <b>sección ' + pad(s.s) + '</b> · ' + CAT[s.cat].n + ' · faltan ' + fmt(s.delta) + ' votos', 5000);
      street.sec = s;
    }
    S.caps.forEach((k) => {
      if (k.k === 'Petición' && k.st !== 'res' && k.lon && !street.near.has(k.id) && dm(p, [k.lon, k.lat]) < 40) {
        street.near.add(k.id);
        toast(
          '🙋 Gestoría ' +
            (k.st === 'gest' ? 'en proceso' : 'pendiente') +
            ' aquí: ' +
            PCAT[k.cat] +
            ' ' +
            k.cat +
            (k.nom ? ' · ' + esc(k.nom) : '') +
            ' ›',
          7000,
          () => openPet(k),
        );
      }
    });
    stat('GPS ±' + Math.round(me.acc) + ' m' + (s ? ' · secc. ' + pad(s.s) : ''), true);
    updStreet();
  }
}
