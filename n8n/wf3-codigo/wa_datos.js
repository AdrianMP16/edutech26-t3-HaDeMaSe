// Datos del mensaje: junta lo que manda WF0 con el lead de ese teléfono.
const m = $('Llamado desde WF0').first().json;
const digitos = v => String(v ?? '').replace(/\D/g, '');
const mismo = (a, b) => {
  const x = digitos(a), y = digitos(b);
  if (!x || !y) return false;
  return x.length >= 9 && y.length >= 9 ? x.slice(-9) === y.slice(-9) : x === y;
};

let telefono = digitos(m.telefono);
if (telefono.startsWith('0')) telefono = '593' + telefono.slice(1);

// "Leer Leads" usa Always Output Data: si la hoja falla o está vacía llega un item vacío.
const leads = $input.all().map(i => i.json).filter(l => l && l.telefono);
const lead = leads.filter(l => mismo(l.telefono, telefono)).pop() || null;
const tipo = String(m.tipo || '');
// Tipo de archivo que entiende Gemini. Si Meta no lo manda o manda uno genérico, se deduce por la extensión
// (una foto enviada "como documento" puede llegar como .jpeg, .jfif, .heic…).
const POR_EXTENSION = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', jpe: 'image/jpeg', jfif: 'image/jpeg', pjpeg: 'image/jpeg',
  png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf'
};
const ext = (String(m.filename || '').toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';
let mime = String(m.mime_type || '').split(';')[0].trim().toLowerCase();
if (mime === 'image/jpg' || mime === 'image/pjpeg') mime = 'image/jpeg';
if (!mime || mime === 'application/octet-stream' || mime === 'binary/octet-stream') {
  mime = POR_EXTENSION[ext] || (tipo === 'document' ? 'application/pdf' : 'image/jpeg');
}

return [{
  json: {
    telefono,
    nombre_perfil: String(m.nombre_perfil || ''),
    tipo,
    media_id: String(m.media_id || ''),
    mime,
    archivo: String(m.filename || '') || `${tipo || 'archivo'}_${String(m.message_id || '').slice(-6)}`,
    caption: String(m.texto || m.caption || '').trim(),
    message_id: String(m.message_id || ''),
    lead_id: lead ? String(lead.id ?? '') : '',
    estudiante: lead ? String(lead.estudiante || '').trim() : '',
    representante: lead ? String(lead.representante || '').trim() : ''
  }
}];
