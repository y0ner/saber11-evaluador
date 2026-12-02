# Evaluador Saber 11

Web tool for practicing with official Icfes Saber 11 exam booklets on an OMR-style answer sheet and grading responses against published answer keys.

English · [Español](README.es.md)

[Website](https://saber11-evaluador.vercel.app) · [Sources](docs/FUENTES.md) · [Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md)

[![License: MIT](https://img.shields.io/github/license/y0ner/saber11-evaluador)](LICENSE)

![Evaluador Saber 11 OMR answer sheet in desktop light theme](docs/screenshots/desktop-light.png)

## About

Evaluador Saber 11 helps students preparing for Colombia's Saber 11 exam practice with official Icfes booklets directly in the browser. You open the official PDF from Icfes alongside the app, record your choices on a digital OMR sheet or one question at a time, and grade the attempt locally.

After grading, the app reports exact correct, incorrect, and unanswered counts, the overall percentage, and a breakdown by official statement (*afirmación*) or CEFR level (*nivel MCER*) when the booklet provides them. It never estimates official Icfes scores or invented performance tiers, and runs as plain static HTML, CSS, and ES modules with zero dependencies.

## Features

| Function | Details |
| :--- | :--- |
| Booklet selector | `<select>` grouped with `<optgroup>` by area (Lectura Crítica, Matemáticas, Sociales y Ciudadanas, Ciencias Naturales, Inglés), sorted newest to oldest with title and edition. |
| Official booklet link | External link ("Abrir cuadernillo oficial") pointing to the official PDF URL (`target="_blank" rel="noopener"`), showing an external-link icon and source domain. |
| OMR answer sheet | Multi-column bubble grid on desktop and single column on mobile. Each question is a `role="radiogroup"` rendering only its valid options (`A`–`C`, `A`–`D`, `A`–`G`, or `A`–`H`); clicking a selected bubble clears it. |
| Question-by-question view | Single-question mode with large option buttons, previous/next navigation, minimap, and keyboard shortcuts (`A`–`H`, `1`–`8`, Left/Right arrows, `M` to flag). |
| Flag for review | Toggle uncertain questions in both sheet and focused views, with a live counter. |
| Sheet filters | Filter visible questions by All, Answered, Pending, or Flagged. |
| Progress and timer | Progress bar and elapsed timer with start, pause, and reset, persisted alongside the booklet answers. |
| Auto-save and migration | Saves answers in browser `localStorage` with a save indicator and migrates v1 storage keys (`saber11_state_*`) on load. |
| Grading summary | Reports `X of N` correct answers, percentage, correct, incorrect, unanswered counts, and elapsed time, with no invented performance tiers. |
| Category breakdown | Accuracy table grouped by official statement (*afirmación*) or CEFR level (*nivel MCER*) when present in the booklet; omitted otherwise. |
| Item-by-item detail | Responsive table listing question number, your answer, official key, result, and statement or level, filterable by All, Incorrect, Correct, or Unanswered. |
| Retry and clear | Return from results to edit answers, or clear a booklet after confirming in a native `<dialog>` prompt. |
| Theme toggle | Light, Dark, or System (`prefers-color-scheme`) selector in the header, saved across visits without flash on load. |
| Independence notice | Footer stating the project is independent from Icfes and stores answers locally, linking source code, `docs/FUENTES.md`, and the MIT license. |
| Metadata and local fonts | Spanish metadata, light/dark `theme-color`, SVG favicon, Open Graph tags, pinch-zoom enabled, and locally bundled Public Sans font. |

<p align="center">
  <img src="docs/screenshots/mobile-sheet-light.png" width="260" alt="Mobile OMR answer sheet in light theme">
  <img src="docs/screenshots/mobile-focus-dark.png" width="260" alt="Mobile question-by-question view in dark theme">
  <img src="docs/screenshots/mobile-results-light.png" width="260" alt="Mobile grading results and detail table in light theme">
</p>

<p align="center">
  <img src="docs/screenshots/desktop-dark.png" width="420" alt="Desktop OMR answer sheet in dark theme">
  <img src="docs/screenshots/results-desktop-light.png" width="420" alt="Desktop grading summary and breakdown in light theme">
</p>

## Booklets

The dataset includes 12 booklet entries extracted from 10 official Icfes PDFs (the 2024 and 2021 English PDFs each contain two separate 25-question exams). Full official URLs, page counts, and SHA-256 hashes are listed in [docs/FUENTES.md](docs/FUENTES.md).

| Area | Editions | Questions |
| :--- | :--- | :--- |
| Lectura Crítica | Sept 2026 (current revision), Feb 2026, June 2021 | 49 per booklet |
| Matemáticas | March 2026, June 2021 | 50 per booklet |
| Sociales y Ciudadanas | June 2021 | 48 |
| Ciencias Naturales | Feb 2026, June 2021 | 50 (2026) / 49 (2021) |
| Inglés | Sept 2024 (Exam 1 and Exam 2), June 2021 (Exam 1 and Exam 2) | 25 per exam |

## How answer keys are verified

Answer keys, per-question option sets, statements, and CEFR levels in `data/cuadernillos.json` and `data/cuadernillos.js` are never edited by hand. [tools/extraer_claves.py](tools/extraer_claves.py) downloads each PDF from the official URL registered in [tools/fuentes.json](tools/fuentes.json), checks its SHA-256 hash, reads the answer key table at the end of the booklet, and verifies every question number and option range.

Run `python3 tools/extraer_claves.py --verificar` to check whether any upstream PDF on the Icfes website changed or moved, and run the Python and Node test suites (`python3 -m unittest discover -s tests` and `node --test tests/`) to validate the extracted keys and grading logic.

Official PDFs are not stored in this repository. Icfes terms of use (page 3 of each booklet) allow free academic use with attribution and forbid commercial distribution or transformation. Linking directly to the official URL ensures users always open the current publication: for example, in the September 2026 revision of Lectura Crítica, question 8 changed its official key from `B` to `A`.

## Privacy

- No user accounts, analytics scripts, or third-party cookies.
- Answers, flagged questions, timer values, and theme preference are saved only in your browser's `localStorage`.
- All fonts and scripts are served locally with no external CDN requests.
- The only outbound request happens when you click to open an official PDF on the Icfes website.

## Running locally

The app uses ES modules, which browsers do not load over `file://`. Serve the repository root with any static HTTP server:

```bash
git clone https://github.com/y0ner/saber11-evaluador.git
cd saber11-evaluador
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser. Production deploys as a static site on Vercel with no build step ([vercel.json](vercel.json)).

## Updating the answer keys

Regenerating data requires Python 3.10+ and `poppler-utils` (`pdftotext` and `pdfinfo`):

```bash
python3 tools/extraer_claves.py --verificar
python3 tools/extraer_claves.py
```

If Icfes publishes a new booklet or revision, add an entry to [tools/fuentes.json](tools/fuentes.json) with its official URL and SHA-256 hash (`sha256sum file.pdf`), run the extractor, and verify all tests pass:

```bash
python3 -m unittest discover -s tests
node --test tests/
```

## Contributing

Contributions are welcome for reporting mismatched keys, adding newly published official Icfes booklets, or fixing bugs within the no-dependency architecture. See [CONTRIBUTING.md](CONTRIBUTING.md) for verification requirements, code rules, and commit guidelines.

## How it was built

Version 2.0.0 fixed critical issues from 1.0.0: separating Inglés into Exam 1 and Exam 2 with options up to `H` instead of grading only against Exam 2 with fixed `A`–`D` bubbles, removing invented performance tiers, and removing bundled PDFs from the repository.

A lead agent (Claude Code) verified each PDF and answer key against the Icfes website, wrote the key extractor, and reviewed pull requests. Gemini worker agents implemented the 2.0 interface and documentation across separate task branches and git worktrees, each reviewed via pull request. README screenshots are captured directly from the live interface using headless Chrome.

## Disclaimer and license

This is an independent, free project with no affiliation with Icfes. "Saber 11" and "Icfes" belong to the Instituto Colombiano para la Evaluación de la Educación (Icfes).

- **Source code:** [MIT License](LICENSE).
- **Public Sans font (`assets/fonts/`):** SIL Open Font License 1.1 ([assets/fonts/OFL.txt](assets/fonts/OFL.txt)).
- **Booklets, answer keys, and statements:** property of Icfes, used for non-commercial academic practice under its terms of use (see [docs/FUENTES.md](docs/FUENTES.md)).
