# 03 · Base de conocimiento de bots y procesos

Un solo lugar para saber **qué hace cada bot, con qué prompt, quién es su dueño y qué procesos ya están documentados**. Está pensada para que las soluciones sigan funcionando aunque cambie la persona que las hizo o la herramienta de IA.

```
03-base-conocimiento/
├── fichas-de-bots/          una ficha de contexto por bot (qué hace, límites, dueño, métricas, cómo apagarlo)
│   ├── _plantilla.md
│   ├── bot-leads.md
│   └── generador-sop.md
├── prompts/                 prompts y esquemas vigentes (se generan desde el código: nunca se desactualizan)
├── procesos/                SOP aprobados + índice
│   ├── INDICE.md
│   └── distribucion-leads-meta-ads.md
└── supervision-humana.md    qué decide siempre una persona
```

## Reglas de la base

1. **Ningún bot entra a producción sin ficha.** La ficha dice qué hace, qué NO hace, quién responde y cómo se apaga.
2. **Los prompts viven en el código** y se copian aquí con `node scripts/generar-docs.js`. Una prueba automática falla si la copia no coincide.
3. **Todo SOP generado con IA es borrador** hasta que el dueño del proceso responde las preguntas pendientes.
4. **Cada cambio de prompt se registra** en la sección «Historial» de la ficha, con el motivo y el efecto medido.
5. **Independiente de la herramienta**: las fichas describen el *qué* y el *por qué*; si mañana se cambia de modelo o de plataforma, la ficha sigue sirviendo.
