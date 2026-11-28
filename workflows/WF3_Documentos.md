# WF3 Documentos (P3)

Revisión automática de los documentos de admisión. La familia sube sus archivos en un formulario y Gemini revisa cada uno. Si algo falta, no se lee o no corresponde, el representante recibe un correo con lo que debe corregir. Si todo está bien, el expediente pasa a `completo` y se avisa a secretaría por Telegram.

Archivo para importar en n8n: [`WF3_Documentos.json`](WF3_Documentos.json) (**Import from File**).

## Flujo

```mermaid
flowchart LR
    F["Formulario<br/>/form/documentos"] --> C["Crear carpeta<br/>Aspirante_&lt;cédula&gt;"]
    C --> S["Separar archivos<br/>(1 item por documento)"]
    S --> D["Subir a Drive"]
    S --> G["Gemini<br/>analiza imagen"]
    D --> M["Unir resultados"]
    G --> M
    M --> P["Interpretar JSON IA"]
    P --> R["Sheets: Documentos"]
    R --> Z["Resumen de faltantes"]
    Z --> I{"¿Todo correcto?"}
    I -- sí --> L["Sheets: Leads<br/>estado = completo"] --> T["Telegram a secretaría"]
    I -- no --> E["Gmail: qué volver a subir"]
```

## Campos del formulario

| Campo | Tipo | Obligatorio |
|---|---|---|
| Correo del representante | email | sí |
| Teléfono (WhatsApp) | texto | sí |
| Número de cédula del estudiante | texto | sí |
| Foto de la cédula del estudiante | archivo (jpg/png) | sí |
| Número de cédula del representante | texto | sí |
| Foto de la cédula del representante | archivo (jpg/png) | sí |
| Certificado de promoción del año anterior | archivo (jpg/png) | sí |
| Foto del estudiante | archivo (jpg/png) | sí |

Para las cédulas se pide el número escrito y también la foto. Gemini compara los dos y marca el documento con error si no coinciden o si el número no se lee.

## Respuesta de la IA

Por cada archivo, Gemini devuelve:

```json
{ "tipo_detectado": "", "coincide_con_requerido": true, "legible": true,
  "nombre_visible": "", "numero_visible": "", "observacion": "" }
```

Ante la duda, la IA marca `false` y pide volver a subir el archivo. La IA solo filtra lo incompleto o ilegible: la revisión final la hace secretaría.

## Estado de configuración

Ya asignadas en n8n (credenciales compartidas, ver [docs/CREDENCIALES.md](../docs/CREDENCIALES.md)):

- [x] `Google Gemini(PaLM) Api account` en **Revisar documento con Gemini**
- [x] `Google Sheets account` en **Registrar en Documentos** y **Marcar expediente completo**
- [x] `Telegram account` en **Avisar a secretaría**
- [x] `WhatsApp account` en **WhatsApp: qué volver a subir** (Phone number ID `1501278489733197`)

Pendiente:

- [ ] **Credenciales de Google Drive y Gmail:** todavía no existen. Hay que crearlas con la misma cuenta de Google que `Google Sheets account` y compartirlas con el equipo. Mientras tanto esos nodos tienen *On Error → Continue*, así que el flujo igual revisa, registra y avisa por WhatsApp
- [ ] Elegir el Sheet de P5 en los dos nodos de Google Sheets (cuando exista)
- [ ] Carpeta padre `Documentos_Aspirantes` en **Crear carpeta del aspirante**
- [ ] Reemplazar el `chat_id` de secretaría en **Avisar a secretaría**
- [ ] Publicar el workflow y poner `https://cubedesu.app.n8n.cloud/form/documentos` en `Config.link_formulario_documentos` (lo usa WF1)

## Contrato con el Sheet

- `Leads` se actualiza buscando por `telefono`. El teléfono del formulario se normaliza al formato que guarda WF1: `0991234567` → `593991234567`.
- `Documentos.lead_id` guarda la cédula del estudiante.

## Pruebas para la demo

Todas con datos ficticios:

1. Documentos correctos: el expediente pasa a `completo` y llega el aviso de Telegram.
2. Otra persona con documentos correctos: mismo resultado.
3. Una cédula borrosa: llega el correo pidiendo volver a subirla.
4. Un archivo que no corresponde, o un número de cédula distinto al de la foto: llega el correo indicando qué corregir.
