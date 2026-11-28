// Pruebas de la lógica de WF7 Alertas de pago de matrícula: node n8n/wf7-codigo/test.js
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const load = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const run = (file, $, extra = {}) => new Function('$', '$now', load(file))($, extra.$now || NOW);
const NOW = { setZone: () => NOW, toFormat: f => ({ 'dd/MM/yyyy HH:mm': '28/11/2026 10:35', yyyyMMddHHmm: '202611281035', 'dd/MM HH:mm': '28/11 10:35' }[f] || f) };
let pass = 0;
const t = (name, fn) => { fn(); pass++; console.log('ok -', name); };

const AJUSTES = {
  costos_matricula: JSON.stringify({ inicial: 180, egb_basica: 200, egb_superior: 220, bgu: 240, general: 220 }),
  periodo: '2027-2028', fecha_limite_matricula: '2027-01-15', zona_horaria: 'America/Guayaquil',
  formas_pago: 'Transferencia', recargo: 'USD 5',
  costos_certificados: JSON.stringify({ matricula: 5, notas: 8, conducta: 5, asistencia: 5 })
};
const mk = d => n => {
  if (!(n in d)) throw new Error('nodo desconocido ' + n);
  const items = d[n].map(j => ({ json: j }));
  return { first: () => items[0] || { json: {} }, all: () => items };
};
const base = (over = {}) => ({
  Ajustes: [AJUSTES], 'Leer Config': [{ nombre_institucion: 'Unidad Educativa Horizonte' }], Pedido: [{}],
  'Leer Estudiantes': [], 'Leer Pagos': [], 'Leer Leads': [], 'Leer Documentos': [], ...over
});

const EST = [
  { cedula: '1750000012', nombres: 'Juan Carlos Pérez López', curso: '8vo EGB', periodo: '2027-2028', estado: 'matriculado' },
  { cedula: '1750000013', nombres: 'María José Andrade', curso: '2do BGU', periodo: '2027-2028', estado: 'Matriculado' },
  { cedula: '1750000014', nombres: 'Pedro Sin Teléfono', curso: 'Inicial 2', estado: 'matriculado' },
  { cedula: '1750000015', nombres: 'Ana Retirada', curso: '3ro EGB', estado: 'retirado' }
];
const LEADS = [{ telefono: '0991234567', estudiante: 'Juan Carlos Perez', representante: 'Ana López' }];
const DOCS = [{ lead_id: '593988887777', tipo: 'Cédula del estudiante', observacion_ia: 'Cédula 1750000013 verificada.', legible: 'sí' }];
const PAGOS = [
  { comprobante: 'A1', cedula: '1750000012', monto: '100', concepto: 'Matrícula 2027-2028', fecha: '2026-11-05', confirmado: 'sí' },
  { comprobante: 'A2', cedula: '1750000012', monto: '$ 20,50', concepto: 'matricula', fecha: '2026-11-20', confirmado: 'no' },
  { comprobante: 'C9', cedula: '1750000012', monto: '8', concepto: 'Certificado de notas', fecha: '2026-11-01', confirmado: 'sí' },
  { comprobante: 'B1', cedula: '1750000013', monto: 'USD 240.00', concepto: 'Matrícula', fecha: '2026-11-10', confirmado: 'TRUE' }
];

t('estado de cuenta: total por curso, abonado, en revisión y saldo', () => {
  const out = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS }))).map(i => i.json);
  assert.strictEqual(out.length, 3, 'solo matriculados');
  const juan = out.find(e => e.cedula === '1750000012');
  assert.strictEqual(juan.total, 220); assert.strictEqual(juan.nivel, 'EGB 8vo a 10mo');
  assert.strictEqual(juan.abonado, 100); assert.strictEqual(juan.revision, 20.5); assert.strictEqual(juan.saldo, 120);
  assert.strictEqual(juan.pagado, false); assert.strictEqual(juan.saldo_txt, 'USD 120.00');
  assert.strictEqual(juan.telefono, '593991234567'); assert.strictEqual(juan.telefono_via, 'Leads'); assert.strictEqual(juan.representante, 'Ana López');
  assert.match(juan.pagos_confirmados, /05\/11\/2026 · Comp\. A1 · USD 100\.00 ✔️/);
  assert.match(juan.pagos_revision, /Comp\. A2 · USD 20\.50 🔎/);
  assert.doesNotMatch(juan.pagos_confirmados, /C9/, 'no cuenta certificados');
  assert.strictEqual(juan.avance, 45); assert.strictEqual(juan.barra, '🟩🟩⬜⬜⬜');
  assert.strictEqual(juan.numero, 'EC-0012-202611281035'); assert.strictEqual(juan.emitido, '28/11/2026 10:35');
  assert.strictEqual(juan.fecha_limite, '15/01/2027'); assert.strictEqual(juan.institucion, 'Unidad Educativa Horizonte');
  assert.strictEqual(juan.cedula_oculta, '••••••0012');
});

