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

20 pruebas con `node:test`, sin dependencias externas: reglas del bot, validación de SOP, sincronización de la documentación y **el flujo completo del bot** (chat web y webhook de WhatsApp) sobre un simulador de los servicios de Apps Script. Corren en cada *push* con GitHub Actions.

## Autor

**Leonardo Vélez De Villa** · Ingeniero industrial (UNFV) · [LinkedIn](https://www.linkedin.com/in/leonardovelezdevilla)

En la OEFA construí con IA un sistema de fichas de campo digitales que bajó la revisión de cada ficha de ~1 hora a 5 minutos (−92 %, más de 230 fichas). Este repositorio aplica el mismo enfoque a la operación comercial de una inmobiliaria.
