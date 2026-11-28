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

const out = [];
for (const [key, bin] of Object.entries(form.binary || {})) {
  const campo = key.replace(/_\d+$/, '');
  const req = REQUERIDOS[campo];
  if (!req) continue;
  const mime = String(bin.mimeType || '');
  const nombre = String(bin.fileName || campo);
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
      es_pdf: mime.includes('pdf') || /\.pdf$/i.test(nombre),
      folderId: carpeta.id || ''
    },
    binary: { data: bin }
  });
}
return out;
