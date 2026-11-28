# Uso de IA

Usamos IA de dos maneras: **dentro del producto**, como parte de los workflows, y **para construirlo**, como asistente del equipo.

## IA dentro del producto

| Dónde | Modelo | Para qué | Salvaguarda |
|---|---|---|---|
| WF1 Nuevo lead | Google Gemini (Flash) | Extraer del mensaje de WhatsApp el nombre del representante, del estudiante, el curso y el sector | Si un dato no aparece, queda vacío y el bot lo pide; nunca se inventa |
| WF1 Nuevo lead | Google Gemini (Flash) | Redactar la respuesta a la familia | Solo puede usar la información de `Config`; precios, cupos y fechas los confirma un asesor |
| WF3 Documentos | Google Gemini (Flash, visión) | Revisar cada documento: tipo, legibilidad, número y nombre visibles, caducidad | La IA solo filtra lo incompleto o ilegible; ante la duda pide volver a subir. La aprobación final es de secretaría |

Toda la información que se envía a Gemini es **ficticia**: en la capa gratuita, Google puede usar lo que recibe para mejorar sus productos.

## IA para construir el proyecto

| Herramienta | Quién | Para qué |
|---|---|---|
| Claude (Claude Code) | P2 | Plan de trabajo, README y documentación; construcción y pruebas de WF1, WF1b y WF2 en n8n mediante el servidor MCP de n8n; creación del Sheet con datos ficticios; configuración guiada de credenciales, de la app de Meta y del webhook de WhatsApp |
| Claude (agente) | P3 | Construcción y documentación de WF3, WF3b y WF3c |

Todo lo que generó la IA lo revisó y probó el equipo antes de subirlo. Las credenciales, tokens y aceptación de términos los gestionaron personas del equipo; la IA no tuvo acceso a secretos.

> Cada integrante agrega aquí las herramientas de IA que usó para su parte.
