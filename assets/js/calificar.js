/**
 * Lógica pura de validación, calificación y desglose de cuadernillos Saber 11.
 * Sin dependencias del DOM ni del navegador.
 */

/**
 * Busca una pregunta dentro del cuadernillo por su número `n`.
 * @param {object} booklet
 * @param {number|string} n
 * @returns {object|null}
 */
function buscarPregunta(booklet, n) {
  if (!booklet || !Array.isArray(booklet.questions)) return null;
  if (n === null || n === undefined || n === '' || typeof n === 'boolean') return null;
  const numero = Number(n);
  if (!Number.isInteger(numero)) return null;
  return booklet.questions.find((q) => q && q.n === numero) || null;
}

/**
 * Comprueba si `letra` está dentro de las opciones válidas de la pregunta `n`.
 * @param {object} booklet
 * @param {number|string} n
 * @param {string} letra
 * @returns {boolean}
 */
export function esRespuestaValida(booklet, n, letra) {
  if (typeof letra !== 'string' || letra.length === 0) return false;
  const pregunta = buscarPregunta(booklet, n);
  if (!pregunta || !Array.isArray(pregunta.options)) return false;
  return pregunta.options.includes(letra);
}

/**
 * Califica las respuestas de un estudiante frente a las claves oficiales del cuadernillo.
 * No calcula puntajes globales ni niveles de desempeño del Icfes.
 * @param {object} booklet
 * @param {Record<string|number, string>} [respuestas]
 * @returns {{
 *   total: number,
 *   correctas: number,
 *   incorrectas: number,
 *   omitidas: number,
 *   porcentaje: number,
 *   detalle: Array<{ n: number, respuesta: string|null, clave: string, estado: 'correcta'|'incorrecta'|'omitida', afirmacion?: string, nivel?: string }>
 * }}
 */
export function calificar(booklet, respuestas = {}) {
  const preguntas = booklet && Array.isArray(booklet.questions) ? booklet.questions : [];
  const mapaRespuestas = respuestas && typeof respuestas === 'object' ? respuestas : {};
  const total = preguntas.length;

  let correctas = 0;
  let incorrectas = 0;
  let omitidas = 0;
  const detalle = [];

  for (const pregunta of preguntas) {
    const claveNum = String(pregunta.n);
    const cruda = Object.hasOwn(mapaRespuestas, claveNum) ? mapaRespuestas[claveNum] : undefined;
    const valida =
      typeof cruda === 'string' &&
      Array.isArray(pregunta.options) &&
      pregunta.options.includes(cruda);
    const respuesta = valida ? cruda : null;

    let estado;
    if (respuesta === null) {
      estado = 'omitida';
      omitidas += 1;
    } else if (respuesta === pregunta.key) {
      estado = 'correcta';
      correctas += 1;
    } else {
      estado = 'incorrecta';
      incorrectas += 1;
    }

    const entrada = {
      n: pregunta.n,
      respuesta,
      clave: pregunta.key,
      estado,
    };

    if (typeof pregunta.afirmacion === 'string' && pregunta.afirmacion.length > 0) {
      entrada.afirmacion = pregunta.afirmacion;
    }
    if (typeof pregunta.nivel === 'string' && pregunta.nivel.length > 0) {
      entrada.nivel = pregunta.nivel;
    }

    detalle.push(entrada);
  }

  const porcentaje = total > 0 ? Math.round((correctas / total) * 100) : 0;

  return {
    total,
    correctas,
    incorrectas,
    omitidas,
    porcentaje,
    detalle,
  };
}

/**
 * Agrupa el detalle de calificación por `'afirmacion'` o `'nivel'`
 * respetando el orden de primera aparición en el cuadernillo.
 * @param {Array<object>} detalle
 * @param {'afirmacion'|'nivel'} campo
 * @returns {Array<{ grupo: string, total: number, correctas: number }>}
 */
export function desglose(detalle, campo) {
  if (!Array.isArray(detalle) || (campo !== 'afirmacion' && campo !== 'nivel')) {
    return [];
  }

  const grupos = new Map();

  for (const item of detalle) {
    if (!item || !Object.hasOwn(item, campo)) continue;
    const valor = item[campo];
    if (typeof valor !== 'string' || valor.trim().length === 0) continue;

    let acumulado = grupos.get(valor);
    if (!acumulado) {
      acumulado = { grupo: valor, total: 0, correctas: 0 };
      grupos.set(valor, acumulado);
    }

    acumulado.total += 1;
    if (item.estado === 'correcta') {
      acumulado.correctas += 1;
    }
  }

  return Array.from(grupos.values());
}
