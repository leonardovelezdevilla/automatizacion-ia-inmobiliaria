# Ficha de bot: Asistente de leads (WhatsApp)

| Campo | Valor |
|---|---|
| Estado | piloto (demo con catálogo ficticio) |
| Dueño del negocio | Jefatura comercial |
| Responsable técnico | Practicante de IA y automatización |
| Canal | WhatsApp Cloud API · chat web interno para pruebas |
| Herramientas | Google Apps Script, Google Sheets, API de Claude |
| Prompt vigente | [`prompts/bot-leads.md`](../prompts/bot-leads.md) |
| Datos que lee | Hoja *Catalogo*, últimos 10 mensajes de la conversación |
| Datos que escribe | Hojas *Leads*, *Conversaciones*, *Derivaciones*; correo a ventas |

## Qué hace

- Responde precios, ubicación, área, servicios y financiamiento **solo con el catálogo de la hoja**.
- Pide, de a una pregunta, nombre, celular, presupuesto, plazo y si quiere visita.
- Calcula un puntaje de 0 a 100 con reglas fijas y clasifica al lead en frío, tibio o caliente.
- Mueve al lead por el embudo: nuevo → en conversación → calificado → visita agendada.
- Avisa por correo a ventas cuando un lead se vuelve caliente o agenda visita.

## Qué NO hace

- No negocia precios, no ofrece descuentos, no separa lotes, no habla de contratos.
- No inventa datos que no estén en el catálogo.
- No lee audios ni imágenes (pide el mensaje por escrito).

## Cuándo deriva a una persona

- La IA lo marca (`derivar_a_humano`) o el mensaje contiene una palabra sensible: descuento, contrato, separar, reembolso, reclamo, etc. (doble control: IA + regla).
- Error técnico al llamar a la IA: responde que un asesor escribirá y deriva.

## Métricas

| Métrica | Cómo se mide | Meta del piloto |
|---|---|---|
| Tiempo de primera respuesta | fecha del 1.er mensaje del bot − mensaje del cliente (hoja *Conversaciones*) | < 1 min |
| Leads calificados | % de leads en etapa ≥ calificado | ≥ 30 % |
| Visitas agendadas | leads en *visita_agendada* por semana | línea base + 20 % |
| Derivaciones correctas | revisión semanal de la hoja *Derivaciones* | 100 % de temas sensibles derivados |

## Cómo apagarlo en una emergencia

Borrar la propiedad `ANTHROPIC_API_KEY` deja el bot en **modo demo** (respuestas fijas del catálogo). Para apagarlo del todo: *Implementar → Gestionar implementaciones → Archivar*.

## Costos

Una conversación típica usa pocos miles de tokens con esfuerzo `low`. Revisar el consumo en la consola de Anthropic durante el piloto antes de proyectar el gasto mensual.

## Historial de cambios

| Fecha | Cambio | Motivo | Efecto medido |
|---|---|---|---|
| 2026-12-15 | Versión inicial | Demo de portafolio | — |
