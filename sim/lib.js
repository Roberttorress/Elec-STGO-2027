const {chromium,devices}=require('playwright');const fs=require('fs');
const ROOT=require('path').resolve(__dirname,'..');
const URL=process.env.SIMURL||('file://'+ROOT+'/out/site/index.html');
const OUT=ROOT+'/sim/results.jsonl';
function rec(scn,name,ok,info){const r={scn,name,ok:!!ok,info:info===undefined?'':String(info).slice(0,300)};fs.appendFileSync(OUT,JSON.stringify(r)+'\n');console.log((ok?'✅ ':'❌ ')+scn+' · '+name+(info!==undefined&&!ok?' → '+r.info:''))}
/* reloj simulado que avanza: arranca en iso y corre a la par del tiempo real */
async function mk(b,o={}){const dev=o.dev||'iPhone 15 Pro Max';const ctx=await b.newContext({...devices[dev],...(o.ctx||{}),timezoneId:'America/Monterrey'});
 await ctx.addInitScript(([iso,login])=>{localStorage.setItem('stgo27_ok','1');if(iso){const N=Date,T=new N(iso).getTime(),R=N.now();window.Date=class extends N{constructor(...a){a.length?super(...a):super(T+(N.now()-R))}static now(){return T+(N.now()-R)}}}
  if(login)Object.defineProperty(navigator,'webdriver',{get:()=>false})},[o.iso||null,!!o.login]);
 const p=await ctx.newPage();p._errs=[];p.on('pageerror',e=>p._errs.push(e.message));p.on('console',m=>{if(m.type()==='error'&&!/tile\.openstreetmap|ERR_|net::/.test(m.text()))p._errs.push('console: '+m.text())});
 p.on('dialog',d=>{p._dlg=(p._dlg||[]);p._dlg.push(d.message());d.accept(o.prompt||'')});
 await p.goto(URL+(o.q||''));await p.waitForTimeout(o.wait||1500);return {ctx,p}}
async function shot(p,n){await p.waitForTimeout(250);await p.screenshot({path:ROOT+'/sim/shots/'+n+'.png'})}
async function asUser(p,rol,name){await p.evaluate(([rol,name])=>{let u=S.users.find(x=>x.rol===rol&&(!name||x.n===name));if(!u){u={id:'u_'+rol,n:name||('Usuario '+rol),rol,on:true,pin:'',tel:''};S.users.push(u)}S.me=u.id;save(true)},[rol,name]);await p.waitForTimeout(1200);await p.reload();await p.waitForTimeout(1500)}
const noOverflow=p=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById('panel').scrollWidth<=document.getElementById('panel').clientWidth+1);
module.exports={chromium,devices,ROOT,URL,rec,mk,shot,asUser,noOverflow,fs};
