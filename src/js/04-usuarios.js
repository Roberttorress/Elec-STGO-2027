/* Clave de acceso, usuarios, roles y permisos (qué ve cada quien). */

(function () {
  let ok = false;
  try {
    ok = localStorage.getItem('stgo27_ok') === '1';
  } catch (e) {}
  const g = $('gate');
  if (ok) {
    g.remove();
    return;
  }
  const go = () => {
    if ($('pin').value === '2027') {
      try {
        localStorage.setItem('stgo27_ok', '1');
      } catch (e) {}
      g.remove();
      setTimeout(() => {
        resize();
        fitBounds(OUTER, 0.05);
      }, 50);
    } else {
      $('pinerr').textContent = 'Clave incorrecta';
      $('pin').value = '';
    }
  };
  $('pinb').onclick = go;
  $('pin').onkeydown = (e) => {
    if (e.key === 'Enter') go();
  };
})();
const ROLES = {
  c1: { n: 'C1 · Candidato', d: 'Jorge Espronceda. Ve y controla todo.' },
  c2: { n: 'C2 · Administrador', d: 'Coordinación. Ve y administra todo.' },
  c31: { n: 'C3 · Gestoría', d: 'Solo gestorías: levantar, dar seguimiento y resolver.' },
  c32: { n: 'C3 · Chofer / Agenda', d: 'Solo agenda y rutas de recorridos.' },
  c4: { n: 'Seccional', d: 'Ve y captura solo la pirámide de su sección.' },
  c5: { n: 'Manzanera', d: 'Ve y captura solo a sus promotores y promovidos.' },
  c6: { n: 'Promotor', d: 'Ve y captura solo a sus promovidos.' },
};
const PERMS = [
  ['recorridos', 'Ver rutas y hacer recorridos'],
  ['agenda', 'Agenda de eventos'],
  ['gastos', 'Gastos y tope (fiscalización)'],
  ['gestorias_ver', 'Ver gestorías'],
  ['gestorias_editar', 'Levantar y actualizar gestorías'],
  ['gestorias_datos', 'Ver nombre y teléfono de ciudadanos'],
  ['estructura', 'Estructura de campaña y metas'],
  ['propuestas', 'Propuestas del candidato'],
  ['diad', 'Día D'],
  ['avance', 'Avance y estadísticas'],
  ['exportar', 'Exportar a Excel y compartir reportes'],
  ['borrar', 'Borrar registros'],
  ['maestra', 'Vista maestra'],
  ['usuarios', 'Administrar usuarios y permisos'],
];
const PERM0 = {
  c2: Object.fromEntries(PERMS.map((p) => [p[0], true])),
  c31: { gestorias_ver: true, gestorias_editar: true, gestorias_datos: true, propuestas: true },
  c32: { agenda: true, recorridos: true },
  c4: { estructura: true },
  c5: { estructura: true },
  c6: { estructura: true },
};

