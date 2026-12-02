# Brief S11-02 · README en inglés y español, CONTRIBUTING y CHANGELOG

- **Rama:** `docs/readme` · **Base:** `chore/fase-0`
- **Lee primero:** `AGENTS.md`, `docs/FUENTES.md`, `tools/fuentes.json`, `tools/extraer_claves.py`, `LICENSE`, `docs/agentes/briefs/S11-01-interfaz.md` (la tabla de funciones de la versión 2.0.0 sale de ahí).
- **Objetivo:** que el GitHub de saber11-evaluador se lea como un proyecto de código abierto maduro: sobrio, técnico y verificable.

## Modelos de referencia (aprobados por el humano)

- **Squoosh** (GoogleChromeLabs/squoosh): herramienta web de un solo propósito; README corto, directo, con sección *Privacy* y cómo desarrollar.
- **Kolibri** (learningequality/kolibri): proyecto educativo; secciones claras (qué es, cómo usarlo, cómo obtener ayuda, cómo contribuir) e insignias solo de cosas reales.
- **Folio** (`https://github.com/y0ner/folio`): nivel de acabado del autor (selector de idioma, barra de anclas, capturas en fila, tabla de funciones). Imita la calidad, no el contenido ni las insignias de Android.

## Reglas de estilo (obligatorias)

- **Cero emojis** en todos los archivos y en los commits.
- **Sin insignias de relleno** ("Estado: Activo", "Mantenimiento", "Made with love", stack con logos) y **sin banners generados** (capsule-render, typing-svg). Como máximo una insignia real: la licencia MIT (`https://img.shields.io/github/license/y0ner/saber11-evaluador`). Ninguna más.
- Tono sobrio y técnico, frases cortas, sin adjetivos de marketing ("moderna", "increíble", "potente").
- Nada inventado: cada número y cada función sale de este brief, de `data/cuadernillos.json` o del código.

## Datos del proyecto (el jefe los llena; no inventes)

- **Nombre visible:** Evaluador Saber 11 (repo `saber11-evaluador`). **Versión:** 2.0.0. **Licencia:** MIT (solo el código).
- **Qué es:** una web para practicar con los cuadernillos oficiales del examen Saber 11 del Icfes: el estudiante marca sus respuestas en una hoja tipo OMR y la app las califica con la tabla de respuestas correctas publicada en cada cuadernillo.
- **Web:** `https://saber11-evaluador.vercel.app` · **Repo:** `https://github.com/y0ner/saber11-evaluador`.
- **Cuadernillos:** 13 entradas de 9 PDF oficiales (ver `docs/FUENTES.md`): Lectura Crítica 2026 (revisión de septiembre y versión de febrero) y 2021; Matemáticas 2026 y 2021; Ciencias Naturales 2026 y 2021; Sociales y Ciudadanas 2021; Inglés 2024 y 2021, cada uno con Examen 1 y Examen 2.
- **Funciones 2.0.0:** las de la tabla "Funciones que deben quedar" de `S11-01-interfaz.md`. Resúmelas en una tabla de dos columnas (Function | Details / Función | Detalle).
- **Cómo se verifican los datos:** `tools/extraer_claves.py` descarga cada PDF de la URL oficial, comprueba su SHA-256, lee la tabla de respuestas correctas y genera `data/cuadernillos.json`; `--verificar` avisa si el Icfes cambió o movió un archivo. Pruebas: `python3 -m unittest discover -s tests` y `node --test tests/`.
- **Privacidad:** sin cuentas, sin analítica, sin cookies; las respuestas se guardan solo en el `localStorage` del navegador. El único recurso externo es el PDF oficial, que se abre en el sitio del Icfes cuando el usuario lo pide.
- **Por qué los PDF no están en el repo:** los términos de uso del Icfes autorizan el material para fines académicos, citando al Icfes, y prohíben el uso con fines de lucro y la transformación; por eso se enlaza la URL oficial y solo se transcribe la tabla de respuestas. Siempre se abre la versión vigente (ejemplo real: en la revisión de septiembre de 2026 de Lectura Crítica cambió la pregunta 8 y su clave pasó de B a A).
- **Correcciones de la 2.0.0 frente a la 1.0.0:** Inglés calificaba solo con la clave del Examen 2 y no ofrecía las opciones E–H; los niveles de desempeño eran inventados; los PDF se servían desde el repo.
- **Ejecutar en local:** `python3 -m http.server 8080` en la raíz y abrir `http://localhost:8080` (los módulos ES no cargan con `file://`). Regenerar datos: `python3 tools/extraer_claves.py` (requiere `poppler-utils`).
- **Despliegue:** Vercel, sitio estático sin paso de compilación (`vercel.json`).
- **Cómo se construyó:** un agente jefe (Claude Code) verificó cada PDF y cada clave contra el sitio del Icfes, escribió el extractor y revisó el trabajo; agentes de Gemini implementaron la interfaz y la documentación por tareas, cada una en su rama y con PR revisado; las capturas son de la web real con Chrome headless.
- **Aviso:** proyecto independiente y gratuito, sin relación con el Icfes. "Saber 11" e "Icfes" son de su titular.

