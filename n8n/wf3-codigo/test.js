const fs = require('fs');
const path = require('path');
const assert = require('assert');
const load = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const run = (file, ctx) => new Function('$', '$input', '$now', '$json', load(file))(ctx.$, ctx.$input, ctx.$now, ctx.$json);
const now = { toFormat: () => '2026-11-28' };
let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('ok -', name); };

// cédulas válidas reales por algoritmo
function genCedula(prefix9) {
  const coef = [2,1,2,1,2,1,2,1,2]; let s = 0;
  for (let i = 0; i < 9; i++) { let p = +prefix9[i] * coef[i]; if (p > 9) p -= 9; s += p; }
  return prefix9 + ((10 - s % 10) % 10);
}
const CE = genCedula('171234567'), CR = genCedula('091876543');

const mk = nodes => (name) => {
  const n = nodes[name];
  if (!n) throw new Error('nodo desconocido ' + name);
  return { first: () => n[0], all: () => n, itemMatching: i => n[i], item: n.__item };
};

const formOk = { json: { email: 'papa@test.com', telefono: '099 123 4567', cedula: CE, cedula_rep: CR,
  nombres_estudiante: 'Juan Carlos Pérez López', nombres_representante: 'Ana María López Ruiz' },
  binary: { cedula_estudiante: { fileName: 'a.jpg', mimeType: 'image/jpeg' }, foto: { fileName: 'f.png', mimeType: 'image/png' }, certificado_promocion: { fileName: 'c.pdf', mimeType: 'application/pdf' } } };

t('validar: datos correctos', () => {
  const r = run('validar.js', { $: mk({ 'Formulario de documentos': [formOk] }) })[0].json;
  assert.strictEqual(r.ok, true, r.errores_texto);
  assert.strictEqual(r.telefono, '593991234567');
  assert.strictEqual(r.archivos_subidos, 3);
});

t('validar: cédula con dígito verificador incorrecto', () => {
  const bad = CE.slice(0, 9) + ((+CE[9] + 1) % 10);
  const f = { ...formOk, json: { ...formOk.json, cedula: bad } };
  const r = run('validar.js', { $: mk({ 'Formulario de documentos': [f] }) })[0].json;
  assert.strictEqual(r.ok, false);
  assert.match(r.errores_texto, /estudiante .* no es una cédula ecuatoriana válida/);
});

t('validar: 1234567890, provincia 99, cédulas iguales, teléfono malo, sin archivos', () => {
  const f = { json: { ...formOk.json, cedula: '1234567890', cedula_rep: '9912345678', telefono: '12345', nombres_estudiante: 'Juan' }, binary: {} };
  const r = run('validar.js', { $: mk({ 'Formulario de documentos': [f] }) })[0].json;
  assert.strictEqual(r.ok, false);
  assert.ok(r.errores.length >= 5, r.errores_texto);
  const f2 = { ...formOk, json: { ...formOk.json, cedula_rep: CE } };
  const r2 = run('validar.js', { $: mk({ 'Formulario de documentos': [f2] }) })[0].json;
  assert.match(r2.errores_texto, /no pueden ser la misma/);
});

t('validar: formatos de teléfono', () => {
  for (const [inp, exp] of [['0991234567', '593991234567'], ['991234567', '593991234567'], ['+593 99 123 4567', '593991234567']]) {
    const f = { ...formOk, json: { ...formOk.json, telefono: inp } };
    assert.strictEqual(run('validar.js', { $: mk({ 'Formulario de documentos': [f] }) })[0].json.telefono, exp);
  }
});

const vOk = run('validar.js', { $: mk({ 'Formulario de documentos': [formOk] }) })[0].json;

