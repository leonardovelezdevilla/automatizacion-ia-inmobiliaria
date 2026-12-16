/**
 * Lógica pura del generador de SOP (sin servicios de Google). Probada con Node.
 */

/** Valida el SOP que devolvió la IA. Devuelve la lista de problemas (vacía si está bien). */
function validarSop(sop) {
  var p = [];
  if (!sop || typeof sop !== 'object') return ['El SOP no es un objeto.'];
  if (!sop.titulo) p.push('Falta el título.');
  if (!sop.objetivo) p.push('Falta el objetivo.');
  if (!Array.isArray(sop.pasos) || sop.pasos.length === 0) {
    p.push('No hay pasos.');
    return p;
  }
  sop.pasos.forEach(function (paso, i) {
    if (paso.numero !== i + 1) p.push('El paso ' + (i + 1) + ' está mal numerado (' + paso.numero + ').');
    if (!paso.accion) p.push('El paso ' + (i + 1) + ' no tiene acción.');
    if (!paso.responsable) p.push('El paso ' + (i + 1) + ' no tiene responsable.');
  });
  (sop.oportunidades_automatizacion || []).forEach(function (o) {
    if (o.paso < 1 || o.paso > sop.pasos.length) p.push('Oportunidad apunta a un paso que no existe: ' + o.paso + '.');
  });
  return p;
}

/** Tiempos del proceso y cuánto se podría ahorrar con las automatizaciones propuestas. */
function resumirTiempos(sop) {
  var total = 0;
  (sop.pasos || []).forEach(function (paso) { total += Number(paso.minutos_estimados) || 0; });
  var ahorro = 0;
  (sop.oportunidades_automatizacion || []).forEach(function (o) { ahorro += Number(o.ahorro_minutos) || 0; });
  ahorro = Math.min(ahorro, total);
  var vecesPorMes = Number(sop.veces_por_mes) || 0;
  return {
    minutos_por_ejecucion: total,
    ahorro_minutos_por_ejecucion: ahorro,
    porcentaje_ahorro: total ? Math.round((ahorro / total) * 100) : 0,
    horas_ahorradas_al_mes: Math.round((ahorro * vecesPorMes / 60) * 10) / 10
  };
}

/** Convierte el SOP a Markdown (para la base de conocimiento en Git o Notion). */
function sopAMarkdown(sop) {
  var t = resumirTiempos(sop);
  var l = [];
  l.push('# ' + sop.titulo, '');
  l.push('**Objetivo:** ' + sop.objetivo, '');
  if (sop.alcance) l.push('**Alcance:** ' + sop.alcance, '');
  l.push('**Dueño del proceso:** ' + (sop.dueno || 'por definir') +
    ' · **Frecuencia:** ' + (sop.veces_por_mes || '?') + ' veces al mes' +
    ' · **Duración:** ' + t.minutos_por_ejecucion + ' min', '');
  if (sop.herramientas && sop.herramientas.length) l.push('**Herramientas:** ' + sop.herramientas.join(', '), '');
  l.push('## Pasos', '');
  l.push('| # | Acción | Responsable | Herramienta | Min | Control humano |');
  l.push('|---|---|---|---|---|---|');
  sop.pasos.forEach(function (p) {
    l.push('| ' + [p.numero, celda(p.accion), celda(p.responsable), celda(p.herramienta || ''),
      p.minutos_estimados || '', p.control_humano ? 'Sí' : ''].join(' | ') + ' |');
  });
  l.push('');
  var detalles = sop.pasos.filter(function (p) { return p.detalle; });
  if (detalles.length) {
    l.push('### Detalle', '');
    detalles.forEach(function (p) { l.push(p.numero + '. ' + p.detalle); });
    l.push('');
  }
  if (sop.oportunidades_automatizacion && sop.oportunidades_automatizacion.length) {
    l.push('## Oportunidades de automatización', '');
    sop.oportunidades_automatizacion.forEach(function (o) {
      l.push('- **Paso ' + o.paso + ':** ' + o.propuesta + ' (ahorro ≈ ' + o.ahorro_minutos + ' min; riesgo: ' + o.riesgo + ')');
    });
    l.push('', 'Ahorro estimado: **' + t.porcentaje_ahorro + ' %** por ejecución, **' +
      t.horas_ahorradas_al_mes + ' h al mes**.', '');
  }
  if (sop.preguntas_pendientes && sop.preguntas_pendientes.length) {
    l.push('## Preguntas pendientes para el dueño del proceso', '');
    sop.preguntas_pendientes.forEach(function (q) { l.push('- [ ] ' + q); });
    l.push('');
  }
  return l.join('\n');
}

function celda(s) {
  return String(s).replace(/\|/g, '/').replace(/\n/g, ' ');
}

if (typeof module !== 'undefined') {
  module.exports = { validarSop: validarSop, resumirTiempos: resumirTiempos, sopAMarkdown: sopAMarkdown };
}
