// Leer decisión: callback_data = exp:<ok|no>:<cédula o ->:<teléfono>
// La cédula es "-" cuando el expediente llegó por WhatsApp y aún no se leyó la cédula del estudiante.
const d = $input.first().json;
const partes = String(d.callback_data || '').split(':');
if (partes[0] !== 'exp' || !['ok', 'no'].includes(partes[1]) || !/^(\d{10}|-)$/.test(partes[2] || '') || !/^5939\d{8}$/.test(partes[3] || '')) {
  throw new Error('callback_data no válido para WF3b: ' + d.callback_data);
}
return [{
  json: {
    aprobado: partes[1] === 'ok',
    cedula: partes[2],
    telefono: partes[3],
    callback_query_id: String(d.callback_query_id || ''),
    chat_id: String(d.chat_id || ''),
    message_id: String(d.message_id || ''),
    message_text: String(d.message_text || 'Expediente'),
    usuario: String(d.usuario || 'secretaría')
  }
}];
