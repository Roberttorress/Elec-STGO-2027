const {chromium,rec,mk,asUser}=require('./lib.js');
const S_='Vistas por nivel';
(async()=>{const b=await chromium.launch();
const go=async(r,rama)=>{const {p}=await mk(b,{iso:'2027-04-20T10:00:00-06:00',dev:'iPad Pro 11 landscape'});await asUser(p,r);
 if(rama){await p.evaluate(s=>{const u=S.users.find(x=>x.id===S.me);u.rama={s:s<0?+SECS[0].s:s,m:null,p:null};save(true)},rama);await p.waitForTimeout(700);await p.reload();await p.waitForTimeout(1600)}
 return p};
const info=p=>p.evaluate(()=>({tab,ly:LY(),tabs:[...document.querySelectorAll('#tabs button')].filter(b=>b.offsetParent).map(b=>b.textContent.trim()),
  hits:(typeof gHits!=='undefined'?gHits.length:0),vh:document.querySelectorAll('.vhero .vh2').length,errs:0}));
let p=await go('c1');let i=await info(p);rec(S_,'Candidato ve todo: Hoy, resultados 2024 y 6 pestañas',i.tab==='hoy'&&i.ly==='res'&&i.tabs.length===6,JSON.stringify(i));
p=await go('c31');i=await info(p);rec(S_,'Gestoría entra a Gestorías y su mapa es de gestorías',i.tab==='cap'&&i.ly==='ges'&&!i.tabs.includes('Hoy'),JSON.stringify(i));
 await p.evaluate(()=>{tab='hoy';render()});rec(S_,'Gestoría no puede abrir Hoy (recorridos)',await p.evaluate(()=>tab==='cap'));
 await p.evaluate(()=>showPop(SECS[0]));rec(S_,'Gestoría no ve resultados ni metas en la ficha de sección',await p.evaluate(()=>!$('pop').querySelector('.ppw,.ppd,.ppk,[data-a=res]')));
p=await go('c32');i=await info(p);rec(S_,'Chofer: Hoy sin votos ni resultados, mapa de avance',i.tab==='hoy'&&i.ly==='av'&&i.vh===1,JSON.stringify(i));
 await p.evaluate(()=>{view.z=16;reqDraw()});await p.waitForTimeout(500);rec(S_,'Chofer no ve globos de gestorías',await p.evaluate(()=>gHits.length===0));
p=await go('c4',-1);i=await info(p);rec(S_,'Seccional entra a Mi sección y el mapa se centra en ella',i.tab==='est'&&i.ly==='est'&&i.tabs[0]==='Mi sección',JSON.stringify(i));
 rec(S_,'Seccional: las demás secciones quedan apagadas',await p.evaluate(()=>{const o=SECS.find(x=>+x.s!==+SECS[0].s);return secFill(o)[1]<0.1&&lyData().cnt.sin===1}));
 await p.evaluate(()=>showPop(SECS.find(x=>+x.s!==+SECS[0].s)));rec(S_,'Seccional en otra sección solo ve "Fuera de tu sección"',await p.evaluate(()=>/Fuera de tu sección/.test($('pop').textContent)&&!$('pop').querySelector('.ppk')));
 await p.evaluate(()=>showPop(SECS.find(x=>+x.s===+SECS[0].s)));rec(S_,'Seccional en su sección ve su meta',await p.evaluate(()=>!!$('pop').querySelector('.ppk')));
await b.close()})();
