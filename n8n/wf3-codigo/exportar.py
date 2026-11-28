"""Genera los JSON importables de WF3, WF3b, WF3c y WF3d desde el código probado.

Uso: python n8n/wf3-codigo/exportar.py n8n n8n/wf3-codigo
"""
import json, pathlib, sys
d = pathlib.Path(sys.argv[2])
out = pathlib.Path(sys.argv[1])
code = lambda f: (d / f).read_text(encoding='utf-8')
GEMINI_BODY = code('gemini_body.txt').strip()
GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.1-flash-lite:generateContent'
SHEETS = {"googleSheetsOAuth2Api": {"id": "VU5X7S3lhRCANK2P", "name": "Google Sheets account"}}
GEMINI = {"googlePalmApi": {"id": "yrLMidB3M6THz2EL", "name": "Google Gemini(PaLM) Api account"}}
TG = {"telegramApi": {"id": "897RwABp5rcMwORW", "name": "Telegram account"}}
WA = {"whatsAppApi": {"id": "i6UTdT7m7FuQsX6i", "name": "WhatsApp account"}}
DOC = {"__rl": True, "mode": "id", "value": "1S9Tn1Sr-qTXWvTwMfB-FPSYaW1AdSbb4ArRgfHNGSFk", "cachedResultName": "Secretaría sin filas - Datos (demo)"}
GMAIL = {"gmailOAuth2": {"id": "Z8dsX0AIrCcKTlGN", "name": "Gmail account"}}
DRIVE = {"googleDriveOAuth2Api": {"id": "XeBqsg3VAI1IOpL2", "name": "Google Drive account"}}
col = lambda i: {"id": i, "displayName": i, "required": False, "defaultMatch": False, "display": True, "type": "string", "canBeUsedToMatch": True}
cond = lambda left: {"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "loose"},
                                    "conditions": [{"leftValue": left, "operator": {"type": "boolean", "operation": "true", "singleValue": True}}], "combinator": "and"}}
C = "$('Consolidar expediente').first().json"
A = "$('Ajustes').first().json"
V = "$('Validar datos').first().json"

def n(name, typ, ver, pos, params, **extra):
    node = {"name": name, "type": typ, "typeVersion": ver, "position": pos, "parameters": params}
    node.update(extra)
    return node

def js(name, pos, f, mode='runOnceForAllItems'):
    return n(name, "n8n-nodes-base.code", 2, pos, {"mode": mode, "language": "javaScript", "jsCode": code(f)})

def wa(name, pos, to, body):
    return n(name, "n8n-nodes-base.whatsApp", 1.1, pos, {"resource": "message", "operation": "send", "phoneNumberId": "={{ " + A + ".phone_number_id }}",
             "recipientPhoneNumber": to, "messageType": "text", "textBody": body}, onError="continueRegularOutput", credentials=WA)

def gemini_http(name, pos):
    return n(name, "n8n-nodes-base.httpRequest", 4.2, pos, {"method": "POST", "url": GEMINI_URL, "authentication": "predefinedCredentialType",
             "nodeCredentialType": "googlePalmApi", "sendBody": True, "specifyBody": "json", "jsonBody": GEMINI_BODY, "options": {"timeout": 60000}},
             retryOnFail=True, maxTries=3, waitBetweenTries=5000, onError="continueRegularOutput", credentials=GEMINI)

file_field = lambda label, name: {"fieldLabel": label, "fieldName": name, "fieldType": "file", "multipleFiles": False, "acceptFileTypes": ".jpg,.jpeg,.jpe,.jfif,.png,.webp,.heic,.heif,.pdf", "requiredField": False}
text_field = lambda label, name, ph=None: dict({"fieldLabel": label, "fieldName": name, "fieldType": "text", "requiredField": True}, **({"placeholder": ph} if ph else {}))

LEER_CHAT = lambda pos: n("Leer chat de secretaría", "n8n-nodes-base.googleSheets", 4.7, pos, {"resource": "sheet", "operation": "read", "documentId": DOC,
    "sheetName": {"__rl": True, "mode": "name", "value": "Asesores"}}, alwaysOutputData=True, onError="continueRegularOutput", credentials=SHEETS)
CHAT_EXPR = "={{ $('Ajustes').first().json.chat_id_secretaria || $('Leer chat de secretaría').all().map(i => String(i.json.telegram_chat_id || '')).filter(Boolean)[0] }}"

BOTON_BODY = code('boton_especialista.txt').strip()
def boton(tel_expr, phone_expr):
    return [
        n("Destino del botón", "n8n-nodes-base.set", 3.4, [4620, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
            {"id": "tel", "name": "telefono_destino", "value": tel_expr, "type": "string"},
            {"id": "phone", "name": "phone_number_id", "value": phone_expr, "type": "string"}]}}, executeOnce=True, onError="continueRegularOutput"),
        n("WhatsApp: botón contactar especialista", "n8n-nodes-base.httpRequest", 4.2, [4840, 300], {"method": "POST",
            "url": "=https://graph.facebook.com/v21.0/{{ $json.phone_number_id }}/messages", "authentication": "predefinedCredentialType",
            "nodeCredentialType": "whatsAppApi", "sendBody": True, "specifyBody": "json", "jsonBody": BOTON_BODY, "options": {"timeout": 30000}},
          onError="continueRegularOutput", retryOnFail=True, maxTries=2, credentials=WA),
    ]

