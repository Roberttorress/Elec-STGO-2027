/* Día D reforzado: check-in con GPS, credencial QR, actas bloqueadas con código del RG y conteo rápido.
   Todo funciona sin servidor: lo que captura el representante viaja en el mismo mensaje de WhatsApp/SMS. */

/* ---------------- Generador de QR (modo byte, corrección M) ---------------- */
const QR = (() => {
  const ECC = {
    M: [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    L: [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
  };
  const NB = {
    M: [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    L: [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
  };
  const EB = { L: 1, M: 0 };
  const raw = (v) => {
    let r = (16 * v + 128) * v + 64;
    if (v >= 2) {
      const n = Math.floor(v / 7) + 2;
      r -= (25 * n - 10) * n - 55;
      if (v >= 7) r -= 36;
    }
    return r;
  };
  const dataCw = (v, e) => Math.floor(raw(v) / 8) - ECC[e][v] * NB[e][v];
  const mul = (x, y) => {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11d);
      z ^= ((y >>> i) & 1) * x;
    }
    return z;
  };
  const rsDiv = (d) => {
    const r = new Array(d).fill(0);
    r[d - 1] = 1;
    let root = 1;
    for (let i = 0; i < d; i++) {
      for (let j = 0; j < r.length; j++) {
        r[j] = mul(r[j], root);
        if (j + 1 < r.length) r[j] ^= r[j + 1];
      }
      root = mul(root, 0x02);
    }
    return r;
  };
  const rsRem = (data, div) => {
    const r = div.map(() => 0);
    for (const b of data) {
      const f = b ^ r.shift();
      r.push(0);
      div.forEach((c, i) => (r[i] ^= mul(c, f)));
    }
    return r;
  };
  const align = (v) => {
    if (v === 1) return [];
    const n = Math.floor(v / 7) + 2,
      step = v === 32 ? 26 : Math.ceil((v * 4 + 4) / (n * 2 - 2)) * 2,
      r = [6];
    for (let p = v * 4 + 10; r.length < n; p -= step) r.splice(1, 0, p);
    return r;
  };
  const bit = (x, i) => ((x >>> i) & 1) !== 0;
  function make(text, e) {
    e = e || 'M';
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let v = 1;
    for (; v <= 40; v++) {
      const cc = v <= 9 ? 8 : 16;
      if (4 + cc + bytes.length * 8 <= dataCw(v, e) * 8) break;
    }
    if (v > 40) throw new Error('Texto muy largo para un QR');
    const cc = v <= 9 ? 8 : 16,
      cap = dataCw(v, e) * 8,
      bb = [];
    const put = (val, n) => {
      for (let i = n - 1; i >= 0; i--) bb.push((val >>> i) & 1);
    };
    put(4, 4);
    put(bytes.length, cc);
    bytes.forEach((b) => put(b, 8));
    put(0, Math.min(4, cap - bb.length));
    put(0, (8 - (bb.length % 8)) % 8);
    for (let p = 0xec; bb.length < cap; p ^= 0xec ^ 0x11) put(p, 8);
    const data = [];
    for (let i = 0; i < bb.length; i += 8) data.push(bb.slice(i, i + 8).reduce((a, b) => (a << 1) | b, 0));
    /* bloques + corrección */
    const nb = NB[e][v],
      el = ECC[e][v],
      rc = Math.floor(raw(v) / 8),
      ns = nb - (rc % nb),
      sl = Math.floor(rc / nb),
      dv = rsDiv(el),
      blocks = [];
    for (let i = 0, k = 0; i < nb; i++) {
      const d = data.slice(k, k + sl - el + (i < ns ? 0 : 1));
      k += d.length;
      const ec = rsRem(d, dv);
      if (i < ns) d.push(0);
      blocks.push(d.concat(ec));
    }
    const cw = [];
    for (let i = 0; i < blocks[0].length; i++)
      blocks.forEach((b, j) => {
        if (i !== sl - el || j >= ns) cw.push(b[i]);
      });
    /* matriz */
    const size = v * 4 + 17,
      M = [],
      F = [];
    for (let i = 0; i < size; i++) {
      M.push(new Array(size).fill(false));
      F.push(new Array(size).fill(false));
    }
    const sf = (x, y, d) => {
      M[y][x] = d;
      F[y][x] = true;
    };
    for (let i = 0; i < size; i++) {
      sf(6, i, i % 2 === 0);
      sf(i, 6, i % 2 === 0);
    }
    [
      [3, 3],
      [size - 4, 3],
      [3, size - 4],
    ].forEach(([x, y]) => {
      for (let dy = -4; dy <= 4; dy++)
        for (let dx = -4; dx <= 4; dx++) {
          const dist = Math.max(Math.abs(dx), Math.abs(dy)),
            xx = x + dx,
            yy = y + dy;
          if (xx >= 0 && xx < size && yy >= 0 && yy < size) sf(xx, yy, dist !== 2 && dist !== 4);
        }
    });
    const ap = align(v),
      na = ap.length;
    for (let i = 0; i < na; i++)
      for (let j = 0; j < na; j++) {
        if ((i === 0 && j === 0) || (i === 0 && j === na - 1) || (i === na - 1 && j === 0)) continue;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) sf(ap[i] + dx, ap[j] + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    const fmt = (mask) => {
      const d = (EB[e] << 3) | mask;
      let r = d;
      for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const b = ((d << 10) | r) ^ 0x5412;
      for (let i = 0; i <= 5; i++) sf(8, i, bit(b, i));
      sf(8, 7, bit(b, 6));
      sf(8, 8, bit(b, 7));
      sf(7, 8, bit(b, 8));
      for (let i = 9; i < 15; i++) sf(14 - i, 8, bit(b, i));
      for (let i = 0; i < 8; i++) sf(size - 1 - i, 8, bit(b, i));
      for (let i = 8; i < 15; i++) sf(8, size - 15 + i, bit(b, i));
      sf(8, size - 8, true);
    };
    fmt(0);
    if (v >= 7) {
      let r = v;
      for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const b = (v << 12) | r;
      for (let i = 0; i < 18; i++) {
        const a = size - 11 + (i % 3),
          c = Math.floor(i / 3);
        sf(a, c, bit(b, i));
        sf(c, a, bit(b, i));
      }
    }
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert++)
        for (let j = 0; j < 2; j++) {
          const x = right - j,
            up = ((right + 1) & 2) === 0,
            y = up ? size - 1 - vert : vert;
          if (!F[y][x] && i < cw.length * 8) {
            M[y][x] = bit(cw[i >>> 3], 7 - (i & 7));
            i++;
          }
        }
    }
    const inv = (m, x, y) =>
      [
        (x + y) % 2 === 0,
        y % 2 === 0,
        x % 3 === 0,
        (x + y) % 3 === 0,
        (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
        ((x * y) % 2) + ((x * y) % 3) === 0,
        (((x * y) % 2) + ((x * y) % 3)) % 2 === 0,
        (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
      ][m];
    const apply = (m) => {
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) if (!F[y][x] && inv(m, x, y)) M[y][x] = !M[y][x];
    };
    const pen = () => {
      let p = 0,
        dark = 0;
      for (let y = 0; y < size; y++) {
        let rx = 1,
          ry = 1;
        for (let x = 0; x < size; x++) {
          if (M[y][x]) dark++;
          if (x > 0) {
            if (M[y][x] === M[y][x - 1]) rx++;
            else {
              if (rx >= 5) p += rx - 2;
              rx = 1;
            }
            if (M[x][y] === M[x - 1][y]) ry++;
            else {
              if (ry >= 5) p += ry - 2;
              ry = 1;
            }
          }
          if (x > 0 && y > 0 && M[y][x] === M[y - 1][x] && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x - 1]) p += 3;
        }
        if (rx >= 5) p += rx - 2;
        if (ry >= 5) p += ry - 2;
      }
      p += Math.floor(Math.abs((dark * 20) / (size * size) - 10)) * 10;
      return p;
    };
    let best = 0,
      bp = Infinity;
    for (let m = 0; m < 8; m++) {
      apply(m);
      fmt(m);
      const p = pen();
      if (p < bp) {
        bp = p;
        best = m;
      }
      apply(m);
    }
    apply(best);
    fmt(best);
    return M;
  }
  function svg(text, px, e) {
    const M = make(text, e),
      n = M.length,
      q = 4,
      t = n + 2 * q;
    let d = '';
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (M[y][x]) d += 'M' + (x + q) + ' ' + (y + q) + 'h1v1h-1z';
    return (
      '<svg class="qrsvg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
      t +
      ' ' +
      t +
      '"' +
      (px ? ' width="' + px + '" height="' + px + '"' : '') +
      ' shape-rendering="crispEdges"><rect width="' +
      t +
      '" height="' +
      t +
      '" fill="#fff"/><path d="' +
      d +
      '" fill="#000"/></svg>'
    );
  }
  return { make, svg };
})();

/* ---------------- utilidades ---------------- */
const ddCand = () => {
  try {
    return String(ROLES.c1.d || '').split('.')[0] || document.title;
  } catch (e) {
    return document.title;
  }
};
const ddApp = () => document.title || 'Campaña';
function ddHash(s) {
  let h = 0x811c9dc5;
  for (const ch of String(s)) {
    h ^= ch.codePointAt(0);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}
function inRings(lon, lat, rings) {
  let ins = false;
  (rings || []).forEach((r) => {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const xi = r[i][0],
        yi = r[i][1],
        xj = r[j][0],
        yj = r[j][1];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi + 1e-12) + xi) ins = !ins;
    }
  });
  return ins;
}
function metros(a, b) {
  const R = 6371000,
    r = Math.PI / 180,
    dLa = (b.lat - a.lat) * r,
    dLo = (b.lon - a.lon) * r,
    h = Math.sin(dLa / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}
/* llave de la campaña para los códigos de corrección; viaja en el link del representante */
if (!S.prefs.rep && !S.dd.cfg.k) {
  S.dd.cfg.k = Math.random().toString(36).slice(2, 10);
  try {
    save();
  } catch (e) {}
}
const ddUnlock = (id, lk) => String(ddHash((S.dd.cfg.k || 'dd') + '|' + id + '|' + lk) % 1000000).padStart(6, '0');

/* ---------------- viaja en el mensaje: GPS, bloqueo y correcciones ---------------- */
const _ddCode0 = ddCode;
ddCode = function (id) {
  let s = _ddCode0(id);
  const x = cg(id);
  if (x.gk) s += '|g=' + [x.gk.h.replace(':', ''), (+x.gk.la).toFixed(5), (+x.gk.lo).toFixed(5), Math.round(x.gk.ac || 0), x.gk.ok ? 1 : 0, Math.round(x.gk.m || 0)].join(',');
  if (x.lk) s += '|lk=' + x.lk;
  if (x.u) s += '|u=' + x.u;
  return s;
};
const _ddMsg0 = ddMsg;
ddMsg = function (id) {
  const L = _ddMsg0(id).split('\n'),
    x = cg(id),
    add = [];
  if (x.gk) add.push('📍 Llegó ' + x.gk.h + (x.gk.ok ? ' · dentro de su sección' : ' · FUERA de su sección (' + fmt(Math.round(x.gk.m || 0)) + ' m de la casilla)'));
  if (x.lk) add.push('🔐 Acta bloqueada' + (x.u ? ' · corregida ' + x.u + (x.u > 1 ? ' veces' : ' vez') : ''));
  L.splice(L.length - 1, 0, ...add);
  return L.join('\n');
};
const _ddParse0 = ddParse;
ddParse = function (txt) {
  const out = _ddParse0(txt);
  out.forEach((o) => {
    const m = new RegExp('#DD\\|' + o.id.replace(/[-]/g, '\\-') + '\\|(\\S*)').exec(txt);
    if (!m) return;
    m[1].split('|').forEach((kv) => {
      const i = kv.indexOf('=');
      if (i < 0) return;
      const k = kv.slice(0, i),
        val = kv.slice(i + 1);
      if (k === 'g') {
        const q = val.split(',');
        if (q.length >= 5) o.gk = { h: q[0].slice(0, 2) + ':' + q[0].slice(2), la: +q[1], lo: +q[2], ac: +q[3], ok: q[4] === '1', m: +(q[5] || 0) };
      } else if (k === 'lk') o.lk = +val;
      else if (k === 'u') o.u = +val;
    });
  });
  return out;
};
const _ddMerge0 = ddMerge;
ddMerge = function (o) {
  const r = _ddMerge0(o);
  if (r) {
    const x = cset(o.id);
    if (o.gk) x.gk = o.gk;
    x.lk = o.lk || 0;
    if (o.u) x.u = o.u;
  }
  return r;
};

/* ---------------- editor de casilla: GPS, credenciales y bloqueo ---------------- */
const _ddEditor0 = ddEditor;
ddEditor = function (box, id, mode) {
  _ddEditor0(box, id, mode);
  try {
    ddPlus(box, id, mode);
  } catch (e) {
    console.error(e);
  }
};
function ddPlus(box, id, mode) {
  const c = CASM[id],
    x = cg(id),
    rp = mode === 'rep',
    re = () => ddEditor(box, id, mode);
  /* 1. check-in con GPS */
  const ib = box.querySelector('section[data-x="inst"] .ddxb');
  if (ib) {
    const g = x.gk;
    const div = document.createElement('div');
    div.className = 'ddgps' + (g ? (g.ok ? ' ok' : ' out') : '');
    div.innerHTML = g
      ? svgIc(g.ok ? 'check' : 'alert') +
        '<span><b>' +
        (g.ok ? 'Llegada confirmada con GPS' : 'Llegada registrada fuera de su sección') +
        '</b><em>' +
        g.h +
        ' · ' +
        (g.ok ? 'dentro de la sección ' + pad(c.s) : 'a ' + fmt(Math.round(g.m || 0)) + ' m de la casilla') +
        ' · precisión ±' +
        Math.round(g.ac || 0) +
        ' m</em></span>' +
        (rp ? '<button type="button" class="pyed" id="e_gps">' + svgIc('refresh') + ' Repetir</button>' : '')
      : rp
        ? '<button type="button" class="btn" id="e_gps">' + svgIc('mappin') + ' Registrar mi llegada con GPS</button><em class="mut">Confirma que estás en tu casilla. Se manda junto con tu reporte.</em>'
        : svgIc('mappin') + '<span><b>Sin check-in de GPS</b><em>El representante lo registra desde su link al llegar.</em></span>';
    ib.prepend(div);
    const gb = box.querySelector('#e_gps');
    if (gb)
      gb.onclick = () => {
        if (!navigator.geolocation) return toast('Este teléfono no tiene GPS disponible');
        gb.disabled = true;
        toast('Buscando tu ubicación…');
        navigator.geolocation.getCurrentPosition(
          (p) => {
            const la = p.coords.latitude,
              lo = p.coords.longitude,
              ac = p.coords.accuracy || 0,
              cp = c.g ? casPos(c.g) : null,
              m = cp ? metros({ lat: la, lon: lo }, cp) : 0,
              ok = inRings(lo, la, SB[c.s].rings) || (cp && m <= 250 + Math.min(ac, 250));
            const y = cset(id);
            y.gk = { h: now5(), la, lo, ac, ok: !!ok, m };
            if (!y.i) y.i = y.gk.h;
            if (rp) y.rp = true;
            save(true);
            toast(ok ? 'Llegada confirmada. Ahora toca Guardar y enviar.' : 'Quedó registrada, pero estás fuera de tu sección');
            re();
          },
          (err) => {
            gb.disabled = false;
            toast(err && err.code === 1 ? 'Da permiso de ubicación al navegador para registrar tu llegada' : 'No se pudo obtener tu ubicación. Intenta al aire libre.');
          },
          { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 },
        );
      };
  }
  /* 2. credenciales QR (coordinación) */
  if (!rp) {
    const rb = box.querySelector('section[data-x="reps"] .ddxb');
    if (rb && (x.np || x.ns)) {
      const d = document.createElement('div');
      d.className = 'row ddcredr';
      d.innerHTML =
        (x.np ? '<button type="button" class="btn sec sm" data-cred="p">' + svgIc('qr') + ' Credencial del propietario</button>' : '') +
        (x.ns ? '<button type="button" class="btn sec sm" data-cred="s">' + svgIc('qr') + ' Credencial del suplente</button>' : '');
      rb.appendChild(d);
      d.querySelectorAll('[data-cred]').forEach((b) => (b.onclick = () => credOpen(id, b.dataset.cred)));
    }
  }
  /* 3. acta bloqueada */
  const ab = box.querySelector('section[data-x="acta"] .ddxb');
  if (ab && x.lk && hasActa(x)) {
    ab.querySelectorAll('[data-av],#e_tv').forEach((i) => (i.disabled = true));
    const d = document.createElement('div');
    d.className = 'ddlock';
    const hh = new Date(x.lk).toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' });
    d.innerHTML = rp
      ? svgIc('lock') +
        '<div><b>Acta enviada y bloqueada a las ' +
        hh +
        '</b><span>Para corregirla, pide el código a tu RG o coordinador.</span><div class="ddlockf"><input id="e_uc" inputmode="numeric" maxlength="6" placeholder="Código de 6 dígitos" autocomplete="one-time-code"><button type="button" class="btn sm" id="e_unl">Desbloquear</button></div></div>'
      : svgIc('lock') +
        '<div><b>Acta bloqueada desde las ' +
        hh +
        (x.u ? ' · corregida ' + x.u + (x.u > 1 ? ' veces' : ' vez') : '') +
        '</b><span>Si el representante necesita corregirla, dale este código:</span><div class="ddcode">' +
        ddUnlock(id, x.lk) +
        '</div><button type="button" class="sglink" id="e_unl2">Corregirla yo (queda registrado)</button></div>';
    ab.prepend(d);
    const unlock = (who) => {
      const y = cset(id);
      (y.lg = y.lg || []).push({ t: Date.now(), h: now5(), q: who, a: Object.assign({}, y.a), tv: y.tv });
      y.lk = 0;
      y.u = (y.u || 0) + 1;
      save(true);
      toast('Acta desbloqueada. Corrige y vuelve a enviar.');
      box._open = 'acta';
      re();
    };
    const ub = d.querySelector('#e_unl');
    if (ub)
      ub.onclick = () => {
        const v = (d.querySelector('#e_uc').value || '').replace(/\D/g, '');
        if (v.length !== 6) return toast('El código tiene 6 dígitos');
        if (v !== ddUnlock(id, x.lk)) return toast('Ese código no es correcto');
        unlock('Corrección con código del RG');
      };
    const u2 = d.querySelector('#e_unl2');
    if (u2) u2.onclick = () => confirm('¿Desbloquear el acta para corregirla? Quedará registrado.') && unlock('Corrección por coordinación (' + meName() + ')');
  }
  if (ab && (x.lg || []).length && !rp) {
    const d = document.createElement('details');
    d.className = 'ddlog';
    d.innerHTML =
      '<summary>Historial de correcciones (' +
      x.lg.length +
      ')</summary>' +
      x.lg
        .map((l) => {
          const b = { d: 0, m: 0, c: 0, x: 0 };
          S.dd.cfg.p.forEach((p) => (b[p.b] += +(l.a || {})[p.k] || 0));
          return (
            '<div><b>' +
            new Date(l.t).toLocaleString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) +
            '</b> · ' +
            esc(l.q) +
            '<br><span class="mut">Antes: ' +
            Object.keys(BLOC)
              .map((k) => BLOC[k][0].split(' ')[0] + ' ' + b[k])
              .join(' · ') +
            '</span></div>'
          );
        })
        .join('');
    ab.appendChild(d);
  }
}

