const {chromium,mk}=require('./lib');(async()=>{const b=await chromium.launch();let bad=0;
for(let i=0;i<6;i++){const {p,ctx}=await mk(b,{iso:'2027-04-12T10:00:00-06:00'});
 const before=await p.evaluate(()=>{const u={id:'u_c32',n:'X',rol:'c32',on:true,pin:''};S.users.push(u);S.me=u.id;save(true);return localStorage.getItem('stgo27v1').includes('"me":"u_c32"')});
 await p.waitForTimeout(300);const mid=await p.evaluate(()=>localStorage.getItem('stgo27v1').includes('"me":"u_c32"'));await p.reload();await p.waitForTimeout(1500);
 const after=await p.evaluate(()=>S.me);console.log(i,before,mid,after);if(after!=='u_c32')bad++;await ctx.close()}console.log('bad',bad);await b.close()})();
