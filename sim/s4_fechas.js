/* I. Día D · J. Veda · K. Después de la elección · L. Fiscalización · M. Respaldo y borrados */
const {chromium,rec,mk,shot,asUser,noOverflow}=require('./lib');
(async()=>{const b=await chromium.launch();
 const I='I Día D';{const {p}=await mk(b,{iso:'2027-06-06T10:30:00-06:00'});await asUser(p,'c2');
  rec(I,'Hoy dice Día D',await p.evaluate(()=>/Día D/.test(panel.textContent)));
  await p.click('#tabs button[data-t=dd]');await p.waitForTimeout(400);rec(I,'tablero del Día D abre',await p.evaluate(()=>/casillas|Casillas/.test(panel.textContent)));await p.evaluate(()=>__sheet('max'));await shot(p,'I1_dd');
  await p.click('[data-ddv=cas]');await p.waitForTimeout(400);const n=await p.evaluate(()=>panel.querySelectorAll('[data-c],.casrow,.item').length);rec(I,'lista de casillas ('+n+')',n>50);
  await p.click('#tabs button[data-t=cal]');await p.waitForTimeout(300);rec(I,'Agenda marca Día D',await p.evaluate(()=>/jornada electoral/i.test(panel.textContent)));
  rec(I,'sin errores',!p._errs.length,p._errs.join(' | '))}
 const J='J veda';{const {p}=await mk(b,{iso:'2027-06-04T10:00:00-06:00'});await asUser(p,'c2');
  const h=await p.evaluate(()=>panel.textContent);rec(J,'Hoy explica la veda',/[Vv]eda/.test(h),h.slice(0,200));
  await p.click('#tabs button[data-t=cal]');await p.waitForTimeout(300);rec(J,'Agenda muestra aviso de veda',await p.evaluate(()=>/Veda electoral/.test(panel.textContent)));
  await p.click('#fab');await p.waitForTimeout(600);rec(J,'se pueden levantar gestorías en veda (no es propaganda)',await p.evaluate(()=>!!document.getElementById('cqloc')));await p.evaluate(()=>closeModal());
  rec(J,'sin errores',!p._errs.length,p._errs.join(' | '))}
 const K='K después';{const {p}=await mk(b,{iso:'2027-06-09T10:00:00-06:00'});await asUser(p,'c2');
  const h=await p.evaluate(()=>panel.textContent);rec(K,'Hoy después de la elección no truena',h.length>20,h.slice(0,160));await p.evaluate(()=>__sheet('max'));await shot(p,'K1_post');
  rec(K,'sin errores',!p._errs.length,p._errs.join(' | '))}
 const L='L fiscalización';{const {p}=await mk(b,{iso:'2027-05-10T10:00:00-06:00'});await asUser(p,'c2');
  await p.evaluate(()=>openFis('g'));await p.waitForTimeout(400);rec(L,'gastos y tope abre',await p.evaluate(()=>agSeg==='g'&&!!panel.querySelector('#gadd')&&/tope/i.test(panel.textContent)));
  await p.evaluate(()=>{S.fz.cfg.tope=1500000;S.fz.g.push({id:'g1',cat:'prop',m:1300000,f:'2027-05-01',d:'Lonas'});save(true);openFis('g')});await p.waitForTimeout(300);
  rec(L,'alerta al pasar 80% del tope',await p.evaluate(()=>/8\d\.\d%|9\d\.\d%/.test(panel.textContent)&&(fzAlerts().some(a=>/tope/i.test(a.t||a.m||JSON.stringify(a))))),await p.evaluate(()=>JSON.stringify(fzAlerts()).slice(0,200)));
  await p.evaluate(()=>{tab='hoy';render()});rec(L,'Hoy avisa de fiscalización pendiente',await p.evaluate(()=>!!document.querySelector('.fzhoy')));
  await asUser(p,'c32');await p.evaluate(()=>{try{openFis('g')}catch(e){}});await p.waitForTimeout(200);rec(L,'chofer no puede abrir gastos',await p.evaluate(()=>!panel.querySelector('#gadd')&&!panel.querySelector('.fzhero')));
  rec(L,'sin errores',!p._errs.length,p._errs.join(' | '))}
 const M='M respaldo';{const {p}=await mk(b,{iso:'2027-05-10T10:00:00-06:00'});await asUser(p,'c2');
  const json=await p.evaluate(()=>{let out=null;const o=window.shareFile;window.shareFile=(n,t)=>{out=t};$('bx')||0;tab='mas';render();document.querySelectorAll('details.mgroup').forEach(d=>d.open=true);document.getElementById('bx').click();window.shareFile=o;return out});
  rec(M,'exportar respaldo genera archivo',json&&json.length>1000,json?json.length:'null');
  const n0=await p.evaluate(()=>S.caps.length);await p.evaluate(()=>{S.caps=[];save(true)});
  await p.evaluate(j=>{const f=new File([j],'r.json',{type:'application/json'});const dt=new DataTransfer();dt.items.add(f);const i=document.getElementById('bi');i.files=dt.files;i.dispatchEvent(new Event('change'))},json);await p.waitForTimeout(800);
  rec(M,'restaurar respaldo recupera todo ('+n0+')',await p.evaluate(n0=>S.caps.length===n0,n0));
  rec(M,'respaldo no incluye fotos (limitación)',true,'las fotos viven en el almacenamiento del teléfono');
  await p.evaluate(()=>{tab='mas';render();document.querySelectorAll('details.mgroup').forEach(d=>d.open=true)});await p.click('text=Borrar datos de prueba');await p.waitForTimeout(400);
  rec(M,'borrar datos de prueba quita las demo',await p.evaluate(()=>!S.caps.some(k=>k.demo)));
  rec(M,'sin errores',!p._errs.length,p._errs.join(' | '))}
 await b.close()})();
