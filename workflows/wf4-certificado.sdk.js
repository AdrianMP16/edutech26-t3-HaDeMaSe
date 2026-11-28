import { workflow, node, trigger, ifElse, newCredential, expr } from '@n8n/workflow-sdk';

const BASE = 'https://cubedesu.app.n8n.cloud';
const SHEET = { __rl: true, mode: 'list', value: '', cachedResultName: 'Sheet del proyecto' };

const form = trigger({
  type: 'n8n-nodes-base.formTrigger',
  version: 2.6,
  config: {
    name: 'Solicitud de certificado',
    parameters: {
      formTitle: 'Solicitud de certificado',
      formDescription: 'Ingresa tus datos y el número de comprobante de pago. Recibirás el certificado en tu correo.',
      formFields: {
        values: [
          { fieldLabel: 'Cédula del estudiante', fieldName: 'cedula', fieldType: 'text', requiredField: true },
          { fieldLabel: 'Correo para recibir el certificado', fieldName: 'email', fieldType: 'email', requiredField: true },
          {
            fieldLabel: 'Tipo de certificado', fieldName: 'tipo', fieldType: 'dropdown', requiredField: true,
            fieldOptions: { values: [{ option: 'Matrícula' }, { option: 'Notas' }, { option: 'Conducta' }, { option: 'Asistencia' }] }
          },
          { fieldLabel: 'Número de comprobante de pago', fieldName: 'comprobante', fieldType: 'text', requiredField: true }
        ]
      },
      options: {
        path: 'certificado',
        buttonLabel: 'Solicitar certificado',
        respondWithOptions: { values: { respondWith: 'text', formSubmittedText: 'Solicitud recibida. Si el pago es válido, recibirás el certificado en tu correo en unos minutos.' } }
      }
    }
  }
});

const buscarPago = node({
  type: 'n8n-nodes-base.googleSheets',
  version: 4.7,
  config: {
    name: 'Buscar pago',
    alwaysOutputData: true,
    parameters: {
      resource: 'sheet', operation: 'read', documentId: SHEET,
      sheetName: { __rl: true, mode: 'name', value: 'Pagos' },
      filtersUI: { values: [{ lookupColumn: 'comprobante', lookupValue: expr('{{ $json.comprobante }}') }] },
      options: { returnFirstMatch: true }
    },
    credentials: { googleSheetsOAuth2Api: newCredential('Google Sheets') }
  }
});

const pagoValido = ifElse({
  version: 2.2,
  config: {
    name: '¿Pago válido?',
    parameters: {
      conditions: {
        options: { caseSensitive: true, leftValue: '', typeValidation: 'loose' },
        conditions: [{
          leftValue: expr("{{ String($json.cedula ?? '') === String($('Solicitud de certificado').item.json.cedula).trim() && ['sí','si','true','yes'].includes(String($json.confirmado ?? '').toLowerCase()) }}"),
          operator: { type: 'boolean', operation: 'true', singleValue: true }
        }],
        combinator: 'and'
      }
    }
  }
});

const correoPago = node({
  type: 'n8n-nodes-base.gmail',
  version: 2.2,
  config: {
    name: 'Correo: pago no encontrado',
    parameters: {
      resource: 'message', operation: 'send',
      sendTo: expr("{{ $('Solicitud de certificado').item.json.email }}"),
      subject: 'Tu solicitud de certificado necesita revisión del pago',
      emailType: 'html',
      message: expr("<p>Hola, recibimos tu solicitud de certificado de <b>{{ $('Solicitud de certificado').item.json.tipo }}</b>.</p><p>No encontramos un pago confirmado con el comprobante <b>{{ $('Solicitud de certificado').item.json.comprobante }}</b> para la cédula {{ $('Solicitud de certificado').item.json.cedula }}. Colecturía lo revisará y te escribiremos apenas se confirme.</p><p>Secretaría</p>"),
      options: { appendAttribution: false }
    },
    credentials: { gmailOAuth2: newCredential('Gmail') }
  }
});

