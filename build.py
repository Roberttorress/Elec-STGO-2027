"""Arma la app STGO 2027 en out/site/ a partir de src/ (código) y out/*.json (datos del municipio).

    python3 build.py            # publica compactado si hay esbuild; si no, tal cual
    SIN_MIN=1 python3 build.py  # sin compactar, para depurar

Qué produce: index.html, app.css, app.js, data.js, sw.js, manifest e íconos.
"""
import glob, hashlib, json, os, subprocess, sys

RAIZ = os.path.dirname(os.path.abspath(__file__))
DATOS = os.path.join(RAIZ, 'out') + '/'
SRC = os.path.join(RAIZ, 'src') + '/'
SITIO = os.environ.get('SITIO', DATOS + 'site') + '/'
J = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
lee = lambda p: open(p, encoding='utf-8').read()


def enc(pts):
    """Coordenadas como diferencias enteras (×1e5): ocupa mucho menos que lon/lat con decimales."""
    o = []; px = py = 0
    for lo, la in pts:
        x = round(lo * 1e5); y = round(la * 1e5); o += [x - px, y - py]; px, py = x, y
    return o


def datos_js():
    P = json.load(open(DATOS + 'calles_days40.json')); days = P['days']; merc = P['merc']; NT = P['NT']
    segs = json.load(open(DATOS + 'calles_segs.json'))
    D = json.load(open(DATOS + 'dl02_data.json')); rings = D['sec_rings_wgs']; outer = D['dl_rings_wgs'][D['outer']]; cbs = D['col_by_sec']
    tab = {t['seccion']: t for t in json.load(open(DATOS + 'dl02_ruta.json'))}
    res = {r['seccion']: r for r in json.load(open(DATOS + 'dl02_resultados.json'))['table']}

    def cols(s, n=5):
        d = cbs.get(str(s), {}); return ', '.join(sorted(d, key=lambda z: -d[z])[:n])

    secs = [{'s': s, 'cat': t['cat'], 'ln': t['ln'], 'delta': t['delta'], 'meta': t['meta'], 'fyc': t['FyC'], 'mc': t['MC'], 'mo': t['Morena'], 'pt': t['PT'], 'tot': t['total'], 'pan': t['PAN'], 'pri': t['PRI'], 'pv': t['PVEM'], 'vi': t['VIDA'],
             'ot': res[s]['Otros (ESO/PL/PES/PJ)'], 'nu': res[s]['nulos'] + res[s]['noreg'], 'pa': res[s]['participacion'], 'col': cols(s),
             'rings': [[[round(a, 5), round(b, 5)] for a, b in rg] for rg in rings[str(s)]]} for s, t in tab.items()]
    keep = ['dia', 'cal', 'turno', 'f', 'secs', 'parte', 'fecha', 'coords', 'nm', 'calles']
    days = [{k: d[k] for k in keep} for d in days]
    for d in days: d['c'] = enc(d.pop('coords'))
    for x in secs: x['r'] = [enc(r) for r in x.pop('rings')]
    sg = []; px = py = 0
    for a, b in segs:
        a0, a1, b0, b1 = round(a[0], 5), round(a[1], 5), round(b[0], 5), round(b[1], 5)
        x = round(a0 * 1e5); y = round(a1 * 1e5); sg += [x - px, y - py, round(b0 * 1e5) - x, round(b1 * 1e5) - y]; px, py = x, y
    O = json.load(open(DATOS + 'org_base.json')); casi = json.load(open(DATOS + 'casillas_app.json'))
    zonas = [z['name'] for z in O['zones']]
    cc = {}
    for g in casi: cc[str(g[0])] = cc.get(str(g[0]), 0) + len(g[6])
    org = {'cas': {k: cc.get(str(k), v) for k, v in O['cas'].items()}, 'zones': [{'n': zonas[i], 'secs': z['secs']} for i, z in enumerate(O['zones'])]}
    encf = DATOS + 'encuesta_cifrada.json'
    cif = ('window.__ENC=' + J(json.load(open(encf))) + ';') if os.path.exists(encf) else ''
    return cif + 'window.__D=' + J({'org': org, 'casi': casi, 'days': days, 'merc': merc, 'NT': NT, 'secs': secs, 'seg': sg, 'outer': enc(outer)}) + ';'


def minificar(texto, tipo):
    if os.environ.get('SIN_MIN'): return texto
    try:
        r = subprocess.run(['node', SRC + 'minificar.js', tipo], input=texto.encode('utf-8'), capture_output=True, timeout=120)
        if r.returncode == 0 and r.stdout: return r.stdout.decode('utf-8')
    except Exception:
        pass
    print('  (sin compactar ' + tipo + ': no encontré node/esbuild)')
    return texto


def main():
    js = '\n'.join(lee(f) for f in sorted(glob.glob(SRC + 'js/*.js')))
    css = '\n'.join(lee(f) for f in sorted(glob.glob(SRC + 'css/*.css')))
    data = datos_js()
    js, css = minificar(js, 'js'), minificar(css, 'css')
    build = hashlib.md5((js + css + data).encode()).hexdigest()[:8]
    js = js.replace('__BUILD__', build)
    html = lee(SRC + 'index.html').replace('__BUILD__', build)
    os.makedirs(SITIO, exist_ok=True)
    open(SITIO + 'app.js', 'w', encoding='utf-8').write(js)
    open(SITIO + 'app.css', 'w', encoding='utf-8').write(css)
    open(SITIO + 'data.js', 'w', encoding='utf-8').write(data)
    open(SITIO + 'index.html', 'w', encoding='utf-8').write(html)
    open(SITIO + 'manifest.webmanifest', 'w', encoding='utf-8').write(J({'name': 'STGO 2027', 'short_name': 'STGO 2027', 'start_url': './', 'scope': './', 'display': 'standalone', 'orientation': 'any', 'background_color': '#c8102e', 'theme_color': '#000000',
        'icons': [{'src': 'icon-192.png', 'sizes': '192x192', 'type': 'image/png'}, {'src': 'icon-512.png', 'sizes': '512x512', 'type': 'image/png', 'purpose': 'any maskable'}]}))
    open(SITIO + 'sw.js', 'w', encoding='utf-8').write(lee(SRC + 'sw.js').replace('__BUILD__', build))
    try:
        from PIL import Image, ImageDraw, ImageFont
        for sz in (180, 192, 512):
            im = Image.new('RGB', (sz, sz), '#c8102e'); d = ImageDraw.Draw(im)
            try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(sz * .28))
            except Exception: f = ImageFont.load_default()
            f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(sz * .17))
            for t, ft, y in (('STGO', f, sz * .2), ('2027', f2, sz * .55)):
                w = d.textlength(t, font=ft); d.text(((sz - w) / 2, y), t, font=ft, fill='white')
            d.rounded_rectangle([sz * .2, sz * .8, sz * .8, sz * .85], radius=sz * .02, fill='#009a44')
            im.save(SITIO + 'icon-%d.png' % sz)
    except ImportError:
        print('  (sin Pillow: no regeneré los íconos)')
    print('build', build, '· app.js', len(js.encode()) // 1024, 'KB · app.css', len(css.encode()) // 1024, 'KB · index', len(html.encode()) // 1024, 'KB · data', len(data.encode()) // 1024, 'KB')


if __name__ == '__main__':
    main()
