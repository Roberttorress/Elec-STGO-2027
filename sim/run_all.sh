#!/bin/bash
cd "$(dirname "$0")"; rm -f results.jsonl
(cd ../out/site && exec python3 -m http.server 8767 --bind 127.0.0.1 >/dev/null 2>&1) & SRV=$!; sleep 1
export SIMURL=http://127.0.0.1:8767/index.html
for s in s1_acceso_roles s2_recorrido s3_gestorias s4_fechas s5_pantallas s6_fix dd2 est5 ipad vistas resumen encp; do timeout 600 node $s.js >/dev/null 2>&1; done
kill $SRV
python3 - <<'P'
import json
R=[json.loads(l) for l in open('results.jsonl')]
print(len(R),'revisiones,',sum(r['ok'] for r in R),'bien')
for r in R:
    if not r['ok']:print('FALLA',r['scn'],'·',r['name'],r['info'])
P
