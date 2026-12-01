const {chromium,rec,mk,shot,asUser,URL}=require('./lib');const {devices}=require('playwright');(async()=>{const b=await chromium.launch();const S='Día D';
const seed=()=>{CASL.slice(0,120).forEach((c,i)=>{const x=cset(c.id);x.np='Rep '+i;x.tp='81000000'+String(i).padStart(2,'0');if(i%3)x.ns='Sup '+i;if(i<90){x.i='07:5'+(i%10);x.rp=true}if(i<60)x.co={'10':40+i%20,'12':110+i%30};if(i%17===0)x.inc=[{id:'i'+i,tp:'prop',g:i%34===0?'g':'m',tx:'Lona a 20 m',r:false,h:'09:10'}];if(i<25){x.a={PAN:60+i,PRI:50,PRD:5,CF:10,MOR:70,PVEM:8,PT:6,CO:4,MC:30,NR:0,NU:7};x.tv=250+i;x.cl='18:05'}});S.org.p.z0={n:'Pedro Ruiz',t:'8122222222'};S.org.p.rg0_0={n:'Luis Mora',t:'8144444444'};save(true)};
{const {p}=await mk(b,{iso:'2027-05-20T11:00:00-06:00'});await asUser(p,'c2','Héctor Del Real');
 await p.evaluate(()=>{tab='dd';ddv='tab';render();__sheet('max')});await p.waitForTimeout(700);await shot(p,'DD_pre');
 rec(S,'antes del día: muestra preparación',await p.evaluate(()=>/Faltan 17 días/.test(panel.textContent)&&!!panel.querySelector('.ddm i')));
 await p.evaluate(seed);await p.evaluate(()=>{render()});await p.waitForTimeout(800);await shot(p,'DD_tab1');await p.evaluate(()=>panel.scrollTop=620);await shot(p,'DD_tab2');await p.evaluate(()=>panel.scrollTop=1300);await shot(p,'DD_tab3');await p.evaluate(()=>panel.scrollTop=2000);await shot(p,'DD_tab4');
 rec(S,'mosaico con 340 casillas',await p.evaluate(()=>panel.querySelectorAll('.ddm i').length===340));
 await p.click('[data-al=inc]');await p.waitForTimeout(300);rec(S,'alerta lleva a casillas con incidencia',await p.evaluate(()=>ddv==='cas'&&ddf.st==='inc'&&panel.querySelectorAll('.dcas').length===8),await p.evaluate(()=>panel.querySelectorAll('.dcas').length));await shot(p,'DD_cas');
 await p.click('.dcas >> nth=0');await p.waitForTimeout(400);await shot(p,'DD_ed1');rec(S,'editor por pasos abre',await p.evaluate(()=>document.querySelectorAll('#mbox .ddx').length===5));
 if(!(await p.evaluate(()=>document.querySelector('#mbox .ddx[data-x=acta]').classList.contains('open'))))await p.click('#mbox .ddx[data-x=acta] .ddxh');await p.waitForTimeout(300);await shot(p,'DD_ed_acta');
 await p.fill('#mbox [data-av=PAN]','999');rec(S,'suma en vivo avisa que no cuadra',await p.evaluate(()=>/no coincide/.test(document.getElementById('e_sum').textContent)));
 await p.evaluate(()=>closeModal());await p.waitForTimeout(300);
 for(const v of ['res','prep','imp','cfg']){await p.evaluate(v=>{ddv=v;rDD();panel.scrollTop=0},v);await p.waitForTimeout(500);await shot(p,'DD_'+v)}
 // pegar lista
 await p.evaluate(()=>{ddv='prep';rDD()});await p.click('#rpaste');await p.fill('#rptx','Sección\tCasilla\tLugar\tPropietario\tTel. propietario\tSuplente\tTel. suplente\n1595\tB\tEscuela X\tJuana Pérez\t8112345678\tMario Ruiz\t8187654321\n1595\tContigua 1\t\tLuz Díaz\t81 1111 2222\t\t\n9999\tB\t\tNadie\t\t\t');await p.click('#rpgo');await p.waitForTimeout(300);
 rec(S,'pegar lista de Excel carga representantes',await p.evaluate(()=>cg('1595-B').np==='Juana Pérez'&&cg('1595-B').ts==='8187654321'&&cg('1595-C1').np==='Luz Díaz'&&cg('1595-C1').tp==='8111112222'),await p.evaluate(()=>JSON.stringify([cg('1595-B'),cg('1595-C1')])));
 rec(S,'avisa filas inválidas',await p.evaluate(()=>/1 fila/.test(document.getElementById('rpres').textContent)));
 const tpl=await p.evaluate(async()=>{let bl=null;const o=window.shareBlob;window.shareBlob=(n,x)=>{bl=x};document.getElementById('rtpl').click();window.shareBlob=o;return bl?bl.size:0});rec(S,'plantilla Excel se genera ('+tpl+' bytes)',tpl>5000);
 const link=await p.evaluate(()=>{S.dd.cfg.wa='8199998888';save(true);return repLink('1595-B')});rec(S,'link de representante lleva configuración',/\?rep=1595-B&c=/.test(link));
 rec(S,'sin errores',!p._errs.length,p._errs.join('|'));
 // representante en su propio teléfono con el link
 const ctx=await b.newContext({...devices['iPhone 13'],timezoneId:'America/Monterrey'});await ctx.addInitScript(()=>{localStorage.setItem('stgo27_ok','1');Object.defineProperty(navigator,'webdriver',{get:()=>false});const N=Date,T=new N('2027-06-06T07:40:00-06:00').getTime(),R=N.now();window.Date=class extends N{constructor(...a){a.length?super(...a):super(T+(N.now()-R))}static now(){return T+(N.now()-R)}}});
 const r=await ctx.newPage();const errs=[];r.on('pageerror',e=>errs.push(e.message));let opened=[];await r.addInitScript(()=>{window.__links=[];const oc=HTMLAnchorElement.prototype.click;HTMLAnchorElement.prototype.click=function(){window.__links.push(this.href)}});
 await r.goto(link.replace(/^.*\/index\.html/,URL).replace(/^https?:\/\/[^?]*\?/,URL+'?'));await r.waitForTimeout(2200);await r.screenshot({path:'/tmp/claude-0/-home-claude/9419e443-1d93-5159-8cb6-fedbd7344de5/scratchpad/sim/shots/DD_rep1.png'});
 rec(S,'rep: entra directo, sin pedir sesión ni pestañas',await r.evaluate(()=>document.body.classList.contains('repmode')&&getComputedStyle(document.getElementById('tabs')).display==='none'&&getComputedStyle(document.getElementById('modal')).display==='none'));
 rec(S,'rep: casilla preseleccionada y WhatsApp configurado',await r.evaluate(()=>S.dd.my==='1595-B'&&waNum()==='8199998888'));
 await r.click('#e_inow');await r.waitForTimeout(300);rec(S,'rep: un toque registra instalación con hora',await r.evaluate(()=>/^07:4/.test(cg('1595-B').i)&&cg('1595-B').rp===true));
 await r.click('#e_send');await r.waitForTimeout(400);const l=await r.evaluate(()=>window.__links.slice(-1)[0]||'');rec(S,'rep: Guardar y enviar abre WhatsApp a la sala de guerra con el código',/wa\.me\/528199998888\?text=/.test(l)&&/%23DD%7C1595-B/.test(l),l.slice(0,120));
 await r.screenshot({path:'/tmp/claude-0/-home-claude/9419e443-1d93-5159-8cb6-fedbd7344de5/scratchpad/sim/shots/DD_rep2.png'});
 const msg=decodeURIComponent(l.split('text=')[1]||'');
 await r.reload();await r.waitForTimeout(1800);rec(S,'rep: al recargar sigue en su casilla',await r.evaluate(()=>document.body.classList.contains('repmode')&&!!document.getElementById('reped')));rec(S,'rep sin errores',!errs.length,errs.join('|'));
 // sala de guerra importa
 await p.evaluate(()=>{ddv='imp';rDD()});await p.fill('#itx','[7:41, 6/6/2027] Juana: '+msg);await p.click('#igo');await p.waitForTimeout(300);rec(S,'sala de guerra importa el reporte',await p.evaluate(()=>/^07:4/.test(cg('1595-B').i||'')),await p.evaluate(()=>document.getElementById('ires').textContent));
 rec(S,'importar no borra los nombres cargados',await p.evaluate(()=>cg('1595-B').np==='Juana Pérez'));
 rec(S,'sin errores (final)',!p._errs.length,p._errs.join('|'))}
await b.close()})();
