"""Cifra la encuesta para la capa "Encuesta nov 2026" (solo candidato y admins).
Uso: ENC_CLAVE='la clave' python3 tools/stgo_cifrar_encuesta.py /ruta/encuesta_limpia.json
Escribe out/encuesta_cifrada.json (AES-GCM, clave derivada con PBKDF2-SHA256). El JSON en claro NUNCA se sube al repo."""
import json, os, sys, base64
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes
clave = os.environ['ENC_CLAVE'].strip().lower().encode('utf-8')
plano = open(sys.argv[1], encoding='utf-8').read().encode('utf-8')
sal, iv, IT = os.urandom(16), os.urandom(12), 250000
k = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=sal, iterations=IT).derive(clave)
ct = AESGCM(k).encrypt(iv, plano, None)
b = lambda x: base64.b64encode(x).decode()
json.dump({'s': b(sal), 'iv': b(iv), 'it': IT, 'ct': b(ct)}, open(os.path.join(os.path.dirname(__file__), '..', 'out', 'encuesta_cifrada.json'), 'w'))
print('cifrada', len(ct), 'bytes')
