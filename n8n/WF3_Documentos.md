# WF3 Documentos (P3)

Revisión automática de los documentos de admisión. La familia sube sus archivos en un formulario. El sistema valida los datos, Gemini revisa cada archivo y el expediente se puntúa. Si falta algo, la familia recibe por WhatsApp **exactamente** qué corregir y un link para subir **solo eso**. Cuando el expediente llega al 100%, secretaría lo aprueba con un botón en Telegram.

| Workflow | ID en n8n | Archivo | Qué hace |
|---|---|---|---|
| **WF3 Documentos** | `qIQUWibq3OMZr8DO` | [`WF3_Documentos.json`](WF3_Documentos.json) | Formulario, validación, revisión con IA, puntaje y avisos |
| **WF3b Decisión de secretaría** | `KOdqDWBLLjRG9aLT` | [`WF3b_Decision_secretaria.json`](WF3b_Decision_secretaria.json) | Botones Aprobar / Pedir corrección (lo llama WF1b) |
| **WF3c Resumen diario** | `pq4icejsg19MVfdg` | [`WF3c_Resumen_diario.json`](WF3c_Resumen_diario.json) | Resumen a secretaría cada día a las 08:00 (inactivo) |

El código de los nodos Code y sus pruebas están en [`wf3-codigo/`](wf3-codigo/): `node workflows/wf3-codigo/test.js` corre 11 pruebas.

## Flujo

```mermaid
flowchart LR
    F["Formulario<br/>/form/documentos"] --> V{"Validar datos<br/>cédula módulo 10,<br/>nombres, celular"}
    V -- inválidos --> WI["WhatsApp: qué dato corregir"]
    V -- válidos --> P["Leer envíos anteriores"]
    P --> S["Separar archivos"] --> H["Hash SHA-256"] --> D["Drive"]
    D --> T{"¿Imagen o PDF?"}
    T -- imagen --> GI["Gemini imagen"]
    T -- PDF --> GP["Gemini PDF"]
    GI & GP --> I["Reglas: legible, tipo,<br/>número, nombre,<br/>caducidad, duplicado"]
    I --> R["Sheets: Documentos"] --> C["Consolidar<br/>puntaje 0–100%"] --> L["Sheets: Leads.estado"]
    L --> X{"¿100%?"}
    X -- sí --> TG["Telegram a secretaría<br/>✅ Aprobar / ❌ Corrección"] --> WC["WhatsApp: ¡completo!"]
    X -- no --> WF["WhatsApp: ✅/❌ por documento<br/>+ link prellenado"]
    TG -. clic .-> B["WF1b → WF3b"]
```

## Verificaciones

| # | Verificación | Dónde | Cómo |
|---|---|---|---|
| 1 | **Cédula ecuatoriana válida** | Validar datos | Algoritmo oficial módulo 10: provincia 01–24 o 30, tercer dígito < 6 y dígito verificador. Rechaza `1234567890` al instante, sin gastar IA |
| 2 | Cédulas distintas, nombres completos y celular de Ecuador | Validar datos | Normaliza el celular al formato de WF1: `0991234567` → `593991234567` |
| 3 | Legible y del tipo correcto | Gemini + reglas | Borroso, cortado o documento equivocado → se pide de nuevo con el motivo |
| 4 | **Número de cédula = el escrito** | Interpretar | Compara los dígitos que lee la IA con los que escribió el representante |
| 5 | **Nombre en la cédula = el declarado** | Interpretar | Compara sin tildes ni mayúsculas; deben coincidir al menos 2 nombres o apellidos |
| 6 | **Cédula caducada** | Interpretar | Si la fecha de expiración ya pasó, pide una cédula vigente |
| 7 | **Archivo duplicado** | Hash + Interpretar | El mismo archivo subido en dos campos se detecta por su SHA-256 |
| 8 | PDF además de fotos | ¿Imagen o PDF? | Las imágenes van a Gemini *image analyze* y los PDF a *document analyze* |

## Puntaje y reenvío de solo lo que falta

- Cada expediente tiene un **puntaje** (documentos válidos / 4) y una barra: `🟩🟩🟩⬜ 75%`.
- WF3 lee los envíos anteriores en `Documentos` (por `lead_id` = cédula). **Lo que ya estaba bien se conserva**, así que la familia sube solo lo que falló. Lo nuevo siempre reemplaza a lo anterior.
- El WhatsApp de faltantes trae un **link con los datos ya llenos**: `/form/documentos?email=…&cedula=…`.
- `Leads.estado` se actualiza a `documentos` o `completo`, buscando el lead por `telefono`.

