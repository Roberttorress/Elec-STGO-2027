const {chromium,devices}=require('playwright');(async()=>{const b=await chromium.launch();const errs=[];const U='file:///tmp/claude-0/-home-claude/9419e443-1d93-5159-8cb6-fedbd7344de5/scratchpad/out/site/index.html';
const ctx=await b.newContext({...devices['iPhone 15 Pro Max'],offline:true});await ctx.addInitScript(()=>{localStorage.setItem('dl02_ok','1')});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console: '+m.text())});await p.goto(U);await p.waitForTimeout(1500);
await p.evaluate(()=>{const d=S.users.find(u=>u.rol==='c1');S.me=d.id;save(true);location.reload()});await p.waitForTimeout(1800);
const shot=async n=>{await p.waitForTimeout(450);await p.screenshot({path:'../out/aud/'+n+'.png'})};
const full=async n=>{await p.evaluate(()=>__sheet('max'));await p.waitForTimeout(500);const h=await p.evaluate(()=>{const pn=document.getElementById('panel');return pn.scrollHeight});await p.screenshot({path:'../out/aud/'+n+'.png'});
 // scroll captures
 let i=1;for(let y=700;y<h;y+=700){await p.evaluate(y=>document.getElementById('panel').scrollTop=y,y);await p.waitForTimeout(250);await p.screenshot({path:'../out/aud/'+n+'_'+(i++)+'.png'})}await p.evaluate(()=>document.getElementById('panel').scrollTop=0);return h};
await shot('01_inicio');
const H={};for(const t of ['hoy','cal','dd','av','cap','mas']){await p.click('#tabs button[data-t='+t+']');await p.waitForTimeout(400);H[t]=await full('t_'+t)}
console.log('alturas panel',JSON.stringify(H));
await p.evaluate(()=>__sheet('mid'));await p.click('#tabs button[data-t=hoy]');await shot('02_hoy_mid');
await p.evaluate(()=>{const c=S.caps.find(k=>k.demo&&k.et==='pro');openPet(c)});await shot('03_ficha');await p.evaluate(()=>document.getElementById('mbox').scrollTop=900);await shot('03_ficha_b');await p.evaluate(()=>closeModal());
await p.click('#fab');await shot('04_captura');await p.evaluate(()=>document.getElementById('mbox').scrollTop=900);await shot('04_captura_b');await p.evaluate(()=>closeModal());
await p.waitForTimeout(400);const dv=await p.$('#dvbtn, #dv, .dvbtn');if(dv){await dv.click().catch(()=>{});await shot('05_davidsito')}await p.evaluate(()=>{try{closeModal()}catch(e){}});
console.log('errs',errs);await b.close()})();
