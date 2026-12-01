# Consolidación del código (noviembre 2026)

Estos scripts se usaron **una sola vez** para pasar de 20 archivos de parches encimados
(`app3.js`, `org.js`, `dd.js`, `fis.js`, `v5.js` … `v21.js`) a los módulos de `src/js/`.
Quedan como registro de cómo se hizo; ya no hace falta correrlos.
Las fuentes viejas están en el historial de git (commit `80d842a` de esta rama).

Qué hizo cada paso:
1. `concat.js` — reproduce el paquete viejo, byte por byte, recordando de qué archivo venía cada tramo.
2. `fase1.js` — cada `const _f=f; f=function(){_f(); …}` se vuelve una función con nombre propio y se borran las versiones que ya nadie usaba (75 KB).
3. `fase2.js` — funde cada versión intermedia dentro de la función que la llama (40 fusiones) y deja las partes numeradas con su origen.
4. `fase3.js` — retoques a mano donde lo automático no alcanzaba (guardar, pintar pestaña, encuadre del mapa, tarjetas de gestoría).
5. `shake.js` — quita declaraciones inalcanzables.
6. `modulos.js` — reparte por tema, saca el CSS a `src/css/` y da formato con prettier.

Cómo se verificó: 134 capturas de toda la app (roles, fechas, modo oscuro, teléfono chico, escritorio)
idénticas pixel a pixel entre la compilación vieja y la nueva (`sim/snap.js` + `sim/cmp.py`), más todas las pruebas.
