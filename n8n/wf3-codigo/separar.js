// Separar archivos: un item por cada documento subido, con lo que la IA debe verificar.
const form = $('Formulario de documentos').first();
const v = $('Validar datos').first().json;
const carpeta = $('Crear carpeta del aspirante').first().json || {};

const REQUERIDOS = {
  cedula_estudiante: { tipo: 'Cédula del estudiante', numero: v.cedula, persona: v.nombres_estudiante, esCedula: true },
  cedula_representante: { tipo: 'Cédula del representante', numero: v.cedula_rep, persona: v.nombres_representante, esCedula: true },
  certificado_promocion: { tipo: 'Certificado de promoción del año anterior', numero: '', persona: v.nombres_estudiante, esCedula: false },
  foto: { tipo: 'Foto del estudiante', numero: '', persona: '', esCedula: false }
};

// Tipos que Gemini puede leer. Si el navegador o el celular no manda el tipo (o manda uno genérico),
// se deduce por la extensión: así entran .jpeg, .jfif, .heic (iPhone), .webp, etc.
const POR_EXTENSION = {
  jpg: 'image/jpeg', jpeg: 'image/jpeg', jpe: 'image/jpeg', jfif: 'image/jpeg', pjpeg: 'image/jpeg',
  png: 'image/png', webp: 'image/webp', heic: 'image/heic', heif: 'image/heif', pdf: 'application/pdf'
};
function tipoDeArchivo(mimeOriginal, nombre) {
  const ext = (String(nombre).toLowerCase().match(/\.([a-z0-9]+)$/) || [])[1] || '';
  const m = String(mimeOriginal || '').split(';')[0].trim().toLowerCase();
  if (m === 'image/jpg' || m === 'image/pjpeg') return 'image/jpeg';
  if (m && m !== 'application/octet-stream' && m !== 'binary/octet-stream') return m;
  return POR_EXTENSION[ext] || m || 'image/jpeg';
}

const out = [];
for (const [key, bin] of Object.entries(form.binary || {})) {
  const campo = key.replace(/_\d+$/, '');
  const req = REQUERIDOS[campo];
  if (!req) continue;
  const nombre = String(bin.fileName || campo);
  const mime = tipoDeArchivo(bin.mimeType, nombre);
  out.push({
    json: {
      // El expediente se identifica por teléfono: así WhatsApp (WF3d) y el formulario comparten expediente.
      lead_id: v.telefono,
      campo,
      tipo_requerido: req.tipo,
      es_cedula: req.esCedula,
      numero_esperado: req.numero,
      nombre_esperado: req.persona,
      archivo: nombre,
      mime,
      es_pdf: mime.includes('pdf'),
      folderId: carpeta.id || ''
    },
    binary: { data: bin }
  });
}
return out;
