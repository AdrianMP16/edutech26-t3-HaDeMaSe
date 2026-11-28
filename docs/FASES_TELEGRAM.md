# Bot de asesores: agendar el pago y leer la factura

El bot de Telegram de asesores (el de WF1b) hace 3 cosas:

| Fase | Qué hace | Workflow | Estado |
|---|---|---|---|
| 1 | **[Ya lo contacté]**: marca al lead como contactado | WF1 / WF1b (P2) | ✅ Funciona |
| 2 | **[📅 Agendar pago]**: el administrador escribe una fecha, se crea el evento en Google Calendar y se avisa al representante por WhatsApp | **WF10 Agendar pago** (P1) | ⏳ Falta la credencial de Google Calendar y conectarlo en WF1b |
| 3 | **Foto de la factura**: Gemini la desglosa, se guarda en `Pagos` y WF7 le envía a la familia el total, el abono y el saldo | **WF8 Leer factura** (P1) + **WF7 Alertas de pago** (P3) | ⏳ Publicado; falta conectarlo en WF1b |

Todo lo que recibe el bot entra por **WF1b**, porque un bot de Telegram tiene un solo webhook. WF10 y WF8 no tienen trigger propio: WF1b los llama.

| Workflow | ID | Lo llama | Aceptan llamadas de |
|---|---|---|---|
| WF10 Agendar pago | `hKvZhLXTl4goWpgk` | WF1b | cualquier workflow |
| WF8 Leer factura | `45WnGCYYIt5AltWw` | WF1b | cualquier workflow |
| WF7 Alertas de pago de matrícula (P3) | `t1gh1EM0BroQTQmX` | WF8 | cualquier workflow |

## Fase 2: agendar el pago (WF10)

```mermaid
sequenceDiagram
    participant A as Administrador (Telegram)
    participant B as WF1b
    participant W as WF10
    participant G as Gemini
    participant C as Google Calendar
    participant F as Familia (WhatsApp)
    A->>B: toca [📅 Agendar pago] (agendar:L-123)
    B->>W: update completo
    W->>A: "📅 Agendar pago… #AGENDAR L-123 · Responde con el día y la hora"
    A->>B: responde "martes 3 a las 10"
    B->>W: update completo
    W->>G: ¿qué fecha es "martes 3 a las 10"?
    G-->>W: 2026-12-03T10:00-05:00
    W->>C: evento "💰 Pago de matrícula — Manolo Hernández" (30 min)
    W->>F: "Te esperamos el jueves 3 de diciembre a las 10:00…"
    W->>A: "✅ Cita de pago agendada"
```

- **Nombre del representante:** el que Gemini leyó de su cédula (ver "Pedido a P3"); si no está, el de `Leads`.
- Si la fecha no se entiende o ya pasó, el bot vuelve a pedirla.
- La respuesta del administrador se reconoce porque responde al mensaje que lleva `#AGENDAR <lead_id>`. Telegram abre la respuesta sola (*force reply*).
- **WhatsApp:** con el número de prueba, el aviso solo le llega a la familia si escribió en las últimas 24 horas. En producción hace falta una plantilla aprobada por Meta.

## Fase 3: leer la factura (WF8 → WF7)

```mermaid
flowchart LR
    A["Foto o PDF de la factura<br/>(Telegram)"] --> B["WF1b"] --> C["WF8"]
    C --> G["Gemini: número, fecha, RUC,<br/>cliente, cédula, conceptos,<br/>subtotal, IVA, total, clave de acceso"]
    G --> V{"¿Es factura, cuadra<br/>y es de un lead?"}
    V -- no --> X["Telegram: ⚠️ por qué no se registró"]
    V -- sí --> P[("Pagos<br/>cédula del estudiante")]
    P --> W7["WF7 (P3)"] --> F["WhatsApp a la familia:<br/>total · abono · saldo<br/>o 🎉 matrícula pagada"]
    V -- sí --> OK["Telegram: 🧾 Factura leída"]
```