/* ---------------- credencial ---------------- */
function credHtml(id, who) {
  const c = CASM[id],
    x = cg(id),
    n = who === 's' ? x.ns : x.np,
    rol = who === 's' ? 'Suplente' : 'Propietario';
  let qr = '';
  try {
    qr = QR.svg(repLink(id), 0, 'L');
  } catch (e) {
    qr = '<div class="mut">No se pudo generar el QR</div>';
  }
  return (
    '<div class="cred"><div class="credh"><b>' +
    esc(ddApp()) +
    '</b><span>' +
    esc(ddCand()) +
    '</span></div><div class="credb"><div class="credr">Representante de casilla · ' +
    rol +
    '</div><div class="credn">' +
    esc(n || '') +
    '</div><div class="credc"><b>Sección ' +
    pad(c.s) +
    ' · ' +
    esc(casName(c.code)) +
    '</b>' +
    (c.g ? '<span>' + esc(c.g.lg || '') + '</span>' : '') +
    '</div><div class="credq">' +
    qr +
    '</div><div class="credf">Escanéalo para abrir tu casilla en la app</div></div></div>'
  );
}
function credOpen(id, who) {
  $('mbox').innerHTML =
    '<h2 style="margin:0 46px 8px 0">Credencial</h2>' +
      credHtml(id, who) +
      '<div class="row" style="margin-top:12px"><button class="btn" id="crpr">' +
      svgIc('print') +
      ' Imprimir</button><button class="btn sec" id="crx">Cerrar</button></div>';
  $('modal').style.display = 'flex';
  $('crpr').onclick = () => credPrint([[id, who]]);
  $('crx').onclick = closeModal;
}
function credPrint(list) {
  const css =
    '@page{size:letter;margin:10mm}body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#111}.g{display:flex;flex-wrap:wrap;gap:6mm}.cred{width:60mm;border:1px solid #bbb;border-radius:4mm;overflow:hidden;break-inside:avoid;page-break-inside:avoid}.credh{background:' +
    (getComputedStyle(document.documentElement).getPropertyValue('--b').trim() || '#c8102e') +
    ';color:#fff;padding:3mm 4mm}.credh b{display:block;font-size:13pt}.credh span{font-size:9pt}.credb{padding:3mm 4mm;text-align:center}.credr{font-size:8pt;color:#555}.credn{font-size:12pt;font-weight:600;margin:1mm 0 2mm}.credc{font-size:9pt}.credc b{display:block}.credc span{color:#555}.credq svg{width:36mm;height:36mm;margin:2mm auto 0;display:block}.credf{font-size:7pt;color:#666}';
  const html = '<!doctype html><html><head><meta charset="utf-8"><title>Credenciales</title><style>' + css + '</style></head><body><div class="g">' + list.map((a) => credHtml(a[0], a[1])).join('') + '</div><script>setTimeout(function(){print()},300)<\/script></body></html>';
  const w = window.open('', '_blank');
  if (!w) return toast('Permite ventanas emergentes para imprimir');
  w.document.open();
  w.document.write(html);
  w.document.close();
}
function credAll() {
  const L = [];
  CASL.forEach((c) => {
    const x = cg(c.id);
    if (x.np) L.push([c.id, 'p']);
    if (x.ns) L.push([c.id, 's']);
  });
  if (!L.length) return toast('Todavía no hay representantes con nombre');
  credPrint(L);
}

