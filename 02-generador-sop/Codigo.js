/**
 * Generador de SOP con IA · Google Apps Script + Google Docs + Claude.
 *
 * Entrada: transcripción de una grabación (Meet, Loom, nota de voz transcrita) o notas sueltas,
 *          pegada en el formulario o como enlace a un Google Doc.
 * Salida:  un Google Doc con el SOP (pasos, responsables, controles humanos, oportunidades
 *          de automatización y preguntas pendientes) + una fila en el índice de la base de conocimiento.
 *
 * Propiedades del script:
 *   ANTHROPIC_API_KEY (obligatoria), CLAUDE_MODEL (opcional)
 *   CARPETA_SOP_ID   carpeta de Drive donde se guardan los SOP (opcional)
 *   INDICE_SHEET_ID  hoja índice de la base de conocimiento (opcional)
 */

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Formulario')
    .setTitle('Generador de SOP con IA')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

/** Lo llama Formulario.html. */
function generarSop(texto, urlDoc) {
  var fuente = String(texto || '').trim();
  if (urlDoc) fuente = DocumentApp.openByUrl(urlDoc).getBody().getText();
  if (fuente.length < 80) throw new Error('La transcripción es muy corta para armar un procedimiento.');

  var mensajes = [{ role: 'user', content: 'Transcripción:\n\n' + fuente }];
  var sop = pedirJsonAClaude(PROMPT_SOP, mensajes, ESQUEMA_SOP, 'medium');

  // Control de calidad: si el SOP tiene problemas, se los devolvemos a la IA una sola vez.
  var problemas = validarSop(sop);
  if (problemas.length) {
    mensajes.push({ role: 'assistant', content: JSON.stringify(sop) });
    mensajes.push({ role: 'user', content: 'Corrige estos problemas y devuelve el SOP completo:\n- ' + problemas.join('\n- ') });
    sop = pedirJsonAClaude(PROMPT_SOP, mensajes, ESQUEMA_SOP, 'medium');
    problemas = validarSop(sop);
  }

  var doc = crearDocumentoSop(sop);
  registrarEnIndice(sop, doc.getUrl());
  return {
    url: doc.getUrl(),
    titulo: sop.titulo,
    tiempos: resumirTiempos(sop),
    markdown: sopAMarkdown(sop),
    advertencias: problemas
  };
}

function crearDocumentoSop(sop) {
  var t = resumirTiempos(sop);
  var doc = DocumentApp.create('SOP - ' + sop.titulo);
  var body = doc.getBody();
  body.appendParagraph(sop.titulo).setHeading(DocumentApp.ParagraphHeading.TITLE);
  body.appendParagraph('Objetivo: ' + sop.objetivo);
  body.appendParagraph('Alcance: ' + sop.alcance);
  body.appendParagraph('Dueño: ' + (sop.dueno || 'por definir') + ' · Frecuencia: ' +
    (sop.veces_por_mes || '?') + ' veces al mes · Duración: ' + t.minutos_por_ejecucion + ' min');
  if (sop.herramientas.length) body.appendParagraph('Herramientas: ' + sop.herramientas.join(', '));

  body.appendParagraph('Pasos').setHeading(DocumentApp.ParagraphHeading.HEADING1);
  var filas = [['#', 'Acción', 'Responsable', 'Herramienta', 'Min', 'Control humano']];
  sop.pasos.forEach(function (p) {
    filas.push([String(p.numero), p.accion, p.responsable, p.herramienta || '',
      String(p.minutos_estimados), p.control_humano ? 'Sí' : '']);
  });
  var tabla = body.appendTable(filas);
  tabla.getRow(0).editAsText().setBold(true);

  var conDetalle = sop.pasos.filter(function (p) { return p.detalle; });
  if (conDetalle.length) {
    body.appendParagraph('Detalle de los pasos').setHeading(DocumentApp.ParagraphHeading.HEADING2);
    conDetalle.forEach(function (p) {
      body.appendListItem('Paso ' + p.numero + ': ' + p.detalle).setGlyphType(DocumentApp.GlyphType.BULLET);
    });
  }

  if (sop.oportunidades_automatizacion.length) {
    body.appendParagraph('Oportunidades de automatización').setHeading(DocumentApp.ParagraphHeading.HEADING1);
    sop.oportunidades_automatizacion.forEach(function (o) {
      body.appendListItem('Paso ' + o.paso + ': ' + o.propuesta + ' (ahorro ≈ ' + o.ahorro_minutos +
        ' min, riesgo ' + o.riesgo + ')').setGlyphType(DocumentApp.GlyphType.BULLET);
    });
    body.appendParagraph('Ahorro estimado: ' + t.porcentaje_ahorro + ' % por ejecución, ' +
      t.horas_ahorradas_al_mes + ' horas al mes.').editAsText().setBold(true);
  }

  if (sop.preguntas_pendientes.length) {
    body.appendParagraph('Preguntas pendientes').setHeading(DocumentApp.ParagraphHeading.HEADING1);
    sop.preguntas_pendientes.forEach(function (q) {
      body.appendListItem(q).setGlyphType(DocumentApp.GlyphType.HOLLOW_BULLET);
    });
  }
  body.appendParagraph('Generado con IA y pendiente de revisión por el dueño del proceso.')
    .editAsText().setItalic(true).setForegroundColor('#666666');
  doc.saveAndClose();

  var carpetaId = PropertiesService.getScriptProperties().getProperty('CARPETA_SOP_ID');
  if (carpetaId) DriveApp.getFileById(doc.getId()).moveTo(DriveApp.getFolderById(carpetaId));
  return doc;
}

function registrarEnIndice(sop, url) {
  var id = PropertiesService.getScriptProperties().getProperty('INDICE_SHEET_ID');
  if (!id) return;
  var sh = SpreadsheetApp.openById(id).getSheets()[0];
  if (sh.getLastRow() === 0) {
    sh.appendRow(['fecha', 'proceso', 'dueño', 'min_por_ejecucion', 'ahorro_%', 'horas_mes_ahorrables', 'estado', 'enlace']);
  }
  var t = resumirTiempos(sop);
  sh.appendRow([new Date(), sop.titulo, sop.dueno || '', t.minutos_por_ejecucion, t.porcentaje_ahorro,
    t.horas_ahorradas_al_mes, 'borrador (revisar)', url]);
}
