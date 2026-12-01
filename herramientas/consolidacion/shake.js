/* Quita declaraciones de nivel superior inalcanzables: nada vivo las usa, ni el HTML que la app genera */
const { parse, walk, isRef, isFn, applyEdits, removeDeclarators } = require('./lib');
function pureInit(n) { if (!n) return true; if (isFn(n)) return true; let ok = true; walk(n, (x) => { if (isFn(x)) return false; if (['CallExpression', 'NewExpression', 'AssignmentExpression', 'UpdateExpression', 'AwaitExpression', 'TaggedTemplateExpression'].includes(x.type)) ok = false; }); return ok; }
function shake(src, keep = [], log = () => {}) {
  let total = 0; const gone = [];
  for (;;) {
    const body = parse(src).body, defs = new Map();
    body.forEach((top) => {
      if (top.type === 'FunctionDeclaration') defs.set(top.id.name, { node: top, top, pure: true });
      if (top.type === 'VariableDeclaration') top.declarations.forEach((d) => { if (d.id.type === 'Identifier') defs.set(d.id.name, { node: d, top, pure: pureInit(d.init) }); });
    });
    const refsOf = (node) => { const s = new Set(); walk(node, (n, anc) => { if (n.type === 'Identifier' && isRef(n, anc[anc.length - 1]) && defs.has(n.name)) s.add(n.name); if (n.type === 'Literal' && typeof n.value === 'string' || n.type === 'TemplateElement') { const t = n.type === 'Literal' ? n.value : n.value.raw; for (const m of t.matchAll(/[A-Za-z_$][\w$]*/g)) if (defs.has(m[0])) s.add(m[0]); } }); return s; };
    const live = new Set(keep.filter((k) => defs.has(k))), q = [...live];
    const add = (set) => set.forEach((x) => { if (!live.has(x)) { live.add(x); q.push(x); } });
    body.forEach((top) => {
      if (top.type === 'FunctionDeclaration') return;
      if (top.type === 'VariableDeclaration') { top.declarations.forEach((d) => { const info = d.id.type === 'Identifier' ? defs.get(d.id.name) : null; if (!info || !info.pure) { if (info) add(new Set([d.id.name])); add(refsOf(d)); } }); return; }
      add(refsOf(top));
    });
    while (q.length) { const x = q.pop(); add(refsOf(defs.get(x).node)); }
    const dead = [...defs.keys()].filter((k) => !live.has(k));
    if (!dead.length) break;
    const edits = [], byDecl = new Map();
    dead.forEach((k) => { const d = defs.get(k); gone.push(k + '[' + (d.node.end - d.node.start) + ']'); total += d.node.end - d.node.start;
      if (d.top.type === 'FunctionDeclaration') { let e = d.top.end; while (src[e] === '\n') e++; edits.push({ start: d.top.start, end: e, text: '' }); }
      else { if (!byDecl.has(d.top)) byDecl.set(d.top, new Set()); byDecl.get(d.top).add(d.node); } });
    for (const [decl, set] of byDecl) removeDeclarators(src, decl, set).forEach((e) => edits.push(e));
    src = applyEdits(src, edits);
  }
  log('inalcanzables: ' + gone.length + ' · ' + total + ' bytes'); log(gone.join(' '));
  return src;
}
module.exports = { shake };
if (require.main === module) { const fs = require('fs'); shake(fs.readFileSync(process.argv[2], 'utf8'), [], console.log); }
