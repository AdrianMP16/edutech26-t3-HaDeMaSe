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

## Configuración pendiente al importar

- [ ] Credenciales de Google Drive, Google Sheets y Gmail (Gmail del proyecto)
- [ ] Credencial de Gemini (Google AI Studio)
- [ ] Credencial del bot de Telegram
- [ ] Carpeta padre `Documentos_Aspirantes` en el nodo **Crear carpeta del aspirante**
- [ ] Sheet del proyecto en **Registrar en Documentos** y **Marcar expediente completo**
- [ ] Reemplazar `<CHAT_ID_SECRETARIA>` en **Avisar a secretaría**
- [ ] Enviar también los faltantes por WhatsApp, cuando esté lista la credencial de P1

## Pruebas para la demo

Todas con datos ficticios:

1. Documentos correctos: el expediente pasa a `completo` y llega el aviso de Telegram.
2. Otra persona con documentos correctos: mismo resultado.
3. Una cédula borrosa: llega el correo pidiendo volver a subirla.
4. Un archivo que no corresponde, o un número de cédula distinto al de la foto: llega el correo indicando qué corregir.
