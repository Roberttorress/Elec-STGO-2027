/* Gestorías: captura rápida, ubicación, lista con filtros, seguimiento en 3 estados, evidencias y mensajes. */

let cap = null,
  capPh = [];
function grab() {
  const q = $;
  if (q('c_col') || q('c_colx')) {
    const sv = q('c_col') ? q('c_col').value : '__otra';
    cap.col = sv === '__otra' ? (q('c_colx') ? q('c_colx').value.trim() : '') : sv;
  }
  if (q('c_txt')) cap.t = q('c_txt').value;
  if (q('c_nom')) cap.nom = q('c_nom').value;
  if (q('c_tel')) cap.tel = q('c_tel').value;
  if (q('c_dir')) cap.dir = q('c_dir').value;
  if (q('c_ok')) cap.ok = q('c_ok').checked;
}
function th() {
  const t = $('c_th');
  if (!t) return;
  t.innerHTML = '';
  capPh.forEach((b) => {
    const im = document.createElement('img');
    im.className = 'thumb';
    im.src = URL.createObjectURL(b);
    t.appendChild(im);
  });
}
function dictate() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) {
    toast('Usa el micrófono 🎤 del teclado para dictar');
    $('c_txt').focus();
    return;
  }
  const r = new SR();
  r.lang = 'es-MX';
  const b = $('c_mic');
  b.textContent = '🎤 Escuchando…';
  r.onresult = (e) => {
    const t = $('c_txt');
    t.value = (t.value ? t.value + ' ' : '') + e.results[0][0].transcript;
  };
  r.onend = r.onerror = () => {
    b.textContent = '🎤 Dictar';
  };
  try {
    r.start();
  } catch (e) {}
}
async function guardarCaptura() {
  grab();
  if (cap.k === 'Petición' && !cap.cat) {
    toast('Elige qué piden');
    return;
  }
  if (!cap.t && !cap.nom) {
    $('c_txt').focus();
    return;
  }
  if (cap.tel && !cap.ok && !confirm('No marcaste el permiso de contacto. ¿Guardar sin teléfono?')) return;
  if (cap.tel && !cap.ok) cap.tel = '';
  const s = me ? secAt(me.lon, me.lat) : null,
    id = 'c' + Date.now();
  const rec = {
    id,
    test: street.on && street.d && street.d.test ? 1 : 0,
    k: cap.k,
    t: cap.t,
    ts: Date.now(),
    lon: me ? +me.lon.toFixed(5) : null,
    lat: me ? +me.lat.toFixed(5) : null,
    sec: s ? s.s : street.d ? street.d.secs[0] : null,
    d: street.on ? street.d.dia : null,
    photos: capPh.length,
    nom: cap.nom,
    tel: cap.tel.replace(/\D/g, ''),
    dir: cap.dir,
    ok: cap.ok,
  };
  if (cap.k === 'Petición')
    Object.assign(rec, { col: cap.col || '', cat: cap.cat, urg: cap.urg, st: 'pend', hist: [{ st: 'pend', ts: Date.now() }] });
  for (let i = 0; i < capPh.length; i++) await putPhoto(id + '_' + i, capPh[i]);
  S.caps.push(rec);
  save(true);
  closeModal();
  toast('✓ Guardado');
  reqDraw();
  if (!street.on && (tab === 'cap' || tab === 'mas')) render();
}
$('fab').onclick = () => openCap();
function waLink(c) {
  return sgWa(c);
}
function notaHtml(c) {
  const st = c.st ? STAT[c.st] : null,
    age = Math.floor((Date.now() - c.ts) / 864e5);
  return (
    '<div class="pet" data-id="' +
    c.id +
    '"><div class="h"><b>' +
    KIND[c.k] +
    ' ' +
    (c.cat ? PCAT[c.cat] + ' ' + c.cat : KL(c.k)) +
    (c.urg === 'urgente' ? ' <span class="pill" style="background:#b3261e">URGENTE</span>' : '') +
    (c.test ? ' <span class="pill" style="background:#777">🧪 prueba</span>' : '') +
    '</b>' +
    (st ? '<span class="pill" style="background:' + st[1] + '">' + st[0] + '</span>' : '') +
    '</div>' +
    ((c.nom || c.dir) && can('gestorias_datos')
      ? '<div>' + (c.nom ? '<b>' + esc(c.nom) + '</b>' + (c.tel ? ' · ' + c.tel : '') : '') + (c.dir ? '<br>' + esc(c.dir) : '') + '</div>'
      : '') +
    '<div>' +
    esc(c.t) +
    '</div><div class="mut">' +
    new Date(c.ts).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) +
    (c.st && c.st !== 'res' && age >= 3 ? ' · <b class="warn">' + age + ' días sin resolver</b>' : '') +
    (c.sec && SB[c.sec] ? ' · secc. ' + pad(c.sec) + ' · ' + esc(c.col || SB[c.sec].col.split(',')[0]) : '') +
    '</div><div id="ph_' +
    c.id +
    '"></div><div class="acts">' +
    (c.st
      ? (can('gestorias_datos') && waLink(c) ? '<a target="_blank" rel="noopener" href="' + waLink(c) + '">💬 Avisar</a>' : '') +
        (c.st === 'pend' ? '<button data-st="gest">▶ En proceso</button>' : '') +
        (c.st !== 'res' ? '<button data-st="res">✓ Resuelta</button>' : '<button data-st="pend">↩ Reabrir</button>')
      : '') +
    (c.lat ? '<button data-go="1">🗺 Mapa</button>' : '') +
    '<button data-sh="1">📤</button><button data-del="1" class="warn">Borrar</button></div></div>'
  );
}
async function sharePet(c) {
  const t =
    KIND[c.k] +
    ' ' +
    KL(c.k) +
    (c.cat ? ' · ' + c.cat : '') +
    (c.urg === 'urgente' ? ' 🔥 URGENTE' : '') +
    '\n' +
    (c.nom && can('gestorias_datos') ? '👤 Solicita: ' + c.nom + (c.tel ? ' (' + c.tel + ')' : '') + '\n' : '') +
    (c.dir && can('gestorias_datos') ? '🏠 Dirección: ' + c.dir + '\n' : '') +
    (c.sec ? '📍 Sección ' + pad(c.sec) + (c.col ? ' · ' + c.col : '') + '\n' : '') +
    (c.t || '') +
    (c.lat ? '\n🗺️ https://maps.google.com/?q=' + c.lat + ',' + c.lon : '') +
    '\n🕒 ' +
    new Date(c.ts).toLocaleString('es-MX');
  if (navigator.share) {
    try {
      await navigator.share({ text: t });
    } catch (e) {}
    return;
  }
  location.href = 'https://wa.me/?text=' + encodeURIComponent(t);
}
let capFilter = 'all';
let capF = { st: 'all', sec: 'all', col: 'all', cat: 'all', q: '' };
const colsOf = (s) =>
  SB[s]
    ? (SB[s].col || '')
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean)
    : [];
