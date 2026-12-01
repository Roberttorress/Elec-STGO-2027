/* Reproduce exactamente lo que hacía build_app3.py con el JS, pero recordando de qué archivo viene cada tramo */
const fs=require('fs');const T='../tools/';const rd=f=>fs.readFileSync(T+f,'utf8');
const svg=JSON.stringify(rd('mascot.svg').replace(/<!--[\s\S]*?-->/g,'').replace(/\n/g,''));
function fix(s,first){s=s.split('({hoy:rHoy,cal:rCal,av:rAv,cap:rCap,mas:rMas})[tab]()').join('({hoy:rHoy,cal:rAg,dd:rDD,av:rAv,cap:rCap,mas:rMas})[tab]()');
 if(first){const a="[tab]();panel.scrollTop=0}";const i=s.indexOf(a);if(i>=0)s=s.slice(0,i)+"[tab]();panel.scrollTop=0;tabAnim()}"+s.slice(i+a.length)}
 s=s.split("$('modal').style.display='none'").join('closeModal()').split("$(\\'modal\\').style.display=\\'none\\'").join('closeModal()');
 s=s.split("$('st').textContent").join("$('gst').textContent").split("id=\"st\">'+(o.done").join("id=\"stb\">'+(o.done").split("$('st').onclick=()=>startStreet(cur)").join("$('stb').onclick=()=>startStreet(cur)");
 return s.split('En gestión').join('En proceso').split('en gestión').join('en proceso')}
const app=rd('app3.js'),B='/* ===== boot ===== */',bi=app.indexOf(B);
const files=['org.js','dd.js','fis.js','v5.js','v6.js','v7.js','v8.js','v9.js','v10.js','v11.js','v12.js','v13.js','v14.js','v15.js','v16.js','v17.js','v18.js','v19.js','v20.js','v21.js'];
const parts=[['icons.js',rd('icons.js')+'\n'],['app3.js',app.slice(0,bi)]];
files.forEach((f,i)=>{let s=rd(f);if(f==='org.js')s=s.split("window.__DVSVG||''").join(svg);parts.push([f,s+'\n'])});
parts.push(['boot',app.slice(bi)]);
/* la sustitución de tabAnim es "la primera aparición" en todo el texto: cae en app3.js */
let seen=false;const out=parts.map(([f,s])=>{const has=!seen&&s.indexOf("[tab]();panel.scrollTop=0}")>=0;const r=fix(s,has);if(has)seen=true;return [f,r]});
module.exports=out;module.exports.marcado=()=>out.map(([f,t])=>'"@@'+f+'";\n'+t).join('');
if(require.main===module){const js=out.map(p=>p[1]).join('');const old=fs.readFileSync('app.old.js','utf8').split(process.argv[2]).join('__BUILD__');console.log('igual al build actual:',js===old,js.length,old.length);if(js!==old){let i=0;while(js[i]===old[i])i++;console.log(i,JSON.stringify(js.slice(i-60,i+60)),JSON.stringify(old.slice(i-60,i+60)))}}
