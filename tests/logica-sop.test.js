const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const S = require('../02-generador-sop/LogicaSop.js');

const ejemplo = () => JSON.parse(fs.readFileSync(path.join(__dirname, '../02-generador-sop/ejemplo/sop.json'), 'utf8'));

test('el SOP de ejemplo es válido', () => {
  assert.deepEqual(S.validarSop(ejemplo()), []);
});

test('validarSop detecta numeración, responsables y oportunidades inválidas', () => {
  const sop = ejemplo();
  sop.pasos[1].numero = 7;
  sop.pasos[2].responsable = '';
  sop.oportunidades_automatizacion.push({ paso: 99, propuesta: 'x', ahorro_minutos: 1, riesgo: 'bajo' });
  const p = S.validarSop(sop);
  assert.equal(p.length, 3);
  assert.deepEqual(S.validarSop({ titulo: 'x', objetivo: 'y', pasos: [] }), ['No hay pasos.']);
  assert.deepEqual(S.validarSop(null), ['El SOP no es un objeto.']);
});

test('resumirTiempos calcula duración, ahorro y horas al mes', () => {
  const t = S.resumirTiempos(ejemplo());
  assert.equal(t.minutos_por_ejecucion, 90);
  assert.equal(t.ahorro_minutos_por_ejecucion, 65);
  assert.equal(t.porcentaje_ahorro, 72);
  assert.equal(t.horas_ahorradas_al_mes, 4.3);
});

test('el ahorro nunca supera la duración', () => {
  const t = S.resumirTiempos({ pasos: [{ minutos_estimados: 10 }], oportunidades_automatizacion: [{ ahorro_minutos: 50 }], veces_por_mes: 1 });
  assert.equal(t.porcentaje_ahorro, 100);
});

test('sopAMarkdown incluye tabla, controles humanos y preguntas', () => {
  const md = S.sopAMarkdown(ejemplo());
  assert.match(md, /^# Distribución semanal/);
  assert.match(md, /\| 5 \| Separar los leads .* \| Sí \|/);
  assert.match(md, /- \[ \] ¿Qué criterio/);
  assert.match(md, /4\.3 h al mes/);
});