t('separar: un item por archivo conocido, detecta PDF', () => {
  const f = { ...formOk, binary: { ...formOk.binary, otro: { fileName: 'x.jpg' }, cedula_representante_0: { fileName: 'r.jpg', mimeType: 'image/jpeg' } } };
  const out = run('separar.js', { $: mk({ 'Formulario de documentos': [f], 'Validar datos': [{ json: vOk }], 'Crear carpeta del aspirante': [{ json: { id: 'FOLDER' } }] }) });
  assert.strictEqual(out.length, 4);
  const cert = out.find(o => o.json.campo === 'certificado_promocion');
  assert.strictEqual(cert.json.es_pdf, true);
  const rep = out.find(o => o.json.campo === 'cedula_representante');
  assert.strictEqual(rep.json.numero_esperado, CR);
  assert.strictEqual(rep.json.nombre_esperado, 'Ana María López Ruiz');
  assert.strictEqual(out[0].json.folderId, 'FOLDER');
  assert.ok(out[0].binary.data);
});

t('separar: carpeta deshabilitada (sin id) no rompe', () => {
  const out = run('separar.js', { $: mk({ 'Formulario de documentos': [formOk], 'Validar datos': [{ json: vOk }], 'Crear carpeta del aspirante': [{ json: vOk }] }) });
  assert.strictEqual(out[0].json.folderId, '');
});

t('recuperar: copia binario y link de Drive', () => {
  const src = { json: { campo: 'foto', hash: 'h' }, binary: { data: { x: 1 } } };
  const r = run('recuperar.js', { $: mk({ 'Separar archivos': Object.assign([src], { __item: src }) }), $json: { webViewLink: 'https://drive/x' } });
  assert.strictEqual(r.json.archivo_drive, 'https://drive/x');
  assert.strictEqual(r.json.hash, 'h');
  assert.deepStrictEqual(r.binary, src.binary);
  const r2 = run('recuperar.js', { $: mk({ 'Separar archivos': Object.assign([src], { __item: src }) }), $json: { campo: 'foto' } });
  assert.strictEqual(r2.json.archivo_drive, '');
});

const gem = o => ({ json: { content: { parts: [{ text: '```json\n' + JSON.stringify(o) + '\n```' }] } } });
const ctx = (campo, extra = {}) => ({ json: { lead_id: CE, campo, tipo_requerido: campo, es_cedula: campo.startsWith('cedula'), numero_esperado: campo === 'cedula_estudiante' ? CE : '', nombre_esperado: campo === 'cedula_estudiante' ? 'Juan Carlos Pérez López' : '', archivo: campo + '.jpg', hash: campo, ...extra } });

t('interpretar: reglas de IA, número, caducidad, nombre, duplicados, JSON roto', () => {
  const ok = { tipo_detectado: 'cédula', coincide_con_requerido: true, legible: true, nombre_visible: 'PEREZ LOPEZ JUAN CARLOS', numero_visible: CE, fecha_expiracion: '2030-01-01', observacion: '' };
  const inputs = [
    gem(ok),
    gem({ ...ok, legible: false, observacion: 'Está borrosa' }),
    gem({ ...ok, numero_visible: '1700000001' }),
    gem({ ...ok, fecha_expiracion: '2020-05-01' }),
    gem({ ...ok, nombre_visible: 'MARIA GOMEZ TORRES' }),
    gem({ ...ok, coincide_con_requerido: false, observacion: '' }),
    { json: { content: { parts: [{ text: 'lo siento, no puedo' }] } } },
    gem({ ...ok, nombre_visible: '' })
  ];
  const ctxs = [
    ctx('cedula_estudiante'), ctx('cedula_estudiante', { hash: 'b' }), ctx('cedula_estudiante', { hash: 'c' }),
    ctx('cedula_estudiante', { hash: 'd' }), ctx('cedula_estudiante', { hash: 'e' }), ctx('foto', { hash: 'f' }),
    ctx('foto', { hash: 'g' }), ctx('cedula_estudiante', { hash: 'cedula_estudiante' })
  ];
  const out = run('interpretar.js', { $: mk({ 'Preparar IA': ctxs }), $input: { all: () => inputs }, $now: now }).map(o => o.json);
  assert.strictEqual(out[0].valido, true, out[0].observacion_ia);
  assert.strictEqual(out[0].observacion_ia, `Cédula ${CE} de PEREZ LOPEZ JUAN CARLOS verificada.`);
  assert.strictEqual(out[1].valido, false); assert.match(out[1].observacion_ia, /borrosa/);
  assert.strictEqual(out[2].valido, false); assert.match(out[2].observacion_ia, /no coincide con el que escribiste/);
  assert.strictEqual(out[3].valido, false); assert.match(out[3].observacion_ia, /caducada/);
  assert.strictEqual(out[4].valido, false); assert.match(out[4].observacion_ia, /nombre en la cédula/);
  assert.strictEqual(out[5].valido, false); assert.match(out[5].observacion_ia, /no corresponde/);
  assert.strictEqual(out[6].valido, false); assert.match(out[6].observacion_ia, /No pudimos revisar/);
  assert.strictEqual(out[7].valido, false); assert.match(out[7].observacion_ia, /mismo archivo/);
});