wf3_nodes = [
    n("Formulario de documentos", "n8n-nodes-base.formTrigger", 2.6, [0, 300], {
        "formTitle": "Documentos de admisión",
        "formDescription": "⚠️ Aviso: este es un prototipo de uso académico (n8n Hackathon Quito). Sube solo documentos de prueba, no documentos reales. Al continuar aceptas los términos y condiciones (https://github.com/AdrianMP16/edutech26-t3-HaDeMaSe/blob/main/docs/TERMINOS.md) y la política de privacidad (https://github.com/AdrianMP16/edutech26-t3-HaDeMaSe/blob/main/docs/PRIVACIDAD.md).\n\nSube una foto clara (JPG, JPEG, PNG, WEBP o HEIC del iPhone) o un PDF de cada documento. Si te pedimos corregir algo, sube solo lo que falta: lo que ya estaba bien se conserva.",
        "formFields": {"values": [
            {"fieldLabel": "Correo del representante", "fieldName": "email", "fieldType": "email", "requiredField": True},
            text_field("Celular con WhatsApp", "telefono", "Ej: 0991234567"),
            text_field("Nombres y apellidos del estudiante", "nombres_estudiante", "Como aparecen en la cédula"),
            text_field("Número de cédula del estudiante", "cedula", "Ej: 1712345678"),
            file_field("Foto de la cédula del estudiante", "cedula_estudiante"),
            text_field("Nombres y apellidos del representante", "nombres_representante", "Como aparecen en la cédula"),
            text_field("Número de cédula del representante", "cedula_rep", "Ej: 1712345678"),
            file_field("Foto de la cédula del representante", "cedula_representante"),
            file_field("Certificado de promoción del año anterior", "certificado_promocion"),
            file_field("Foto del estudiante", "foto"),
            {"fieldLabel": "Beneficios de pago por buró de crédito (opcional)", "fieldName": "autoriza_buro", "fieldType": "checkbox",
             "fieldOptions": {"values": [{"option": "Autorizo al colegio a consultar mi puntaje de buró de crédito solo para darme beneficios de pago (descuentos o más plazo). Es voluntario, no afecta la admisión y puedo retirarlo cuando quiera. En esta demo no se consulta ningún buró real."}]},
             "requiredField": False}]},
        "options": {"path": "documentos", "buttonLabel": "Enviar documentos", "appendAttribution": False,
                    "respondWithOptions": {"values": {"respondWith": "text", "formSubmittedText": "Recibimos tus documentos. En unos minutos te llega el resultado de la revisión por WhatsApp."}}}}),
    n("Ajustes", "n8n-nodes-base.set", 3.4, [220, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
        {"id": "chat", "name": "chat_id_secretaria", "value": "", "type": "string"},
        {"id": "link", "name": "link_formulario", "value": "https://cubedesu.app.n8n.cloud/form/documentos", "type": "string"},
        {"id": "phone", "name": "phone_number_id", "value": "1501278489733197", "type": "string"}]}}),
    js("Validar datos", [440, 300], 'validar.js'),
    n("¿Datos válidos?", "n8n-nodes-base.if", 2.2, [660, 300], cond("={{ $json.ok }}")),
    n("Correo: datos inválidos", "n8n-nodes-base.gmail", 2.2, [880, 520], {"resource": "message", "operation": "send", "sendTo": "={{ " + V + ".email }}",
      "subject": "Admisiones: revisa los datos del formulario", "emailType": "html",
      "message": "=<p>Hola, no pudimos procesar tus documentos porque:</p><ul>{{ " + V + ".errores_html }}</ul><p>Corrígelo y envía de nuevo el formulario: <a href=\"{{ " + A + ".link_formulario }}\">subir documentos</a>.</p>",
      "options": {"appendAttribution": False}}, onError="continueRegularOutput", credentials=GMAIL),
    wa("WhatsApp: datos inválidos", [1100, 520], "={{ " + V + ".telefono }}",
       "=⚠️ No pudimos procesar tus documentos:\n{{ " + V + ".errores_texto }}\n\nCorrígelo y envía de nuevo el formulario:\n{{ " + A + ".link_formulario }}"),
    n("Leer documentos previos", "n8n-nodes-base.googleSheets", 4.7, [880, 300], {"resource": "sheet", "operation": "read", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Documentos"}, "filtersUI": {"values": [{"lookupColumn": "lead_id", "lookupValue": "={{ $('Validar datos').first().json.telefono }}"}]}},
      alwaysOutputData=True, credentials=SHEETS),
    n("Crear carpeta del aspirante", "n8n-nodes-base.googleDrive", 3, [1100, 300], {"resource": "folder", "operation": "create",
      "name": "=Aspirante_{{ " + V + ".cedula }}", "driveId": {"__rl": True, "mode": "list", "value": "My Drive"},
      "folderId": {"__rl": True, "mode": "id", "value": "17Bvu4AnGKDhjYcCZ3b1Xjn83dgHBJ3HN", "cachedResultName": "Documentos_Aspirantes"}}, executeOnce=True, onError="continueRegularOutput", credentials=DRIVE),
    js("Separar archivos", [1320, 300], 'separar.js'),
    n("Subir a Drive", "n8n-nodes-base.googleDrive", 3, [1760, 300], {"resource": "file", "operation": "upload", "inputDataFieldName": "data",
      "name": "={{ $json.tipo_requerido }} - {{ $json.archivo }}", "driveId": {"__rl": True, "mode": "list", "value": "My Drive"},
      "folderId": {"__rl": True, "mode": "id", "value": "={{ $json.folderId }}"}, "options": {"simplifyOutput": False}}, onError="continueRegularOutput", credentials=DRIVE),
    js("Recuperar binario", [1980, 300], 'recuperar.js', 'runOnceForEachItem'),
    n("Archivo a base64", "n8n-nodes-base.extractFromFile", 1.2, [2200, 300], {"operation": "binaryToPropery", "binaryPropertyName": "data", "destinationKey": "b64"}),
    js("Preparar IA", [2420, 300], 'preparar_ia.js', 'runOnceForEachItem'),
    gemini_http("Gemini: revisar documento", [2640, 300]),
    js("Interpretar respuesta IA", [2860, 300], 'interpretar.js'),
    n("Registrar en Documentos", "n8n-nodes-base.googleSheets", 4.7, [3080, 300], {"resource": "sheet", "operation": "append", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Documentos"}, "columns": {"mappingMode": "defineBelow", "value": {
          "lead_id": "={{ $json.lead_id }}", "tipo": "={{ $json.tipo }}", "archivo_drive": "={{ $json.archivo_drive }}",
          "legible": "={{ $json.valido ? 'sí' : 'no' }}", "observacion_ia": "={{ $json.observacion_ia }}", "revisado_secretaria": "no"},
          "schema": [col(c) for c in ["lead_id", "tipo", "archivo_drive", "legible", "observacion_ia", "revisado_secretaria"]]}}, credentials=SHEETS),
    js("Consolidar expediente", [3300, 300], 'consolidar.js'),
    n("Actualizar estado del lead", "n8n-nodes-base.googleSheets", 4.7, [3520, 300], {"resource": "sheet", "operation": "update", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Leads"}, "columns": {"mappingMode": "defineBelow", "matchingColumns": ["telefono"],
          "value": {"telefono": "={{ $json.telefono }}", "estado": "={{ $json.estado_lead }}"}, "schema": [col("telefono"), col("estado")]}},
      onError="continueRegularOutput", credentials=SHEETS),
    n("¿Expediente completo?", "n8n-nodes-base.if", 2.2, [3740, 300], cond("={{ " + C + ".completo }}")),
    LEER_CHAT([3960, 0]),
    n("Telegram: expediente a secretaría", "n8n-nodes-base.telegram", 1.2, [4180, 0], {"resource": "message", "operation": "sendMessage",
      "chatId": CHAT_EXPR,
      "text": "=📁 Expediente completo {{ " + C + ".barra }} 100%\nEstudiante: {{ " + C + ".nombres_estudiante }} ({{ " + C + ".cedula }})\nRepresentante: {{ " + C + ".nombres_representante }}\nWhatsApp: +{{ " + C + ".telefono }}\n\nLa IA validó los 4 documentos. ¿Lo apruebas?",
      "replyMarkup": "inlineKeyboard", "inlineKeyboard": {"rows": [{"row": {"buttons": [
          {"text": "✅ Aprobar", "additionalFields": {"callback_data": "={{ " + C + ".callback_ok }}"}},
          {"text": "❌ Pedir corrección", "additionalFields": {"callback_data": "={{ " + C + ".callback_no }}"}}]}}]},
      "additionalFields": {"appendAttribution": False}}, executeOnce=True, onError="continueRegularOutput", credentials=TG),
    wa("WhatsApp: expediente completo", [4400, 0], "={{ " + C + ".telefono }}",
       "=🎉 ¡Listo! El expediente de {{ " + C + ".nombres_estudiante }} está completo.\n{{ " + C + ".barra }} 100%\n\n{{ " + C + ".detalle_texto }}\n\nSecretaría hará la revisión final y te avisaremos por aquí."),
    n("Correo: qué falta", "n8n-nodes-base.gmail", 2.2, [3960, 420], {"resource": "message", "operation": "send", "sendTo": "={{ " + C + ".email }}",
      "subject": "=Admisiones: expediente al {{ " + C + ".puntaje }}%, falta poco", "emailType": "html",
      "message": "=<p>Hola, revisamos los documentos de <b>{{ " + C + ".nombres_estudiante }}</b>. El expediente está al <b>{{ " + C + ".puntaje }}%</b>.</p><p>Falta:</p><ul>{{ " + C + ".pendientes_html }}</ul><p>Sube solo esos documentos aquí (tus datos ya están llenos): <a href=\"{{ " + C + ".link_corregir }}\">completar expediente</a>.</p>",
      "options": {"appendAttribution": False}}, onError="continueRegularOutput", credentials=GMAIL),
    wa("WhatsApp: qué falta", [4180, 420], "={{ " + C + ".telefono }}",
       "=📋 Revisamos los documentos de {{ " + C + ".nombres_estudiante }}.\nExpediente: {{ " + C + ".barra }} {{ " + C + ".puntaje }}%\n\n{{ " + C + ".detalle_texto }}\n\nSube solo lo que falta (tus datos ya están llenos):\n{{ " + C + ".link_corregir }}"),
]

