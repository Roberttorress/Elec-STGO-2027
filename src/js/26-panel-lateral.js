/* iPad y pantallas anchas: el panel de la izquierda se barre hacia la izquierda para ver todo el mapa,
   igual que en el iPhone la hoja se baja. Se jala desde la manija del borde o se toca para abrir y cerrar. */
(function () {
  const side = $('side'),
    wrap = $('mapwrap');
  if (!side || !wrap || window.MAE) return;
  const phone = matchMedia('(max-width:999px) and (min-height:501px)');
  const h = document.createElement('button');
  h.id = 'sidegrab';
  h.type = 'button';
  h.innerHTML = '<i></i>';
  wrap.appendChild(h);
  const label = () => h.setAttribute('aria-label', document.body.classList.contains('sidehid') ? 'Mostrar el panel' : 'Ocultar el panel para ver todo el mapa');
  const sw = () => side.getBoundingClientRect().width || 400;
  let busy = false;
  /* mueve el mapa para que lo que se ve no brinque al cambiar el ancho */
  const keep = (dx) => {
    try {
      const c = unproj(W / 2 + dx, H / 2);
      view.lon = c[0];
      view.lat = c[1];
    } catch (e) {}
  };
  const done = () => {
    side.style.transition = '';
    side.style.transform = '';
    busy = false;
    try {
      resize();
      reqDraw();
    } catch (e) {}
    label();
  };
  const hide = (from) => {
    if (busy || phone.matches || document.body.classList.contains('sidehid')) return;
    busy = true;
    const w = sw();
    side.style.transition = 'transform .26s cubic-bezier(.2,.8,.2,1)';
    side.style.transform = 'translateX(' + -w + 'px)';
    wrap.style.transition = 'margin-left .26s cubic-bezier(.2,.8,.2,1)';
    wrap.style.marginLeft = -w + 'px';
    setTimeout(() => {
      keep(-w / 2);
      document.body.classList.add('sidehid');
      wrap.style.transition = '';
      wrap.style.marginLeft = '';
      S.prefs.sideHid = true;
      save();
      done();
    }, 270);
  };
  const show = () => {
    if (busy || !document.body.classList.contains('sidehid')) return;
    busy = true;
    document.body.classList.remove('sidehid');
    const w = sw();
    keep(w / 2);
    side.style.transition = 'none';
    side.style.transform = 'translateX(' + -w + 'px)';
    wrap.style.marginLeft = -w + 'px';
    void side.offsetWidth;
    side.style.transition = 'transform .26s cubic-bezier(.2,.8,.2,1)';
    side.style.transform = 'translateX(0)';
    wrap.style.transition = 'margin-left .26s cubic-bezier(.2,.8,.2,1)';
    wrap.style.marginLeft = '0px';
    setTimeout(() => {
      wrap.style.transition = '';
      wrap.style.marginLeft = '';
      S.prefs.sideHid = false;
      save();
      done();
    }, 270);
  };
  window.__side = (open) => (open ? show() : hide());
  /* arrastrar la manija o barrer el panel */
  let x0 = null,
    y0 = 0,
    t0 = 0,
    dx = 0,
    on = false,
    src = null;
  const start = (e, el) => {
    if (phone.matches || busy) return;
    x0 = e.clientX;
    y0 = e.clientY;
    t0 = Date.now();
    dx = 0;
    on = false;
    src = el;
  };
  const move = (e) => {
    if (x0 == null) return;
    dx = e.clientX - x0;
    const dy = e.clientY - y0;
    if (!on) {
      if (Math.abs(dx) < 10 || Math.abs(dx) < Math.abs(dy) * 1.4) {
        if (src === side && Math.abs(dy) > 12) x0 = null;
        return;
      }
      on = true;
      side.style.transition = 'none';
      wrap.style.transition = 'none';
    }
    const hid = document.body.classList.contains('sidehid');
    if (hid) return;
    const w = sw(),
      d = Math.max(-w, Math.min(0, dx));
    side.style.transform = 'translateX(' + d + 'px)';
    wrap.style.marginLeft = d + 'px';
    if (e.cancelable) e.preventDefault();
  };
  const end = () => {
    if (x0 == null) return;
    const hid = document.body.classList.contains('sidehid'),
      dt = Date.now() - t0,
      fast = Math.abs(dx) / Math.max(1, dt) > 0.4,
      w = sw();
    x0 = null;
    if (!on) {
      if (src === h) hid ? show() : hide();
      return;
    }
    if (hid) {
      if (dx > 40) show();
      return;
    }
    if (dx < -w / 3 || (fast && dx < -30)) {
      busy = true;
      side.style.transition = 'transform .2s ease-out';
      side.style.transform = 'translateX(' + -w + 'px)';
      wrap.style.transition = 'margin-left .2s ease-out';
      wrap.style.marginLeft = -w + 'px';
      setTimeout(() => {
        keep(-w / 2);
        document.body.classList.add('sidehid');
        wrap.style.transition = '';
        wrap.style.marginLeft = '';
        S.prefs.sideHid = true;
        save();
        done();
      }, 210);
    } else {
      side.style.transition = 'transform .2s ease-out';
      side.style.transform = 'translateX(0)';
      wrap.style.transition = 'margin-left .2s ease-out';
      wrap.style.marginLeft = '0px';
      setTimeout(() => {
        wrap.style.transition = '';
        wrap.style.marginLeft = '';
        side.style.transition = '';
        side.style.transform = '';
      }, 210);
    }
  };
  h.addEventListener('pointerdown', (e) => {
    try {
      h.setPointerCapture(e.pointerId);
    } catch (_) {}
    start(e, h);
  });
  h.addEventListener('pointermove', move);
  h.addEventListener('pointerup', end);
  h.addEventListener('pointercancel', end);
  /* barrer el panel con el dedo (no en los controles que se deslizan de lado) */
  side.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse') return;
    if (e.target.closest('input,textarea,select,.chips,.dvq,[data-hscroll],.tl,.ohc,.vcar,.dvcar,canvas')) return;
    start(e, side);
  });
  side.addEventListener('pointermove', move, { passive: false });
  side.addEventListener('pointerup', end);
  side.addEventListener('pointercancel', end);
  const sync = () => {
    if (phone.matches) document.body.classList.remove('sidehid');
    else if (S.prefs.sideHid) document.body.classList.add('sidehid');
    label();
  };
  phone.addEventListener ? phone.addEventListener('change', () => (sync(), setTimeout(() => (resize(), reqDraw()), 60))) : 0;
  sync();
  if (document.body.classList.contains('sidehid')) setTimeout(() => (resize(), reqDraw()), 60);
})();
