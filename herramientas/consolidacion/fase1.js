/* Fase 1 · De parches encimados a funciones con nombre propio.
   Antes: function f(){A} … const _f1=f; f=function(){_f1();B} … const _f2=f; f=function(){_f2();C}
   Después: function f__0(){A}  function f__1(){f__0();B}  function f(){f__1();C}
   y se borran las versiones que ya nadie usa. El comportamiento al cargar se respeta:
   el código que corre de inmediato sigue viendo la versión que existía en ese punto. */
const { parse, isFn, walk, isRef, applyEdits, removeDeclarators } = require('./lib');

function fase1(src, log = () => {}) {
  const ast = parse(src), body = ast.body;
  /* 1. nombres que se reasignan en el nivel superior */
  const chain = {};
  body.forEach((n, i) => {
    if (n.type === 'ExpressionStatement' && n.expression.type === 'AssignmentExpression' && n.expression.operator === '=' && n.expression.left.type === 'Identifier')
      (chain[n.expression.left.name] = chain[n.expression.left.name] || { vers: [] }).vers.push({ kind: 'assign', i, stmt: n, right: n.expression.right });
  });
  /* base de cada nombre */
  for (const name of Object.keys(chain)) {
    const fns = body.map((n, i) => [n, i]).filter(([n]) => n.type === 'FunctionDeclaration' && n.id.name === name);
    if (fns.length > 1) throw new Error('función declarada dos veces: ' + name);
    if (fns.length) { chain[name].vers.unshift({ kind: 'fn', i: -1, stmt: fns[0][0] }); continue; }
    let found = null;
    body.forEach((n, i) => { if (n.type === 'VariableDeclaration') n.declarations.forEach((d) => { if (d.id.type === 'Identifier' && d.id.name === name) found = { kind: n.kind, i, stmt: n, decl: d }; }); });
    if (!found || found.kind === 'const') { log('se deja igual (sin base clara): ' + name); delete chain[name]; continue; }
    if (!chain[name].vers.every((v) => isFn(v.right) || v.right.type === 'Identifier')) { log('se deja igual (no es función): ' + name); delete chain[name]; continue; }
    chain[name].vers.unshift({ kind: 'let', i: found.i, stmt: found.stmt, decl: found.decl });
  }
  /* si alguien lo reasigna dentro de una función, no se toca */
  body.forEach((top) => walk(top, (n, anc) => {
    if ((n.type === 'AssignmentExpression' && n.left.type === 'Identifier' && chain[n.left.name]) || (n.type === 'UpdateExpression' && n.argument.type === 'Identifier' && chain[n.argument.name])) {
      const nm = (n.left || n.argument).name;
      if (!(anc.length === 1 && anc[0] === top && top.type === 'ExpressionStatement')) { log('se deja igual (se reasigna dentro de código): ' + nm); delete chain[nm]; }
    }
  }));
  const names = Object.keys(chain);
  const marks = []; body.forEach((n, i) => { if (n.type === 'ExpressionStatement' && n.expression.type === 'Literal' && /^@@/.test(String(n.expression.value))) marks.push([n.start, n.expression.value.slice(2)]); });
  const fileAt = (pos) => { let f = ''; for (const [p, name] of marks) if (p <= pos) f = name; return f; };
  const origen = {};
  const last = (name) => chain[name].vers.length - 1;
  const verAt = (name, i) => { let k = null; chain[name].vers.forEach((v, j) => { if (v.i < i) k = j; }); return k; };
  const vname = (name, k) => (k === last(name) ? name : name + '__' + k);
  /* 2. capturas: const _x = f */
  const alias = {}, dropDecl = new Map();
  body.forEach((n, i) => {
    if (n.type !== 'VariableDeclaration') return;
    n.declarations.forEach((d) => {
      if (d.id.type === 'Identifier' && d.init && d.init.type === 'Identifier' && chain[d.init.name]) {
        const k = verAt(d.init.name, i); if (k == null) throw new Error('captura antes de existir: ' + d.id.name);
        alias[d.id.name] = vname(d.init.name, k);
        if (!dropDecl.has(n)) dropDecl.set(n, new Set()); dropDecl.get(n).add(d);
      }
    });
  });
  const edits = [], dropped = new Set();
  for (const set of dropDecl.values()) set.forEach((d) => dropped.add(d));
  /* 3. referencias */
  body.forEach((top, i) => {
    const visit = (node, parent, immediate) => {
      if (node.type === 'VariableDeclarator' && dropped.has(node)) return;
      if (node.type === 'Identifier') {
        if (!isRef(node, parent)) return;
        if (alias[node.name]) {
          if (parent && parent.type === 'Property' && parent.shorthand) throw new Error('abreviatura con alias');
          edits.push({ start: node.start, end: node.end, text: alias[node.name] }); return;
        }
        if (immediate && chain[node.name]) {
          if (parent === top.expression && top.type === 'ExpressionStatement' && parent.type === 'AssignmentExpression' && parent.left === node) return; /* es la definición */
          const k = verAt(node.name, i);
          if (k != null && k !== last(node.name)) edits.push({ start: node.start, end: node.end, text: vname(node.name, k) });
        }
        return;
      }
      for (const key in node) {
        if (key === 'type' || key === 'start' || key === 'end') continue;
        const v = node[key];
        const go = (c) => {
          if (!c || typeof c.type !== 'string') return;
          let imm = immediate;
          if (isFn(c)) imm = immediate && node.type === 'CallExpression' && node.callee === c;
          visit(c, node, imm);
        };
        Array.isArray(v) ? v.forEach(go) : go(v);
      }
    };
    if (top.type === 'FunctionDeclaration') visit(top, null, false);
    else visit(top, null, true);
  });
  /* 4. definiciones */
  for (const name of names) {
    chain[name].vers.forEach((v, k) => {
      const nm = vname(name, k); origen[nm] = fileAt(v.stmt.start);
      if (v.kind === 'fn') { if (nm !== name) edits.push({ start: v.stmt.id.start, end: v.stmt.id.end, text: nm }); }
      else if (v.kind === 'let') { edits.push({ start: v.decl.id.start, end: v.decl.id.end, text: nm }); }
      else {
        const r = v.right, s = v.stmt;
        if (r.type === 'FunctionExpression') {
          const par = src.indexOf('(', r.start);
          edits.push({ start: s.start, end: par, text: (r.async ? 'async ' : '') + 'function' + (r.generator ? '*' : '') + ' ' + nm });
          if (s.end > r.end) edits.push({ start: r.end, end: s.end, text: '' });
        } else {
          edits.push({ start: s.start, end: r.start, text: 'const ' + nm + '=' });
          if (src[s.end - 1] !== ';') edits.push({ start: s.end, end: s.end, text: ';' });
        }
      }
    });
  }
  for (const [decl, set] of dropDecl) removeDeclarators(src, decl, set).forEach((e) => edits.push(e));
  log('nombres reasignados: ' + names.length + ' · capturas eliminadas: ' + Object.keys(alias).length);
  fase1.origen = origen;
  return limpiar(applyEdits(src, edits), log);
}

