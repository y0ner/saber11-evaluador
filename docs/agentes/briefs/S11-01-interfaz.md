# Brief S11-01 · Interfaz 2.0: datos v2, opciones por pregunta y diseño profesional

- **Rama:** `feat/interfaz-v2` · **Base:** `chore/fase-0`
- **Lee primero:** `AGENTS.md` (reglas obligatorias), `data/cuadernillos.json` (esquema), el código actual (`index.html`, `app.js`, `styles.css`).
- **Guías de diseño (solo lectura, fuera del repo; rutas en la sección "Diseño"):** `craft-floor.md` y `operate.md` de *impeccable* y `SKILL.md` de *make-interfaces-feel-better*.
- **Objetivo:** que un estudiante abra la web, elija un cuadernillo oficial, marque sus respuestas como en la hoja real del examen y vea una calificación correcta y honesta, en una interfaz sobria que se vea profesional en celular y escritorio, en tema claro y oscuro.

## Contexto (por qué)

La app actual (`app.js`, unas 510 líneas) tiene errores reales:

1. Solo ofrece las opciones A–D (`app.js:201` y `app.js:283`), pero en Inglés las partes 1 usan A–H y otras partes usan solo A–C. Con la clave F de la pregunta 3 nadie podía acertar.
2. El PDF se abre desde el propio repo (`app.js:178`). Ahora se enlaza la URL oficial (`url` en los datos) y los PDF se borran del repo.
3. Muestra "niveles" inventados (`app.js:496-511`: 88 %, 70 %, 50 %, con emojis) que parecen niveles oficiales del Icfes. Eso queda prohibido (ver `AGENTS.md`).
4. Usa emojis como iconos en toda la interfaz (`index.html`).
5. Los datos cambiaron de forma (esquema v2, abajo) y ahora hay 13 cuadernillos.

### Esquema v2 (`data/cuadernillos.js` define `window.CUADERNILLOS_DATA`)

```json
{ "version": 2, "exam": "Saber 11", "booklets": [ {
    "id": "ingles_2024_examen_1", "exam": "Saber 11", "area": "Inglés",
    "title": "Inglés · Saber 11 · 2024 · Examen 1", "edition": "Septiembre de 2024 · Examen 1",
    "year": 2024, "url": "https://www.icfes.gov.co/...pdf", "legacy_id": "ingles" (opcional),
    "examen": 1 (opcional), "sha256": "...", "pages": 25, "key_page": 23, "total_questions": 25,
    "questions": [ { "n": 1, "key": "B", "options": ["A","B","C","D","E","F","G","H"],
                     "afirmacion": "..." (opcional), "nivel": "Pre A1" (opcional) } ] } ] }
```

- `options` varía por pregunta: úsalo siempre; nunca supongas A–D.
- `afirmacion` existe en Lectura Crítica y Ciencias Naturales 2026; `nivel` (MCER) en Inglés. Los demás no traen ninguno.
- `legacy_id` indica qué cuadernillo reemplaza a cada id viejo (`lectura_critica`, `matematicas`, `ciencias_naturales`, `sociales`, `ingles`).

## Archivos permitidos

- `index.html` (reescribir)
- `assets/css/app.css` (**nuevo**, reemplaza `styles.css`)
- `assets/js/app.js` (**nuevo**, módulo ES con la interfaz; reemplaza `app.js`)
- `assets/js/calificar.js` (**nuevo**, módulo ES puro, sin DOM)
- `assets/js/almacen.js` (**nuevo**, módulo ES puro: lectura, escritura y migración del estado guardado, recibe el `Storage` por parámetro)
- `assets/img/favicon.svg` (**nuevo**)
- `tests/calificar.test.js`, `tests/almacen.test.js` (**nuevos**, `node --test`)
- `package.json` (**nuevo**: solo `{"name","private":true,"type":"module","scripts":{"test":"node --test tests/ && python3 -m unittest discover -s tests"}}`, sin dependencias)
- `vercel.json` (actualizar)
- `docs/DISENO.md` (**nuevo**: tokens, componentes y decisiones)
- Borrar: `app.js`, `styles.css`, `data.js`, `cuadernillos_data.json` y los 5 `*.pdf` de la raíz (`git rm`)