def link(*chain):
    conns = {}
    for a, b, *rest in chain:
        out_i = rest[0] if rest else 0
        in_i = rest[1] if len(rest) > 1 else 0
        outs = conns.setdefault(a, {"main": []})["main"]
        while len(outs) <= out_i:
            outs.append([])
        outs[out_i].append({"node": b, "type": "main", "index": in_i})
    return conns

# Autorización de buró (opcional): se registra en la pestaña Buro sin puntaje; el puntaje lo carga secretaría.
BURO_COL = lambda c: {"id": c, "displayName": c, "required": False, "defaultMatch": False, "display": True, "type": "string", "canBeUsedToMatch": True}
wf3_nodes += [
    n("¿Autorizó buró?", "n8n-nodes-base.if", 2.2, [1024, 560],
      cond("={{ [].concat($('Formulario de documentos').first().json.autoriza_buro || []).join(' ').includes('Autorizo') }}")),
    n("Registrar autorización de buró", "n8n-nodes-base.googleSheets", 4.7, [1248, 560], {"resource": "sheet", "operation": "appendOrUpdate",
      "documentId": DOC, "sheetName": {"__rl": True, "mode": "name", "value": "Buro"},
      "columns": {"mappingMode": "defineBelow", "matchingColumns": ["cedula_estudiante"], "value": {
          "cedula_estudiante": "={{ " + V + ".cedula }}", "cedula_representante": "={{ " + V + ".cedula_rep }}",
          "autoriza_consulta": "sí", "fecha_autorizacion": "={{ $now.setZone('America/Guayaquil').toISODate() }}",
          "fuente": "formulario de documentos"},
          "schema": [BURO_COL(c) for c in ["cedula_estudiante", "cedula_representante", "autoriza_consulta", "fecha_autorizacion", "fuente"]]},
      "options": {"cellFormat": "RAW"}}, onError="continueRegularOutput", retryOnFail=True, maxTries=3, credentials=SHEETS),
]
wf3_nodes += boton("={{ $('Validar datos').first().json.telefono }}", "={{ $('Ajustes').first().json.phone_number_id }}")
wf3 = {"name": "WF3 Documentos", "nodes": wf3_nodes, "settings": {"executionOrder": "v1"}, "connections": link(
    ("Formulario de documentos", "Ajustes"), ("Ajustes", "Validar datos"), ("Validar datos", "¿Datos válidos?"),
    ("¿Datos válidos?", "Leer documentos previos", 0), ("¿Datos válidos?", "Correo: datos inválidos", 1),
    ("¿Datos válidos?", "¿Autorizó buró?", 0), ("¿Autorizó buró?", "Registrar autorización de buró", 0),
    ("Correo: datos inválidos", "WhatsApp: datos inválidos"),
    ("Leer documentos previos", "Crear carpeta del aspirante"), ("Crear carpeta del aspirante", "Separar archivos"),
    ("Separar archivos", "Subir a Drive"), ("Subir a Drive", "Recuperar binario"),
    ("Recuperar binario", "Archivo a base64"), ("Archivo a base64", "Preparar IA"), ("Preparar IA", "Gemini: revisar documento"),
    ("Gemini: revisar documento", "Interpretar respuesta IA"), ("Interpretar respuesta IA", "Registrar en Documentos"),
    ("Registrar en Documentos", "Consolidar expediente"), ("Consolidar expediente", "Actualizar estado del lead"),
    ("Actualizar estado del lead", "¿Expediente completo?"),
    ("¿Expediente completo?", "Leer chat de secretaría", 0), ("Leer chat de secretaría", "Telegram: expediente a secretaría"), ("¿Expediente completo?", "Correo: qué falta", 1),
    ("Telegram: expediente a secretaría", "WhatsApp: expediente completo"), ("Correo: qué falta", "WhatsApp: qué falta"),
    ("WhatsApp: qué falta", "Destino del botón"), ("WhatsApp: expediente completo", "Destino del botón"), ("WhatsApp: datos inválidos", "Destino del botón"),
    ("Destino del botón", "WhatsApp: botón contactar especialista"))}