t('estado de cuenta: pagado por completo y teléfono desde Documentos', () => {
  const out = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS }))).map(i => i.json);
  const maria = out.find(e => e.cedula === '1750000013');
  assert.strictEqual(maria.total, 240); assert.strictEqual(maria.abonado, 240); assert.strictEqual(maria.saldo, 0);
  assert.strictEqual(maria.pagado, true); assert.strictEqual(maria.barra, '🟩🟩🟩🟩🟩');
  assert.strictEqual(maria.telefono, '593988887777'); assert.strictEqual(maria.telefono_via, 'Documentos');
});

t('estado de cuenta: sin pagos y sin teléfono', () => {
  const out = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS }))).map(i => i.json);
  const pedro = out.find(e => e.cedula === '1750000014');
  assert.strictEqual(pedro.total, 180); assert.strictEqual(pedro.abonado, 0); assert.strictEqual(pedro.saldo, 180);
  assert.strictEqual(pedro.telefono, ''); assert.match(pedro.pagos_confirmados, /Aún no hay pagos/);
  assert.strictEqual(pedro.periodo, '2027-2028', 'periodo por defecto de Ajustes');
});

t('estado de cuenta: pago de más no da saldo negativo; columna telefono_representante tiene prioridad', () => {
  const est = [{ cedula: '1750000020', nombres: 'Luis Mora', curso: '5to EGB', estado: 'matriculado', telefono_representante: '+593 98 111 2222' }];
  const pagos = [{ comprobante: 'Z', cedula: '1750000020', monto: '250', concepto: 'Matrícula', confirmado: 'si' }];
  const r = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': est, 'Leer Pagos': pagos, 'Leer Leads': LEADS })))[0].json;
  assert.strictEqual(r.total, 200); assert.strictEqual(r.saldo, 0); assert.strictEqual(r.pagado, true); assert.strictEqual(r.avance, 100);
  assert.strictEqual(r.telefono, '593981112222'); assert.strictEqual(r.telefono_via, 'Estudiantes');
});

t('estado de cuenta: filtra por teléfono o por cédula cuando lo llama otro workflow', () => {
  const datos = { 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS };
  const porTel = run('estado_cuenta.js', mk(base({ ...datos, Pedido: [{ telefono: '0991234567' }] })));
  assert.strictEqual(porTel.length, 1); assert.strictEqual(porTel[0].json.cedula, '1750000012');
  const porCed = run('estado_cuenta.js', mk(base({ ...datos, Pedido: [{ cedula: '1750000013' }] })));
  assert.strictEqual(porCed.length, 1); assert.strictEqual(porCed[0].json.estudiante, 'María José Andrade');
  assert.strictEqual(run('estado_cuenta.js', mk(base({ ...datos, Pedido: [{ telefono: '0990000000' }] }))).length, 0);
});

t('estado de cuenta: hojas vacías (Always Output Data) no rompen', () => {
  assert.deepStrictEqual(run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': [{}], 'Leer Pagos': [{}], 'Leer Leads': [{}], 'Leer Documentos': [{}] }))), []);
});

t('resumen para secretaría', () => {
  const estados = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS }))).map(i => i.json);
  const r = run('resumen.js', mk({ 'Armar estados de cuenta': estados, Pedido: [{}] }))[0].json;
  assert.strictEqual(r.enviados, 2); assert.strictEqual(r.sin_telefono, 1);
  assert.match(r.texto, /Matrícula pagada: 1/);
  assert.match(r.texto, /Con saldo pendiente: 1 \(por cobrar USD 120\.00\)/);
  assert.match(r.texto, /Pedro Sin Teléfono \(••••••0014\) — saldo USD 180\.00/);
  const vacio = run('resumen.js', mk({ 'Armar estados de cuenta': [], Pedido: [{}] }))[0].json;
  assert.match(vacio.texto, /No hay estudiantes matriculados/);
});

t('pago confirmado desde WF4: encabezado del pago, solo esa familia y sin resumen', () => {
  const datos = { 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS };
  const pedido = [{ cedula: '1750000013', comprobante: 'B1', monto: '240', concepto: 'Matrícula 2027-2028' }];
  const out = run('estado_cuenta.js', mk(base({ ...datos, Pedido: pedido }))).map(i => i.json);
  assert.strictEqual(out.length, 1);
  assert.strictEqual(out[0].pago_nuevo, '✅ *Pago confirmado*: Comp. B1 · USD 240.00 · Matrícula 2027-2028\n\n');
  assert.strictEqual(out[0].disparo, 'pago_confirmado');
  assert.strictEqual(out[0].pagado, true);
  assert.deepStrictEqual(run('resumen.js', mk({ 'Armar estados de cuenta': out, Pedido: pedido })), []);
  const masivo = run('estado_cuenta.js', mk(base(datos))).map(i => i.json);
  assert.ok(masivo.every(e => e.pago_nuevo === '' && e.disparo === 'masivo'));
});

