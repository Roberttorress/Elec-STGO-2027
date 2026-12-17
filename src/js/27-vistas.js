/* Vistas por nivel: cada quien entra a su parte de la app y el mapa le enseña solo lo suyo.
   El candidato y la coordinación (C1, C2) siguen viendo todo. Los permisos de cada rol se cambian en Más › Usuarios. */
(function () {
  const lleno = () => {
    const u = curUser();
    return !u || u.rol === 'c1' || u.rol === 'c2';
  };
  /* la pantalla de inicio de cada nivel */
  const casa = () => {
    if (lleno() || can('recorridos') || can('agenda')) return 'hoy';
    if (can('gestorias_ver')) return 'cap';
    if (can('estructura')) return 'est';
    if (can('diad')) return 'dd';
    return 'mas';
  };
  window.vistaCasa = casa;
  const nombreCasa = () => {
    const u = curUser(),
      R = rama();
    if (!R) return 'Estructura';
    return u.rol === 'c4' ? 'Mi sección' : u.rol === 'c5' ? 'Mi equipo' : 'Mis promovidos';
  };
  const pestañas = () => {
    const h = document.querySelector('#tabs button[data-t=hoy]');
    if (!h) return;
    if (!h._orig) h._orig = h.innerHTML;
    const c = casa();
    h.classList.toggle('vistahide', c === 'cap');
    if (c === 'est') {
      const sp = h.querySelector('span:last-child,b:last-child');
      h.innerHTML = h._orig;
      const lab = [...h.childNodes].reverse().find((n) => n.nodeType === 3 && n.textContent.trim()) || h.querySelector('em,small,label');
      if (lab) lab.textContent = nombreCasa();
      else h.lastElementChild && (h.lastElementChild.textContent = nombreCasa());
      void sp;
    } else h.innerHTML = h._orig;
  };
  /* entrar o tocar "Hoy" lleva a la pantalla de su nivel */
  const r0 = render;
  render = function () {
    if (tab === 'hoy' && casa() !== 'hoy') tab = casa();
    r0();
    pestañas();
    const c = casa();
    if (c !== 'hoy' && tab === c)
      document.querySelectorAll('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.t === (c === 'est' ? 'hoy' : c)));
  };
  /* el mapa arranca en lo suyo: su sección, o el distrito sin la ruta del día */
  const f0 = fitBounds;
  fitBounds = function (coords, p) {
    if (coords === OUTER && !cur) {
      const R = rama();
      if (R && R.s) {
        const x = SECS.find((x) => +x.s === +R.s);
        if (x) {
          const c = x.rings.flat();
          encuadrar(c, 0.18);
          _auto = { c, p: 0.18, z: view.z };
          return;
        }
      }
      if (!can('recorridos') && !lleno()) {
        encuadrar(coords, p);
        _auto = { c: coords, p, z: view.z };
        return;
      }
    }
    return f0(coords, p);
  };
  /* inicio del chofer: sin votos ni metas de campaña */
  const v0 = vHoy;
  vHoy = function () {
    v0();
    if (can('avance')) return;
    const h = panel.querySelector('.vhero');
    if (!h) return;
    const b = h.querySelectorAll('.vh2');
    if (b[1]) b[1].remove();
    if (b[0]) b[0].onclick = () => ((tab = 'cal'), render());
    h.classList.add('vh-2');
  };
  /* ficha de la sección: resultados y metas solo para quien ve el avance; fuera de su rama, solo el número */
  const p0 = showPop;
  showPop = function (x) {
    p0(x);
    if (!x || lleno() || can('avance')) return;
    const p = $('pop'),
      fuera = fueraDeRama(x.s);
    p.querySelectorAll('.ppw,.ppd,.ppb [data-a=res]').forEach((e) => e.remove());
    const k = p.querySelector('.ppk');
    if (k && (fuera || !can('estructura'))) k.remove();
    if (fuera) {
      p.querySelectorAll('.ppl,.ppb').forEach((e) => e.remove());
      const l = document.createElement('div');
      l.className = 'ppl';
      l.innerHTML = '<div>' + svgIc('user') + '<span>Fuera de tu sección</span></div>';
      p.appendChild(l);
    }
    const b = p.querySelector('.ppb');
    if (b && !b.children.length) b.remove();
  };
  /* globos de gestorías en el mapa: solo quien ve gestorías */
  const d0 = drawCallouts;
  drawCallouts = function () {
    if (!can('gestorias_ver')) {
      clHits = [];
      gHits = [];
      return;
    }
    return d0.apply(this, arguments);
  };
  if (casa() !== 'hoy' && tab === 'hoy') setTimeout(() => (render(), fitBounds(OUTER, 0.05)), 0);
  else pestañas();
})();