const buscarEstudiante = node({
  type: 'n8n-nodes-base.googleSheets',
  version: 4.7,
  config: {
    name: 'Buscar estudiante',
    parameters: {
      resource: 'sheet', operation: 'read', documentId: SHEET,
      sheetName: { __rl: true, mode: 'name', value: 'Estudiantes' },
      filtersUI: { values: [{ lookupColumn: 'cedula', lookupValue: expr("{{ $('Solicitud de certificado').item.json.cedula }}") }] },
      options: { returnFirstMatch: true }
    },
    credentials: { googleSheetsOAuth2Api: newCredential('Google Sheets') }
  }
});

const generarUuid = node({
  type: 'n8n-nodes-base.crypto',
  version: 2,
  config: {
    name: 'Generar UUID',
    parameters: { action: 'generate', encodingType: 'uuid', dataPropertyName: 'uuid' }
  }
});

const datos = node({
  type: 'n8n-nodes-base.set',
  version: 3.4,
  config: {
    name: 'Datos del certificado',
    parameters: {
      mode: 'manual',
      includeOtherFields: false,
      assignments: {
        assignments: [
          { id: 'a1', name: 'uuid', value: expr('{{ $json.uuid }}'), type: 'string' },
          { id: 'a2', name: 'nombre', value: expr('{{ $json.nombres }}'), type: 'string' },
          { id: 'a3', name: 'cedula', value: expr('{{ String($json.cedula) }}'), type: 'string' },
          { id: 'a4', name: 'curso', value: expr('{{ $json.curso }}'), type: 'string' },
          { id: 'a5', name: 'tipo', value: expr("{{ $('Solicitud de certificado').item.json.tipo }}"), type: 'string' },
          { id: 'a6', name: 'email', value: expr("{{ $('Solicitud de certificado').item.json.email }}"), type: 'string' },
          { id: 'a7', name: 'fecha', value: expr("{{ $now.setZone('America/Guayaquil').setLocale('es').toFormat(\"d 'de' MMMM 'de' yyyy\") }}"), type: 'string' },
          { id: 'a8', name: 'fecha_iso', value: expr("{{ $now.setZone('America/Guayaquil').toISODate() }}"), type: 'string' },
          { id: 'a9', name: 'url_verificacion', value: expr(`{{ '${BASE}/webhook/verificar?id=' + $json.uuid }}`), type: 'string' },
          { id: 'a10', name: 'qr_url', value: expr(`{{ 'https://quickchart.io/qr?size=300&margin=1&text=' + encodeURIComponent('${BASE}/webhook/verificar?id=' + $json.uuid) }}`), type: 'string' }
        ]
      }
    }
  }
});

const copiarPlantilla = node({
  type: 'n8n-nodes-base.googleDrive',
  version: 3,
  config: {
    name: 'Copiar plantilla',
    parameters: {
      resource: 'file', operation: 'copy',
      fileId: { __rl: true, mode: 'id', value: '1W-sB-JryNMipNuB_ULfZsOcGBWC_-C68MkhZcJiLNWU', cachedResultName: 'Plantilla_Certificado' },
      name: expr("{{ 'Certificado_' + $json.tipo + '_' + $json.cedula + '_' + $json.uuid.slice(0, 8) }}"),
      sameFolder: true
    },
    credentials: { googleDriveOAuth2Api: newCredential('Google Drive') }
  }
});

const reemplazar = node({
  type: 'n8n-nodes-base.googleDocs',
  version: 2,
  config: {
    name: 'Reemplazar marcadores',
    parameters: {
      resource: 'document', operation: 'update',
      documentURL: expr('{{ $json.id }}'),
      actionsUi: {
        actionFields: [
          { object: 'text', action: 'replaceAll', text: 'CERTIFICADO DE MATRÍCULA', replaceText: expr("{{ 'CERTIFICADO DE ' + $('Datos del certificado').item.json.tipo.toUpperCase() }}"), matchCase: true },
          { object: 'text', action: 'replaceAll', text: '{{NOMBRE}}', replaceText: expr("{{ $('Datos del certificado').item.json.nombre }}"), matchCase: true },
          { object: 'text', action: 'replaceAll', text: '{{CEDULA}}', replaceText: expr("{{ $('Datos del certificado').item.json.cedula }}"), matchCase: true },
          { object: 'text', action: 'replaceAll', text: '{{CURSO}}', replaceText: expr("{{ $('Datos del certificado').item.json.curso }}"), matchCase: true },
          { object: 'text', action: 'replaceAll', text: '{{TIPO}}', replaceText: expr("{{ $('Datos del certificado').item.json.tipo.toLowerCase() }}"), matchCase: true },
          { object: 'text', action: 'replaceAll', text: '{{FECHA}}', replaceText: expr("{{ $('Datos del certificado').item.json.fecha }}"), matchCase: true },
          { object: 'text', action: 'replaceAll', text: '{{CODIGO}}', replaceText: expr("{{ $('Datos del certificado').item.json.uuid }}"), matchCase: true }
        ]
      }
    },
    credentials: { googleDocsOAuth2Api: newCredential('Google Docs') }
  }
});