t('pago parcial de matrícula: pagó ahora, total, pagado hasta hoy y lo que falta', () => {
  const datos = { 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS };
  const r = run('estado_cuenta.js', mk(base({ ...datos, Pedido: [{ cedula: '1750000012', comprobante: 'A3', monto: '50', concepto: 'Matrícula 2027-2028' }] })))[0].json;
  assert.strictEqual(r.total, 220); assert.strictEqual(r.abonado, 150); assert.strictEqual(r.saldo, 70);
  assert.strictEqual(r.pagado, false); assert.strictEqual(r.pagado_ahora_txt, 'USD 50.00');
  assert.strictEqual(r.titulo, 'Matrícula 2027-2028'); assert.strictEqual(r.concepto, 'matricula');
  assert.match(r.pagos_confirmados, /Comp\. A3 · USD 50\.00/);
});

t('primer pago de matrícula de un estudiante que aún no figura como matriculado', () => {
  const est = [{ cedula: '1750000030', nombres: 'Sofía Vega Ruiz', curso: '1ro EGB', estado: 'inscrito' }];
  const leads = [{ telefono: '0981234567', estudiante: 'Sofia Vega', representante: 'Luis Vega' }];
  const r = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': est, 'Leer Leads': leads, Pedido: [{ cedula: '1750000030', comprobante: 'M9', monto: '80', concepto: 'Matrícula' }] })))[0].json;
  assert.strictEqual(r.total, 200); assert.strictEqual(r.abonado, 80); assert.strictEqual(r.saldo, 120);
  assert.strictEqual(r.telefono, '593981234567');
  assert.strictEqual(run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': est, 'Leer Leads': leads }))).length, 0);
});

t('pago de certificado: total según el certificado, parcial y completo', () => {
  const datos = { 'Leer Estudiantes': EST, 'Leer Leads': LEADS, 'Leer Documentos': DOCS };
  const parcial = run('estado_cuenta.js', mk(base({ ...datos, Pedido: [{ cedula: '1750000012', comprobante: 'C1', monto: '5', concepto: 'Certificado de notas' }] })))[0].json;
  assert.strictEqual(parcial.titulo, 'Certificado de notas'); assert.strictEqual(parcial.total, 8);
  assert.strictEqual(parcial.abonado, 5); assert.strictEqual(parcial.saldo, 3); assert.strictEqual(parcial.pagado, false);
  const pagos = [{ comprobante: 'C1', cedula: '1750000012', monto: '5', concepto: 'Certificado de notas', confirmado: 'sí' }];
  const completo = run('estado_cuenta.js', mk(base({ ...datos, 'Leer Pagos': pagos, Pedido: [{ cedula: '1750000012', comprobante: 'C2', monto: '3', concepto: 'Certificado de notas' }] })))[0].json;
  assert.strictEqual(completo.abonado, 8); assert.strictEqual(completo.saldo, 0); assert.strictEqual(completo.pagado, true);
  assert.match(completo.cierre, /correo/);
  const certMat = run('estado_cuenta.js', mk(base({ ...datos, Pedido: [{ cedula: '1750000012', comprobante: 'C3', monto: '5', concepto: 'Certificado de matrícula' }] })))[0].json;
  assert.strictEqual(certMat.total, 5); assert.strictEqual(certMat.pagado, true); assert.notStrictEqual(certMat.concepto, 'matricula');
});

t('nombre oficial leído en la cédula: estudiante y saludo al representante', () => {
  const docs = [
    { lead_id: '593991234567', tipo: 'Cédula del estudiante', legible: 'sí', observacion_ia: 'Cédula 1750000012 de PÉREZ LÓPEZ JUAN CARLOS verificada.' },
    { lead_id: '593991234567', tipo: 'Cédula del representante', legible: 'sí', observacion_ia: 'Cédula 1751294721 de MANOLO HERNANDEZ verificada.' },
    { lead_id: '593991234567', tipo: 'Cédula del representante', legible: 'no', observacion_ia: 'Borrosa.' }
  ];
  const r = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': docs, Pedido: [{ cedula: '1750000012' }] })))[0].json;
  assert.strictEqual(r.estudiante, 'PÉREZ LÓPEZ JUAN CARLOS'); assert.strictEqual(r.nombre_oficial, true);
  assert.strictEqual(r.representante, 'MANOLO HERNANDEZ');
  assert.strictEqual(r.saludo, 'Hola, MANOLO HERNANDEZ 👋\n\n');
  assert.match(r.cierre, /cupo de PÉREZ LÓPEZ JUAN CARLOS/);
  // Sin documento con nombre: se usan los nombres de las hojas.
  const s = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS, Pedido: [{ cedula: '1750000012' }] })))[0].json;
  assert.strictEqual(s.estudiante, 'Juan Carlos Pérez López'); assert.strictEqual(s.nombre_oficial, false);
  assert.strictEqual(s.saludo, 'Hola, Ana López 👋\n\n');
  // Formato antiguo "Cédula N verificada." (sin nombre) sigue funcionando para encontrar el teléfono.
  const m = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Documentos': DOCS, Pedido: [{ cedula: '1750000013' }] })))[0].json;
  assert.strictEqual(m.telefono, '593988887777'); assert.strictEqual(m.estudiante, 'María José Andrade');
});

