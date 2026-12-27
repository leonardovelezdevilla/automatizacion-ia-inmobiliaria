const test = require('node:test');
const assert = require('node:assert/strict');
const L = require('../01-bot-leads/Logica.js');

const CATALOGO = [
  { proyecto: 'Bosque Alto', ubicacion: 'Cieneguilla', area_m2: 1000, precio_desde: 45000, inicial_pct: 0.2, cuotas_max: 36 },
  { proyecto: 'Valle Verde', ubicacion: 'Antioquía', area_m2: 800, precio_desde: 32000, inicial_pct: 0.15, cuotas_max: 48 }
];

test('normalizarCelular acepta formatos peruanos y rechaza fijos', () => {
  assert.equal(L.normalizarCelular('987 654 321'), '51987654321');
  assert.equal(L.normalizarCelular('+51 987-654-321'), '51987654321');
  assert.equal(L.normalizarCelular('51987654321'), '51987654321');
  assert.equal(L.normalizarCelular('01 4567890'), '');
  assert.equal(L.normalizarCelular(''), '');
  assert.equal(L.normalizarCelular(null), '');
});

test('extraerMonto entiende mil, k y dólares', () => {
  assert.equal(L.extraerMonto('S/ 45 mil'), 45000);
  assert.equal(L.extraerMonto('40000 soles'), 40000);
  assert.equal(L.extraerMonto('12k'), 12000);
  assert.equal(L.extraerMonto('45,000'), 45000);
  assert.equal(L.extraerMonto('$10 mil'), 37500);
  assert.equal(L.extraerMonto('no sé todavía'), null);
  assert.equal(L.extraerMonto(30000), 30000);
  assert.equal(L.extraerMonto('45.000 soles'), 45000);
  assert.equal(L.extraerMonto('45 000'), 45000);
  assert.equal(L.extraerMonto('1 millón'), 1000000);
  assert.equal(L.extraerMonto('1.5 millones'), 1500000);
  assert.equal(L.extraerMonto('entre 40 y 50 mil'), 50000);
  assert.equal(L.extraerMonto('de 40 mil a 50 mil'), 50000);
  assert.equal(L.extraerMonto('40 mil en 2 meses'), 40000);
  assert.equal(L.extraerMonto('US$ 12,500.50'), 46877);
});

test('requiereHumano detecta temas sensibles', () => {
  assert.equal(L.requiereHumano('¿Me hacen un descuento?'), true);
  assert.equal(L.requiereHumano('Quiero hablar con una persona'), true);
  assert.equal(L.requiereHumano('Ya pagué y quiero mi devolución'), true);
  assert.equal(L.requiereHumano('¿Cuánto cuesta el lote?'), false);
  assert.equal(L.requiereHumano('¿Cuándo se firma el contrato?'), true);
  assert.equal(L.requiereHumano('Quiero hablar con un asesor'), true);
  // «confirmar» contiene «firma»: antes se derivaba sin motivo
  assert.equal(L.requiereHumano('¿Me confirmas la visita del sábado?'), false);
  assert.equal(L.requiereHumano('Afirmativo'), false);
});

test('puntuarLead suma por presupuesto, plazo, contacto y visita', () => {
  assert.equal(L.puntuarLead({}, 32000), 0);
  const completo = { nombre: 'Ana', celular: '987654321', presupuesto: '40 mil', plazo_meses: 2, quiere_visita: true };
  assert.equal(L.puntuarLead(completo, 32000), 100);
  const solo_inicial = { presupuesto: '8 mil', plazo_meses: 5 };
  assert.equal(L.puntuarLead(solo_inicial, 32000), 15 + 15);
  assert.equal(L.puntuarLead({ celular: '123' }, 32000), 0, 'celular inválido no suma');
});

test('temperatura por umbrales', () => {
  assert.equal(L.temperatura(85), 'caliente');
  assert.equal(L.temperatura(70), 'caliente');
  assert.equal(L.temperatura(40), 'tibio');
  assert.equal(L.temperatura(39), 'frío');
});

test('fusionarLead no borra datos conocidos con vacíos', () => {
  const r = L.fusionarLead({ nombre: 'Ana', celular: '51987654321' }, { nombre: null, celular: '', presupuesto: '40 mil' });
  assert.deepEqual(r, { nombre: 'Ana', celular: '51987654321', presupuesto: '40 mil' });
});

test('siguienteEtapa avanza y nunca retrocede', () => {
  assert.equal(L.siguienteEtapa('nuevo', {}, false), 'en_conversacion');
  const calificado = { nombre: 'Ana', celular: '987654321', presupuesto: '40 mil' };
  assert.equal(L.siguienteEtapa('en_conversacion', calificado, false), 'calificado');
  assert.equal(L.siguienteEtapa('calificado', { ...calificado, quiere_visita: true, fecha_visita: 'sábado' }, false), 'visita_agendada');
  assert.equal(L.siguienteEtapa('visita_agendada', {}, false), 'visita_agendada', 'no retrocede');
  assert.equal(L.siguienteEtapa('calificado', calificado, true), 'derivado_a_humano');
  assert.equal(L.siguienteEtapa('derivado_a_humano', calificado, false), 'derivado_a_humano');
});

test('modo demo responde con el catálogo y deriva lo sensible', () => {
  const precios = L.respuestaModoDemo('¿cuánto cuesta?', CATALOGO);
  assert.match(precios, /Bosque Alto/);
  assert.match(precios, /S\/ 45,000/);
  assert.match(L.respuestaModoDemo('¿tienen financiamiento?', CATALOGO), /20 %/);
  assert.match(L.respuestaModoDemo('quiero un descuento', CATALOGO), /asesor/);
  assert.match(L.respuestaModoDemo('hola', CATALOGO), /asistente virtual/);
});
