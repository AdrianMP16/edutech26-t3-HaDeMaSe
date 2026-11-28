# WF6 Asistente de secretaría (Telegram)

Asistente interno para **asesores, secretaría y coordinación**. Se le pregunta por Telegram y responde con dos fuentes:

1. **Documentos del colegio (RAG):** los Google Docs de la carpeta `Conocimiento_RAG` del Drive del proyecto, indexados en un vector store. Son 17: los 4 originales de [`data/conocimiento/`](../data/conocimiento/) y 13 que agregó P2 el 28/11 (pensiones por grado, calendario, avisos, preguntas frecuentes, becas, transporte, uniformes y textos, clubes y servicios, trámites y certificados, normas ampliadas, cupos, directorio y guion para asesores).
   Desde el 28/11 también indexa la carpeta `Conocimiento_Familias` (ID `1HkPlU-Fcs_QbPv4rf9PiBQBPZIo93CAR`): los 10 documentos públicos del chatbot de familias ([`data/rag_familias/`](../data/rag_familias/)), con temas como inclusión y discapacidad o salud y bienestar. Las dos carpetas se juntan antes de indexar. Al revés no: el chatbot de familias (WF3e) no lee `Conocimiento_RAG`.
2. **Datos vivos del Sheet:** las pestañas `Leads`, `Documentos`, `Asesores`, `Certificados` y `Config`, que el agente lee como herramientas en cada pregunta.

| | |
|---|---|
| Workflow en n8n | `WF6 Asistente de secretaría (Telegram)`, ID `aZQGFhxhEetXPlOE` (proyecto de Diego, compartido con el equipo) |
| Bot | **@Asis_Secretaria_bot**, credencial `Telegram RAG` (no es el bot de WF1b) |
| Export | [`n8n/WF6_asistente_secretaria.json`](../n8n/WF6_asistente_secretaria.json) |
| Documentos | [`data/conocimiento/`](../data/conocimiento/) en el repo; en Drive, carpeta `Conocimiento_RAG` (ID `1ddG-qK2C-fpF432PtB-pbWt3r0rLgtbe`) |
| Utilidad de carga | `Utilidad: cargar conocimiento RAG` ([export](../n8n/Utilidad_cargar_conocimiento_RAG.json)): crea la carpeta y sube los documentos. **Ya se ejecutó; no volver a correrla** (crearía otra carpeta) |

## Cómo funciona

```mermaid
flowchart LR
    TG["Mensaje al bot"] --> A{"¿chat_id en Asesores<br/>o coordinador?"}
    A -- no --> NO["🔒 Tu chat_id es …"]
    A -- sí --> C{"Comando"}
    C -- /start --> B["Bienvenida con ejemplos"]
    C -- /actualizar --> D["Drive: Conocimiento_RAG<br/>+ Conocimiento_Familias"] --> E["Fragmentos + embeddings<br/>Gemini"] --> V[("Vector store<br/>rag_secretaria")]
    C -- pregunta --> G["Agente Gemini"]
    G -- documentos_colegio --> V
    G -- consultar_* --> S[("Google Sheet")]
    G --> R["Respuesta en Telegram"]
```

- **Modelo:** `gemini-3.1-flash-lite` (temperatura 0,2). **Embeddings:** `gemini-embedding-001`.
- **Sin memoria entre mensajes:** cada pregunta se responde sola. El nodo "Memoria por chat" sigue en el canvas pero desconectado: Gemini 3 rechaza (error 400 *Bad request*) el historial cuando trae llamadas a herramientas. Lo desconectó P2 el 28/11 a las 09:01.
- **Reglas del agente:** no inventa; dice de qué documento sale la respuesta; nombra a los asesores por su nombre (no por su id); enmascara cédulas; recuerda que los costos y los cupos se los confirma el asesor o secretaría a la familia; si hay varios leads parecidos, pregunta cuál.

## Uso

| Mensaje | Qué hace |
|---|---|
| `/start` o `/ayuda` | Bienvenida con preguntas de ejemplo |
| `/actualizar` | Vuelve a leer la carpeta de Drive y recarga el índice |
| Cualquier otra cosa | Pregunta al agente |

