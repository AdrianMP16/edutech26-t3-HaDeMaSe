// Pruebas del asistente para familias (WF3e): node n8n/wf3-codigo/test_familias.js
// Lo más importante: la IA solo recibe documentos públicos y los datos de la familia que escribe.
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const load = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const run = (file, $, $input) => new Function('$', '$input', load(file))($, $input);
let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('ok -', name); };
const mk = d => n => {
  if (!(n in d)) throw new Error('nodo desconocido ' + n);
  const items = d[n].map(j => ({ json: j }));
  return { first: () => items[0] || { json: {} }, all: () => items };
};
const items = arr => ({ all: () => arr.map(j => ({ json: j })), first: () => ({ json: arr[0] }) });

t('filtrar públicos: quita uso interno, guías de asesores y duplicados', () => {
  const archivos = [
    { id: '1', name: 'Manual de admisiones 2027-2028', mimeType: 'application/vnd.google-apps.document' },
    { id: '2', name: 'Manual de admisiones 2027-2028', mimeType: 'application/vnd.google-apps.document' },
    { id: '3', name: 'Cupos y paralelos 2027-2028 (uso interno)', mimeType: 'application/vnd.google-apps.document' },
    { id: '4', name: 'Guía rápida para asesores', mimeType: 'application/vnd.google-apps.document' },
    { id: '5', name: 'Guion de llamada para asesores', mimeType: 'application/vnd.google-apps.document' },
    { id: '6', name: 'Transporte escolar 2027-2028', mimeType: 'application/vnd.google-apps.document' },
    { id: '7', name: 'foto.png', mimeType: 'image/png' }
  ];
  const out = run('fam_publicos.js', mk({ Ajustes: [{}] }), items(archivos)).map(i => i.json.name);
  assert.deepStrictEqual(out, ['Manual de admisiones 2027-2028', 'Transporte escolar 2027-2028']);
});

const LEADS = [
  { id: 'L1', telefono: '593991234567', representante: 'Manolo Hernández', estudiante: 'María Hernández', nivel_interes: '8vo EGB', estado: 'documentos', asesor_id: 'A1' },
  { id: 'L2', telefono: '593988887777', representante: 'Otra Mamá', estudiante: 'Pedro Secreto', estado: 'completo', asesor_id: 'A2' }
];
const DOCS = [
  { lead_id: '593991234567', tipo: 'Cédula del estudiante', legible: 'sí', observacion_ia: 'Cédula 1750000012 de HERNANDEZ MARIA verificada.' },
  { lead_id: '593991234567', tipo: 'Foto del estudiante', legible: 'no', observacion_ia: 'Está oscura.' },
  { lead_id: '593988887777', tipo: 'Cédula del estudiante', legible: 'sí', observacion_ia: 'Cédula 1750000099 de PEDRO SECRETO verificada.' }
];
const PAGOS = [
  { comprobante: 'M1', cedula: '1750000012', monto: '100', concepto: 'Matrícula 2027-2028', confirmado: 'sí' },
  { comprobante: 'X9', cedula: '1750000099', monto: '240', concepto: 'Matrícula 2027-2028', confirmado: 'sí' }
];
const base = (over = {}) => ({
  'Llamado desde WF0': [{ telefono: '0991234567', texto: '¿Qué me falta para completar el expediente?', nombre_perfil: 'Manolo', phone_number_id: '150' }],
  Ajustes: [{ institucion: 'Unidad Educativa Horizonte' }],
  'Leer Config': [{ nombre_institucion: 'Unidad Educativa Horizonte', link_formulario_documentos: 'https://x/form/documentos' }],
  'Leer Leads': LEADS, 'Leer Asesores': [{ id: 'A1', nombre: 'Carla Ruiz', telegram_chat_id: '999' }, { id: 'A2', nombre: 'Luis Paz' }],
  'Leer Documentos': DOCS, 'Leer Pagos': PAGOS,
  'Leer Estudiantes': [{ cedula: '1750000012', curso: '8vo EGB', periodo: '2027-2028', estado: 'matriculado' }, { cedula: '1750000099', curso: '2do BGU', estado: 'matriculado' }],
  'Filtrar documentos públicos': [{ name: 'Manual de admisiones 2027-2028' }, { name: 'Transporte escolar 2027-2028' }],
  ...over
});
const textos = [{ texto: 'Requisitos: cédulas, certificado y foto.' }, { texto: 'Ruta 7 Sangolquí USD 85.' }];

