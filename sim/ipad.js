const {chromium,devices,ROOT,rec,mk,asUser}=require('./lib.js');
const S='Panel lateral iPad';
(async()=>{const b=await chromium.launch();const {p}=await mk(b,{iso:'2027-04-20T10:00:00-06:00',dev:'iPad Pro 11 landscape'});await asUser(p,'c1');
 await p.evaluate(()=>{tab='cap';render()});await p.waitForTimeout(800);
 const w0=await p.evaluate(()=>$('mapwrap').clientWidth);
 rec(S,'manija visible en iPad',await p.evaluate(()=>getComputedStyle($('sidegrab')).display!=='none'));
 await p.screenshot({path:ROOT+'/sim/shots/IPAD_1.png'});
 await p.click('#sidegrab');await p.waitForTimeout(600);
 const w1=await p.evaluate(()=>$('mapwrap').clientWidth);
 rec(S,'tocar la manija oculta el panel y el mapa ocupa todo',await p.evaluate(()=>document.body.classList.contains('sidehid'))&&w1>w0+300,w0+' → '+w1);
 await p.screenshot({path:ROOT+'/sim/shots/IPAD_2.png'});
 rec(S,'se recuerda al recargar',await p.evaluate(()=>S.prefs.sideHid===true));
 await p.click('#sidegrab');await p.waitForTimeout(600);
 rec(S,'tocar otra vez lo muestra',await p.evaluate(()=>!document.body.classList.contains('sidehid')&&$('side').getBoundingClientRect().width>300));
 // barrido con el dedo sobre el panel
 await p.evaluate(async()=>{const s=$('side'),r=s.getBoundingClientRect(),y=r.top+120;const ev=(t,x)=>s.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerType:'touch',clientX:x,clientY:y,pointerId:7}));
  ev('pointerdown',300);for(let x=290;x>=60;x-=20){ev('pointermove',x);await new Promise(r=>setTimeout(r,16))}ev('pointerup',60)});
 await p.waitForTimeout(500);
 rec(S,'barrer el panel a la izquierda lo oculta',await p.evaluate(()=>document.body.classList.contains('sidehid')));
 await p.click('#sidegrab');await p.waitForTimeout(600);
 await p.evaluate(async()=>{const s=$('side'),r=s.getBoundingClientRect(),y=r.top+120;const ev=(t,x,yy)=>s.dispatchEvent(new PointerEvent(t,{bubbles:true,cancelable:true,pointerType:'touch',clientX:x,clientY:yy,pointerId:8}));
  ev('pointerdown',200,y);for(let k=1;k<12;k++){ev('pointermove',200-k,y+k*20);await new Promise(r=>setTimeout(r,16))}ev('pointerup',190,y+240)});
 await p.waitForTimeout(400);
 rec(S,'deslizar hacia abajo (scroll) no lo oculta',await p.evaluate(()=>!document.body.classList.contains('sidehid')));
 // iPhone: sin manija
 const {p:q}=await mk(b,{iso:'2027-04-20T10:00:00-06:00',dev:'iPhone 15 Pro Max'});await asUser(q,'c1');await q.waitForTimeout(500);
 rec(S,'en iPhone no aparece',await q.evaluate(()=>getComputedStyle($('sidegrab')).display==='none'));
 rec(S,'sin errores',!p._errs.length&&!q._errs.length,p._errs.concat(q._errs).join('|'));
 await b.close()})();
