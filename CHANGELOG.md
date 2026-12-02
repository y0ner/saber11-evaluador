# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [2.0.0] - 2026-12-XX

### Added

- Official answer-key extractor (`tools/extraer_claves.py`, `tools/fuentes.json`) with SHA-256 verification and `--verificar` check mode, generating `data/cuadernillos.json`, `data/cuadernillos.js` (v2 schema), and `docs/FUENTES.md`.
- Expanded catalog to 12 booklet entries across 10 official Icfes PDFs: Lectura Crítica 2026 (September current revision and February edition), Ciencias Naturales 2026, Matemáticas 2026, Inglés 2024 (Exam 1 and Exam 2), and the 2021 practice booklets (Lectura Crítica, Matemáticas, Sociales y Ciudadanas, Ciencias Naturales, and Inglés Exam 1 and Exam 2).
- Per-question valid option sets (`options`) supporting `A`–`C`, `A`–`D`, `A`–`G`, and `A`–`H` across English sections, plus official statement (`afirmacion`) and CEFR level (`nivel`) breakdowns when included in the booklet.
- Pure DOM-free ES modules (`assets/js/calificar.js`, `assets/js/almacen.js`) and automated unit tests (`tests/test_extraer_claves.py`, `tests/calificar.test.js`, `tests/almacen.test.js`).
- Light, Dark, and System (`prefers-color-scheme`) theme selector with flash-free startup and locally bundled Public Sans font (`assets/fonts/`).
- Native `<dialog>` confirmation before clearing answers, Unanswered filter in the results table, SVG favicon (`assets/img/favicon.svg`), and automatic migration from v1 `localStorage` keys (`saber11_state_*`, `saber11_last_booklet`) with cleanup of legacy `Saber11_DB`.
- Project governance and documentation files (`README.md`, `README.es.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `LICENSE`, `AGENTS.md`, `docs/DISENO.md`, `.github/pull_request_template.md`, `.vercelignore`).

### Changed

- Rebuilt the user interface in plain HTML, CSS (`assets/css/app.css`), and ES modules (`assets/js/app.js`) with a paper-inspired palette, inline SVG icons, accessible `radiogroup` bubbles, `<optgroup>` booklet selector grouped by area, and zoom-enabled viewport metadata.
- Switched booklet links from local repository files to direct official Icfes PDF URLs (`target="_blank" rel="noopener"`).
- Updated `vercel.json` with immutable font caching, revalidated JS/CSS/data headers, and `X-Content-Type-Options` and `Referrer-Policy` security headers.

### Fixed

- Separated Inglés 2024 and 2021 into Exam 1 and Exam 2 with distinct answer keys instead of grading all Inglés attempts against Exam 2.
- Rendered per-question options up to `H` and keyboard shortcuts `A`–`H` / `1`–`8` instead of hardcoded `A`–`D` bubbles that made Inglés `E`–`H` keys unreachable.
- Updated Lectura Crítica 2026 to include the September 2026 revision (question 8 key changed from `B` to `A`) while keeping the February 2026 edition available.
- Removed invented performance tiers and threshold messages from grading results, displaying only exact counts, percentages, and official booklet metadata.

### Removed

- Bundled official PDF files (`06_PRACTICA_SOCIALES.pdf`, `09-Marzo_Cuadernillo-de-Preguntas-Matematicas-Saber-11-2026.pdf`, `16-feb-cuadernillo-de-preguntas-lectura-critica-saber-11-2026.pdf`, `16-octubre-cuadernillo-ingles-saber-11-2024.pdf`, `24-feb-cuadernillo-preguntas-ciencias-naturales-saber-11-2026.pdf`).
- Legacy root application files (`app.js`, `styles.css`, `data.js`, `cuadernillos_data.json`), unused media (`vlogo.png`, `aae96c54c51c19c2cbc154aaf88f6fc4.mp4`), emoji UI icons, and `maximum-scale=1` / `user-scalable=no` viewport restrictions.
- PDF response headers from `vercel.json`.

## [1.0.0] - 2026-07-25

### Added

- Initial web evaluator with OMR grid view and step-by-step focus mode with keyboard shortcuts (`1`–`4`, `A`–`D`, Left/Right arrows) and minimap.
- Question flagging, progress bar, grid filters (All, Answered, Pending, Flagged), and elapsed timer with start, pause, and reset.
- Client-side grading with percentage, correct/incorrect/unanswered counts, and per-question review table.
- Local browser persistence using `localStorage` and IndexedDB (`Saber11_DB`).
- Five initial Saber 11 booklets and static deployment configuration (`vercel.json`).

[Unreleased]: https://github.com/y0ner/saber11-evaluador/compare/v2.0.0...HEAD
[2.0.0]: https://github.com/y0ner/saber11-evaluador/compare/v1.0.0...v2.0.0
[1.0.0]: https://github.com/y0ner/saber11-evaluador/releases/tag/v1.0.0
