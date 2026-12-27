/**
 * Bot de leads inmobiliarios · Google Apps Script + Google Sheets (CRM) + Claude.
 *
 * Canales:
 *   - Chat web (doGet sin parámetros): para demos y pruebas internas.
 *   - WhatsApp Cloud API (doGet de verificación + doPost del webhook).
 *
 * Hojas que crea `configurarHojas()`:
 *   Catalogo · Leads · Conversaciones · Derivaciones
 *
 * Propiedades del script opcionales:
 *   ANTHROPIC_API_KEY, CLAUDE_MODEL            → ver Claude.js
 *   WA_TOKEN, WA_PHONE_NUMBER_ID, WA_VERIFY_TOKEN, WA_API_VERSION (p. ej. v21.0)
 *   CORREO_VENTAS                               → a quién avisar (por defecto, el dueño del script)
 */

var HOJAS = {
  catalogo: ['proyecto', 'ubicacion', 'area_m2', 'precio_desde', 'inicial_pct', 'cuotas_max', 'servicios', 'disponibles'],
  leads: ['id_cliente', 'canal', 'nombre', 'celular', 'presupuesto', 'plazo_meses', 'proyecto_interes',
    'quiere_visita', 'fecha_visita', 'puntaje', 'temperatura', 'etapa', 'creado', 'actualizado'],
  conversaciones: ['fecha', 'id_cliente', 'rol', 'mensaje'],
  derivaciones: ['fecha', 'id_cliente', 'motivo', 'ultimo_mensaje', 'atendido']
};

/* ---------- Configuración inicial ---------- */

/** Ejecutar una vez: crea las hojas con encabezados y un catálogo de ejemplo (ficticio). */
function configurarHojas() {
  var ss = SpreadsheetApp.getActive();
  Object.keys(HOJAS).forEach(function (nombre) {
    var titulo = nombre.charAt(0).toUpperCase() + nombre.slice(1);
    var hoja = ss.getSheetByName(titulo) || ss.insertSheet(titulo);
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(HOJAS[nombre]);
      hoja.setFrozenRows(1);
      hoja.getRange(1, 1, 1, HOJAS[nombre].length).setFontWeight('bold');
    }
  });
  var cat = ss.getSheetByName('Catalogo');
  if (cat.getLastRow() === 1) {
    // Datos de ejemplo para la demo: reemplazar por el catálogo real.
    cat.getRange(2, 1, 3, 8).setValues([
      ['Bosque Alto', 'Cieneguilla', 1000, 45000, 0.2, 36, 'Agua, luz, pistas afirmadas, seguridad', 18],
      ['Valle Verde', 'Antioquía', 800, 32000, 0.15, 48, 'Agua, luz, área de picnic', 25],
      ['Río Claro', 'Lunahuaná', 1200, 58000, 0.25, 36, 'Agua, luz, acceso al río, vigilancia', 9]
    ]);
  }
}

/* ---------- Canales ---------- */

