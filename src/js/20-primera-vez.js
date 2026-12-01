/* Lo que se crea la primera vez que se abre la app: usuarios iniciales y gestorías de ejemplo. */

const DEMO_G = [
  ['Agua', 'Sin agua desde el lunes en toda la cuadra'],
  ['Alumbrado', 'Tres lámparas apagadas frente a la primaria'],
  ['Pavimento', 'Bache grande en la esquina, ya poncharon llantas'],
  ['Seguridad', 'Piden patrullaje por las tardes'],
  ['Basura', 'El camión no pasa desde hace dos semanas'],
  ['Drenaje', 'Coladera tapada, se inunda cuando llueve'],
  ['Parques', 'Juegos de la plaza rotos y sin pintura'],
  ['Salud', 'Adulta mayor necesita silla de ruedas'],
  ['Empleo', 'Joven busca trabajo, terminó prepa'],
  ['Regularización', 'Escrituras de la casa sin regularizar'],
  ['Apoyo', 'Familia pide apoyo con útiles escolares'],
  ['Alumbrado', 'Poste con cables colgando'],
  ['Agua', 'Fuga de agua en la banqueta hace días'],
  ['Pavimento', 'Calle sin pavimentar, mucho polvo'],
  ['Seguridad', 'Falta señalamiento en cruce escolar'],
];
function demoSeed() {
  let r = 7;
  const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  const pip = (x, y, R) => {
    let c = false;
    for (let i = 0, j = R.length - 1; i < R.length; j = i++) {
      const a = R[i],
        b = R[j];
      if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c;
    }
    return c;
  };
  const now = Date.now(),
    sts = ['pend', 'pend', 'gest', 'res', 'pend', 'gest', 'res', 'pend', 'res', 'gest'],
    step = SECS.length / 30;
  for (let i = 0; i < 30; i++) {
    const x = SECS[Math.floor(i * step + rnd() * step) % SECS.length],
      R = x.rings[0];
    let mn = [1e9, 1e9],
      mx = [-1e9, -1e9];
    R.forEach((q) => {
      mn = [Math.min(mn[0], q[0]), Math.min(mn[1], q[1])];
      mx = [Math.max(mx[0], q[0]), Math.max(mx[1], q[1])];
    });
    let p = null;
    for (let t = 0; t < 60 && !p; t++) {
      const a = [mn[0] + rnd() * (mx[0] - mn[0]), mn[1] + rnd() * (mx[1] - mn[1])];
      if (pip(a[0], a[1], R)) p = a;
    }
    if (!p) p = R.reduce((a, q) => [a[0] + q[0] / R.length, a[1] + q[1] / R.length], [0, 0]);
    const g = DEMO_G[i % DEMO_G.length],
      st = sts[i % 10];
    S.caps.push({
      id: 'demo' + i,
      demo: 1,
      k: 'Petición',
      cat: g[0],
      t: g[1],
      st,
      urg: i % 7 === 0 && st !== 'res' ? 'urgente' : 'normal',
      nom: 'Vecino de prueba ' + (i + 1),
      tel: '',
      ok: true,
      dir: '',
      ts: now - Math.floor(rnd() * 20 * 864e5),
      sec: x.s,
      lon: +p[0].toFixed(5),
      lat: +p[1].toFixed(5),
      hist: st === 'res' ? [{ st: 'res', ts: now }] : [],
    });
  }
}
if (!S.prefs.demo30) {
  S.prefs.demo30 = 1;
  if (!S.caps.some((k) => k.demo)) demoSeed();
  guardarSinHoja(true);
  setTimeout(() => {
    try {
      reqDraw();
    } catch (e) {}
  }, 50);
}
/* datos de ejemplo con seguimiento */
(function () {
  if (S.prefs.demoSeg2) return;
  S.prefs.demoSeg2 = 1;
  const now = Date.now();
  S.caps
    .filter((k) => k.demo)
    .forEach((k, i) => {
      if (k.seg && !(k.seg[0] && /^A /.test(k.seg[0].txt || ''))) return;
      delete k.fol;
      const d = DEPS[[1, 0, 0, 5, 0, 2, 7, 0, 9, 0, 11, 0, 2, 0, 6][i % 15]];
      if (k.st === 'pend') {
        k.et = 'rec';
        if (i % 3 === 0)
          k.seg = [{ ts: k.ts + 36e5, tipo: 'llamada', txt: 'Se llamó a la vecina para confirmar la dirección', by: 'Equipo de gestoría' }];
        return;
      }
      k.dep = d;
      k.resp = i % 2 ? 'Equipo de gestoría' : 'Jorge Espronceda';
      if (i % 4 && d !== TEAM) k.fol = '072-' + (41000 + i * 137);
      k.fc = new Date(now + ((i % 5) - 2) * 864e5 * 3).toISOString().slice(0, 10);
      k.seg = [
        {
          ts: k.ts + 2 * 36e5,
          tipo: 'et',
          et: 'can',
          txt: d === TEAM ? 'La atiende el equipo · ' + k.resp : 'Canalizada a ' + d + (k.fol ? ' · folio ' + k.fol : ''),
          by: k.resp,
        },
      ];
      if (k.st === 'gest') {
        k.et = i % 2 ? 'pro' : 'can';
        if (k.et === 'pro')
          k.seg.push(
            { ts: k.ts + 864e5, tipo: 'visita', txt: 'Pasó la cuadrilla a revisar, quedan de regresar con material', by: k.resp },
            { ts: k.ts + 864e5 + 6e4, tipo: 'et', et: 'pro', by: k.resp },
          );
      } else {
        k.et = i % 2 ? 'cer' : 'res';
        k.seg.push(
          { ts: k.ts + 864e5, tipo: 'et', et: 'pro', by: k.resp },
          { ts: k.ts + 2 * 864e5, tipo: 'et', et: 'res', txt: 'Quedó atendido, se tomó foto', by: k.resp },
        );
        if (k.et === 'cer')
          k.seg.push(
            { ts: k.ts + 2 * 864e5 + 36e5, tipo: 'wa', txt: 'Se avisó al ciudadano por WhatsApp, confirmó que quedó bien', by: k.resp },
            { ts: k.ts + 2 * 864e5 + 37e5, tipo: 'et', et: 'cer', by: k.resp },
          );
      }
    });
  guardarSinHoja();
})();
(function () {
  if (S.prefs.users3) return;
  S.prefs.users3 = 1;
  S.users = S.users || [];
  [
    ['u_hdr', 'Héctor Del Real'],
    ['u_rts', 'Roberto Torres'],
  ].forEach(([id, n]) => {
    if (!S.users.some((u) => u.n === n)) S.users.push({ id, n, rol: 'c2', tel: '', pin: '', on: true });
  });
  const T = ['Héctor Del Real', 'Roberto Torres', 'Jorge Espronceda'];
  S.caps
    .filter((k) => k.demo)
    .forEach((k, i) => {
      k.by = T[i % 3];
      if (k.resp) k.resp = T[(i + 1) % 3];
      (k.seg || []).forEach((s) => {
        if (s.by) s.by = k.resp || k.by;
      });
    });
  guardarSinHoja(true);
})();
