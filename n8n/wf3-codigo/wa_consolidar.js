// Consolidar expediente (WhatsApp): este documento + lo que ya estaba en Documentos para ese teléfono.
const d = $('Datos del mensaje').first().json;
const cfg = $('Ajustes').first().json;
const nuevo = $('Interpretar WA').first().json;
const previos = $('Leer documentos previos').all().map(i => i.json).filter(r => r && r.tipo);

const REQUERIDOS = [
  ['cedula_estudiante', 'Cédula del estudiante'],
  ['cedula_representante', 'Cédula del representante'],
  ['certificado_promocion', 'Certificado de promoción del año anterior'],
  ['foto', 'Foto del estudiante']
];
const estado = REQUERIDOS.map(([campo, tipo]) => {
  if (nuevo.campo === campo) return { campo, tipo, valido: nuevo.valido, detalle: nuevo.observacion_ia, obs: nuevo.observacion_ia };
  const p = previos.filter(x => x.tipo === tipo).pop();
  if (p && /^s/i.test(String(p.legible))) return { campo, tipo, valido: true, detalle: '', obs: String(p.observacion_ia || '') };
  if (p) return { campo, tipo, valido: false, detalle: p.observacion_ia || 'Envíalo de nuevo.', obs: '' };
  return { campo, tipo, valido: false, detalle: 'Todavía no lo has enviado.', obs: '' };
});

const total = REQUERIDOS.length;
const validos = estado.filter(e => e.valido).length;
const pendientes = estado.filter(e => !e.valido);
const cedEst = (String(estado[0].valido ? estado[0].obs : '').match(/(\d{10})/) || [])[1] || '-';
const nombreEst = d.estudiante || 'el estudiante';

return [{
  json: {
    telefono: d.telefono,
    nombres_estudiante: nombreEst,
    nombres_representante: d.representante || d.nombre_perfil || '',
    cedula: cedEst,
    completo: pendientes.length === 0,
    estado_lead: pendientes.length === 0 ? 'completo' : 'documentos',
    puntaje: Math.round((validos / total) * 100),
    validos,
    total,
    barra: '🟩'.repeat(validos) + '⬜'.repeat(total - validos),
    acuse: nuevo.valido ? `✅ Recibí: ${nuevo.tipo}.` : `❌ ${nuevo.tipo}: ${nuevo.observacion_ia}`,
    detalle_texto: estado.map(e => (e.valido ? '✅ ' : '❌ ') + e.tipo + (e.valido ? '' : ': ' + e.detalle)).join('\n'),
    siguiente: pendientes.length ? `📷 Envíame por aquí: ${pendientes.map(e => e.tipo.toLowerCase()).join(', ')}.` : '',
    link_formulario: cfg.link_formulario,
    callback_ok: `exp:ok:${cedEst}:${d.telefono}`,
    callback_no: `exp:no:${cedEst}:${d.telefono}`
  }
}];
