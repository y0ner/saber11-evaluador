#!/usr/bin/env python3
"""Genera los datos de la app a partir de los cuadernillos oficiales del ICFES.

Lee `tools/fuentes.json`, descarga cada PDF a `.cache/cuadernillos/`, comprueba
que su SHA-256 sea el registrado, extrae la tabla de respuestas correctas de
las últimas páginas, las opciones de cada pregunta y la afirmación evaluada, y
escribe:

  data/cuadernillos.json   datos para la app (y para las pruebas)
  data/cuadernillos.js     los mismos datos como window.CUADERNILLOS_DATA
  docs/FUENTES.md          procedencia de cada cuadernillo

Uso:
  python3 tools/extraer_claves.py              # genera los tres archivos
  python3 tools/extraer_claves.py --verificar  # solo comprueba URL y SHA-256

Requiere Python 3.10+ y poppler-utils (pdftotext, pdfinfo).
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import subprocess
import sys
import urllib.request
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
FUENTES = RAIZ / "tools" / "fuentes.json"
CACHE = RAIZ / ".cache" / "cuadernillos"
SALIDA_JSON = RAIZ / "data" / "cuadernillos.json"
SALIDA_JS = RAIZ / "data" / "cuadernillos.js"
SALIDA_MD = RAIZ / "docs" / "FUENTES.md"

LETRAS = "ABCDEFGH"
OPCIONES_POR_DEFECTO = ["A", "B", "C", "D"]
NIVELES_MCER = {"Pre", "A1", "A2", "B1", "B+", "B2"}
AGENTE = "Mozilla/5.0 (compatible; extraer-claves)"


class ErrorFuente(Exception):
    """Un cuadernillo no se pudo descargar, verificar o interpretar."""


# --------------------------------------------------------------------------- PDF

def paginas(pdf: Path) -> int:
    salida = subprocess.run(["pdfinfo", str(pdf)], capture_output=True, text=True, check=True).stdout
    return int(re.search(r"^Pages:\s+(\d+)", salida, re.M).group(1))


def texto(pdf: Path, desde: int, hasta: int, layout: bool = True) -> str:
    args = ["pdftotext", "-f", str(desde), "-l", str(hasta)]
    if layout:
        args.append("-layout")
    return subprocess.run(args + [str(pdf), "-"], capture_output=True, text=True, check=True).stdout


def sha256(pdf: Path) -> str:
    h = hashlib.sha256()
    with pdf.open("rb") as f:
        for bloque in iter(lambda: f.read(1 << 20), b""):
            h.update(bloque)
    return h.hexdigest()


def descargar(url: str, destino: Path) -> None:
    destino.parent.mkdir(parents=True, exist_ok=True)
    peticion = urllib.request.Request(url, headers={"User-Agent": AGENTE})
    with urllib.request.urlopen(peticion, timeout=120) as r:
        if "pdf" not in (r.headers.get("Content-Type") or ""):
            raise ErrorFuente(f"{url} no devolvió un PDF ({r.headers.get('Content-Type')})")
        temporal = destino.with_suffix(".part")
        temporal.write_bytes(r.read())
        temporal.replace(destino)


# ------------------------------------------------------------- tabla de claves

ENCABEZADO_TABLA = re.compile(r"respuestas\s+correctas|Posici[oó]n", re.I)
RUIDO = re.compile(
    r"respuestas\s+correctas|Posici[oó]n|Cuadernillo de preguntas|Prueba |M[oó]dulo |www\.icfes|Calle 26|"
    r"L[ií]neas de atenci|Tel\.|Respuesta|Afirmaci|Competencia|Dificultad|^\s*\d+\s*$", re.I)
NUMERO_SIN_LETRA = re.compile(r"^\s*(\d{1,2})\s{2,}(\S.*\S)\s*$")
LETRA_SOLA = re.compile(r"^\s*[A-H]\s*$")
TABLA_EXAMEN = re.compile(r"Tabla de respuestas correctas\s*(?:-\s*)?Examen\s*(\d)", re.I)


def pagina_inicio_tabla(pdf: Path, total: int) -> int:
    inicio = None
    for p in range(total, max(total - 10, 0), -1):
        if ENCABEZADO_TABLA.search(texto(pdf, p, p)):
            inicio = p
        elif inicio is not None:
            break
    if inicio is None:
        raise ErrorFuente(f"{pdf.name}: no se encontró la tabla de respuestas correctas")
    return inicio


def fila(linea: str) -> list[tuple[int, str, str, str]]:
    """Devuelve [(número, letra, texto, nivel)] si la línea es una fila de la tabla."""
    tokens = linea.split()
    if not tokens or not tokens[0].isdigit() or int(tokens[0]) > 200:
        return []
    # Tabla a dos columnas: "1  B   26  A"
    if (len(tokens) == 4 and tokens[2].isdigit()
            and tokens[1] in LETRAS and tokens[3] in LETRAS):
        return [(int(tokens[0]), tokens[1], "", ""), (int(tokens[2]), tokens[3], "", "")]
    letras = [i for i, t in enumerate(tokens[1:], 1) if len(t) == 1 and t in LETRAS]
    if not letras:
        return []
    i = letras[-1]
    derecha = tokens[i + 1:]
    if derecha and all(t in NIVELES_MCER for t in derecha):
        return [(int(tokens[0]), tokens[i], " ".join(tokens[1:i]), " ".join(derecha))]
    return [(int(tokens[0]), tokens[i], " ".join(tokens[1:i] + derecha), "")]


def limpiar_afirmacion(partes: list[str]) -> str:
    t = re.sub(r"\s+", " ", " ".join(partes)).strip()
    return t


def tabla_de_claves(pdf: Path, examen: int | None) -> tuple[dict[int, dict], int]:
    total = paginas(pdf)
    inicio = pagina_inicio_tabla(pdf, total)
    claves: dict[int, dict] = {}
    examen_actual = None
    for p in range(inicio, total + 1):
        bruto = texto(pdf, p, p)
        m = TABLA_EXAMEN.search(bruto)
        if m:
            examen_actual = int(m.group(1))
        if examen is not None and examen_actual != examen:
            continue
        # Cada bloque (separado por líneas vacías) tiene una o varias filas; cada línea de
        # texto pertenece a la fila más cercana del bloque (la afirmación suele ocupar
        # una línea arriba, la de la fila y una abajo).
        for bloque in re.split(r"\n\s*\n", bruto):
            filas: list[tuple[int, int, str, str, str]] = []  # (línea, número, letra, texto, nivel)
            textos: list[tuple[int, str]] = []
            numero_suelto, letra_suelta = None, None
            for i, linea in enumerate(bloque.splitlines()):
                encontradas = fila(linea)
                suelto = NUMERO_SIN_LETRA.match(linea)
                if encontradas:
                    filas.extend((i, n, letra, t, nivel) for n, letra, t, nivel in encontradas)
                elif suelto:
                    numero_suelto = (i, int(suelto.group(1)))
                    textos.append((i, suelto.group(2).strip()))
                elif LETRA_SOLA.match(linea):
                    letra_suelta = linea.strip()
                elif linea.strip() and not RUIDO.search(linea):
                    textos.append((i, linea.strip()))
            # A veces la letra queda en otra línea del mismo bloque que el número.
            if not filas and numero_suelto is not None and letra_suelta:
                filas = [(numero_suelto[0], numero_suelto[1], letra_suelta, "", "")]
            partes: dict[int, list[tuple[int, str]]] = {n: [] for _, n, _, _, _ in filas}
            dos_columnas = len({i for i, *_ in filas}) < len(filas)
            if not dos_columnas:
                for i, n, _, t, _ in filas:
                    if t:
                        partes[n].append((i, t))
                for j, t in textos:
                    cercana = min(filas, key=lambda f: (abs(f[0] - j), f[0]))[1] if filas else None
                    if cercana is not None:
                        partes[cercana].append((j, t))
            for _, numero, letra, _, nivel in filas:
                if numero in claves:
                    continue
                item = {"key": letra}
                if nivel:
                    item["nivel"] = nivel
                else:
                    afirmacion = limpiar_afirmacion([t for _, t in sorted(partes.get(numero, []))])
                    if len(afirmacion) > 15:
                        item["afirmacion"] = afirmacion
                claves[numero] = item
    return claves, inicio


def afirmaciones_confiables(claves: dict[int, dict]) -> bool:
    """Solo se publican si todas las preguntas tienen una afirmación bien formada."""
    afirmaciones = [c.get("afirmacion") for c in claves.values()]
    if not any(afirmaciones):
        return False
    return all(a and a[0].isupper() and a.endswith(".") and not re.search(r"\s[A-H]$|\d{2,}\s", a)
               for a in afirmaciones)


# ------------------------------------------------------ opciones por pregunta

INSTRUCCION = re.compile(
    r"En (?:las|la) preguntas?\s+(\d+)(?:\s*(?:-|–|a|y)\s*(\d+))?\s*,\s*marque\s+(?:la letra correcta\s+)?"
    r"(A\s*[-–]\s*[A-H]|A,\s*B,?\s*(?:C,?\s*)?(?:o\s+[A-D]))", re.I)
LINEA_RESPUESTA = re.compile(r"Respuesta:\s*0\.\s+((?:[A-H]\s+)*[A-H])")


ENCABEZADO_EXAMEN = re.compile(r"Prueba [^\n,]+,\s*Examen\s*(\d)")


def opciones_por_pregunta(pdf: Path, hasta: int, examen: int | None,
                          paginas_examen: list[int] | None = None) -> dict[int, list[str]]:
    """Lee las instrucciones "En las preguntas X - Y, marque A, B o C" de cada parte.

    Si el cuadernillo trae varios exámenes con la misma numeración, solo se leen
    las páginas del examen pedido: las de `paginas_examen` (en fuentes.json) o las
    que tengan el encabezado "Prueba Inglés, Examen N".
    """
    resultado: dict[int, list[str]] = {}
    desde, tope = (paginas_examen[0], paginas_examen[1] + 1) if paginas_examen else (1, hasta)
    for p in range(desde, tope):
        bruto = texto(pdf, p, p)
        if examen is not None:
            m = ENCABEZADO_EXAMEN.search(bruto)
            if m and int(m.group(1)) != examen:
                continue
        plano = re.sub(r"\s+", " ", bruto)
        for m in INSTRUCCION.finditer(plano):
            a, b = int(m.group(1)), int(m.group(2) or m.group(1))
            hoja = LINEA_RESPUESTA.search(bruto)
            if hoja:
                letras = hoja.group(1).split()
            elif "-" in m.group(3) or "–" in m.group(3):
                ultima = m.group(3)[-1].upper()
                letras = list(LETRAS[: LETRAS.index(ultima) + 1])
            else:
                letras = re.findall(r"[A-D]", m.group(3))
            for q in range(a, b + 1):
                resultado[q] = letras
    return resultado


# ------------------------------------------------------------------- proceso

def procesar(fuente: dict) -> dict:
    pdf = CACHE / fuente["archivo"]
    if not pdf.exists():
        print(f"  descargando {fuente['url']}", file=sys.stderr)
        descargar(fuente["url"], pdf)
    huella = sha256(pdf)
    if huella != fuente["sha256"]:
        raise ErrorFuente(
            f"{fuente['id']}: el SHA-256 cambió ({huella}). El ICFES pudo publicar otra versión: "
            "revísala y actualiza tools/fuentes.json.")
    claves, inicio = tabla_de_claves(pdf, fuente.get("examen"))
    esperadas = fuente["preguntas"]
    rango = range(fuente.get("desde", 1), fuente.get("desde", 1) + esperadas)
    faltan = [q for q in rango if q not in claves]
    if faltan or len(claves) != esperadas:
        raise ErrorFuente(f"{fuente['id']}: se esperaban {esperadas} claves y se leyeron {len(claves)}; faltan {faltan}")
    if not afirmaciones_confiables(claves):
        if any("afirmacion" in c for c in claves.values()):
            print(f"  aviso: {fuente['id']}: afirmaciones incompletas o mal leídas; no se publican", file=sys.stderr)
        for c in claves.values():
            c.pop("afirmacion", None)
    opciones = opciones_por_pregunta(pdf, inicio, fuente.get("examen"), fuente.get("paginas_examen"))
    preguntas = []
    for q in rango:
        item = claves[q]
        ops = opciones.get(q, OPCIONES_POR_DEFECTO)
        if item["key"] not in ops:
            raise ErrorFuente(f"{fuente['id']}: la clave {item['key']} de la pregunta {q} no está entre {ops}")
        pregunta = {"n": q, "key": item["key"], "options": ops}
        if "afirmacion" in item:
            pregunta["afirmacion"] = item["afirmacion"]
        if "nivel" in item:
            pregunta["nivel"] = item["nivel"]
        preguntas.append(pregunta)
    salida = {k: fuente[k] for k in ("id", "exam", "area", "title", "edition", "year", "url") if k in fuente}
    for opcional in ("group", "legacy_id", "examen", "kind", "note"):
        if opcional in fuente:
            salida[opcional] = fuente[opcional]
    salida.update({"sha256": huella, "pages": paginas(pdf), "key_page": inicio,
                   "total_questions": len(preguntas), "questions": preguntas})
    return salida


def procesar_abierto(fuente: dict) -> dict:
    """Cuadernillos sin clave (p. ej. Comunicación Escrita): solo se verifican."""
    pdf = CACHE / fuente["archivo"]
    if not pdf.exists():
        descargar(fuente["url"], pdf)
    huella = sha256(pdf)
    if huella != fuente["sha256"]:
        raise ErrorFuente(f"{fuente['id']}: el SHA-256 cambió ({huella}).")
    salida = {k: fuente[k] for k in ("id", "exam", "group", "area", "title", "edition", "year", "url", "kind", "note") if k in fuente}
    salida.update({"sha256": huella, "pages": paginas(pdf), "total_questions": 0, "questions": []})
    return salida


def escribir_fuentes_md(config: dict, cuadernillos: list[dict]) -> None:
    filas = []
    for c in cuadernillos:
        filas.append(
            f"| {c['title']} | {c['edition']} | {c['total_questions'] or 'Abierta'} | {c['pages']} | "
            f"[PDF]({c['url']}) | `{c['sha256'][:16]}` |")
    md = f"""# Fuentes

