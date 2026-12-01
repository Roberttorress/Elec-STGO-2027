const {chromium,mk}=require('./lib');(async()=>{const b=await chromium.launch();
for(let i=0;i<8;i++){const {p,ctx}=await mk(b,{iso:'2027-04-12T10:00:00-06:00'});
 await p.evaluate(()=>{window.__log=[];const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='stgo27v1')window.__log.push([performance.now()|0,v.includes('"me":"u_c32"'),(new Error().stack.split('\n')[3]||'').trim().slice(0,120)]);return o.call(this,k,v)};const u={id:'u_c32',n:'X',rol:'c32',on:true,pin:''};S.users.push(u);S.me=u.id;save(true)});
 await p.waitForTimeout(1200);const r=await p.evaluate(()=>({now:localStorage.getItem('stgo27v1').includes('"me":"u_c32"'),me:S.me,log:window.__log}));await p.reload();await p.waitForTimeout(1200);const after=await p.evaluate(()=>S.me);
 if(after!=='u_c32')console.log(i,JSON.stringify(r).slice(0,600),'after',after);await ctx.close()}await b.close()})();
