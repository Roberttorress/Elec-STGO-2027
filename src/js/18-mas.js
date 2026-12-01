/* Pestaña Más: herramientas, respaldo, ajustes y datos de prueba. */

function clearAll() {
  if (!confirm('¿Borrar TODO el avance, puertas y gestorías de este dispositivo? Exporta un respaldo antes si lo necesitas.')) return;
  if (!confirm('Confirma otra vez: se borra todo y no se puede deshacer.')) return;
  S.days = {};
  S.tally = [];
  S.caps = [];
  save(true);
  try {
    indexedDB.deleteDatabase('stgo27photos');
  } catch (e) {}
  toast('Todo en cero');
  goHome();
  reqDraw();
}
function clearTest() {
  const n = S.caps.filter((k) => k.demo).length;
  if (n && confirm('¿Quitar las ' + n + ' gestorías de ejemplo?')) {
    S.caps = S.caps.filter((k) => !k.demo);
    save(true);
    reqDraw();
    toast('Gestorías de ejemplo quitadas');
    try {
      render();
    } catch (e) {}
    return;
  }
  /* parte 1 · viene de: base */
  parte1: {
    const n = S.tally.filter((t) => t.test).length + S.caps.filter((k) => k.test).length;
    if (!n) {
      toast('No hay datos de prueba');
      break parte1;
    }
    if (!confirm('¿Borrar ' + n + ' registros de prueba?')) break parte1;
    S.tally = S.tally.filter((t) => !t.test);
    S.caps = S.caps.filter((k) => !k.test);
    save(true);
    toast('Datos de prueba borrados');
    render();
    reqDraw();
  }
}
/* acceso desde Más */
function rMas() {
  /* parte 1 · viene de: base */
  parte1: {
    const contacts = S.caps.filter((k) => k.k === 'Contacto');
    panel.innerHTML =
      '<h1>Más</h1><input id="q" placeholder="Buscar sección, colonia o calle" autocomplete="off"><div id="qr"></div>' +
      '<h2>Contactos y líderes (' +
      contacts.length +
      ')</h2>' +
      (contacts.length
        ? contacts
            .slice()
            .reverse()
            .map(
              (k) =>
                '<div class="cap"><b>🤝 ' +
                esc(k.nom || '(sin nombre)') +
                '</b>' +
                esc(k.t) +
                '<div class="mut">' +
                (k.sec ? 'Sección ' + pad(k.sec) + ' · ' : '') +
                new Date(k.ts).toLocaleDateString('es-MX') +
                '</div>' +
                (k.tel
                  ? '<div class="acts"><a href="tel:' +
                    k.tel +
                    '">📞 Llamar</a><a target="_blank" rel="noopener" href="https://wa.me/' +
                    (k.tel.length === 10 ? '52' + k.tel : k.tel) +
                    '">💬 WhatsApp</a></div>'
                  : '') +
                '</div>',
            )
            .join('')
        : '<p class="mut">Registra líderes vecinales con ＋ → Contacto.</p>') +
      '<h2>Ajustes</h2><label class="sw"><input type="checkbox" id="pv" ' +
      (S.prefs.voice ? 'checked' : '') +
      '> 🔊 Indicaciones por voz en el recorrido</label><label class="sw"><input type="checkbox" id="ph" ' +
      (S.prefs.hc ? 'checked' : '') +
      '> ☀️ Alto contraste (para sol directo)</label>' +
      '<h2>Pruebas</h2><button class="btn sec" onclick="startPractice()">🧪 Recorrido de prueba aquí</button><button class="btn sec" onclick="clearTest()">🗑 Borrar datos de prueba (' +
      (S.tally.filter((t) => t.test).length + S.caps.filter((k) => k.test || k.demo).length) +
      ')</button><button class="btn sec" style="color:var(--warn)" onclick="clearAll()">⚠️ Borrar todo y empezar de cero</button><h2>Respaldo de datos</h2><p class="mut">Todo lo capturado vive en este dispositivo. Exporta un respaldo seguido y guárdalo (WhatsApp, correo, Drive).</p><div class="row"><button class="btn sec" id="bx">📤 Exportar respaldo</button><label class="btn sec" style="margin:0">📥 Restaurar<input type="file" id="bi" accept=".json,application/json" style="display:none"></label></div><button class="btn sec" id="bcsv">📊 Exportar gestorías y registros a Excel</button>' +
      '<h2>Ayuda</h2><div class="card"><b>1. Hoy</b> muestra los 2 recorridos del día (o el mercadito si es domingo). Toca uno para ver su ficha.</div><div class="card"><b>2. Iniciar recorrido</b> activa el modo calle: el mapa te sigue, te dice por qué calle vas y dónde girar, y pinta de verde lo caminado.</div><div class="card"><b>3. En cada puerta</b> toca 👍 🤔 👎 o 🚪. Es anónimo: solo cuenta y ubica, sin nombres. Si te equivocas, ↶ deshace.</div><div class="card"><b>4. Gestorías</b> con ＋: categoría, nombre, WhatsApp, foto y voz. Después avísale al vecino por WhatsApp cuando avance.</div><div class="card"><b>5. Al terminar</b> manda el reporte del turno al coordinador con un toque.</div><div class="card"><b>Privacidad</b>: no registres nombre ni teléfono sin el permiso de la persona. La preferencia política siempre es anónima.</div><p class="mut">STGO 2027 · versión ' +
      BUILD +
      '</p>';
    $('q').oninput = (e) => search(e.target.value);
    $('pv').onchange = (e) => {
      S.prefs.voice = e.target.checked;
      save();
    };
    $('ph').onchange = (e) => {
      S.prefs.hc = e.target.checked;
      applyHC();
      save();
      reqDraw();
    };
    $('bx').onclick = () => shareFile('respaldo_STGO2027_' + todayIso() + '.json', JSON.stringify(S), 'application/json');
    $('bcsv').onclick = () => shareFile('registros_STGO2027_' + todayIso() + '.csv', '﻿' + csvAll(), 'text/csv');
    $('bi').onchange = async (e) => {
      const f = e.target.files[0];
      if (!f) return;
      try {
        const o = JSON.parse(await f.text());
        if (!o.days || !o.caps) throw 0;
        if (
          !confirm(
            '¿Reemplazar los datos de este dispositivo con el respaldo? (' +
              o.caps.length +
              ' capturas, ' +
              (o.tally || []).length +
              ' puertas)',
          )
        )
          return;
        S = o;
        S.prefs = S.prefs || {};
        S.tally = S.tally || [];
        save(true);
        toast('Respaldo restaurado');
        render();
        reqDraw();
      } catch (err) {
        toast('Archivo de respaldo no válido');
      }
    };
  }

  /* parte 2 · viene de: usuarios, permisos y secciones recorridas */
  parte2: {
    const u = curUser();
    panel.insertAdjacentHTML(
      'afterbegin',
      '<div class="card"><div class="row" style="justify-content:space-between"><div><div class="mut" style="font-size:12px">USUARIO DE ESTE TELÉFONO</div><b>' +
        (u ? esc(u.n) : 'Sin asignar (acceso completo)') +
        '</b><div class="mut">' +
        (u ? ROLES[u.rol].n : 'Asigna un usuario en Usuarios y permisos') +
        '</div></div><button class="btn sec sm" id="mswu">Cambiar</button></div></div><button class="btn" id="mmae">🖥️ Vista maestra (pantalla en vivo)</button><button class="btn sec" id="musers">👥 Usuarios y permisos</button>',
    );
    $('mswu').onclick = switchUser;
    $('mmae').onclick = openMaestra;
    $('musers').onclick = () => openUsers();
    applyPerms();
  }

  /* parte 3 · viene de: casillas y gestorías en el mapa */
  parte3: {
    const box = document.createElement('div');
    box.className = 'card';
    box.innerHTML =
      '<label class="sw"><input type="checkbox" id="pnodv" ' +
      (S.prefs.nodv ? '' : 'checked') +
      '> Mostrar a Jorgito en el mapa</label><button class="btn sec sm" id="pbot" style="margin-top:6px">' +
      svgIc('building') +
      ' Estructura y propuestas</button>';
    const ref = $('musers');
    if (ref) ref.insertAdjacentElement('afterend', box);
    else panel.appendChild(box);
    $('pnodv').onchange = (e) => {
      S.prefs.nodv = !e.target.checked;
      save();
      dvApply();
    };
    $('pbot').onclick = () => openBot();
  }

  /* parte 4 · viene de: ubicación, hoja de Drive y quién recibe */
  parte4: {
    if (!(can('usuarios') || !curUser())) break parte4;
    const cfg = gsCfg();
    const box = document.createElement('div');
    box.className = 'card';
    box.id = 'gscard';
    box.innerHTML =
      '<div class="row" style="justify-content:space-between;align-items:center"><b>' +
      svgIc('excel') +
      ' Hoja de gestorías en Drive</b></div><div class="mut" style="margin:4px 0 8px">Cada gestoría nueva o actualizada se manda sola a una hoja de Google, con nombre y teléfono, para darles seguimiento. Sin señal se guardan y se mandan al volver.</div><div id="gsst" style="margin-bottom:8px"></div>' +
      (cfg
        ? '<div style="display:grid;grid-template-columns:1fr 1fr;gap:6px"><button class="btn sm" id="gsnow">' +
          svgIc('refresh') +
          ' Enviar ahora</button><button class="btn sec sm" id="gsall">Reenviar todas</button><button class="btn sec sm" id="gslink">' +
          svgIc('share') +
          ' Conectar teléfonos</button><button class="btn sec sm" id="gsoff">Desconectar</button></div>'
        : '<input id="gsurl" placeholder="URL del script (https://script.google.com/…/exec)" style="width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:11px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg);margin-bottom:6px"><input id="gstok" placeholder="Clave de conexión" style="width:100%;box-sizing:border-box;font:inherit;font-size:15px;padding:11px;border-radius:12px;border:1px solid var(--line);background:var(--bg);color:var(--fg)"><button class="btn" id="gson" style="margin-top:8px">Conectar</button>');
    panel.appendChild(box);
    gsUI();
    const q = (id) => document.getElementById(id);
    if (q('gson'))
      q('gson').onclick = async () => {
        const url = q('gsurl').value.trim(),
          tok = q('gstok').value.trim();
        if (!/^https:\/\/script\.google\.com\/.+\/exec/.test(url)) {
          toast('La URL debe terminar en /exec');
          return;
        }
        if (!tok) {
          toast('Falta la clave');
          return;
        }
        S.prefs.gs = { url, tok };
        guardarSinHoja(true);
        toast('Conectado. Enviando gestorías…');
        render();
        gsFlush();
      };
    if (q('gsnow'))
      q('gsnow').onclick = () => {
        gsErr = '';
        gsFlush();
      };
    if (q('gsall'))
      q('gsall').onclick = () => {
        if (!confirm('¿Volver a mandar todas las gestorías de este teléfono a la hoja?')) return;
        S.gsSent = {};
        guardarSinHoja(true);
        gsFlush();
      };
    if (q('gsoff'))
      q('gsoff').onclick = () => {
        if (!confirm('¿Desconectar este teléfono de la hoja? Lo ya enviado se queda en la hoja.')) return;
        delete S.prefs.gs;
        guardarSinHoja(true);
        render();
      };
    if (q('gslink'))
      q('gslink').onclick = async () => {
        const l = gsLink(),
          t = '🔗 Abre este enlace en tu teléfono para conectar la app STGO 2027 a la hoja de gestorías.\n🔒 No lo compartas fuera del equipo.\n' + l;
        if (navigator.share) {
          try {
            await navigator.share({ text: t });
            return;
          } catch (e) {}
        }
        try {
          await navigator.clipboard.writeText(l);
          toast('Enlace copiado');
        } catch (e) {
          prompt('Copia este enlace', l);
        }
      };
  }

  /* parte 5 · viene de: fiscalización aparte */
  parte5: {
    if (!fzBoss()) break parte5;
    const m = document.getElementById('mmae');
    const b = document.createElement('button');
    b.className = 'btn sec';
    b.id = 'mfis';
    b.textContent = '🧾 Fiscalización: eventos SIF y gastos';
    b.onclick = () => openFis('ev');
    if (m) m.after(b);
    else panel.prepend(b);
  }

  /* parte 6 · viene de: listas compactas */
  parte6: {
    const P = panel,
      q = $('q');
    if (q) {
      const qr = $('qr');
      q.remove();
      qr && qr.remove();
    }
    const h1 = P.querySelector('h1');
    if (h1 && h1.textContent === 'Más') h1.remove();
    const H = (t) => [...P.querySelectorAll('h2')].find((e) => e.textContent.startsWith(t));
    const grab = (h) => {
      const L = [];
      if (!h) return L;
      let n = h.nextElementSibling;
      while (
        n &&
        n.tagName !== 'H2' &&
        !n.classList.contains('mgroup') &&
        !(n.tagName === 'P' && /versión/.test(n.textContent)) &&
        n.id !== 'gscard'
      ) {
        L.push(n);
        n = n.nextElementSibling;
      }
      return L;
    };
    const fold = (title, icon, h, extra) => {
      const els = grab(h);
      if (!h && !extra) return null;
      const d = document.createElement('details');
      d.className = 'mgroup';
      d.innerHTML = '<summary>' + svgIc(icon) + '<span>' + title + '</span>' + svgIc('chev') + '</summary><div class="mgb"></div>';
      const b = d.querySelector('.mgb');
      (extra || []).forEach((e) => e && b.appendChild(e));
      els.forEach((e) => b.appendChild(e));
      if (h) h.remove();
      return d;
    };
    // herramientas principales como lista
    const tools = document.createElement('div');
    tools.className = 'mlist';
    const item = (el, icon, label, sub) => {
      if (!el) return;
      const b = document.createElement('button');
      b.className = 'mitem';
      b.id = el.id || '';
      b.innerHTML = svgIc(icon) + '<span><b>' + label + '</b>' + (sub ? '<em>' + sub + '</em>' : '') + '</span>' + svgIc('chev');
      b.onclick = el.onclick;
      el.replaceWith(b);
      return b;
    };
    const ucard = P.querySelector('.card');
    const mae = $('mmae'),
      fis = $('mfis'),
      usr = $('musers'),
      bot = $('pbot');
    const refs = [
      [mae, 'monitor', 'Vista maestra', 'Pantalla en vivo para la oficina'],
      [fis, 'receipt', 'Fiscalización', 'Eventos SIF y gastos'],
      [usr, 'users', 'Usuarios y permisos', (S.users || []).filter((u) => u.on).length + ' usuarios'],
      [bot, 'building', 'Estructura y propuestas', 'Equipo, zonas y propuestas'],
    ];
    if (ucard) ucard.after(tools);
    refs.forEach((r) => {
      if (r[0]) {
        const b = item(r[0], r[1], r[2], r[3]);
        if (b) tools.appendChild(b);
      }
    });
    const gs = $('gscard');
    if (gs) {
      const st = gsCfg();
      const d = document.createElement('details');
      d.className = 'mgroup';
      d.innerHTML =
        '<summary>' +
        svgIc('excel') +
        '<span>Hoja de gestorías en Drive <em class="' +
        (st ? 'okc' : '') +
        '">' +
        (st ? 'Conectada' : 'No conectada') +
        '</em></span>' +
        svgIc('chev') +
        '</summary><div class="mgb"></div>';
      const t = gs.querySelector('.row');
      if (t) t.remove();
      gs.classList.remove('card');
      d.querySelector('.mgb').appendChild(gs);
      tools.after(d);
    }
    // Jorgito toggle va a Ajustes
    const dvsw = $('pnodv') && $('pnodv').closest('label'),
      dvbox = dvsw && dvsw.parentNode;
    const aj = H('Ajustes');
    if (aj && dvsw) {
      aj.after(dvsw);
      if (dvbox && !dvbox.children.length) dvbox.remove();
    }
    const ver = [...P.querySelectorAll('p.mut')].find((p) => /versión/.test(p.textContent));
    const gA = fold('Ajustes', 'gear', aj),
      gR = fold('Respaldo y exportar', 'download', H('Respaldo')),
      gP = fold('Pruebas', 'flask', H('Pruebas')),
      gH = fold('Ayuda', 'help', H('Ayuda'));
    const ct = H('Contactos');
    if (ct) {
      const n = (ct.textContent.match(/\d+/) || [0])[0];
      const g = fold('Contactos y líderes <em>' + n + '</em>', 'handshake', ct);
      if (g) (gs ? P.querySelector('details.mgroup') : tools).after(g);
    }
    [gA, gR, gP, gH].forEach((g) => {
      if (g) ver ? ver.before(g) : P.appendChild(g);
    });
    if (dvbox && dvbox.classList && dvbox.classList.contains('card') && !dvbox.querySelector('input')) dvbox.remove();
    P.querySelectorAll('.card').forEach((c) => {
      if (!c.textContent.trim() && !c.querySelector('input,button')) c.remove();
    });
  }

  /* parte 7 · viene de: fiscalización */
  parte7: {
    const b = $('mfis');
    if (b) b.onclick = () => openFis('fz');
  }
  /* parte 8 · viene de: estructura y resumen del día */
  const l = panel.querySelector('.mlist');
  if (!l) return;
  const add = (id, ic, t, s, f) => {
    const b = document.createElement('button');
    b.className = 'mitem';
    b.id = id;
    b.innerHTML = svgIc(ic) + '<span><b>' + t + '</b><em>' + s + '</em></span>' + svgIc('chev');
    b.onclick = f;
    l.prepend(b);
  };
  if (can('propuestas')) add('mprop', 'mega', 'Propuestas', 'Qué decir en la puerta', () => openBot({ v: 'prop' }));
  if (can('estructura')) {
    const t = orgTot();
    add(
      'mest',
      'building',
      'Estructura',
      t.dir[0] +
        t.zon[0] +
        t.sec[0] +
        t.rg[0] +
        ' de ' +
        (t.dir[1] + t.zon[1] + t.sec[1] + t.rg[1]) +
        ' puestos · zonas, secciones y metas',
      () => openEst(),
    );
  }
}
