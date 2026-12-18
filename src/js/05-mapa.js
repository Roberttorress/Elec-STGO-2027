/* El mapa: lienzo, proyección, dibujo de secciones y recorridos, gestos, zoom, encuadre, ubicación GPS, buscador y ficha de sección. */

const cv = $('cv'),
  ctx = cv.getContext('2d');
let W = 0,
  H = 0,
  DPR = 1;
const TS = 256,
  Z0 = 16;
const lx = (lon, z) => ((lon + 180) / 360) * TS * 2 ** z,
  ly = (lat, z) => {
    const r = (lat * Math.PI) / 180;
    return ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * TS * 2 ** z;
  };
const ilx = (x, z) => (x / (TS * 2 ** z)) * 360 - 180,
  ily = (y, z) => {
    const n = Math.PI - (2 * Math.PI * y) / (TS * 2 ** z);
    return (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  };
const X0 = lx(-100.35, Z0),
  Y0 = ly(25.74, Z0);
const wx = (lon) => lx(lon, Z0) - X0,
  wy = (lat) => ly(lat, Z0) - Y0;
/* Santiago mide unas 14 veces lo que el DL02: el mapa debe poder alejarse más para que quepa completo */
var ZMIN = 9.5;
let view = { lon: -100.2, lat: 25.4, z: 11 };
function mkPath(rings, close) {
  const p = new Path2D();
  rings.forEach((r) => {
    r.forEach((q, i) => (i ? p.lineTo(wx(q[0]), wy(q[1])) : p.moveTo(wx(q[0]), wy(q[1]))));
    if (close) p.closePath();
  });
  return p;
}
const P_STREETS = new Path2D();
SEG.forEach((s) => {
  P_STREETS.moveTo(wx(s[0]), wy(s[1]));
  P_STREETS.lineTo(wx(s[2]), wy(s[3]));
});
const P_OUTER = mkPath([OUTER], true);
const P_CAT = {};
Object.keys(CAT).forEach((k) => (P_CAT[k] = new Path2D()));
const P_BORD = new Path2D();
SECS.forEach((x) => {
  x.path = mkPath(x.rings, true);
  P_CAT[x.cat].addPath(x.path);
  P_BORD.addPath(x.path);
  const r = x.rings.reduce((a, b) => (b.length > a.length ? b : a));
  let sx = 0,
    sy = 0;
  r.forEach((p) => {
    sx += p[0];
    sy += p[1];
  });
  x.c = [sx / r.length, sy / r.length];
});
DAYS.forEach((d) => {
  d.path = null;
});
const routePath = (d) => d.path || (d.path = mkPath([d.coords], false));
let tiles = {},
  useTiles = navigator.onLine,
  tileFail = 0,
  drawQ = false;
function tile(z, x, y) {
  const k = z + '/' + x + '/' + y;
  let t = tiles[k];
  if (t) return t;
  const im = new Image();
  t = tiles[k] = { im, ok: false };
  im.onload = () => {
    t.ok = true;
    reqDraw();
  };
  im.onerror = () => {
    t.err = true;
    if (++tileFail > 6 && useTiles) {
      useTiles = false;
      stat('Sin internet: se ven las calles guardadas');
      reqDraw();
    }
  };
  im.src = 'https://tile.openstreetmap.org/' + k + '.png';
  return t;
}
function ajustarLienzo() {
  DPR = Math.min(2, window.devicePixelRatio || 1);
  W = cv.clientWidth;
  H = cv.clientHeight;
  cv.width = W * DPR;
  cv.height = H * DPR;
  reqDraw();
}
window.addEventListener('resize', ajustarLienzo);
window.addEventListener('orientationchange', () => setTimeout(resize, 300));
if (window.visualViewport)
  visualViewport.addEventListener('resize', () => {
    if (!document.activeElement || !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      window.scrollTo(0, 0);
      resize();
    }
  });
document.addEventListener('focusout', () =>
  setTimeout(() => {
    window.scrollTo(0, 0);
    resize();
  }, 120),
);
const sc = () => 2 ** (view.z - Z0),
  cw = () => [wx(view.lon), wy(view.lat)];
function proj(lon, lat) {
  const s = sc(),
    c = cw();
  return [(wx(lon) - c[0]) * s + W / 2, (wy(lat) - c[1]) * s + H / 2];
}
function unproj(px, py) {
  const s = sc(),
    c = cw();
  const X = (px - W / 2) / s + c[0] + X0,
    Y = (py - H / 2) / s + c[1] + Y0;
  return [ilx(X, Z0), ily(Y, Z0)];
}
const mPerPx = () => (40075016 * Math.cos((view.lat * Math.PI) / 180)) / (TS * 2 ** view.z);
let _mbg = null,
  _mbgT = 0;
const mapBg = () => {
  const n = performance.now();
  if (!_mbg || n - _mbgT > 2000) {
    _mbg = getComputedStyle(document.body).getPropertyValue('--mapbg').trim() || '#f3efe6';
    _mbgT = n;
  }
  return _mbg;
};
function reqDraw() {
  if (drawQ) return;
  drawQ = true;
  requestAnimationFrame(() => {
    drawQ = false;
    draw();
  });
}
let cur = null,
  me = null,
  sel = null,
  hl = null,
  follow = false,
  fitAll = false,
  _auto = null;
const dark = () => matchMedia('(prefers-color-scheme:dark)').matches && !S.prefs.hc;
let rellenoResultado = (x) => [CAT[x.cat].c, (0.2 + (Math.min(x.mg, 0.2) / 0.2) * 0.32) * (dark() ? 1.15 : 1)],
  secSub = null;
function draw() {
  if (!W) return;
  const s = sc(),
    c = cw();
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = mapBg();
  ctx.fillRect(0, 0, W, H);
  if (useTiles) {
    const zi = Math.max(9, Math.min(19, Math.round(view.z))),
      k = 2 ** (view.z - zi),
      cx = lx(view.lon, zi),
      cy = ly(view.lat, zi);
    const x0 = Math.floor((cx - W / 2 / k) / TS),
      x1 = Math.floor((cx + W / 2 / k) / TS),
      y0 = Math.floor((cy - H / 2 / k) / TS),
      y1 = Math.floor((cy + H / 2 / k) / TS);
    for (let x = x0; x <= x1; x++)
      for (let y = y0; y <= y1; y++) {
        const t = tile(zi, x, y);
        if (t.ok) ctx.drawImage(t.im, (x * TS - cx) * k + W / 2, (y * TS - cy) * k + H / 2, TS * k + 0.6, TS * k + 0.6);
      }
    ctx.fillStyle = dark() ? '#0004' : '#ffffff1f';
    ctx.fillRect(0, 0, W, H);
  }
  ctx.setTransform(DPR * s, 0, 0, DPR * s, DPR * (W / 2 - c[0] * s), DPR * (H / 2 - c[1] * s));
  if (!useTiles) {
    ctx.strokeStyle = dark() ? '#4a4a4a' : '#b9b4a8';
    ctx.lineWidth = (view.z >= 16 ? 1.6 : 1) / s;
    ctx.stroke(P_STREETS);
  }
  {
    ctx.save();
    const big = new Path2D();
    big.rect(c[0] - W / s, c[1] - H / s, (2 * W) / s, (2 * H) / s);
    big.addPath(P_OUTER);
    ctx.fillStyle = dark() ? '#000' : '#fff';
    ctx.globalAlpha = dark() ? 0.45 : 0.5;
    ctx.fill(big, 'evenodd');
    ctx.restore();
  }
  const cs = cur ? new Set(cur.secs) : null;
  SECS.forEach((x) => {
    const f = secFill(x);
    ctx.fillStyle = f[0];
    ctx.globalAlpha = (cur ? 0.4 : 1) * f[1];
    ctx.fill(x.path);
  });
  ctx.globalAlpha = 1;
  if (lyGray() && typeof DONESEC !== 'undefined' && (DONESEC.size || (window.DONEPART && DONEPART.size))) {
    ctx.fillStyle = dark() ? '#4a4a4e' : '#9a9a9a';
    SECS.forEach((x) => {
      if (DONESEC.has(x.s)) {
        ctx.globalAlpha = cur ? 0.3 : 0.78;
        ctx.fill(x.path);
      } else if (window.DONEPART && DONEPART.has(x.s)) {
        ctx.globalAlpha = cur ? 0.2 : 0.42;
        ctx.fill(x.path);
      }
    });
    ctx.globalAlpha = 1;
  }
  if (cs)
    SECS.forEach((x) => {
      if (cs.has(x.s)) {
        ctx.fillStyle = secFill(x)[0];
        ctx.globalAlpha = 0.42;
        ctx.fill(x.path);
        ctx.globalAlpha = 1;
      }
    });
  if (sel) {
    ctx.fillStyle = secFill(sel)[0];
    ctx.globalAlpha = 0.55;
    ctx.fill(sel.path);
    ctx.globalAlpha = 1;
    if (typeof LY === 'function' && typeof encIs === 'function' && encIs('pel')) {
      ctx.strokeStyle = dark() ? '#fff' : '#15181d';
      ctx.lineWidth = 2.6 / s;
      ctx.stroke(sel.path);
    }
  }
  if (hl)
    hl.forEach((x) => {
      ctx.strokeStyle = '#e0119d';
      ctx.lineWidth = 4 / s;
      ctx.stroke(x.path);
    });
  ctx.strokeStyle = dark() ? '#ffffff40' : '#ffffffd0';
  ctx.lineWidth = 1.1 / s;
  ctx.stroke(P_BORD);
  if (cs) {
    ctx.strokeStyle = CM[cur.f];
    ctx.lineWidth = 2.5 / s;
    SECS.forEach((x) => {
      if (cs.has(x.s)) ctx.stroke(x.path);
    });
  }
  ctx.strokeStyle = '#000';
  ctx.lineWidth = 3 / s;
  ctx.stroke(P_OUTER);
  if (cur && !cur.test) {
    const p = routePath(cur),
      enCalle = street.on && street.d === cur;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    /* en modo calle el resto de la ruta va tenue y solo resalta el tramo que sigue */
    ctx.globalAlpha = enCalle ? 0.3 : 1;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = (enCalle ? 7 : 10) / s;
    ctx.stroke(p);
    ctx.strokeStyle = CM[cur.f];
    ctx.lineWidth = (enCalle ? 4 : 6) / s;
    ctx.stroke(p);
    ctx.globalAlpha = 1;
    const pr = dd(cur).prog || 0;
    if (pr > 0) {
      ctx.beginPath();
      for (let i = 0; i <= Math.min(pr, cur.coords.length - 1); i++) {
        const q = cur.coords[i];
        i ? ctx.lineTo(wx(q[0]), wy(q[1])) : ctx.moveTo(wx(q[0]), wy(q[1]));
      }
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 6.5 / s;
      ctx.stroke();
      ctx.strokeStyle = '#9aa0a8';
      ctx.lineWidth = 3.6 / s;
      ctx.stroke();
    }
    if (street.on && street.d === cur) tramo(cur, s);
    else if (view.z >= 14) arrows(cur, s);
  }
  if (!cur && drawOver) drawOver(s);
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  /* Santiago es grande: los números de sección se ven desde el municipio completo (en el centro, donde no caben, se muestran al acercar) */
  if (view.z >= 9.5) {
    const fs = Math.round(Math.max(10, Math.min(14, 10 + (view.z - 10.5) * 1.2)));
    ctx.font = '700 ' + fs + 'px system-ui';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3;
    ctx.strokeStyle = dark() ? '#000c' : '#fffd';
    ctx.fillStyle = dark() ? '#eee' : '#222';
    const sub = secSub && view.z >= 12.4 ? secSub : null,
      taken = [],
      bw = fs * 2.6,
      bh = fs * (sub ? 2.3 : 1.25);
    const pri = (x) => ((sel && sel.s === x.s) || (cur && cur.secs.includes(x.s)) ? 0 : 1);
    SECS.slice()
      .sort((a, b) => pri(a) - pri(b))
      .forEach((x) => {
        const q = proj(x.c[0], x.c[1]);
        if (q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > H + 20) return;
        if (taken.some((t) => Math.abs(t[0] - q[0]) < bw && Math.abs(t[1] - q[1]) < bh)) return;
        taken.push(q);
        ctx.strokeText(pad(x.s), q[0], q[1]);
        ctx.fillText(pad(x.s), q[0], q[1]);
        if (sub) {
          const t2 = sub(x);
          if (t2) {
            ctx.strokeText(t2, q[0], q[1] + fs + 1);
            ctx.fillText(t2, q[0], q[1] + fs + 1);
          }
        }
      });
    ctx.textBaseline = 'alphabetic';
  }
  if (cur && !cur.test) {
    dot(proj(...cur.coords[0]), '#1a9d2b', 'Inicio');
    dot(proj(...cur.coords.at(-1)), '#000', 'Fin');
    if (street.on && street.next) {
      const q = proj(...cur.coords[street.next.i]);
      ctx.beginPath();
      ctx.arc(q[0], q[1], 8, 0, 7);
      ctx.strokeStyle = '#e0119d';
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }
  if (view.z >= 16.5)
    S.tally.forEach((t) => {
      if (!t.lon) return;
      const q = proj(t.lon, t.lat);
      if (q[0] < 0 || q[0] > W || q[1] < 0 || q[1] > H) return;
      ctx.beginPath();
      ctx.arc(q[0], q[1], 4, 0, 7);
      ctx.fillStyle = TALLY[t.r].c;
      ctx.fill();
    });
  if (drawTop) drawTop();
  drawCalor();
  drawCasillas();
  drawEscuelas();
  drawPuntosExtra();
  drawCallouts();
  if (!window.MAE && view.z >= 14)
    S.caps.forEach((k) => {
      if (!k.lon || k.k === 'Petición') return;
      const q = proj(k.lon, k.lat);
      if (q[0] < -20 || q[0] > W + 20 || q[1] < -20 || q[1] > H + 20) return;
      ctx.beginPath();
      ctx.arc(q[0], q[1], 13, 0, 7);
      ctx.fillStyle = k.st ? (k.st === 'res' ? '#1a9d2b' : k.st === 'gest' ? '#f29900' : '#d93025') : '#555';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
      {
        const sc = 15 / 24;
        ctx.save();
        ctx.translate(q[0] - 12 * sc, q[1] - 12 * sc);
        ctx.scale(sc, sc);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2.6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        icP(k.k === 'Petición' ? CATI[k.cat] || 'pin' : { Contacto: 'handshake', Incidencia: 'alert', Nota: 'msg' }[k.k] || 'pin').forEach(
          (pp) => ctx.stroke(pp),
        );
        ctx.restore();
      }
    });
  if (me) {
    const q = proj(me.lon, me.lat);
    ctx.beginPath();
    ctx.arc(q[0], q[1], Math.min(me.acc / mPerPx(), 300), 0, 7);
    ctx.fillStyle = '#1a73e822';
    ctx.fill();
    if (me.hd != null) {
      ctx.save();
      ctx.translate(q[0], q[1]);
      ctx.rotate((me.hd * Math.PI) / 180);
      ctx.beginPath();
      ctx.moveTo(0, -22);
      ctx.lineTo(8, -8);
      ctx.lineTo(-8, -8);
      ctx.closePath();
      ctx.fillStyle = '#1a73e8';
      ctx.fill();
      ctx.restore();
    }
    dot(q, '#1a73e8', null);
  }
  ctx.font = '10px system-ui';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#555';
  ctx.fillText(useTiles ? '© OpenStreetMap' : 'calles guardadas', W - 6, H - 6);
}
function dot(p, c, label) {
  ctx.beginPath();
  ctx.arc(p[0], p[1], 10, 0, 7);
  ctx.fillStyle = c;
  ctx.fill();
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 3;
  ctx.stroke();
  if (label) {
    ctx.font = 'bold 13px system-ui';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fff';
    ctx.fillStyle = '#111';
    ctx.strokeText(label, p[0], p[1] - 15);
    ctx.fillText(label, p[0], p[1] - 15);
  }
}
/* gestures */
let ptrs = new Map(),
  last = null,
  pinch = null,
  moved = false,
  d0 = null,
  vel = [0, 0],
  lt = 0,
  inert = 0,
  hadPinch = false,
  lastTap = 0,
  lastTapP = null;
const pinchStart = () => {
  const a = [...ptrs.values()];
  pinch = {
    d: Math.max(10, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1])),
    z: view.z,
    c: [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2],
  };
};
cv.addEventListener('pointerdown', (e) => {
  cancelAnimationFrame(inert);
  try {
    cv.setPointerCapture(e.pointerId);
  } catch (_) {}
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  if (ptrs.size === 1) {
    moved = false;
    hadPinch = false;
    last = [e.clientX, e.clientY];
    d0 = [e.clientX, e.clientY];
    vel = [0, 0];
    lt = performance.now();
  } else if (ptrs.size === 2) {
    pinchStart();
    moved = true;
    hadPinch = true;
  }
});
cv.addEventListener('pointermove', (e) => {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.set(e.pointerId, [e.clientX, e.clientY]);
  const r = cv.getBoundingClientRect();
  if (ptrs.size >= 2 && pinch) {
    const a = [...ptrs.values()];
    const d = Math.max(10, Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]));
    zoomAt(Math.max(ZMIN, Math.min(19.5, pinch.z + Math.log2(d / pinch.d))), [pinch.c[0] - r.left, pinch.c[1] - r.top]);
    const c = [(a[0][0] + a[1][0]) / 2, (a[0][1] + a[1][1]) / 2];
    panPx(c[0] - pinch.c[0], c[1] - pinch.c[1]);
    pinch.c = c;
    setFollow(false);
  } else if (ptrs.size === 1 && last) {
    if (!moved && Math.hypot(e.clientX - d0[0], e.clientY - d0[1]) > 6) {
      moved = true;
      setFollow(false);
    }
    if (moved) {
      const now = performance.now(),
        dx = e.clientX - last[0],
        dy = e.clientY - last[1],
        dt = Math.max(1, now - lt);
      vel = [(0.75 * dx) / dt + 0.25 * vel[0], (0.75 * dy) / dt + 0.25 * vel[1]];
      lt = now;
      panPx(dx, dy);
      last = [e.clientX, e.clientY];
    }
  }
});
function up(e) {
  if (!ptrs.has(e.pointerId)) return;
  ptrs.delete(e.pointerId);
  const now = performance.now();
  if (ptrs.size === 1) {
    pinch = null;
    last = [...ptrs.values()][0].slice();
    lt = now;
    vel = [0, 0];
    return;
  }
  if (ptrs.size >= 2) {
    pinchStart();
    return;
  }
  pinch = null;
  last = null;
  if (!moved) {
    const t = Date.now(),
      p = [e.clientX, e.clientY];
    if (t - lastTap < 320 && lastTapP && Math.hypot(p[0] - lastTapP[0], p[1] - lastTapP[1]) < 30) {
      const r = cv.getBoundingClientRect();
      zoomAt(Math.min(19.5, view.z + 1), [p[0] - r.left, p[1] - r.top]);
      lastTap = 0;
      return;
    }
    lastTap = t;
    lastTapP = p;
    tap(e.clientX, e.clientY);
    return;
  }
  if (!hadPinch && now - lt < 90) {
    let vx = vel[0] * 16,
      vy = vel[1] * 16;
    if (Math.hypot(vx, vy) > 4) {
      const step = () => {
        panPx(vx, vy);
        vx *= 0.9;
        vy *= 0.9;
        if (Math.hypot(vx, vy) > 0.4) inert = requestAnimationFrame(step);
      };
      inert = requestAnimationFrame(step);
    }
  }
}
cv.addEventListener('pointerup', up);
cv.addEventListener('pointercancel', up);
cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    zoomAt(Math.max(ZMIN, Math.min(19.5, view.z - e.deltaY * 0.002)), [e.offsetX, e.offsetY]);
  },
  { passive: false },
);
function zoomAt(nz, c) {
  _auto = null;
  const b = unproj(c[0], c[1]);
  view.z = nz;
  const a = unproj(c[0], c[1]);
  view.lon += b[0] - a[0];
  view.lat += b[1] - a[1];
  reqDraw();
}
/* Encuadra el mapa en un conjunto de puntos. En teléfono lo baja un poco para librar el buscador. */
function encuadrar(coords, p) {
  let a = 180,
    b = -180,
    c = 90,
    d = -90;
  coords.forEach((q) => {
    a = Math.min(a, q[0]);
    b = Math.max(b, q[0]);
    c = Math.min(c, q[1]);
    d = Math.max(d, q[1]);
  });
  view.lon = (a + b) / 2;
  view.lat = (c + d) / 2;
  for (let z = 19; z >= ZMIN; z -= 0.25) {
    view.z = z;
    const A = proj(a, d),
      B = proj(b, c);
    if (B[0] - A[0] < W * (1 - p) && B[1] - A[1] < H * (1 - p)) break;
  }
  reqDraw();
  if (!window.MAE && !street.on && H && H < 560) {
    const q = unproj(W / 2, H / 2 - Math.min(30, H * 0.08));
    view.lon = q[0];
    view.lat = q[1];
    reqDraw();
  }
}
function tap(px, py) {
  const r = cv.getBoundingClientRect(),
    x = px - r.left,
    y = py - r.top;
  if (window.MAE && mvTap(x, y)) return;
  if (casTap(x, y)) return;
  if (gTap(x, y)) return;
  if (view.z >= 14) {
    const hit = S.caps.find((k) => k.lon && Math.hypot(proj(k.lon, k.lat)[0] - x, proj(k.lon, k.lat)[1] - y) < 16);
    if (hit) {
      openPet(hit);
      return;
    }
  }
  const [lo, la] = unproj(x, y);
  sel = secAt(lo, la) || null;
  showPop(sel);
  reqDraw();
}
function secStats(s) {
  const t = S.tally.filter((x) => x.sec === s && !x.test);
  const c = { fav: 0, ind: 0, con: 0, na: 0 };
  t.forEach((x) => c[x.r]++);
  c.doors = t.length;
  c.pets = S.caps.filter((k) => k.k === 'Petición' && k.sec === s && !k.test).length;
  return c;
}
function topCats(secs) {
  const m = {};
  S.caps.forEach((k) => {
    if (k.k === 'Petición' && secs.includes(k.sec)) m[k.cat] = (m[k.cat] || 0) + 1;
  });
  return Object.entries(m).sort((a, b) => b[1] - a[1]);
}
function search(q) {
  q = q.trim().toUpperCase();
  const out = $('qr');
  if (q.length < 2) {
    out.innerHTML = '';
    hl = null;
    reqDraw();
    return;
  }
  const n = q.replace(/\D/g, '');
  let res = [];
  if (n.length >= 3) res = SECS.filter((x) => pad(x.s).includes(n)).map((x) => ({ x, why: 'Sección' }));
  const nq = q.normalize('NFD').replace(/[̀-ͯ]/g, '');
  if (!res.length) {
    SECS.forEach((x) => {
      if (x.col.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().includes(nq))
        res.push({ x, why: x.col.split(',').find((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().includes(nq)) });
    });
  }
  if (!res.length) {
    const ds = DAYS.filter((d) => d.calles.some((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().includes(nq)));
    const ss = new Set(ds.flatMap((d) => d.secs));
    res = [...ss].map((s) => ({ x: SB[s], why: 'Calle en recorrido' }));
    out.innerHTML = ds
      .slice(0, 6)
      .map(
        (d) =>
          '<div class="item" data-d="' +
          d.dia +
          '"><div class="chk">🚶</div><div><div class="t">' +
          fdate(d.fecha) +
          ' · ' +
          d.turno +
          '</div><div class="m">' +
          esc(d.calles.filter((c) => c.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().includes(nq)).join(', ')) +
          '</div></div></div>',
      )
      .join('');
  } else out.innerHTML = '';
  out.innerHTML =
    res
      .slice(0, 8)
      .map(
        (r) =>
          '<div class="srow" data-s="' +
          r.x.s +
          '"><span><span class="sem" style="background:' +
          CAT[r.x.cat].c +
          '"></span><b>' +
          pad(r.x.s) +
          '</b> ' +
          esc(String(r.why || '').trim()) +
          '</span><span class="mut">' +
          recDate(r.x.s) +
          '</span></div>',
      )
      .join('') + out.innerHTML;
  hl = res.map((r) => r.x);
  if (hl.length) {
    fitBounds(
      hl.flatMap((x) => x.rings[0]),
      0.2,
    );
  } else {
    out.innerHTML = '<p class="mut">Sin resultados</p>';
  }
  out.querySelectorAll('.srow').forEach(
    (e) =>
      (e.onclick = () => {
        const x = SB[e.dataset.s];
        sel = x;
        fitBounds(x.rings[0], 0.3);
        showPop(x);
      }),
  );
  out.querySelectorAll('.item[data-d]').forEach((e) => (e.onclick = () => openDay(DAYS.find((x) => x.dia == e.dataset.d))));
}
function recDate(s) {
  const d = DAYS.find((d) => d.secs.includes(s));
  return d ? 'recorrido ' + fdate(d.fecha, { day: 'numeric', month: 'short' }) : 'fuera del plan';
}
let watch = null,
  lastFix = null;
function gpsOn(cb) {
  if (!navigator.geolocation) {
    toast('Este dispositivo no tiene GPS disponible');
    return;
  }
  if (watch) {
    cb && cb();
    return;
  }
  let first = true;
  watch = navigator.geolocation.watchPosition(
    (p) => {
      const n = { lon: p.coords.longitude, lat: p.coords.latitude, acc: p.coords.accuracy, hd: null };
      if (me && dm([me.lon, me.lat], [n.lon, n.lat]) > 3) {
        n.hd = (Math.atan2((n.lon - me.lon) * KX, (n.lat - me.lat) * KY) * 180) / Math.PI;
      } else if (me) n.hd = me.hd;
      me = n;
      lastFix = Date.now();
      if (first) {
        first = false;
        cb && cb();
      }
      if (follow) {
        view.lon = me.lon;
        view.lat = me.lat;
      }
      if (street.on) onFix();
      else {
        const s = secAt(me.lon, me.lat);
        $('gst').textContent = 'GPS ±' + Math.round(me.acc) + ' m' + (s ? ' · sección ' + pad(s.s) : ' · fuera del municipio');
      }
      reqDraw();
    },
    (e) => {
      if (e.code === 1) toast('Permiso de ubicación negado. Ajustes › Privacidad › Localización › Safari', 7000);
      else stat('Buscando señal GPS…', true);
    },
    { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 },
  );
  $('loc').classList.add('on');
}
function gpsOff() {
  if (watch) navigator.geolocation.clearWatch(watch);
  watch = null;
  me = null;
  $('loc').classList.remove('on');
  $('gst').textContent = 'GPS apagado';
  reqDraw();
}
function setFollow(v) {
  follow = v;
  $('loc').classList.toggle('follow', v);
}
$('loc').onclick = () => {
  if (watch && follow && !street.on) {
    gpsOff();
    setFollow(false);
    return;
  }
  setFollow(true);
  gpsOn(() => {
    view.lon = me.lon;
    view.lat = me.lat;
    view.z = Math.max(view.z, 16.5);
    reqDraw();
  });
  if (me) {
    view.lon = me.lon;
    view.lat = me.lat;
    reqDraw();
  }
};
$('zi').onclick = () => zoomAt(Math.min(19.5, view.z + 1), [W / 2, H / 2]);
$('zo').onclick = () => zoomAt(Math.max(ZMIN, view.z - 1), [W / 2, H / 2]);
(function () {
  const w = $('msq');
  if (!w) return;
  const i = $('msqi'),
    r = $('msqr');
  const go = (x) => {
    r.innerHTML = '';
    i.value = '';
    i.blur();
    sel = x;
    fitBounds(x.rings[0], 0.45);
    showPop(x);
    reqDraw();
  };
  i.oninput = () => {
    const v = i.value.trim().toUpperCase();
    if (v.length < 2) {
      r.innerHTML = '';
      return;
    }
    const isN = /^\d+$/.test(v);
    const L = Object.values(SB)
      .filter((x) => (isN ? pad(x.s).indexOf(v) >= 0 : (x.col || '').toUpperCase().indexOf(v) >= 0))
      .slice(0, 8);
    r.innerHTML = L.length
      ? L.map((x) => {
          const cs = (x.col || '').split(',').map((c) => c.trim());
          const hit = isN ? cs[0] : cs.find((c) => c.toUpperCase().indexOf(v) >= 0) || cs[0];
          return (
            '<div class="msr" data-s="' +
            x.s +
            '"><span class="sem" style="background:' +
            CAT[x.cat].c +
            '"></span><b>' +
            pad(x.s) +
            '</b> <span class="mut">' +
            esc(hit) +
            '</span>' +
            (DONESEC.has(x.s) ? ' <span class="mut">· recorrida</span>' : '') +
            '</div>'
          );
        }).join('')
      : '<div class="msr mut">Sin resultados</div>';
    r.querySelectorAll('[data-s]').forEach((e) => (e.onclick = () => go(SB[e.dataset.s])));
  };
  i.onkeydown = (e) => {
    if (e.key === 'Enter') {
      const f = r.querySelector('[data-s]');
      if (f) f.click();
    }
    if (e.key === 'Escape') {
      i.value = '';
      r.innerHTML = '';
      i.blur();
    }
  };
})();
(function () {
  const L = $('leg');
  if (!L) return;
  const cnt = {};
  SECS.forEach((x) => (cnt[x.cat] = (cnt[x.cat] || 0) + 1));
  L.innerHTML =
    '<b>Ganador 2024 por sección</b><br>' +
    Object.keys(CAT)
      .filter((k) => cnt[k])
      .map((k) => '<span class="sem" style="background:' + CAT[k].c + '"></span>' + CAT[k].s + ' (' + cnt[k] + ')')
      .join('<br>') +
    '<br><span class="mut" style="font-size:11px">Más intenso = ganó por más</span>';
})();
/* ---------- ficha de sección compacta ---------- */
function showPop(x) {
  const p = $('pop');
  if (!x) {
    p.style.display = 'none';
    return;
  }
  const st = secStats(x.s),
    T = x.tot || 1;
  p.style.display = 'block';
  const R = [
    [
      'PRI-PAN-PRD (Fuerza y Corazón)',
      x.fyc,
      '#c8102e',
      'PAN ' + fmt(x.pan) + ' · PRI ' + fmt(x.pri) + ' · PRD y combinaciones ' + fmt(Math.max(0, x.fyc - x.pan - x.pri)),
    ],
    ['Movimiento Ciudadano', x.mc, '#f08a1d'],
    ['Morena', x.mo, '#a1252b'],
    ['PT', x.pt, '#e0a800'],
    ['VIDA', x.vi, '#7b4fa0'],
    ['PVEM', x.pv, '#2e9d4f'],
    ['Otros (ESO, PL, PES, PJ)', x.ot, '#9e9e9e'],
    ['Nulos y no registrados', x.nu, '#c7c7c7'],
  ]
    .filter((r) => r[1])
    .sort((a, b) => b[1] - a[1]);
  const ds = DAYS.filter((d) => d.secs.includes(x.s)),
    nx = ds.find((d) => !dd(d).done) || ds[0],
    L = [];
  if (ds.length && (can('recorridos') || can('avance'))) {
    const all = ds.every((d) => dd(d).done),
      late = !all && ds.some((d) => !dd(d).done && d.fecha < todayIso());
    L.push([
      svgIc('route'),
      all
        ? 'Ya se recorrió'
        : 'Recorrido: ' +
          fdate(nx.fecha, { weekday: 'short', day: 'numeric', month: 'short' }) +
          ' · ' +
          String(nx.turno).toLowerCase() +
          (late ? ' · <b style="color:#d93025">atrasado</b>' : ''),
    ]);
  }
  if (can('gestorias_ver')) {
    const n = S.caps.filter((c) => gOpen3(c) && c.sec === x.s).length;
    if (n) L.push([svgIc('msg'), n + ' gestoría' + (n > 1 ? 's' : '') + ' abierta' + (n > 1 ? 's' : '')]);
  }
  if (can('estructura')) {
    const o = S.org.p['s' + x.s];
    L.push([svgIc('user'), o && o.n ? 'Seccional: ' + esc(o.n) : '<span style="color:#d93025">Sin seccional</span>']);
  }
  if (st.fav) L.push([svgIc('checkc'), st.fav + ' a favor identificados' + (st.pets ? ' · ' + st.pets + ' gestorías en total' : '')]);
  p.innerHTML =
    '<div class="pph"><div><b>Sección ' +
    pad(x.s) +
    '</b><span>' +
    esc((x.col || '').split(',')[0].trim()) +
    '</span></div><button class="x" aria-label="Cerrar" onclick="$(\'pop\').style.display=\'none\';sel=null;reqDraw()">✕</button></div>' +
    '<div class="ppw"><span class="sem" style="background:' +
    CAT[x.cat].c +
    '"></span><b>' +
    CAT[x.cat].n +
    '</b> por ' +
    fmt(x.mgv) +
    ' sobre ' +
    CAT[x.w2].s +
    '</div>' +
    '<div class="ppk"><div><b>' +
    fmt(x.meta) +
    '</b><span>meta 2027</span></div><div><b>+' +
    fmt(x.delta) +
    '</b><span>por sumar</span></div><div><b>' +
    fmt(x.ln) +
    '</b><span>electores</span></div></div>' +
    (L.length ? '<div class="ppl">' + L.map((l) => '<div>' + l[0] + '<span>' + l[1] + '</span></div>').join('') + '</div>' : '') +
    '<div class="ppb"><button data-a="res">' +
    svgIc('chart') +
    ' Resultados</button>' +
    (nx && can('recorridos') ? '<button data-a="rec">' + svgIc('route') + ' Recorrido</button>' : '') +
    (can('estructura') ? '<button data-a="est">' + svgIc('building') + ' Estructura</button>' : '') +
    '</div>' +
    '<div class="ppd" hidden><div class="vr-h">Presidencia municipal 2024 · votos por partido</div>' +
    R.map(
      (r) =>
        '<div class="vr"><div class="vr-t"><span>' +
        r[0] +
        '</span><b>' +
        fmt(r[1]) +
        ' <span class="mut">' +
        ((100 * r[1]) / T).toFixed(1) +
        '%</span></b></div><div class="vr-b"><i style="width:' +
        (100 * r[1]) / T +
        '%;background:' +
        r[2] +
        '"></i></div>' +
        (r[3] ? '<div class="vr-s">' + r[3] + '</div>' : '') +
        '</div>',
    ).join('') +
    '<div class="vr-f">' +
    fmt(x.tot) +
    ' votos · participación ' +
    x.pa +
    '% de ' +
    fmt(x.ln) +
    ' con credencial</div></div>';
  p.scrollTop = 0;
  p.querySelectorAll('.ppb button').forEach(
    (b) =>
      (b.onclick = () => {
        const a = b.dataset.a;
        if (a === 'res') {
          const d = p.querySelector('.ppd');
          d.hidden = !d.hidden;
          b.classList.toggle('on', !d.hidden);
        } else if (a === 'rec') {
          openDay(nx);
        } else if (a === 'est') {
          p.style.display = 'none';
          openEst({ v: 'sec', s: x.s, back: { v: 'est' } });
        }
      }),
  );
}
/* ---------- modo calle: el tramo que sigue, grueso y con flechas grandes ---------- */
function tramo(d, s) {
  const i0 = Math.max(0, Math.min(street.i, d.coords.length - 2)),
    mans = street.man.filter((m) => m.i > i0),
    i1 = Math.min(d.coords.length - 1, mans[1] ? mans[1].i : mans[0] ? mans[0].i + 6 : d.coords.length - 1),
    linea = (a, b) => {
      ctx.beginPath();
      for (let k = a; k <= b; k++) {
        const q = d.coords[k];
        k === a ? ctx.moveTo(wx(q[0]), wy(q[1])) : ctx.lineTo(wx(q[0]), wy(q[1]));
      }
    };
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  /* lo que sigue después de la vuelta, un poco más claro */
  if (mans[0] && i1 > mans[0].i) {
    linea(mans[0].i, i1);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 11 / s;
    ctx.stroke();
    ctx.strokeStyle = CM[d.f] + 'aa';
    ctx.lineWidth = 7 / s;
    ctx.stroke();
  }
  const iA = mans[0] ? mans[0].i : i1;
  linea(i0, iA);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 14 / s;
  ctx.stroke();
  ctx.strokeStyle = CM[d.f];
  ctx.lineWidth = 9 / s;
  ctx.stroke();
  arrows(d, s, i0, i1, 1.7);
  /* fuera de ruta: línea punteada de donde estás al punto para regresar */
  if (street.off && me) {
    const q = d.coords[i0];
    ctx.setLineDash([2.5 / s, 2.5 / s]);
    ctx.beginPath();
    ctx.moveTo(wx(me.lon), wy(me.lat));
    ctx.lineTo(wx(q[0]), wy(q[1]));
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 5 / s;
    ctx.stroke();
    ctx.strokeStyle = '#1d1f23';
    ctx.lineWidth = 2.6 / s;
    ctx.stroke();
    ctx.setLineDash([]);
  }
}
/* ---------- recorrido: flechas de dirección siempre legibles ---------- */
function arrows(d, s, a, b, k) {
  k = k || 1;
  const step = Math.max(25, 58 * mPerPx()) * (k > 1 ? 0.8 : 1),
    h = (2.7 * k) / s;
  let next = (a ? d.cum[a] : 0) + step * 0.6;
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = (1.9 * Math.sqrt(k)) / s;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (let i = a || 0; i < (b == null ? d.coords.length - 1 : b); i++) {
    const L = d.cum[i + 1] - d.cum[i];
    if (L <= 0) continue;
    const a = d.coords[i],
      b = d.coords[i + 1],
      ax = wx(a[0]),
      ay = wy(a[1]),
      bx = wx(b[0]),
      by = wy(b[1]),
      ang = Math.atan2(by - ay, bx - ax);
    while (d.cum[i + 1] >= next) {
      const t = (next - d.cum[i]) / L;
      ctx.save();
      ctx.translate(ax + (bx - ax) * t, ay + (by - ay) * t);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(-h * 0.55, -h);
      ctx.lineTo(h * 0.55, 0);
      ctx.lineTo(-h * 0.55, h);
      ctx.stroke();
      ctx.restore();
      next += step;
    }
  }
}
function fitBounds(coords, p) {
  if (coords === OUTER && !fitAll && !cur) {
    const L = todayDays();
    if (L.length) {
      coords = L.flatMap((d) => d.coords);
      p = 0.34;
    }
  }
  encuadrar(coords, p);
  _auto = { c: coords, p, z: view.z };
}
function resize() {
  ajustarLienzo();
  if (_auto && W && H && view.z === _auto.z && !follow && !street.on) {
    encuadrar(_auto.c, _auto.p);
    _auto.z = view.z;
  }
}
function panPx(a, b) {
  _auto = null;
  /* parte 1 · viene de: base */
  parte1: {
    let dx = a;
    let dy = b;
    const c = unproj(W / 2 - dx, H / 2 - dy);
    view.lon = c[0];
    view.lat = c[1];
    reqDraw();
  }
}
$('fit').onclick = () => {
  setFollow(false);
  if (cur) {
    fitBounds(cur.coords, 0.12);
    return;
  }
  if (todayDays().length) {
    fitAll = !fitAll;
    toast(fitAll ? 'Todo el municipio' : 'Recorridos de hoy', 1400);
  }
  fitBounds(OUTER, 0.05);
};