t('consolidar: primer envío incompleto', () => {
  const nuevos = [{ json: { campo: 'cedula_estudiante', valido: true, observacion_ia: '' } }, { json: { campo: 'foto', valido: false, observacion_ia: 'Borrosa.' } }];
  const r = run('consolidar.js', { $: mk({ 'Validar datos': [{ json: vOk }], 'Ajustes': [{ json: { link_formulario: 'https://x/form/documentos' } }], 'Interpretar respuesta IA': nuevos, 'Leer documentos previos': [{ json: {} }] }) })[0].json;
  assert.strictEqual(r.completo, false);
  assert.strictEqual(r.puntaje, 25);
  assert.strictEqual(r.barra, '🟩⬜⬜⬜');
  assert.match(r.detalle_texto, /❌ Foto del estudiante: Borrosa\./);
  assert.match(r.detalle_texto, /❌ Cédula del representante: Todavía no lo has subido\./);
  assert.match(r.link_corregir, /^https:\/\/x\/form\/documentos\?email=papa%40test\.com&telefono=593991234567&nombres_estudiante=Juan%20Carlos/);
  assert.ok(Buffer.byteLength(r.callback_ok) <= 64);
  assert.strictEqual(r.estado_lead, 'documentos');
});

t('consolidar: reenvío solo de lo que faltaba completa el expediente', () => {
  const previos = [
    { json: { tipo: 'Cédula del estudiante', legible: 'sí' } },
    { json: { tipo: 'Cédula del representante', legible: 'sí' } },
    { json: { tipo: 'Certificado de promoción del año anterior', legible: 'sí' } },
    { json: { tipo: 'Foto del estudiante', legible: 'no', observacion_ia: 'Borrosa.' } }
  ];
  const nuevos = [{ json: { campo: 'foto', valido: true, observacion_ia: '' } }];
  const r = run('consolidar.js', { $: mk({ 'Validar datos': [{ json: vOk }], 'Ajustes': [{ json: { link_formulario: 'L' } }], 'Interpretar respuesta IA': nuevos, 'Leer documentos previos': previos }) })[0].json;
  assert.strictEqual(r.completo, true);
  assert.strictEqual(r.puntaje, 100);
  assert.strictEqual(r.estado_lead, 'completo');
});

t('consolidar: lo nuevo inválido reemplaza a lo viejo válido; previo inválido sigue pendiente', () => {
  const previos = [{ json: { tipo: 'Foto del estudiante', legible: 'sí' } }, { json: { tipo: 'Cédula del representante', legible: 'no', observacion_ia: 'Caducada.' } }];
  const nuevos = [{ json: { campo: 'foto', valido: false, observacion_ia: 'Otra persona.' } }];
  const r = run('consolidar.js', { $: mk({ 'Validar datos': [{ json: vOk }], 'Ajustes': [{ json: { link_formulario: 'L' } }], 'Interpretar respuesta IA': nuevos, 'Leer documentos previos': previos }) })[0].json;
  assert.match(r.detalle_texto, /❌ Foto del estudiante: Otra persona\./);
  assert.match(r.detalle_texto, /❌ Cédula del representante: Caducada\./);
  assert.strictEqual(r.puntaje, 0);
});

// ---------- Gemini por HTTP (formato crudo de la API, con parte de "pensamiento") ----------
const raw = o => ({ json: { candidates: [{ content: { parts: [{ text: 'pensando...', thought: true }, { text: JSON.stringify(o) }] } }] } });

