// Formatear respuesta: texto de Gemini listo para WhatsApp (sin "pensamiento", sin markdown de títulos).
const ctx = $('Armar contexto').first().json;
const j = $input.first().json;
const partes = j?.candidates?.[0]?.content?.parts || [];
let texto = partes.filter(p => !p.thought).map(p => p.text || '').join('').trim();
texto = texto
  .replace(/\*\*(.+?)\*\*/g, '*$1*')   // **negrita** -> *negrita* (WhatsApp)
  .replace(/^#{1,6}\s*/gm, '')         // sin encabezados
  .replace(/\n{3,}/g, '\n\n')
  .slice(0, 3500);
if (!texto) {
  texto = 'Perdón, en este momento no pude responder tu pregunta 🙏. Toca *Pedir especialista* y un asesor del colegio te escribirá por aquí.';
}
return [{ json: { telefono: ctx.telefono, phone_number_id: ctx.phone_number_id, texto, respondio_ia: !!partes.length } }];
