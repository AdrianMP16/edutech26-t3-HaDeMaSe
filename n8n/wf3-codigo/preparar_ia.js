// Preparar IA (una vez por item): arma el prompt, junta el archivo en base64 para Gemini
// y calcula una huella del archivo para detectar duplicados.
// (El nodo Crypto de n8n descarta el archivo adjunto, por eso la huella se calcula aquí.)
const ctx = $('Recuperar binario').item.json;
const b64 = String($json.b64 || '');

// Huella FNV-1a de 64 bits sobre el base64: archivos idénticos dan la misma huella.
function huella(s) {
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x811c9dc5) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0') + s.length.toString(16);
}

const reglas = [
  'Responde SOLO con un JSON válido con estas claves:',
  '{"tipo_detectado":"","coincide_con_requerido":true,"legible":true,"nombre_visible":"","numero_visible":"","fecha_expiracion":"","observacion":""}',
  'Reglas:',
  '- legible=false si está borroso, cortado, muy oscuro o no se leen los datos.',
  '- coincide_con_requerido=false si no es el documento esperado.',
  '- nombre_visible: nombres y apellidos tal como aparecen ("" si no hay).',
  '- numero_visible: solo los dígitos del número de cédula si es una cédula; "" en otro caso.',
  '- fecha_expiracion: fecha de expiración de la cédula en formato AAAA-MM-DD; "" si no aplica o no se ve.',
  '- Ante la duda, marca false.',
  '- observacion: frase corta en español, dirigida al representante, que diga qué volver a subir y por qué; "" si todo está bien.'
];
const prompt = [
  'Eres revisor de documentos de admisión de un colegio en Ecuador.',
  `Documento esperado: "${ctx.tipo_requerido}".`,
  ctx.numero_esperado ? `Número de cédula que declaró el representante: ${ctx.numero_esperado}.` : '',
  ctx.nombre_esperado ? `Nombre declarado de la persona: ${ctx.nombre_esperado}.` : '',
  ...reglas
].filter(Boolean).join('\n');

return {
  json: {
    ...ctx,
    hash: b64 ? huella(b64) : '',
    prompt,
    mime: String(ctx.mime || '').split(';')[0].trim() || (ctx.es_pdf ? 'application/pdf' : 'image/jpeg'),
    b64
  }
};
