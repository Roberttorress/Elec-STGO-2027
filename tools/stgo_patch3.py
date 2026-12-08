"""Adapta la fuente nueva de la DL02 (src/ en módulos) a STGO 2027 · Santiago, N.L. Correr una sola vez."""
import re, glob, json
F = sorted(glob.glob('src/js/*.js')) + sorted(glob.glob('src/css/*.css')) + ['src/index.html', 'src/sw.js', 'build.py']
src = {f: open(f, encoding='utf-8').read() for f in F}
def rep(f, old, new, n=None):
    c = src[f].count(old)
    if not c: print("FALLA rep", f, repr(old[:80])); return
    src[f] = src[f].replace(old, new)
def allrep(old, new, skip=('src/js/00-mascota.js',)):
    hit = 0
    for f in F:
        if f in skip: continue
        if old in src[f]: src[f] = src[f].replace(old, new); hit += 1
    if not hit: print("FALLA allrep", repr(old[:80]))
# mascota nueva
src['src/js/00-mascota.js'] = "/* El dibujo de Jorgito (SVG generado con tools/mk_jorgito.py; no se edita a mano). */\n\nconst DVSVG =\n  " + json.dumps(open('tools/mascot.svg', encoding='utf-8').read(), ensure_ascii=False).replace('"', "'") .replace("\\'", '"') + ";\n"
# claves de almacenamiento y caché propias
for a, b in [("'dl02v3_bk_'", "'stgo27v1_bk_'"), ("'dl02v3'", "'stgo27v1'"), ("'dl02v2'", "'stgo27v0'"), ("'dl02photos'", "'stgo27photos'"), ("'dl02_ok'", "'stgo27_ok'"), ("'dl02-tiles'", "'stgo27-tiles'"), ("'dl02-__BUILD__'", "'stgo27-__BUILD__'")]:
    allrep(a, b)
# candidato
allrep('David de la Peña', 'Jorge Espronceda'); allrep('Davidsito', 'Jorgito'); allrep('David', 'Jorge')
# cargo: ayuntamiento
rep('src/js/14-estructura.js', 'Candidato · Diputación local', 'Candidato · Presidencia municipal de Santiago')
rep('src/js/14-estructura.js', "slot('sup', 'Diputado(a) suplente', 'Fórmula con Jorge', true)", "slot('sup', 'Planilla (síndicos y regidores)', 'Planilla de Jorge', true)")
src['src/js/14-estructura.js'] = src['src/js/14-estructura.js'].replace("'Diputado(a) suplente", "'Planilla (síndicos y regidores)")
allrep('Diputación local 2024', 'Presidencia municipal 2024')
allrep('Cómo lo hará como diputado local', 'Cómo lo hará como presidente municipal')
src['src/js/19-vista-maestra.js'] = src['src/js/19-vista-maestra.js'].replace('Diputación local', 'Presidencia municipal')
# territorio
allrep('Distrito 02', 'Santiago 2027')
for a in ['gestorias_DL02_', 'estructura_DL02', 'dia_d_DL02', 'representantes_DL02', 'agenda_DL02', 'gastos_DL02', 'respaldo_DL02_', 'registros_DL02_']: allrep(a, a.replace('DL02', 'STGO2027'))
allrep('DL02', 'STGO 2027', skip=('src/js/00-mascota.js', 'build.py'))
allrep('343 casillas', '75 casillas')
for a, b in [('fuera del distrito', 'fuera del municipio'), ('Fuera del distrito', 'Fuera del municipio'), ('Todo el distrito', 'Todo el municipio'), ('Estimación simple del distrito', 'Estimación simple del municipio'),
             ('Estimación del distrito', 'Estimación del municipio'), ('La estimación del distrito', 'La estimación del municipio')]:
    try: allrep(a, b)
    except AssertionError: pass