`assets/fonts/` ya trae Public Sans (variable 400–800, latin y latin-ext) con su `OFL.txt`: úsala con `@font-face` local. No la cambies.

## Qué hacer

### 1. Lógica pura y pruebas (primero)

- `calificar.js` exporta, al menos:
  - `calificar(booklet, respuestas)` → `{ total, correctas, incorrectas, omitidas, porcentaje, detalle: [{ n, respuesta|null, clave, estado: 'correcta'|'incorrecta'|'omitida', afirmacion?, nivel? }] }`. `porcentaje` entero redondeado; con `total` 0 devuelve 0.
  - `desglose(detalle, campo)` → agrupa por `'afirmacion'` o `'nivel'` en el orden de primera aparición: `[{ grupo, total, correctas }]`. Si ninguna pregunta trae el campo, devuelve `[]`.
  - `esRespuestaValida(booklet, n, letra)` → `true` solo si `letra` está en `options` de esa pregunta.
- `almacen.js` exporta `cargarEstado(storage, id)`, `guardarEstado(storage, id, estado)` y `migrarLegado(storage, booklets)`:
  - Clave nueva: `saber11:v2:<id>` con `{ respuestas, marcadas, segundos, actualizado }`. Última elección: `saber11:v2:ultimo`.
  - `migrarLegado` copia `saber11_state_<legacy_id>` (formato viejo: `{ bookletId, userAnswers, flaggedQuestions, timerSeconds, timestamp }`; revisa `app.js:70-140`) al cuadernillo con ese `legacy_id`, descarta respuestas que ya no son válidas, no pisa un estado v2 existente y borra la clave vieja. También traduce `saber11_last_booklet`. La app vieja copiaba lo mismo en IndexedDB (`Saber11_DB`): `localStorage` basta para migrar; después de migrar, `app.js` borra esa base con `indexedDB.deleteDatabase('Saber11_DB')` (fuera del módulo puro).
  - JSON corrupto o `storage` que lanza error: devuelve estado vacío, nunca lanza.
- Pruebas: casos con datos reales de `data/cuadernillos.json` (léelo con `fs` en la prueba): Inglés 2024 Examen 1 acepta `H` en la pregunta 1 y rechaza `D` en la 6; pregunta 8 de `lectura_critica_2026_sep` con `A` es correcta; desglose por afirmación de Ciencias 2026 suma 50; migración de un estado viejo de `ingles` a `ingles_2024_examen_2`; JSON corrupto. Usa un `Storage` falso en memoria en las pruebas.

### 2. Interfaz (`index.html`, `app.css`, `app.js`)

Funciones que deben quedar (todas):

