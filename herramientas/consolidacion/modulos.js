/* Fase 4 · Repartir el código en módulos por tema, sacar el CSS a hojas de estilo y dar formato.
   Dentro de cada módulo las sentencias conservan su orden original. */
const fs = require('fs'), path = require('path'), vm = require('vm');
const { parse } = require('./lib');
const prettier = require('/opt/node-tools/node_modules/prettier');

const MODS = [
  ['00-iconos', 'Íconos de línea (trazos SVG) y limpieza de emojis en textos viejos.'],
  ['00-mascota', 'El dibujo de Davidsito (SVG generado; no se edita a mano).'],
  ['01-datos', 'Datos del distrito que vienen en data.js (secciones, recorridos, calles), catálogos y utilidades de texto, fecha y geometría.'],
  ['02-estado', 'El estado S de la app: se lee del teléfono al abrir y se guarda con save(). También calcula qué secciones ya se recorrieron.'],
  ['03-utiles', 'Utilidades compartidas: compartir archivos, CSV y Excel, fotos en el teléfono, enlaces.'],
  ['04-usuarios', 'Clave de acceso, usuarios, roles y permisos (qué ve cada quien).'],
  ['05-mapa', 'El mapa: lienzo, proyección, dibujo de secciones y recorridos, gestos, zoom, encuadre, ubicación GPS, buscador y ficha de sección.'],
  ['06-mapa-capas', 'Lo que se pinta encima del mapa: capas (resultado, avance, prioridad, gestorías, estructura), casillas, gestorías, nombres de calles y simbología.'],
  ['07-pantalla', 'Armazón de la pantalla: pestañas, panel deslizable, ventanas, avisos y animaciones.'],
  ['08-recorridos', 'Pestaña Hoy y ficha de un recorrido: tarjetas del día, instrucciones, ruta a Google Maps, abrir y cerrar un recorrido.'],
  ['09-modo-calle', 'Modo calle: seguir el recorrido con GPS, voz, conteo de puertas y cierre del recorrido.'],
  ['10-agenda', 'Agenda: semana, eventos del día, ver y editar un evento.'],
  ['11-gestorias', 'Gestorías: captura rápida, ubicación, lista con filtros, seguimiento en 3 estados, evidencias y mensajes.'],
  ['12-hoja-drive', 'Envío de gestorías a la hoja de Google en Drive.'],
  ['13-avance', 'Pestaña Avance: veredicto, votos a favor, ritmo y dónde ir.'],
  ['14-estructura', 'Estructura: organigrama, zonas, secciones, promotores, metas y búsqueda.'],
  ['15-davidsito', 'Davidsito: resumen del día, propuestas y aviso sobre el mapa.'],
  ['16-dia-d', 'Día D: casillas, representantes, reporte por pasos, sala de guerra, importación y preparación.'],
  ['17-fiscalizacion', 'Fiscalización: eventos y su registro, gastos, tope y avisos.'],
  ['18-mas', 'Pestaña Más: herramientas, respaldo, ajustes y datos de prueba.'],
  ['19-vista-maestra', 'Vista maestra para la pantalla de la oficina.'],
  ['20-primera-vez', 'Lo que se crea la primera vez que se abre la app: usuarios iniciales y gestorías de ejemplo.'],
  ['99-arranque', 'Arranque: primer dibujo, avisos de conexión y registro del modo sin internet.'],
];
const NAMES = {
  '00-iconos': 'ICN EMO DOTS svgIc EMOKEYS EMORE PICT deEmoji _dq',
  '01-datos': 'BUILD dec DAYS SECS SEG DIAD CM CAT PCAT KL KIND STAT TALLY SB pad esc fdate todayIso daysTo NCAL KX dm segDist inside secAt addD',
  '02-estado': 'S saveT guardarLocal RESET_ID dk DONESEC calcSeccionesHechas guardarSinHoja recalcDone save',
  '03-utiles': 'shareFile csvAll openLink money csvOut b64e b64d CRCT crc32 zipStore xesc colL makeXlsx shareBlob idb putPhoto getPhoto shrink tcase ini isoLocal dayN',
  '04-usuarios': 'ROLES PERMS PERM0 curUser can PRULES _pa applyPerms openUsers switchUser fzBoss teamNames meName loginGate',
  '05-mapa': 'cv W TS lx ilx X0 wx view mkPath P_STREETS P_OUTER P_CAT P_BORD routePath tiles tile ajustarLienzo sc proj unproj mPerPx _mbg mapBg reqDraw cur dark rellenoResultado draw dot ptrs pinchStart up zoomAt encuadrar tap panPx fitBounds resize secStats topCats showPop arrows search recDate watch gpsOn gpsOff setFollow',
  '06-mapa-capas': 'LYS PRI_C lyOk LY gOpen3 lyCache lyData secFill lySub lyGray lyT lyLegend lyApply lyMenu todayDays drawOver STL stLabels drawTop clHits drawCallouts gTap STC CATI P2 icP casKey casPos casHits casVisible casState drawCasillas casTap casPop gHits rrect fitTxt gestoriaTap',
  '07-pantalla': 'panel tab stat toast render goHome applyHC closeModal RM _mcT TORD _lt animIn tabAnim RMO liven wl wake',
  '08-recorridos': 'diaD vot mercCard listHtml bindList briefing bindBrief dayCard rHoy gmUrl gmOpened gmTramos dayFrom openDay dayBack',
  '09-modo-calle': 'street maneuvers TXT startPractice startStreet onFix updStreet mins speak renderTallyBar tally undo flash leaveStreet endStreet endPractice',
  '10-agenda': 'agDay AGT AGN agItems agPlace agMaps agMonday agRender agView agEdit rCal',
  '11-gestorias': 'cap grab th dictate guardarCaptura waLink notaHtml sharePet capFilter capF colsOf gCol gestFiltered gestXlsx ETN ETST ETC TEAM isTeam DEPS SGT etOf stcK sgLog vencida setEt sgWa gestoriaHtml bindPets capLoc capLocate pickOnMap capBy openCap saveCap ST3 et3 stepper avisado renderCap cqLoc capLocUI rCap addEvid openPet petHtml capFopen',
  '12-hoja-drive': 'gsCfg gsRow gsHash gsBusy gsPending gsFlush gsUI gsLink',
  '13-avance': 'rAv',
  '14-estructura': 'ORG AREAS casOf ZN zoneOf op orgTot ctr rcSync slot orgCsv estv openEst estGo estBack rEst bindEst',
  '00-mascota': 'DVSVG',
  '15-davidsito': 'ov PROP0 propStats propText dvData dvSay dvText dvBrief openBot botHead rBot bindBot dvBadge dvT dvApply',
  '16-dia-d': 'DDP0 BLOC CASI casName _cord CASL cg casLabel lnC CORTES INC GRAV DDT DDCK ddv actaSum hasActa actaChk ddTot now5 waNum enc2 ddCode ddMsg ddMerge ddParse stIcons ddList kpi blocBars bindDD ddOpen ddThumbs ddCsv repLink casSt ring DDV ddSeg ddList2 ddMore stack blocRows rDD repImport ddEditor',
  '17-fiscalizacion': 'ETP GCAT GPAGO lim90 agSeg fzAuto fzEventosGuardados evGet evSet evSt gReq fzSpent bindAg fzThumbs evCsv gCsv fzEvents fzAlerts FZV agSegH fzAl alertBox fzGauge rAg openFis gOpen evOpen',
  '18-mas': 'rMas clearAll clearTest',
  '20-primera-vez': 'DEMO_G demoSeed',
  '19-vista-maestra': 'mvT openMaestra mvFit mvFitL closeMaestra mvRender mvSel mvTap',
};
/* sentencias sin nombre: [módulo, texto con que empieza (sin espacios)] · gana la primera que coincide */
const SNIP = [
  ['00-iconos', /^Object\.assign\(ICN|^newMutationObserver\(ms=>|^document\.addEventListener\('DOMCont/],
  ['01-datos', /^deletewindow\.__D|^SECS\.forEach\(x=>\{x\.cat0|^SECS\.forEach\(x=>SB|^DAYS\.forEach\(d=>\{d\.secs=|^SECS\.forEach\(x=>\{leta=180|^DAYS\.forEach\(d=>\{letL=0/],
  ['02-estado', /^try\{S=JSON|^if\(!S\.v\)|^S\.days=|^S\.caps=|^S\.tally=|^S\.prefs=|^if\(S\.resetId|^calcSeccionesHechas\(\)|^window\.DONEPART=|^recalcDone\(\)/],
  ['03-utiles', /^try\{constrq=indexedDB/],
  ['04-usuarios', /^\(function\(\)\{letok=false|^S\.users=|^S\.perm=|^newMutationObserver\(applyPerms|^applyPerms\(\)|^setTimeout\(loginGate|^PRULES\.push/],
  ['05-mapa', /^SEG\.forEach|^Object\.keys\(CAT\)|^SECS\.forEach\(x=>\{x\.path|^DAYS\.forEach\(d=>\{d\.path|^window\.addEventListener\('resize'|^window\.addEventListener\('orientati|^if\(window\.visualViewport|^document\.addEventListener\('focusou|^cv\.addEventListener|^\$\('loc'\)|^\$\('zi'\)|^\$\('zo'\)|^\$\('fit'\)|^\(function\(\)\{constw=\$\('msq'\)|^\(function\(\)\{constL=\$\('leg'\)/],
  ['06-mapa-capas', /^S\.casfix=|^\(function\(\)\{constgp=\$\('gps'\)|^lyApply\(\)/],
  ['07-pantalla', /^document\.querySelectorAll\('#tabsb|^\(function\(\)\{constclose=|^\(function\(\)\{constmq=matchMedia|^\(function\(\)\{constg=\$\('gst'\)|^newMutationObserver\(\(\)=>\{constm=|^\(function\(\)\{constp=\$\('pop'\)|^document\.addEventListener\('visibil|^\$\('photo'\)/],
  ['09-modo-calle', /^\$\('send'\)|^\$\('sexit'\)|^\$\('sfab'\)|^\$\('scon'\)|^\$\('svoice'\)/],
  ['11-gestorias', /^\$\('fab'\)|^if\(typeofcapFilter|^Object\.assign\(ETN|^Object\.assign\(ETC|^if\(!SGT\.some/],
  ['12-hoja-drive', /^addEventListener\('online',\(\)=>setT|^setInterval\(gsFlush|^setTimeout\(gsFlush|^\(function\(\)\{constq=newURLSearchParams\(location\.search\)\.get\('drive'\)/],
  ['14-estructura', /^S\.org=/],
  ['15-davidsito', /^\(function\(\)\{constb=\$\('dvbot'\)|^if\(!S\.props\)|^dvApply\(\)|^\(function\(\)\{constu=\$\('dvbub'\)/],
  ['16-dia-d', /^S\.dd(\.\w+)?=|^if\(!S\.dd\.cfg\.p\)|^ZN\.forEach\(z=>z\.secs|^INC\.forEach|^if\(S\.prefs\.rep\)|^\(function\(\)\{constq=newURLSearchParams\(location\.search\);if\(!?q\.has\('rep'\)/],
  ['17-fiscalizacion', /^S\.fz(\.\w+)?=|^document\.addEventListener\('click'/],
  ['20-primera-vez', /^if\(!S\.prefs\.demo30\)|^\(function\(\)\{if\(S\.prefs\.demoSeg2|^\(function\(\)\{if\(S\.prefs\.users3/],
  ['19-vista-maestra', /^window\.MAE=|^addEventListener\('storage'|^setInterval\(\(\)=>\{if\(window\.MAE|^\(function\(\)\{constq=newURLSearchParams\(location\.search\);if\(q\.has\('maestra'\)/],
];
const ORIGIN = { 'icons.js': '00-iconos', 'org.js': '14-estructura', 'dd.js': '16-dia-d', 'fis.js': '17-fiscalizacion', 'v5.js': '04-usuarios', 'v6.js': '06-mapa-capas', 'v7.js': '11-gestorias', 'v8.js': '11-gestorias', 'v9.js': '17-fiscalizacion', 'v10.js': '18-mas', 'v11.js': '11-gestorias', 'v12.js': '11-gestorias', 'v13.js': '10-agenda', 'v14.js': '08-recorridos', 'v15.js': '13-avance', 'v16.js': '15-davidsito', 'v17.js': '16-dia-d', 'v18.js': '17-fiscalizacion', 'v19.js': '07-pantalla', 'v20.js': '05-mapa', 'v21.js': '15-davidsito', 'boot': '99-arranque' };
const CSSNAME = { 'v7.js': 'gestorias-seguimiento', 'v8.js': 'gestorias-captura', 'v10.js': 'listas-compactas', 'v11.js': 'gestorias-simple', 'v12.js': 'gestorias-evidencia', 'v13.js': 'agenda', 'v14.js': 'recorridos', 'v15.js': 'avance', 'v16.js': 'davidsito', 'v17.js': 'dia-d', 'v18.js': 'fiscalizacion', 'v19.js': 'pulido-general', 'v20.js': 'mapa', 'v21.js': 'estructura-y-resumen' };

async function modularizar(src, baseCss, outDir, log = () => {}) {
  const byName = {}; for (const m in NAMES) NAMES[m].split(/\s+/).forEach((n) => { if (byName[n]) throw new Error('nombre en dos módulos: ' + n); byName[n] = m; });
  const body = parse(src).body; const mods = {}; MODS.forEach(([m]) => (mods[m] = [])); const css = [['base', baseCss]]; let origin = '', prevEnd = 0; const unk = [];
  for (const n of body) {
    const lead = src.slice(prevEnd, n.start); prevEnd = n.end;
    if (n.type === 'ExpressionStatement' && n.expression.type === 'Literal' && /^@@/.test(String(n.expression.value))) { origin = n.expression.value.slice(2); continue; }
    const text = src.slice(n.start, n.end);
    /* CSS inyectado */
    if (n.type === 'ExpressionStatement' && n.expression.type === 'CallExpression' && /^document\.head\.insertAdjacentHTML\(/.test(text)) {
      const arg = n.expression.arguments[1]; const val = vm.runInNewContext(src.slice(arg.start, arg.end));
      const m = /^<style>([\s\S]*)<\/style>$/.exec(val); if (!m) throw new Error('estilo raro en ' + origin);
      css.push([CSSNAME[origin] || origin.replace('.js', ''), m[1]]); continue;
    }
    let mod = null;
    const names = n.type === 'FunctionDeclaration' ? [n.id.name] : n.type === 'VariableDeclaration' ? n.declarations.map((d) => d.id.name).filter(Boolean) : [];
    for (const nm of names) if (byName[nm]) { mod = byName[nm]; break; }
    if (!mod) { const sn = text.replace(/\s+/g, ''); for (const [m, re] of SNIP) if (re.test(sn)) { mod = m; break; } }
    if (!mod) { mod = ORIGIN[origin]; if (origin !== 'boot') unk.push(origin + ' → ' + mod + ' · ' + (names[0] || text.replace(/\s+/g, ' ').slice(0, 50))); }
    /* comentarios que venían justo antes (se descartan los rótulos de capa «===== vN =====») */
    const comments = (lead.match(/\/\*[\s\S]*?\*\//g) || []).filter((c) => !/=====/.test(c));
    mods[mod].push((comments.length ? comments.join('\n') + '\n' : '') + text);
  }
  log('sin regla explícita (' + unk.length + '): ' + unk.join(' | '));
  for (const d of ['/js', '/css']) { fs.rmSync(outDir + d, { recursive: true, force: true }); fs.mkdirSync(outDir + d, { recursive: true }); }
  for (const [m, desc] of MODS) {
    if (!mods[m].length) continue;
    const raw = '/* ' + desc + ' */\n\n' + mods[m].join('\n');
    const fmt = await prettier.format(raw, { parser: 'babel', printWidth: 140, singleQuote: true, semi: true });
    fs.writeFileSync(outDir + '/js/' + m + '.js', fmt);
  }
  let i = 0; for (const [name, text] of css) { const fmt = await prettier.format(text, { parser: 'css', printWidth: 140 }); fs.writeFileSync(outDir + '/css/' + String(i++).padStart(2, '0') + '-' + name + '.css', fmt); }
  log('módulos JS: ' + fs.readdirSync(outDir + '/js').length + ' · hojas CSS: ' + css.length);
}
module.exports = { modularizar, MODS };
if (require.main === module) {
  const S = path.resolve(__dirname, '..'); const html = fs.readFileSync(S + '/out/site_old/index.html', 'utf8'); const baseCss = /<style>([\s\S]*?)<\/style>/.exec(html)[1];
  modularizar(fs.readFileSync(__dirname + '/app.f3m.js', 'utf8'), baseCss, S + '/src', console.log).then(() => { const d = S + '/src/js'; let t = 0; fs.readdirSync(d).forEach((f) => { const n = fs.statSync(d + '/' + f).size; t += n; console.log(' ', f, Math.round(n / 1024) + ' KB'); }); console.log('total', Math.round(t / 1024), 'KB'); });
}