D = "$('Leer decisión').first().json"
wf3b = {"name": "WF3b Decisión de secretaría", "settings": {"executionOrder": "v1", "callerPolicy": "any"}, "nodes": [
    n("Llamado desde WF1b", "n8n-nodes-base.executeWorkflowTrigger", 1.3, [0, 300], {"inputSource": "workflowInputs", "workflowInputs": {"values": [
        {"name": k, "type": "string"} for k in ["callback_data", "callback_query_id", "chat_id", "message_id", "message_text", "usuario"]]}}),
    js("Leer decisión", [220, 300], 'decision.js'),
    n("Confirmar clic", "n8n-nodes-base.telegram", 1.2, [440, 300], {"resource": "callback", "operation": "answerQuery", "queryId": "={{ " + D + ".callback_query_id }}",
      "additionalFields": {"text": "={{ " + D + ".aprobado ? 'Expediente aprobado' : 'Se pidió corrección' }}"}}, onError="continueRegularOutput", credentials=TG),
    n("Marcar mensaje como resuelto", "n8n-nodes-base.telegram", 1.2, [660, 300], {"resource": "message", "operation": "editMessageText", "messageType": "message",
      "chatId": "={{ " + D + ".chat_id }}", "messageId": "={{ " + D + ".message_id }}", "replyMarkup": "none",
      "text": "={{ " + D + ".message_text }}\n\n{{ " + D + ".aprobado ? '✅ Aprobado' : '❌ Corrección pedida' }} por {{ " + D + ".usuario }} el {{ $now.toFormat('dd/MM HH:mm') }}",
      "additionalFields": {}}, onError="continueRegularOutput", credentials=TG),
    n("¿Aprobado?", "n8n-nodes-base.if", 2.2, [880, 300], cond("={{ " + D + ".aprobado }}")),
    n("WhatsApp: expediente aprobado", "n8n-nodes-base.whatsApp", 1.1, [1100, 180], {"resource": "message", "operation": "send", "phoneNumberId": "1501278489733197",
      "recipientPhoneNumber": "={{ " + D + ".telefono }}", "messageType": "text",
      "textBody": "✅ Secretaría aprobó el expediente de admisión. Un asesor te contactará para continuar con la matrícula. ¡Gracias!"}, onError="continueRegularOutput", credentials=WA),
    n("Lead vuelve a documentos", "n8n-nodes-base.googleSheets", 4.7, [1100, 420], {"resource": "sheet", "operation": "update", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Leads"}, "columns": {"mappingMode": "defineBelow", "matchingColumns": ["telefono"],
          "value": {"telefono": "={{ " + D + ".telefono }}", "estado": "documentos"}, "schema": [col("telefono"), col("estado")]}},
      onError="continueRegularOutput", credentials=SHEETS),
    n("WhatsApp: secretaría pide corrección", "n8n-nodes-base.whatsApp", 1.1, [1320, 420], {"resource": "message", "operation": "send", "phoneNumberId": "1501278489733197",
      "recipientPhoneNumber": "={{ " + D + ".telefono }}", "messageType": "text",
      "textBody": "📋 Secretaría revisó el expediente y necesita una corrección. Un asesor te escribirá para indicarte qué documento cambiar."}, onError="continueRegularOutput", credentials=WA),
], "connections": link(("Llamado desde WF1b", "Leer decisión"), ("Leer decisión", "Confirmar clic"), ("Confirmar clic", "Marcar mensaje como resuelto"),
                       ("Marcar mensaje como resuelto", "¿Aprobado?"), ("¿Aprobado?", "WhatsApp: expediente aprobado", 0),
                       ("¿Aprobado?", "Lead vuelve a documentos", 1), ("Lead vuelve a documentos", "WhatsApp: secretaría pide corrección"))}

