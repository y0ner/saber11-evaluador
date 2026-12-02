# Fuentes

Todos los cuadernillos son publicaciones del **Instituto Colombiano para la
Evaluación de la Educación (Icfes)**, descargados de su sitio oficial
(https://www.icfes.gov.co/caja-de-herramientas-saber-11/practica/). Este repositorio **no** incluye los PDF: la app
abre siempre la URL oficial.

Las claves de respuesta y las afirmaciones de `data/cuadernillos.json` se
transcriben de la tabla de respuestas correctas de la última página de cada
cuadernillo con `tools/extraer_claves.py`, que además comprueba que el archivo
descargado tenga exactamente el SHA-256 registrado aquí.

| Cuadernillo | Edición | Preguntas | Páginas | Enlace oficial | SHA-256 (16) |
| :--- | :--- | ---: | ---: | :--- | :--- |
| Lectura Crítica · Saber 11 · 2026 | Septiembre de 2026 (revisión vigente) | 49 | 44 | [PDF](https://www.icfes.gov.co/wp-content/uploads/2026/10/09-Sept-cuadernillo-preguntas-lectura-critica-saber-11-2026.pdf) | `086dadbcc8d25a1c` |
| Lectura Crítica · Saber 11 · 2026 (febrero) | Febrero de 2026 | 49 | 44 | [PDF](https://www.icfes.gov.co/wp-content/uploads/2026/03/16-feb-cuadernillo-de-preguntas-lectura-critica-saber-11-2026.pdf) | `fcaf7be0b06490bd` |
| Matemáticas · Saber 11 · 2026 | Marzo de 2026 | 50 | 35 | [PDF](https://www.icfes.gov.co/wp-content/uploads/2026/04/09-Marzo_Cuadernillo-de-Preguntas-Matematicas-Saber-11-2026.pdf) | `6be1c518ce557b4f` |
| Ciencias Naturales · Saber 11 · 2026 | Febrero de 2026 | 50 | 42 | [PDF](https://www.icfes.gov.co/wp-content/uploads/2026/03/24-feb-cuadernillo-preguntas-ciencias-naturales-saber-11-2026.pdf) | `87897059d816fd69` |
| Inglés · Saber 11 · 2024 · Examen 1 | Septiembre de 2024 · Examen 1 | 25 | 25 | [PDF](https://www.icfes.gov.co/wp-content/uploads/2025/12/16-octubre-cuadernillo-ingles-saber-11-2024.pdf) | `e55934a33ed9c246` |
| Inglés · Saber 11 · 2024 · Examen 2 | Septiembre de 2024 · Examen 2 | 25 | 25 | [PDF](https://www.icfes.gov.co/wp-content/uploads/2025/12/16-octubre-cuadernillo-ingles-saber-11-2024.pdf) | `e55934a33ed9c246` |
| Sociales y Ciudadanas · Saber 11 · 2021 | Junio de 2021 | 48 | 29 | [PDF](http://icfes.acendra.com.co/wp-content/uploads/2024/12/06_PRACTICA_SOCIALES.pdf) | `1117639028995f7c` |
| Lectura Crítica · Saber 11 · 2021 | Junio de 2021 | 49 | 41 | [PDF](http://icfes.acendra.com.co/wp-content/uploads/2024/12/02_PRACTICA_LECTURA.pdf) | `8983f8404e8ece8e` |
| Matemáticas · Saber 11 · 2021 | Junio de 2021 | 50 | 33 | [PDF](http://icfes.acendra.com.co/wp-content/uploads/2024/12/04_PRACTICA_MATEMATICAS.pdf) | `a5fb6a2103024d30` |
| Ciencias Naturales · Saber 11 · 2021 | Junio de 2021 | 49 | 35 | [PDF](http://icfes.acendra.com.co/wp-content/uploads/2024/12/08_PRACTICA_CIENCIAS.pdf) | `36b7077501dc0f57` |
| Inglés · Saber 11 · 2021 · Examen 1 | Junio de 2021 · Examen 1 | 25 | 24 | [PDF](http://icfes.acendra.com.co/wp-content/uploads/2024/12/10_PRACTICA_INGLES.pdf) | `03d7b903c0c3e6c2` |
| Inglés · Saber 11 · 2021 · Examen 2 | Junio de 2021 · Examen 2 | 25 | 24 | [PDF](http://icfes.acendra.com.co/wp-content/uploads/2024/12/10_PRACTICA_INGLES.pdf) | `03d7b903c0c3e6c2` |

## Términos de uso del Icfes

Cada cuadernillo incluye en su página 3 los *Términos y condiciones de uso para
publicaciones y obras de propiedad del Icfes*: el material se ofrece de forma
gratuita para **fines académicos e investigativos**, citando siempre al Icfes
como autor, y se prohíbe su uso con fines de lucro y su transformación. Por eso
este proyecto es gratuito, sin publicidad, enlaza los PDF en lugar de
redistribuirlos y solo transcribe la tabla de respuestas necesaria para
calificar. La licencia del repositorio cubre únicamente el código.

## Cómo actualizar

```bash
python3 tools/extraer_claves.py --verificar   # ¿cambió o se movió algún PDF?
python3 tools/extraer_claves.py               # regenera data/ y este archivo
```

Si el Icfes publica una versión nueva de un cuadernillo, agrega una entrada en
`tools/fuentes.json` con su URL y su SHA-256 (`sha256sum archivo.pdf`) y vuelve
a generar los datos.
