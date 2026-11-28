// Consolidar expediente: junta lo nuevo con lo que ya estaba bien en envíos anteriores.
const v = $('Validar datos').first().json;
const cfg = $('Ajustes').first().json;
const nuevos = $('Interpretar respuesta IA').all().map(i => i.json);
const previos = $('Leer documentos previos').all().map(i => i.json).filter(r => r && r.tipo);

const REQUERIDOS = [
  ['cedula_estudiante', 'Cédula del estudiante'],
  ['cedula_representante', 'Cédula del representante'],
  ['certificado_promocion', 'Certificado de promoción del año anterior'],
  ['foto', 'Foto del estudiante']
];

const estado = REQUERIDOS.map(([campo, tipo]) => {
  const nuevo = nuevos.filter(x => x.campo === campo).pop();
  if (nuevo) return { campo, tipo, valido: nuevo.valido, origen: 'nuevo', detalle: nuevo.observacion_ia };
  const previo = previos.filter(x => x.tipo === tipo).pop();
  if (previo && /^s/i.test(String(previo.legible))) return { campo, tipo, valido: true, origen: 'anterior', detalle: '' };
  if (previo) return { campo, tipo, valido: false, origen: 'anterior', detalle: previo.observacion_ia || 'Vuelve a subirlo.' };
  return { campo, tipo, valido: false, origen: 'falta', detalle: 'Todavía no lo has subido.' };
});

const total = REQUERIDOS.length;
const validos = estado.filter(e => e.valido).length;
const pendientes = estado.filter(e => !e.valido);
const puntaje = Math.round((validos / total) * 100);
const barra = '🟩'.repeat(validos) + '⬜'.repeat(total - validos);

const params = [
  ['email', v.email],
  ['telefono', v.telefono],
  ['nombres_estudiante', v.nombres_estudiante],
  ['cedula', v.cedula],
  ['nombres_representante', v.nombres_representante],
  ['cedula_rep', v.cedula_rep]
].map(([k, x]) => k + '=' + encodeURIComponent(x || '')).join('&');

return [{
  json: {
    ...v,
    completo: pendientes.length === 0,
    estado_lead: pendientes.length === 0 ? 'completo' : 'documentos',
    puntaje,
    validos,
    total,
    barra,
    detalle_texto: estado.map(e => (e.valido ? '✅ ' : '❌ ') + e.tipo + (e.valido ? '' : ': ' + e.detalle)).join('\n'),
    pendientes_html: pendientes.map(e => '<li><b>' + e.tipo + '</b>: ' + e.detalle + '</li>').join(''),
    link_corregir: cfg.link_formulario + '?' + params,
    callback_ok: `exp:ok:${v.cedula}:${v.telefono}`,
    callback_no: `exp:no:${v.cedula}:${v.telefono}`
  }
}];