t('separar: el expediente se identifica por teléfono', () => {
  const out = run('separar.js', { $: mk({ 'Formulario de documentos': [formOk], 'Validar datos': [{ json: vOk }], 'Crear carpeta del aspirante': [{ json: { id: 'F' } }] }) });
  assert.strictEqual(out[0].json.lead_id, '593991234567');
});

t('interpretar: lee la respuesta cruda de Gemini e ignora el pensamiento', () => {
  const ok = { tipo_detectado: 'cédula', coincide_con_requerido: true, legible: true, nombre_visible: 'PEREZ LOPEZ JUAN CARLOS', numero_visible: CE, fecha_expiracion: '2030-01-01', observacion: '' };
  const out = run('interpretar.js', { $: mk({ 'Preparar IA': [ctx('cedula_estudiante')] }), $input: { all: () => [raw(ok)] }, $now: now }).map(o => o.json);
  assert.strictEqual(out[0].valido, true);
  assert.strictEqual(out[0].observacion_ia, `Cédula ${CE} de PEREZ LOPEZ JUAN CARLOS verificada.`);
});

t('preparar IA: prompt con lo esperado y mime correcto', () => {
  const c = { json: { tipo_requerido: 'Cédula del estudiante', numero_esperado: CE, nombre_esperado: 'Juan Perez', mime: 'image/png; x', es_pdf: false } };
  const r = run('preparar_ia.js', { $: mk({ 'Recuperar binario': Object.assign([c], { __item: c }) }), $json: { b64: 'QUJD' } }).json;
  assert.match(r.prompt, /Documento esperado: "Cédula del estudiante"/);
  assert.match(r.prompt, new RegExp(CE));
  assert.strictEqual(r.mime, 'image/png');
  assert.strictEqual(r.b64, 'QUJD');
  const p = { json: { tipo_requerido: 'X', mime: '', es_pdf: true } };
  assert.strictEqual(run('preparar_ia.js', { $: mk({ 'Recuperar binario': Object.assign([p], { __item: p }) }), $json: { b64: '' } }).json.mime, 'application/pdf');
});

t('decision: acepta "-" cuando la cédula aún no se conoce', () => {
  const r = new Function('$input', load('decision.js'))({ first: () => ({ json: { callback_data: 'exp:ok:-:593991234567' } }) })[0].json;
  assert.strictEqual(r.aprobado, true);
  assert.strictEqual(r.cedula, '-');
});

// ---------- WhatsApp (WF3d) ----------
const msgWA = (extra = {}) => ({ json: { telefono: '593991234567', nombre_perfil: 'Ana', tipo: 'image', media_id: 'M1', mime_type: 'image/jpeg', texto: '', message_id: 'wamid.ABC123', ...extra } });
const LEADS = [{ json: { id: 'L1', telefono: '593900000001', estudiante: 'Otro', representante: 'Otro' } },
  { json: { id: 'L7', telefono: '0991234567', estudiante: 'Juan Carlos Perez Lopez', representante: 'Ana Maria Lopez Ruiz' } }];

t('wa_datos: encuentra el lead por los últimos 9 dígitos', () => {
  const r = run('wa_datos.js', { $: mk({ 'Llamado desde WF0': [msgWA({ texto: ' de mi hijo ' })] }), $input: { all: () => LEADS } })[0].json;
  assert.strictEqual(r.lead_id, 'L7');
  assert.strictEqual(r.estudiante, 'Juan Carlos Perez Lopez');
  assert.strictEqual(r.caption, 'de mi hijo');
  assert.strictEqual(r.mime, 'image/jpeg');
  const r2 = run('wa_datos.js', { $: mk({ 'Llamado desde WF0': [msgWA({ telefono: '593988888888', tipo: 'document', mime_type: '' })] }), $input: { all: () => [{ json: {} }] } })[0].json;
  assert.strictEqual(r2.lead_id, '');
  assert.strictEqual(r2.mime, 'application/pdf');
});