Todos los cuadernillos son publicaciones del **Instituto Colombiano para la
Evaluación de la Educación (Icfes)**, descargados de su sitio oficial
({config['pagina_oficial']}). Este repositorio **no** incluye los PDF: la app
abre siempre la URL oficial.

Las claves de respuesta y las afirmaciones de `data/cuadernillos.json` se
transcriben de la tabla de respuestas correctas de la última página de cada
cuadernillo con `tools/extraer_claves.py`, que además comprueba que el archivo
descargado tenga exactamente el SHA-256 registrado aquí.

| Cuadernillo | Edición | Preguntas | Páginas | Enlace oficial | SHA-256 (16) |
| :--- | :--- | ---: | ---: | :--- | :--- |
{chr(10).join(filas)}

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
"""
    SALIDA_MD.parent.mkdir(parents=True, exist_ok=True)
    SALIDA_MD.write_text(md, encoding="utf-8")


def verificar(config: dict) -> int:
    errores = 0
    for fuente in config["cuadernillos"]:
        destino = CACHE / "verificar" / fuente["archivo"]
        try:
            descargar(fuente["url"], destino)
            huella = sha256(destino)
            estado = "ok" if huella == fuente["sha256"] else f"CAMBIÓ ({huella[:16]})"
        except Exception as e:  # noqa: BLE001 — se informa cada fallo y se sigue con el resto
            estado = f"ERROR: {e}"
        if estado != "ok":
            errores += 1
        print(f"{estado:<12} {fuente['id']}  {fuente['url']}")
    return 1 if errores else 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--verificar", action="store_true", help="solo comprueba que cada URL siga sirviendo el mismo PDF")
    args = parser.parse_args()
    config = json.loads(FUENTES.read_text(encoding="utf-8"))
    if args.verificar:
        return verificar(config)
    cuadernillos = []
    for fuente in config["cuadernillos"]:
        try:
            datos = procesar_abierto(fuente) if fuente.get("kind") == "abierta" else procesar(fuente)
        except ErrorFuente as e:
            print(f"ERROR {e}", file=sys.stderr)
            return 1
        cuadernillos.append(datos)
        print(f"  {datos['id']:<34} {datos['total_questions']:>3} preguntas", file=sys.stderr)
    salida = {"version": 2, "exam": config["exam"], "booklets": cuadernillos}
    SALIDA_JSON.parent.mkdir(parents=True, exist_ok=True)
    texto_json = json.dumps(salida, ensure_ascii=False, indent=2)
    SALIDA_JSON.write_text(texto_json + "\n", encoding="utf-8")
    SALIDA_JS.write_text(
        "// Generado por tools/extraer_claves.py a partir de tools/fuentes.json. No editar a mano.\n"
        f"window.CUADERNILLOS_DATA = {texto_json};\n", encoding="utf-8")
    escribir_fuentes_md(config, cuadernillos)
    return 0


if __name__ == "__main__":
    sys.exit(main())