const NIVELES = [
  { nivel: 'Oro', puntaje_min: '900', puntaje_max: '', descuento_matricula_pct: '10', descuento_pension_pct: '5', dias_extra_pension: '10' },
  { nivel: 'Plata', puntaje_min: '800', puntaje_max: '899', descuento_matricula_pct: '5', descuento_pension_pct: '3', dias_extra_pension: '7' },
  { nivel: 'Bronce', puntaje_min: '700', puntaje_max: '799', descuento_matricula_pct: '0', descuento_pension_pct: '0', dias_extra_pension: '5' }
];
const conBuro = (buro, over = {}) => base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, 'Leer Documentos': DOCS,
  'Leer Buro': buro, 'Leer Beneficios buro': NIVELES, ...over });

t('buró: nivel Oro descuenta la matrícula y avisa pensiones y plazo', () => {
  const buro = [{ cedula_estudiante: '1750000012', autoriza_consulta: 'sí', puntaje: '930' }];
  const juan = run('estado_cuenta.js', mk(conBuro(buro, { Pedido: [{ cedula: '1750000012' }] })))[0].json;
  assert.strictEqual(juan.total_base, 220); assert.strictEqual(juan.descuento_buro, 22);
  assert.strictEqual(juan.total, 198); assert.strictEqual(juan.saldo, 98, 'abonó 100');
  assert.strictEqual(juan.total_txt, 'USD 198.00 (antes USD 220.00)');
  assert.strictEqual(juan.beneficio_nivel, 'Oro');
  assert.match(juan.beneficio_txt, /nivel Oro\): matrícula -10% \(ahorras USD 22\.00\) · pensiones -5% · \+10 días de plazo/);
});

t('buró: nivel solo con plazo no cambia el total', () => {
  const buro = [{ cedula_estudiante: '1750000012', autoriza_consulta: 'sí', puntaje: '750' }];
  const juan = run('estado_cuenta.js', mk(conBuro(buro, { Pedido: [{ cedula: '1750000012' }] })))[0].json;
  assert.strictEqual(juan.total, 220); assert.strictEqual(juan.total_txt, 'USD 220.00');
  assert.match(juan.beneficio_txt, /nivel Bronce\): \+5 días de plazo/);
});

t('buró: sin autorización, sin nivel o sin pestañas, se cobra lo normal', () => {
  const casos = [
    [{ cedula_estudiante: '1750000012', autoriza_consulta: 'no', puntaje: '950' }],
    [{ cedula_estudiante: '1750000012', autoriza_consulta: 'sí', puntaje: '650' }],
    [{ cedula_estudiante: '1750000012', autoriza_consulta: 'sí', puntaje: '' }],
    [{ cedula_estudiante: '1750000099', autoriza_consulta: 'sí', puntaje: '950' }]
  ];
  for (const buro of casos) {
    const juan = run('estado_cuenta.js', mk(conBuro(buro, { Pedido: [{ cedula: '1750000012' }] })))[0].json;
    assert.strictEqual(juan.total, 220, JSON.stringify(buro)); assert.strictEqual(juan.beneficio_txt, '');
  }
  // Sin los nodos de buró (workflow anterior): igual que antes.
  const sin = run('estado_cuenta.js', mk(base({ 'Leer Estudiantes': EST, 'Leer Pagos': PAGOS, 'Leer Leads': LEADS, Pedido: [{ cedula: '1750000012' }] })))[0].json;
  assert.strictEqual(sin.total, 220); assert.strictEqual(sin.beneficio_txt, '');
});

t('buró: el descuento nunca se aplica a certificados', () => {
  const buro = [{ cedula_estudiante: '1750000012', autoriza_consulta: 'sí', puntaje: '930' }];
  const r = run('estado_cuenta.js', mk(conBuro(buro, { Pedido: [{ cedula: '1750000012', comprobante: 'C10', monto: '8', concepto: 'Certificado de notas' }] })))[0].json;
  assert.strictEqual(r.total, 8); assert.strictEqual(r.descuento_buro, 0); assert.strictEqual(r.beneficio_txt, '');
});

console.log(`\n${pass} pruebas OK`);
