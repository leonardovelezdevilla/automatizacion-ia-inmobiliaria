/**
 * Llamada a la API de Claude desde Apps Script (HTTP directo con UrlFetchApp:
 * Apps Script no tiene SDK oficial).
 *
 * Propiedades del script (Configuración del proyecto → Propiedades del script):
 *   ANTHROPIC_API_KEY  clave de la API (si falta, el bot funciona en modo demo sin IA)
 *   CLAUDE_MODEL       opcional, por defecto claude-opus-5-5
 */

var CLAUDE_URL = 'https://api.anthropic.com/v1/messages';

/**
 * Pide a Claude una respuesta JSON que cumpla `esquema`.
 * @param {string} sistema  prompt de sistema
 * @param {Array} mensajes  [{role:'user'|'assistant', content:'...'}]
 * @param {Object} esquema  JSON Schema de la salida
 * @param {string} esfuerzo low | medium | high
 * @return {Object} objeto ya parseado
 */
function pedirJsonAClaude(sistema, mensajes, esquema, esfuerzo) {
  var props = PropertiesService.getScriptProperties();
  var clave = props.getProperty('ANTHROPIC_API_KEY');
  if (!clave) throw new Error('Falta ANTHROPIC_API_KEY en las propiedades del script.');

  var cuerpo = {
    model: props.getProperty('CLAUDE_MODEL') || 'claude-opus-5-5',
    max_tokens: 16000,
    system: sistema,
    messages: mensajes,
    output_config: {
      effort: esfuerzo || 'low',
      format: { type: 'json_schema', schema: esquema }
    },
    // Si el modelo declina por política, la API reintenta sola con un modelo de respaldo.
    fallbacks: 'default'
  };

  var resp = UrlFetchApp.fetch(CLAUDE_URL, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      'x-api-key': clave,
      'anthropic-version': '2026-10-21',
      'anthropic-beta': 'server-side-fallback-2026-07-01'
    },
    payload: JSON.stringify(cuerpo),
    muteHttpExceptions: true
  });

  var codigo = resp.getResponseCode();
  var datos = JSON.parse(resp.getContentText());
  if (codigo !== 200) {
    var msg = datos && datos.error ? datos.error.type + ': ' + datos.error.message : 'HTTP ' + codigo;
    throw new Error('Claude respondió con error (' + msg + ')');
  }
  if (datos.stop_reason === 'refusal') throw new Error('Claude declinó la solicitud.');
  if (datos.stop_reason === 'max_tokens') throw new Error('La respuesta se cortó por max_tokens.');

  var texto = datos.content
    .filter(function (b) { return b.type === 'text'; })
    .map(function (b) { return b.text; })
    .join('');
  return JSON.parse(texto);
}
