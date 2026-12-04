"""Índice de peligro por sección (encuesta Hora Cero nov 2026). Corre en local sobre el JSON en claro; el resultado se cifra.
Uso: python3 tools/stgo_indice_peligro.py encuesta_limpia.json rivales.json salida.json
Modelo:
 1) Estimación de áreas pequeñas: cada sección combina sus entrevistas con una referencia (resultado general de la encuesta,
    ajustado por qué tan priista fue la sección en 2024), que pesa como M entrevistas.
 2) Probabilidad de perder: por escenario, posterior Dirichlet(M·referencia + conteos + 0.5); 20,000 simulaciones; se cuenta
    en cuántas Jorge no queda primero. Se usa el peor escenario.
 3) Fragilidad (0–1): caída contra 2024, gente que no lo conoce, rival conocido y bien visto, rechazo a PRI-PAN, indecisos.
 Índice = 100 × (0.6 × prob. de perder + 0.4 × fragilidad)."""
import json, sys, numpy as np
E = json.load(open(sys.argv[1])); RV = json.load(open(sys.argv[2]))
T = {t['seccion']: t for t in json.load(open('out/dl02_ruta.json'))}
rng = np.random.default_rng(2027); M = 25
tot24 = sum(t['FyC'] for t in T.values()) / sum(t['total'] for t in T.values())
RIV = {'ARTURO': 'Arturo Cavazos', 'MARIBEL': 'Maribel Villalón', 'NAZARIO': 'Nazario Marroquín', 'RAPHAEL': 'Raphael Martínez', 'ALEJANDRO': 'Alejandro Reyna'}
W = {'caida': 0.25, 'noc': 0.25, 'riv': 0.20, 'rech': 0.15, 'ind': 0.15}
cl = lambda v: max(0.0, min(1.0, v))
for s, r in E['secs'].items():
    t = T[int(s)]; p24 = 100 * t['FyC'] / t['total']; rel = (t['FyC'] / t['total']) / tot24
    P = []
    for i in range(4):
        g = np.array(E['gen']['esc'][i]) / 100; pr = g.copy(); pr[0] *= rel; pr /= pr.sum()
        a = M * pr + np.array(r['esc'][i]) / 100 * r['n'] + 0.5
        d = rng.dirichlet(a, 20000); P.append(float(np.mean(d[:, 0] <= np.maximum(d[:, 1], d[:, 2]))))
    wi = int(np.argmax(P))
    rv = RV[s]; img = {k: (v['con'][0] + v['con'][1]) / 100 * (v['op'][0] + v['op'][1]) / 100 for k, v in rv.items() if k != 'JORGE'}
    best = max(img, key=img.get)
    jv = rv['JORGE']; jimg = (jv['con'][0] + jv['con'][1]) / 100 * (jv['op'][0] + jv['op'][1]) / 100
    f = {'caida': cl(max(0, p24 - r['q3'][0]) / 30), 'noc': cl((80 - r['con'][0]) / 70), 'riv': cl(img[best] / max(0.15, jimg)), 'rech': cl(r['q4'][0] / 35), 'ind': cl(r['q3'][4] / 20)}
    frag = sum(W[k] * f[k] for k in W)
    r['riv'] = {RIV[k]: [round(v['con'][0] + v['con'][1], 1), round(v['op'][0] + v['op'][1], 1)] for k, v in rv.items() if k != 'JORGE'}
    r['pel'] = {'i': round(100 * (0.6 * P[wi] + 0.4 * frag)), 'p': [round(100 * x, 1) for x in P], 'w': wi, 'frag': round(100 * frag),
                'f': {k: round(100 * v) for k, v in f.items()}, 'v': {'caida': round(p24 - r['q3'][0], 1), 'p24': round(p24, 1), 'riv': RIV[best],
                'rivc': round(rv[best]['con'][0] + rv[best]['con'][1]), 'rivo': round(rv[best]['op'][0] + rv[best]['op'][1])}}
g = RV['GENERAL']; E['gen']['riv'] = {RIV.get(k, 'Jorge Espronceda'): [round(v['con'][0] + v['con'][1], 1), round(v['op'][0] + v['op'][1], 1)] for k, v in g.items()}
E['modelo'] = 'Índice = 100 × (0.6 × prob. de perder en su peor escenario + 0.4 × fragilidad). Prob.: Dirichlet con referencia de 25 entrevistas (resultado general ajustado por 2024), 20,000 simulaciones. Fragilidad: caída vs 2024 25%, no lo conocen 25%, rival conocido y bien visto (comparado con la imagen de Jorge en la sección) 20%, rechazo 15%, indecisos 15%.'
json.dump(E, open(sys.argv[3], 'w'), ensure_ascii=False, separators=(',', ':'))
for s, r in sorted(E['secs'].items(), key=lambda x: -x[1]['pel']['i']): print(s, r['pel']['i'], r['pel']['p'], r['pel']['frag'], r['pel']['f'], r['pel']['v']['riv'])