rep('src/js/10-agenda.js', ", Monterrey, N.L.'", ", Santiago, N.L.'"); rep('src/js/10-agenda.js', 'Reunión con vecinos de Topo Chico', 'Reunión con vecinos de El Barro')
rep('src/js/11-gestorias.js', "'Servicios Públicos (Monterrey)'", "'Servicios Públicos (Santiago)'")
rep('src/js/14-estructura.js', 'Ej. 1012 o Mitras', 'Ej. 2101 o El Barro')
# fiscalización: tope de Santiago por capturar
rep('src/js/17-fiscalizacion.js', 'tope: 1503662.51', 'tope: 0')
src['src/js/17-fiscalizacion.js'] = re.sub(r"El tope de 2024 para el Distrito 2 fue de \$1,503,662\.51; actualízalo[^']*", 'Captura en Ajustes el tope de gastos de campaña para el Ayuntamiento de Santiago que apruebe el IEEPCNL para 2027.', src['src/js/17-fiscalizacion.js'])
src['src/js/17-fiscalizacion.js'] = re.sub(r"2024, Distrito 2: \$1,503,662\.51 \(acuerdo IEEPCNL/CG/102/2023\)\. Pon el de 2027 cuando el IEEPCNL lo apruebe\.", 'Pon el tope 2027 del Ayuntamiento de Santiago cuando lo apruebe el IEEPCNL.', src['src/js/17-fiscalizacion.js'])
assert 'Distrito 2' not in src['src/js/17-fiscalizacion.js']
# partidos y colores: en Santiago ganó el bloque PRI-PAN-PRD; rojo PRI como color principal
rep('src/js/01-datos.js', "const CM = { 1: '#1d4f9c', 2: '#1d4f9c', 3: '#1d4f9c' };", "const CM = { 1: '#c8102e', 2: '#c8102e', 3: '#c8102e', 4: '#c8102e' };")
rep('src/js/01-datos.js', "FyC: { c: '#1d4f9c', n: 'Ganó Fuerza y Corazón', s: 'Fuerza y Corazón' }", "FyC: { c: '#c8102e', n: 'Ganó PRI-PAN-PRD', s: 'PRI-PAN-PRD' }")
rep('src/js/01-datos.js', "PT: { c: '#d52b1e'", "PT: { c: '#e0a800'")
rep('src/js/01-datos.js', 'Datos del distrito', 'Datos del municipio')
rep('src/js/05-mapa.js', "'Fuerza y Corazón (PAN-PRI-PRD)'", "'PRI-PAN-PRD (Fuerza y Corazón)'")
rep('src/js/08-recorridos.js', "'2024: FyC '", "'2024: PRI-PAN-PRD '") if "'2024: FyC '" in src['src/js/08-recorridos.js'] else None
src['src/js/08-recorridos.js'] = src['src/js/08-recorridos.js'].replace('2024: FyC ', '2024: PRI-PAN-PRD ')
rep('src/js/16-dia-d.js', "'Jorge (coalición)'", "'Jorge (PRI y aliados)'")
for f in F:
    if f == 'src/js/00-mascota.js': continue
    src[f] = src[f].replace('#1d4f9c', '#c8102e').replace('#1f5fbf', '#c8102e')
