# Credenciales y cuentas del proyecto

Estado al 27/11/2026. Las credenciales ya están creadas y probadas en n8n. Este archivo dice **dónde están y cómo usarlas**, nunca los secretos: el repo es público. Tokens, claves y App Secret no se escriben aquí ni en el grupo de WhatsApp.

## n8n Cloud

- Instancia: `https://cubedesu.app.n8n.cloud`
- Las 4 credenciales viven en el proyecto personal de Rubiel y **ya están compartidas** con los otros 4 usuarios de la instancia (Diego, Haziel, Mateo y Selena). En tus nodos aparecen en la lista de credenciales: elígelas, **no crees duplicadas**. Puedes usarlas pero no ver sus secretos.
- Si se suma alguien nuevo a la instancia, Rubiel la comparte en **Credentials → la credencial → Sharing**.

| Credencial en n8n | Tipo | Para qué | Quién la usa |
|---|---|---|---|
| `Google Sheets account` | Google Sheets OAuth2 API | Leer y escribir el Sheet del proyecto | Todos (WF0–WF5) |
| `WhatsApp account` | WhatsApp API | **Enviar** mensajes por WhatsApp | WF0, WF1, WF2, WF3 |
| `Telegram account` | Telegram API | Avisos internos y botones | WF1, WF1b, WF2, WF3, WF4 |
| `Google Gemini(PaLM) Api account` | Google Gemini (PaLM) API | IA: extracción, respuestas y visión | WF1, WF3, WF4 |

Las 4 pasaron la prueba de conexión de n8n.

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
- Para agregar el 5.º destinatario: developers.facebook.com → la app → **Casos de uso → Conectar en WhatsApp → Paso 1. Pruébalo → Destinatario → Administrar lista de números de teléfono**.

## Telegram

- Bot creado con @BotFather; su token está solo en la credencial `Telegram account`.
- **Un solo Telegram Trigger activo por bot: WF1b Callbacks Telegram.** Recibe todos los clics de botones y reparte por el prefijo del `callback_data`:
  - `contactado:<lead_id>` → WF1 (asesor contactó al interesado)
  - `pago:<comprobante>` → **P4 conecta aquí** la confirmación de colecturía (hay un nodo `Pago: lo conecta P4` esperando)
- Para que el bot pueda escribirle a alguien, esa persona tiene que abrir el bot y tocar **Iniciar** primero.
- `chat_id`: sacarlo **antes de activar WF1b** con `https://api.telegram.org/bot<TOKEN>/getUpdates`. Con WF1b activo, `getUpdates` da error 409; en ese caso, que la persona le escriba a **@userinfobot**.

## Gemini

- Clave propia de Google AI Studio en la credencial `Google Gemini(PaLM) Api account`.
- Capa gratuita: si responde **429**, activen *Retry On Fail* en el nodo (WF1 ya lo tiene).
- **Solo datos ficticios**: en la capa gratuita Google puede usar lo que se envía.

## Google Sheets

- La credencial se autorizó con una cuenta de Google. **El Sheet del proyecto tiene que ser de esa cuenta o estar compartido con ella como Editor**, si no los nodos no lo ven.
- Columnas que agregó P2 al contrato (P5, por favor créalas):
  - `Leads.sector`
  - `Config.link_formulario_documentos` (el link del formulario de WF3)

## Pendiente

- [ ] P5: crear el Sheet con las 7 pestañas y compartirlo con la cuenta de la credencial.
- [ ] Cada uno: elegir el Sheet en sus nodos de Google Sheets.
- [x] Rubiel: compartir las credenciales con los usuarios de n8n del equipo.
- [ ] P1: credencial WhatsApp OAuth API para el Trigger de WF0.
- [ ] Asesores y coordinador: tocar **Iniciar** en el bot y pasar su `chat_id` para la pestaña `Asesores`.
