## Qué cambia

<!-- Una o dos frases. -->

**Brief:** `docs/agentes/briefs/<id>.md` (si aplica)

## Criterios de aceptación

- [ ] …

## Revisión

- [ ] **Aislamiento:** solo se tocaron los archivos del brief.
- [ ] **Integridad:** sin `TODO`/`FIXME`, sin datos inventados, sin errores silenciados.
- [ ] **Datos:** `python3 tools/extraer_claves.py` no produce cambios en `data/`.
- [ ] **Pruebas:** `python3 -m unittest discover -s tests` y `node --test tests/*.test.js` en verde (número de pruebas).
- [ ] **Capturas:** 360, 412 y 1366 px, tema claro y oscuro, si cambia la interfaz.

## Qué probar en un navegador real

<!-- Pasos concretos, o "No aplica". -->
