<div align="center">
  <img src="assets/img/favicon.svg" alt="Icono de Evaluador Saber 11" width="96" />
  <h2>Evaluador Saber 11</h2>
  <h4>Herramienta web para practicar con cuadernillos oficiales del examen Saber 11 del Icfes en una hoja de respuestas tipo OMR y calificar con las claves publicadas.</h4>
  <p><a href="https://saber11-evaluador.vercel.app"><strong>Abrir la web</strong></a></p>
  <p>
    <a href="https://github.com/y0ner/saber11-evaluador/releases/latest"><img src="https://img.shields.io/github/v/release/y0ner/saber11-evaluador?label=Release" alt="Versión" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/y0ner/saber11-evaluador" alt="Licencia: MIT" /></a>
  </p>
  <p><a href="README.md">English</a> · Español</p>
  <p>
    <a href="#capturas">Capturas</a> &bull;
    <a href="#funciones">Funciones</a> &bull;
    <a href="#cuadernillos">Cuadernillos</a> &bull;
    <a href="#privacidad">Privacidad</a> &bull;
    <a href="#ejecutar-en-local">Ejecutar en local</a> &bull;
    <a href="#contribuir">Contribuir</a> &bull;
    <a href="#licencia">Licencia</a>
  </p>
  <p>
    <a href="https://saber11-evaluador.vercel.app">Sitio web</a> ·
    <a href="https://github.com/y0ner/saber11-evaluador/releases">Versiones</a> ·
    <a href="CHANGELOG.md">Historial de cambios</a> ·
    <a href="docs/FUENTES.md">Fuentes</a>
  </p>
  <p>Versión actual: <strong>2.0.0</strong> &mdash; <a href="CHANGELOG.md">notas de la versión</a></p>
</div>

---

## Capturas

<p align="center">
  <img src="docs/screenshots/feature-graphic.png" width="820" alt="Evaluador Saber 11 en escritorio y celular" />
</p>

<p align="center">
  <img src="docs/screenshots/mobile/1.png" width="200" alt="Hoja de respuestas en celular con tema claro" />
  <img src="docs/screenshots/mobile/2.png" width="200" alt="Pregunta a pregunta con opciones de la A a la H (cuadernillo de Inglés)" />
  <img src="docs/screenshots/mobile/3.png" width="200" alt="Resultados después de calificar: correctas, incorrectas, sin responder y tiempo" />
  <img src="docs/screenshots/mobile/4.png" width="200" alt="Desglose por afirmación evaluada" />
  <br/>
  <img src="docs/screenshots/mobile/5.png" width="200" alt="Detalle por pregunta filtrado por respuestas incorrectas" />
  <img src="docs/screenshots/mobile/6.png" width="200" alt="Confirmación antes de limpiar un cuadernillo" />
  <img src="docs/screenshots/mobile/7.png" width="200" alt="Hoja de respuestas en celular con tema oscuro" />
  <img src="docs/screenshots/mobile/8.png" width="200" alt="Resultados con tema oscuro" />
</p>

<p align="center">
  <img src="docs/screenshots/desktop/1.png" width="410" alt="Hoja de respuestas en escritorio con tema claro" />
  <img src="docs/screenshots/desktop/2.png" width="410" alt="Hoja de respuestas en escritorio con tema oscuro" />
  <br/>
  <img src="docs/screenshots/desktop/3.png" width="410" alt="Resultados y desglose en escritorio con tema claro" />
  <img src="docs/screenshots/desktop/4.png" width="410" alt="Desglose y respuestas incorrectas en escritorio con tema oscuro" />
</p>

<p align="center"><em>Capturas del sitio publicado en saber11-evaluador.vercel.app, tomadas con Chrome headless a 412 px y 1366 px.</em></p>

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

## Licencia

Proyecto independiente y gratuito, sin relación con el Icfes. "Saber 11" e "Icfes" pertenecen al Instituto Colombiano para la Evaluación de la Educación (Icfes).

- **Código fuente:** [Licencia MIT](LICENSE).
- **Fuente Public Sans (`assets/fonts/`):** SIL Open Font License 1.1 ([assets/fonts/OFL.txt](assets/fonts/OFL.txt)).
- **Cuadernillos, claves y afirmaciones:** propiedad del Icfes, utilizados con fines académicos sin ánimo de lucro bajo sus términos de uso (ver [docs/FUENTES.md](docs/FUENTES.md)).
