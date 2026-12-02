import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  cargarEstado,
  guardarEstado,
  cargarUltimo,
  guardarUltimo,
  cargarTema,
  guardarTema,
  migrarLegado,
  estadoVacio,
} from '../assets/js/almacen.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const datosPath = path.resolve(__dirname, '../data/cuadernillos.json');
const datos = JSON.parse(fs.readFileSync(datosPath, 'utf8'));

class MemoriaStorage {
  constructor(inicial = {}) {
    this.mapa = new Map(Object.entries(inicial));
  }
  getItem(clave) {
    return this.mapa.has(clave) ? this.mapa.get(clave) : null;
  }
  setItem(clave, valor) {
    this.mapa.set(clave, String(valor));
  }
  removeItem(clave) {
    this.mapa.delete(clave);
  }
}

class StorageFallido {
  getItem() {
    throw new Error('Acceso denegado');
  }
  setItem() {
    throw new Error('Cuota excedida');
  }
  removeItem() {
    throw new Error('Acceso denegado');
  }
}

describe('almacen v2', () => {
  it('guarda y carga el estado con la clave saber11:v2:<id>', () => {
    const storage = new MemoriaStorage();
    const ok = guardarEstado(storage, 'matematicas_2026', {
      respuestas: { 1: 'A', 2: 'C' },
      marcadas: { 2: true },
      segundos: 125,
      actualizado: 1700000000000,
    });

    assert.equal(ok, true);
    const crudo = JSON.parse(storage.getItem('saber11:v2:matematicas_2026'));
    assert.deepEqual(crudo, {
      respuestas: { 1: 'A', 2: 'C' },
      marcadas: { 2: true },
      segundos: 125,
      actualizado: 1700000000000,
    });

    const cargado = cargarEstado(storage, 'matematicas_2026');
    assert.deepEqual(cargado, crudo);
  });

  it('devuelve estado vacío ante JSON corrupto o tipos inválidos sin lanzar error', () => {
    const storage = new MemoriaStorage({
      'saber11:v2:roto': '{no es json',
      'saber11:v2:nulo': 'null',
      'saber11:v2:lista': '[1, 2, 3]',
    });

    assert.deepEqual(cargarEstado(storage, 'inexistente'), estadoVacio());
    assert.deepEqual(cargarEstado(storage, 'roto'), estadoVacio());
    assert.deepEqual(cargarEstado(storage, 'nulo'), estadoVacio());
    assert.deepEqual(cargarEstado(storage, 'lista'), estadoVacio());
  });

  it('no lanza errores cuando Storage falla al leer o escribir', () => {
    const roto = new StorageFallido();
    assert.deepEqual(cargarEstado(roto, 'matematicas_2026'), estadoVacio());
    assert.equal(guardarEstado(roto, 'matematicas_2026', { respuestas: { 1: 'A' } }), false);
    assert.equal(cargarUltimo(roto), null);
    assert.equal(guardarUltimo(roto, 'matematicas_2026'), false);
    assert.equal(cargarTema(roto), 'system');
    assert.equal(guardarTema(roto, 'dark'), false);
    assert.deepEqual(migrarLegado(roto, datos.booklets), { migrados: [], ultimo: null });
  });

  it('guarda y recupera la última elección de cuadernillo y el tema', () => {
    const storage = new MemoriaStorage();
    assert.equal(guardarUltimo(storage, 'lectura_critica_2026_sep'), true);
    assert.equal(cargarUltimo(storage), 'lectura_critica_2026_sep');

    assert.equal(cargarTema(storage), 'system');
    assert.equal(guardarTema(storage, 'dark'), true);
    assert.equal(cargarTema(storage), 'dark');
    assert.equal(guardarTema(storage, 'invalido'), false);
  });
});

describe('migrarLegado', () => {
  it('migra saber11_state_ingles a ingles_2024_examen_2 descartando opciones inválidas', () => {
    const legado = {
      bookletId: 'ingles',
      userAnswers: {
        1: 'H',
        6: 'D',
        12: 'B',
        99: 'A',
      },
      flaggedQuestions: {
        1: true,
        6: false,
        99: true,
      },
      timerSeconds: 312,
      timestamp: 1750000000000,
    };

    const storage = new MemoriaStorage({
      saber11_state_ingles: JSON.stringify(legado),
      saber11_last_booklet: 'ingles',
    });

    const resumen = migrarLegado(storage, datos.booklets);
    assert.deepEqual(resumen.migrados, ['ingles_2024_examen_2']);
    assert.equal(resumen.ultimo, 'ingles_2024_examen_2');

    const migrado = cargarEstado(storage, 'ingles_2024_examen_2');
    assert.deepEqual(migrado, {
      respuestas: { 1: 'H', 12: 'B' },
      marcadas: { 1: true },
      segundos: 312,
      actualizado: 1750000000000,
    });

    assert.equal(storage.getItem('saber11_state_ingles'), null);
    assert.equal(storage.getItem('saber11_last_booklet'), null);
    assert.equal(cargarUltimo(storage), 'ingles_2024_examen_2');
  });

  it('selecciona el cuadernillo migrado si había estado legado sin saber11_last_booklet', () => {
    const storage = new MemoriaStorage({
      saber11_state_ingles: JSON.stringify({
        bookletId: 'ingles',
        userAnswers: { 1: 'C', 3: 'F' },
        flaggedQuestions: {},
        timerSeconds: 45,
        timestamp: 1750000000000,
      }),
    });

    const resumen = migrarLegado(storage, datos.booklets);
    assert.deepEqual(resumen.migrados, ['ingles_2024_examen_2']);
    assert.equal(cargarUltimo(storage), 'ingles_2024_examen_2');
  });

  it('no pisa un estado v2 existente y borra la clave vieja', () => {
    const existente = {
      respuestas: { 1: 'A' },
      marcadas: { 2: true },
      segundos: 90,
      actualizado: 1760000000000,
    };

    const storage = new MemoriaStorage({
      'saber11:v2:ingles_2024_examen_2': JSON.stringify(existente),
      'saber11:v2:ultimo': 'lectura_critica_2026_sep',
      saber11_state_ingles: JSON.stringify({
        bookletId: 'ingles',
        userAnswers: { 1: 'E' },
        flaggedQuestions: {},
        timerSeconds: 10,
        timestamp: 1700000000000,
      }),
      saber11_last_booklet: 'ingles',
    });

    migrarLegado(storage, datos.booklets);
    assert.deepEqual(cargarEstado(storage, 'ingles_2024_examen_2'), existente);
    assert.equal(cargarUltimo(storage), 'lectura_critica_2026_sep');
    assert.equal(storage.getItem('saber11_state_ingles'), null);
    assert.equal(storage.getItem('saber11_last_booklet'), null);
  });

  it('ignora JSON corrupto en claves viejas sin lanzar error', () => {
    const storage = new MemoriaStorage({
      saber11_state_ingles: '{corrupto',
      saber11_last_booklet: 'ingles',
    });

    const resumen = migrarLegado(storage, datos.booklets);
    assert.deepEqual(resumen.migrados, []);
    assert.deepEqual(cargarEstado(storage, 'ingles_2024_examen_2'), estadoVacio());
    assert.equal(storage.getItem('saber11_state_ingles'), null);
  });
});
