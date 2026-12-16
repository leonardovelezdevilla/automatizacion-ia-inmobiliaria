# Ficha de bot: Generador de SOP

| Campo | Valor |
|---|---|
| Estado | piloto |
| Dueño del negocio | Dirección / asistente ejecutiva |
| Responsable técnico | Practicante de IA y automatización |
| Canal | Formulario web interno (Apps Script) |
| Herramientas | Google Apps Script, Google Docs, Google Drive, Google Sheets, API de Claude |
| Prompt vigente | [`prompts/generador-sop.md`](../prompts/generador-sop.md) |
| Datos que lee | Transcripción pegada o Google Doc |
| Datos que escribe | Google Doc del SOP; fila en el índice de procesos |

## Qué hace

- Ordena la explicación de una tarea en pasos con responsable, herramienta y minutos.
- Marca los pasos que necesitan control humano.
- Propone automatizaciones con su ahorro y riesgo, y calcula horas ahorrables al mes.
- Deja preguntas pendientes cuando falta información.

## Qué NO hace

- No aprueba el SOP: todo sale como borrador para revisión del dueño del proceso.
- No transcribe audio: usa la transcripción de Meet, Loom u otra herramienta.

## Métricas

| Métrica | Cómo se mide | Meta del piloto |
|---|---|---|
| Procesos documentados | filas del índice con estado «aprobado» | 10 en 90 días |
| Tiempo de documentar un proceso | grabación + revisión | < 30 min (antes: 2–3 h escribiéndolo a mano) |
| Horas automatizables identificadas | suma de la columna del índice | priorizar el backlog de bots |

## Historial de cambios

| Fecha | Cambio | Motivo | Efecto medido |
|---|---|---|---|
| 2026-12-15 | Versión inicial | Demo de portafolio | — |
