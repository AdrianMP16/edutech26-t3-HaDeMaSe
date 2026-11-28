# Credenciales y cuentas del proyecto

Estado al 27/11/2026. Las credenciales ya están creadas y probadas en n8n. Este archivo dice **dónde están y cómo usarlas**, nunca los secretos: el repo es público. Tokens, claves y App Secret no se escriben aquí ni en el grupo de WhatsApp.

## n8n Cloud

- Instancia: `https://cubedesu.app.n8n.cloud`
- Las 7 credenciales viven en el proyecto personal de Rubiel y **ya están compartidas** con los otros 4 usuarios de la instancia (Diego, Haziel, Mateo y Selena). En tus nodos aparecen en la lista de credenciales: elígelas, **no crees duplicadas**. Puedes usarlas pero no ver sus secretos.
- Si se suma alguien nuevo a la instancia, Rubiel la comparte en **Credentials → la credencial → Sharing**.

| Credencial en n8n | Tipo | Para qué | Quién la usa |
|---|---|---|---|
| `Google Sheets account` | Google Sheets OAuth2 API | Leer y escribir el Sheet del proyecto | Todos (WF0–WF5) |
| `WhatsApp account` | WhatsApp API | **Enviar** mensajes por WhatsApp | WF0, WF1, WF2, WF3 |
| `Telegram account` | Telegram API | Avisos internos y botones | WF1, WF1b, WF2, WF3, WF4 |
| `Google Gemini(PaLM) Api account` | Google Gemini (PaLM) API | IA: extracción, respuestas y visión | WF1, WF3, WF4 |
| `Google Drive account` | Google Drive OAuth2 API | Carpetas de aspirantes, copiar plantilla, exportar PDF | WF3, WF4 |
| `Gmail account` | Gmail OAuth2 API | Correos: qué volver a subir (WF3) y envío del certificado (WF4) | WF3, WF4 |
| `Google Docs account` | Google Docs OAuth2 API | Reemplazar marcadores en la plantilla del certificado | WF4 |
| `Telegram RAG` | Telegram API | Bot propio del asistente interno (@Asis_Secretaria_bot), **distinto** del bot de WF1b | WF6 |
| `Google Calendar account` | Google Calendar OAuth2 API | Crear el evento de la cita de pago de matrícula (calendario principal de la cuenta del proyecto) | WF10 |

Las 7 están conectadas y compartidas con todo el equipo. Drive, Gmail y Docs se autorizaron con la **misma cuenta de Google** que Sheets, así que ven el Sheet, las carpetas y la plantilla de esa cuenta, y los correos salen desde ella.

## Workflows de P2 (IDs en n8n)

| Workflow | ID | Estado | Notas |
|---|---|---|---|
| WF1 Nuevo lead | `c2WxU9rG6Ldb57ay` | Publicado | Lo llama WF0 Router. *This workflow can be called by*: **Any workflow**. Entrada: modo *Accept all data* (`telefono`, `texto`, `nombre_perfil`…) |
| WF1b Callbacks Telegram | `3WoxDkLQowvWv6NI` | Activo | Único Telegram Trigger del bot: clics (`contactado:`, `pago:`, `exp:`, `agendar:`) y mensajes (`#AGENDAR` → WF10, fotos/PDF → WF8) |
| WF2 Vigilante | `sFDK7tGfgvmULXGp` | **Inactivo** | Activarlo 30 minutos antes de la demo |
| WF11 Cobranza de pensiones | `t6emMKuHf12pyzDz` | Inactivo (schedule 08:00) | Demo: `GET /webhook/cobranza-demo-p2` o ejecución manual. Lee la pestaña `Pensiones`; reglas en [COBRANZA.md](COBRANZA.md) |

### Contrato con WF2: "¿Responde la familia?"

WF2 manda recordatorios mientras `Leads.proximo_recordatorio` tenga fecha. Cuando una familia ya contactada escribe (ruta `otro` de WF0), hay que cortarlos. En WF0, ruta `otro`, un nodo **Google Sheets → Update row** en `Leads`, coincidencia por `id`:

| Columna | Valor |
|---|---|
| `id` | `{{ $json.lead.id }}` |
| `proximo_recordatorio` | `{{ ['contactado','sin_respuesta'].includes(String($json.lead.estado).toLowerCase()) ? '' : $json.lead.proximo_recordatorio }}` |
| `estado` | `{{ String($json.lead.estado).toLowerCase() === 'sin_respuesta' ? 'contactado' : $json.lead.estado }}` |

Solo borra la fecha si el lead ya fue contactado: si sigue `asignado`, se conserva para que igual salga la alerta de "nadie lo contactó". Usar *Cell format: RAW*.

Para la demo `Config.horas_sin_contacto = 2`: con `modo_demo = sí`, la alerta al coordinador sale a los 2 minutos, como dice el guion.

## WhatsApp (Meta)

| Dato | Valor |
|---|---|
| App de Meta | `AdmisionesHademase` (App ID `4390336021208236`) |
| Portafolio comercial | `AdmisionesHademase` |
| Número de prueba | `+1 555 166 8938` |
| Phone number ID | `1501278489733197` (va en el campo **Phone Number ID** de cada nodo WhatsApp → Send) |
| WhatsApp Business Account ID | `1192034466484493` |
| Destinatarios verificados | 4 de 5 (queda 1 cupo). Solo esos celulares reciben mensajes |

- **Token:** es del usuario del sistema `n8n-hademase` (Meta Business → Usuarios del sistema), con permisos `whatsapp_business_messaging` y `whatsapp_business_management`. **Vence a los 60 días (≈ 26/01/2027)**, así que ya no hay que regenerarlo el sábado a las 08:00. Si se filtra: Meta Business → Usuarios del sistema → `n8n-hademase` → **Revocar tokens**.
- **WhatsApp Trigger (solo P1):** necesita otra credencial, **WhatsApp OAuth API**, con Client ID = App ID y Client Secret = App Secret. El App Secret está en developers.facebook.com → la app → **Configuración → Básica**; Rubiel es administrador de la app y puede dar acceso a P1 en **Roles de la app**.
- **Un solo WhatsApp Trigger activo** para toda la app (WF0). Los demás workflows solo *envían*.
- **Recepción de mensajes comprobada el 28/11/2026:** un mensaje real al número de prueba llega a WF0 y el bot responde. Para que funcione hicieron falta dos cosas, ya resueltas:
  1. **La app está publicada** (Meta → la app → Publicar). Sin publicar, Meta solo entrega los webhooks de prueba del panel, nunca mensajes reales. Política de privacidad: [docs/PRIVACIDAD.md](PRIVACIDAD.md).
  2. **La cuenta de WhatsApp de prueba tiene suscrita la app AdmisionesHademase** (`POST /{WABA_ID}/subscribed_apps`). Si los mensajes dejan de llegar, ejecuten en n8n el workflow `Utilidad: revisar suscripción WhatsApp`: solo consulta y debe listar `AdmisionesHademase`.
- Para agregar el 5.º destinatario: developers.facebook.com → la app → **Casos de uso → Conectar en WhatsApp → Paso 1. Pruébalo → Destinatario → Administrar lista de números de teléfono**.

## Telegram

- Bot creado con @BotFather; su token está solo en la credencial `Telegram account`.
- **Un solo Telegram Trigger activo por bot: WF1b Callbacks Telegram.** Recibe todos los clics de botones y reparte por el prefijo del `callback_data`:
  - `contactado:<lead_id>` → WF1 (asesor contactó al interesado)
  - `pago:<comprobante>` → llama a **WF4 Certificado** (trigger `Pago confirmado (desde WF1b)`, P4). Conectado y probado el 28/11/2026
  - `exp:ok|no:<cédula>:<teléfono>` → llama a **WF3b Decisión de secretaría** (P3). Conectado y probado el 28/11/2026
  - `agendar:<lead_id>` (botón 📅 Agendar pago del aviso de WF1) y la **respuesta** al mensaje del bot que lleva `#AGENDAR <lead_id>` → llama a **WF10 Agendar pago** (Google Calendar + WhatsApp a la familia). Probado el 28/11/2026
  - **Foto o PDF** enviado al bot → llama a **WF8 Leer factura**, solo si lo manda un `chat_id` de `Asesores` o `Config.chat_id_coordinador`. Para probarlo: [data/pruebas/factura_demo_001-001-000000901.pdf](../data/pruebas/factura_demo_001-001-000000901.pdf) (ficticia, a nombre de Carolina Carrera, `L-DEMO-16`)
