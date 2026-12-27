/**
 * Simulador mínimo de los servicios de Apps Script (Sheets, propiedades, correo, UrlFetch)
 * para probar el flujo completo del bot sin desplegarlo.
 */
const vm = require('vm');
const fs = require('fs');
const path = require('path');

// Como Sheets: un apóstrofo inicial marca texto, un texto con solo cifras se vuelve número
// y uno que empieza con «=» se vuelve fórmula.
function comoSheets(v) {
  if (typeof v !== 'string') return v;
  if (v.startsWith("'")) return v.slice(1);
  if (/^\d+$/.test(v)) return Number(v);
  return v.startsWith('=') ? '#FÓRMULA' : v;
}

function crearHoja(nombre) {
  const filas = [];
  return {
    nombre, filas,
    appendRow: (f) => filas.push(f.map(comoSheets)),
    getLastRow: () => filas.length,
    setFrozenRows() {},
    getRange: (fila, col, nf, nc) => ({
      setFontWeight() {},
      setValues: (vals) => vals.forEach((v, i) => { filas[fila - 1 + i] = v.map(comoSheets); })
    }),
    getDataRange: () => ({ getValues: () => filas.map((f) => [...f]) })
  };
}

function cargarBot({ propiedades = {}, respuestasClaude = [] } = {}) {
  const hojas = {};
  const correos = [];
  const llamadasClaude = [];
  const cache = {};
  const libro = {
    getSheetByName: (n) => hojas[n] || null,
    insertSheet: (n) => (hojas[n] = crearHoja(n)),
    getUrl: () => 'https://docs.google.com/spreadsheets/d/demo'
  };
  const ctx = {
    console: { error() {}, log() {} },
    SpreadsheetApp: { getActive: () => libro },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => propiedades[k] || null }) },
    CacheService: { getScriptCache: () => ({ get: (k) => cache[k] || null, put: (k, v) => { cache[k] = v; } }) },
    LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) },
    MailApp: { sendEmail: (para, asunto, cuerpo) => correos.push({ para, asunto, cuerpo }) },
    Session: { getEffectiveUser: () => ({ getEmail: () => 'ventas@ejemplo.com' }) },
    UrlFetchApp: {
      fetch: (url, opciones) => {
        llamadasClaude.push(JSON.parse(opciones.payload));
        const salida = respuestasClaude.shift();
        return {
          getResponseCode: () => 200,
          getContentText: () => JSON.stringify({ stop_reason: 'end_turn', content: [{ type: 'text', text: JSON.stringify(salida) }] })
        };
      }
    },
    ContentService: { createTextOutput: (t) => t },
    HtmlService: {}
  };
  vm.createContext(ctx);
  for (const f of ['Logica.js', 'Prompts.js', 'Claude.js', 'Codigo.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '../01-bot-leads', f), 'utf8'), ctx, { filename: f });
  }
  ctx.configurarHojas();
  return { ctx, hojas, correos, llamadasClaude };
}

module.exports = { cargarBot };