wf3c = {"name": "WF3c Resumen diario de admisiones", "settings": {"executionOrder": "v1"}, "nodes": [
    n("Cada día 08:00", "n8n-nodes-base.scheduleTrigger", 1.4, [0, 300], {"rule": {"interval": [{"field": "days", "daysInterval": 1, "triggerAtHour": 8, "triggerAtMinute": 0}]}}),
    n("Ajustes", "n8n-nodes-base.set", 3.4, [220, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
        {"id": "chat", "name": "chat_id_secretaria", "value": "", "type": "string"}]}}),
    n("Leer Leads", "n8n-nodes-base.googleSheets", 4.7, [440, 300], {"resource": "sheet", "operation": "read", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Leads"}}, alwaysOutputData=True, credentials=SHEETS),
    js("Armar resumen", [660, 300], 'resumen.js'),
    LEER_CHAT([880, 160]),
    n("Enviar a secretaría", "n8n-nodes-base.telegram", 1.2, [1100, 300], {"resource": "message", "operation": "sendMessage",
      "chatId": CHAT_EXPR, "text": "={{ $('Armar resumen').first().json.texto }}", "additionalFields": {"appendAttribution": False}}, executeOnce=True, credentials=TG),
], "connections": link(("Cada día 08:00", "Ajustes"), ("Ajustes", "Leer Leads"), ("Leer Leads", "Armar resumen"), ("Armar resumen", "Leer chat de secretaría"), ("Leer chat de secretaría", "Enviar a secretaría"))}


T = "{{ $('Datos del mensaje').first().json.telefono }}"
PH = "={{ $('Llamado desde WF0').first().json.phone_number_id || $('Ajustes').first().json.phone_number_id }}"
K = "$('Consolidar expediente').first().json"
def wa3d(name, pos, body, **extra):
    return n(name, "n8n-nodes-base.whatsApp", 1.1, pos, {"resource": "message", "operation": "send", "phoneNumberId": PH,
             "recipientPhoneNumber": "=" + T, "messageType": "text", "textBody": body}, onError="continueRegularOutput", credentials=WA, **extra)
