const {chromium,rec,mk,shot,asUser}=require('./lib');(async()=>{const b=await chromium.launch();const S='Correcciones';
{const {p}=await mk(b,{iso:'2026-12-01T10:00:00-06:00'});await asUser(p,'c2');await p.evaluate(()=>{S.fz.ev.x1={id:'x1',tp:'pri',n:'Reunión de estructura',f:'2026-12-01',hi:'18:00',hf:'19:00',lug:'Oficina de campaña',pub:1,est:'prog'};save(true);tab='hoy';render()});
 rec(S,'Hoy muestra la agenda del día',await p.evaluate(()=>/Agenda de hoy/.test(panel.textContent)&&/Reunión de estructura/.test(panel.textContent)));await p.evaluate(()=>__sheet('max'));await shot(p,'X1_hoy_agenda');
 await asUser(p,'c32');rec(S,'chofer también la ve',await p.evaluate(()=>/Reunión de estructura/.test(panel.textContent)));
 await asUser(p,'c31');rec(S,'gestoría no ve la agenda',await p.evaluate(()=>!/Reunión de estructura/.test(panel.textContent)));rec(S,'sin errores',!p._errs.length,p._errs.join('|'))}
{const {p}=await mk(b,{iso:'2027-06-09T10:00:00-06:00'});await asUser(p,'c2');rec(S,'después de la campaña no muestra atrasados',await p.evaluate(()=>!/Atrasados/.test(panel.textContent)))}
await b.close()})();
