import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { calificar, desglose, esRespuestaValida } from '../assets/js/calificar.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const datosPath = path.resolve(__dirname, '../data/cuadernillos.json');
const datos = JSON.parse(fs.readFileSync(datosPath, 'utf8'));
const porId = new Map(datos.booklets.map((b) => [b.id, b]));

describe('esRespuestaValida', () => {
  it('acepta H en la pregunta 1 y rechaza D en la pregunta 6 de Inglés 2024 Examen 1', () => {
    const ingles1 = porId.get('ingles_2024_examen_1');
    assert.ok(ingles1);
    assert.equal(esRespuestaValida(ingles1, 1, 'H'), true);
    assert.equal(esRespuestaValida(ingles1, 1, 'A'), true);
    assert.equal(esRespuestaValida(ingles1, 6, 'C'), true);
    assert.equal(esRespuestaValida(ingles1, 6, 'D'), false);
    assert.equal(esRespuestaValida(ingles1, 6, 'H'), false);
  });

  it('rechaza valores fuera de rango, minúsculas y entradas nulas', () => {
    const ingles1 = porId.get('ingles_2024_examen_1');
    assert.equal(esRespuestaValida(ingles1, 1, 'a'), false);
    assert.equal(esRespuestaValida(ingles1, 1, 'I'), false);
    assert.equal(esRespuestaValida(ingles1, 1, ''), false);
    assert.equal(esRespuestaValida(ingles1, 0, 'A'), false);
    assert.equal(esRespuestaValida(ingles1, 99, 'A'), false);
    assert.equal(esRespuestaValida(null, 1, 'A'), false);
  });
});

describe('calificar', () => {
  it('califica la pregunta 8 de lectura_critica_2026_sep con A como correcta', () => {
    const sep = porId.get('lectura_critica_2026_sep');
    const feb = porId.get('lectura_critica_2026_feb');
    assert.ok(sep);
    assert.ok(feb);

    const resSep = calificar(sep, { 8: 'A' });
    const q8Sep = resSep.detalle.find((d) => d.n === 8);
    assert.equal(q8Sep.estado, 'correcta');
    assert.equal(q8Sep.respuesta, 'A');
    assert.equal(q8Sep.clave, 'A');
    assert.equal(resSep.correctas, 1);
    assert.equal(resSep.omitidas, sep.total_questions - 1);
    assert.equal(resSep.porcentaje, Math.round((1 / sep.total_questions) * 100));

    const resFeb = calificar(feb, { 8: 'A' });
    const q8Feb = resFeb.detalle.find((d) => d.n === 8);
    assert.equal(q8Feb.estado, 'incorrecta');
    assert.equal(q8Feb.clave, 'B');
  });

  it('devuelve porcentaje 0 cuando el cuadernillo no tiene preguntas', () => {
    const res = calificar({ id: 'abierto', questions: [] }, { 1: 'A' });
    assert.deepEqual(res, {
      total: 0,
      correctas: 0,
      incorrectas: 0,
      omitidas: 0,
      porcentaje: 0,
      detalle: [],
    });
  });

  it('descarta respuestas que no pertenecen a las opciones de la pregunta', () => {
    const ingles1 = porId.get('ingles_2024_examen_1');
    const res = calificar(ingles1, { 6: 'D', 1: 'B' });
    const q1 = res.detalle.find((d) => d.n === 1);
    const q6 = res.detalle.find((d) => d.n === 6);
    assert.equal(q1.estado, 'correcta');
    assert.equal(q6.respuesta, null);
    assert.equal(q6.estado, 'omitida');
  });

  it('redondea el porcentaje a entero y suma correctamente todas las categorías', () => {
    const ingles1 = porId.get('ingles_2024_examen_1');
    const respuestas = {};
    for (let i = 0; i < 13; i += 1) {
      respuestas[ingles1.questions[i].n] = ingles1.questions[i].key;
    }
    respuestas[ingles1.questions[13].n] = ingles1.questions[13].key === 'A' ? 'B' : 'A';

    const res = calificar(ingles1, respuestas);
    assert.equal(res.total, 25);
    assert.equal(res.correctas, 13);
    assert.equal(res.incorrectas, 1);
    assert.equal(res.omitidas, 11);
    assert.equal(res.porcentaje, 52);
  });
});

describe('desglose', () => {
  it('agrupa por afirmación en Ciencias Naturales 2026 sumando 50 preguntas', () => {
    const ciencias = porId.get('ciencias_naturales_2026');
    assert.ok(ciencias);

    const respuestas = {};
    ciencias.questions.forEach((q, idx) => {
      if (idx % 2 === 0) respuestas[q.n] = q.key;
    });

    const resultado = calificar(ciencias, respuestas);
    const grupos = desglose(resultado.detalle, 'afirmacion');

    assert.ok(grupos.length > 0);
    const totalPreguntas = grupos.reduce((acc, g) => acc + g.total, 0);
    const totalCorrectas = grupos.reduce((acc, g) => acc + g.correctas, 0);
    assert.equal(totalPreguntas, 50);
    assert.equal(totalCorrectas, 25);
    assert.equal(grupos[0].grupo, ciencias.questions[0].afirmacion);
  });

  it('agrupa por nivel MCER en Inglés en orden de primera aparición', () => {
    const ingles1 = porId.get('ingles_2024_examen_1');
    const resultado = calificar(ingles1, { 1: ingles1.questions[0].key });
    const grupos = desglose(resultado.detalle, 'nivel');

    assert.deepEqual(
      grupos.map((g) => g.grupo),
      ['Pre A1', 'A1', 'A2', 'B1']
    );
    assert.equal(grupos.reduce((acc, g) => acc + g.total, 0), 25);
    assert.equal(grupos[0].correctas, 1);
  });

  it('devuelve arreglo vacío cuando el cuadernillo no trae el campo pedido', () => {
    const mates = porId.get('matematicas_2026');
    const resultado = calificar(mates, {});
    assert.deepEqual(desglose(resultado.detalle, 'afirmacion'), []);
    assert.deepEqual(desglose(resultado.detalle, 'nivel'), []);
  });
});
