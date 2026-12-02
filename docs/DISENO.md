# Sistema de diseño · Evaluador Saber 11

Documento vivo de tokens, tipografía, componentes y reglas visuales de la interfaz.

## 1. Dirección y mundo visual

- **Modo de interfaz (Operate):** es una herramienta de práctica. La interfaz debe pasar a segundo plano frente a la tarea de leer el cuadernillo oficial y registrar respuestas con claridad.
- **Mundo visual:** hoja de respuestas en papel. Fondo de papel cálido, tinta grafito, divisores finos y la **burbuja rellena** como única firma visual.
- **Símbolo e identidad (`assets/img/favicon.svg`):** una burbuja rellena dentro de un cuadrado redondeado. En la cabecera se combina con el nombre **Evaluador Saber 11**. No se usan logotipos, colores institucionales ni elementos que sugieran vínculo oficial con el Icfes.

## 2. Tokens de color (`assets/css/app.css`)

Todos los colores residen exclusivamente en `:root` (tema claro) y en las redefiniciones de tema oscuro (`:root[data-theme='dark']` y `@media (prefers-color-scheme: dark)` para `:root:not([data-theme='light'])`). Ninguna regla CSS posterior usa valores literales.

| Token | Claro | Oscuro | Uso |
| :--- | :--- | :--- | :--- |
| `--bg` | `#F7F5F0` | `#15171B` | Fondo general (papel cálido / grafito) |
| `--surface` | `#FFFFFF` | `#1E2126` | Hoja OMR, barra de control, paneles y diálogo |
| `--surface-subtle` | `#EFECE4` | `#262A31` | Controles segmentados, campos y cabeceras de tabla |
| `--surface-hover` | `#E7E3D8` | `#2E333C` | Estado *hover* sobre superficies secundarias |
| `--border` | `#DEDAD0` | `#30343B` | Divisores de fila y bordes estructurales |
| `--border-strong` | `#C2BDB0` | `#49505C` | Contorno de burbujas, selectores y botones secundarios |
| `--ink` | `#1D1F23` | `#E8E6E1` | Texto principal |
| `--ink-muted` | `#55585F` | `#A4A7AE` | Texto secundario y metadatos |
| `--accent` | `#2E3A8C` | `#AEB8FF` | Tinta azul de bolígrafo: acción primaria y burbuja marcada |
| `--accent-hover` | `#232D73` | `#C4CCFF` | Estado *hover* de acento |
| `--on-accent` | `#FFFFFF` | `#121633` | Texto e icono sobre fondo `--accent` (contraste >= 9:1) |
| `--ok` | `#1E7A4C` | `#5CD191` | Respuesta correcta y guardado confirmado |
| `--error` | `#B3261E` | `#F28B82` | Respuesta incorrecta, acción destructiva y error de carga |
| `--flagged` | `#A15C07` | `#F0B04D` | Pregunta marcada como dudosa |

Contraste comprobado en texto normal >= 4.5:1 sobre sus superficies y tintes (`--ok-soft`, `--error-soft`, `--flagged-soft`, `--accent-soft`).

## 3. Tipografía

- **Familia única:** `Public Sans` (variable 400–800, subconjuntos `latin` y `latin-ext` locales en `assets/fonts/`, licencia OFL 1.1) con respaldo del sistema (`system-ui, -apple-system, sans-serif`).
- **Escala fija en `rem` (razón ~1.125–1.2):** `0.75rem`, `0.875rem`, `1rem`, `1.125rem`, `1.3125rem`, `1.5rem`, `1.875rem`. No se usa tipografía fluida con `clamp()`.
- **Cifras tabulares (`font-variant-numeric: tabular-nums`):** aplicadas mediante `.tabular` a números de pregunta, cronómetro, contadores de progreso, minimapa y tablas de resultados para evitar saltos horizontales.
- **Envoltura y suavizado:** `text-wrap: balance` en encabezados, `text-wrap: pretty` en párrafos y `-webkit-font-smoothing: antialiased` en `html`.

