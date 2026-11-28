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
  const r = run('recuperar.js', { $: mk({ 'Hash archivo': Object.assign([src], { __item: src }) }), $json: { webViewLink: 'https://drive/x' } });
  assert.strictEqual(r.json.archivo_drive, 'https://drive/x');
  assert.strictEqual(r.json.hash, 'h');
  assert.deepStrictEqual(r.binary, src.binary);
  const r2 = run('recuperar.js', { $: mk({ 'Hash archivo': Object.assign([src], { __item: src }) }), $json: { campo: 'foto' } });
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
  const out = run('interpretar.js', { $: mk({ 'Recuperar binario': ctxs }), $input: { all: () => inputs }, $now: now }).map(o => o.json);
  assert.strictEqual(out[0].valido, true, out[0].observacion_ia);
  assert.strictEqual(out[0].observacion_ia, '');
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

console.log(`\n${pass} pruebas OK`);
