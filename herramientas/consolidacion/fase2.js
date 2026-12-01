/* Fase 2 · Fundir cada versión intermedia dentro de la función que la llama.
   Antes:  function f__0(){A}   function f(){ f__0(); B }
   Después: function f(){ f_0: { A }  B }      (los return de A se vuelven "break f_0")
   Solo se hace cuando es seguro: una sola llamada, como sentencia suelta, sin this/arguments,
   sin var, y sin que los nombres de una choquen con los de la otra. */
const { parse, isFn, walk, isRef, applyEdits } = require('./lib');
const VER = /__\d+$/;

/* nombres declarados dentro de una función, sin entrar a funciones anidadas */
function declared(fn) {
  const out = new Set();
  const pat = (p) => { if (!p) return; if (p.type === 'Identifier') out.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((q) => pat(q.value || q.argument)); else if (p.type === 'ArrayPattern') p.elements.forEach(pat); else if (p.type === 'AssignmentPattern') pat(p.left); else if (p.type === 'RestElement') pat(p.argument); };
  fn.params.forEach(pat);
  walk(fn.body, (n) => {
    if (isFn(n)) { if (n.type === 'FunctionDeclaration' && n.id) out.add(n.id.name); return false; }
    if (n.type === 'VariableDeclarator') pat(n.id);
    if (n.type === 'CatchClause') pat(n.param);
    if (n.type === 'ClassDeclaration' && n.id) out.add(n.id.name);
  });
  return out;
}
function topDeclared(fn) {
  const out = new Set(), pat = (p) => { if (p && p.type === 'Identifier') out.add(p.name); else if (p) out.add('{patrón}'); };
  fn.body.body.forEach((s) => { if (s.type === 'VariableDeclaration') s.declarations.forEach((d) => pat(d.id)); if (s.type === 'FunctionDeclaration') out.add(s.id.name); });
  return out;
}

/* variables libres de una función: nombres que usa y que no declara ella misma (análisis de ámbitos) */
function freeVars(fn) {
  const free = new Set();
  const pat = (p, out) => { if (!p) return; if (p.type === 'Identifier') out.add(p.name); else if (p.type === 'ObjectPattern') p.properties.forEach((q) => pat(q.value || q.argument, out)); else if (p.type === 'ArrayPattern') p.elements.forEach((q) => pat(q, out)); else if (p.type === 'AssignmentPattern') pat(p.left, out); else if (p.type === 'RestElement') pat(p.argument, out); };
  const lexical = (stmts) => { const o = new Set(); stmts.forEach((s) => { if (!s) return; if (s.type === 'VariableDeclaration' && s.kind !== 'var') s.declarations.forEach((d) => pat(d.id, o)); if (s.type === 'FunctionDeclaration' || s.type === 'ClassDeclaration') o.add(s.id.name); }); return o; };
  const fnScope = (f) => { const o = new Set(); f.params.forEach((p) => pat(p, o)); if (f.id && f.type === 'FunctionExpression') o.add(f.id.name); walk(f.body, (n) => { if (isFn(n)) { if (n.type === 'FunctionDeclaration') o.add(n.id.name); return false; } if (n.type === 'VariableDeclaration' && n.kind === 'var') n.declarations.forEach((d) => pat(d.id, o)); }); return o; };
  const visit = (node, parent, scopes) => {
    if (!node || typeof node.type !== 'string') return;
    if (node.type === 'Identifier') { if (isRef(node, parent) && !scopes.some((s) => s.has(node.name))) free.add(node.name); return; }
    let sc = scopes;
    if (isFn(node)) { sc = scopes.concat([fnScope(node)]); if (node.body.type === 'BlockStatement') sc = sc.concat([lexical(node.body.body)]); node.params.forEach((p) => visit(p, node, sc)); if (node.body.type === 'BlockStatement') node.body.body.forEach((c) => visit(c, node.body, sc)); else visit(node.body, node, sc); return; }
    if (node.type === 'BlockStatement' || node.type === 'Program') sc = scopes.concat([lexical(node.body)]);
    else if (node.type === 'SwitchStatement') sc = scopes.concat([lexical(node.cases.flatMap((c) => c.consequent))]);
    else if (node.type === 'ForStatement' || node.type === 'ForInStatement' || node.type === 'ForOfStatement') sc = scopes.concat([lexical([node.init || node.left])]);
    else if (node.type === 'CatchClause') { const o = new Set(); pat(node.param, o); sc = scopes.concat([o]); }
    for (const k in node) { if (k === 'type' || k === 'start' || k === 'end') continue; const v = node[k]; if (Array.isArray(v)) v.forEach((c) => visit(c, node, sc)); else if (v && typeof v.type === 'string') visit(v, node, sc); }
  };
  visit(fn, null, []);
  return free;
}
function unsafeInner(fn, src) {
  if (fn.async || fn.generator) return 'async o generador';
  if (fn.params.some((p) => p.type !== 'Identifier')) return 'parámetros complejos';
  let bad = null;
  walk(fn.body, (n) => {
    if (isFn(n) && n.type !== 'ArrowFunctionExpression') return false; /* this/arguments propios */
    if (n.type === 'ThisExpression') bad = 'usa this';
    if (n.type === 'Identifier' && n.name === 'arguments') bad = 'usa arguments';
    if (n.type === 'MetaProperty') bad = 'usa new.target';
  });
  if (bad) return bad;
  walk(fn.body, (n) => { if (isFn(n)) return false; if (n.type === 'VariableDeclaration' && n.kind === 'var') bad = 'usa var'; });
  return bad;
}

