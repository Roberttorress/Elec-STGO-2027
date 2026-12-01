/* A. Primer uso y acceso · B. Qué ve cada rol · C. Antes de campaña */
const {chromium,rec,mk,shot,asUser,noOverflow,URL}=require('./lib');
(async()=>{const b=await chromium.launch();const S='A acceso';
 /* PIN */
 {const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForTimeout(1200);
  rec(S,'pide PIN la primera vez',await p.isVisible('#gate'));
  await p.fill('#pin','1111');await p.click('#pinb');await p.waitForTimeout(300);rec(S,'PIN incorrecto no entra',await p.isVisible('#gate'));
  await p.fill('#pin','2027');await p.click('#pinb');await p.waitForTimeout(800);rec(S,'PIN correcto entra',!(await p.isVisible('#gate').catch(()=>false)));
  await p.reload();await p.waitForTimeout(1200);rec(S,'no vuelve a pedir PIN',!(await p.$('#gate')));rec(S,'sin errores',!errs.length,errs.join(' | '));await ctx.close()}
 /* inicio de sesión */
 {const {p}=await mk(b,{login:true,wait:2000});rec(S,'pide elegir usuario al abrir',await p.evaluate(()=>/Inicia sesión/.test(document.getElementById('mbox').textContent)&&getComputedStyle(document.getElementById('modal')).display!=='none'));
  await shot(p,'A1_login');await p.click('.swu >> text=Héctor Del Real');await p.waitForTimeout(600);rec(S,'sesión guardada',await p.evaluate(()=>curUser()&&curUser().n==='Héctor Del Real'));
  await p.reload();await p.waitForTimeout(1800);rec(S,'no vuelve a pedir sesión',await p.evaluate(()=>getComputedStyle(document.getElementById('modal')).display==='none'));
  /* PIN por usuario */
  await p.evaluate(()=>{const u=S.users.find(x=>x.n==='Roberto Torres');u.pin='4321';save(true)});await p.evaluate(()=>switchUser());await p.waitForTimeout(300);await p.click('.swu >> text=Roberto Torres');await p.waitForTimeout(400);
  rec(S,'usuario con PIN pide su PIN',await p.evaluate(()=>!!document.getElementById('swp')));await p.fill('#swp','0000');await p.click('#swok');await p.waitForTimeout(300);rec(S,'PIN equivocado no cambia de usuario',await p.evaluate(()=>curUser().n!=='Roberto Torres'));await p.fill('#swp','4321');await p.click('#swok');await p.waitForTimeout(300);rec(S,'PIN correcto cambia de usuario',await p.evaluate(()=>curUser().n==='Roberto Torres'));
  rec(S,'sin errores (sesión)',!p._errs.length,p._errs.join(' | '))}
 /* B. roles */
 const R='B roles';const want={c1:{tabs:6,fis:true,users:true,datos:true},c2:{tabs:6,fis:true,users:true,datos:true},c31:{tabs:'gest',fis:false,users:false,datos:true},c32:{tabs:'ag',fis:false,users:false,datos:false}};
 for(const rol of ['c1','c2','c31','c32']){const {p}=await mk(b,{iso:'2027-04-12T10:00:00-06:00'});await asUser(p,rol);
  const vis=await p.evaluate(()=>[...document.querySelectorAll('#tabs button')].filter(b=>getComputedStyle(b).display!=='none'&&!b.classList.contains('permhide')).map(b=>b.dataset.t));
  rec(R,rol+' pestañas: '+vis.join(','),rol==='c31'?vis.includes('cap')&&!vis.includes('dd'):rol==='c32'?vis.includes('cal')&&!vis.includes('cap'):vis.length>=6);
  await p.click('#tabs button[data-t=mas]');await p.waitForTimeout(400);
  const mas=await p.evaluate(()=>({fis:(e=>!!e&&getComputedStyle(e).display!=='none')(document.getElementById('mfis')),users:(e=>!!e&&getComputedStyle(e).display!=='none')(document.getElementById('musers')),mae:!!document.getElementById('mmae')}));
  rec(R,rol+' fiscalización en Más = '+mas.fis,mas.fis===want[rol].fis);rec(R,rol+' usuarios y permisos = '+mas.users,mas.users===want[rol].users);
  const fab=await p.evaluate(()=>{const f=document.getElementById('fab');return f&&getComputedStyle(f).display!=='none'&&!f.classList.contains('permhide')});
  rec(R,rol+' botón + Gestoría = '+fab,rol==='c32'?!fab:fab);
  const tel=await p.evaluate(()=>{const c={id:'tx'+Math.random(),k:'Petición',cat:'Agua',t:'Prueba',st:'pend',ts:Date.now(),nom:'Ana Secreta',tel:'8110000000',ok:true,sec:1595,lon:-100.34,lat:25.71};S.caps.push(c);save(true);openPet(c);const t=document.getElementById('mbox').textContent;closeModal();return /Ana Secreta|8110000000/.test(t)});
  rec(R,rol+' ve nombre/teléfono del ciudadano = '+tel,tel===want[rol].datos);
  await p.evaluate(()=>{tab='mas';render();__sheet('max')});await shot(p,'B_'+rol+'_mas');
  rec(R,rol+' sin errores',!p._errs.length,p._errs.join(' | '));await p.context().close()}
 /* C. antes de campaña */
 const C='C pre-campaña';{const {p}=await mk(b,{iso:'2026-12-01T10:00:00-06:00'});await asUser(p,'c2');
  rec(C,'Hoy muestra arranque',await p.evaluate(()=>/Arranque/.test(panel.textContent)));
  await p.click('#tabs button[data-t=cal]');await p.waitForTimeout(400);rec(C,'Agenda abre en hoy (dic 2026)',await p.evaluate(()=>agDay==='2026-12-01'));
  await p.click('#agadd');await p.fill('#ae_n','Reunión de estructura');await p.fill('#ae_lug','Oficina de campaña');await p.click('#ae_ok');await p.waitForTimeout(300);
  rec(C,'evento de pre-campaña se guarda y aparece',await p.evaluate(()=>/Reunión de estructura/.test(panel.textContent)));
  await p.click('#tabs button[data-t=hoy]');await p.waitForTimeout(300);rec(C,'Hoy muestra el evento del día',await p.evaluate(()=>/Reunión de estructura/.test(panel.textContent)),'Hoy no muestra eventos de la agenda');
  await p.evaluate(()=>__sheet('max'));await shot(p,'C_hoy');
  rec(C,'sin desbordes horizontales',await noOverflow(p));rec(C,'sin errores',!p._errs.length,p._errs.join(' | '))}
 await b.close()})();
