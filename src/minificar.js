/* Compacta el JS y el CSS para publicarlos. No cambia nombres: solo quita espacios y simplifica sintaxis.
   Uso: node minificar.js <js|css> < entrada > salida   (necesita esbuild; si no está, build.py publica sin compactar) */
let esbuild;
for (const p of ['esbuild', '/opt/npm-tools/node_modules/esbuild']) {
  try { esbuild = require(p); break; } catch (e) {}
}
if (!esbuild) process.exit(3);
let s = '';
process.stdin.setEncoding('utf8');
process.stdin.on('data', (d) => (s += d));
process.stdin.on('end', () => {
  const css = process.argv[2] === 'css';
  const r = esbuild.transformSync(s, css ? { loader: 'css', minify: true, charset: 'utf8' } : { loader: 'js', minifyWhitespace: true, minifySyntax: true, minifyIdentifiers: false, charset: 'utf8', legalComments: 'none' });
  process.stdout.write(r.code);
});
