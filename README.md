<div align="center">
  <img src="assets/img/favicon.svg" alt="Evaluador Saber 11 icon" width="96" />
  <h2>Evaluador Saber 11</h2>
  <h4>Web tool for practicing with official Icfes Saber 11 exam booklets on an OMR-style answer sheet and grading responses against published answer keys.</h4>
  <p><a href="https://saber11-evaluador.vercel.app"><strong>Open the web app</strong></a></p>
  <p>
    <a href="https://github.com/y0ner/saber11-evaluador/releases/latest"><img src="https://img.shields.io/github/v/release/y0ner/saber11-evaluador?label=Release" alt="Release" /></a>
    <a href="LICENSE"><img src="https://img.shields.io/github/license/y0ner/saber11-evaluador" alt="License: MIT" /></a>
  </p>
  <p>English · <a href="README.es.md">Español</a></p>
  <p>
    <a href="#screenshots">Screenshots</a> &bull;
    <a href="#features">Features</a> &bull;
    <a href="#booklets">Booklets</a> &bull;
    <a href="#privacy">Privacy</a> &bull;
    <a href="#running-locally">Running locally</a> &bull;
    <a href="#contributing">Contributing</a> &bull;
    <a href="#license">License</a>
  </p>
  <p>
    <a href="https://saber11-evaluador.vercel.app">Website</a> ·
    <a href="https://github.com/y0ner/saber11-evaluador/releases">Releases</a> ·
    <a href="CHANGELOG.md">Changelog</a> ·
    <a href="docs/FUENTES.md">Sources</a>
  </p>
  <p>Current version: <strong>2.0.0</strong> &mdash; <a href="CHANGELOG.md">release notes</a></p>
</div>

---

## Screenshots

<p align="center">
  <img src="docs/screenshots/feature-graphic.png" width="820" alt="Evaluador Saber 11 on desktop and phone" />
</p>

<p align="center">
  <img src="docs/screenshots/mobile/1.png" width="200" alt="Answer sheet on a phone, light theme" />
  <img src="docs/screenshots/mobile/2.png" width="200" alt="One question at a time with options A to H (English booklet)" />
  <img src="docs/screenshots/mobile/3.png" width="200" alt="Results after grading: correct, incorrect, unanswered and time" />
  <img src="docs/screenshots/mobile/4.png" width="200" alt="Breakdown by statement assessed (afirmación)" />
  <br/>
  <img src="docs/screenshots/mobile/5.png" width="200" alt="Question detail filtered to incorrect answers" />
  <img src="docs/screenshots/mobile/6.png" width="200" alt="Confirmation before clearing a booklet" />
  <img src="docs/screenshots/mobile/7.png" width="200" alt="Answer sheet on a phone, dark theme" />
  <img src="docs/screenshots/mobile/8.png" width="200" alt="Results in dark theme" />
</p>

<p align="center">
  <img src="docs/screenshots/desktop/1.png" width="410" alt="Answer sheet on desktop, light theme" />
  <img src="docs/screenshots/desktop/2.png" width="410" alt="Answer sheet on desktop, dark theme" />
  <br/>
  <img src="docs/screenshots/desktop/3.png" width="410" alt="Results and breakdown on desktop, light theme" />
  <img src="docs/screenshots/desktop/4.png" width="410" alt="Breakdown and incorrect answers on desktop, dark theme" />
</p>

<p align="center"><em>Screenshots of the published site at saber11-evaluador.vercel.app, taken with headless Chrome at 412 px and 1366 px.</em></p>

## About

Evaluador Saber 11 helps students preparing for Colombia's Saber 11 exam practice with official Icfes booklets directly in the browser. You open the official PDF from Icfes alongside the app, record your choices on a digital OMR sheet or one question at a time, and grade the attempt locally.

After grading, the app reports exact correct, incorrect, and unanswered counts, the overall percentage, and a breakdown by official statement (*afirmación*) or CEFR level (*nivel MCER*) when the booklet provides them. It never estimates official Icfes scores or invented performance tiers, and runs as plain static HTML, CSS, and ES modules with zero dependencies.

## Features

| Function | Details |
| :--- | :--- |
| Official booklets | 12 Saber 11 booklets from the Icfes website, grouped by area and edition. Each one opens its official PDF in a new tab. |
| Answer sheet | An OMR-style sheet with only the options each question really has: A–D in most areas, A–C and A–H in the English parts. Several columns on desktop, one on phones. |
| One question at a time | Large options, previous and next, a progress map and keyboard shortcuts (`A`–`H`, `1`–`8`, arrow keys, `M` to flag). |
| Flags and filters | Mark questions to review later and filter the sheet by answered, pending or flagged. |
| Timer and progress | Start, pause and reset; the time is saved with the answers. |
| Automatic saving | Answers stay in the browser between visits. Answers saved by version 1.0 are migrated on first load. |
| Grading | Correct, incorrect and unanswered counts, percentage and time. No official score or performance level is estimated. |
| Breakdown | Results per statement assessed (*afirmación*) or per CEFR level in English, exactly as listed in each booklet. |
| Question detail | Your answer next to the official key for every question, filterable by incorrect, correct or unanswered. |
| Light and dark themes | Follows the system setting or a manual choice. |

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

Run `python3 tools/extraer_claves.py --verificar` to check whether any upstream PDF on the Icfes website changed or moved, and run the Python and Node test suites (`python3 -m unittest discover -s tests` and `node --test tests/*.test.js`) to validate the extracted keys and grading logic.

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
node --test tests/*.test.js
```

## Contributing

Contributions are welcome for reporting mismatched keys, adding newly published official Icfes booklets, or fixing bugs within the no-dependency architecture. See [CONTRIBUTING.md](CONTRIBUTING.md) for verification requirements, code rules, and commit guidelines.

## How it was built

A lead agent (Claude Code) verified each PDF and answer key against the Icfes website, wrote the key extractor, and reviewed pull requests. Gemini worker agents implemented the 2.0 interface and documentation across separate task branches and git worktrees, each reviewed via pull request. README screenshots are captured directly from the live interface using headless Chrome.

## License

This is an independent, free project with no affiliation with Icfes. "Saber 11" and "Icfes" belong to the Instituto Colombiano para la Evaluación de la Educación (Icfes).

- **Source code:** [MIT License](LICENSE).
- **Public Sans font (`assets/fonts/`):** SIL Open Font License 1.1 ([assets/fonts/OFL.txt](assets/fonts/OFL.txt)).
- **Booklets, answer keys, and statements:** property of Icfes, used for non-commercial academic practice under its terms of use (see [docs/FUENTES.md](docs/FUENTES.md)).
