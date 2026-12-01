/* Instrumenta el paquete ORIGINAL para saber qué funciones reasignadas se llaman mientras carga y en qué versión */
const { parse, applyEdits } = require('./lib'); const fs = require('fs');
const parts = require('./concat.js'); const src = parts.map((p) => p[1]).join(''); const body = parse(src).body;
const chain = {}; body.forEach((n, i) => { if (n.type === 'ExpressionStatement' && n.expression.type === 'AssignmentExpression' && n.expression.left.type === 'Identifier') (chain[n.expression.left.name] = chain[n.expression.left.name] || []).push(n); });
const edits = []; let pre = "window.__ld={};window.__ldone=false;window.__dep={};window.__st=[];" + String(function __wrap(n,k,f){if(typeof f!=='function')return f;const w=function(){if(!window.__ldone&&!window.__dep[n]){window.__ld[n+'#'+k]=(window.__ld[n+'#'+k]||0)+1;window.__st.push(n+'#'+k+' <- '+String(new Error().stack).split('\n').slice(2,7).map(function(s){return s.trim().replace(/^at /,'').replace(/\(?https?:.*?app\.js[^:]*:/,'L').replace(/\)$/,'')}).join(' < '))}window.__dep[n]=(window.__dep[n]||0)+1;try{return f.apply(this,arguments)}finally{window.__dep[n]--}};return w}) + "\n";
const fin = {};
for (const name of Object.keys(chain)) {
  const isFnDecl = body.some((n) => n.type === 'FunctionDeclaration' && n.id.name === name);
  if (isFnDecl) pre += name + "=__wrap('" + name + "',0," + name + ");\n";
  chain[name].forEach((n, j) => edits.push({ start: n.end, end: n.end, text: ';' + name + "=__wrap('" + name + "'," + (j + 1) + ',' + name + ');' }));
  fin[name] = chain[name].length;
}
/* las bases con let se envuelven justo después de su declaración */
body.forEach((n) => { if (n.type === 'VariableDeclaration' && n.kind === 'let') n.declarations.forEach((d) => { if (d.id.type === 'Identifier' && chain[d.id.name]) edits.push({ start: n.end, end: n.end, text: ';' + d.id.name + "=__wrap('" + d.id.name + "',0," + d.id.name + ');' }); }); });
let out = pre + applyEdits(src, edits) + "\n;window.__ldone=true;window.__fin=" + JSON.stringify(fin) + ";";
fs.writeFileSync('app.instr.js', out); console.log('ok', Object.keys(chain).length);