src['src/js/05-mapa.js'] = src['src/js/05-mapa.js'].replace("'#d4242b'", "'#e0a800'")
src['src/js/08-recorridos.js'] = src['src/js/08-recorridos.js'].replace("'#d4242b'", "'#e0a800'")
# propuestas: borrador editable para Santiago (sin cifras no verificadas)
s = src['src/js/15-davidsito.js']; i = s.index('const PROP0 = ['); j = s.index('if (!S.props)')
src['src/js/15-davidsito.js'] = s[:i] + r"""const PROP0 = [
  {
    id: 'serv',
    ico: '💡',
    t: 'Servicios que sí llegan',
    f: 'Lámpara reportada, lámpara reparada; bache reportado, bache tapado. Con folio y fecha.',
    p: 'BORRADOR para editar: describe aquí, con datos verificados, el problema de alumbrado, baches y recolección de basura en las congregaciones y colonias de Santiago.',
    b: [
      'Reporte con folio y tiempo máximo de atención para alumbrado, baches y basura.',
      'Mapa público de reportes atendidos y pendientes por colonia y congregación.',
      'Cuadrillas por zona: Centro, Norte, Sur y Sierra.',
    ],
    c: 'BORRADOR: competencia directa del Ayuntamiento (servicios públicos municipales).',
    cats: ['Alumbrado', 'Basura', 'Calles'],
  },
  {
    id: 'agua',
    ico: '💧',
    t: 'Agua y drenaje en cada congregación',
    f: 'Que ninguna congregación se quede sin agua sin aviso ni pipa.',
    p: 'BORRADOR para editar: problema del agua y drenaje en Santiago, con fuente.',
    b: [
      'Aviso previo de cortes por colonia y pipa garantizada.',
      'Gestión ante Agua y Drenaje de Monterrey de las obras pendientes del municipio.',
      'Atención especial a las comunidades de la Sierra.',
    ],
    c: 'BORRADOR: coordinación del Ayuntamiento con Agua y Drenaje de Monterrey.',
    cats: ['Agua', 'Drenaje'],
  },
  {
    id: 'cerca',
    ico: '🤝',
    t: 'Presidencia en tu colonia',
    f: 'Un sábado al mes en tu zona, y cada gestoría con folio y respuesta.',
    p: 'En 2024 votó el 60% del padrón de Santiago (26,773 de 44,318 electores). La gente quiere ver a sus autoridades fuera de campaña.',
    b: [
      'Módulo de atención itinerante: un sábado al mes en cada una de las 4 zonas del municipio.',
      'Cada gestoría con folio y respuesta en un máximo de 30 días, con seguimiento por WhatsApp.',
      'Informe público cada 3 meses por colonia y congregación: qué se pidió y qué se resolvió.',
    ],
    c: 'Compromiso de campaña que se opera desde la Presidencia Municipal. Esta misma app ya lleva el registro y seguimiento de gestorías.',
    cats: null,
  },
];
""" + s[j:]
# textos que quedaron con "distrito"
for f in F:
    if f == 'src/js/00-mascota.js': continue
    src[f] = src[f].replace('del distrito', 'del municipio').replace('el distrito', 'el municipio').replace('Distrito', 'Municipio').replace('distrito', 'municipio')
# build.py: zonas, nombre, ícono
b = src['build.py']
b = b.replace("zonas = ['Poniente · Valle Verde', 'Centro-poniente · Santa Lucía', 'Centro · Mitras Norte', 'Oriente · Topo Chico']", "zonas = [z['name'] for z in O['zones']]")
b = b.replace("'name': 'DL02', 'short_name': 'DL02'", "'name': 'STGO 2027', 'short_name': 'STGO 2027'").replace("'background_color': '#c8102e'", "'background_color': '#c8102e'")
b = b.replace("""            d.rounded_rectangle([sz * .12, sz * .62, sz * .88, sz * .7], radius=sz * .04, fill='#f08a1d')
            t = 'DL02'; w = d.textlength(t, font=f); d.text(((sz - w) / 2, sz * .24), t, font=f, fill='white')""",
"""            f2 = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', int(sz * .17))
            for t, ft, y in (('STGO', f, sz * .2), ('2027', f2, sz * .55)):
                w = d.textlength(t, font=ft); d.text(((sz - w) / 2, y), t, font=ft, fill='white')
            d.rounded_rectangle([sz * .2, sz * .8, sz * .8, sz * .85], radius=sz * .02, fill='#009a44')""")
b = b.replace("int(sz * .3))", "int(sz * .28))").replace('app DL02', 'app STGO 2027').replace('del municipio (`out', 'del municipio (`out')
src['build.py'] = b
assert "Topo Chico" not in b and "'DL02'" not in b
for f in F: open(f, 'w', encoding='utf-8').write(src[f])
left = {f: sorted(set(m.lower() for m in re.findall(r"(?i)david|dl02|monterrey|mitras|topo chico|peña|diputad|1d4f9c", src[f]))) for f in F if f != 'src/js/00-mascota.js'}
print({k: v for k, v in left.items() if v})
