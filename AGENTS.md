# Manual operativo para agentes de IA · saber11-evaluador

Rige cómo trabajan los agentes de IA en este repositorio. Si algo de este
archivo choca con una instrucción de un brief, gana este archivo.

## 1. Roles

| Rol | Quién | Qué hace |
|---|---|---|
| **Humano** | Yoner Isaza (@y0ner) | Decide, aprueba el diseño y autoriza los merges y el despliegue. |
| **Agente jefe** | Claude Code | Escribe los briefs, crea ramas y *worktrees*, revisa, corre pruebas y capturas, abre los PR y fusiona a `dev` con autorización. |
| **Agentes trabajadores** | Gemini (CLI `agy`) | Implementan **una tarea por rama**, en su propio *worktree*, tocando solo los archivos de su brief. |

## 2. Flujo (una tarea = una rama = un PR)

1. El jefe crea el *worktree* desde `dev`.
2. El trabajador lee `docs/agentes/briefs/<id>.md` y trabaja **solo** en su *worktree*.
3. El trabajador hace commits pequeños y **no hace push**.
4. El jefe revisa (sección 4), hace push y abre el PR contra `dev`.
5. `main` solo recibe `dev` cuando el humano aprueba el despliegue: cada push a `main` publica en producción (Vercel).

## 3. Reglas para los trabajadores

1. **Aislamiento:** solo los "Archivos permitidos" del brief. Si hace falta otro, se detiene y lo reporta.
2. **Sin merge, push, rebase ni cambio de rama.**
3. **Puede correr:** `node --check <archivo.js>`, `node --test tests/*.test.js` y `python3 -m unittest discover -s tests`. No hay red: nada de `npm install`, CDN ni fuentes remotas.
4. **Sin dependencias.** HTML, CSS y JavaScript sin framework ni paso de compilación. La app debe funcionar abriendo `index.html` servido por cualquier servidor estático.
5. **Datos:** `data/cuadernillos.json` y `data/cuadernillos.js` los genera `tools/extraer_claves.py`. **Nunca se editan a mano** ni se inventan claves, afirmaciones, puntajes o niveles.
6. **Código completo:** sin `TODO`/`FIXME`, funciones vacías, datos de relleno ni `catch` vacíos.
7. **Pruebas:** toda lógica pura (calificación, migración de datos guardados) vive en módulos sin DOM y llega con su prueba en `tests/` (`node --test`).
8. **Diseño:** los colores, tamaños y radios salen de las variables CSS de `assets/css/app.css` (`docs/DISENO.md`). Sin emojis en la interfaz, en el código ni en los commits: los iconos son SVG en línea.
9. **Idioma:** español en la interfaz, los comentarios y los commits. Commits en modo imperativo y sin firma de IA.

### Alcance prohibido

- Estimar el puntaje o el nivel de desempeño oficial del Icfes. La app solo informa aciertos, porcentaje y desglose por afirmación o nivel MCER tal como vienen en el cuadernillo.
- Copiar logotipos, colores institucionales o la apariencia del sitio del Icfes, o dar a entender que la app es oficial.
- Incluir los PDF en el repositorio: se enlaza la URL oficial de `data/cuadernillos.json`.
- Analítica, cookies de terceros o envío de respuestas a un servidor.

## 4. Lista de revisión de cada PR (jefe)

1. **[Aislamiento]** Solo cambió los archivos permitidos.
2. **[Integridad]** Sin `TODO`, simulaciones ni errores silenciados.
3. **[Datos]** `python3 tools/extraer_claves.py` no cambia `data/`.
4. **[Pruebas]** `python3 -m unittest discover -s tests` y `node --test tests/*.test.js` en verde.
5. **[Interfaz]** Capturas con Chrome headless a 360, 412 y 1366 px, claro y oscuro.
6. **[Criterios]** Cada criterio del brief se puede señalar en el diff.