const datosWA = (extra = {}) => ({ json: { telefono: '593991234567', caption: '', estudiante: 'Juan Carlos Perez Lopez', representante: 'Ana Maria Lopez Ruiz', nombre_perfil: 'Ana', mime: 'image/jpeg', ...extra } });
const interWA = (resp, datos = datosWA(), previos = [{ json: {} }]) =>
  run('wa_interpretar.js', { $: mk({ 'Datos del mensaje': [datos], 'Leer documentos previos': previos }), $input: { first: () => raw(resp) }, $now: now })[0].json;
const cedOk = { tipo_documento: 'cedula', legible: true, nombre_visible: 'PEREZ LOPEZ JUAN CARLOS', numero_visible: CE, fecha_nacimiento: '2012-03-01', fecha_expiracion: '2031-01-01', observacion: '' };

t('wa_interpretar: cédula del estudiante por nombre', () => {
  const r = interWA(cedOk);
  assert.strictEqual(r.campo, 'cedula_estudiante');
  assert.strictEqual(r.valido, true);
  assert.strictEqual(r.observacion_ia, `Cédula ${CE} de PEREZ LOPEZ JUAN CARLOS verificada.`);
});

t('wa_interpretar: cédula del representante por nombre, por texto y por edad', () => {
  assert.strictEqual(interWA({ ...cedOk, nombre_visible: 'LOPEZ RUIZ ANA MARIA', numero_visible: CR }).campo, 'cedula_representante');
  const sinLead = datosWA({ estudiante: '', representante: '' });
  assert.strictEqual(interWA({ ...cedOk, nombre_visible: 'X Y' }, { json: { ...sinLead.json, caption: 'esta es la de mi hija' } }).campo, 'cedula_estudiante');
  assert.strictEqual(interWA({ ...cedOk, nombre_visible: 'X Y', fecha_nacimiento: '1985-01-01' }, sinLead).campo, 'cedula_representante');
  assert.strictEqual(interWA({ ...cedOk, nombre_visible: 'X Y', fecha_nacimiento: '' }, sinLead, [{ json: { tipo: 'Cédula del estudiante', legible: 'sí' } }]).campo, 'cedula_representante');
});

t('wa_interpretar: cédula sin dueño, número inválido, caducada, nombre distinto', () => {
  const sinLead = datosWA({ estudiante: '', representante: '' });
  const r1 = interWA({ ...cedOk, nombre_visible: 'X Y', fecha_nacimiento: '' }, sinLead);
  assert.strictEqual(r1.reconocido, false); assert.match(r1.observacion_ia, /escribiendo "estudiante" o "representante"/);
  const r2 = interWA({ ...cedOk, numero_visible: '1234567890' });
  assert.strictEqual(r2.valido, false); assert.match(r2.observacion_ia, /número de cédula válido/);
  const r3 = interWA({ ...cedOk, fecha_expiracion: '2020-01-01' });
  assert.strictEqual(r3.valido, false); assert.match(r3.observacion_ia, /caducada/);
  const r4 = interWA({ ...cedOk, nombre_visible: 'GOMEZ TORRES MARIA', fecha_nacimiento: '2012-01-01' }, datosWA({ caption: 'estudiante' }));
  assert.strictEqual(r4.campo, 'cedula_estudiante'); assert.strictEqual(r4.valido, false); assert.match(r4.observacion_ia, /no coincide/);
});

t('wa_interpretar: certificado, foto, otro y respuesta rota', () => {
  const c = interWA({ tipo_documento: 'certificado_promocion', legible: true, nombre_visible: 'JUAN CARLOS PEREZ LOPEZ' });
  assert.strictEqual(c.campo, 'certificado_promocion'); assert.strictEqual(c.valido, true);
  const c2 = interWA({ tipo_documento: 'certificado_promocion', legible: true, nombre_visible: 'PEDRO MORA SANCHEZ' });
  assert.strictEqual(c2.valido, false); assert.match(c2.observacion_ia, /a nombre de/);
  const f = interWA({ tipo_documento: 'foto_carnet', legible: false, observacion: 'Está oscura.' });
  assert.strictEqual(f.campo, 'foto'); assert.strictEqual(f.valido, false); assert.strictEqual(f.observacion_ia, 'Está oscura.');
  const o = interWA({ tipo_documento: 'otro', legible: true });
  assert.strictEqual(o.reconocido, false); assert.match(o.observacion_ia, /no parece ninguno/);
  const rota = run('wa_interpretar.js', { $: mk({ 'Datos del mensaje': [datosWA()], 'Leer documentos previos': [{ json: {} }] }), $input: { first: () => ({ json: { error: 'x' } }) }, $now: now })[0].json;
  assert.strictEqual(rota.reconocido, false); assert.match(rota.observacion_ia, /No pude revisar/);
});

