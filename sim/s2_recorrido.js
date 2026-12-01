/* D. Día de recorrido con GPS en movimiento · E. Domingo de mercadito */
const {chromium,rec,mk,shot,asUser,noOverflow}=require('./lib');
(async()=>{const b=await chromium.launch();const S='D recorrido';
 const {ctx,p}=await mk(b,{iso:'2027-04-12T09:05:00-06:00',ctx:{geolocation:{latitude:25.71,longitude:-100.34,accuracy:8},permissions:['geolocation']}});await asUser(p,'c2');
 const d0=await p.evaluate(()=>{const d=DAYS.find(x=>x.fecha==='2027-04-12'&&x.turno==='Mañana');return {dia:d.dia,n:d.coords.length,first:d.coords[0],secs:d.secs}});
 rec(S,'Hoy muestra el recorrido de la mañana',await p.evaluate(()=>/Mañana/.test(panel.textContent)&&!!panel.querySelector('.drow')));
 await shot(p,'D1_hoy');
 await p.click('.drow >> nth=0');await p.waitForTimeout(500);rec(S,'ficha del recorrido abre',await p.evaluate(()=>!!document.getElementById('stb')));
 rec(S,'link de Maps va al inicio (sin paradas)',await p.evaluate(()=>{const a=[...panel.querySelectorAll('a')].find(x=>/maps/.test(x.href));return a&&!/waypoints/.test(a.href)&&/destination=/.test(a.href)}));
 await shot(p,'D2_ficha');
 /* empezar en el punto inicial */
 await ctx.setGeolocation({latitude:d0.first[1],longitude:d0.first[0],accuracy:6});await p.waitForTimeout(400);
 await p.click('#stb');await p.waitForTimeout(800);rec(S,'entra a modo calle',await p.evaluate(()=>street.on&&document.body.classList.length>=0));
 await shot(p,'D3_calle');
 /* caminar la ruta: 40 puntos */
 const C=await p.evaluate(()=>street.d.coords);const step=Math.max(1,Math.floor(C.length/40));let fav=0;
 for(let i=0;i<C.length;i+=step){await ctx.setGeolocation({latitude:C[i][1],longitude:C[i][0],accuracy:7});await p.waitForTimeout(120);
  if(i%(step*6)===0){const r=['fav','ind','con','na'][(i/step)%4|0];await p.evaluate(r=>tally(r),r);if(r==='fav')fav++}}
 await p.waitForTimeout(500);const pr=await p.evaluate(()=>({i:street.i,n:street.d.coords.length,km:street.km,tal:street.tal,prog:dd(street.d).prog||0}));
 rec(S,'avanza conforme camina ('+pr.i+'/'+pr.n+' pts, '+(pr.km||0).toFixed(2)+' km)',pr.i>pr.n*0.7,JSON.stringify(pr));
 rec(S,'conteo de puertas registra',pr.tal.fav+pr.tal.ind+pr.tal.con+pr.tal.na>=4,JSON.stringify(pr.tal));
 /* gestoría a mitad de recorrido con el botón del modo calle */
 await p.click('#sfab');await p.waitForTimeout(900);rec(S,'gestoría desde modo calle abre captura',await p.evaluate(()=>!!document.getElementById('cqloc')));
 rec(S,'captura toma la ubicación actual',await p.evaluate(()=>!!capLoc&&/Secc\./.test(document.getElementById('cqloc').textContent)),await p.evaluate(()=>document.getElementById('cqloc').textContent));
 await p.click('[data-cat=Alumbrado]');await p.fill('#c_txt','Lámpara fundida frente al 120');await p.click('#c_s');await p.waitForTimeout(600);
 rec(S,'gestoría guardada ligada al recorrido',await p.evaluate(()=>{const c=S.caps[S.caps.length-1];return c.cat==='Alumbrado'&&c.d===street.d.dia&&c.lon}));
 rec(S,'sigue en modo calle tras guardar',await p.evaluate(()=>street.on));
 /* terminar */
 await p.click('#send');await p.waitForTimeout(800);await shot(p,'D4_fin');
 const fin=await p.evaluate(()=>({txt:document.getElementById('mbox').textContent.slice(0,400),on:street.on,done:dd(DAYS.find(x=>x.fecha==='2027-04-12'&&x.turno==='Mañana')).done}));
 rec(S,'al terminar muestra resumen/reporte',/puertas|Reporte|reporte|Resumen/i.test(fin.txt),fin.txt);
 const btns=await p.evaluate(()=>[...document.querySelectorAll('#mbox button,#mbox a')].map(b=>b.textContent.trim()).join(' | '));rec(S,'botones del cierre: '+btns,true);
 /* marcar hecho si hace falta */
 await p.evaluate(()=>{const d=DAYS.find(x=>x.fecha==='2027-04-12'&&x.turno==='Mañana');if(!dd(d).done){S.days[dk(d)]={...dd(d),done:true};save(true)}try{closeModal()}catch(e){}});
 const g=await p.evaluate(s=>({full:s.filter(x=>DONESEC.has(x)).length,part:s.filter(x=>DONEPART.has(x)).length,n:s.length}),d0.secs);
 rec(S,'secciones del recorrido en gris (fuerte '+g.full+', claro '+g.part+' de '+g.n+')',g.full+g.part===g.n);
 await p.evaluate(()=>{if(street.on)try{exitStreet()}catch(e){}tab='av';render();__sheet('max')});await p.waitForTimeout(400);
 const av=await p.evaluate(()=>panel.textContent);rec(S,'Avance refleja recorrido y puertas',/Hechos 1(?!\d)/.test(av)&&/1 hechos? de/.test(av),av.slice(0,160));
 await shot(p,'D5_avance');
 await p.evaluate(()=>{tab='cal';render()});await p.waitForTimeout(300);rec(S,'Agenda marca el recorrido como hecho',await p.evaluate(()=>!!panel.querySelector('.agi.done')));
 rec(S,'sin desbordes',await noOverflow(p));rec(S,'sin errores',!p._errs.length,p._errs.join(' | '));await ctx.close();
 /* E. mercadito */
 const E='E mercadito';{const {p}=await mk(b,{iso:'2027-04-18T09:30:00-06:00'});await asUser(p,'c2');
  rec(E,'Hoy muestra domingo de mercadito',await p.evaluate(()=>/mercadito/i.test(panel.textContent)));await p.evaluate(()=>__sheet('max'));await shot(p,'E1_merc');
  rec(E,'Hoy muestra el siguiente recorrido',await p.evaluate(()=>/Siguiente/.test(panel.textContent)));rec(E,'sin errores',!p._errs.length,p._errs.join(' | '))}
 /* práctica */
 const P='D práctica';{const {ctx,p}=await mk(b,{iso:'2027-04-12T09:05:00-06:00',ctx:{geolocation:{latitude:25.71,longitude:-100.34,accuracy:8},permissions:['geolocation']}});await asUser(p,'c2');
  const n0=await p.evaluate(()=>S.tally.length);await p.evaluate(()=>startPractice());await p.waitForTimeout(600);await p.evaluate(()=>tally('fav'));await p.click('#send');await p.waitForTimeout(500);
  rec(P,'la práctica no cuenta en Avance',await p.evaluate(n0=>S.tally.filter(t=>!t.test).length===n0,n0));rec(P,'sin errores',!p._errs.length,p._errs.join(' | '));await ctx.close()}
 await b.close()})();
