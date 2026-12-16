> SOP de ejemplo generado a partir de `02-generador-sop/ejemplo/` (transcripción ficticia).

# Distribución semanal de leads de Meta Ads a los asesores

**Objetivo:** Que cada asesor reciba cada lunes sus leads nuevos, sin duplicados y con el proyecto de interés identificado, y que la jefatura conozca cuántos leads llegaron por proyecto.

**Alcance:** Desde la descarga de los formularios de Meta Ads hasta el envío del resumen a la jefatura.

**Dueño del proceso:** Asistente comercial · **Frecuencia:** 4 veces al mes · **Duración:** 90 min

**Herramientas:** Meta Ads (administrador de anuncios), Excel de ventas en Google Drive, WhatsApp

## Pasos

| # | Acción | Responsable | Herramienta | Min | Control humano |
|---|---|---|---|---|---|
| 1 | Descargar en CSV los formularios de clientes potenciales de la semana | Asistente comercial | Meta Ads | 10 |  |
| 2 | Copiar los leads al Excel de ventas | Asistente comercial | Excel de ventas | 10 |  |
| 3 | Eliminar los leads duplicados buscando por celular | Asistente comercial | Excel de ventas | 20 |  |
| 4 | Asignar a cada lead el proyecto de interés según el anuncio | Asistente comercial | Excel de ventas | 15 |  |
| 5 | Separar los leads que piden descuento o dicen que ya pagaron y enviarlos a la jefatura | Asistente comercial | WhatsApp | 5 | Sí |
| 6 | Repartir los leads entre los asesores | Asistente comercial | Excel de ventas | 10 | Sí |
| 7 | Enviar a cada asesor su lista por WhatsApp | Asistente comercial | WhatsApp | 10 |  |
| 8 | Enviar a la jefatura el resumen de leads por proyecto | Asistente comercial | Excel de ventas | 10 |  |

### Detalle

3. La misma persona suele llenar el formulario dos veces.
4. El formulario trae el nombre del anuncio, no el del proyecto.
6. Reparto parejo, salvo indicación de la jefatura.
8. Tabla dinámica y captura de pantalla.

## Oportunidades de automatización

- **Paso 1:** Conectar los formularios de Meta Ads a Google Sheets para que los leads entren solos (ahorro ≈ 10 min; riesgo: bajo)
- **Paso 3:** Quitar duplicados con Apps Script usando el celular normalizado como llave (ahorro ≈ 20 min; riesgo: bajo)
- **Paso 4:** Tabla de equivalencias anuncio → proyecto que se aplique automáticamente (ahorro ≈ 15 min; riesgo: bajo)
- **Paso 7:** Enviar la lista a cada asesor con un mensaje automático (ahorro ≈ 10 min; riesgo: medio)
- **Paso 8:** Tablero en Looker Studio que se actualice solo y reemplace la captura (ahorro ≈ 10 min; riesgo: bajo)

Ahorro estimado: **72 %** por ejecución, **4.3 h al mes**.

## Preguntas pendientes para el dueño del proceso

- [ ] ¿Qué criterio usa la jefatura cuando pide darle más leads a un asesor?
- [ ] ¿Dónde está la lista oficial de qué anuncio corresponde a qué proyecto?
- [ ] ¿Qué se hace con un lead que ya fue atendido antes por otro asesor?