const CAPA = { 'app3.js': 'base', 'org.js': 'estructura y panel deslizable', 'dd.js': 'Día D', 'fis.js': 'agenda y fiscalización', 'v5.js': 'usuarios, permisos y secciones recorridas', 'v6.js': 'casillas y gestorías en el mapa', 'v7.js': 'seguimiento de gestorías', 'v8.js': 'ubicación, hoja de Drive y quién recibe', 'v9.js': 'fiscalización aparte', 'v10.js': 'listas compactas', 'v11.js': 'gestorías en 3 estados', 'v12.js': 'evidencias', 'v13.js': 'agenda por semana', 'v14.js': 'agenda de hoy y ruta por tramos', 'v15.js': 'saludo y animación', 'v16.js': 'Davidsito', 'v17.js': 'Día D', 'v18.js': 'fiscalización', 'v19.js': 'avatares y estilo', 'v20.js': 'mapa: volver y quitar recorrido', 'v21.js': 'estructura y resumen del día' };
/* Aplana secciones anidadas:  L1:{ L0:{A} B }  →  L0:{A}  L1:{B}   (A nunca salta a L1, así que es lo mismo) */
function aplanar(src) {
  for (;;) {
    let edit = null;
    const lists = []; walk(parse(src), (n) => { if (n.type === 'BlockStatement' || n.type === 'Program') lists.push(n.body); });
    const blk = (n) => (n.type === 'LabeledStatement' && n.body.type === 'BlockStatement' ? n.body : n.type === 'BlockStatement' ? n : null);
    outer: for (const L of lists) for (const N of L) {
      const b = blk(N); if (!b || !b.body.length) continue;
      if (N.type === 'LabeledStatement' && !/_\d+$/.test(N.label.name)) continue;
      const first = b.body[0]; if (!blk(first)) continue;
      /* el comentario que precede a la sección interna viaja con ella */
      let s0 = first.start; const lead = src.slice(b.start + 1, first.start); const cm = /\/\*[^]*?\*\/\s*$/.exec(lead); if (cm) s0 = b.start + 1 + cm.index;
      const moved = src.slice(s0, first.end);
      if (b.body.length === 1) edit = [{ start: N.start, end: N.end, text: moved }];
      else edit = [{ start: N.start, end: N.start, text: moved + '\n' }, { start: s0, end: first.end, text: '' }];
      break outer;
    }
    if (!edit) return src;
    src = applyEdits(src, edit);
  }
}

/* Numera las secciones de cada función (parte1, parte2…) y anota de dónde viene cada una */
function rotular(src, origen) {
  const edits = [];
  parse(src).body.forEach((fn) => {
    if (fn.type !== 'FunctionDeclaration') return;
    const labs = [], brks = [];
    walk(fn.body, (n) => { if (n.type === 'LabeledStatement' && /_\d+$/.test(n.label.name)) labs.push(n); if (n.type === 'BreakStatement' && n.label && /_\d+$/.test(n.label.name)) brks.push(n); });
    if (!labs.length) return;
    labs.sort((a, b) => a.start - b.start); const nuevo = {};
    labs.forEach((n, i) => { nuevo[n.label.name] = 'parte' + (i + 1); const de = CAPA[origen[n.label.name.replace(/_(\d+)$/, '__$1')]]; edits.push({ start: n.start, end: n.label.end, text: '\n/* parte ' + (i + 1) + (de ? ' · viene de: ' + de : '') + ' */\n' + nuevo[n.label.name] }); });
    brks.forEach((n) => { if (nuevo[n.label.name]) edits.push({ start: n.label.start, end: n.label.end, text: nuevo[n.label.name] }); });
    /* lo que queda después de la última sección directa es la parte final */
    const top = fn.body.body, lastIdx = top.map((n, i) => (labs.includes(n) ? i : -1)).reduce((a, b) => Math.max(a, b), -1);
    if (lastIdx >= 0 && lastIdx < top.length - 1) { const de = CAPA[origen[fn.id.name]]; edits.push({ start: top[lastIdx + 1].start, end: top[lastIdx + 1].start, text: '\n/* parte ' + (labs.length + 1) + (de ? ' · viene de: ' + de : '') + ' */\n' }); }
  });
  return applyEdits(src, edits);
}