S.users = S.users || [{ id: 'u1', n: 'Jorge Espronceda', rol: 'c1', tel: '', pin: '', on: true }];
S.perm = S.perm || JSON.parse(JSON.stringify(PERM0));
['c4', 'c5', 'c6'].forEach((r) => (S.perm[r] = S.perm[r] || { estructura: true }));
const curUser = () => S.users.find((u) => u.id === S.me && u.on) || null;
function can(p) {
  const u = curUser();
  if (!u || u.rol === 'c1') return true;
  return !!(S.perm[u.rol] && S.perm[u.rol][p]);
}
const PRULES = [
  ['#tabs button[data-t=cal]', () => can('recorridos') || can('agenda') || can('gastos')],
  ['#tabs button[data-t=dd]', () => can('diad')],
  ['#tabs button[data-t=av]', () => can('avance')],
  ['#tabs button[data-t=cap]', () => can('gestorias_ver')],
  ['#fab,#sfab', () => can('gestorias_editar')],
  ['[data-ag=rec]', () => can('recorridos')],
  ['[data-ag=ev]', () => can('agenda')],
  ['[data-ag=g],[data-ag=cfg]', () => can('gastos')],
  ['#bcsv,#gcsv,#fzcsv,#dcsv,#ocsv,#gxls,#gwa,#fzwa,#dsend,#opall', () => can('exportar')],
  ['.pet [data-st],#add', () => can('gestorias_editar')],
  ['.pet [data-del],#v_del,#g_del,#pdel', () => can('borrar')],
  ['.chips [data-v=est],.chips [data-v=metas]', () => can('estructura')],
  ['.chips [data-v=dd]', () => can('diad')],
  ['.chips [data-v=ag]', () => can('agenda') || can('gastos')],
  ['.chips [data-v=pet]', () => can('gestorias_ver')],
  ['.chips [data-v=prop]', () => can('propuestas')],
  ['.fzhoy', () => can('gastos') || can('agenda')],
  ['#hdd', () => can('diad')],
  ['.btn.go,button[onclick="startPractice()"]', () => can('recorridos')],
  ['#mmae', () => can('maestra')],
  ['#musers', () => can('usuarios')],
];
let _pa = false;
function applyPerms() {
  if (_pa) return;
  _pa = true;
  queueMicrotask(() => {
    _pa = false;
    PRULES.forEach((r) => {
      const ok = r[1]();
      document.querySelectorAll(r[0]).forEach((e) => e.classList.toggle('permhide', !ok));
    });
    const tb = document.querySelector('#tabs button[data-t="' + tab + '"]');
    if (tb && tb.classList.contains('permhide') && !street.on) {
      tab = 'hoy';
      render();
    }
    if (tab === 'cal' && typeof agSeg !== 'undefined') {
      const sb = document.querySelector('[data-ag="' + agSeg + '"]');
      if (sb && sb.classList.contains('permhide')) {
        const f = ['rec', 'ev', 'g'].find((k) => {
          const e = document.querySelector('[data-ag="' + k + '"]');
          return e && !e.classList.contains('permhide');
        });
        if (f) {
          agSeg = f;
          rAg();
        }
      }
    }
  });
}
new MutationObserver(applyPerms).observe(document.body, { childList: true, subtree: true });
function openUsers(view) {
  if (!can('usuarios')) {
    toast('Sin permiso');
    return;
  }
  $('modal').style.display = 'flex';
  const b = $('mbox');
  view = view || 'list';
  let h = '';
  if (view === 'list') {
    h =
      '<h2 style="margin-top:0">Usuarios y permisos</h2><div class="mut">Pirámide de la campaña. Cada quien ve solo lo que su nivel permite.</div>' +
      ['c1', 'c2', 'c31', 'c32']
        .map((r) => {
          const L = S.users.filter((u) => u.rol === r);
          return (
            '<h3>' +
            ROLES[r].n +
            '</h3><div class="mut" style="margin-top:-4px">' +
            ROLES[r].d +
            '</div>' +
            (L.length
              ? L.map(
                  (u) =>
                    '<div class="item uitem" data-u="' +
                    u.id +
                    '"><div class="chk" style="' +
                    (u.on ? 'background:var(--ok);border-color:var(--ok);color:#fff' : '') +
                    '">' +
                    (u.on ? '✓' : '') +
                    '</div><div style="flex:1"><div class="t">' +
                    esc(u.n) +
                    (u.id === S.me ? ' <span class="pill" style="background:var(--acc);color:var(--card)">este teléfono</span>' : '') +
                    '</div><div class="m">' +
                    (u.tel ? esc(u.tel) + ' · ' : '') +
                    (u.on ? 'activo' : 'sin acceso') +
                    (u.pin ? ' · con PIN' : ' · sin PIN') +
                    '</div></div></div>',
                ).join('')
              : '<div class="mut">Nadie en este nivel.</div>')
          );
        })
        .join('') +
      '<button class="btn" id="uadd">＋ Agregar usuario</button><button class="btn sec" id="uperm">🔐 Permisos por nivel</button><div class="card" style="margin-top:10px;font-size:13px"><b>Importante:</b> por ahora los permisos funcionan en cada teléfono. Con la base de datos en línea (Supabase), el servidor los hará cumplir y cada quien entrará con su correo y contraseña.</div>';
  } else if (view === 'perm') {
    h =
      '<h2 style="margin-top:0">Permisos por nivel</h2><button class="btn sec sm" id="uback">‹ Usuarios</button><div class="mut">C1 (candidato) siempre tiene todo.</div><div style="overflow-x:auto"><table class="ptab"><tr><th></th>' +
      ['c2', 'c31', 'c32'].map((r) => '<th>' + ROLES[r].n.replace('C3 · ', 'C3<br>').replace('C2 · ', 'C2<br>') + '</th>').join('') +
      '</tr>' +
      PERMS.map(
        (p) =>
          '<tr><td>' +
          p[1] +
          '</td>' +
          ['c2', 'c31', 'c32']
            .map(
              (r) =>
                '<td><input type="checkbox" data-pr="' +
                r +
                '" data-pp="' +
                p[0] +
                '" ' +
                (S.perm[r] && S.perm[r][p[0]] ? 'checked' : '') +
                (r === 'c2' && p[0] === 'usuarios' ? ' disabled' : '') +
                '></td>',
            )
            .join('') +
          '</tr>',
      ).join('') +
      '</table></div><button class="btn" id="psave2">Guardar permisos</button><button class="btn sec" id="preset2">Restaurar permisos sugeridos</button>';
  } else {
    const u = view === 'new' ? { id: 'u' + Date.now(), n: '', rol: 'c31', tel: '', pin: '', on: true } : S.users.find((x) => x.id === view);
    const isNew = view === 'new',
      lockC1 = u.rol === 'c1' && S.users.filter((x) => x.rol === 'c1').length === 1;
    h =
      '<h2 style="margin-top:0">' +
      (isNew ? 'Nuevo usuario' : 'Usuario') +
      '</h2><button class="btn sec sm" id="uback">‹ Usuarios</button><input id="un" placeholder="Nombre completo" value="' +
      esc(u.n) +
      '"><input id="ut" type="tel" inputmode="tel" placeholder="Teléfono" value="' +
      esc(u.tel) +
      '"><label><span class="mut">Nivel</span><select id="ur"' +
      (lockC1 ? ' disabled' : '') +
      '>' +
      Object.keys(ROLES)
        .map((r) => '<option value="' + r + '"' + (u.rol === r ? ' selected' : '') + '>' + ROLES[r].n + '</option>')
        .join('') +
      '</select></label><div id="urama"></div><input id="up" type="password" inputmode="numeric" maxlength="6" placeholder="PIN de 4 a 6 dígitos para entrar en un teléfono" value="' +
      esc(u.pin) +
      '">' +
      (lockC1 ? '' : '<label class="sw"><input type="checkbox" id="uon" ' + (u.on ? 'checked' : '') + '> Tiene acceso</label>') +
      '<button class="btn" id="usave">Guardar</button>' +
      (!isNew
        ? '<button class="btn sec" id="uthis">📱 Usar este teléfono como ' + esc(u.n.split(' ')[0] || 'este usuario') + '</button>'
        : '') +
      (!isNew && !lockC1 ? '<button class="btn sec" id="udel" style="color:#b3261e">Quitar usuario</button>' : '');
    b.innerHTML = h;
    b.scrollTop = 0;
    /* a qué parte de la pirámide pertenece (seccional, manzanera o promotor) */
    const ramaUI = () => {
      const r = $('ur').value,
        box = $('urama');
      if (!/^c[456]$/.test(r)) {
        box.innerHTML = '';
        return;
      }
      const cur = u.rama || {},
        opts = [];
      Object.values(SB)
        .sort((a, b) => a.s - b.s)
        .forEach((x) => {
          if (r === 'c4') opts.push([x.s + '', 'Sección ' + pad(x.s) + (op('s' + x.s) ? ' · ' + op('s' + x.s).n : '')]);
          else
            mzOf(x.s).forEach((m) => {
              if (r === 'c5') opts.push([x.s + '|' + m.id, 'Secc. ' + pad(x.s) + ' · ' + m.n]);
              else ptOf(m).forEach((p) => !p.x && opts.push([x.s + '|' + m.id + '|' + p.id, 'Secc. ' + pad(x.s) + ' · ' + m.n + ' · ' + p.n]));
            });
        });
      const val = [cur.s, cur.m, cur.p].filter(Boolean).join('|');
      box.innerHTML =
        '<label><span class="mut">' +
        (r === 'c4' ? '¿De qué sección es seccional?' : r === 'c5' ? '¿Qué manzanera es?' : '¿Qué promotor es?') +
        '</span>' +
        (opts.length
          ? '<select id="urs"><option value="">Escoge…</option>' + opts.map((o) => '<option value="' + o[0] + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>'
          : '<div class="mut">Primero agrégala en Estructura → Territorio.</div>') +
        '</label>';
    };
    $('ur').onchange = ramaUI;
    ramaUI();
    $('uback').onclick = () => openUsers();
    $('usave').onclick = () => {
      const n = $('un').value.trim();
      if (!n) {
        toast('Pon el nombre');
        return;
      }
      const pin = $('up').value.replace(/\D/g, '');
      if (pin && pin.length < 4) {
        toast('El PIN debe tener 4 a 6 dígitos');
        return;
      }
      Object.assign(u, { n, tel: $('ut').value.trim(), rol: lockC1 ? 'c1' : $('ur').value, pin, on: lockC1 ? true : $('uon').checked });
      if (/^c[456]$/.test(u.rol)) {
        const sv = ($('urs') && $('urs').value) || '';
        if (!sv) {
          toast('Escoge a qué parte de la estructura pertenece');
          return;
        }
        const [ss, mm, pp] = sv.split('|');
        u.rama = { s: +ss, m: mm || null, p: pp || null };
      } else delete u.rama;
      if (isNew) S.users.push(u);
      save(true);
      applyPerms();
      toast('✅ Usuario guardado');
      openUsers();
    };
    const ut = $('uthis');
    if (ut)
      ut.onclick = () => {
        if (!u.on) {
          toast('Ese usuario no tiene acceso');
          return;
        }
        S.me = u.id;
        save(true);
        applyPerms();
        render();
        toast('📱 Este teléfono ahora es de ' + u.n);
        closeModal();
      };
    const ud = $('udel');
    if (ud)
      ud.onclick = () => {
        if (!confirm('¿Quitar a ' + u.n + '?')) return;
        S.users = S.users.filter((x) => x !== u);
        if (S.me === u.id) S.me = null;
        save(true);
        applyPerms();
        openUsers();
      };
    return;
  }
  b.innerHTML = h;
  b.scrollTop = 0;
  b.querySelectorAll('.uitem').forEach((e) => (e.onclick = () => openUsers(e.dataset.u)));
  const ua = $('uadd');
  if (ua) ua.onclick = () => openUsers('new');
  const up = $('uperm');
  if (up) up.onclick = () => openUsers('perm');
  const ub = $('uback');
  if (ub) ub.onclick = () => openUsers();
  const ps = $('psave2');
  if (ps)
    ps.onclick = () => {
      b.querySelectorAll('[data-pr]').forEach((i) => {
        (S.perm[i.dataset.pr] = S.perm[i.dataset.pr] || {})[i.dataset.pp] = i.checked;
      });
      S.perm.c2.usuarios = true;
      save(true);
      applyPerms();
      toast('✅ Permisos guardados');
      openUsers();
    };
  const pr = $('preset2');
  if (pr)
    pr.onclick = () => {
      S.perm = JSON.parse(JSON.stringify(PERM0));
      save(true);
      applyPerms();
      openUsers('perm');
    };
}
applyPerms();
const teamNames = () => (S.users || []).filter((u) => u.on).map((u) => u.n);
function meName() {
  const u = typeof curUser === 'function' && curUser();
  return u ? u.n : 'Sin usuario';
}
/* inicio de sesión al abrir la app si este teléfono no tiene usuario */
function loginGate() {
  if (curUser() || navigator.webdriver || window.MAE || (S.prefs && S.prefs.rep)) return;
  const A = (S.users || []).filter((u) => u.on);
  if (!A.length) return;
  switchUser();
  const h = document.querySelector('#mbox h2');
  if (h) {
    h.textContent = 'Inicia sesión';
    h.insertAdjacentHTML(
      'afterend',
      '<p class="mut" style="margin:-4px 0 10px">Elige tu nombre. Las gestorías que levantes quedarán registradas a tu nombre.</p>',
    );
  }
  const x = $('mclose');
  if (x) x.style.visibility = 'hidden';
  const ob = new MutationObserver(() => {
    if (getComputedStyle($('modal')).display === 'none') {
      if (x) x.style.visibility = '';
      ob.disconnect();
      if (!curUser()) setTimeout(loginGate, 300);
    }
  });
  ob.observe($('modal'), { attributes: true, attributeFilter: ['style'] });
}
setTimeout(loginGate, 900);
function fzBoss() {
  const u = curUser();
  if (!u) return !S.users.some((x) => x.on && x.pin);
  return u.rol === 'c1' || u.rol === 'c2';
}
/* acceso desde Más */
/* permisos: tarjeta de fiscalización en Hoy y acceso desde el asistente, solo C1/C2 */
PRULES.push(['.fzhoy', () => fzBoss()]);
/* avatares en la lista de usuarios */
function switchUser() {
  /* parte 1 · viene de: usuarios, permisos y secciones recorridas */
  parte1: {
    $('modal').style.display = 'flex';
    const b = $('mbox'),
      A = S.users.filter((u) => u.on);
    b.innerHTML =
      '<h2 style="margin-top:0">¿Quién usa este teléfono?</h2>' +
      A.map(
        (u) =>
          '<div class="item swu" data-u="' +
          u.id +
          '"><div style="flex:1"><div class="t">' +
          esc(u.n) +
          '</div><div class="m">' +
          ROLES[u.rol].n +
          '</div></div>' +
          (u.id === S.me ? '<span class="pill" style="background:var(--acc);color:var(--card)">actual</span>' : '') +
          '</div>',
      ).join('') +
      '<div id="swpin"></div>';
    b.querySelectorAll('.swu').forEach(
      (e) =>
        (e.onclick = () => {
          const u = S.users.find((x) => x.id === e.dataset.u);
          const go = () => {
            S.me = u.id;
            save(true);
            applyPerms();
            render();
            closeModal();
            toast('📱 Hola, ' + u.n.split(' ')[0]);
          };
          if (!u.pin) return go();
          $('swpin').innerHTML =
            '<input id="swp" type="password" inputmode="numeric" maxlength="6" placeholder="PIN de ' +
            esc(u.n.split(' ')[0]) +
            '"><button class="btn" id="swok">Entrar</button>';
          $('swp').focus();
          $('swok').onclick = () => {
            if ($('swp').value === u.pin) go();
            else {
              toast('PIN incorrecto');
              $('swp').value = '';
            }
          };
        }),
    );
  }
  /* parte 2 · viene de: avatares y estilo */
  $('mbox')
    .querySelectorAll('.swu')
    .forEach((e) => {
      const n = e.querySelector('.t');
      if (n && !e.querySelector('.oav')) e.insertAdjacentHTML('afterbegin', '<i class="oav">' + esc(ini(n.textContent)) + '</i>');
    });
}