| Función | Detalle |
| :--- | :--- |
| Selector de cuadernillo | `<select>` con `<optgroup>` por área, en este orden: Lectura Crítica, Matemáticas, Sociales y Ciudadanas, Ciencias Naturales, Inglés. Dentro, del más reciente al más antiguo. Muestra `title` y `edition`. |
| Cuadernillo oficial | Enlace "Abrir cuadernillo oficial" a `url` con `target="_blank" rel="noopener"`, icono de enlace externo y el dominio visible (`icfes.gov.co`). |
| Hoja de respuestas | Vista tipo hoja OMR: número + burbujas de `options` en fila. En escritorio, varias columnas de preguntas; en celular, una. Cada pregunta es un `role="radiogroup"`; tocar la burbuja marcada la desmarca. |
| Pregunta a pregunta | Vista con burbujas grandes, anterior y siguiente, minimapa. Teclado: letras `A`–`H` y números `1`–`8` según las opciones de esa pregunta, flechas izquierda y derecha, `M` para marcar como dudosa. |
| Marcar dudosa | Por pregunta, en las dos vistas, con contador. |
| Filtros | Todas · Respondidas · Pendientes · Dudosas. |
| Progreso y cronómetro | Barra de progreso; cronómetro con iniciar, pausar y reiniciar, guardado con el estado. |
| Guardado automático | En `localStorage` mediante `almacen.js`, con indicación discreta de "Guardado". Migración del formato viejo al cargar. |
| Calificar | Resumen: aciertos `X de N`, porcentaje, correctas, incorrectas, sin responder y tiempo. **Sin niveles inventados ni mensajes de ánimo con umbrales.** |
| Desglose | Tabla de aciertos por afirmación (si hay) o por nivel MCER (Inglés). Si el cuadernillo no trae ninguno, no se muestra. |
| Detalle por pregunta | Tabla: pregunta, tu respuesta, clave oficial, estado, afirmación o nivel. Filtros Todas · Incorrectas · Correctas · Sin responder. En celular, la tabla no desborda la página (filas apiladas o scroll horizontal contenido). |
| Reintentar y limpiar | Limpiar pide confirmación con un `<dialog>` nativo (no `confirm()`). |
| Tema | Claro, oscuro o del sistema (`prefers-color-scheme`), con botón en la cabecera y la elección guardada. Sin destello al cargar (script mínimo en `<head>`). |
| Pie | "Proyecto independiente y gratuito, sin relación con el Icfes. Los cuadernillos y sus claves son publicaciones del Icfes, enlazadas desde su sitio oficial con fines académicos." Enlaces: Código fuente (`https://github.com/y0ner/saber11-evaluador`), Fuentes (`.../blob/main/docs/FUENTES.md`), Licencia MIT. Y: "Tus respuestas se guardan solo en este navegador." |
| Metadatos | `lang="es"`, `<title>Evaluador Saber 11</title>`, `description`, `theme-color` para claro y oscuro, favicon SVG, `og:title`, `og:description`, `og:url` `https://saber11-evaluador.vercel.app/`. Quita `maximum-scale=1` y `user-scalable=no` (impiden el zoom). |

### 3. Diseño (dirección fijada; no la cambies)

- **Modo Operate:** es una herramienta. La interfaz desaparece en la tarea; familiaridad antes que sorpresa.
- **Mundo visual: la hoja de respuestas en papel.** Superficie de papel cálido, tinta grafito, y la burbuja rellena como única firma visual (logotipo en `favicon.svg`: una burbuja rellena dentro de un cuadrado redondeado; la marca de la cabecera usa el mismo símbolo y el texto "Evaluador Saber 11").
- **Tipografía:** Public Sans para todo, una sola familia; escala fija en `rem` con razón 1.125–1.2; `font-variant-numeric: tabular-nums` en números, cronómetro y tablas.
- **Color (tokens CSS en `:root`, redefinidos para oscuro):** papel `#F7F5F0` · superficie `#FFFFFF` · borde `#DEDAD0` · tinta `#1D1F23` · tinta secundaria `#55585F` · acento (tinta azul de bolígrafo) `#2E3A8C` · correcta `#1E7A4C` · incorrecta `#B3261E` · dudosa `#A15C07`. Oscuro: fondo `#15171B`, superficie `#1E2126`, borde `#30343B`, texto `#E8E6E1`, secundario `#A4A7AE`, acento `#AEB8FF` y las variantes claras de los estados. Comprueba el contraste (texto ≥ 4.5:1). No uses los colores ni el logotipo del Icfes.
- **Prohibido** (de *impeccable*): emojis o glifos Unicode como iconos (dibuja SVG en línea con un solo grosor de trazo); texto con degradado; tarjetas iguales de icono + título + texto como estructura; etiquetas "eyebrow" sobre los títulos; barras de color en un solo lado de una caja; sombras duras sin desenfoque; modales donde no hacen falta; animaciones decorativas.
- **Movimiento:** 150–200 ms, solo para cambios de estado (marcar una burbuja, cambiar de vista). Respeta `prefers-reduced-motion`.
- **Superficies del navegador:** foco visible propio (`:focus-visible`), color de selección de texto, `accent-color`, `color-scheme`, scrollbars del tema.
- **Responsivo:** sin desbordes horizontales a 360 px. En celular, la barra inferior fija con "Calificar (respondidas/total)" no tapa la última pregunta.
- **Estados:** vacío (primera visita: una línea que explica qué hacer, sin tarjetas), cargando datos, error si `CUADERNILLOS_DATA` no existe.
- `docs/DISENO.md`: tokens, tipografía, componentes (burbuja, fila de pregunta, botones, tablas) y las reglas de arriba, en español.