function fase2(src, log = () => {}, origen = {}) {
  let done = 0; const skipped = {};
  for (;;) {
    const body = parse(src).body, fns = {};
    body.forEach((n) => { if (n.type === 'FunctionDeclaration') fns[n.id.name] = n; });
    /* referencias a cada versión */
    const refs = {};
    body.forEach((top) => walk(top, (n, anc) => {
      if (n.type !== 'Identifier' || !VER.test(n.name) || !fns[n.name]) return;
      const p = anc[anc.length - 1]; if (!isRef(n, p)) return;
      const own = fns[n.name]; if (n.start >= own.start && n.end <= own.end) { (refs[n.name] = refs[n.name] || []).push({ self: true }); return; }
      (refs[n.name] = refs[n.name] || []).push({ node: n, anc: anc.slice(), top });
    }));
    let pick = null;
    for (const name of Object.keys(fns).filter((k) => VER.test(k))) {
      const R = refs[name] || []; const inner = fns[name];
      const why = (w) => { skipped[name] = w; };
      if (R.some((r) => r.self)) { why('recursiva'); continue; }
      if (R.length !== 1) { why(R.length + ' referencias'); continue; }
      const r = R[0], call = r.anc[r.anc.length - 1], stmt = r.anc[r.anc.length - 2];
      if (!call || call.type !== 'CallExpression' || call.callee !== r.node) { why('no es llamada directa'); continue; }
      if (!stmt || stmt.type !== 'ExpressionStatement' || stmt.expression !== call) { why('se usa su resultado'); continue; }
      const W = r.top; if (W.type !== 'FunctionDeclaration') { why('quien llama no es función de nivel superior'); continue; }
      const nearest = r.anc.slice().reverse().find(isFn); if (nearest !== W) { why('llamada dentro de una función anidada'); continue; }
      if (W.generator) { why('generador'); continue; }
      const u = unsafeInner(inner, src); if (u) { why(u); continue; }
      if (call.arguments.some((a) => a.type !== 'Identifier')) { why('argumentos que no son nombres'); continue; }
      if (call.arguments.length > inner.params.length) { why('más argumentos que parámetros'); continue; }
      const P = inner.params.map((p) => p.name), A = call.arguments.map((a) => a.name), top = topDeclared(inner);
      if (top.has('{patrón}')) { why('desestructuración'); continue; }
      /* ¿la interna reasigna algún parámetro que se pasa con el mismo nombre? */
      const assigned = new Set(); walk(inner.body, (n) => { if (n.type === 'AssignmentExpression' && n.left.type === 'Identifier') assigned.add(n.left.name); if (n.type === 'UpdateExpression' && n.argument.type === 'Identifier') assigned.add(n.argument.name); });
      let bad = null; const lets = [];
      P.forEach((p, i) => {
        const a = A[i];
        if (a === undefined) { lets.push('let ' + p + ';'); return; }
        if (a === p) { if (assigned.has(p)) bad = 'reasigna el parámetro ' + p; return; }
        if (A.includes(p)) bad = 'parámetros cruzados'; lets.push('let ' + p + '=' + a + ';');
      });
      if (A.some((a) => top.has(a))) bad = 'argumento con el mismo nombre que una variable interna';
      if (bad) { why(bad); continue; }
      /* choque de nombres: algo que la interna usa y la externa declara */
      const wd = declared(W), used = freeVars(inner);
      const clash = [...used].filter((x) => wd.has(x));
      if (clash.length) { why('choque de nombres: ' + clash.join(',')); continue; }
      if ([...top].some((x) => fns[x] === undefined && false)) continue;
      const fnDecls = inner.body.body.filter((s) => s.type === 'FunctionDeclaration').map((s) => s.id.name);
      if (fnDecls.some((x) => wd.has(x))) { why('función interna con nombre repetido'); continue; }
      pick = { name, inner, stmt, lets, wname: W.id.name }; break;
    }
    if (!pick) break;
    const { name, inner, stmt, lets } = pick, label = name.replace('__', '_');
    /* return -> break */
    const b0 = inner.body.start + 1, b1 = inner.body.end - 1, edits = []; let rets = 0;
    walk(inner.body, (n) => {
      if (isFn(n)) return false;
      if (n.type === 'ReturnStatement') { rets++; edits.push({ start: n.start - b0, end: n.end - b0, text: n.argument ? '{(' + src.slice(n.argument.start, n.argument.end) + ');break ' + label + '}' : 'break ' + label + ';' }); }
    });
    const inside = applyEdits(src.slice(b0, b1), edits);
    const block = label + ':{' + lets.join('') + inside + '}';
    let e = inner.end; while (src[e] === '\n') e++;
    src = applyEdits(src, [{ start: stmt.start, end: stmt.end, text: block }, { start: inner.start, end: e, text: '' }]);
    done++; delete skipped[name];
  }
  src = rotular(aplanar(src), origen);
  log('funciones fundidas: ' + done);
  const left = Object.entries(skipped); log('quedan como función aparte: ' + left.length); left.forEach(([k, v]) => log('   ' + k + ' · ' + v));
  return src;
}
module.exports = { fase2 };
if (require.main === module) { const fs = require('fs'); const out = fase2(fs.readFileSync('app.f1.js', 'utf8'), console.log); parse(out); fs.writeFileSync('app.f2.js', out); console.log('bytes', out.length); }
