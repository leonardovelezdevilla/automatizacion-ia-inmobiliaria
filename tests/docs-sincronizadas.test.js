const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { archivos } = require('../scripts/generar-docs.js');

test('la base de conocimiento coincide con el código (correr: npm run docs)', () => {
  for (const [rel, esperado] of Object.entries(archivos())) {
    const actual = fs.readFileSync(path.join(__dirname, '..', rel), 'utf8');
    assert.equal(actual, esperado, rel + ' está desactualizado');
  }
});

test('los esquemas de salida cumplen las reglas de structured outputs', () => {
  const { ESQUEMA_BOT_LEADS } = require('../01-bot-leads/Prompts.js');
  const { ESQUEMA_SOP } = require('../02-generador-sop/PromptsSop.js');
  const revisar = (s, ruta) => {
    if (s.type === 'object' || (Array.isArray(s.type) && s.type.includes('object'))) {
      assert.equal(s.additionalProperties, false, ruta + ': falta additionalProperties:false');
      assert.deepEqual([...s.required].sort(), Object.keys(s.properties).sort(), ruta + ': required incompleto');
      for (const [k, v] of Object.entries(s.properties)) revisar(v, ruta + '.' + k);
    }
    if (s.items) revisar(s.items, ruta + '[]');
  };
  revisar(ESQUEMA_BOT_LEADS, 'bot');
  revisar(ESQUEMA_SOP, 'sop');
});
