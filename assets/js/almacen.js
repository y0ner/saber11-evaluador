/**
 * Persistencia pura en Storage (localStorage o compatible en memoria).
 * Nunca lanza excepciones si Storage falla o contiene JSON corrupto.
 */

import { esRespuestaValida } from './calificar.js';

export const PREFIJO_ESTADO = 'saber11:v2:';
export const CLAVE_ULTIMO = 'saber11:v2:ultimo';
export const CLAVE_TEMA = 'saber11:v2:tema';

const PREFIJO_LEGADO = 'saber11_state_';
const CLAVE_ULTIMO_LEGADO = 'saber11_last_booklet';

/**
 * Crea un estado vacío normalizado.
 * @returns {{ respuestas: Record<string, string>, marcadas: Record<string, boolean>, segundos: number, actualizado: number }}
 */
export function estadoVacio() {
  return {
    respuestas: {},
    marcadas: {},
    segundos: 0,
    actualizado: 0,
  };
}

function claveEstado(id) {
  return `${PREFIJO_ESTADO}${id}`;
}

function esObjetoPlano(valor) {
  return Boolean(valor) && typeof valor === 'object' && !Array.isArray(valor);
}

function normalizarRespuestas(crudo) {
  const salida = {};
  if (!esObjetoPlano(crudo)) return salida;
  for (const [k, v] of Object.entries(crudo)) {
    if (typeof v === 'string' && v.length > 0) {
      salida[String(k)] = v;
    }
  }
  return salida;
}

function normalizarMarcadas(crudo) {
  const salida = {};
  if (!esObjetoPlano(crudo)) return salida;
  for (const [k, v] of Object.entries(crudo)) {
    if (v === true) {
      salida[String(k)] = true;
    }
  }
  return salida;
}

function normalizarSegundos(valor) {
  if (typeof valor === 'boolean' || valor === null || valor === undefined || valor === '') return 0;
  const num = Number(valor);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.floor(num);
}

function normalizarActualizado(valor, porDefecto = 0) {
  if (typeof valor === 'boolean' || valor === null || valor === undefined || valor === '') return porDefecto;
  const num = Number(valor);
  if (!Number.isFinite(num) || num < 0) return porDefecto;
  return Math.floor(num);
}

function normalizarEstado(crudo) {
  if (!esObjetoPlano(crudo)) return estadoVacio();
  return {
    respuestas: normalizarRespuestas(crudo.respuestas),
    marcadas: normalizarMarcadas(crudo.marcadas),
    segundos: normalizarSegundos(crudo.segundos),
    actualizado: normalizarActualizado(crudo.actualizado, 0),
  };
}

function leerSeguro(storage, clave) {
  if (!storage || typeof storage.getItem !== 'function') return null;
  try {
    return storage.getItem(clave);
  } catch {
    return null;
  }
}

function escribirSeguro(storage, clave, valor) {
  if (!storage || typeof storage.setItem !== 'function') return false;
  try {
    storage.setItem(clave, valor);
    return true;
  } catch {
    return false;
  }
}

function borrarSeguro(storage, clave) {
  if (!storage || typeof storage.removeItem !== 'function') return false;
  try {
    storage.removeItem(clave);
    return true;
  } catch {
    return false;
  }
}

/**
 * Carga el estado v2 guardado para un cuadernillo.
 * Si no existe, es corrupto o Storage falla, devuelve un estado vacío.
 * @param {Storage} storage
 * @param {string} id
 */
export function cargarEstado(storage, id) {
  if (!id || typeof id !== 'string') return estadoVacio();
  const bruto = leerSeguro(storage, claveEstado(id));
  if (!bruto) return estadoVacio();

  try {
    const analizado = JSON.parse(bruto);
    return normalizarEstado(analizado);
  } catch {
    return estadoVacio();
  }
}

/**
 * Guarda el estado v2 de un cuadernillo en Storage.
 * Devuelve `true` si se escribió correctamente, `false` en caso contrario.
 * @param {Storage} storage
 * @param {string} id
 * @param {object} estado
 * @returns {boolean}
 */
export function guardarEstado(storage, id, estado) {
  if (!id || typeof id !== 'string') return false;
  const datos = esObjetoPlano(estado) ? estado : {};
  const carga = {
    respuestas: normalizarRespuestas(datos.respuestas),
    marcadas: normalizarMarcadas(datos.marcadas),
    segundos: normalizarSegundos(datos.segundos),
    actualizado: normalizarActualizado(datos.actualizado, Date.now()),
  };

  try {
    return escribirSeguro(storage, claveEstado(id), JSON.stringify(carga));
  } catch {
    return false;
  }
}

/**
 * Lee el último cuadernillo seleccionado.
 * @param {Storage} storage
 * @returns {string|null}
 */
