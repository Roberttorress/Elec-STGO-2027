/* Utilidades para transformar el código con acorn: recorrer el árbol y aplicar ediciones de texto */
const acorn = require('/opt/npm-tools/node_modules/acorn');
const parse = (s) => acorn.parse(s, { ecmaVersion: 'latest', sourceType: 'script' });
const isFn = (n) => n && (n.type === 'FunctionDeclaration' || n.type === 'FunctionExpression' || n.type === 'ArrowFunctionExpression');
function kids(node) {
  const out = [];
  for (const k in node) {
    if (k === 'type' || k === 'start' || k === 'end') continue;
    const v = node[k];
    if (Array.isArray(v)) v.forEach((c) => c && typeof c.type === 'string' && out.push(c));
    else if (v && typeof v.type === 'string') out.push(v);
  }
  return out;
}
/* fn(node, ancestros) · si devuelve false no baja a los hijos */
function walk(node, fn, anc = []) {
  if (!node || typeof node.type !== 'string') return;
  if (fn(node, anc) === false) return;
  anc.push(node);
  kids(node).forEach((c) => walk(c, fn, anc));
  anc.pop();
}
/* ¿este Identifier es una referencia a una variable? (no nombre de propiedad, etiqueta ni declaración) */
function isRef(node, p) {
  if (!p) return true;
  if (p.type === 'MemberExpression' && p.property === node && !p.computed) return false;
  if ((p.type === 'Property' || p.type === 'MethodDefinition' || p.type === 'PropertyDefinition') && p.key === node && !p.computed && !p.shorthand) return false;
  if (p.type === 'LabeledStatement' || p.type === 'BreakStatement' || p.type === 'ContinueStatement') return false;
  if (p.type === 'VariableDeclarator' && p.id === node) return false;
  if (isFn(p) && (p.id === node || p.params.includes(node))) return false;
  if (p.type === 'CatchClause' && p.param === node) return false;
  if (p.type === 'AssignmentPattern' && p.left === node) return false;
  if (p.type === 'RestElement') return false;
  return true;
}
function applyEdits(src, edits) {
  edits.sort((a, b) => a.start - b.start || a.end - b.end);
  for (let i = 1; i < edits.length; i++) if (edits[i].start < edits[i - 1].end) throw new Error('ediciones encimadas en ' + edits[i].start + ': ' + JSON.stringify(src.slice(edits[i - 1].start, edits[i - 1].start + 80)) + ' / ' + JSON.stringify(src.slice(edits[i].start, edits[i].start + 80)));
  let out = '', p = 0;
  for (const e of edits) { out += src.slice(p, e.start) + e.text; p = e.end; }
  return out + src.slice(p);
}
/* quita un declarador de una declaración con varias variables, cuidando las comas */
function removeDeclarators(src, decl, removeSet) {
  const D = decl.declarations, keep = D.filter((d) => !removeSet.has(d));
  if (!keep.length) { let e = decl.end; while (src[e] === '\n') e++; return [{ start: decl.start, end: e, text: '' }]; }
  const edits = [];
  D.forEach((d, j) => {
    if (!removeSet.has(d)) return;
    const keptBefore = D.slice(0, j).some((x) => !removeSet.has(x));
    if (keptBefore) edits.push({ start: D[j - 1].end, end: d.end, text: '' });
    else edits.push({ start: d.start, end: D[j + 1].start, text: '' });
  });
  return edits;
}
module.exports = { acorn, parse, isFn, kids, walk, isRef, applyEdits, removeDeclarators };