t('wa_consolidar: junta con lo anterior, acuse y botones', () => {
  const previos = [{ json: { tipo: 'Cédula del estudiante', legible: 'sí', observacion_ia: `Cédula ${CE} de PEREZ LOPEZ JUAN CARLOS verificada.` } }, { json: { tipo: 'Foto del estudiante', legible: 'no', observacion_ia: 'Oscura.' } }];
  const nuevo = { campo: 'cedula_representante', tipo: 'Cédula del representante', valido: true, observacion_ia: `Cédula ${CR} verificada.` };
  const r = run('wa_consolidar.js', { $: mk({ 'Datos del mensaje': [datosWA()], 'Ajustes': [{ json: { link_formulario: 'L' } }], 'Interpretar WA': [{ json: nuevo }], 'Leer documentos previos': previos }) })[0].json;
  assert.strictEqual(r.puntaje, 50);
  assert.strictEqual(r.acuse, '✅ Recibí: Cédula del representante.');
  assert.match(r.detalle_texto, /❌ Foto del estudiante: Oscura\./);
  assert.match(r.siguiente, /certificado de promoción/);
  assert.strictEqual(r.cedula, CE);
  assert.strictEqual(r.callback_ok, `exp:ok:${CE}:593991234567`);
  assert.ok(Buffer.byteLength(r.callback_ok) <= 64);
});

t('wa_consolidar: completa al 100% y sin cédula leída usa "-"', () => {
  const previos = ['Cédula del estudiante', 'Cédula del representante', 'Certificado de promoción del año anterior'].map(tipo => ({ json: { tipo, legible: 'sí', observacion_ia: '' } }));
  const nuevo = { campo: 'foto', tipo: 'Foto del estudiante', valido: true, observacion_ia: '' };
  const r = run('wa_consolidar.js', { $: mk({ 'Datos del mensaje': [datosWA()], 'Ajustes': [{ json: { link_formulario: 'L' } }], 'Interpretar WA': [{ json: nuevo }], 'Leer documentos previos': previos }) })[0].json;
  assert.strictEqual(r.completo, true); assert.strictEqual(r.estado_lead, 'completo'); assert.strictEqual(r.siguiente, '');
  assert.strictEqual(r.cedula, '-'); assert.strictEqual(r.callback_no, 'exp:no:-:593991234567');
});

t('separar: deduce el tipo por la extensión (.jpeg, .JFIF, .heic, genérico)', () => {
  const f = { ...formOk, binary: {
    cedula_estudiante: { fileName: 'IMG_001.JPEG', mimeType: '' },
    cedula_representante: { fileName: 'foto.jfif', mimeType: 'application/octet-stream' },
    certificado_promocion: { fileName: 'cert.PDF', mimeType: '' },
    foto: { fileName: 'IMG_9.heic', mimeType: 'image/jpg' } } };
  const out = run('separar.js', { $: mk({ 'Formulario de documentos': [f], 'Validar datos': [{ json: vOk }], 'Crear carpeta del aspirante': [{ json: {} }] }) });
  const m = Object.fromEntries(out.map(o => [o.json.campo, o.json]));
  assert.strictEqual(m.cedula_estudiante.mime, 'image/jpeg');
  assert.strictEqual(m.cedula_representante.mime, 'image/jpeg');
  assert.strictEqual(m.certificado_promocion.mime, 'application/pdf'); assert.strictEqual(m.certificado_promocion.es_pdf, true);
  assert.strictEqual(m.foto.mime, 'image/jpeg');
  const h = { ...formOk, binary: { foto: { fileName: 'a.HEIC', mimeType: '' } } };
  assert.strictEqual(run('separar.js', { $: mk({ 'Formulario de documentos': [h], 'Validar datos': [{ json: vOk }], 'Crear carpeta del aspirante': [{ json: {} }] }) })[0].json.mime, 'image/heic');
});

