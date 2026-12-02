# Evaluador Saber 11

Herramienta web para practicar con cuadernillos oficiales del examen Saber 11 del Icfes en una hoja de respuestas tipo OMR y calificar con las claves publicadas.

[English](README.md) · Español

[Sitio web](https://saber11-evaluador.vercel.app) · [Fuentes](docs/FUENTES.md) · [Historial de cambios](CHANGELOG.md) · [Contribuir](CONTRIBUTING.md)

[![Licencia: MIT](https://img.shields.io/github/license/y0ner/saber11-evaluador)](LICENSE)

![Hoja de respuestas OMR de Evaluador Saber 11 en escritorio con tema claro](docs/screenshots/desktop-light.png)

## Acerca del proyecto

Evaluador Saber 11 está pensado para estudiantes que se preparan para el examen Saber 11 del Icfes en Colombia. Permite abrir el cuadernillo PDF oficial desde el sitio del Icfes junto a la aplicación, marcar las respuestas en una hoja OMR o pregunta a pregunta y obtener la calificación directamente en el navegador.

Al calificar, muestra el total de aciertos, porcentaje, respuestas correctas, incorrectas y sin responder, junto con el desglose por afirmación o nivel MCER cuando el cuadernillo lo incluye. No calcula puntajes oficiales del Icfes ni asigna niveles de desempeño inventados, y funciona como sitio estático en HTML, CSS y módulos ES sin dependencias externas.

## Funciones

| Función | Detalle |
| :--- | :--- |
| Cuadernillos oficiales | 12 cuadernillos de Saber 11 del sitio del Icfes, agrupados por área y edición. Cada uno abre su PDF oficial en otra pestaña. |
| Hoja de respuestas | Hoja tipo OMR con solo las opciones que tiene cada pregunta: A–D en la mayoría de áreas, A–C y A–H en las partes de Inglés. Varias columnas en escritorio, una en el celular. |
| Pregunta a pregunta | Opciones grandes, anterior y siguiente, mapa de avance y atajos de teclado (`A`–`H`, `1`–`8`, flechas, `M` para marcar dudosa). |
| Dudosas y filtros | Marca preguntas para revisarlas después y filtra la hoja por respondidas, pendientes o dudosas. |
| Cronómetro y progreso | Iniciar, pausar y reiniciar; el tiempo se guarda con las respuestas. |
| Guardado automático | Las respuestas quedan en el navegador entre visitas. Las guardadas con la versión 1.0 se migran al abrir la app. |
| Calificación | Correctas, incorrectas, sin responder, porcentaje y tiempo. No se estima el puntaje ni el nivel de desempeño oficial. |
| Desglose | Aciertos por afirmación evaluada o por nivel MCER en Inglés, tal como aparecen en cada cuadernillo. |
| Detalle por pregunta | Tu respuesta junto a la clave oficial de cada pregunta, con filtros por incorrectas, correctas o sin responder. |
| Tema claro y oscuro | Sigue la configuración del sistema o una elección manual. |

<p align="center">
  <img src="docs/screenshots/mobile-sheet-light.png" width="260" alt="Hoja de respuestas OMR en celular con tema claro">
  <img src="docs/screenshots/mobile-focus-dark.png" width="260" alt="Vista pregunta a pregunta en celular con tema oscuro">
  <img src="docs/screenshots/mobile-results-light.png" width="260" alt="Resultados y detalle por pregunta en celular con tema claro">
</p>

<p align="center">
  <img src="docs/screenshots/desktop-dark.png" width="420" alt="Hoja de respuestas OMR en escritorio con tema oscuro">
  <img src="docs/screenshots/results-desktop-light.png" width="420" alt="Resumen de calificación y desglose en escritorio con tema claro">
</p>

## Cuadernillos

El conjunto actual reúne 12 entradas extraídas de 10 PDF oficiales del Icfes (los cuadernillos de Inglés de 2024 y 2021 incluyen dos exámenes independientes de 25 preguntas cada uno). Las URL oficiales, el número de páginas y las huellas SHA-256 completas figuran en [docs/FUENTES.md](docs/FUENTES.md).

| Área | Ediciones | Preguntas |
| :--- | :--- | :--- |
| Lectura Crítica | Septiembre de 2026 (revisión vigente), febrero de 2026, junio de 2021 | 49 por cuadernillo |
| Matemáticas | Marzo de 2026, junio de 2021 | 50 por cuadernillo |
| Sociales y Ciudadanas | Junio de 2021 | 48 |
| Ciencias Naturales | Febrero de 2026, junio de 2021 | 50 (2026) / 49 (2021) |
| Inglés | Septiembre de 2024 (Examen 1 y Examen 2), junio de 2021 (Examen 1 y Examen 2) | 25 por examen |

## Cómo se verifican las claves

Las claves de respuesta, las opciones válidas por pregunta, las afirmaciones y los niveles MCER de `data/cuadernillos.json` y `data/cuadernillos.js` nunca se editan a mano. El script [tools/extraer_claves.py](tools/extraer_claves.py) descarga cada PDF desde la URL oficial registrada en [tools/fuentes.json](tools/fuentes.json), comprueba su SHA-256, lee la tabla de respuestas correctas de las últimas páginas y valida la numeración y opciones de cada pregunta.

Con `python3 tools/extraer_claves.py --verificar` se comprueba si el Icfes cambió o movió algún archivo en su sitio. Las pruebas en Python y Node (`python3 -m unittest discover -s tests` y `node --test tests/*.test.js`) verifican tanto la extracción como la lógica de calificación.

Los archivos PDF no se guardan en el repositorio. Los términos de uso del Icfes (página 3 de cada cuadernillo) autorizan su uso académico gratuito citando al autor y prohíben los fines de lucro y la transformación. Enlazar la URL oficial garantiza abrir siempre la versión vigente: por ejemplo, en la revisión de septiembre de 2026 de Lectura Crítica cambió la pregunta 8 y su clave pasó de `B` a `A`.

## Privacidad

- Sin cuentas de usuario, sin analítica y sin cookies de terceros.
- Las respuestas, preguntas dudosas, tiempo del cronómetro y tema elegido se guardan únicamente en el `localStorage` del navegador.
- Toda la tipografía y los scripts se sirven de forma local, sin peticiones a CDN externos.
- El único recurso externo se solicita cuando el usuario abre el PDF oficial en el sitio del Icfes.

## Ejecutar en local

Los módulos ES no cargan mediante `file://`. Sirve la raíz del repositorio con cualquier servidor HTTP estático:

```bash
git clone https://github.com/y0ner/saber11-evaluador.git
cd saber11-evaluador
python3 -m http.server 8080
```

Abre `http://localhost:8080` en el navegador. En producción se publica como sitio estático en Vercel sin paso de compilación ([vercel.json](vercel.json)).

## Cómo actualizar las claves

Regenerar los datos requiere Python 3.10+ y `poppler-utils` (`pdftotext` y `pdfinfo`):

```bash
python3 tools/extraer_claves.py --verificar
python3 tools/extraer_claves.py
```

Si el Icfes publica una edición nueva, agrega su entrada en [tools/fuentes.json](tools/fuentes.json) con la URL oficial y su SHA-256 (`sha256sum archivo.pdf`), regenera los datos y ejecuta las pruebas:

```bash
python3 -m unittest discover -s tests
node --test tests/*.test.js
```

## Contribuir

Se reciben aportes para reportar errores de transcripción en una clave, incorporar cuadernillos oficiales nuevos del Icfes o corregir fallos respetando la arquitectura sin dependencias. Consulta [CONTRIBUTING.md](CONTRIBUTING.md) para ver las reglas de código, pruebas y commits.

## Cómo se construyó

Un agente jefe (Claude Code) verificó cada PDF y cada clave frente al sitio del Icfes, escribió el extractor y revisó los cambios. Agentes trabajadores de Gemini implementaron la interfaz y la documentación por tareas en ramas y worktrees separados, cada uno mediante un Pull Request revisado. Las capturas del README se obtuvieron directamente de la interfaz real con Chrome headless.

## Aviso legal y licencia

Proyecto independiente y gratuito, sin relación con el Icfes. "Saber 11" e "Icfes" pertenecen al Instituto Colombiano para la Evaluación de la Educación (Icfes).

- **Código fuente:** [Licencia MIT](LICENSE).
- **Fuente Public Sans (`assets/fonts/`):** SIL Open Font License 1.1 ([assets/fonts/OFL.txt](assets/fonts/OFL.txt)).
- **Cuadernillos, claves y afirmaciones:** propiedad del Icfes, utilizados con fines académicos sin ánimo de lucro bajo sus términos de uso (ver [docs/FUENTES.md](docs/FUENTES.md)).