t('contexto: solo datos de la familia que escribe, nunca de otras', () => {
  const r = run('fam_contexto.js', mk(base()), items(textos))[0].json;
  assert.match(r.contexto, /Representante: Manolo Hernández/);
  assert.match(r.contexto, /Asesor asignado: Carla Ruiz/);
  assert.match(r.contexto, /Foto del estudiante: por corregir \(Está oscura\.\)/);
  assert.match(r.contexto, /Matrícula 2027-2028: USD 100 \(confirmado\)/);
  assert.match(r.contexto, /Matrícula: 8vo EGB 2027-2028/);
  for (const ajeno of ['Pedro Secreto', 'Otra Mamá', '1750000099', 'X9', 'Luis Paz', '593988887777', '999']) {
    assert.ok(!r.contexto.includes(ajeno) && !r.sistema.includes(ajeno), 'se filtró dato ajeno: ' + ajeno);
  }
  assert.ok(!r.contexto.includes('593991234567'), 'el teléfono completo no va a la IA');
  assert.match(r.contexto, /••••4567/);
});

t('contexto: documentos públicos con nombre y reglas de la IA', () => {
  const r = run('fam_contexto.js', mk(base()), items(textos))[0].json;
  assert.strictEqual(r.documentos_usados, 2);
  assert.match(r.contexto, /### Manual de admisiones 2027-2028\nRequisitos/);
  assert.match(r.sistema, /Nunca des información de otras familias/);
  assert.match(r.sistema, /No puedes aprobar, confirmar, cambiar ni registrar nada/);
  assert.match(r.sistema, /Pedir especialista/);
  assert.match(r.sistema, /https:\/\/x\/form\/documentos/);
  assert.strictEqual(r.telefono, '593991234567'); assert.strictEqual(r.pregunta, '¿Qué me falta para completar el expediente?');
});

t('contexto: persona que no es lead no recibe datos de nadie', () => {
  const r = run('fam_contexto.js', mk(base({ 'Llamado desde WF0': [{ telefono: '593977776666', texto: 'Hola' }] })), items(textos))[0].json;
  assert.strictEqual(r.tiene_lead, false);
  assert.match(r.contexto, /todavía no está registrada/);
  for (const ajeno of ['Manolo', 'María Hernández', 'Pedro Secreto', 'Carla Ruiz']) assert.ok(!r.contexto.includes(ajeno), ajeno);
});

t('contexto: tope de tamaño de documentos', () => {
  const largo = [{ texto: 'a'.repeat(10000) }, { texto: 'b'.repeat(10000) }];
  const r = run('fam_contexto.js', mk(base({ Ajustes: [{ max_por_documento: 3000, max_total: 4000 }] })), items(largo))[0].json;
  assert.strictEqual((r.contexto.match(/a/g) || []).length >= 3000, true);
  assert.ok((r.contexto.match(/b{100,}/) || [''])[0].length <= 1000);
});

t('respuesta: limpia formato y tiene respaldo si Gemini falla', () => {
  const ctx = { 'Armar contexto': [{ telefono: '593991234567', phone_number_id: '150' }] };
  const ok = run('fam_respuesta.js', mk(ctx), items([{ candidates: [{ content: { parts: [{ text: 'pensando', thought: true }, { text: '## Hola\n**Te falta** la foto.\n\n\n\nFuente: Manual' }] } }] }]))[0].json;
  assert.strictEqual(ok.texto, 'Hola\n*Te falta* la foto.\n\nFuente: Manual'); assert.strictEqual(ok.respondio_ia, true);
  const mal = run('fam_respuesta.js', mk(ctx), items([{ error: { message: '429' } }]))[0].json;
  assert.match(mal.texto, /Pedir especialista/); assert.strictEqual(mal.respondio_ia, false);
});

console.log(`\n${pass} pruebas OK`);
