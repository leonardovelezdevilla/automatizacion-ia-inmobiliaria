# 01 · Bot de leads inmobiliarios

Atiende a las personas que escriben desde un anuncio (Meta Ads → WhatsApp), responde dudas con el catálogo real, **califica al lead** y lo deja registrado en un Google Sheets que funciona como CRM. Cuando el tema es sensible (descuentos, contratos, reclamos) **no improvisa: deriva a una persona** y avisa por correo.

```
Cliente (WhatsApp o chat web)
   │
   ▼
Apps Script ──► Claude (respuesta + datos extraídos en JSON con esquema)
   │                 │
   │◄────────────────┘
   ├─► Reglas propias: puntaje 0-100, temperatura, etapa del embudo, red de seguridad de temas sensibles
   ├─► Google Sheets: Leads · Conversaciones · Derivaciones · Catálogo
   └─► Correo a ventas cuando un lead se vuelve «caliente», agenda visita o se deriva
```

## Por qué está hecho así

| Decisión | Motivo |
|---|---|
| La IA redacta y extrae datos; **el puntaje lo calculan reglas** (`Logica.js`) | El equipo comercial puede leer y ajustar las reglas. No depende de la «opinión» del modelo. |
| Salida estructurada (JSON Schema) | Cada respuesta trae siempre los mismos campos; el CRM no se rompe. |
| Red de seguridad por palabras clave | Aunque la IA falle, un descuento o un reclamo siempre llega a una persona. |
| Modo demo sin clave de API | Se puede probar todo el flujo (CRM, etapas, derivación) antes de pagar por la IA. |
| Catálogo en una hoja | Ventas actualiza precios y disponibilidad sin tocar código. |
| Google Workspace | Es la herramienta que el equipo ya usa; cero servidores. |

## Instalación (15 minutos)

1. Crea un Google Sheets nuevo → **Extensiones → Apps Script**.
2. Copia `Logica.js`, `Prompts.js`, `Claude.js` y `Codigo.js` como archivos `.gs`, y `Chat.html` como archivo HTML. Reemplaza `appsscript.json` (actívalo en *Configuración del proyecto → Mostrar el archivo de manifiesto*).
3. Ejecuta `configurarHojas()` una vez (crea las hojas y un catálogo **de ejemplo**; cámbialo por el real).
4. *Implementar → Nueva implementación → Aplicación web*. Abre la URL: ya tienes el chat en modo demo.
5. Para usar IA: en *Propiedades del script* agrega `ANTHROPIC_API_KEY` (y opcionalmente `CLAUDE_MODEL`).
6. Para WhatsApp: en Meta for Developers crea la app de WhatsApp Cloud API, agrega `WA_TOKEN`, `WA_PHONE_NUMBER_ID` y `WA_VERIFY_TOKEN`, y registra la URL de la aplicación web como webhook (campo `messages`).

> **Nota de producción.** Apps Script no expone los encabezados HTTP, así que no puede validar la firma `X-Hub-Signature-256` de Meta. Para un piloto está bien; en producción conviene poner delante un *proxy* pequeño (Cloudflare Worker o Cloud Run) que valide la firma y reenvíe el mensaje.

## Qué mirar en el video de demo

1. Pregunto precios → responde con los 3 proyectos del catálogo.
2. Doy presupuesto, plazo, nombre y celular → el panel muestra el puntaje subir y el lead pasa a **calificado**.
3. Pido visita el sábado → etapa **visita_agendada** y llega el correo a ventas.
4. Pido un descuento → **derivado a humano** y aparece en la hoja *Derivaciones*.

## Archivos

- `Codigo.js` – canales (chat web y WhatsApp), núcleo y CRM en Sheets.
- `Logica.js` – reglas puras (puntaje, etapas, celulares, montos, temas sensibles). Con pruebas.
- `Prompts.js` – prompt del bot y esquema de salida.
- `Claude.js` – llamada HTTP a la API de Claude.
- `Chat.html` – chat web con el lead del CRM en vivo.