/* ---------------- conteo rápido ---------------- */
function ddQuick(list) {
  list = list || CASL;
  const rows = list
    .map((c) => {
      const x = cg(c.id);
      if (!hasActa(x)) return null;
      const b = { d: 0, m: 0, c: 0, x: 0 };
      S.dd.cfg.p.forEach((p) => (b[p.b] += +x.a[p.k] || 0));
      const t = b.d + b.m + b.c + b.x;
      return t ? { z: c.z, ln: lnC(c), b } : null;
    })
    .filter(Boolean);
  const N = list.length;
  if (rows.length < 5 || rows.length < N * 0.03) return { n: rows.length, N, ok: false };
  const zones = {};
  list.forEach((c) => ((zones[c.z] = zones[c.z] || { ln: 0, r: [] }).ln += lnC(c)));
  rows.forEach((r) => zones[r.z].r.push(r));
  const allR = rows;
  const proj = (pick) => {
    const tot = { d: 0, m: 0, c: 0, x: 0 };
    Object.values(zones).forEach((z) => {
      let R = pick(z.r.length ? z.r : allR);
      const ln = R.reduce((a, r) => a + r.ln, 0) || 1;
      Object.keys(tot).forEach((k) => (tot[k] += (R.reduce((a, r) => a + r.b[k], 0) / ln) * z.ln));
    });
    const s = tot.d + tot.m + tot.c + tot.x || 1;
    const out = {};
    Object.keys(tot).forEach((k) => (out[k] = (100 * tot[k]) / s));
    return out;
  };
  const base = proj((R) => R);
  const sims = [];
  for (let it = 0; it < 400; it++)
    sims.push(
      proj((R) => {
        const o = [];
        for (let i = 0; i < R.length; i++) o.push(R[(Math.random() * R.length) | 0]);
        return o;
      }),
    );
  const ci = {};
  Object.keys(base).forEach((k) => {
    const v = sims.map((s) => s[k]).sort((a, b) => a - b);
    ci[k] = [v[Math.floor(v.length * 0.025)], v[Math.floor(v.length * 0.975)]];
  });
  const win = sims.filter((s) => s.d > Math.max(s.m, s.c)).length / sims.length;
  return { n: rows.length, N, ok: true, p: base, ci, win };
}
function ddQuickHtml(list) {
  const q = ddQuick(list);
  if (!q.ok)
    return (
      '<div class="card ddq"><b>Conteo rápido</b><div class="mut">Aparece cuando lleguen al menos ' +
      Math.max(5, Math.ceil(q.N * 0.03)) +
      ' actas (van ' +
      q.n +
      ').</div></div>'
    );
  const pc = (v) => v.toFixed(1) + '%';
  const ks = Object.keys(q.p).sort((a, b) => q.p[b] - q.p[a]);
  const w = Math.round(q.win * 100);
  return (
    '<div class="card ddq"><div class="ddqh"><b>Conteo rápido</b><span class="mut">Proyección con ' +
    q.n +
    ' de ' +
    q.N +
    ' actas</span></div>' +
    ks
      .map(
        (k) =>
          '<div class="ddqr"><span><i style="background:' +
          BLOC[k][1] +
          '"></i>' +
          esc(BLOC[k][0]) +
          '</span><b>' +
          pc(q.p[k]) +
          '</b><em>' +
          pc(q.ci[k][0]) +
          ' a ' +
          pc(q.ci[k][1]) +
          '</em></div>',
      )
      .join('') +
    '<div class="ddqw' +
    (w >= 50 ? ' up' : ' down') +
    '">' +
    esc(BLOC.d[0].split(' (')[0]) +
    ' gana en <b>' +
    w +
    ' de cada 100</b> simulaciones.</div><div class="mut ddqn">Se calcula por zona con la lista nominal de cada casilla. Las primeras actas suelen ser de casillas cercanas; tómalo con calma hasta pasar el 30%.</div></div>'
  );
}