const gCol = (c) => c.col || (c.sec ? colsOf(c.sec)[0] || '' : '');
function gestFiltered() {
  const q = capF.q.trim().toUpperCase();
  return S.caps
    .slice()
    .reverse()
    .filter((c) => {
      if (capF.st === 'all') {
      } else if (['Contacto', 'Incidencia', 'Nota'].includes(capF.st)) {
        if (c.k !== capF.st) return false;
      } else {
        if (c.k !== 'Petición') return false;
        if (capF.st === 'urg') {
          if (!(c.urg === 'urgente' && c.st !== 'res')) return false;
        } else if (c.st !== capF.st) return false;
      }
      if (capF.sec !== 'all' && String(c.sec) !== capF.sec) return false;
      if (capF.col !== 'all' && gCol(c) !== capF.col) return false;
      if (capF.cat !== 'all' && c.cat !== capF.cat) return false;
      if (q && [c.t || '', c.nom || '', c.dir || '', gCol(c), c.cat || ''].join(' ').toUpperCase().indexOf(q) < 0) return false;
      return true;
    });
}
if (typeof capFilter !== 'undefined' && capFilter !== 'all') capF.st = capFilter;
function gestXlsx() {
  if (!can('exportar')) {
    toast('Sin permiso para exportar');
    return;
  }
  const datos = can('gestorias_datos'),
    now = Date.now();
  const H = [
    'Folio',
    'Fecha',
    'Tipo',
    'Urgencia',
    'Estatus',
    'Etapa',
    'Responsable',
    'Atiende',
    'Folio dependencia',
    'Seguimientos',
    'Último seguimiento',
    'Días abierta',
    'Sección',
    'Colonia',
    'Dirección',
  ].concat(datos ? ['Nombre', 'Teléfono', 'Acepta contacto'] : [], ['Detalle', 'Fotos', 'Mapa']);
  const row = (c) => {
    const d = Math.floor(((c.st === 'res' && c.hist ? (c.hist.filter((h) => h.st === 'res').pop() || {}).ts : now) - c.ts) / 864e5);
    return [
      'G-' + String(c.id).slice(-6),
      new Date(c.ts).toLocaleString('es-MX', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }),
      c.cat || KL(c.k),
      c.urg === 'urgente' ? 'Urgente' : 'Normal',
      c.st ? STAT[c.st][0] : '',
      ETN[etOf(c)],
      c.resp || '',
      c.dep || '',
      c.fol || '',
      (c.seg || []).length,
      ((c.seg || []).filter((x) => x.tipo !== 'et').slice(-1)[0] || {}).txt || '',
      isFinite(d) ? d : '',
      c.sec ? pad(c.sec) : '',
      gCol(c),
      c.dir || '',
    ].concat(datos ? [c.nom || '', c.tel || '', c.ok ? 'Sí' : 'No'] : [], [
      (c.t || '').replace(/\s+/g, ' '),
      c.photos || 0,
      c.lat ? 'https://maps.google.com/?q=' + c.lat + ',' + c.lon : '',
    ]);
  };
  const base = gestFiltered().filter((c) => c.k === 'Petición' && !c.test),
    W = [10, 17, 14, 10, 12, 16, 20, 26, 14, 10, 40, 8, 9, 26, 26].concat(datos ? [22, 13, 10] : [], [50, 7, 40]);
  const by = (st) => [H].concat(base.filter((c) => c.st === st).map(row));
  const cnt = (f) => {
    const m = {};
    base.forEach((c) => {
      const k = f(c) || '(sin dato)';
      m[k] = (m[k] || 0) + 1;
    });
    return Object.entries(m).sort((a, b) => b[1] - a[1]);
  };
  const res = [
    ['Resumen de gestorías · Santiago 2027', ''],
    ['Generado', new Date().toLocaleString('es-MX')],
    [
      'Filtros',
      [
        capF.st !== 'all' ? 'estado ' + capF.st : '',
        capF.cat !== 'all' ? 'tipo ' + capF.cat : '',
        capF.sec !== 'all' ? 'sección ' + capF.sec : '',
        capF.col !== 'all' ? 'colonia ' + capF.col : '',
        capF.q ? 'búsqueda "' + capF.q + '"' : '',
      ]
        .filter(Boolean)
        .join(', ') || 'ninguno',
    ],
    ['', ''],
    ['Total', base.length],
    ['Pendientes', base.filter((c) => c.st === 'pend').length],
    ['En proceso', base.filter((c) => c.st === 'gest').length],
    ['Resueltas', base.filter((c) => c.st === 'res').length],
    ['Urgentes sin resolver', base.filter((c) => c.urg === 'urgente' && c.st !== 'res').length],
    ['', ''],
    ['Por tipo', ''],
  ].concat(
    cnt((c) => c.cat),
    [
      ['', ''],
      ['Por sección', ''],
    ],
    cnt((c) => (c.sec ? 'Sección ' + pad(c.sec) : '')),
    [
      ['', ''],
      ['Por colonia', ''],
    ],
    cnt(gCol),
  );
  const bold = [];
  res.forEach((r, i) => {
    if (['Por tipo', 'Por sección', 'Por colonia', 'Total'].includes(r[0])) bold.push(i);
  });
  const blob = makeXlsx([
    { name: 'Resumen', rows: res, w: [30, 40], filter: false, bold },
    { name: 'Todas', rows: [H].concat(base.map(row)), w: W },
    { name: 'Pendientes', rows: by('pend'), w: W },
    { name: 'En proceso', rows: by('gest'), w: W },
    { name: 'Resueltas', rows: by('res'), w: W },
  ]);
  const d = new Date();
  shareBlob(
    'gestorias_STGO2027_' +
      d.getFullYear() +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0') +
      '_' +
      String(d.getHours()).padStart(2, '0') +
      String(d.getMinutes()).padStart(2, '0') +
      '.xlsx',
    blob,
  );
}
const ETN = { rec: 'Recibida', can: 'Asignada', pro: 'En proceso', res: 'Resuelta', cer: 'Cerrada · ciudadano avisado', np: 'No procede' };
const ETST = { rec: 'pend', can: 'gest', pro: 'gest', res: 'res', cer: 'res', np: 'res' };
const ETC = { rec: '#d93025', can: '#f29900', pro: '#e37400', res: '#1a9d2b', cer: '#137333', np: '#80868b' };
const TEAM = 'Equipo del candidato';
const isTeam = (c) => c.dep === TEAM;
const DEPS = [
  TEAM,
  'Servicios Públicos (Santiago)',
  'Agua y Drenaje de Monterrey',
  'Desarrollo Urbano',
  'Obras Públicas',
  'Seguridad y Protección Ciudadana',
  'Tránsito',
  'Protección Civil',
  'Ecología / Parques',
  'DIF',
  'Salud',
  'Desarrollo Social',
  'CFE',
  'Gobierno del Estado',
  'Otra dependencia',
];
const SGT = [
  ['nota', 'Nota', 'pencil'],
  ['llamada', 'Llamada', 'phone'],
  ['visita', 'Visita', 'walk'],
  ['oficio', 'Oficio', 'file'],
  ['wa', 'WhatsApp', 'msg'],
];
function etOf(c) {
  if (c.et && ETN[c.et]) return c.et;
  return c.st === 'res' ? 'res' : c.st === 'gest' ? (c.dep ? 'can' : 'pro') : 'rec';
}
function stcK(k) {
  return ETC[etOf(k)] || STC[k.st] || STC.pend;
}
function sgLog(c) {
  const L = (c.seg || []).slice();
  if (!c.seg && c.hist)
    c.hist.forEach((h, i) => {
      if (i) L.push({ ts: h.ts, tipo: 'et', et: h.st === 'pend' ? 'rec' : h.st === 'gest' ? 'pro' : 'res' });
    });
  L.push({ ts: c.ts, tipo: 'alta' });
  return L.sort((a, b) => b.ts - a.ts);
}
function vencida(c) {
  return false && c.fc && ETST[etOf(c)] !== 'res' && new Date(c.fc + 'T23:59:59') < new Date();
}
function setEt(c, et, txt) {
  c.et = et;
  c.st = ETST[et];
  (c.hist = c.hist || []).push({ st: c.st, ts: Date.now() });
  (c.seg = c.seg || []).push({ ts: Date.now(), tipo: 'et', et, txt: txt || '', by: meName() });
  save();
}
function sgWa(c) {
  if (!c.tel) return null;
  const tel = c.tel.length === 10 ? '52' + c.tel : c.tel,
    f = (c.nom || '').split(' ')[0],
    w = 'Tu petición de ' + (c.cat || '').toLowerCase() + (c.dir ? ' en ' + c.dir : ''),
    me = meName(),
    q = c.resp || (me !== 'Sin usuario' ? me : ''),
    e = etOf(c);
  const m = {
    rec: w + ' quedó registrada 📝. ' + (q ? 'La atiende ' + q + ' y te' : 'Te') + ' avisamos en cuanto haya avance. ¡Gracias! 🙏',
    can: isTeam(c)
      ? w + ' ya está asignada' + (q ? ': la atiende ' + q : '') + ' 🙌. Te avisamos en cuanto avance.'
      : w +
        ' ya se canalizó a ' +
        (c.dep || 'la dependencia') +
        (c.fol ? ' con el folio ' + c.fol : '') +
        ' 📨.' +
        (q ? ' La atiende ' + q + ', que le da seguimiento.' : ''),
    pro: w + ' ya está en atención' + (c.dep && !isTeam(c) ? ' por ' + c.dep : '') + ' ⏳. ' + (q ? 'La atiende ' + q + ' y te' : 'Te') + ' mantenemos al tanto.',
    res: '¡' + w + ' quedó resuelta! ✅ ' + (q ? 'La atendió ' + q + '. ' : '') + '¿Nos confirmas que todo quedó bien?',
    cer:
      '¡Gracias por confirmarnos que tu petición de ' +
      (c.cat || '').toLowerCase() +
      (c.dir ? ' en ' + c.dir : '') +
      ' quedó bien! 🙏 ' +
      (q ? q + ' y todo el equipo seguimos' : 'Todo el equipo sigue') +
      ' para lo que necesites. 💚',
    np:
      'Revisamos tu petición de ' +
      (c.cat || '').toLowerCase() +
      (c.dir ? ' en ' + c.dir : '') +
      ' y por ahora no fue posible atenderla por esta vía. ' +
      (q ? q + ' te explica' : 'Te explicamos') +
      ' los detalles por aquí.',
  };
  const txt = 'Hola ' + f + ' 👋, somos del equipo de Jorge Espronceda. ' + (m[e] || m.rec);
  return 'https://wa.me/' + tel + '?text=' + encodeURIComponent(txt);
}
/* tarjeta compacta para la lista */
function gestoriaHtml(c) {
  if (c.k !== 'Petición') return notaHtml(c);
  const e = etOf(c),
    age = dayN(Date.now() - c.ts),
    cerr = ETST[e] === 'res',
    last = (c.seg || []).filter((s) => s.tipo !== 'et').slice(-1)[0];
  return (
    '<div class="sgcard" data-id="' +
    c.id +
    '" data-open="1"><div class="h"><b>' +
    svgIc(CATI[c.cat] || 'pin') +
    ' ' +
    esc(c.cat || 'Gestoría') +
    (c.urg === 'urgente' && !cerr ? ' <span class="pill" style="background:#b3261e">URGENTE</span>' : '') +
    (c.demo
      ? ' <span style="background:#80868b22;color:#5f6368;font-size:11px;font-weight:700;padding:2px 7px;border-radius:6px;vertical-align:2px">PRUEBA</span>'
      : '') +
    '</b><span class="stpill" style="background:' +
    ETC[e] +
    '">' +
    (e === 'cer' ? 'Cerrada' : ETN[e]) +
    '</span></div>' +
    '<div class="sgdesc">' +
    esc(c.t || '') +
    '</div>' +
    (c.nom && can('gestorias_datos')
      ? '<div class="mut" style="font-size:13px">' + svgIc('user') + ' ' + esc(c.nom) + (c.tel ? ' · ' + c.tel : '') + '</div>'
      : '') +
    stepper(c) +
    '<div class="mut sgmeta">' +
    (c.sec ? 'Secc. ' + pad(c.sec) + (gCol(c) ? ' · ' + esc(gCol(c)) : '') : '') +
    (c.dep ? ' · ' + esc(isTeam(c) ? 'Equipo' : c.dep) : '') +
    (c.by ? ' · Recibió ' + esc(c.by.split(' ')[0]) : '') +
    (c.resp ? ' · Resuelve ' + esc(c.resp.split(' ')[0]) : '') +
    '</div>' +
    '<div class="sgfoot">' +
    '' +
    (!cerr
      ? '<span class="' + (age >= 7 ? 'warn' : '') + '">' + age + ' día' + (age === 1 ? '' : 's') + ' abierta</span>'
      : '<span>' + svgIc('check') + ' ' + (c.seg || []).length + ' seguimientos</span>') +
    '</div>' +
    (last
      ? '<div class="sglast">' +
        svgIc((SGT.find((t) => t[0] === last.tipo) || ['', '', 'pencil'])[2]) +
        ' ' +
        esc(last.txt).slice(0, 90) +
        '</div>'
      : '') +
    '</div>'
  );
}
function bindPets(root) {
  root.querySelectorAll('.sgcard').forEach((el) => {
    const c = S.caps.find((x) => x.id === el.dataset.id);
    if (c) el.onclick = () => openPet(c);
  });
  /* parte 1 · viene de: base */
  parte1: {
    root.querySelectorAll('.pet').forEach((el) => {
      const c = S.caps.find((x) => x.id === el.dataset.id);
      if (!c) return;
      el.querySelectorAll('[data-st]').forEach(
        (b) =>
          (b.onclick = () => {
            c.st = b.dataset.st;
            (c.hist = c.hist || []).push({ st: c.st, ts: Date.now() });
            save();
            street.on ? openPet(c) : render();
          }),
      );
      const go = el.querySelector('[data-go]');
      if (go)
        go.onclick = () => {
          closeModal();
          view.lon = c.lon;
          view.lat = c.lat;
          view.z = 17.5;
          setFollow(false);
          reqDraw();
        };
      el.querySelector('[data-sh]').onclick = () => sharePet(c);
      el.querySelector('[data-del]').onclick = () => {
        if (confirm('¿Borrar este registro?')) {
          S.caps = S.caps.filter((x) => x !== c);
          save();
          closeModal();
          street.on ? reqDraw() : render();
        }
      };
      for (let i = 0; i < (c.photos || 0); i++)
        getPhoto(c.id + '_' + i).then((b) => {
          if (!b) return;
          const im = document.createElement('img');
          im.className = 'thumb';
          im.src = URL.createObjectURL(b);
          im.onclick = () => {
            $('photoimg').src = im.src;
            $('photo').style.display = 'flex';
          };
          const ph = document.getElementById('ph_' + c.id);
          if (ph) ph.appendChild(im);
        });
    });
  }
}
let capLoc = null,
  capLocSt = '';
