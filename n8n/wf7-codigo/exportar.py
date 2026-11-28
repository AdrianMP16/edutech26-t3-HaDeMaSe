"""Genera n8n/WF7_Alertas_pago_matricula.json desde el código probado.

Uso: python n8n/wf7-codigo/exportar.py
"""
import json, pathlib
d = pathlib.Path(__file__).parent
out = d.parent / 'WF7_Alertas_pago_matricula.json'
code = lambda f: (d / f).read_text(encoding='utf-8')
SHEETS = {"googleSheetsOAuth2Api": {"id": "VU5X7S3lhRCANK2P", "name": "Google Sheets account"}}
WA = {"whatsAppApi": {"id": "i6UTdT7m7FuQsX6i", "name": "WhatsApp account"}}
TG = {"telegramApi": {"id": "897RwABp5rcMwORW", "name": "Telegram account"}}
DOC = {"__rl": True, "mode": "id", "value": "1S9Tn1Sr-qTXWvTwMfB-FPSYaW1AdSbb4ArRgfHNGSFk", "cachedResultName": "Secretaría sin filas - Datos (demo)"}
cond = lambda left, op: {"conditions": {"options": {"caseSensitive": True, "leftValue": "", "typeValidation": "loose"},
                                        "conditions": [{"leftValue": left, "operator": op}], "combinator": "and"}}

def n(name, typ, ver, pos, params, **extra):
    node = {"name": name, "type": typ, "typeVersion": ver, "position": pos, "parameters": params}
    node.update(extra)
    return node

def leer(name, hoja, pos, **params):
    return n(name, "n8n-nodes-base.googleSheets", 4.7, pos, {"resource": "sheet", "operation": "read", "documentId": DOC,
             "sheetName": {"__rl": True, "mode": "name", "value": hoja}, **params},
             executeOnce=True, alwaysOutputData=True, retryOnFail=True, maxTries=3, credentials=SHEETS)

def js(name, pos, f):
    return n(name, "n8n-nodes-base.code", 2, pos, {"mode": "runOnceForAllItems", "language": "javaScript", "jsCode": code(f)}, executeOnce=True)

def wa(name, pos, f):
    return n(name, "n8n-nodes-base.whatsApp", 1.1, pos, {"resource": "message", "operation": "send",
             "phoneNumberId": "={{ $('Ajustes').first().json.phone_number_id }}", "recipientPhoneNumber": "={{ $json.telefono }}",
             "messageType": "text", "textBody": "=" + code(f).strip()}, onError="continueRegularOutput", credentials=WA)

AJUSTES = [
    ("costos", "costos_matricula", '{"inicial":180,"egb_basica":200,"egb_superior":220,"bgu":240,"general":220}'),
    ("costos_cert", "costos_certificados", '{"matricula":5,"notas":8,"conducta":5,"asistencia":5}'),
    ("periodo", "periodo", "2027-2028"),
    ("limite", "fecha_limite_matricula", "2027-01-15"),
    ("formas", "formas_pago", "transferencia o depósito a la cuenta corriente del colegio (Banco Pichincha, cuenta de demo 2100000000) o tarjeta en colecturía"),
    ("recargo", "recargo", "Los pagos se confirman con el número de comprobante."),
    ("zona", "zona_horaria", "America/Guayaquil"),
    ("inst", "institucion", "Unidad Educativa Horizonte"),
    ("phone", "phone_number_id", "1501278489733197"),
    ("chat", "chat_id_secretaria", ""),
]

