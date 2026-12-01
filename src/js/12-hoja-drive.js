/* Envío de gestorías a la hoja de Google en Drive. */

/* ubicar una gestoría existente desde su ficha */
function gsCfg() {
  return S.prefs.gs || null;
}
function gsRow(c) {
  const e = etOf(c),
    cerr = ETST[e] === 'res',
    tel = (c.tel || '').replace(/\D/g, '');
  const last = (c.seg || []).filter((x) => x.tipo !== 'et').slice(-1)[0];
  const hist = sgLog(c)
    .slice()
    .reverse()
    .map(
      (s) =>
        new Date(s.ts).toLocaleString('es-MX', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) +
        ' · ' +
        (s.tipo === 'alta' ? 'Registrada' : s.tipo === 'et' ? ETN[s.et] : (SGT.find((t) => t[0] === s.tipo) || [0, 'Nota'])[1]) +
        (s.txt ? ': ' + s.txt : '') +
        (s.by ? ' (' + s.by + ')' : ''),
    )
    .join('\n');
  const endTs = cerr
    ? (
        (c.seg || []).filter((s) => s.tipo === 'et' && ETST[s.et] === 'res').slice(-1)[0] ||
        (c.hist || []).filter((h) => h.st === 'res').slice(-1)[0] ||
        {}
      ).ts
    : null;
  return [
    'G-' + String(c.id).slice(-6),
    String(c.id),
    c.ts,
    c.cat || '',
    c.urg === 'urgente' ? 'Urgente' : 'Normal',
    e === 'cer' ? 'Cerrada' : ETN[e],
    cerr ? (endTs ? Math.max(0, Math.floor((endTs - c.ts) / 864e5)) : '') : null,
    c.sec ? pad(c.sec) : '',
    gCol(c) || '',
    c.dir || '',
    c.nom || '',
    tel,
    tel ? 'https://wa.me/' + (tel.length === 10 ? '52' + tel : tel) : '',
    c.ok ? 'Sí' : 'No',
    (c.t || '').replace(/\s+/g, ' '),
    c.dep || '',
    c.resp || '',
    c.fol || '',
    last ? last.txt : '',
    hist,
    c.lat ? 'https://maps.google.com/?q=' + c.lat + ',' + c.lon : '',
    c.by || '',
    null,
  ];
}
function gsHash(r) {
  let h = 0;
  const s = JSON.stringify(r);
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
let gsBusy = false,
  gsTimer = null,
  gsLast = null,
  gsErr = '';
function gsPending() {
  const cfg = gsCfg();
  if (!cfg) return { rows: [], del: [] };
  const sent = S.gsSent || {},
    rows = [],
    seen = {};
  S.caps.forEach((c) => {
    if (c.k !== 'Petición' || c.test || c.demo) return;
    seen[c.id] = 1;
    const r = gsRow(c),
      h = gsHash(r);
    if (sent[c.id] !== h) rows.push([r, h]);
  });
  return { rows, del: Object.keys(sent).filter((id) => !seen[id] && sent[id] !== 'del') };
}
async function gsFlush() {
  const cfg = gsCfg();
  if (!cfg || gsBusy || !navigator.onLine) return;
  const p = gsPending();
  if (!p.rows.length && !p.del.length) {
    gsUI();
    return;
  }
  gsBusy = true;
  gsUI();
  const batch = p.rows.slice(0, 40),
    del = p.del.slice(0, 40);
  const body = JSON.stringify({ tok: cfg.tok, rows: batch.map((x) => x[0]), del });
  let okk = false;
  try {
    const r = await fetch(cfg.url, { method: 'POST', body, headers: { 'Content-Type': 'text/plain;charset=utf-8' }, redirect: 'follow' });
    const j = await r.json();
    if (j.ok) okk = true;
    else gsErr = j.err === 'token' ? 'La clave no coincide con la del script' : 'Error en la hoja (' + (j.err || '?') + ')';
  } catch (e) {
    try {
      await fetch(cfg.url, { method: 'POST', body, mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' } });
      okk = true;
    } catch (e2) {
      gsErr = 'Sin conexión con la hoja';
    }
  }
  if (okk) {
    S.gsSent = S.gsSent || {};
    batch.forEach((x) => (S.gsSent[x[0][1]] = x[1]));
    del.forEach((id) => (S.gsSent[id] = 'del'));
    gsErr = '';
    gsLast = Date.now();
    guardarSinHoja(true);
  }
  gsBusy = false;
  gsUI();
  if (okk && (p.rows.length > batch.length || p.del.length > del.length)) setTimeout(gsFlush, 500);
}
addEventListener('online', () => setTimeout(gsFlush, 800));
setInterval(gsFlush, 60000);
setTimeout(gsFlush, 3000);
function gsUI() {
  const el = document.getElementById('gsst');
  if (!el) return;
  const cfg = gsCfg(),
    p = cfg ? gsPending() : { rows: [], del: [] },
    n = p.rows.length + p.del.length;
  el.innerHTML = !cfg
    ? '<span class="mut">No conectado</span>'
    : gsBusy
      ? '<b style="color:#f29900">Enviando…</b>'
      : gsErr
        ? '<b style="color:#d93025">' + esc(gsErr) + '</b>' + (n ? ' · ' + n + ' por enviar' : '')
        : n
          ? '<b style="color:#f29900">' + n + ' por enviar</b>' + (navigator.onLine ? '' : ' · sin internet, se mandan al volver la señal')
          : '<b style="color:#1a9d2b">Al día</b>' +
            (gsLast ? ' · último envío ' + new Date(gsLast).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }) : '');
}
function gsLink() {
  const c = gsCfg();
  if (!c) return '';
  return location.origin + location.pathname + '?drive=' + btoa(unescape(encodeURIComponent(c.url + '|' + c.tok))).replace(/=+$/, '');
}
(function () {
  const q = new URLSearchParams(location.search).get('drive');
  if (!q) return;
  try {
    const s = decodeURIComponent(escape(atob(q)));
    const i = s.lastIndexOf('|');
    const url = s.slice(0, i),
      tok = s.slice(i + 1);
    if (/^https:\/\/script\.google\.com\//.test(url) && tok) {
      S.prefs.gs = { url, tok };
      guardarSinHoja(true);
      setTimeout(() => toast('Teléfono conectado a la hoja de gestorías'), 600);
      setTimeout(gsFlush, 1500);
    }
  } catch (e) {}
  const u = new URL(location.href);
  u.searchParams.delete('drive');
  history.replaceState(null, '', u.pathname + u.search + u.hash);
})();
