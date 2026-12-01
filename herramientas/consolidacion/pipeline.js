/* Corre las fases 1 a 3 sobre el código original marcado con el archivo de origen */
const fs = require('fs'); const parts = require('./concat.js'); const { fase1 } = require('./fase1'); const { fase2 } = require('./fase2'); const { fase3 } = require('./fase3'); const { shake } = require('./shake');
const log = process.argv.includes('-v') ? console.log : () => {};
let s = parts.marcado(); s = fase1(s, log); s = fase2(s, log, fase1.origen); s = fase3(s, log); s = shake(s, [], log); fs.writeFileSync('app.f3m.js', s); console.log('fases 1-3 listas ·', s.length, 'bytes');