- WF1b escucha `callback_query` **y** `message`. Los textos sueltos se ignoran.
- **WF6 Asistente de secretaría** (P1, `aZQGFhxhEetXPlOE`) usa **otro bot**, con la credencial `Telegram RAG`. Nunca le pongan `Telegram account`: su Trigger le quitaría el webhook a WF1b. Después de activarlo o reiniciar n8n, manden `/actualizar` al asistente para cargar el índice.
- Para que el bot pueda escribirle a alguien, esa persona tiene que abrir el bot y tocar **Iniciar** primero.
- `chat_id`: sacarlo **antes de activar WF1b** con `https://api.telegram.org/bot<TOKEN>/getUpdates`. Con WF1b activo, `getUpdates` da error 409; en ese caso, que la persona le escriba a **@userinfobot**.

## Gemini

- Clave propia de Google AI Studio en la credencial `Google Gemini(PaLM) Api account`.
- Capa gratuita: si responde **429**, activen *Retry On Fail* en el nodo (WF1 ya lo tiene).
- **Solo datos ficticios**: en la capa gratuita Google puede usar lo que se envía.

## Google Sheets

- **Sheet del proyecto: `Secretaría sin filas - Datos (demo)`**
  - ID: `1S9Tn1Sr-qTXWvTwMfB-FPSYaW1AdSbb4ArRgfHNGSFk`
  - En cada nodo de Google Sheets: **Document → By ID** y pegar ese ID (o elegirlo en **From list**). La pestaña va en **Sheet → By Name**.
- Lo creó el workflow `Utilidad: crear Sheet del proyecto` con la credencial `Google Sheets account`, así que pertenece a la misma cuenta de Google y todos los nodos lo ven sin compartir nada más. **No vuelvan a ejecutar esa utilidad**: crearía otro Sheet.
- Abrirlo en el navegador requiere que esa cuenta de Google se lo comparta a tu correo.
- **Carpeta de Drive para WF3:** `Documentos_Aspirantes` en la raíz del Drive de la misma cuenta, ID `17Bvu4AnGKDhjYcCZ3b1Xjn83dgHBJ3HN`. La creó el workflow `Utilidad: crear carpeta Documentos_Aspirantes` (no lo vuelvan a ejecutar: crearía otra).
- Datos ficticios: Config (1), Asesores (3), Leads (75, en los 8 estados), Documentos (84 filas de expedientes), Estudiantes (20), Pagos (10: 8 confirmados y 2 sin confirmar), Certificados (2: uno `vigente` y uno `revocado`, para probar WF5). Detalle en [data/README.md](../data/README.md).
- Columnas extra que agregó P2 al contrato (ya creadas): `Leads.sector`, `Config.link_formulario_documentos` (= `https://cubedesu.app.n8n.cloud/form/documentos`, el formulario de WF3) y `Config.chat_id_coordinador` (a quién avisa WF2 cuando nadie contactó a un interesado; por ahora el de Rubiel).
- Los teléfonos de `Leads` son `5939900000NN`: falsos a propósito, para no chocar con los celulares verificados.
- `Asesores`: los 3 asesores de prueba tienen como `telegram_chat_id` el de Rubiel, así que todos los avisos de asignación le llegan a él durante las pruebas. Para la demo, cambien cada fila por el `chat_id` de quien haga de asesor (que antes toque **Iniciar** en el bot).

## Pendiente

- [x] Crear el Sheet con las 7 pestañas y datos ficticios.
- [ ] Cada uno: poner el ID del Sheet en sus nodos de Google Sheets (WF1 y WF1b ya lo tienen).
- [x] Rubiel: compartir las credenciales con los usuarios de n8n del equipo.
- [x] P1: credencial WhatsApp OAuth API para el Trigger de WF0.
- [ ] Asesores y coordinador: tocar **Iniciar** en el bot y pasar su `chat_id` para la pestaña `Asesores`.
