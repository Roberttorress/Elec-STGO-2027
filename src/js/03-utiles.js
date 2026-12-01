/* Utilidades compartidas: compartir archivos, CSV y Excel, fotos en el teléfono, enlaces. */

async function shareFile(name, text, type) {
  const file = new File([text], name, { type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
function csvAll() {
  const R = [
    ['fecha', 'tipo', 'categoria/resultado', 'urgencia', 'estatus', 'nombre', 'telefono', 'direccion', 'seccion', 'lat', 'lon', 'texto'],
  ];
  S.caps.forEach((c) =>
    R.push([
      new Date(c.ts).toLocaleString('es-MX'),
      c.k,
      c.cat || '',
      c.urg || '',
      c.st ? STAT[c.st][0] : '',
      c.nom || '',
      c.tel || '',
      c.dir || '',
      c.sec ? pad(c.sec) : '',
      c.lat || '',
      c.lon || '',
      (c.t || '').replace(/\s+/g, ' '),
    ]),
  );
  S.tally.forEach((t) =>
    R.push([
      new Date(t.ts).toLocaleString('es-MX'),
      'Puerta',
      TALLY[t.r].n,
      '',
      '',
      '',
      '',
      '',
      t.sec ? pad(t.sec) : '',
      t.lat || '',
      t.lon || '',
      '',
    ]),
  );
  return R.map((r) => r.map((v) => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\n');
}
let idb = null;
try {
  const rq = indexedDB.open('stgo27photos', 1);
  rq.onupgradeneeded = (e) => e.target.result.createObjectStore('p');
  rq.onsuccess = (e) => {
    idb = e.target.result;
  };
} catch (e) {}
const putPhoto = (id, b) =>
  new Promise((r) => {
    if (!idb) return r();
    const t = idb.transaction('p', 'readwrite');
    t.objectStore('p').put(b, id);
    t.oncomplete = t.onerror = () => r();
  });
const getPhoto = (id) =>
  new Promise((r) => {
    if (!idb) return r(null);
    const g = idb.transaction('p').objectStore('p').get(id);
    g.onsuccess = () => r(g.result || null);
    g.onerror = () => r(null);
  });
const shrink = (f) =>
  new Promise((r) => {
    const im = new Image();
    im.onload = () => {
      const k = Math.min(1, 1000 / Math.max(im.width, im.height));
      const c = document.createElement('canvas');
      c.width = im.width * k;
      c.height = im.height * k;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      c.toBlob((b) => r(b), 'image/jpeg', 0.78);
    };
    im.src = URL.createObjectURL(f);
  });
function openLink(u) {
  const a = document.createElement('a');
  a.href = u;
  a.target = '_blank';
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}
const money = (n) => '$' + Number(n || 0).toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const csvOut = (name, R) =>
  shareFile(
    name,
    '﻿' + R.map((r) => r.map((v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"').join(',')).join('\n'),
    'text/csv',
  );
const CRCT = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();
const crc32 = (u) => {
  let c = 0xffffffff;
  for (let i = 0; i < u.length; i++) c = CRCT[(c ^ u[i]) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
function zipStore(files) {
  const enc = new TextEncoder(),
    parts = [],
    cd = [];
  let off = 0;
  files.forEach((f) => {
    const nm = enc.encode(f.name),
      d = typeof f.data === 'string' ? enc.encode(f.data) : f.data,
      c = crc32(d);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true);
    lh.setUint16(4, 20, true);
    lh.setUint16(6, 0x0800, true);
    lh.setUint16(8, 0, true);
    lh.setUint16(10, 0, true);
    lh.setUint16(12, 0x21, true);
    lh.setUint32(14, c, true);
    lh.setUint32(18, d.length, true);
    lh.setUint32(22, d.length, true);
    lh.setUint16(26, nm.length, true);
    lh.setUint16(28, 0, true);
    parts.push(new Uint8Array(lh.buffer), nm, d);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true);
    ch.setUint16(4, 20, true);
    ch.setUint16(6, 20, true);
    ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, 0, true);
    ch.setUint16(12, 0, true);
    ch.setUint16(14, 0x21, true);
    ch.setUint32(16, c, true);
    ch.setUint32(20, d.length, true);
    ch.setUint32(24, d.length, true);
    ch.setUint16(28, nm.length, true);
    ch.setUint32(42, off, true);
    cd.push(new Uint8Array(ch.buffer), nm);
    off += 30 + nm.length + d.length;
  });
  const cdl = cd.reduce((a, x) => a + x.length, 0),
    e = new DataView(new ArrayBuffer(22));
  e.setUint32(0, 0x06054b50, true);
  e.setUint16(8, files.length, true);
  e.setUint16(10, files.length, true);
  e.setUint32(12, cdl, true);
  e.setUint32(16, off, true);
  return new Blob([...parts, ...cd, new Uint8Array(e.buffer)], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
const xesc = (v) =>
  String(v == null ? '' : v)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
const colL = (n) => {
  let s = '';
  n++;
  while (n) {
    const m = (n - 1) % 26;
    s = String.fromCharCode(65 + m) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
};
function makeXlsx(sheets) {
  const sx = sheets.map((sh) => {
    const rows = sh.rows,
      nc = Math.max(...rows.map((r) => r.length));
    const body = rows
      .map(
        (r, ri) =>
          '<row r="' +
          (ri + 1) +
          '">' +
          r
            .map((v, ci) => {
              const ref = colL(ci) + (ri + 1),
                st = ri === 0 ? ' s="1"' : sh.bold && sh.bold.includes(ri) ? ' s="2"' : '';
              return typeof v === 'number' && isFinite(v)
                ? '<c r="' + ref + '"' + st + '><v>' + v + '</v></c>'
                : '<c r="' + ref + '"' + st + ' t="inlineStr"><is><t xml:space="preserve">' + xesc(v) + '</t></is></c>';
            })
            .join('') +
          '</row>',
      )
      .join('');
    const cols =
      '<cols>' +
      Array.from(
        { length: nc },
        (_, i) => '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + ((sh.w && sh.w[i]) || 14) + '" customWidth="1"/>',
      ).join('') +
      '</cols>';
    return (
      '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
      cols +
      '<sheetData>' +
      body +
      '</sheetData>' +
      (sh.filter !== false && rows.length > 1 ? '<autoFilter ref="A1:' + colL(nc - 1) + rows.length + '"/>' : '') +
      '</worksheet>'
    );
  });
  const nm = sheets.map((s) => s.name.replace(/[\\\/\?\*\[\]:]/g, '').slice(0, 31));
  const F = [
    {
      name: '[Content_Types].xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
        sx
          .map(
            (_, i) =>
              '<Override PartName="/xl/worksheets/sheet' +
              (i + 1) +
              '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>',
          )
          .join('') +
        '</Types>',
    },
    {
      name: '_rels/.rels',
      data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    },
    {
      name: 'xl/workbook.xml',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
        nm.map((n, i) => '<sheet name="' + xesc(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>').join('') +
        '</sheets>' +
        sheets.map((s, i) => (s.filter !== false && s.rows.length > 1 ? '' : '')).join('') +
        '<definedNames>' +
        sheets
          .map((s, i) =>
            s.filter !== false && s.rows.length > 1
              ? '<definedName name="_xlnm._FilterDatabase" localSheetId="' +
                i +
                '" hidden="1">\'' +
                xesc(nm[i]) +
                "'!$A$1:$" +
                colL(Math.max(...s.rows.map((r) => r.length)) - 1) +
                '$' +
                s.rows.length +
                '</definedName>'
              : '',
          )
          .join('') +
        '</definedNames></workbook>',
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      data:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
        sx
          .map(
            (_, i) =>
              '<Relationship Id="rId' +
              (i + 1) +
              '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' +
              (i + 1) +
              '.xml"/>',
          )
          .join('') +
        '<Relationship Id="rId' +
        (sx.length + 1) +
        '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
    },
    {
      name: 'xl/styles.xml',
      data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="3"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0D3B8C"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/><xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>',
    },
  ];
  sx.forEach((x, i) => F.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: x }));
  return zipStore(F);
}
async function shareBlob(name, blob) {
  const file = new File([blob], name, { type: blob.type });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return;
    } catch (e) {
      if (e.name === 'AbortError') return;
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
}
function dayN(t) {
  return Math.floor(t / 864e5);
}
function isoLocal(ts) {
  const d = new Date(ts);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const b64e = (o) =>
  btoa(unescape(encodeURIComponent(JSON.stringify(o))))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
const b64d = (s) => {
  try {
    return JSON.parse(decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/')))));
  } catch (e) {
    return null;
  }
};
const ini = (n) =>
  String(n || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0] || '')
    .join('')
    .toUpperCase();
const tcase = (n) => (n === n.toUpperCase() ? n.toLowerCase().replace(/(^|[\s.\-])([a-záéíóúñ])/g, (m, a, b) => a + b.toUpperCase()) : n);