## Aprobación de secretaría (WF3b) — P2 debe conectarlo

Con el expediente al 100%, secretaría recibe en Telegram los botones **✅ Aprobar** y **❌ Pedir corrección**. Su `callback_data` es:

```
exp:ok:<cédula>:<teléfono>     exp:no:<cédula>:<teléfono>
```

**P2:** en WF1b Callbacks Telegram, agrega una rama para el prefijo `exp:` que llame con *Execute Workflow* a **WF3b Decisión de secretaría** (`KOdqDWBLLjRG9aLT`) con estas entradas:

| Entrada de WF3b | Valor en el Telegram Trigger |
|---|---|
| `callback_data` | `{{ $json.callback_query.data }}` |
| `callback_query_id` | `{{ $json.callback_query.id }}` |
| `chat_id` | `{{ $json.callback_query.message.chat.id }}` |
| `message_id` | `{{ $json.callback_query.message.message_id }}` |
| `message_text` | `{{ $json.callback_query.message.text }}` |
| `usuario` | `{{ $json.callback_query.from.first_name }}` |

WF3b ya permite que lo llame cualquier workflow (`callerPolicy: any`). Responde el clic, edita el mensaje ("✅ Aprobado por Ana el 28/11 10:15"), avisa a la familia por WhatsApp y, si se pidió corrección, devuelve el lead a `documentos`.

## Respuesta de la IA

```json
{ "tipo_detectado": "", "coincide_con_requerido": true, "legible": true, "nombre_visible": "",
  "numero_visible": "", "fecha_expiracion": "AAAA-MM-DD", "observacion": "" }
```

Si Gemini no devuelve un JSON válido o falla (por ejemplo, error 429 después de 3 reintentos), ese archivo se marca para volver a subirlo: nunca se aprueba por error. La IA solo filtra lo incompleto o ilegible; la decisión final es de secretaría.

## Estado de configuración

Listo:

- [x] Credenciales compartidas: Gemini, Google Sheets, Telegram y WhatsApp (Phone number ID `1501278489733197`)
- [x] Probado en n8n con datos simulados: validación, hash y duplicados, ruta de PDF, puntaje del 50%, reenvío que completa al 100% y WF3b
- [x] El WF3 anterior (`BKAwzrAEfOJdb8pA`) quedó archivado para que no choque el path `/form/documentos`
- [x] Sheet `Secretaría sin filas - Datos (demo)` (`1S9Tn1Sr-qTXWvTwMfB-FPSYaW1AdSbb4ArRgfHNGSFk`) en todos los nodos de Sheets de WF3, WF3b y WF3c. Las columnas de `Documentos` y `Leads` coinciden con el contrato
- [x] `Gmail account` asignada y los dos correos activados
- [x] `Config.link_formulario_documentos` ya apunta a `/form/documentos` (lo dejó P5)
- [x] P2 conectó el prefijo `exp:` en WF1b: la rama **exp (WF3b)** llama a WF3b con las 6 entradas del contrato
- [x] Drive activo: cada aspirante tiene su carpeta `Aspirante_<cédula>` dentro de `Documentos_Aspirantes` (`17Bvu4AnGKDhjYcCZ3b1Xjn83dgHBJ3HN`), y el link de cada archivo queda en `Documentos.archivo_drive`

- [x] **Chat de secretaría:** se lee de la pestaña `Asesores` (primer `telegram_chat_id`; hoy es el de Rubiel). Para usar otro chat, escríbelo en `chat_id_secretaria` del nodo **Ajustes** de WF3 o WF3c
- [x] **WF3 publicado:** el formulario está activo en https://cubedesu.app.n8n.cloud/form/documentos

Pendiente:

- [ ] Prueba real desde el formulario con fotos ficticias (las 4 de abajo)
- [ ] WF3c: activarlo solo si se quiere el resumen diario (gasta 1 ejecución por día)

## Pruebas para la demo

Con datos ficticios y cédulas que pasen el módulo 10:

1. **Cédula inventada** (`1234567890`) → llega al instante el WhatsApp "no es una cédula ecuatoriana válida".
2. **Una cédula borrosa y la misma foto en dos campos** → `🟩🟩⬜⬜ 50%` con el motivo de cada documento.
3. **Abrir el link del WhatsApp y subir solo lo que faltaba** → `🟩🟩🟩🟩 100%`, aviso con botones a secretaría.
4. **Secretaría pulsa ✅ Aprobar** → el mensaje de Telegram se marca como resuelto y la familia recibe "Secretaría aprobó el expediente".