export function cargarUltimo(storage) {
  const valor = leerSeguro(storage, CLAVE_ULTIMO);
  return typeof valor === 'string' && valor.length > 0 ? valor : null;
}

/**
 * Guarda el identificador del último cuadernillo seleccionado.
 * @param {Storage} storage
 * @param {string} id
 * @returns {boolean}
 */
export function guardarUltimo(storage, id) {
  if (!id || typeof id !== 'string') return false;
  return escribirSeguro(storage, CLAVE_ULTIMO, id);
}

/**
 * Lee la preferencia de tema (`light`, `dark` o `system`).
 * @param {Storage} storage
 * @returns {'light'|'dark'|'system'}
 */
export function cargarTema(storage) {
  const valor = leerSeguro(storage, CLAVE_TEMA);
  if (valor === 'light' || valor === 'dark' || valor === 'system') return valor;
  return 'system';
}

/**
 * Guarda la preferencia de tema.
 * @param {Storage} storage
 * @param {'light'|'dark'|'system'} tema
 * @returns {boolean}
 */
export function guardarTema(storage, tema) {
  if (tema !== 'light' && tema !== 'dark' && tema !== 'system') return false;
  return escribirSeguro(storage, CLAVE_TEMA, tema);
}

/**
 * Migra estados guardados del formato v1 (`saber11_state_<legacy_id>` y `saber11_last_booklet`)
 * al formato v2 (`saber11:v2:<id>`), filtrando respuestas inválidas y sin pisar datos v2 existentes.
 * @param {Storage} storage
 * @param {Array<object>} booklets
 * @returns {{ migrados: string[], ultimo: string|null }}
 */
export function migrarLegado(storage, booklets) {
  const resultado = { migrados: [], ultimo: null };
  if (!storage || !Array.isArray(booklets)) return resultado;

  for (const booklet of booklets) {
    if (!booklet || !booklet.id || !booklet.legacy_id) continue;

    const claveVieja = `${PREFIJO_LEGADO}${booklet.legacy_id}`;
    const brutoViejo = leerSeguro(storage, claveVieja);
    if (brutoViejo === null) continue;

    const claveNueva = claveEstado(booklet.id);
    const yaExisteV2 = leerSeguro(storage, claveNueva) !== null;

    if (yaExisteV2) {
      borrarSeguro(storage, claveVieja);
      continue;
    }

    let viejo;
    try {
      viejo = JSON.parse(brutoViejo);
    } catch {
      borrarSeguro(storage, claveVieja);
      continue;
    }

    if (!esObjetoPlano(viejo)) {
      borrarSeguro(storage, claveVieja);
      continue;
    }

    const preguntasValidas = new Set(
      Array.isArray(booklet.questions) ? booklet.questions.map((q) => String(q.n)) : []
    );

    const respuestasMigradas = {};
    if (esObjetoPlano(viejo.userAnswers)) {
      for (const [n, letra] of Object.entries(viejo.userAnswers)) {
        if (esRespuestaValida(booklet, n, letra)) {
          respuestasMigradas[String(Number(n))] = letra;
        }
      }
    }

    const marcadasMigradas = {};
    if (esObjetoPlano(viejo.flaggedQuestions)) {
      for (const [n, activa] of Object.entries(viejo.flaggedQuestions)) {
        const numTexto = String(Number(n));
        if (activa === true && preguntasValidas.has(numTexto)) {
          marcadasMigradas[numTexto] = true;
        }
      }
    }

    const estadoMigrado = {
      respuestas: respuestasMigradas,
      marcadas: marcadasMigradas,
      segundos: normalizarSegundos(viejo.timerSeconds),
      actualizado: normalizarActualizado(viejo.timestamp, Date.now()),
    };

    if (guardarEstado(storage, booklet.id, estadoMigrado)) {
      borrarSeguro(storage, claveVieja);
      resultado.migrados.push(booklet.id);
    }
  }

  const ultimoViejo = leerSeguro(storage, CLAVE_ULTIMO_LEGADO);
  const ultimoActual = leerSeguro(storage, CLAVE_ULTIMO);

  if (ultimoViejo !== null) {
    if (ultimoActual === null) {
      const destino = booklets.find(
        (b) => b && (b.legacy_id === ultimoViejo || b.id === ultimoViejo)
      );
      if (destino && guardarUltimo(storage, destino.id)) {
        resultado.ultimo = destino.id;
      }
    }
    borrarSeguro(storage, CLAVE_ULTIMO_LEGADO);
  } else if (ultimoActual === null && resultado.migrados.length > 0) {
    // Si existía un estado legado sin `saber11_last_booklet`, selecciona el cuadernillo migrado.
    if (guardarUltimo(storage, resultado.migrados[0])) {
      resultado.ultimo = resultado.migrados[0];
    }
  }

  return resultado;
}
