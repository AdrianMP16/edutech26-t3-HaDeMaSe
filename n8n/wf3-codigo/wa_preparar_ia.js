// Preparar IA: por WhatsApp no sabemos qué documento es, así que Gemini lo clasifica.
const d = $('Datos del mensaje').first().json;
const prompt = [
  'Eres revisor de documentos de admisión de un colegio en Ecuador.',
  'Una familia envió este archivo por WhatsApp. Identifica qué documento es.',
  d.caption ? `Mensaje que lo acompaña: "${d.caption}".` : '',
  'Responde SOLO con un JSON válido con estas claves:',
  '{"tipo_documento":"cedula|certificado_promocion|foto_carnet|otro","legible":true,"nombre_visible":"","numero_visible":"","fecha_nacimiento":"","fecha_expiracion":"","observacion":""}',
  'Reglas:',
  '- tipo_documento: "cedula" si es una cédula de identidad ecuatoriana; "certificado_promocion" si es un certificado o libreta de promoción escolar; "foto_carnet" si es una foto tipo carnet de una persona (de frente, fondo liso); "otro" en cualquier otro caso.',
  '- legible=false si está borroso, cortado, muy oscuro o no se leen los datos.',
  '- nombre_visible: nombres y apellidos tal como aparecen ("" si no hay).',
  '- numero_visible: solo los dígitos del número de cédula ("" si no es cédula).',
  '- fecha_nacimiento y fecha_expiracion: formato AAAA-MM-DD, "" si no se ven.',
  '- Ante la duda, legible=false.',
  '- observacion: frase corta en español para el representante, qué volver a enviar y por qué; "" si está bien.'
].filter(Boolean).join('\n');

return [{ json: { prompt, mime: d.mime, b64: $json.b64 } }];
