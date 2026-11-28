# Uso de IA

Usamos IA de dos maneras: **dentro del producto**, como parte de los workflows, y **para construirlo**, como asistente del equipo.

## IA dentro del producto

| Dónde | Modelo | Para qué | Salvaguarda |
|---|---|---|---|
| WF1 Nuevo lead | Google Gemini (Flash) | Extraer del mensaje de WhatsApp el nombre del representante, del estudiante, el curso y el sector | Si un dato no aparece, queda vacío y el bot lo pide; nunca se inventa |
| WF1 Nuevo lead | Google Gemini (Flash) | Redactar la respuesta a la familia | Solo puede usar la información de `Config`; precios, cupos y fechas los confirma un asesor |
| WF6 Asistente de secretaría | Google Gemini (`gemini-3-flash-preview` + embeddings `gemini-embedding-001`) | Responder por Telegram las preguntas internas de asesores y secretaría con RAG sobre los documentos del colegio y lectura de las pestañas del Sheet | Solo responde a chat_id autorizados; no inventa (si no está en los documentos o el Sheet, lo dice); cita el documento; enmascara cédulas; los costos los confirma el asesor |
| WF0 Router | Google Gemini (`gemini-3-flash-preview`, audio) | Transcribir las notas de voz que la familia manda por WhatsApp, para tratarlas como un mensaje de texto | Si no hay voz entendible (ruido, música o silencio), Gemini responde `SIN_VOZ` y el bot pide que lo escriba; no se inventa el mensaje |
| WF3e Asistente para familias | Google Gemini 3 Flash | Responder por WhatsApp las preguntas de las familias con los documentos públicos del colegio y solo sus propios datos | Sin herramientas: el contexto se arma filtrado por el teléfono de quien escribe; excluye documentos internos; no puede cambiar nada; ante la duda manda a un especialista |
| WF3 / WF3d Documentos | Google Gemini 3 Flash (visión, imágenes y PDF) | Identificar qué documento envió la familia por WhatsApp y revisar cada documento: tipo, legibilidad, número y nombre visibles, caducidad | La IA solo filtra lo incompleto o ilegible; ante la duda pide volver a subir. La aprobación final es de secretaría |
| WF4 Certificado | Google Gemini (`gemini-2.5-flash`, visión) | Leer la foto del comprobante de pago (banco, monto, fecha, número) cuando el pago no aparece confirmado en `Pagos` | La IA no aprueba nada: solo resume la foto para colecturía, que confirma el pago con un botón en Telegram |
| WF9d Asistente del panel | Google Gemini (`gemini-flash-latest`) | Responder en el chat flotante del panel administrativo las preguntas internas, con los mismos documentos de `Conocimiento_RAG` que usa WF6 y los datos del Sheet | Solo con la clave del panel; no inventa (si no está en los documentos o el Sheet, lo dice); cita el documento; enmascara cédulas; si Gemini está saturado, avisa en vez de responder |

Toda la información que se envía a Gemini es **ficticia**: en la capa gratuita, Google puede usar lo que recibe para mejorar sus productos.

## IA para construir el proyecto

| Herramienta | Quién | Para qué |
|---|---|---|
| Claude (Claude Code) | P2 | Plan de trabajo, README y documentación; construcción y pruebas de WF1, WF1b y WF2 en n8n mediante el servidor MCP de n8n; conexión de WF1b con WF3b, WF4, WF8 y WF10; creación del Sheet con datos ficticios y de los 13 documentos ficticios del RAG (`data/rag/`); búsqueda y verificación de cifras para `docs/EVIDENCIA.md`; configuración guiada de credenciales, de la app de Meta y del webhook de WhatsApp; diagnóstico de WF6 (memoria y cuota de Gemini); escenas del video del pitch (SVG generados por script y animados en Jitter), música de fondo sintetizada por código y PDF del pitch (`pitch/`) |
| Claude (Claude Code) | P1 | Construcción de WF0 Router, WF5 Verificación y WF6 Asistente de secretaría (RAG) en n8n mediante el servidor MCP de n8n (notas de voz, mensajes repetidos, comprobación del PDF por SHA-256, agente con vector store); redacción de los documentos ficticios de `data/conocimiento/`; pruebas con ejecuciones reales; guías `docs/P1.md` y `docs/RAG.md` y análisis de errores; configuración guiada del webhook de WhatsApp en Meta |
| Claude (Claude Code) | P3 | Diseño y construcción de WF3, WF3b y WF3c en n8n mediante el servidor MCP de n8n; código de los nodos Code (validación de cédula por módulo 10, reglas sobre la respuesta de Gemini, puntaje del expediente) y sus 11 pruebas automáticas en `n8n/wf3-codigo/`; pruebas en n8n con datos simulados; documentación en `docs/P3.md`; integración de ramas y commits |
| Claude (Claude Code) | P4 | Diseño de la plantilla del certificado; construcción, validaciones y pruebas de WF4 en n8n mediante el servidor MCP de n8n; creación de la plantilla y la carpeta `Certificados` en la cuenta del proyecto; panel administrativo WF9 (estadísticas, asesores, acciones), WF9b Registrar mensaje, WF9c Contactar asesor, WF9d chat del panel y WF9e chat con la familia; documentación en `docs/P4.md` |

Todo lo que generó la IA lo revisó y probó el equipo antes de subirlo. Las credenciales, tokens y aceptación de términos los gestionaron personas del equipo; la IA no tuvo acceso a secretos.

> Cada integrante agrega aquí las herramientas de IA que usó para su parte.