Ejemplos: *"¿Qué documentos pide la admisión?"*, *"¿Cuánto cuesta la pensión de 8vo?"*, *"¿En qué estado está el lead de María Hernández?"*, *"¿Qué hago si me llega un aviso 📩?"*.

## Mantenimiento

- **Autorizar a alguien:** que le escriba al bot; le responde su `chat_id`. Ponerlo en `telegram_chat_id` de una fila de `Asesores` (o en `Config.chat_id_coordinador`).
- **Cambiar o agregar documentos:** editar o subir Google Docs en la carpeta `Conocimiento_RAG` y mandar `/actualizar`.
- **Después de reiniciar n8n o de reactivar WF6:** mandar `/actualizar`. El índice es un *Simple Vector Store* en memoria: se pierde si n8n se reinicia, y lo que se indexa con una ejecución manual en el editor puede no estar en el proceso de producción.
- **Gasto:** cada mensaje es una ejecución del trial; `/actualizar` también.

## Pruebas (28/11)

| Prueba | Resultado |
|---|---|
| `/start` desde un chat autorizado | ✅ Bienvenida |
| `/actualizar` | ✅ 4 documentos, 12 fragmentos |
| "¿Qué documentos pide la admisión?" | ✅ Respondió citando el *Manual de admisiones 2027-2028*, con el link del formulario de `Config` |
| "¿Qué hago si me llega un aviso?" | ✅ Explicó los 4 tipos de aviso, citando la *Guía rápida para asesores* |
| "¿Cuánto cuesta la pensión de octavo?" | ✅ Matrícula USD 220 y pensión USD 265 (*Costos y formas de pago*), con el recordatorio de que el asesor los confirma |
| "¿En qué estado está el lead de María Hernández?" | ✅ Leyó `Leads` en vivo: María es la estudiante, su representante es Manolo Hernández y el estado es `documentos`. Respondía el asesor como "A1"; desde el 28/11 el agente usa `consultar_asesores` para dar el nombre |

Después de quitar la memoria (28/11, 09:01): "¿Cuántos leads están sin respuesta?" → 8, con la lista ✅; "¿Cuánto vale la pensión para 6to de básica?" → USD 245, matrícula USD 200, textos USD 140, citando *Pensiones y valores por grado* ✅. Antes de ese cambio, las preguntas fallaban con "No pude generar una respuesta".

Con los 17 documentos (P2 recargó el índice a las 08:41: "17 documentos, 67 fragmentos"), preguntas para probar: pensión de 9no (USD 265), ruta de bus por Sangolquí (Ruta 7, USD 85), cupo en 2do de bachillerato (lista de espera), qué le falta al expediente de Johanna Maldonado, cuántos leads están sin respuesta (8) e inicio de clases 2027-2028 (lunes 6 de septiembre de 2027).

Pendiente: un chat no autorizado (debe responder "🔒" con su `chat_id`) y volver a preguntar por un lead para confirmar que ahora dice el nombre del asesor.

## Límites

- El índice en memoria sirve para la demo; en producción iría en un vector store persistente (Supabase, Qdrant, Pinecone).
- Las herramientas leen las pestañas completas en cada pregunta. Con pocos cientos de filas va bien; con miles conviene filtrar.
- Los documentos son **ficticios**. Toda la información que llega a Gemini es de demo.

## Modelo de Gemini (cambio del 28/11)

Todos los workflows usan **`gemini-3.1-flash-lite`**. Antes usaban `gemini-3-flash-preview`, cuya cuota gratis es de **20 solicitudes al día por proyecto** y se agotó en las pruebas; WF4 y WF6 usaban `gemini-2.5-flash`, que Google ya no permite a proyectos nuevos ("no longer available to new users"). `gemini-3.1-flash-lite` respondió en 3 a 13 segundos en las pruebas. `gemini-3.8-flash` también funciona, pero tardó 63 segundos, más que el límite de 60 s de WF3 y WF3e.

Si la IA vuelve a fallar, WF1 tiene respaldo: la familia recibe un mensaje de espera y el coordinador un aviso por Telegram con el mensaje original.