## Imágenes (rutas fijas; el jefe las genera después)

- `docs/screenshots/desktop-light.png` (1366 px, hoja de respuestas, claro)
- `docs/screenshots/desktop-dark.png` (1366 px, hoja de respuestas, oscuro)
- `docs/screenshots/results-desktop-light.png` (1366 px, resultados y desglose)
- `docs/screenshots/mobile-sheet-light.png`, `docs/screenshots/mobile-focus-dark.png`, `docs/screenshots/mobile-results-light.png` (412 px)

En el README: la de escritorio clara a ancho completo, y las tres de celular en una fila (`<img width="260">`), con texto alternativo descriptivo.

## Archivos permitidos

- `README.md` (inglés, reescribir), `README.es.md` (**nuevo**, español)
- `CONTRIBUTING.md` (**nuevo**, en inglés con resumen en español al final, o en dos secciones)
- `CHANGELOG.md` (**nuevo**, formato Keep a Changelog, en inglés)

## Qué hacer

1. **README.md**, en este orden:
   - `# Evaluador Saber 11` y una frase. Debajo, en una línea: `English · [Español](README.es.md)`.
   - Línea de enlaces separada por ` · `: Website · Sources · Changelog · Contributing. La insignia de licencia, si la usas, en esa misma zona.
   - Captura principal.
   - `## About` (qué es y para quién, 3-5 frases), `## Features` (tabla), `## Booklets` (tabla corta: área, ediciones, preguntas; enlace a `docs/FUENTES.md` para URL y SHA-256), `## How answer keys are verified`, `## Privacy`, `## Running locally`, `## Updating the answer keys`, `## Contributing`, `## How it was built`, `## Disclaimer and license` (código MIT; cuadernillos, claves y marcas del Icfes).
   - Fila de capturas de celular donde mejor encaje (después de Features o de About).
2. **README.es.md:** misma estructura y contenido, traducción natural (no literal). Selector: `[English](README.md) · Español`.
3. **CONTRIBUTING.md:** cómo reportar una clave mal transcrita (con número de cuadernillo, pregunta y página del PDF), cómo agregar un cuadernillo nuevo (entrada en `tools/fuentes.json` con URL oficial y SHA-256, regenerar, pruebas), reglas de código (sin dependencias, sin emojis, español en la interfaz), cómo correr las pruebas, estilo de commits (imperativo, sin prefijos ni emojis) y que solo se aceptan PDF del sitio oficial del Icfes.
4. **CHANGELOG.md:** `## [Unreleased]` vacío; `## [2.0.0] - 2026-12-XX` con Added / Changed / Fixed / Removed según los datos de arriba (deja la fecha literal `2026-12-XX`: el jefe la fija al publicar); `## [1.0.0] - 2026-07-25` (primera versión: hoja OMR, modo enfoque, cronómetro, calificación, guardado local). Enlaces de comparación al final.
5. Comprueba que cada ancla interna coincida con su encabezado (GitHub: minúsculas, espacios a `-`, sin signos).

## Criterios de aceptación

- [ ] `git diff --stat chore/fase-0` solo muestra los 4 archivos permitidos.
- [ ] `grep -nP '[\x{1F300}-\x{1FAFF}\x{2600}-\x{27BF}\x{2B50}\x{2705}\x{274C}]' README.md README.es.md CONTRIBUTING.md CHANGELOG.md` no devuelve nada.
- [ ] `grep -niE "capsule-render|readme-typing|Estado|Mantenimiento|badge/Stack|for-the-badge" README.md README.es.md` no devuelve nada.
- [ ] `grep -c "img.shields.io" README.md` es 0 o 1.
- [ ] `grep -n "TODO\|lorem\|example.com" README*.md CONTRIBUTING.md CHANGELOG.md` no devuelve nada.
- [ ] Las seis rutas de `docs/screenshots/` están referenciadas exactamente como arriba en ambos README.
- [ ] Ningún dato que no esté en este brief, en `data/` o en el código.