wf3d = {"name": "WF3d Documentos por WhatsApp", "settings": {"executionOrder": "v1", "callerPolicy": "any"}, "nodes": [
    n("Llamado desde WF0", "n8n-nodes-base.executeWorkflowTrigger", 1.3, [0, 300], {"inputSource": "passthrough"}),
    n("Ajustes", "n8n-nodes-base.set", 3.4, [220, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
        {"id": "chat", "name": "chat_id_secretaria", "value": "", "type": "string"},
        {"id": "link", "name": "link_formulario", "value": "https://cubedesu.app.n8n.cloud/form/documentos", "type": "string"},
        {"id": "phone", "name": "phone_number_id", "value": "1501278489733197", "type": "string"},
        {"id": "folder", "name": "carpeta_drive", "value": "17Bvu4AnGKDhjYcCZ3b1Xjn83dgHBJ3HN", "type": "string"}]}}),
    n("Leer Leads", "n8n-nodes-base.googleSheets", 4.7, [440, 300], {"resource": "sheet", "operation": "read", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Leads"}}, alwaysOutputData=True, retryOnFail=True, maxTries=3, credentials=SHEETS),
    js("Datos del mensaje", [660, 300], 'wa_datos.js'),
    n("Leer documentos previos", "n8n-nodes-base.googleSheets", 4.7, [880, 300], {"resource": "sheet", "operation": "read", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Documentos"}, "filtersUI": {"values": [{"lookupColumn": "lead_id", "lookupValue": "=" + T}]}},
      alwaysOutputData=True, retryOnFail=True, maxTries=3, credentials=SHEETS),
    n("Obtener URL del archivo", "n8n-nodes-base.whatsApp", 1.1, [1100, 300], {"resource": "media", "operation": "mediaUrlGet",
      "mediaGetId": "={{ $('Datos del mensaje').first().json.media_id }}"}, executeOnce=True, retryOnFail=True, maxTries=2, onError="continueRegularOutput", credentials=WA),
    n("Descargar archivo", "n8n-nodes-base.httpRequest", 4.2, [1320, 300], {"url": "={{ $json.url }}", "authentication": "predefinedCredentialType",
      "nodeCredentialType": "whatsAppApi", "options": {"response": {"response": {"responseFormat": "file", "outputPropertyName": "data"}}}},
      retryOnFail=True, maxTries=2, onError="continueErrorOutput", credentials=WA),
    wa3d("WhatsApp: no se pudo descargar", [1540, 520], "😕 No pude abrir tu archivo. ¿Me lo envías otra vez? Si es muy pesado, prueba con una foto."),
    n("Archivo a base64", "n8n-nodes-base.extractFromFile", 1.2, [1540, 300], {"operation": "binaryToPropery", "binaryPropertyName": "data", "destinationKey": "b64"}),
    js("Preparar IA", [1760, 300], 'wa_preparar_ia.js'),
    gemini_http("Gemini: identificar documento", [1980, 300]),
    js("Interpretar WA", [2200, 300], 'wa_interpretar.js'),
    n("¿Es un documento del expediente?", "n8n-nodes-base.if", 2.2, [2420, 300], cond("={{ $json.reconocido }}")),
    wa3d("WhatsApp: no reconocido", [2640, 520], "=🤔 {{ $('Interpretar WA').first().json.observacion_ia }}\n\nPor aquí puedes enviarme una foto o PDF de:\n• Cédula del estudiante\n• Cédula del representante\n• Certificado de promoción del año anterior\n• Foto tipo carnet del estudiante"),
    js("Recuperar archivo", [2640, 300], 'wa_recuperar.js'),
    n("Subir a Drive", "n8n-nodes-base.googleDrive", 3, [2860, 300], {"resource": "file", "operation": "upload", "inputDataFieldName": "data",
      "name": "={{ $json.telefono }} - {{ $json.tipo }} - {{ $('Datos del mensaje').first().json.archivo }}", "driveId": {"__rl": True, "mode": "list", "value": "My Drive"},
      "folderId": {"__rl": True, "mode": "id", "value": "={{ $('Ajustes').first().json.carpeta_drive }}"}, "options": {"simplifyOutput": False}},
      onError="continueRegularOutput", credentials=DRIVE),
    n("Registrar en Documentos", "n8n-nodes-base.googleSheets", 4.7, [3080, 300], {"resource": "sheet", "operation": "append", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Documentos"}, "columns": {"mappingMode": "defineBelow", "value": {
          "lead_id": "={{ $('Interpretar WA').first().json.lead_id }}", "tipo": "={{ $('Interpretar WA').first().json.tipo }}",
          "archivo_drive": "={{ $json.webViewLink || '' }}", "legible": "={{ $('Interpretar WA').first().json.valido ? 'sí' : 'no' }}",
          "observacion_ia": "={{ $('Interpretar WA').first().json.observacion_ia }}", "revisado_secretaria": "no"},
          "schema": [col(c) for c in ["lead_id", "tipo", "archivo_drive", "legible", "observacion_ia", "revisado_secretaria"]]}},
      retryOnFail=True, maxTries=3, credentials=SHEETS),
    js("Consolidar expediente", [3300, 300], 'wa_consolidar.js'),
    n("Actualizar estado del lead", "n8n-nodes-base.googleSheets", 4.7, [3520, 300], {"resource": "sheet", "operation": "update", "documentId": DOC,
      "sheetName": {"__rl": True, "mode": "name", "value": "Leads"}, "columns": {"mappingMode": "defineBelow", "matchingColumns": ["telefono"],
          "value": {"telefono": "={{ $json.telefono }}", "estado": "={{ $json.estado_lead }}"}, "schema": [col("telefono"), col("estado")]}},
      onError="continueRegularOutput", credentials=SHEETS),
    n("¿Expediente completo?", "n8n-nodes-base.if", 2.2, [3740, 300], cond("={{ " + K + ".completo }}")),
    LEER_CHAT([3960, 180]),
    n("Telegram: expediente a secretaría", "n8n-nodes-base.telegram", 1.2, [4180, 180], {"resource": "message", "operation": "sendMessage", "chatId": CHAT_EXPR,
      "text": "=📁 Expediente completo por WhatsApp {{ " + K + ".barra }} 100%\nEstudiante: {{ " + K + ".nombres_estudiante }}{{ " + K + ".cedula !== '-' ? ' (' + " + K + ".cedula + ')' : '' }}\nRepresentante: {{ " + K + ".nombres_representante }}\nWhatsApp: +{{ " + K + ".telefono }}\n\nLa IA validó los 4 documentos. ¿Lo apruebas?",
      "replyMarkup": "inlineKeyboard", "inlineKeyboard": {"rows": [{"row": {"buttons": [
          {"text": "✅ Aprobar", "additionalFields": {"callback_data": "={{ " + K + ".callback_ok }}"}},
          {"text": "❌ Pedir corrección", "additionalFields": {"callback_data": "={{ " + K + ".callback_no }}"}}]}}]},
      "additionalFields": {"appendAttribution": False}}, executeOnce=True, onError="continueRegularOutput", credentials=TG),
    wa3d("WhatsApp: expediente completo", [4400, 180], "={{ " + K + ".acuse }}\n\n🎉 ¡Listo! El expediente de {{ " + K + ".nombres_estudiante }} está completo.\n{{ " + K + ".barra }} 100%\n\n{{ " + K + ".detalle_texto }}\n\nSecretaría hará la revisión final y te avisaremos por aquí.", executeOnce=True),
    wa3d("WhatsApp: avance del expediente", [3960, 420], "={{ " + K + ".acuse }}\n\n📋 Expediente de {{ " + K + ".nombres_estudiante }}: {{ " + K + ".barra }} {{ " + K + ".puntaje }}%\n{{ " + K + ".detalle_texto }}\n\n{{ " + K + ".siguiente }}\nTambién puedes usar el formulario: {{ " + K + ".link_formulario }}"),
] + boton("={{ $('Datos del mensaje').first().json.telefono }}", "={{ $('Llamado desde WF0').first().json.phone_number_id || $('Ajustes').first().json.phone_number_id }}"), "connections": link(
    ("Llamado desde WF0", "Ajustes"), ("Ajustes", "Leer Leads"), ("Leer Leads", "Datos del mensaje"), ("Datos del mensaje", "Leer documentos previos"),
    ("Leer documentos previos", "Obtener URL del archivo"), ("Obtener URL del archivo", "Descargar archivo"),
    ("Descargar archivo", "Archivo a base64", 0), ("Descargar archivo", "WhatsApp: no se pudo descargar", 1),
    ("Archivo a base64", "Preparar IA"), ("Preparar IA", "Gemini: identificar documento"), ("Gemini: identificar documento", "Interpretar WA"),
    ("Interpretar WA", "¿Es un documento del expediente?"),
    ("¿Es un documento del expediente?", "Recuperar archivo", 0), ("¿Es un documento del expediente?", "WhatsApp: no reconocido", 1),
    ("Recuperar archivo", "Subir a Drive"), ("Subir a Drive", "Registrar en Documentos"), ("Registrar en Documentos", "Consolidar expediente"),
    ("Consolidar expediente", "Actualizar estado del lead"), ("Actualizar estado del lead", "¿Expediente completo?"),
    ("¿Expediente completo?", "Leer chat de secretaría", 0), ("¿Expediente completo?", "WhatsApp: avance del expediente", 1),
    ("Leer chat de secretaría", "Telegram: expediente a secretaría"), ("Telegram: expediente a secretaría", "WhatsApp: expediente completo"),
    ("WhatsApp: avance del expediente", "Destino del botón"), ("WhatsApp: expediente completo", "Destino del botón"),
    ("WhatsApp: no reconocido", "Destino del botón"), ("WhatsApp: no se pudo descargar", "Destino del botón"),
    ("Destino del botón", "WhatsApp: botón contactar especialista"))}