function doGet(e) {
  var p = (e && e.parameter) || {};
  // Verificación del webhook de WhatsApp (Meta envía hub.mode, hub.verify_token, hub.challenge).
  if (p['hub.mode'] === 'subscribe') {
    var esperado = PropertiesService.getScriptProperties().getProperty('WA_VERIFY_TOKEN');
    var ok = esperado && p['hub.verify_token'] === esperado;
    return ContentService.createTextOutput(ok ? p['hub.challenge'] : 'token inválido');
  }
  return HtmlService.createHtmlOutputFromFile('Chat')
    .setTitle('Asistente de lotes · demo')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Webhook de WhatsApp Cloud API. */
function doPost(e) {
  try {
    var cuerpo = JSON.parse(e.postData.contents);
    var valor = cuerpo.entry[0].changes[0].value;
    if (!valor.messages) return ContentService.createTextOutput('ok'); // estados de entrega, etc.
    var msg = valor.messages[0];
    // Meta reenvía el mismo mensaje si la respuesta demora: se atiende una sola vez.
    if (msg.id) {
      var cache = CacheService.getScriptCache();
      if (cache.get('wa-' + msg.id)) return ContentService.createTextOutput('ok');
      cache.put('wa-' + msg.id, '1', 21600);
    }
    if (msg.type !== 'text') {
      enviarWhatsApp(msg.from, 'Por ahora solo leo mensajes de texto. ¿Me lo escribes, por favor?');
      return ContentService.createTextOutput('ok');
    }
    var nombrePerfil = valor.contacts && valor.contacts[0] && valor.contacts[0].profile
      ? valor.contacts[0].profile.name : '';
    var r = procesarMensaje('whatsapp', msg.from, msg.text.body, { nombre_perfil: nombrePerfil, celular: msg.from });
    enviarWhatsApp(msg.from, r.respuesta);
  } catch (err) {
    console.error(err);
  }
  return ContentService.createTextOutput('ok');
}

/** Lo llama Chat.html con google.script.run. */
function mensajeDesdeChatWeb(idSesion, texto) {
  return procesarMensaje('web', 'web-' + idSesion, texto, {});
}

/* ---------- Núcleo ---------- */

/**
 * Procesa un mensaje entrante: responde con IA, actualiza el lead en el CRM
 * y deriva a una persona cuando corresponde.
 */
function procesarMensaje(canal, idCliente, texto, extra) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var catalogo = leerCatalogo();
    var historial = leerHistorial(idCliente, 10);
    guardarMensaje(idCliente, 'cliente', texto);

    var salida;
    var clave = PropertiesService.getScriptProperties().getProperty('ANTHROPIC_API_KEY');
    if (clave) {
      salida = respuestaConClaude(texto, historial, catalogo);
    } else {
      salida = {
        respuesta: respuestaModoDemo(texto, catalogo),
        derivar_a_humano: requiereHumano(texto),
        motivo_derivacion: requiereHumano(texto) ? 'tema sensible (modo demo)' : null,
        datos: {}
      };
    }
    // Red de seguridad: aunque la IA no lo marque, los temas sensibles siempre pasan a una persona.
    if (requiereHumano(texto) && !salida.derivar_a_humano) {
      salida.derivar_a_humano = true;
      salida.motivo_derivacion = 'tema sensible detectado por regla';
    }

    var datos = salida.datos || {};
    if (extra && extra.celular && !datos.celular) datos.celular = extra.celular;
    if (extra && extra.nombre_perfil && !datos.nombre) datos.nombre = extra.nombre_perfil;

    var lead = actualizarLead(idCliente, canal, datos, salida.derivar_a_humano);
    if (salida.derivar_a_humano) registrarDerivacion(idCliente, salida.motivo_derivacion, texto);
    guardarMensaje(idCliente, 'bot', salida.respuesta);

    return { respuesta: salida.respuesta, lead: lead, derivado: salida.derivar_a_humano };
  } finally {
    lock.releaseLock();
  }
}

function respuestaConClaude(texto, historial, catalogo) {
  var sistema = PROMPT_BOT_LEADS + '\n\nCatálogo vigente (JSON):\n' + JSON.stringify(catalogo);
  var mensajes = historial.map(function (h) {
    return { role: h.rol === 'cliente' ? 'user' : 'assistant', content: h.mensaje };
  });
  mensajes.push({ role: 'user', content: texto });
  try {
    return pedirJsonAClaude(sistema, mensajes, ESQUEMA_BOT_LEADS, 'low');
  } catch (err) {
    console.error(err);
    return {
      respuesta: 'Disculpa, tuve un problema técnico. Un asesor te escribe en unos minutos.',
      derivar_a_humano: true,
      motivo_derivacion: 'error de IA: ' + err.message,
      datos: {}
    };
  }
}

/* ---------- CRM en Google Sheets ---------- */

function hoja(nombre) {
  return SpreadsheetApp.getActive().getSheetByName(nombre);
}