## 4. Radios, elevación y movimiento

- **Radios concéntricos:** los contenedores externos usan `--radius-lg` (`14px`); los grupos segmentados internos usan `--radius-md` (`10px`) con relleno `3px` y botones internos `--radius-sm` (`7px`), manteniendo `exterior = interior + relleno`. Las burbujas y píldoras de estado usan `--radius-full` (`9999px`).
- **Elevación:** definida una sola vez con `--shadow-sheet` (anillo sutil y sombra suave en claro; anillo sutil claro en oscuro), sin duplicar borde + sombra pesada ni usar sombras duras sin desenfoque.
- **Movimiento:** transiciones breves (`160ms`, `cubic-bezier(0.2, 0, 0, 1)`) aplicadas solo a propiedades concretas (`background-color`, `border-color`, `color`, `transform`, `width`), sin `transition: all`. Pulsación táctil uniforme a `scale(0.96)`. Se respeta `@media (prefers-reduced-motion: reduce)`.

## 5. Componentes

- **Selector de cuadernillo:** `<select>` nativo con `<optgroup>` por área en orden oficial de examen (`Lectura Crítica`, `Matemáticas`, `Sociales y Ciudadanas`, `Ciencias Naturales`, `Inglés`), ordenados del año más reciente al más antiguo, mostrando área y edición. En escritorio (`>= 900 px`) comparte una sola fila entre la marca y el botón de tema (`flex: 1`, `max-width: 560px`).
- **Burbuja OMR (`.bubble`):** botón circular con `role="radio"`, mínimo `38 × 38 px` visuales y área táctil extendida verticalmente, con transición inmediata de contorno a relleno sólido `--accent` al seleccionarse. En la vista *Hoja de respuestas*, cada fila usa `role="radiogroup"` y muestra únicamente las letras definidas en `question.options` (de 3 a 8 opciones).
- **Fila de pregunta (`.q-row`):** número en cifra tabular, grupo de burbujas y botón de marca dudosa con icono de marcador (contorno por defecto, relleno en `--flagged` al activarse). En móvil ocupa 1 columna; en escritorio 2 columnas (o 3 cuando las preguntas tienen hasta 4 opciones).
- **Filtros de hoja y resultados (`.seg-group-filters`):** en móvil (`< 640 px`) se disponen en rejilla de 4 columnas iguales en una sola fila con tipografía `--text-xs` sin saltos de línea; desde `640 px` recuperan disposición `inline-flex` con `--text-sm`.
- **Vista pregunta a pregunta (`.focus-panel`):** botones con la burbuja grande centrada y su letra (`aria-label` `"Opción X"`) en rejilla de 2 columnas en celular (4 columnas x 2 filas para 8 opciones como Inglés parte 1) y hasta 4 en escritorio, navegación anterior/siguiente, atajos de teclado (`A`–`H`, `1`–`8`, flechas y `M`) con leyenda de una línea oculta en puntero táctil (`@media (pointer: coarse)`) y minimapa de salto directo.
- **Tablas de resultados (`.data-table`, `.detail-table`):** resumen numérico honesto (aciertos `X de N`, porcentaje entero, desglose por afirmación o nivel MCER solo si el cuadernillo los incluye). Al calificar se desplaza la vista al panel de resultados con `scroll-margin-top` y foco en el encabezado `Resultados` (`tabindex="-1"`). En pantallas menores a `640 px`, la tabla de detalle apila cada fila con etiquetas `data-label` para evitar desbordes horizontales.
- **Confirmación de borrado (`.confirm-dialog`):** `<dialog>` nativo modal con telón del tema y foco gestionado por el navegador.

## 6. Reglas de restricción

- Sin emojis ni glifos Unicode como iconos: todos los iconos son SVG en línea con trazo uniforme (`stroke-width="1.75"`, `currentColor`).
- Sin texto con degradado, barras de color en un solo borde, etiquetas *eyebrow* sobre títulos, niveles de desempeño inventados ni mensajes con umbrales arbitrarios.
- Sin dependencias remotas ni CDN.
