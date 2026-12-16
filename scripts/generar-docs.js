/**
 * Genera los archivos de la base de conocimiento que salen del código,
 * para que la documentación nunca quede desactualizada:
 *   - 03-base-conocimiento/prompts/*.md  (prompt + esquema vigentes)
 *   - 03-base-conocimiento/procesos/distribucion-leads-meta-ads.md (SOP de ejemplo)
 * Uso: node scripts/generar-docs.js   (las pruebas fallan si alguien olvida correrlo)
 */
const fs = require('fs');
const path = require('path');
const raiz = path.join(__dirname, '..');
const { PROMPT_BOT_LEADS, ESQUEMA_BOT_LEADS } = require('../01-bot-leads/Prompts.js');
const { PROMPT_SOP, ESQUEMA_SOP } = require('../02-generador-sop/PromptsSop.js');
const { sopAMarkdown } = require('../02-generador-sop/LogicaSop.js');

function docPrompt(titulo, origen, prompt, esquema, esfuerzo) {
  return [
    '# Prompt: ' + titulo,
    '',
    '> Archivo generado desde `' + origen + '` con `node scripts/generar-docs.js`. No editar a mano.',
    '',
    '- Modelo: `claude-opus-5-5` (configurable con la propiedad `CLAUDE_MODEL`)',
    '- Esfuerzo: `' + esfuerzo + '`',
    '- Salida: JSON con esquema (structured outputs)',
    '',
    '## Prompt de sistema',
    '',
    '```text',
    prompt,
    '```',
    '',
    '## Esquema de salida',
    '',
    '```json',
    JSON.stringify(esquema, null, 2),
    '```',
    ''
  ].join('\n');
}

function archivos() {
  const sop = JSON.parse(fs.readFileSync(path.join(raiz, '02-generador-sop/ejemplo/sop.json'), 'utf8'));
  return {
    '03-base-conocimiento/prompts/bot-leads.md':
      docPrompt('bot de leads', '01-bot-leads/Prompts.js', PROMPT_BOT_LEADS, ESQUEMA_BOT_LEADS, 'low'),
    '03-base-conocimiento/prompts/generador-sop.md':
      docPrompt('generador de SOP', '02-generador-sop/PromptsSop.js', PROMPT_SOP, ESQUEMA_SOP, 'medium'),
    '03-base-conocimiento/procesos/distribucion-leads-meta-ads.md':
      '> SOP de ejemplo generado a partir de `02-generador-sop/ejemplo/` (transcripción ficticia).\n\n' + sopAMarkdown(sop),
    '02-generador-sop/ejemplo/sop.md': sopAMarkdown(sop)
  };
}

if (require.main === module) {
  for (const [rel, contenido] of Object.entries(archivos())) {
    fs.mkdirSync(path.dirname(path.join(raiz, rel)), { recursive: true });
    fs.writeFileSync(path.join(raiz, rel), contenido);
    console.log('escrito', rel);
  }
}
module.exports = { archivos };