def leer3e(name, hoja, pos, **extra):
    return n(name, "n8n-nodes-base.googleSheets", 4.7, pos, {"resource": "sheet", "operation": "read", "documentId": DOC,
             "sheetName": {"__rl": True, "mode": "name", "value": hoja}, **extra}, executeOnce=True, alwaysOutputData=True, retryOnFail=True, maxTries=3, credentials=SHEETS)
# Carpeta pública para familias (no la de administradores, Conocimiento_RAG).
CARPETA_RAG = {"__rl": True, "mode": "id", "value": "1HkPlU-Fcs_QbPv4rf9PiBQBPZIo93CAR", "cachedResultName": "Conocimiento_Familias"}
wf3e_nodes = [
    n("Llamado desde WF0", "n8n-nodes-base.executeWorkflowTrigger", 1.3, [0, 300], {"inputSource": "passthrough"}),
    n("Ajustes", "n8n-nodes-base.set", 3.4, [220, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
        {"id": "inst", "name": "institucion", "value": "Unidad Educativa Horizonte", "type": "string"},
        {"id": "phone", "name": "phone_number_id", "value": "1501278489733197", "type": "string"},
        {"id": "excl", "name": "excluir_documentos", "value": "interno|asesor|gui[oó]n|confidencial|privado", "type": "string"},
        {"id": "maxd", "name": "max_por_documento", "value": "6000", "type": "string"},
        {"id": "maxt", "name": "max_total", "value": "60000", "type": "string"}]}}),
    leer3e("Leer Config", "Config", [440, 300], options={"returnFirstMatch": True}),
    leer3e("Leer Leads", "Leads", [660, 300]),
    leer3e("Leer Asesores", "Asesores", [880, 300]),
    leer3e("Leer Documentos", "Documentos", [1100, 300]),
    leer3e("Leer Pagos", "Pagos", [1320, 300]),
    leer3e("Leer Estudiantes", "Estudiantes", [1540, 300]),
    n("Buscar documentos en Drive", "n8n-nodes-base.googleDrive", 3, [1760, 300], {"resource": "fileFolder", "operation": "search", "searchMethod": "name",
      "queryString": "", "returnAll": True, "filter": {"folderId": CARPETA_RAG, "whatToSearch": "files"}, "options": {"fields": ["id", "name", "mimeType"]}},
      executeOnce=True, retryOnFail=True, maxTries=2, credentials=DRIVE),
    js("Filtrar documentos públicos", [1980, 300], 'fam_publicos.js'),
    n("Descargar como texto", "n8n-nodes-base.googleDrive", 3, [2200, 300], {"resource": "file", "operation": "download",
      "fileId": {"__rl": True, "mode": "id", "value": "={{ $json.id }}"},
      "options": {"googleFileConversion": {"conversion": {"docsToFormat": "text/plain"}}, "fileName": "={{ $json.name + '.txt' }}"}},
      onError="continueRegularOutput", retryOnFail=True, maxTries=2, credentials=DRIVE),
    n("Texto del documento", "n8n-nodes-base.extractFromFile", 1.2, [2420, 300], {"operation": "text", "binaryPropertyName": "data", "destinationKey": "texto"}, onError="continueRegularOutput"),
    js("Armar contexto", [2640, 300], 'fam_contexto.js'),
    n("Gemini: responder a la familia", "n8n-nodes-base.httpRequest", 4.2, [2860, 300], {"method": "POST", "url": GEMINI_URL,
      "authentication": "predefinedCredentialType", "nodeCredentialType": "googlePalmApi", "sendBody": True, "specifyBody": "json",
      "jsonBody": code('fam_gemini_body.txt').strip(), "options": {"timeout": 60000}},
      retryOnFail=True, maxTries=3, waitBetweenTries=5000, onError="continueRegularOutput", credentials=GEMINI),
    js("Formatear respuesta", [3080, 300], 'fam_respuesta.js'),
    n("WhatsApp: respuesta", "n8n-nodes-base.whatsApp", 1.1, [3300, 300], {"resource": "message", "operation": "send",
      "phoneNumberId": "={{ $json.phone_number_id }}", "recipientPhoneNumber": "={{ $json.telefono }}", "messageType": "text", "textBody": "={{ $json.texto }}"},
      onError="continueRegularOutput", credentials=WA),
] + boton("={{ $('Formatear respuesta').first().json.telefono }}", "={{ $('Formatear respuesta').first().json.phone_number_id }}")
_cadena = ["Llamado desde WF0", "Ajustes", "Leer Config", "Leer Leads", "Leer Asesores", "Leer Documentos", "Leer Pagos", "Leer Estudiantes",
           "Buscar documentos en Drive", "Filtrar documentos públicos", "Descargar como texto", "Texto del documento", "Armar contexto",
           "Gemini: responder a la familia", "Formatear respuesta", "WhatsApp: respuesta", "Destino del botón", "WhatsApp: botón contactar especialista"]