**Cómo encuentra a la familia**, en orden:
1. La cédula del cliente de la factura contra las **cédulas de representante verificadas** en `Documentos` (las que dejó WF3/WF3d). Un RUC de persona natural sirve: empieza con la cédula.
2. El nombre del cliente contra `Leads.representante`, sin tildes y con al menos 2 nombres o apellidos iguales. Si hay varias familias parecidas, no adivina: le pide al administrador que reenvíe la foto con el nombre del estudiante.

**Qué guarda en `Pagos`** (el formato que usa WF7):

| comprobante | cedula | monto | concepto | fecha | confirmado |
|---|---|---|---|---|---|
| número de la factura | **cédula del estudiante** (de `Documentos` o, si no, de `Estudiantes` por nombre) | total de la factura | `Matrícula 2027-2028` | fecha de emisión | `sí` |

Después llama a **WF7** con `cedula`, `comprobante`, `monto` y `concepto`, y WF7 le avisa a la familia.

**No registra** (y le explica al administrador por qué) si: no es una factura, no se lee, no tiene total, no encuentra a la familia, no encuentra la cédula del estudiante, o esa factura ya está en `Pagos`. Si el total no cuadra con subtotal − descuento + IVA, o la clave de acceso no tiene 49 dígitos, la registra pero lo avisa.

## Para conectar

### Rubiel / P2: crear la credencial de Google Calendar

En n8n, **Create → Credential → Google Calendar OAuth2 API**, con el Gmail del proyecto, nombre **`Google Calendar account`**. Compártela con Diego. Los eventos van al calendario principal de esa cuenta.

### P2: WF1b (3 cambios) y WF1 (1 botón)

1. **WF1b → Telegram Trigger → Updates:** además de `callback_query`, marcar **`message`**.
2. **WF1b**, en el reparto, agregar 3 salidas. Las tres llaman con **Execute Workflow**, *Mode: Run once with all items*, *Wait for sub-workflow: off*, pasando el update tal cual:

   | Si… | Llama a |
   |---|---|
   | `callback_query.data` empieza con `agendar:` | WF10 `hKvZhLXTl4goWpgk` |
   | `message.reply_to_message.text` contiene `#AGENDAR` | WF10 `hKvZhLXTl4goWpgk` |
   | `message.photo` existe, o `message.document.mime_type` es PDF o imagen | WF8 `45WnGCYYIt5AltWw` |

   Cualquier otro mensaje de texto se ignora.
3. En esos Execute Workflow: *Settings → On Error → Continue*.
4. **WF1**, en el aviso de asignación al asesor, agregar un segundo botón junto a [Ya lo contacté]: texto **`📅 Agendar pago`**, `callback_data` = **`agendar:{{ id del lead }}`**.

### P3: guardar el nombre de la cédula

Hoy WF3/WF3d guardan en `Documentos.observacion_ia` solo `"Cédula 1712345678 verificada."`. Gemini sí lee el nombre (`nombre_visible`), pero no se guarda. Para que WF10 use el nombre oficial del representante, cambiar ese texto a:

```
Cédula 1712345678 de MANOLO JAVIER HERNANDEZ verificada.
```

(en `wa_interpretar.js` e `interpretar.js`: `` `Cédula ${num} de ${nombre_visible} verificada.` `` cuando haya nombre). WF8, WF10 y WF7 siguen leyendo la cédula igual, porque buscan `Cédula <10 dígitos>`.

## Pruebas pendientes

- [ ] Fase 3: mandar al bot de asesores la foto de una **factura ficticia** a nombre de un representante que ya envió su cédula por WhatsApp → "🧾 Factura leída", fila nueva en `Pagos` y WhatsApp de WF7 a la familia.
- [ ] Fase 3: la misma factura otra vez → "ya está registrada en Pagos".
- [ ] Fase 2: [📅 Agendar pago] → responder "mañana a las 10" → evento en Calendar, WhatsApp a la familia y confirmación.

Las facturas y cédulas de prueba tienen que ser **ficticias**: las imágenes van a la capa gratuita de Gemini.