function filasComoObjetos(sh) {
  var valores = sh.getDataRange().getValues();
  var enc = valores.shift();
  return valores.map(function (fila, i) {
    var o = { _fila: i + 2 };
    enc.forEach(function (c, j) { o[c] = fila[j]; });
    return o;
  });
}

function leerCatalogo() {
  return filasComoObjetos(hoja('Catalogo'))
    .filter(function (l) { return Number(l.disponibles) > 0; })
    .map(function (l) { delete l._fila; return l; });
}

function leerHistorial(idCliente, n) {
  return filasComoObjetos(hoja('Conversaciones'))
    .filter(function (m) { return String(m.id_cliente) === String(idCliente); })
    .slice(-n);
}

function guardarMensaje(idCliente, rol, mensaje) {
  hoja('Conversaciones').appendRow([new Date(), idCliente, rol, mensaje].map(celdaSegura));
}

function actualizarLead(idCliente, canal, datos, derivar) {
  var sh = hoja('Leads');
  var enc = HOJAS.leads;
  var existente = filasComoObjetos(sh).filter(function (l) { return String(l.id_cliente) === String(idCliente); })[0];
  var base = existente || { id_cliente: idCliente, canal: canal, etapa: 'nuevo', creado: new Date() };
  var lead = fusionarLead(base, datos);
  if (lead.celular) lead.celular = normalizarCelular(lead.celular) || lead.celular;

  var precioMinimo = Math.min.apply(null, leerCatalogo().map(function (l) { return Number(l.precio_desde); }));
  var etapaAnterior = base.etapa;
  lead.puntaje = puntuarLead(lead, precioMinimo);
  lead.temperatura = temperatura(lead.puntaje);
  lead.etapa = siguienteEtapa(base.etapa, lead, derivar);
  lead.actualizado = new Date();

  var fila = enc.map(function (c) { return lead[c] === undefined ? '' : celdaSegura(lead[c]); });
  if (existente) sh.getRange(existente._fila, 1, 1, enc.length).setValues([fila]);
  else sh.appendRow(fila);

  var seCalento = lead.temperatura === 'caliente' && (!existente || existente.temperatura !== 'caliente');
  if (seCalento || (lead.etapa === 'visita_agendada' && etapaAnterior !== 'visita_agendada')) {
    avisarVentas('Lead ' + lead.temperatura + ' (' + lead.etapa + '): ' + (lead.nombre || idCliente), lead);
  }
  return lead;
}

function registrarDerivacion(idCliente, motivo, ultimoMensaje) {
  hoja('Derivaciones').appendRow([new Date(), idCliente, motivo || '', ultimoMensaje, false].map(celdaSegura));
  avisarVentas('Conversación derivada a una persona: ' + idCliente, { motivo: motivo, ultimo_mensaje: ultimoMensaje });
}

function avisarVentas(asunto, datos) {
  var destino = PropertiesService.getScriptProperties().getProperty('CORREO_VENTAS') ||
    Session.getEffectiveUser().getEmail();
  var cuerpo = Object.keys(datos).map(function (k) { return k + ': ' + datos[k]; }).join('\n');
  MailApp.sendEmail(destino, '[Bot de leads] ' + asunto, cuerpo + '\n\nCRM: ' + SpreadsheetApp.getActive().getUrl());
}

/* ---------- WhatsApp ---------- */

function enviarWhatsApp(para, texto) {
  var p = PropertiesService.getScriptProperties();
  var token = p.getProperty('WA_TOKEN');
  var idTelefono = p.getProperty('WA_PHONE_NUMBER_ID');
  if (!token || !idTelefono) return;
  var version = p.getProperty('WA_API_VERSION') || 'v21.0';
  var r = UrlFetchApp.fetch('https://graph.facebook.com/' + version + '/' + idTelefono + '/messages', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ messaging_product: 'whatsapp', to: para, type: 'text', text: { body: texto } }),
    muteHttpExceptions: true
  });
  if (r.getResponseCode() >= 300) console.error('WhatsApp no aceptó el envío (código ' + r.getResponseCode() + ').');
}