wf3e = {"name": "WF3e Asistente para familias (WhatsApp)", "nodes": wf3e_nodes,
        "settings": {"executionOrder": "v1", "callerPolicy": "any", "timezone": "America/Guayaquil"},
        "connections": link(*[(a, b) for a, b in zip(_cadena, _cadena[1:])])}

# Registro para el panel (pestaña Mensajes): después de cada WhatsApp de texto se guarda la respuesta del bot.
# Si una expresión usa $json, se reemplaza por el nodo de origen para que el registro lea los mismos datos.
REG_COLS = ["fecha", "telefono", "lead_id", "direccion", "canal", "texto", "workflow", "autor"]
def registrar_mensajes(wf, etiqueta, fuentes=None):
    fuentes = fuentes or {}
    envios = [x for x in wf['nodes'] if x['type'] == 'n8n-nodes-base.whatsApp' and x['parameters'].get('operation') == 'send']
    if not envios:
        return
    xs = [x['position'][0] for x in wf['nodes']]; ys = [x['position'][1] for x in wf['nodes']]
    wf['nodes'].append(n("Guardar en Mensajes", "n8n-nodes-base.googleSheets", 4.7, [max(xs) + 260, min(ys) - 200], {
        "resource": "sheet", "operation": "append", "documentId": DOC, "sheetName": {"__rl": True, "mode": "name", "value": "Mensajes"},
        "columns": {"mappingMode": "defineBelow", "value": {c: "={{ $json." + c + " }}" for c in REG_COLS},
                    "schema": [{"id": c, "displayName": c, "required": False, "defaultMatch": False, "display": True, "type": "string", "canBeUsedToMatch": True} for c in REG_COLS]},
        "options": {"cellFormat": "RAW"}}, onError="continueRegularOutput", retryOnFail=True, maxTries=2, credentials=SHEETS))
    for x in envios:
        p = x['parameters']; tb = p['textBody']; rc = p['recipientPhoneNumber']
        if x['name'] in fuentes:
            tb = tb.replace('$json', fuentes[x['name']]); rc = rc.replace('$json', fuentes[x['name']])
        if not tb.startswith('='):
            tb = '=' + tb
        nombre = 'Registro: ' + x['name']
        vals = [("fecha", "={{ $now.toISO() }}"), ("telefono", rc), ("lead_id", ""), ("direccion", "saliente"), ("canal", "whatsapp"),
                ("texto", tb), ("workflow", etiqueta), ("autor", "Bot")]
        wf['nodes'].append(n(nombre, "n8n-nodes-base.set", 3.4, [x['position'][0] + 120, x['position'][1] + 160],
            {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [{"id": k, "name": k, "value": v, "type": "string"} for k, v in vals]}, "options": {}},
            onError="continueRegularOutput", executeOnce=True))
        wf['connections'].setdefault(x['name'], {"main": [[]]})["main"][0].append({"node": nombre, "type": "main", "index": 0})
        wf['connections'][nombre] = {"main": [[{"node": "Guardar en Mensajes", "type": "main", "index": 0}]]}

registrar_mensajes(wf3d, 'WF3d')
registrar_mensajes(wf3e, 'WF3e', {"WhatsApp: respuesta": "$('Formatear respuesta').first().json"})

for wf, fname in [(wf3, 'WF3_Documentos.json'), (wf3b, 'WF3b_Decision_secretaria.json'), (wf3c, 'WF3c_Resumen_diario.json'), (wf3d, 'WF3d_Documentos_WhatsApp.json'), (wf3e, 'WF3e_Asistente_familias.json')]:
    names = {x['name'] for x in wf['nodes']}
    for a, v in wf['connections'].items():
        assert a in names, a
        for outs in v['main']:
            for c in outs:
                assert c['node'] in names, c['node']
    (out / fname).write_text(json.dumps(wf, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(fname, len(wf['nodes']), 'nodos')
