# Automatización con IA para una inmobiliaria

[![Pruebas](https://github.com/leonardovelezdevilla/automatizacion-ia-inmobiliaria/actions/workflows/pruebas.yml/badge.svg)](https://github.com/leonardovelezdevilla/automatizacion-ia-inmobiliaria/actions/workflows/pruebas.yml)

Tres soluciones para pasar de procesos manuales a **bots y automatizaciones que se quedan funcionando**, construidas sobre las herramientas que una empresa ya usa (Google Workspace) y la API de Claude.

| # | Solución | Problema que resuelve | Stack |
|---|---|---|---|
| 01 | [Bot de leads inmobiliarios](01-bot-leads/) | Los leads de Meta Ads esperan horas una respuesta y nadie sabe cuáles están listos para comprar. | WhatsApp Cloud API · Apps Script · Google Sheets (CRM) · Claude |
| 02 | [Generador de SOP](02-generador-sop/) | Los procesos viven en la cabeza de una persona; documentarlos a mano toma horas. | Apps Script · Google Docs/Drive · Claude |
| 03 | [Base de conocimiento de bots](03-base-conocimiento/) | Cuando la persona que hizo el bot se va, nadie sabe cómo funciona ni cómo apagarlo. | Markdown · fichas de contexto · prompts versionados |

> Los datos del catálogo, la transcripción y el proceso de ejemplo son **ficticios**, creados para la demo.

## Cómo encajan

```
            Grabación de un proceso
                     │
           02 Generador de SOP ───► SOP en Docs + horas automatizables
                     │                         │
                     ▼                         ▼
         03 Base de conocimiento ◄── decide qué bot construir primero
                     │
                     ▼
      01 Bot de leads (u otro bot) ──► opera ──► métricas en la ficha
```

1. **Documentar**: se graba la tarea, el generador la convierte en SOP y calcula cuánto tiempo se puede ahorrar.
2. **Priorizar**: el índice de procesos muestra dónde están las horas.
3. **Automatizar**: se construye el bot; su ficha dice qué hace, qué no, quién responde y cómo apagarlo.
4. **Supervisar**: las decisiones de dinero, contratos y reclamos siempre pasan a una persona ([política](03-base-conocimiento/supervision-humana.md)).

## Criterios de diseño

- **IA donde aporta, reglas donde hay que auditar.** Claude redacta y extrae datos; el puntaje del lead, las etapas del embudo y la validación del SOP son reglas en código, legibles y probadas.
- **Salidas estructuradas** (JSON Schema): cada respuesta de la IA trae siempre los mismos campos.
- **Supervisión humana con doble barrera** (IA + regla).
- **Funciona sin IA** (modo demo) para probar el flujo antes de pagar.
- **Documentación que no se desactualiza**: los prompts de la base de conocimiento se generan desde el código y una prueba lo verifica.

## Pruebas

```bash
npm test
```

23 pruebas con `node:test`, sin dependencias externas: reglas del bot, validación de SOP, sincronización de la documentación y **el flujo completo del bot** (chat web y webhook de WhatsApp) sobre un simulador de los servicios de Apps Script. Corren en cada *push* con GitHub Actions.

## Pruébalo en 2 minutos

Sin cuentas ni claves:

```bash
git clone https://github.com/leonardovelezdevilla/automatizacion-ia-inmobiliaria
cd automatizacion-ia-inmobiliaria
npm test                 # 23 pruebas: reglas, SOP y flujo completo del bot
```

- Ejemplo real de entrada y salida del generador de SOP: [`02-generador-sop/ejemplo/`](02-generador-sop/ejemplo/) (transcripción → SOP en Markdown y JSON).
- Ficha de contexto de cada bot: [`03-base-conocimiento/fichas-de-bots/`](03-base-conocimiento/fichas-de-bots/).
- Para instalarlo en Google Workspace (15 min, con modo demo sin IA): [`01-bot-leads/README.md`](01-bot-leads/README.md#instalación-15-minutos) y [`02-generador-sop/README.md`](02-generador-sop/README.md#instalación).

## Resultados que mide

| Indicador | Dónde se ve | Por qué importa |
|---|---|---|
| Tiempo de primera respuesta al lead | Hoja *Conversaciones* (fecha del mensaje vs. respuesta) | Un lead de Meta Ads que espera horas se enfría. |
| Leads calificados y visitas agendadas | Hoja *Leads* (puntaje, etapa del embudo) | Ventas atiende primero a quien está listo para comprar. |
| Casos derivados a una persona | Hoja *Derivaciones* | Ningún descuento, contrato o reclamo queda en manos de la IA. |
| Horas automatizables por proceso | Índice de SOP (`ahorro_%` y `horas_mes_ahorrables`) | Decide qué bot construir primero con datos, no por intuición. |

## Seguridad y privacidad

- **Sin claves en el código**: `ANTHROPIC_API_KEY` y los tokens de WhatsApp van en *Propiedades del script* de Apps Script.
- **Datos de ejemplo ficticios**: catálogo, transcripción y proceso son inventados para la demo.
- **Control humano obligatorio** en dinero, contratos, reclamos y datos sensibles, con doble barrera (la IA lo marca y una regla en código lo confirma). Ver [política](03-base-conocimiento/supervision-humana.md).
- **Datos personales del lead** se guardan solo en el Sheets de la empresa, que controla quién tiene acceso.

## Limitaciones y próximos pasos

- Apps Script no permite validar la firma `X-Hub-Signature-256` de Meta: en producción, poner un *proxy* (Cloudflare Worker o Cloud Run) delante del webhook.
- Cuotas de Apps Script (tiempo de ejecución y llamadas externas): para más de unos cientos de leads al día, mover el núcleo a Cloud Run.
- Próximos pasos: tablero en Looker Studio sobre el CRM, recordatorios automáticos de seguimiento a leads tibios y registro de métricas por versión de prompt.

## Autor

**Leonardo Vélez De Villa** · Egresado de Ingeniería Industrial (UNFV, décimo superior) · [LinkedIn](https://www.linkedin.com/in/leonardovelezdevilla) · [GitHub](https://github.com/leonardovelezdevilla)

En la OEFA construí con IA un sistema de fichas de campo digitales que bajó la revisión de cada ficha de ~1 hora a 5 minutos (−92 %, más de 230 fichas). Este repositorio aplica el mismo enfoque a la operación comercial de una inmobiliaria.