nodes = [
    n("Enviar alertas ahora", "n8n-nodes-base.manualTrigger", 1, [0, 120], {}),
    n("Cada lunes 09:00", "n8n-nodes-base.scheduleTrigger", 1.4, [0, 300],
      {"rule": {"interval": [{"field": "weeks", "weeksInterval": 1, "triggerAtDay": [1], "triggerAtHour": 9, "triggerAtMinute": 0}]}}),
    n("Llamado desde otro workflow", "n8n-nodes-base.executeWorkflowTrigger", 1.3, [0, 480], {"inputSource": "passthrough"}),
    n("Pedido", "n8n-nodes-base.set", 3.4, [220, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
        {"id": "tel", "name": "telefono", "value": "={{ $json.telefono || '' }}", "type": "string"},
        {"id": "ced", "name": "cedula", "value": "={{ $json.cedula || '' }}", "type": "string"},
        {"id": "comp", "name": "comprobante", "value": "={{ $json.comprobante || '' }}", "type": "string"},
        {"id": "monto", "name": "monto", "value": "={{ $json.monto || '' }}", "type": "string"},
        {"id": "conc", "name": "concepto", "value": "={{ $json.concepto || '' }}", "type": "string"}]}}, executeOnce=True),
    n("Ajustes", "n8n-nodes-base.set", 3.4, [440, 300], {"mode": "manual", "includeOtherFields": False, "assignments": {"assignments": [
        {"id": i, "name": k, "value": v, "type": "string"} for i, k, v in AJUSTES]}}),
    leer("Leer Config", "Config", [660, 300], options={"returnFirstMatch": True}),
    leer("Leer Estudiantes", "Estudiantes", [880, 300]),
    leer("Leer Pagos", "Pagos", [1100, 300]),
    leer("Leer Leads", "Leads", [1320, 300]),
    leer("Leer Documentos", "Documentos", [1540, 300]),
    # Buró de crédito (opcional): si las pestañas no existen, el estado de cuenta sale sin beneficio.
    {**leer("Leer Buro", "Buro", [1540, 500]), "onError": "continueRegularOutput"},
    {**leer("Leer Beneficios buro", "Beneficios_buro", [1760, 500]), "onError": "continueRegularOutput"},
    js("Armar estados de cuenta", [1760, 300], 'estado_cuenta.js'),
    n("¿Tiene WhatsApp?", "n8n-nodes-base.if", 2.2, [1980, 200], cond("={{ $json.telefono }}", {"type": "string", "operation": "notEmpty", "singleValue": True})),
    n("¿Matrícula pagada?", "n8n-nodes-base.if", 2.2, [2200, 200], cond("={{ $json.pagado }}", {"type": "boolean", "operation": "true", "singleValue": True})),
    wa("WhatsApp: gracias por pagar", [2420, 100], 'mensaje_gracias.txt'),
    wa("WhatsApp: estado de cuenta", [2420, 300], 'mensaje_saldo.txt'),
    js("Resumen para secretaría", [1980, 460], 'resumen.js'),
    n("Telegram: resumen a secretaría", "n8n-nodes-base.telegram", 1.2, [2200, 460], {"resource": "message", "operation": "sendMessage",
      "chatId": "={{ $('Ajustes').first().json.chat_id_secretaria || $('Leer Config').first().json.chat_id_coordinador }}",
      "text": "={{ $json.texto }}", "additionalFields": {"appendAttribution": False}}, onError="continueRegularOutput", credentials=TG),
]

def link(*pares):
    conns = {}
    for a, b, *r in pares:
        outs = conns.setdefault(a, {"main": []})["main"]
        i = r[0] if r else 0
        while len(outs) <= i:
            outs.append([])
        outs[i].append({"node": b, "type": "main", "index": 0})
    return conns

wf = {"name": "WF7 Alertas de pago de matrícula", "nodes": nodes,
      "settings": {"executionOrder": "v1", "callerPolicy": "any", "timezone": "America/Guayaquil"},
      "connections": link(
          ("Enviar alertas ahora", "Pedido"), ("Cada lunes 09:00", "Pedido"), ("Llamado desde otro workflow", "Pedido"),
          ("Pedido", "Ajustes"), ("Ajustes", "Leer Config"), ("Leer Config", "Leer Estudiantes"), ("Leer Estudiantes", "Leer Pagos"),
          ("Leer Pagos", "Leer Leads"), ("Leer Leads", "Leer Documentos"), ("Leer Documentos", "Leer Buro"), ("Leer Buro", "Leer Beneficios buro"), ("Leer Beneficios buro", "Armar estados de cuenta"),
          ("Armar estados de cuenta", "¿Tiene WhatsApp?"), ("Armar estados de cuenta", "Resumen para secretaría"),
          ("¿Tiene WhatsApp?", "¿Matrícula pagada?", 0),
          ("¿Matrícula pagada?", "WhatsApp: gracias por pagar", 0), ("¿Matrícula pagada?", "WhatsApp: estado de cuenta", 1),
          ("Resumen para secretaría", "Telegram: resumen a secretaría"))}
out.write_text(json.dumps(wf, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(out.name, len(nodes), 'nodos')