/* borra versiones intermedias (nombre__N) que ya nadie usa, hasta que no quede ninguna */
function limpiar(src, log = () => {}) {
  let n = 0;
  for (;;) {
    const ast = parse(src), body = ast.body, defs = [];
    body.forEach((top) => {
      if (top.type === 'FunctionDeclaration' && /__\d+$/.test(top.id.name)) defs.push({ name: top.id.name, node: top, top });
      if (top.type === 'VariableDeclaration') top.declarations.forEach((d) => { if (d.id.type === 'Identifier' && /__\d+$/.test(d.id.name)) defs.push({ name: d.id.name, node: d, top }); });
    });
    const used = new Set();
    body.forEach((top) => walk(top, (node, anc) => {
      if (node.type !== 'Identifier' || !/__\d+$/.test(node.name) || !isRef(node, anc[anc.length - 1])) return;
      const own = defs.find((d) => d.name === node.name);
      if (own && node.start >= own.node.start && node.end <= own.node.end) return; /* recursión propia */
      used.add(node.name);
    }));
    const dead = defs.filter((d) => !used.has(d.name));
    if (!dead.length) break;
    const edits = [], byDecl = new Map();
    dead.forEach((d) => {
      if (d.top.type === 'FunctionDeclaration') { let e = d.top.end; while (src[e] === '\n') e++; edits.push({ start: d.top.start, end: e, text: '' }); }
      else { if (!byDecl.has(d.top)) byDecl.set(d.top, new Set()); byDecl.get(d.top).add(d.node); }
    });
    for (const [decl, set] of byDecl) removeDeclarators(src, decl, set).forEach((e) => edits.push(e));
    n += dead.length; src = applyEdits(src, edits);
  }
  log('versiones muertas borradas: ' + n);
  return src;
}
module.exports = { fase1, limpiar };
if (require.main === module) {
  const fs = require('fs'); const parts = require('./concat.js'); const src = parts.map((p) => p[1]).join('');
  const out = fase1(src, console.log); fs.writeFileSync('app.f1.js', out);
  console.log('antes', src.length, 'después', out.length);
  const left = [...new Set(out.match(/\b[A-Za-z_$][\w$]*__\d+\b/g) || [])]; console.log('versiones intermedias que quedan:', left.length, left.join(' '));
}
