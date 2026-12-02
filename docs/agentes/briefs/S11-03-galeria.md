# Brief S11-03 · Cabecera y galería de capturas del README (estilo Folio)

- **Rama:** `docs/galeria` · **Base:** `dev`
- **Lee primero:** `AGENTS.md`, `README.md`, `README.es.md` y la lista de `docs/screenshots/`.
- **Modelo aprobado:** el README de Folio (`https://github.com/y0ner/folio`): cabecera centrada con ícono, nombre y frase, selector de idioma, barra de anclas y de enlaces, versión visible y una sección **Screenshots** arriba con el gráfico destacado y la galería. Imita la estructura; **no** copies sus insignias de relleno ni las `for-the-badge`.
- **Objetivo:** que el README muestre la web con una galería de capturas reales, como en los lanzamientos de Folio, Slay y Aura Music.

## Reglas de estilo (obligatorias)

- Sin emojis. Sin insignias de relleno ni banners generados. Solo dos insignias reales: la versión (`https://img.shields.io/github/v/release/y0ner/saber11-evaluador?label=Release`) y la licencia (`https://img.shields.io/github/license/y0ner/saber11-evaluador`).
- No cambies el contenido de las secciones existentes (About, Features, Booklets, etc.) salvo para quitar las imágenes viejas.

## Qué hacer en README.md (y lo mismo, traducido, en README.es.md)

1. **Cabecera** en `<div align="center">`:
   - `<img src="assets/img/favicon.svg" alt="Evaluador Saber 11 icon" width="96" />`, `<h2>Evaluador Saber 11</h2>` y `<h4>` con la frase actual del README.
   - Enlace principal en texto: `<a href="https://saber11-evaluador.vercel.app"><strong>Open the web app</strong></a>` (ES: "Abrir la web").
   - Las dos insignias (versión y licencia, enlazadas a `releases/latest` y `LICENSE`).
   - `English · <a href="README.es.md">Español</a>` (en ES, al revés).
   - Barra de anclas separada con `&bull;`: Screenshots, Features, Booklets, Privacy, Running locally, Contributing, License (en ES, los encabezados en español; las anclas deben coincidir con los encabezados reales de cada archivo).
   - Barra de enlaces: Website · Releases · Changelog · Sources (`docs/FUENTES.md`).
   - `Current version: <strong>2.0.0</strong> &mdash; <a href="CHANGELOG.md">release notes</a>` (ES: "Versión actual").
2. **`## Screenshots`** (ES: `## Capturas`) justo después de la cabecera y de un `---`:
   - `docs/screenshots/feature-graphic.png` centrado, `width="820"`.
   - Celular, dos filas de cuatro (`width="200"`, `<br/>` entre filas), en orden 1 a 8 de `docs/screenshots/mobile/`.
   - Escritorio, dos filas de dos (`width="410"`), en orden 1 a 4 de `docs/screenshots/desktop/`.
   - Debajo, una línea en cursiva: "Screenshots of the published site at saber11-evaluador.vercel.app, taken with headless Chrome at 412 px and 1366 px." (ES equivalente).
3. **Quita** la captura principal vieja y los dos bloques `<p align="center">` de capturas que hay después de Features: esas rutas (`docs/screenshots/desktop-light.png`, etc.) ya no existen.
4. La sección del aviso y licencia debe tener un encabezado al que apunte el ancla "License" (ES "Licencia").

## Texto alternativo (úsalo tal cual; en ES tradúcelo)

| Archivo | alt (EN) |
| :--- | :--- |
| mobile/1.png | Answer sheet on a phone, light theme |
| mobile/2.png | One question at a time with options A to H (English booklet) |
| mobile/3.png | Results after grading: correct, incorrect, unanswered and time |
| mobile/4.png | Breakdown by statement assessed (afirmación) |
| mobile/5.png | Question detail filtered to incorrect answers |
| mobile/6.png | Confirmation before clearing a booklet |
| mobile/7.png | Answer sheet on a phone, dark theme |
| mobile/8.png | Results in dark theme |
| desktop/1.png | Answer sheet on desktop, light theme |
| desktop/2.png | Answer sheet on desktop, dark theme |
| desktop/3.png | Results and breakdown on desktop, light theme |
| desktop/4.png | Breakdown and incorrect answers on desktop, dark theme |
| feature-graphic.png | Evaluador Saber 11 on desktop and phone |

## Archivos permitidos

- `README.md`, `README.es.md`

## Criterios de aceptación

- [ ] `git diff --stat dev` (sin contar `docs/screenshots/` ni este brief) solo muestra los 2 README.
- [ ] `grep -c "docs/screenshots/" README.md` es 13, igual en `README.es.md`; ninguna ruta vieja (`desktop-light.png`, `mobile-sheet-light.png`, etc.).
- [ ] `grep -c "img.shields.io" README.md` es 2; `grep -ci "for-the-badge" README.md README.es.md` es 0.
- [ ] Sin emojis (`grep -nP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}]'` vacío).
- [ ] Cada ancla de la barra coincide con un encabezado del mismo archivo.