const leerDoc = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.2,
  config: {
    name: 'Leer documento',
    parameters: {
      method: 'GET',
      url: expr("{{ 'https://docs.googleapis.com/v1/documents/' + $('Copiar plantilla').item.json.id }}"),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'googleDocsOAuth2Api'
    },
    credentials: { googleDocsOAuth2Api: newCredential('Google Docs') }
  }
});

const ubicarQr = node({
  type: 'n8n-nodes-base.code',
  version: 2,
  config: {
    name: 'Ubicar marcador QR',
    parameters: {
      mode: 'runOnceForAllItems',
      language: 'javaScript',
      jsCode: "const doc = $input.first().json;\nconst marker = '{{QR}}';\nlet idx = null;\nconst walk = (content) => {\n  for (const el of content || []) {\n    if (idx !== null) return;\n    if (el.paragraph) {\n      for (const pe of el.paragraph.elements || []) {\n        const t = pe.textRun?.content || '';\n        const k = t.indexOf(marker);\n        if (k >= 0) { idx = pe.startIndex + k; return; }\n      }\n    }\n    if (el.table) {\n      for (const row of el.table.tableRows || []) for (const cell of row.tableCells || []) walk(cell.content);\n    }\n  }\n};\nwalk(doc.body?.content);\nif (idx === null) throw new Error('No se encontró {{QR}} en la plantilla');\nconst d = $('Datos del certificado').first().json;\nreturn [{ json: {\n  documentId: doc.documentId,\n  body: { requests: [\n    { deleteContentRange: { range: { startIndex: idx, endIndex: idx + marker.length } } },\n    { insertInlineImage: { location: { index: idx }, uri: d.qr_url, objectSize: { height: { magnitude: 92, unit: 'PT' }, width: { magnitude: 92, unit: 'PT' } } } }\n  ] }\n} }];"
    }
  }
});

const insertarQr = node({
  type: 'n8n-nodes-base.httpRequest',
  version: 4.2,
  config: {
    name: 'Insertar QR',
    parameters: {
      method: 'POST',
      url: expr("{{ 'https://docs.googleapis.com/v1/documents/' + $json.documentId + ':batchUpdate' }}"),
      authentication: 'predefinedCredentialType',
      nodeCredentialType: 'googleDocsOAuth2Api',
      sendBody: true,
      specifyBody: 'json',
      jsonBody: expr('{{ JSON.stringify($json.body) }}')
    },
    credentials: { googleDocsOAuth2Api: newCredential('Google Docs') }
  }
});

const descargarPdf = node({
  type: 'n8n-nodes-base.googleDrive',
  version: 3,
  config: {
    name: 'Exportar a PDF',
    parameters: {
      resource: 'file', operation: 'download',
      fileId: { __rl: true, mode: 'id', value: expr("{{ $('Copiar plantilla').item.json.id }}") },
      options: {
        binaryPropertyName: 'data',
        googleFileConversion: { conversion: { docsToFormat: 'application/pdf' } },
        fileName: expr("{{ $('Copiar plantilla').item.json.name + '.pdf' }}")
      }
    },
    credentials: { googleDriveOAuth2Api: newCredential('Google Drive') }
  }
});

const hash = node({
  type: 'n8n-nodes-base.crypto',
  version: 2,
  config: {
    name: 'Hash SHA-256 del PDF',
    parameters: { action: 'hash', type: 'SHA256', binaryData: true, binaryPropertyName: 'data', dataPropertyName: 'hash_pdf', encoding: 'hex' }
  }
});

