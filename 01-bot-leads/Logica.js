/**
 * Lógica pura del bot de leads (sin servicios de Google).
 * Se usa igual en Apps Script y en las pruebas de Node (npm test).
 */

/** Etapas del embudo, en orden. */
var ETAPAS = ['nuevo', 'en_conversacion', 'calificado', 'visita_agendada', 'derivado_a_humano'];

/** Temas que el bot NUNCA resuelve solo: pasan a una persona. */
var TEMAS_SENSIBLES = [
  'descuento', 'rebaja', 'contrato', 'firma', 'separar', 'separación', 'reembolso',
  'devolución', 'devolucion', 'reclamo', 'queja', 'abogado', 'legal', 'factura'
];

/**
 * Normaliza un celular peruano a formato internacional (51XXXXXXXXX).
 * Devuelve '' si no es un celular válido.
 */
function normalizarCelular(texto) {
  if (!texto) return '';
  var digitos = String(texto).replace(/\D/g, '');
  if (digitos.length === 11 && digitos.indexOf('51') === 0) digitos = digitos.slice(2);
  if (digitos.length === 9 && digitos.charAt(0) === '9') return '51' + digitos;
  return '';
}

/** Convierte «S/ 45 mil», «45000», «$12k» en número (soles). Devuelve null si no hay monto. */
function extraerMonto(texto) {
  if (texto === null || texto === undefined || texto === '') return null;
  if (typeof texto === 'number') return texto;
  var t = String(texto).toLowerCase().replace(/,/g, '');
  var m = t.match(/(\d+(?:\.\d+)?)\s*(mil|k|m\b|millon|millón)?/);
  if (!m) return null;
  var n = parseFloat(m[1]);
  var sufijo = m[2] || '';
  if (sufijo === 'mil' || sufijo === 'k') n = n * 1000;
  if (sufijo === 'm' || sufijo.indexOf('mill') === 0) n = n * 1000000;
  var enDolares = /\$|usd|dólar|dolar/.test(t);
  if (enDolares) n = n * 3.75; // tipo de cambio referencial, configurable en producción
  return Math.round(n);
}

/** ¿El mensaje toca un tema sensible que debe ver una persona? */
function requiereHumano(mensaje) {
  var t = String(mensaje || '').toLowerCase();
  for (var i = 0; i < TEMAS_SENSIBLES.length; i++) {
    if (t.indexOf(TEMAS_SENSIBLES[i]) !== -1) return true;
  }
  return /hablar con (una )?persona|asesor humano|un humano/.test(t);
}

/**
 * Puntaje del lead de 0 a 100. Reglas transparentes para que el equipo comercial las ajuste.
 * - Presupuesto que alcanza para el lote más barato: +30
 * - Plazo de compra ≤ 3 meses: +25 (≤ 6 meses: +15)
 * - Dejó nombre: +10 · dejó celular válido: +15
 * - Pidió visita: +20
 */
function puntuarLead(lead, precioMinimo) {
  var p = 0;
  var presupuesto = extraerMonto(lead.presupuesto);
  if (presupuesto !== null && precioMinimo && presupuesto >= precioMinimo * 0.2) p += 15; // alcanza la inicial
  if (presupuesto !== null && precioMinimo && presupuesto >= precioMinimo) p += 15;       // alcanza el lote
  var meses = Number(lead.plazo_meses);
  if (meses > 0 && meses <= 3) p += 25; else if (meses > 0 && meses <= 6) p += 15;
  if (lead.nombre) p += 10;
  if (normalizarCelular(lead.celular)) p += 15;
  if (lead.quiere_visita === true) p += 20;
  return Math.min(p, 100);
}

/** Etiqueta comercial a partir del puntaje. */
function temperatura(puntaje) {
  if (puntaje >= 70) return 'caliente';
  if (puntaje >= 40) return 'tibio';
  return 'frío';
}

/**
 * Une los datos nuevos que extrajo la IA con el lead guardado.
 * Nunca borra un dato conocido con un vacío.
 */
function fusionarLead(guardado, nuevo) {
  var r = {};
  var k;
  for (k in guardado) if (Object.prototype.hasOwnProperty.call(guardado, k)) r[k] = guardado[k];
  for (k in nuevo) {
    if (!Object.prototype.hasOwnProperty.call(nuevo, k)) continue;
    var v = nuevo[k];
    if (v === null || v === undefined || v === '') continue;
    r[k] = v;
  }
  return r;
}

/** Siguiente etapa del embudo; nunca retrocede. */
function siguienteEtapa(etapaActual, lead, derivar) {
  if (derivar) return 'derivado_a_humano';
  var actual = Math.max(0, ETAPAS.indexOf(etapaActual || 'nuevo'));
  var propuesta = 1; // en_conversacion
  if (lead.nombre && normalizarCelular(lead.celular) && (lead.presupuesto || lead.plazo_meses)) propuesta = 2;
  if (lead.quiere_visita === true && lead.fecha_visita) propuesta = 3;
  if (actual === 4) return 'derivado_a_humano';
  return ETAPAS[Math.max(actual, propuesta)];
}

/**
 * Respuesta sin IA (modo demo, sin clave de API): responde con el catálogo.
 * Sirve para probar el flujo completo antes de conectar Claude.
 */
function respuestaModoDemo(mensaje, catalogo) {
  var t = String(mensaje || '').toLowerCase();
  if (requiereHumano(t)) {
    return 'Ese tema lo ve directamente un asesor. Ya le avisé y te escribe en breve. 🙌';
  }
  if (/precio|cuesta|cu[aá]nto|costo|valor/.test(t)) {
    return 'Estos son nuestros lotes:\n' + catalogo.map(function (l) {
      return '• ' + l.proyecto + ' (' + l.ubicacion + '): desde S/ ' + formatoMiles(l.precio_desde) +
        ', ' + l.area_m2 + ' m²';
    }).join('\n') + '\n¿Qué presupuesto tienes en mente?';
  }
  if (/financ|cuota|inicial|cr[eé]dito/.test(t)) {
    var l = catalogo[0];
    return 'Sí, hay financiamiento directo: inicial desde ' + Math.round(l.inicial_pct * 100) +
      ' % y hasta ' + l.cuotas_max + ' cuotas sin banco. ¿En cuántos meses te gustaría comprar?';
  }
  if (/visita|conocer|ir a ver|recorrido/.test(t)) {
    return '¡Claro! Hacemos visitas guiadas los sábados y domingos. ¿Qué día te acomoda y a nombre de quién la reservo?';
  }
  return 'Hola 👋 Soy el asistente virtual. Te ayudo con precios, financiamiento y visitas a los lotes. ¿Qué te gustaría saber?';
}

function formatoMiles(n) {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

if (typeof module !== 'undefined') {
  module.exports = {
    ETAPAS: ETAPAS, normalizarCelular: normalizarCelular, extraerMonto: extraerMonto,
    requiereHumano: requiereHumano, puntuarLead: puntuarLead, temperatura: temperatura,
    fusionarLead: fusionarLead, siguienteEtapa: siguienteEtapa,
    respuestaModoDemo: respuestaModoDemo, formatoMiles: formatoMiles
  };
}
