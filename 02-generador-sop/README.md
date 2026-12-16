# 02 · Generador de SOP con IA

Convierte la explicación grabada de una tarea repetitiva en un **procedimiento operativo estándar (SOP)** en Google Docs, listo para revisar y compartir. Además de documentar, **detecta qué pasos se pueden automatizar** y calcula las horas que se ahorrarían al mes.

```
Grabación (Meet / Loom / nota de voz)  →  transcripción
        │
        ▼
Formulario web (Apps Script) ──► Claude: SOP en JSON con esquema
        │                            │
        │◄── validación propia ──────┘  (si falla, se le devuelven los problemas una vez)
        ├─► Google Doc del SOP: pasos, responsables, controles humanos, automatizaciones, preguntas pendientes
        └─► Hoja índice de la base de conocimiento (proceso, dueño, minutos, ahorro, estado, enlace)
```

## Cómo se usa en el día a día

1. La persona graba en Meet o Loom cómo hace la tarea, hablando en voz alta (5–10 min).
2. Copia la transcripción (Meet y Loom la generan) y la pega en el formulario.
3. Recibe el SOP en Docs. El dueño del proceso lo revisa y responde las **preguntas pendientes**: la IA no inventa lo que no se dijo.
4. El índice muestra qué procesos ya están documentados y cuáles tienen más horas por automatizar. Así se decide qué bot construir primero.

## Decisiones

- **La IA no inventa datos faltantes**: los convierte en preguntas para el dueño del proceso.
- **Controles humanos explícitos** en pasos con dinero, contratos o datos personales.
- **Validación propia** (`LogicaSop.js`): numeración, responsables, oportunidades que apunten a pasos reales. Con pruebas.
- **Salida también en Markdown**, para la base de conocimiento en Git (carpeta `03`) o Notion.

## Instalación

1. Crea un proyecto en [script.google.com](https://script.google.com) y copia `LogicaSop.js`, `PromptsSop.js`, `Claude.js`, `Codigo.js` (como `.gs`) y `Formulario.html`.
2. En *Propiedades del script*: `ANTHROPIC_API_KEY`; opcionales `CARPETA_SOP_ID` e `INDICE_SHEET_ID`.
3. *Implementar → Aplicación web*.

Ejemplo de entrada y de salida: [`ejemplo/`](ejemplo/).