const guardarPdf = node({
  type: 'n8n-nodes-base.googleDrive',
  version: 3,
  config: {
    name: 'Guardar en carpeta Certificados',
    parameters: {
      resource: 'file', operation: 'upload', inputDataFieldName: 'data',
      name: expr("{{ $('Copiar plantilla').item.json.name + '.pdf' }}"),
      driveId: { __rl: true, mode: 'list', value: 'My Drive' },
      folderId: { __rl: true, mode: 'list', value: '', cachedResultName: 'Certificados' }
    },
    credentials: { googleDriveOAuth2Api: newCredential('Google Drive') }
  }
});

const registrar = node({
  type: 'n8n-nodes-base.googleSheets',
  version: 4.7,
  config: {
    name: 'Registrar en Certificados',
    parameters: {
      resource: 'sheet', operation: 'append', documentId: SHEET,
      sheetName: { __rl: true, mode: 'name', value: 'Certificados' },
      columns: {
        mappingMode: 'defineBelow',
        value: {
          uuid: expr("{{ $('Datos del certificado').item.json.uuid }}"),
          cedula: expr("{{ $('Datos del certificado').item.json.cedula }}"),
          tipo: expr("{{ $('Datos del certificado').item.json.tipo }}"),
          fecha_emision: expr("{{ $('Datos del certificado').item.json.fecha_iso }}"),
          hash_pdf: expr('{{ $json.hash_pdf }}'),
          estado: 'vigente'
        },
        schema: [
          { id: 'uuid', displayName: 'uuid', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'cedula', displayName: 'cedula', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'tipo', displayName: 'tipo', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'fecha_emision', displayName: 'fecha_emision', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'hash_pdf', displayName: 'hash_pdf', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true },
          { id: 'estado', displayName: 'estado', required: false, defaultMatch: false, display: true, type: 'string', canBeUsedToMatch: true }
        ]
      }
    },
    credentials: { googleSheetsOAuth2Api: newCredential('Google Sheets') }
  }
});

const enviar = node({
  type: 'n8n-nodes-base.gmail',
  version: 2.2,
  config: {
    name: 'Enviar certificado por Gmail',
    parameters: {
      resource: 'message', operation: 'send',
      sendTo: expr("{{ $('Datos del certificado').item.json.email }}"),
      subject: expr("{{ 'Tu certificado de ' + $('Datos del certificado').item.json.tipo.toLowerCase() }}"),
      emailType: 'html',
      message: expr("<p>Hola, adjuntamos el certificado de <b>{{ $('Datos del certificado').item.json.tipo.toLowerCase() }}</b> de {{ $('Datos del certificado').item.json.nombre }}.</p><p>Cualquier persona puede verificar su validez escaneando el código QR o en este enlace: <a href=\"{{ $('Datos del certificado').item.json.url_verificacion }}\">verificar certificado</a>.</p><p>Código de verificación: <b>{{ $('Datos del certificado').item.json.uuid }}</b></p><p>Secretaría</p>"),
      options: { appendAttribution: false, attachmentsUi: { attachmentsBinary: [{ property: 'data' }] } }
    },
    credentials: { gmailOAuth2: newCredential('Gmail') }
  }
});

export default workflow('wf4-certificado', 'WF4 Certificado')
  .add(form)
  .to(buscarPago)
  .to(pagoValido
    .onTrue(buscarEstudiante.to(generarUuid).to(datos).to(copiarPlantilla).to(reemplazar).to(leerDoc).to(ubicarQr).to(insertarQr).to(descargarPdf).to(hash).to(enviar))
    .onFalse(correoPago))
  .add(hash)
  .to(guardarPdf)
  .add(hash)
  .to(registrar)
  .group('Verificar pago', [buscarPago, pagoValido], { description: 'Busca el comprobante en la hoja Pagos y confirma que es de esa cédula y está confirmado' })
  .group('Generar PDF con QR', [buscarEstudiante, generarUuid, datos, copiarPlantilla, reemplazar, leerDoc, ubicarQr, insertarQr, descargarPdf], { description: 'Datos de Estudiantes, copia de la plantilla, reemplazo de marcadores, QR de verificación y exportación a PDF' });