t('wa_datos: tipo por extensión cuando Meta manda uno genérico', () => {
  const r = run('wa_datos.js', { $: mk({ 'Llamado desde WF0': [msgWA({ tipo: 'document', mime_type: 'application/octet-stream', filename: 'cedula.JPEG' })] }), $input: { all: () => LEADS } })[0].json;
  assert.strictEqual(r.mime, 'image/jpeg');
  const r2 = run('wa_datos.js', { $: mk({ 'Llamado desde WF0': [msgWA({ mime_type: 'image/jpeg; charset=x' })] }), $input: { all: () => LEADS } })[0].json;
  assert.strictEqual(r2.mime, 'image/jpeg');
  const r3 = run('wa_datos.js', { $: mk({ 'Llamado desde WF0': [msgWA({ tipo: 'document', mime_type: '', filename: 'foto.heic' })] }), $input: { all: () => LEADS } })[0].json;
  assert.strictEqual(r3.mime, 'image/heic');
});

t('preparar IA: huella igual para archivos iguales, distinta para distintos, y conserva el contexto', () => {
  const c = { json: { tipo_requerido: 'Foto del estudiante', campo: 'foto', lead_id: 'T', mime: 'image/jpeg' } };
  const m = mk({ 'Recuperar binario': Object.assign([c], { __item: c }) });
  const a = run('preparar_ia.js', { $: m, $json: { b64: 'aW1hZ2VuMQ==' } }).json;
  const b = run('preparar_ia.js', { $: m, $json: { b64: 'aW1hZ2VuMQ==' } }).json;
  const d = run('preparar_ia.js', { $: m, $json: { b64: 'aW1hZ2VuMg==' } }).json;
  assert.ok(a.hash.length >= 16);
  assert.strictEqual(a.hash, b.hash);
  assert.notStrictEqual(a.hash, d.hash);
  assert.strictEqual(a.campo, 'foto'); assert.strictEqual(a.lead_id, 'T');
  assert.strictEqual(run('preparar_ia.js', { $: m, $json: {} }).json.hash, '');
});

t('wa_recuperar: toma el archivo de "Descargar archivo"', () => {
  const r = run('wa_recuperar.js', { $: mk({ 'Interpretar WA': [{ json: { tipo: 'X' } }], 'Descargar archivo': [{ json: {}, binary: { data: { y: 1 } } }] }) })[0];
  assert.strictEqual(r.json.tipo, 'X'); assert.deepStrictEqual(r.binary, { data: { y: 1 } });
});

t('nombre oficial de la cédula: se guarda limpio y en mayúsculas', () => {
  const r = interWA({ ...cedOk, nombre_visible: '  pérez   lópez, juan carlos 123 ' });
  assert.strictEqual(r.valido, true);
  assert.strictEqual(r.observacion_ia, `Cédula ${CE} de PÉREZ LÓPEZ JUAN CARLOS verificada.`);
  const sinNombre = interWA({ ...cedOk, nombre_visible: '' }, datosWA({ caption: 'estudiante' }));
  assert.strictEqual(sinNombre.observacion_ia, `Cédula ${CE} verificada.`);
  // wa_consolidar sigue leyendo la cédula del texto con nombre.
  const previos = [{ json: { tipo: 'Cédula del estudiante', legible: 'sí', observacion_ia: `Cédula ${CE} de PÉREZ LÓPEZ JUAN CARLOS verificada.` } }];
  const c = run('wa_consolidar.js', { $: mk({ 'Datos del mensaje': [datosWA()], 'Ajustes': [{ json: { link_formulario: 'L' } }], 'Interpretar WA': [{ json: { campo: 'foto', tipo: 'Foto del estudiante', valido: true, observacion_ia: '' } }], 'Leer documentos previos': previos }) })[0].json;
  assert.strictEqual(c.cedula, CE);
});

console.log(`\n${pass} pruebas OK`);
