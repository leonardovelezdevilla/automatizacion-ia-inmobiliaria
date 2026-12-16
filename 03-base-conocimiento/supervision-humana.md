# Supervisión humana: qué decide siempre una persona

La meta es que la IA haga el trabajo operativo y las personas se concentren en decidir. Estas decisiones **nunca** las toma un bot:

| Tema | Por qué | Qué hace el bot |
|---|---|---|
| Precios distintos al catálogo, descuentos, promociones | Impacto económico directo | Deriva y avisa a ventas |
| Separación de lotes, contratos, plazos legales | Compromiso legal | Deriva |
| Reclamos, devoluciones, pagos ya realizados | Riesgo reputacional y de dinero | Deriva con el último mensaje |
| Datos personales sensibles (DNI, cuentas) | Protección de datos personales (Ley 29733) | No los pide; si llegan, deriva |
| Aprobar un SOP | El dueño del proceso responde por él | Lo deja como borrador con preguntas pendientes |

## Cómo se controla

- **Doble barrera** en el bot de leads: la IA marca la derivación y, además, una regla por palabras clave la fuerza.
- **Registro**: toda derivación queda en la hoja *Derivaciones* con fecha, motivo y si ya se atendió.
- **Revisión semanal**: 15 minutos para leer conversaciones al azar y ajustar el prompt; el cambio se anota en la ficha del bot.
