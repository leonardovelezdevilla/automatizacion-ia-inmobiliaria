const test = require('node:test');
const assert = require('node:assert/strict');
const { cargarBot } = require('./simulador-apps-script.js');

const vacio = { nombre: null, celular: null, presupuesto: null, plazo_meses: null, proyecto_interes: null, quiere_visita: null, fecha_visita: null };
const turno = (respuesta, datos, derivar = false, motivo = null) =>
  ({ respuesta, derivar_a_humano: derivar, motivo_derivacion: motivo, datos: { ...vacio, ...datos } });

test('conversación completa con IA: del primer mensaje a la visita agendada', () => {
  const bot = cargarBot({
    propiedades: { ANTHROPIC_API_KEY: 'clave-de-prueba' },
    respuestasClaude: [
      turno('Tenemos lotes desde S/ 32,000. ¿Qué presupuesto manejas?', {}),
      turno('¡Genial, Ana! ¿Me dejas tu celular?', { nombre: 'Ana', presupuesto: '40 mil', plazo_meses: 2, proyecto_interes: 'Valle Verde' }),
      turno('Gracias. ¿Te gustaría visitar el lote?', { celular: '987 654 321' }),
      turno('Listo, te espero el sábado 20.', { quiere_visita: true, fecha_visita: 'sábado 20' })
    ]
  });
  const id = 'web-abc';
  let r = bot.ctx.mensajeDesdeChatWeb('abc', '¿Cuánto cuestan los lotes?');
  assert.equal(r.lead.etapa, 'en_conversacion');
  r = bot.ctx.mensajeDesdeChatWeb('abc', 'Soy Ana, tengo 40 mil y quiero comprar en 2 meses');
  r = bot.ctx.mensajeDesdeChatWeb('abc', '987 654 321');
  assert.equal(r.lead.etapa, 'calificado');
  assert.equal(r.lead.celular, '51987654321');
  r = bot.ctx.mensajeDesdeChatWeb('abc', 'Sí, el sábado 20');
  assert.equal(r.lead.etapa, 'visita_agendada');
  assert.equal(r.lead.puntaje, 100);
  assert.equal(r.lead.temperatura, 'caliente');

  // CRM: un solo lead (se actualiza, no se duplica) y 8 mensajes guardados
  assert.equal(bot.hojas.Leads.filas.length, 2);
  assert.equal(bot.hojas.Conversaciones.filas.length, 1 + 8);
  // La IA recibe el historial y el catálogo vigente
  const ultima = bot.llamadasClaude.at(-1);
  assert.equal(ultima.messages.length, 7);
  assert.match(ultima.system, /Bosque Alto/);
  assert.equal(ultima.output_config.format.type, 'json_schema');
  // Ventas recibe aviso al calentarse y al agendar
  assert.ok(bot.correos.some((c) => /caliente/.test(c.asunto)));
  assert.ok(bot.correos.some((c) => /visita_agendada/.test(c.asunto)));
  assert.equal(id, 'web-abc');
});

test('un descuento se deriva aunque la IA no lo marque', () => {
  const bot = cargarBot({
    propiedades: { ANTHROPIC_API_KEY: 'clave-de-prueba' },
    respuestasClaude: [turno('Déjame consultarlo.', {}, false)]
  });
  const r = bot.ctx.mensajeDesdeChatWeb('x', '¿Me hacen descuento si pago al contado?');
  assert.equal(r.derivado, true);
  assert.equal(r.lead.etapa, 'derivado_a_humano');
  assert.equal(bot.hojas.Derivaciones.filas.length, 2);
  assert.match(bot.hojas.Derivaciones.filas[1][2], /regla/);
});

test('sin clave de API funciona en modo demo', () => {
  const bot = cargarBot();
  const r = bot.ctx.mensajeDesdeChatWeb('d', '¿Cuánto cuesta?');
  assert.match(r.respuesta, /Río Claro/);
  assert.equal(bot.llamadasClaude.length, 0);
});

test('webhook de WhatsApp: guarda el lead con el celular del remitente', () => {
  const bot = cargarBot({
    propiedades: { ANTHROPIC_API_KEY: 'k', WA_TOKEN: 't', WA_PHONE_NUMBER_ID: '123' },
    respuestasClaude: [turno('¡Hola Luis! ¿Qué presupuesto tienes?', {})]
  });
  const cuerpo = { entry: [{ changes: [{ value: {
    contacts: [{ profile: { name: 'Luis' } }],
    messages: [{ from: '51912345678', type: 'text', text: { body: 'Hola, vi su anuncio' } }]
  } }] }] };
  bot.ctx.doPost({ postData: { contents: JSON.stringify(cuerpo) } });
  const fila = bot.hojas.Leads.filas[1];
  assert.equal(fila[2], 'Luis');
  assert.equal(fila[3], '51912345678');
  // 1 llamada a Claude + 1 envío a WhatsApp
  assert.equal(bot.llamadasClaude.length, 2);
  assert.equal(bot.llamadasClaude[1].to, '51912345678');
});

test('verificación del webhook de WhatsApp', () => {
  const bot = cargarBot({ propiedades: { WA_VERIFY_TOKEN: 'secreto' } });
  const ok = bot.ctx.doGet({ parameter: { 'hub.mode': 'subscribe', 'hub.verify_token': 'secreto', 'hub.challenge': '42' } });
  assert.equal(ok, '42');
  const mal = bot.ctx.doGet({ parameter: { 'hub.mode': 'subscribe', 'hub.verify_token': 'otro', 'hub.challenge': '42' } });
  assert.notEqual(mal, '42');
});

const mensajeWa = (id, body) => ({ postData: { contents: JSON.stringify({ entry: [{ changes: [{ value: {
  contacts: [{ profile: { name: 'Luis' } }],
  messages: [{ id, from: '51912345678', type: 'text', text: { body } }]
} }] }] }) } });

test('WhatsApp: el segundo mensaje recuerda el primero y no duplica el lead', () => {
  const bot = cargarBot({
    propiedades: { ANTHROPIC_API_KEY: 'k' },
    respuestasClaude: [turno('Hola, ¿qué presupuesto tienes?', {}), turno('Perfecto.', { presupuesto: '40 mil' })]
  });
  bot.ctx.doPost(mensajeWa('m1', 'Hola'));
  bot.ctx.doPost(mensajeWa('m2', '40 mil'));
  assert.equal(bot.hojas.Leads.filas.length, 2);
  assert.equal(bot.llamadasClaude[1].messages.length, 3);
});

test('WhatsApp: un mensaje reenviado por Meta se atiende una sola vez', () => {
  const bot = cargarBot({ propiedades: { ANTHROPIC_API_KEY: 'k' }, respuestasClaude: [turno('Hola', {}), turno('Hola', {})] });
  bot.ctx.doPost(mensajeWa('m1', 'Hola'));
  bot.ctx.doPost(mensajeWa('m1', 'Hola'));
  assert.equal(bot.llamadasClaude.length, 1);
});

test('un mensaje con forma de fórmula se guarda como texto', () => {
  const bot = cargarBot();
  bot.ctx.mensajeDesdeChatWeb('f', '=IMPORTXML("https://ejemplo.com","//a")');
  assert.match(bot.hojas.Conversaciones.filas[1][3], /^=IMPORTXML/);
});
