# Contributing to Evaluador Saber 11

English · [Resumen en español](#resumen-en-español)

Contributions are welcome for reporting answer key discrepancies, registering new official Icfes booklets, and fixing issues in the application or extractor. Every change must respect the repository's no-dependency, source-verified scope.

## Reporting a mis-transcribed answer key

`data/cuadernillos.json` and `data/cuadernillos.js` are generated automatically from official PDFs and must never be edited by hand. If you find an answer key, option set, statement (*afirmación*), or CEFR level that does not match the official booklet:

1. Check the booklet entry and official link in [docs/FUENTES.md](docs/FUENTES.md).
2. Open an issue with:
   - Booklet `id` or title and edition (for example, `lectura_critica_2026_sep`).
   - Question number (`n`).
   - Page number in the official PDF where the answer key table appears.
   - Transcribed value shown by the app vs. value printed in the PDF table, along with the official PDF URL.

## Adding an official booklet

Only official PDFs published on the Icfes website (linked from [Icfes Saber 11 practice tools](https://www.icfes.gov.co/caja-de-herramientas-saber-11/practica/)) are accepted. Unofficial compilations, scanned copies, or third-party mock exams are out of scope. Never commit PDF files to the repository.

To add a new official booklet or revision (requires Python 3.10+ and `poppler-utils`):

1. Download the official PDF and compute its SHA-256 checksum:

   ```bash
   sha256sum booklet.pdf
   ```

2. Add an entry to [tools/fuentes.json](tools/fuentes.json) with `id`, `exam`, `area`, `title`, `edition`, `year`, `url`, `archivo`, `sha256`, and `preguntas` (include `examen` and `paginas_examen` if a single PDF contains multiple exams with separate answer tables).
3. Regenerate `data/cuadernillos.json`, `data/cuadernillos.js`, and `docs/FUENTES.md`:

   ```bash
   python3 tools/extraer_claves.py
   ```

4. Add a verification test case in [tests/test_extraer_claves.py](tests/test_extraer_claves.py) referencing known keys checked against the PDF table.
5. Run the test suite to confirm everything passes.

## Code and design rules

- **No dependencies:** plain HTML, CSS, and vanilla JavaScript ES modules (`assets/js/`). Do not add frameworks, bundlers, build steps, npm packages, remote fonts, or CDN scripts.
- **No emojis:** never use emojis in the user interface, comments, documentation, or commit messages. Interface icons must be inline SVGs with consistent stroke weight.
- **Language:** all user-facing text, code comments, and commit messages must be written in Spanish.
- **Pure logic and tests:** keep grading, storage, and migration logic in DOM-free modules (`assets/js/calificar.js`, `assets/js/almacen.js`) covered by `node --test` unit tests in `tests/`.
- **Design tokens:** define colors, typography, spacing, and radii through CSS custom properties in `assets/css/app.css` (`docs/DISENO.md`).
- **Complete code:** no empty placeholders, stub functions, mock data, or silenced `catch` blocks.
- **Scope limits:** do not estimate official Icfes scores or invent performance tiers, do not imitate Icfes branding or logos, and do not add analytics, third-party cookies, or server-side answer submission.

## Running tests and checks

Run the Python extractor and dataset tests:

```bash
python3 -m unittest discover -s tests
```

Run the JavaScript unit tests and syntax checks:

```bash
node --test tests/*.test.js
node --check assets/js/app.js
node --check assets/js/calificar.js
node --check assets/js/almacen.js
```

Check whether upstream Icfes PDFs still match their recorded URLs and SHA-256 hashes (requires network access):

```bash
python3 tools/extraer_claves.py --verificar
```

## Commit and pull request style

- Branch from `dev` (`main` triggers production deployment on Vercel).
- Write commit messages in Spanish using the imperative mood, with no conventional-commit prefixes (such as `feat:` or `docs:`), no emojis, and no AI attribution footers.
- Keep commits small and focused, and fill out [.github/pull_request_template.md](.github/pull_request_template.md) when opening a pull request against `dev`.

## Resumen en español

- **Claves mal transcritas:** nunca edites a mano `data/cuadernillos.json` ni `data/cuadernillos.js`. Abre un issue indicando el identificador o título y edición del cuadernillo, el número de pregunta, el número de página del PDF donde aparece la tabla de respuestas y la URL oficial del PDF.
- **Cuadernillos nuevos:** solo se aceptan PDF publicados en el sitio oficial del Icfes, sin subir los archivos PDF al repositorio. Agrega la entrada en `tools/fuentes.json` con su URL oficial y huella SHA-256 (`sha256sum`), regenera los datos con `python3 tools/extraer_claves.py` (requiere Python 3.10+ y `poppler-utils`) y agrega casos de prueba en `tests/test_extraer_claves.py`.
- **Reglas de código:** HTML, CSS y módulos ES sin dependencias ni paso de compilación; cero emojis en interfaz, código y commits (los iconos son SVG en línea); español en la interfaz, los comentarios y los commits; lógica pura sin DOM probada en `tests/`; sin estimación de puntajes oficiales, niveles inventados, analítica ni recursos remotos.
- **Pruebas:** ejecuta `python3 -m unittest discover -s tests`, `node --test tests/*.test.js` y `node --check` sobre los módulos en `assets/js/`.
- **Commits:** en español, en modo imperativo, sin prefijos, sin emojis y sin firma de IA; abre los Pull Requests contra la rama `dev`.
