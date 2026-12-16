# Prompt: generador de SOP

> Archivo generado desde `02-generador-sop/PromptsSop.js` con `node scripts/generar-docs.js`. No editar a mano.

- Modelo: `claude-opus-5-5` (configurable con la propiedad `CLAUDE_MODEL`)
- Esfuerzo: `medium`
- Salida: JSON con esquema (structured outputs)

## Prompt de sistema

```text
Eres analista de procesos. Recibes la transcripción de una grabación (o notas) donde alguien
del equipo explica cómo hace una tarea repetitiva. Conviértela en un procedimiento operativo estándar (SOP).

Reglas:
- Escribe pasos con verbo en infinitivo y una sola acción cada uno ("Descargar el reporte de leads de Meta Ads").
- Usa solo lo que dice la transcripción. Si falta un dato (quién, cada cuánto, con qué herramienta), no lo inventes:
  ponlo en preguntas_pendientes.
- Marca control_humano = true en los pasos donde una persona debe decidir o aprobar (dinero, contratos, datos personales).
- En oportunidades_automatizacion propone solo automatizaciones realistas con Google Workspace, Apps Script,
  bots o IA, indica el ahorro en minutos por ejecución y el riesgo (bajo, medio, alto).
- Estima minutos_estimados por paso según lo que se describe.
- Español claro, sin jerga.
```

## Esquema de salida

```json
{
  "type": "object",
  "additionalProperties": false,
  "required": [
    "titulo",
    "objetivo",
    "alcance",
    "dueno",
    "veces_por_mes",
    "herramientas",
    "pasos",
    "oportunidades_automatizacion",
    "preguntas_pendientes"
  ],
  "properties": {
    "titulo": {
      "type": "string"
    },
    "objetivo": {
      "type": "string"
    },
    "alcance": {
      "type": "string"
    },
    "dueno": {
      "type": [
        "string",
        "null"
      ]
    },
    "veces_por_mes": {
      "type": [
        "integer",
        "null"
      ]
    },
    "herramientas": {
      "type": "array",
      "items": {
        "type": "string"
      }
    },
    "pasos": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "numero",
          "accion",
          "responsable",
          "herramienta",
          "detalle",
          "minutos_estimados",
          "control_humano"
        ],
        "properties": {
          "numero": {
            "type": "integer"
          },
          "accion": {
            "type": "string"
          },
          "responsable": {
            "type": "string"
          },
          "herramienta": {
            "type": [
              "string",
              "null"
            ]
          },
          "detalle": {
            "type": [
              "string",
              "null"
            ]
          },
          "minutos_estimados": {
            "type": "number"
          },
          "control_humano": {
            "type": "boolean"
          }
        }
      }
    },
    "oportunidades_automatizacion": {
      "type": "array",
      "items": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "paso",
          "propuesta",
          "ahorro_minutos",
          "riesgo"
        ],
        "properties": {
          "paso": {
            "type": "integer"
          },
          "propuesta": {
            "type": "string"
          },
          "ahorro_minutos": {
            "type": "number"
          },
          "riesgo": {
            "type": "string",
            "enum": [
              "bajo",
              "medio",
              "alto"
            ]
          }
        }
      }
    },
    "preguntas_pendientes": {
      "type": "array",
      "items": {
        "type": "string"
      }
    }
  }
}
```