function capLocate(force) {
  if (!navigator.geolocation) {
    capLocSt = 'nogps';
    capLocUI();
    return;
  }
  if (!force && me && me.acc != null && me.acc < 60) {
    capLoc = { lon: me.lon, lat: me.lat, acc: me.acc, src: 'gps' };
    capLocSt = 'ok';
    capLocUI();
    return;
  }
  capLocSt = 'busy';
  capLocUI();
  navigator.geolocation.getCurrentPosition(
    (p) => {
      if (capLoc && capLoc.src === 'mapa') return;
      capLoc = { lon: p.coords.longitude, lat: p.coords.latitude, acc: p.coords.accuracy, src: 'gps' };
      capLocSt = 'ok';
      capLocUI();
    },
    (e) => {
      if (capLoc && capLoc.src === 'mapa') return;
      capLocSt = e.code === 1 ? 'denied' : 'fail';
      capLocUI();
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 20000 },
  );
}
/* elegir un punto en el mapa */
function pickOnMap(ok, cancel, start) {
  closeModal();
  const prevTab = tab;
  if (tab !== 'hoy') {
    tab = 'hoy';
    try {
      render();
    } catch (e) {}
  }
  try {
    __sheet('min');
  } catch (e) {}
  const c = start || (capLoc ? [capLoc.lon, capLoc.lat] : me ? [me.lon, me.lat] : null);
  if (c) {
    view.lon = c[0];
    view.lat = c[1];
    view.z = Math.max(view.z, 17);
    try {
      setFollow(false);
    } catch (e) {}
    reqDraw();
  }
  const ov = document.createElement('div');
  ov.id = 'pick';
  ov.innerHTML =
    '<div class="pk-pin">' +
    svgIc('mappin') +
    '</div><div class="pk-bar"><div><b>Mueve el mapa</b> hasta el lugar de la gestoría</div><div class="row"><button class="btn sec sm" id="pk_no">Cancelar</button><button class="btn sm" id="pk_ok">Usar este punto</button></div></div>';
  document.body.appendChild(ov);
  const done = (f) => {
    ov.remove();
    f();
  };
  $('pk_no').onclick = () =>
    done(() => {
      cancel && cancel();
    });
  $('pk_ok').onclick = () => {
    const r = cv.getBoundingClientRect(),
      pr = ov.querySelector('.pk-pin').getBoundingClientRect();
    const p = unproj(pr.left + pr.width / 2 - r.left, pr.bottom - r.top);
    done(() => ok(p));
  };
}
let capBy = null;
function openCap(kind) {
  const u = curUser();
  capBy = u ? u.n : S.prefs.lastBy || '';
  /* parte 1 · viene de: ubicación, hoja de Drive y quién recibe */
  parte1: {
    capLoc = null;
    capLocSt = '';
    /* parte 2 · viene de: base */
    parte2: {
      cap = { k: kind || 'Petición', cat: '', urg: 'normal', t: '', nom: '', tel: '', dir: '', ok: false, col: '' };
      capPh = [];
      renderCap();
      $('modal').style.display = 'flex';
    }
    capLocate(false);
  }
}
/* Guarda la gestoría con la ubicación elegida y anota quién la recibió (el usuario de la sesión). */
async function saveCap() {
  const old = me,
    n0 = S.caps.length;
  if (capLoc) me = { ...(old || {}), lon: capLoc.lon, lat: capLoc.lat, acc: capLoc.acc || null };
  try {
    await guardarCaptura();
  } finally {
    me = old;
  }
  if (S.caps.length > n0) {
    const r = S.caps[S.caps.length - 1],
      u = curUser();
    r.by = u ? u.n : 'Sin usuario';
    if (capLoc) {
      r.gsrc = capLoc.src;
      if (capLoc.acc) r.acc = Math.round(capLoc.acc);
    }
    save(true);
    reqDraw();
    if (!r.lon) toast('Guardada sin ubicación: no saldrá en el mapa');
  }
}
/* --- Gestorías: encabezado compacto; los números filtran; filtros plegados --- */
let capFopen = false;
/* Estados que ve el equipo: Pendiente → En proceso → Resuelta (No procede aparte) */
Object.assign(ETN, { rec: 'Pendiente', can: 'En proceso', pro: 'En proceso', res: 'Resuelta', cer: 'Resuelta', np: 'No procede' });
Object.assign(ETC, { rec: '#d93025', can: '#f29900', pro: '#f29900', res: '#1a9d2b', cer: '#1a9d2b', np: '#80868b' });
const ST3 = [
  ['rec', 'Pendiente'],
  ['pro', 'En proceso'],
  ['res', 'Resuelta'],
];
function et3(c) {
  const e = etOf(c);
  return e === 'can' ? 'pro' : e === 'cer' ? 'res' : e;
}
function stepper(c) {
  const e = et3(c);
  if (e === 'np') return '<div class="sgst np">' + svgIc('ban') + ' No procede</div>';
  const i = ST3.findIndex((x) => x[0] === e);
  return (
    '<div class="sgst s3">' +
    ST3.map(
      (x, j) =>
        '<div class="sgs' +
        (j < i ? ' done' : j === i ? ' cur' : '') +
        '" style="--c:' +
        ETC[x[0]] +
        '"><i></i><span>' +
        x[1] +
        '</span></div>',
    ).join('') +
    '</div>'
  );
}
/* iniciales en círculo para quien recibió y quien atiende */
function sgAv(n, col) {
  const t = String(n || '').trim();
  if (!t || t === '—' || t === 'Sin usuario') return '<i class="sgav vac">?</i>';
  return (
    '<i class="sgav" style="background:' +
    col +
    '">' +
    esc(
      t
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase(),
    ) +
    '</i>'
  );
}
/* línea de pasos con ícono y fecha de cada etapa */
function stepper2(c) {
  const e = et3(c);
  if (e === 'np') return '<div class="sgst np">' + svgIc('ban') + ' No procede</div>';
  const L = (c.seg || []).slice(),
    when = (k) => {
      const x = k === 'rec' ? { ts: c.ts } : L.find((s) => s.tipo === 'et' && et3({ k: 'Petición', et: s.et, st: c.st }) === k);
      return x && x.ts ? new Date(x.ts).toLocaleDateString('es-MX', { day: 'numeric', month: 'short' }) : '';
    },
    i = ST3.findIndex((x) => x[0] === e),
    IC = { rec: 'plus', pro: 'hand', res: 'check' },
    TX = { rec: 'Registrada', pro: 'En atención', res: 'Resuelta' };
  return (
    '<div class="sgst2" style="--p:' +
    (i / (ST3.length - 1)) +
    '">' +
    ST3.map(
      (x, j) =>
        '<div class="sgs2' +
        (j < i ? ' ok' : j === i ? (e === 'res' ? ' ok' : ' now') : '') +
        '"><i>' +
        svgIc(j <= i && !(j === i && e !== 'res') ? 'check' : IC[x[0]]) +
        '</i><b>' +
        TX[x[0]] +
        '</b><small>' +
        (j <= i ? when(x[0]) || (j === i ? 'hoy' : '') : '') +
        '</small></div>',
    ).join('') +
    '</div>'
  );
}
function avisado(c) {
  return etOf(c) === 'cer' || (c.seg || []).some((s) => s.tipo === 'wa' && ETST[s.et || ''] !== 'x' && /resuelta/i.test(s.txt || ''));
}
/* ---------- Ficha simple ---------- */
/* ---------- Captura rápida ---------- */
function renderCap() {
  if (cap.k !== 'Petición') {
    /* parte 1 · viene de: base */
    parte1: {
      const s = me ? secAt(me.lon, me.lat) : null;
      const where = (me ? '📍 GPS' + (s ? ' · secc. ' + pad(s.s) : '') : 'Sin GPS') + (street.on ? ' · en recorrido' : '');
      let h =
        '<div class="row" style="justify-content:space-between"><h2 style="margin:0">Nuevo registro</h2><span class="mut">' +
        where +
        '</span></div><div class="type two">' +
        Object.keys(KIND)
          .map((k) => '<button data-kind="' + k + '" class="' + (cap.k === k ? 'on' : '') + '">' + KIND[k] + ' ' + KL(k) + '</button>')
          .join('') +
        '</div>';
      if (cap.k === 'Petición')
        h +=
          '<div class="mut">¿Qué piden?</div><div class="type">' +
          Object.keys(PCAT)
            .map((c) => '<button data-cat="' + c + '" class="' + (cap.cat === c ? 'on' : '') + '">' + PCAT[c] + ' ' + c + '</button>')
            .join('') +
          '</div>';
      if (cap.k === 'Petición') {
        const sc = s ? s.s : street.d ? street.d.secs[0] : null,
          cl =
            sc && SB[sc]
              ? (SB[sc].col || '')
                  .split(',')
                  .map((z) => z.trim())
                  .filter(Boolean)
              : [];
        if (!cap.col && cl.length) cap.col = cl[0];
        h +=
          '<label><span class="mut">Colonia' +
          (sc ? ' (secc. ' + pad(sc) + ')' : '') +
          '</span>' +
          (cl.length
            ? '<select id="c_col">' +
              cl.map((z) => '<option' + (z === cap.col ? ' selected' : '') + '>' + esc(z) + '</option>').join('') +
              '<option value="__otra">Otra…</option></select>'
            : '') +
          '<input id="c_colx" placeholder="Escribe la colonia" value="' +
          (cl.includes(cap.col) ? '' : esc(cap.col)) +
          '" style="display:' +
          (cl.length && cl.includes(cap.col) ? 'none' : 'block') +
          '"></label>';
      }
      if (cap.k === 'Petición' || cap.k === 'Contacto')
        h +=
          '<input id="c_nom" placeholder="' +
          (cap.k === 'Contacto' ? 'Nombre y rol (líder, comerciante…)' : 'Nombre de quien pide') +
          '" value="' +
          esc(cap.nom) +
          '"><div class="row" style="margin-top:8px"><input id="c_tel" inputmode="tel" placeholder="WhatsApp (10 dígitos)" value="' +
          esc(cap.tel) +
          '" style="flex:1;width:auto"><input id="c_dir" placeholder="Calle y número" value="' +
          esc(cap.dir) +
          '" style="flex:1;width:auto"></div><label class="sw"><input type="checkbox" id="c_ok" ' +
          (cap.ok ? 'checked' : '') +
          '> La persona acepta que la contactemos</label>';
      if (cap.k === 'Petición')
        h +=
          '<div class="type two"><button data-urg="normal" class="' +
          (cap.urg === 'normal' ? 'on' : '') +
          '">Normal</button><button data-urg="urgente" class="' +
          (cap.urg === 'urgente' ? 'on' : '') +
          '" style="color:#b3261e">🔥 Urgente</button></div>';
      h +=
        '<textarea id="c_txt" rows="3" placeholder="' +
        (cap.k === 'Petición'
          ? 'Detalle: qué, dónde, desde cuándo…'
          : cap.k === 'Contacto'
            ? 'Qué ofrece, cuántas familias mueve, cómo apoya…'
            : '¿Qué pasó?') +
        '">' +
        esc(cap.t) +
        '</textarea>';
      h +=
        '<div class="row" style="margin-top:6px"><button class="btn sec sm" id="c_mic">🎤 Dictar</button><label class="btn sec sm">📷 Foto<input id="c_photo" type="file" accept="image/*" capture="environment" style="display:none"></label><div id="c_th" style="flex:1"></div></div><div class="row" style="margin-top:10px"><button class="btn sec" id="c_x">Cancelar</button><button class="btn" id="c_s">Guardar</button></div>';
      $('mbox').innerHTML = h;
      const g = () => grab();
      $('mbox')
        .querySelectorAll('[data-kind]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              g();
              cap.k = b.dataset.kind;
              renderCap();
            }),
        );
      $('mbox')
        .querySelectorAll('[data-cat]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              g();
              cap.cat = b.dataset.cat;
              renderCap();
            }),
        );
      $('mbox')
        .querySelectorAll('[data-urg]')
        .forEach(
          (b) =>
            (b.onclick = () => {
              g();
              cap.urg = b.dataset.urg;
              renderCap();
            }),
        );
      const ccs = $('c_col');
      if (ccs)
        ccs.onchange = () => {
          $('c_colx').style.display = ccs.value === '__otra' ? 'block' : 'none';
          if (ccs.value === '__otra') $('c_colx').focus();
        };
      $('c_x').onclick = () => closeModal();
      $('c_s').onclick = saveCap;
      $('c_mic').onclick = dictate;
      $('c_photo').onchange = async (e) => {
        const f = e.target.files[0];
        if (f) {
          capPh.push(await shrink(f));
          th();
        }
      };
      th();
    }

    /* parte 2 · viene de: ubicación, hoja de Drive y quién recibe */
    parte2: {
      capLocUI();
    }
    return;
  }
  const u = curUser();
  let h =
    '<div class="cq"><div class="cqh"><h2>Nueva gestoría</h2><div class="cqk">' +
    Object.keys(KIND)
      .filter((k) => k !== 'Petición')
      .map((k) => '<button data-kind="' + k + '">' + KL(k) + '</button>')
      .join('') +
    '</div></div>' +
    '<div id="cqloc"></div>' +
    '<div class="cql">¿Qué necesita?</div><div class="cqcats">' +
    Object.keys(PCAT)
      .map(
        (c) =>
          '<button data-cat="' +
          c +
          '" style="--c:' +
          catC(c) +
          '" class="' +
          (cap.cat === c ? 'on' : '') +
          '"><i>' +
          svgIc(CATI[c] || 'pin') +
          '</i><span>' +
          (c === 'Regularización' ? 'Regulariz.' : c) +
          '</span></button>',
      )
      .join('') +
    '</div>' +
    '<div class="cql">¿Qué pasa?</div><div class="cqtxt2"><textarea id="c_txt" rows="2" placeholder="Detalle: qué pasa, desde cuándo…">' +
    esc(cap.t) +
    '</textarea><button class="cqmic" id="c_mic" aria-label="Dictar">' +
    svgIc('mic') +
    '<span>Dictar</span></button></div><div class="cqphs"><label class="cqph" aria-label="Foto">' +
    svgIc('camera') +
    '<span>Foto</span><input id="c_photo" type="file" accept="image/*" capture="environment" style="display:none"></label><div id="c_th" class="cqth"></div></div>' +
    '<div class="cql">¿Quién lo pide? <span class="mut">opcional</span></div><div class="cq2"><input id="c_nom" placeholder="Nombre" value="' +
    esc(cap.nom) +
    '" autocomplete="off"><input id="c_tel" inputmode="tel" placeholder="WhatsApp" value="' +
    esc(cap.tel) +
    '" autocomplete="off"></div>' +
    '<label class="sw cqok" id="cqok" ' +
    (cap.tel ? '' : 'hidden') +
    '><input type="checkbox" id="c_ok" ' +
    (cap.ok ? 'checked' : '') +
    '> Acepta que le escribamos por WhatsApp</label>' +
    '<input id="c_dir" placeholder="Calle y número (opcional)" value="' +
    esc(cap.dir) +
    '" autocomplete="off">' +
    '<div class="cql">¿Qué tan urgente?</div><div class="cqseg" role="radiogroup"><button type="button" role="radio" data-urg="normal" class="' +
    (cap.urg === 'urgente' ? '' : 'on') +
    '">Normal</button><button type="button" role="radio" data-urg="urgente" class="u' +
    (cap.urg === 'urgente' ? ' on' : '') +
    '">' +
    svgIc('flame') +
    ' Urgente</button><input type="checkbox" id="c_urg" hidden ' +
    (cap.urg === 'urgente' ? 'checked' : '') +
    '></div>' +
    '<div class="cqfoot"><button class="btn cqsave" id="c_s">Guardar gestoría</button><button class="sglink" id="c_x">Cancelar</button>' +
    '<div class="cqby">' +
    svgIc('user') +
    (u ? 'La recibe <b>' + esc(u.n) + '</b>' : '<span class="warn">Sin sesión</span>') +
    '</div></div></div>';
  $('mbox').innerHTML = h;
  $('mbox')
    .querySelectorAll('[data-urg]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          cap.urg = b.dataset.urg;
          $('c_urg').checked = cap.urg === 'urgente';
          $('mbox')
            .querySelectorAll('[data-urg]')
            .forEach((x) => {
              x.classList.toggle('on', x === b);
              x.setAttribute('aria-checked', x === b ? 'true' : 'false');
            });
        }),
    );
  $('mbox')
    .querySelectorAll('[data-kind]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          grab();
          cap.k = b.dataset.kind;
          renderCap();
        }),
    );
  $('mbox')
    .querySelectorAll('[data-cat]')
    .forEach(
      (b) =>
        (b.onclick = () => {
          cap.cat = b.dataset.cat;
          $('mbox')
            .querySelectorAll('[data-cat]')
            .forEach((x) => x.classList.toggle('on', x === b));
          const t = $('c_txt');
          if (t && !t.value) t.focus();
        }),
    );
  $('c_tel').oninput = (ev) => {
    $('cqok').hidden = !ev.target.value.trim();
  };
  $('c_urg').onchange = (ev) => {
    cap.urg = ev.target.checked ? 'urgente' : 'normal';
  };
  $('c_x').onclick = () => closeModal();
  $('c_s').onclick = saveCap;
  $('c_mic').onclick = dictate;
  $('c_photo').onchange = async (ev) => {
    const f = ev.target.files[0];
    if (f) {
      capPh.push(await shrink(f));
      th();
    }
  };
  th();
  cqLoc();
}
/* bloque de ubicación + colonia según la sección detectada */
function cqLoc() {
  const box = document.getElementById('cqloc');
  if (!box) return;
  const s = capLoc ? secAt(capLoc.lon, capLoc.lat) : null;
  const cl =
    s && SB[s.s]
      ? (SB[s.s].col || '')
          .split(',')
          .map((z) => z.trim())
          .filter(Boolean)
      : [];
  if (cl.length && !cl.includes(cap.col)) cap.col = cl[0];
  let cls = 'busy',
    ic = 'mappin',
    t = 'Buscando ubicación…';
  if (capLoc) {
    cls = 'ok';
    t = s ? 'Secc. ' + pad(s.s) : 'Fuera del municipio';
  } else if (capLocSt === 'denied' || capLocSt === 'fail' || capLocSt === 'nogps') {
    cls = 'bad';
    ic = 'alert';
    t = 'Sin ubicación';
  }
  box.className = 'cqloc ' + cls + (capLoc ? ' conmapa' : '');
  let mini = '';
  if (capLoc)
    try {
      const G = vProj(300, 6),
        q = G.P(capLoc.lon, capLoc.lat);
      mini =
        '<div class="cqmini"><svg viewBox="' +
        (q[0] - 70).toFixed(1) +
        ' ' +
        (q[1] - 50).toFixed(1) +
        ' 140 100" aria-hidden="true">' +
        Object.keys(SB)
          .map((k) => '<path d="' + G.path(SB[k].rings[0]) + '" fill="' + (s && +k === +s.s ? '#c8102e66' : 'var(--cqm,#d3d9e0)') + '" stroke="var(--card)" stroke-width="1.2"/>')
          .join('') +
        '<circle cx="' +
        q[0].toFixed(1) +
        '" cy="' +
        q[1].toFixed(1) +
        '" r="7" fill="#d93025" stroke="#fff" stroke-width="2.5"/></svg></div>';
    } catch (e) {}
  box.innerHTML =
    mini +
    '<div class="cqlr">' +
    svgIc(ic) +
    '<b>' +
    t +
    '</b>' +
    (capLoc
      ? '<span class="mut">' +
        (capLoc.src === 'mapa' ? 'marcada en mapa' : capLoc.acc ? '±' + Math.round(capLoc.acc) + ' m' : '') +
        '</span>'
      : '') +
    '<button id="cl_map">' +
    (capLoc ? 'Cambiar' : 'Marcar en mapa') +
    '</button></div>' +
    (cl.length
      ? '<select id="c_col">' +
        cl.map((z) => '<option' + (z === cap.col ? ' selected' : '') + '>' + esc(z) + '</option>').join('') +
        '<option value="__otra">Otra colonia…</option></select><input id="c_colx" placeholder="Escribe la colonia" style="display:none">'
      : '<input id="c_colx" placeholder="Colonia" value="' + esc(cap.col || '') + '">');
  const cs = $('c_col');
  if (cs)
    cs.onchange = () => {
      const o = cs.value === '__otra';
      $('c_colx').style.display = o ? 'block' : 'none';
      if (o) $('c_colx').focus();
    };
  $('cl_map').onclick = () => {
    grab();
    pickOnMap(
      (p) => {
        capLoc = { lon: p[0], lat: p[1], src: 'mapa' };
        capLocSt = 'ok';
        $('modal').style.display = 'flex';
        cqLoc();
      },
      () => {
        $('modal').style.display = 'flex';
      },
    );
  };
}
function capLocUI() {
  if (document.getElementById('cqloc')) {
    cqLoc();
    return;
  }
  /* parte 1 · viene de: ubicación, hoja de Drive y quién recibe */
  parte1: {
    const box = $('mbox');
    if (!box || !document.getElementById('c_s')) break parte1;
    let el = document.getElementById('cloc');
    if (!el) {
      el = document.createElement('div');
      el.id = 'cloc';
      const h = box.querySelector('h2');
      const anchor = h ? h.parentNode : box.firstChild;
      anchor.parentNode.insertBefore(el, anchor.nextSibling);
      const hm = h && h.parentNode.querySelector('.mut');
      if (hm && !street.on) hm.style.display = 'none';
    }
    const s = capLoc ? secAt(capLoc.lon, capLoc.lat) : null;
    let ic = 'mappin',
      cls = '',
      t = '',
      sub = '';
    if (capLoc) {
      cls = 'ok';
      t = capLoc.src === 'mapa' ? 'Ubicada en el mapa' : 'Ubicada con GPS' + (capLoc.acc ? ' · ±' + Math.round(capLoc.acc) + ' m' : '');
      sub = s
        ? 'Sección ' + pad(s.s) + (typeof colsOf === 'function' && colsOf(s.s)[0] ? ' · ' + colsOf(s.s)[0] : '')
        : 'Fuera del municipio';
    } else if (capLocSt === 'busy') {
      cls = 'busy';
      t = 'Buscando tu ubicación…';
      sub = 'Espera unos segundos';
    } else if (capLocSt === 'denied') {
      cls = 'bad';
      ic = 'alert';
      t = 'El teléfono no dio permiso de ubicación';
      sub = 'Márcala en el mapa o activa la ubicación para esta app';
    } else {
      cls = 'bad';
      ic = 'alert';
      t = 'Sin ubicación';
      sub = 'Márcala en el mapa para que salga como globo';
    }
    el.className = cls;
    el.innerHTML =
      '<div class="cl1">' +
      svgIc(ic) +
      '<div><b>' +
      t +
      '</b><div class="mut">' +
      esc(sub) +
      '</div></div></div><div class="cl2"><button type="button" id="cl_re">' +
      svgIc('refresh') +
      ' GPS</button><button type="button" id="cl_map">' +
      svgIc('map') +
      ' Marcar en el mapa</button></div>';
    $('cl_re').onclick = () => {
      capLoc = null;
      capLocate(true);
    };
    $('cl_map').onclick = () =>
      pickOnMap(
        (p) => {
          capLoc = { lon: p[0], lat: p[1], src: 'mapa' };
          capLocSt = 'ok';
          $('modal').style.display = 'flex';
          capLocUI();
        },
        () => {
          $('modal').style.display = 'flex';
        },
      );
  }
}
function rCap() {
  /* parte 1 · viene de: usuarios, permisos y secciones recorridas */
  parte1: {
    capF.st = capFilter || 'all';
    const p = S.caps.filter((c) => c.k === 'Petición'),
      n = (st) => p.filter((c) => c.st === st).length,
      urg = p.filter((c) => c.urg === 'urgente' && c.st !== 'res').length,
      old = p.filter((c) => c.st !== 'res' && Date.now() - c.ts > 3 * 864e5).length;
    const secs = [...new Set(S.caps.map((c) => c.sec).filter(Boolean))].sort((a, b) => a - b),
      cols = [...new Set(S.caps.map(gCol).filter(Boolean))].sort(),
      cats = [...new Set(p.map((c) => c.cat).filter(Boolean))].sort();
    const L = gestFiltered(),
      act = capF.sec !== 'all' || capF.col !== 'all' || capF.cat !== 'all' || capF.q;
    let h =
      '<div class="row" style="justify-content:space-between"><h1 style="margin:0">Gestorías</h1><button class="btn sm" id="add">＋ Nueva</button></div><div class="kpi" style="margin:10px 0"><div class="card"><div class="big" style="color:#d93025">' +
      n('pend') +
      '</div><div class="mut">pendientes</div></div><div class="card"><div class="big" style="color:#f29900">' +
      n('gest') +
      '</div><div class="mut">en proceso</div></div><div class="card"><div class="big" style="color:#1a9d2b">' +
      n('res') +
      '</div><div class="mut">resueltas</div></div></div>';
    if (urg) h += '<div class="card warnc">🔥 ' + urg + ' urgente' + (urg > 1 ? 's' : '') + ' sin resolver</div>';
    if (old) h += '<div class="card">⏰ ' + old + ' con más de 3 días sin resolver</div>';
    h +=
      '<input id="cfq" placeholder="Buscar en gestorías (nombre, calle, detalle)" value="' +
      esc(capF.q) +
      '"><div class="fgrid"><select id="cf"><option value="all">Todo (' +
      S.caps.length +
      ')</option><option value="pend">Pendientes</option><option value="gest">En proceso</option><option value="res">Resueltas</option><option value="urg">Urgentes</option><option value="Contacto">Contactos</option><option value="Incidencia">Incidencias</option><option value="Nota">Notas</option></select>' +
      '<select id="cft"><option value="all">Todos los tipos</option>' +
      cats.map((c) => '<option value="' + esc(c) + '">' + (PCAT[c] || '') + ' ' + esc(c) + '</option>').join('') +
      '</select><select id="cfs"><option value="all">Todas las secciones</option>' +
      secs.map((s) => '<option value="' + s + '">Sección ' + pad(s) + '</option>').join('') +
      '</select><select id="cfc"><option value="all">Todas las colonias</option>' +
      cols.map((c) => '<option value="' + esc(c) + '">' + esc(c) + '</option>').join('') +
      '</select></div>' +
      '<div class="row" style="justify-content:space-between;margin:6px 0"><span class="mut">' +
      L.length +
      ' resultado' +
      (L.length === 1 ? '' : 's') +
      (act ? ' · <a href="#" id="cfclr">quitar filtros</a>' : '') +
      '</span><button class="btn sec sm" id="gxls">📊 Excel</button></div>';
    h += L.length
      ? L.map(petHtml).join('')
      : '<p class="mut">' +
        (S.caps.length ? 'Nada con estos filtros.' : 'Sin registros. Toca ＋ Gestoría en el mapa o en un recorrido.') +
        '</p>';
    panel.innerHTML = h;
    $('add').onclick = () => openCap();
    [
      ['cf', 'st'],
      ['cft', 'cat'],
      ['cfs', 'sec'],
      ['cfc', 'col'],
    ].forEach((a) => {
      const e = $(a[0]);
      e.value = capF[a[1]];
      if (e.value !== capF[a[1]]) {
        capF[a[1]] = 'all';
        e.value = 'all';
      }
      e.onchange = () => {
        capF[a[1]] = e.value;
        capFilter = capF.st;
        rCap();
      };
    });
    const q = $('cfq');
    q.oninput = () => {
      capF.q = q.value;
      clearTimeout(q._t);
      q._t = setTimeout(() => {
        const p_ = q.selectionStart;
        rCap();
        const n_ = $('cfq');
        n_.focus();
        try {
          n_.setSelectionRange(p_, p_);
        } catch (e) {}
      }, 350);
    };
    const cl = $('cfclr');
    if (cl)
      cl.onclick = (e) => {
        e.preventDefault();
        capF = { st: capF.st, sec: 'all', col: 'all', cat: 'all', q: '' };
        rCap();
      };
    $('gxls').onclick = gestXlsx;
    bindPets(panel);
  }

  /* parte 2 · viene de: listas compactas */
  parte2: {
    const k = panel.querySelector('.kpi');
    if (!k) break parte2;
    const st = capF.st;
    [
      ['pend', 0],
      ['gest', 1],
      ['res', 2],
    ].forEach(([s, i]) => {
      const c = k.children[i];
      if (!c) return;
      c.classList.add('kf');
      if (st === s) c.classList.add('on');
      c.onclick = () => {
        capFilter = st === s ? 'all' : s;
        capF.st = capFilter;
        rCap();
      };
    });
    k.style.margin = '8px 0';
    const w = panel.querySelector('.card.warnc'),
      o = [...panel.querySelectorAll('.card')].find((c) => /más de 3 días/.test(c.textContent));
    if (w || o) {
      const ch = document.createElement('div');
      ch.className = 'chips gch';
      if (w) {
        const m = w.textContent.match(/\d+/);
        ch.innerHTML +=
          '<button data-f="urg" class="' + (st === 'urg' ? 'on ' : '') + 'urgc">' + svgIc('flame') + ' ' + m[0] + ' urgentes</button>';
      }
      if (o) {
        const m = o.textContent.match(/\d+/);
        ch.innerHTML += '<button disabled class="oldc">' + svgIc('clock') + ' ' + m[0] + ' con +3 días</button>';
      }
      (w || o).before(ch);
      w && w.remove();
      o && o.remove();
      const u = ch.querySelector('[data-f=urg]');
      if (u)
        u.onclick = () => {
          capFilter = st === 'urg' ? 'all' : 'urg';
          capF.st = capFilter;
          rCap();
        };
    }
    const fg = panel.querySelector('.fgrid'),
      q = $('cfq');
    if (fg && q) {
      const act = ['cat', 'sec', 'col'].filter((x) => capF[x] !== 'all').length;
      const wrap = document.createElement('div');
      wrap.className = 'frow';
      q.before(wrap);
      wrap.appendChild(q);
      const b = document.createElement('button');
      b.className = 'fbtn' + (act || capFopen ? ' on' : '');
      b.innerHTML = svgIc('filter') + (act ? '<span>' + act + '</span>' : '');
      b.setAttribute('aria-label', 'Filtros');
      wrap.appendChild(b);
      const x = $('gxls');
      if (x) {
        x.innerHTML = svgIc('excel');
        x.className = 'fbtn';
        x.setAttribute('aria-label', 'Excel');
        wrap.appendChild(x);
      }
      fg.style.display = capFopen ? '' : 'none';
      b.onclick = () => {
        capFopen = !capFopen;
        fg.style.display = capFopen ? '' : 'none';
        b.classList.toggle('on', capFopen || act > 0);
      };
      const cf = $('cf');
      if (cf) (cf.parentNode.removeChild(cf), fg.prepend(cf));
    }
    const ad = $('add');
    if (ad) {
      ad.innerHTML = svgIc('plus') + ' Nueva';
      ad.classList.add('addg');
    }
  }
  /* parte 3 · viene de: gestorías en 3 estados */
  const k = panel.querySelector('.kpi');
  if (k && k.children[1]) {
    const m = k.children[1].querySelector('.mut');
    if (m) m.textContent = 'en proceso';
  }
}
async function addEvid(c, file, res) {
  const b = await shrink(file);
  const i = c.photos || 0;
  await putPhoto(c.id + '_' + i, b);
  c.photos = i + 1;
  (c.phm = c.phm || [])[i] = { ts: Date.now(), by: meName(), res: !!res };
  (c.seg = c.seg || []).push({
    ts: Date.now(),
    tipo: 'foto',
    txt: res ? 'Foto de evidencia de que quedó resuelta' : 'Se agregó una foto de evidencia',
    by: meName(),
  });
  save();
}
if (!SGT.some((t) => t[0] === 'foto')) SGT.push(['foto', 'Evidencia', 'camera']);
function openPet(c) {
  /* parte 1 · viene de: gestorías en 3 estados */
  parte1: {
    if (c.k !== 'Petición') {
      /* parte 2 · viene de: base */
      parte2: {
        $('mbox').innerHTML = petHtml(c) + '<button class="btn sec" onclick="closeModal()">Cerrar</button>';
        $('modal').style.display = 'flex';
        bindPets($('mbox'));
      }
      break parte1;
    }
    const e = et3(c),
      ed = can('gestorias_editar'),
      datos = can('gestorias_datos'),
      tel = (c.tel || '').replace(/\D/g, ''),
      age = dayN(Date.now() - c.ts),
      me_ = meName(),
      users = teamNames();
    const fecha = (t) => new Date(t).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    let h =
      '<div id="sg" data-id="' +
      c.id +
      '" class="sg2v sg3">' +
      '<div class="sghero" style="--c:' +
      catC(c.cat) +
      '"><div class="sghd"><div class="sgic vsgic" style="background:' +
      catC(c.cat) +
      ';--e:' +
      ETC[e] +
      '">' +
      svgIc(CATI[c.cat] || 'pin') +
      '</div><div style="flex:1;min-width:0"><div class="sgt">' +
      esc(c.cat || 'Gestoría') +
      (c.urg === 'urgente' && e !== 'res' ? ' <span class="urgt">' + svgIc('flame') + 'Urgente</span>' : '') +
      '</div>' +
      '<div class="mut">' +
      (c.sec ? 'Secc. ' + pad(c.sec) : 'Sin sección') +
      (gCol(c) ? ' · ' + esc(gCol(c)) : '') +
      (e === 'res' || e === 'np'
        ? ''
        : ' · <b class="' + (age >= 7 ? 'warn' : '') + '">' + age + ' día' + (age === 1 ? '' : 's') + '</b>') +
      '</div></div></div>' +
      '<div class="sgdesc big">' +
      esc(c.t || 'Sin detalle') +
      '</div></div>' +
      stepper2(c) +
      (c.lon
        ? ''
        : '<div class="sgalert">' + svgIc('alert') + ' Sin ubicación: no sale en el mapa. <a href="#" id="sgloc2">Ubicar</a></div>') +
      '<div id="ph_' +
      c.id +
      '" class="sgph"></div>' +
      (datos && (c.nom || c.dir)
        ? '<div class="sgwho2">' +
          svgIc('user') +
          '<div><b>' +
          esc(c.nom || 'Sin nombre') +
          '</b>' +
          (c.dir ? '<div class="mut">' + esc(c.dir) + '</div>' : '') +
          '</div></div>'
        : '') +
      (datos && tel
        ? '<div class="sgcall"><a class="sgc1" id="sgcall" href="tel:' +
          tel +
          '">' +
          svgIc('phone') +
          ' Llamar</a><a class="sgc2" id="sgwa2" target="_blank" rel="noopener" href="' +
          sgWa(c) +
          '">' +
          svgIc('msg') +
          ' WhatsApp</a></div>'
        : '') +
      '<div class="sgpeople"><div>' +
      sgAv(c.by, '#c8102e') +
      '<span>Recibió</span><b>' +
      esc(c.by || '—') +
      '</b><em>' +
      fecha(c.ts) +
      '</em></div><div>' +
      sgAv(c.resp, '#f29900') +
      '<span>La atiende</span><b class="' +
      (c.resp ? '' : 'warn') +
      '">' +
      esc(c.resp || 'Nadie aún') +
      '</b><em>' +
      (c.dep && c.dep !== TEAM ? 'vía ' + esc(c.dep) : e === 'rec' ? 'Sin asignar' : 'Equipo') +
      '</em></div></div>';
    if (ed) {
      if (e === 'rec')
        h +=
          '<button class="btn sgmain" id="sgnext" style="background:' +
          ETC.pro +
          '">' +
          svgIc('hand') +
          ' La atiendo yo</button><button class="sglink" id="sgother">Asignar a otra persona</button><div id="sgpick" class="sgpick" hidden>' +
          users
            .filter((n) => n !== me_)
            .map((n) => '<button data-u="' + esc(n) + '">' + esc(n) + '</button>')
            .join('') +
          '</div>';
      else if (e === 'pro')
        h += '<button class="btn sgmain" id="sgnext" style="background:' + ETC.res + '">' + svgIc('check') + ' Marcar resuelta</button>';
      else if (e === 'res' && tel && datos && !avisado(c))
        h +=
          '<a class="btn sgmain" id="sgnext" target="_blank" rel="noopener" style="background:#1a9d2b" href="' +
          sgWa(Object.assign({}, c, { et: 'res' })) +
          '">' +
          svgIc('msg') +
          ' Avisarle que quedó resuelta</a>';
      else if (e === 'res')
        h += '<div class="sgdone">' + svgIc('check') + ' Resuelta' + (avisado(c) ? ' · ciudadano avisado' : '') + '</div>';
      h +=
        '<div class="sgnote"><input id="sgtxt" placeholder="Agregar nota: qué se hizo…"><button id="sgadd" aria-label="Guardar nota">' +
        svgIc('plus') +
        '</button></div>';
    }
    const L = sgLog(c);
    h +=
      '<details class="sgfold sghist" open><summary>' +
      svgIc('clock') +
      ' Historial <em>' +
      L.length +
      '</em>' +
      svgIc('chev') +
      '</summary><div class="sgtl">' +
      L.map((s) => {
        const t = SGT.find((x) => x[0] === s.tipo);
        const col = s.tipo === 'et' ? ETC[s.et] : s.tipo === 'alta' ? '#c8102e' : '#5f6368';
        const ttl = s.tipo === 'alta' ? 'Registrada' : s.tipo === 'et' ? ETN[s.et] : t ? t[1] : 'Nota';
        return (
          '<div class="sgi" style="--c:' +
          col +
          '"><i>' +
          svgIc(s.tipo === 'alta' ? 'plus' : s.tipo === 'et' ? 'flag' : t ? t[2] : 'pencil') +
          '</i><div><b>' +
          ttl +
          '</b>' +
          (s.txt ? '<div>' + esc(s.txt) + '</div>' : '') +
          '<div class="mut">' +
          fecha(s.ts) +
          (s.by ? ' · ' + esc(s.by) : '') +
          '</div></div></div>'
        );
      }).join('') +
      '</div></details>';
    h +=
      '<details class="sgfold"><summary>' +
      svgIc('gear') +
      ' Más opciones' +
      svgIc('chev') +
      '</summary><div class="sgmore">' +
      (ed
        ? '<label>¿Se canalizó a una dependencia?<select id="sgdep"><option value="">No, la resuelve el equipo</option>' +
          DEPS.slice(1)
            .map((n) => '<option' + (n === c.dep ? ' selected' : '') + '>' + esc(n) + '</option>')
            .join('') +
          '</select></label>' +
          (c.dep && c.dep !== TEAM
            ? '<label>Folio de la dependencia<input id="sgfol" placeholder="Ej. 072-12345" value="' + esc(c.fol || '') + '"></label>'
            : '') +
          (e !== 'rec'
            ? '<label>La atiende<select id="sgresp"><option value="">— Nadie —</option>' +
              [...new Set([...users, c.resp].filter(Boolean))]
                .map((n) => '<option' + (n === c.resp ? ' selected' : '') + '>' + esc(n) + '</option>')
                .join('') +
              '</select></label>'
            : '')
        : '') +
      '<div class="sgacts2">' +
      (c.lat ? '<button id="sggo">' + svgIc('map') + ' Ver en mapa</button>' : '') +
      (ed ? '<button id="sgloc">' + svgIc('mappin') + ' ' + (c.lon ? 'Corregir ubicación' : 'Ubicar') + '</button>' : '') +
      '<button id="sgsh">' +
      svgIc('share') +
      ' Compartir</button>' +
      (ed && e !== 'np' && e !== 'res' ? '<button id="sgnp">' + svgIc('ban') + ' No procede</button>' : '') +
      (ed && (e === 'res' || e === 'np') ? '<button id="sgre">' + svgIc('refresh') + ' Reabrir</button>' : '') +
      (can('borrar') ? '<button id="sgdel" class="warn">' + svgIc('trash') + ' Borrar</button>' : '') +
      '</div></div></details>' +
      '<button class="btn sec" id="sgclose">Cerrar</button></div>';
    $('mbox').innerHTML = h;
    $('modal').style.display = 'flex';
    $('mbox').scrollTop = 0;
    for (let i = 0; i < (c.photos || 0); i++)
      getPhoto(c.id + '_' + i).then((b) => {
        if (!b) return;
        const im = document.createElement('img');
        im.className = 'thumb';
        im.src = URL.createObjectURL(b);
        im.onclick = () => {
          $('photoimg').src = im.src;
          $('photo').style.display = 'flex';
        };
        const ph = document.getElementById('ph_' + c.id);
        if (ph) ph.appendChild(im);
      });
    const q = (id) => document.getElementById(id),
      re = () => {
        openPet(c);
        try {
          reqDraw();
        } catch (x) {}
      },
      log = (tipo, txt) => {
        (c.seg = c.seg || []).push({ ts: Date.now(), tipo, txt, by: me_ });
      };
    q('sgclose').onclick = () => {
      closeModal();
      try {
        if (tab === 'cap') render();
      } catch (x) {}
    };
    const nx = q('sgnext');
    if (nx) {
      if (e === 'rec')
        nx.onclick = () => {
          c.resp = me_;
          setEt(c, 'pro', 'La atiende ' + me_);
          toast('Ahora la atiendes tú');
          re();
        };
      else if (e === 'pro')
        nx.onclick = () => {
          const t = prompt('¿Cómo se resolvió? (opcional)');
          if (t === null) return;
          setEt(c, 'res', t || '');
          toast('Resuelta');
          re();
        };
      else if (e === 'res')
        nx.addEventListener('click', () => {
          log('wa', 'Se le avisó por WhatsApp que quedó resuelta');
          setEt(c, 'cer', '');
          setTimeout(re, 300);
        });
    }
    if (q('sgother'))
      q('sgother').onclick = () => {
        const p = q('sgpick');
        p.hidden = !p.hidden;
      };
    document.querySelectorAll('#sgpick [data-u]').forEach(
      (b) =>
        (b.onclick = () => {
          c.resp = b.dataset.u;
          setEt(c, 'pro', 'Asignada a ' + c.resp);
          toast('Asignada a ' + c.resp);
          re();
        }),
    );
    if (q('sgadd')) {
      const add = () => {
        const t = q('sgtxt').value.trim();
        if (!t) {
          q('sgtxt').focus();
          return;
        }
        log('nota', t);
        save();
        toast('Nota guardada');
        re();
      };
      q('sgadd').onclick = add;
      q('sgtxt').onkeydown = (ev) => {
        if (ev.key === 'Enter') add();
      };
    }
    if (q('sgcall'))
      q('sgcall').addEventListener('click', () => {
        if (ed) {
          log('llamada', 'Se le llamó');
          save();
        }
      });
    if (q('sgwa2'))
      q('sgwa2').addEventListener('click', () => {
        if (ed) {
          log('wa', 'Se le escribió por WhatsApp');
          save();
        }
      });
    if (q('sgdep'))
      q('sgdep').onchange = (ev) => {
        const v = ev.target.value;
        c.dep = v || TEAM;
        log('nota', v ? 'Canalizada a ' + v : 'La resuelve el equipo');
        if (et3(c) === 'rec') {
          if (!c.resp) c.resp = me_;
          setEt(c, 'pro', '');
        } else save();
        re();
      };
    if (q('sgfol'))
      q('sgfol').onchange = (ev) => {
        c.fol = ev.target.value.trim();
        log('nota', 'Folio: ' + (c.fol || '(sin folio)'));
        save();
      };
    if (q('sgresp'))
      q('sgresp').onchange = (ev) => {
        c.resp = ev.target.value;
        log('nota', 'La atiende: ' + (c.resp || 'nadie'));
        save();
        re();
      };
    const loc = () =>
      pickOnMap(
        (p) => {
          c.lon = +p[0].toFixed(5);
          c.lat = +p[1].toFixed(5);
          c.gsrc = 'mapa';
          const s = secAt(c.lon, c.lat);
          if (s) c.sec = s.s;
          log('nota', 'Ubicación marcada en el mapa');
          save(true);
          reqDraw();
          openPet(c);
        },
        () => openPet(c),
        c.lon ? [c.lon, c.lat] : null,
      );
    if (q('sgloc')) q('sgloc').onclick = loc;
    if (q('sgloc2'))
      q('sgloc2').onclick = (ev) => {
        ev.preventDefault();
        loc();
      };
    if (q('sggo'))
      q('sggo').onclick = () => {
        closeModal();
        if (tab !== 'hoy') {
          tab = 'hoy';
          try {
            render();
          } catch (x) {}
        }
        view.lon = c.lon;
        view.lat = c.lat;
        view.z = 17.5;
        try {
          setFollow(false);
          __sheet('min');
        } catch (x) {}
        reqDraw();
      };
    q('sgsh').onclick = () => sharePet(c);
    if (q('sgnp'))
      q('sgnp').onclick = () => {
        const t = prompt('¿Por qué no procede?');
        if (t === null) return;
        setEt(c, 'np', t);
        re();
      };
    if (q('sgre'))
      q('sgre').onclick = () => {
        setEt(c, c.resp ? 'pro' : 'rec', 'Reabierta');
        re();
      };
    if (q('sgdel'))
      q('sgdel').onclick = () => {
        if (confirm('¿Borrar esta gestoría?')) {
          S.caps = S.caps.filter((x) => x !== c);
          save();
          closeModal();
          try {
            render();
            reqDraw();
          } catch (x) {}
        }
      };
  }
  /* parte 3 · viene de: evidencias */
  if (c.k !== 'Petición') return;
  const sg = document.getElementById('sg');
  if (!sg) return;
  const ed = can('gestorias_editar'),
    e = et3(c);
  const ph = document.getElementById('ph_' + c.id);
  if (ph) {
    const w = document.createElement('div');
    w.className = 'evw';
    const n = c.photos || 0;
    w.innerHTML =
      '<div class="evh">' +
      svgIc('camera') +
      '<b>Evidencia</b><em>' +
      (n ? n + ' foto' + (n > 1 ? 's' : '') : 'sin fotos') +
      '</em>' +
      (ed
        ? '<label class="evadd">' +
          svgIc('plus') +
          ' Foto<input type="file" accept="image/*" capture="environment" id="evin" hidden></label>'
        : '') +
      '</div>';
    ph.before(w);
    w.appendChild(ph);
    /* etiqueta "Resuelta" sobre las fotos de cierre */
    const mo = new MutationObserver(() => {
      [...ph.querySelectorAll('img')].forEach((im, i) => {
        const m = (c.phm || [])[i];
        if (m && m.res && !im.parentNode.classList.contains('evr')) {
          const s = document.createElement('span');
          s.className = 'evr';
          im.replaceWith(s);
          s.appendChild(im);
          s.insertAdjacentHTML('beforeend', '<i>Resuelta</i>');
        }
      });
    });
    mo.observe(ph, { childList: true });
    const inp = document.getElementById('evin');
    if (inp)
      inp.onchange = async (ev) => {
        const f = ev.target.files[0];
        if (!f) return;
        await addEvid(c, f, e === 'res');
        toast('Evidencia guardada');
        openPet(c);
      };
  }
  /* al resolver: nota + foto opcional, sin ventanas emergentes */
  const nx = document.getElementById('sgnext');
  if (ed && nx && e === 'pro') {
    nx.onclick = () => {
      let box = document.getElementById('sgres');
      if (box) {
        box.remove();
        return;
      }
      box = document.createElement('div');
      box.id = 'sgres';
      box.className = 'sgres';
      box.innerHTML =
        '<textarea id="sgrtxt" rows="2" placeholder="¿Cómo se resolvió? (opcional)"></textarea><div class="sgrrow"><label class="evadd big">' +
        svgIc('camera') +
        '<span id="sgrph">Foto de evidencia</span><input type="file" accept="image/*" capture="environment" id="sgrin" hidden></label><button class="btn" id="sgrok" style="background:#1a9d2b">' +
        svgIc('check') +
        ' Confirmar</button></div>';
      nx.after(box);
      let file = null;
      document.getElementById('sgrin').onchange = (ev) => {
        file = ev.target.files[0] || null;
        document.getElementById('sgrph').textContent = file ? 'Foto lista ✓' : 'Foto de evidencia';
      };
      document.getElementById('sgrok').onclick = async () => {
        const t = document.getElementById('sgrtxt').value.trim();
        if (file) await addEvid(c, file, true);
        setEt(c, 'res', t);
        toast(file ? 'Resuelta con evidencia' : 'Resuelta');
        openPet(c);
        try {
          reqDraw();
        } catch (x) {}
      };
      document.getElementById('sgrtxt').focus();
    };
  }
}
/* la lista muestra cuántas fotos tiene */
function petHtml(c) {
  let h = gestoriaHtml(c).replace('>Cerrada</span>', '>Resuelta</span>');
  if (c.k === 'Petición' && c.photos) {
    h = h.replace('<div class="sgdesc">', '<div class="sgdesc"><span class="evn">' + svgIc('camera') + c.photos + '</span>');
  }
  return h;
}