Guías de solo lectura (léelas antes de escribir CSS):
`/tmp/claude-1000/-home-yoner-Desktop-Projects/f864ed8c-a64c-4450-b2d3-919450a22afa/scratchpad/diseno/impeccable/.agents/skills/impeccable/reference/craft-floor.md`, `/tmp/claude-1000/-home-yoner-Desktop-Projects/f864ed8c-a64c-4450-b2d3-919450a22afa/scratchpad/diseno/impeccable/.agents/skills/impeccable/reference/operate.md`, `/tmp/claude-1000/-home-yoner-Desktop-Projects/f864ed8c-a64c-4450-b2d3-919450a22afa/scratchpad/diseno/mifb/skills/make-interfaces-feel-better/SKILL.md`, `/tmp/claude-1000/-home-yoner-Desktop-Projects/f864ed8c-a64c-4450-b2d3-919450a22afa/scratchpad/diseno/mifb/skills/make-interfaces-feel-better/typography.md`, `/tmp/claude-1000/-home-yoner-Desktop-Projects/f864ed8c-a64c-4450-b2d3-919450a22afa/scratchpad/diseno/mifb/skills/make-interfaces-feel-better/surfaces.md`.

### 4. `vercel.json`

`{"cleanUrls": true, "headers": [...]}`: caché larga (`public, max-age=31536000, immutable`) para `/assets/fonts/(.*)`; `public, max-age=0, must-revalidate` para `/data/(.*)`, `/assets/js/(.*)` y `/assets/css/(.*)`; y en todo el sitio `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. Quita las cabeceras de PDF.

## Criterios de aceptación

- [ ] `node --test tests/` y `python3 -m unittest discover -s tests` en verde.
- [ ] `node --check` sin errores en cada archivo de `assets/js/`.
- [ ] `git ls-files | grep -E '\.(pdf|mp4)$|^app\.js$|^styles\.css$|^data\.js$|cuadernillos_data'` no devuelve nada.
- [ ] `grep -nP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B50}\x{2705}\x{274C}]' index.html assets/js/*.js assets/css/app.css` no devuelve nada.
- [ ] `grep -rnE "Sobresaliente|Alto Desempeño|Necesita Refuerzo|Nivel de desempeño" index.html assets/` no devuelve nada.
- [ ] `grep -n "fonts.googleapis\|cdn\.\|unpkg\|jsdelivr" index.html assets/css/app.css` no devuelve nada.
- [ ] `grep -rn "TODO\|FIXME\|console.log" assets/js/` no devuelve nada.
- [ ] Toda opción de la interfaz sale de `question.options`; no queda ninguna lista fija `['A','B','C','D']`.
- [ ] Los colores de `app.css` están definidos solo en las variables de `:root` y del tema oscuro.

## Qué se probará en un navegador real (lo hace el jefe y luego el humano)

Capturas a 360, 412 y 1366 px en claro y oscuro; responder Inglés 2024 Examen 1 con E–H; calificar; migración: con un `saber11_state_ingles` viejo en `localStorage`, la app abre `ingles_2024_examen_2` con esas respuestas.
