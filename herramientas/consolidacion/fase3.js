/* Fase 3 · Retoques a mano donde la fusión automática no alcanza: guardar, pintar, encuadrar,
   tarjetas de gestoría y restos de pantallas viejas. Cada cambio exige encontrar el texto exacto. */
const { parse, applyEdits } = require('./lib');
function fase3(src, log = () => {}) {
  const fnText = (name) => { const n = parse(src).body.find((x) => x.type === 'FunctionDeclaration' && x.id.name === name); if (!n) throw new Error('no existe ' + name); return { n, text: src.slice(n.start, n.end), bodyText: src.slice(n.body.start + 1, n.body.end - 1) }; };
  const setFn = (name, text) => { const { n } = fnText(name); let e = n.end; src = src.slice(0, n.start) + text + src.slice(e); };
  const delFn = (name) => { const { n } = fnText(name); let e = n.end; while (src[e] === '\n') e++; src = src.slice(0, n.start) + src.slice(e); };
  const ren = (a, b) => { const re = new RegExp('(?<![\\w$])' + a.replace(/\$/g, '\\$') + '(?![\\w$])', 'g'); const k = (src.match(re) || []).length; if (!k) throw new Error('sin apariciones: ' + a); src = src.replace(re, b); return k; };
  const rep = (a, b, n = 1) => { const k = src.split(a).length - 1; if (k !== n) throw new Error('se esperaban ' + n + ' y hay ' + k + ': ' + a.slice(0, 70)); src = src.split(a).join(b); };

  rep("'use strict';", ''); /* no era directiva (no estaba al inicio): no hacía nada */
  /* --- guardar --- */
  const s0 = fnText('save__0').bodyText;
  log('usos de save__1: ' + (src.match(/save__1\b/g) || []).length + ' · save__2: ' + (src.match(/save__2\b/g) || []).length + ' · save__3: ' + (src.match(/save__3\b/g) || []).length);
  delFn('save__3'); delFn('save__2');
  setFn('save', "/* Guardado normal: escribe en el teléfono, recalcula lo recorrido, programa el envío a la hoja de Drive\n   y refresca la simbología del mapa y el aviso de Davidsito. */\nfunction save(){const r=guardarSinHoja.apply(this,arguments);if(gsCfg()){clearTimeout(gsTimer);gsTimer=setTimeout(gsFlush,1500)}lyCache=null;clearTimeout(lyT);lyT=setTimeout(()=>{lyLegend();if(LY()!=='res')reqDraw()},60);clearTimeout(dvT);dvT=setTimeout(dvBadge,400);return r}");
  setFn('save__1', "/* Guarda y recalcula qué secciones ya se recorrieron, sin avisar a la hoja de Drive. */\n" + fnText('save__1').text);
  setFn('save__0', "/* Escribe el estado en el teléfono. Con now=true lo hace de inmediato; si no, espera 0.4 s para juntar cambios. */\n" + fnText('save__0').text);
  if (/save__[23]\b/.test(src)) { ren('save__2', 'save__1'); }
  ren('save__0', 'guardarLocal'); ren('save__1', 'guardarSinHoja');

  /* --- pintar la pestaña activa --- */
  delFn('render__2');
  setFn('render', "/* Pinta en el panel la pestaña activa. Estructura no tiene botón propio abajo: se marca «Más». */\nfunction render(){if(tab==='est'&&!can('estructura'))tab='hoy';document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.t===(tab==='est'?'mas':tab)));({hoy:rHoy,cal:rAg,dd:rDD,av:rAv,cap:rCap,mas:rMas,est:rEst})[tab]();panel.scrollTop=0;if(tab!=='est')tabAnim();try{liven(panel)}catch(e){}lyLegend()}");

  /* --- mapa: tamaño, zoom y encuadre --- */
  ren('resize__0', 'ajustarLienzo');
  const z0 = fnText('zoomAt__0'); delFn('zoomAt'); setFn('zoomAt__0', 'function zoomAt(nz,c){_auto=null;' + z0.bodyText + '}');
  const f0 = fnText('fitBounds__0').bodyText;
  rep("const _fit20=function(c,p){fitBounds__0(c,p);if(!window.MAE&&!street.on&&H&&H<560){const q=unproj(W/2,H/2-Math.min(30,H*.08));view.lon=q[0];view.lat=q[1];reqDraw()}};", '');
  setFn('fitBounds__0', "/* Encuadra el mapa en un conjunto de puntos. En teléfono lo baja un poco para librar el buscador. */\nfunction encuadrar(coords,p){" + f0 + ";if(!window.MAE&&!street.on&&H&&H<560){const q=unproj(W/2,H/2-Math.min(30,H*.08));view.lon=q[0];view.lat=q[1];reqDraw()}}");
  ren('_fit20', 'encuadrar');
  if (/fitBounds__0/.test(src)) throw new Error('queda fitBounds__0');
  ren('secFill__0', 'rellenoResultado'); ren('recalcDone__0', 'calcSeccionesHechas');
  rep("$('fit').onclick=()=>{setFollow(false);cur?fitBounds(cur.coords,.12):fitBounds(OUTER,.05)};", '');

  /* --- gestorías --- */
  ren('saveCap__0', 'guardarCaptura');
  delFn('saveCap__1');
  setFn('saveCap', "/* Guarda la gestoría con la ubicación elegida y anota quién la recibió (el usuario de la sesión). */\nasync function saveCap(){const old=me,n0=S.caps.length;if(capLoc)me={...(old||{}),lon:capLoc.lon,lat:capLoc.lat,acc:capLoc.acc||null};\n try{await guardarCaptura()}finally{me=old}if(S.caps.length>n0){const r=S.caps[S.caps.length-1],u=curUser();r.by=u?u.n:'Sin usuario';if(capLoc){r.gsrc=capLoc.src;if(capLoc.acc)r.acc=Math.round(capLoc.acc)}save(true);reqDraw();if(!r.lon)toast('Guardada sin ubicación: no saldrá en el mapa')}}");
  ren('petHtml__0', 'notaHtml'); ren('petHtml__1', 'gestoriaHtml'); delFn('petHtml__2');
  rep("function petHtml(c){let h=petHtml__2(c);", "function petHtml(c){let h=gestoriaHtml(c).replace('>Cerrada</span>','>Resuelta</span>');");
  delFn('gsRow'); ren('gsRow__0', 'gsRow');
  ren('fzEvents__0', 'fzEventosGuardados'); ren('gTap__0', 'gestoriaTap');

  /* --- restos de Davidsito y permisos de pantallas que ya no existen --- */
  rep("b.innerHTML=DVSVG+'<span id=\"dvbub\">¡Hola! Toca para ver la estructura</span>';", "b.innerHTML=DVSVG+'<span id=\"dvbub\">¡Hola! Toca para ver cómo vamos</span>';");
  rep("(function(){const u=$('dvbub');if(u)u.textContent='¡Hola! Toca para ver cómo vamos'})();", '');
  rep("PRULES.push(['.fzhoy',()=>fzBoss()],['.chips [data-v=ag]',()=>fzBoss()]);", "PRULES.push(['.fzhoy',()=>fzBoss()]);");
  rep("PRULES.push(['.chips [data-v=agn]',()=>can('agenda')]);", '');
  if (/[\w$]__\d+\b/.test(src)) log('ATENCIÓN quedan versiones: ' + [...new Set(src.match(/[A-Za-z_$][\w$]*__\d+\b/g))].join(' '));
  parse(src); return src;
}
module.exports = { fase3 };
if (require.main === module) { const fs = require('fs'); const { shake } = require('./shake'); let out = fase3(fs.readFileSync('app.f2.js', 'utf8'), console.log); out = shake(out, [], console.log); fs.writeFileSync('app.f3.js', out); console.log('bytes', out.length); }
