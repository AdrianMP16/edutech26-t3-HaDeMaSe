// Resumen diario de admisiones a partir de la pestaña Leads.
const leads = $input.all().map(i => i.json).filter(l => l && (l.id || l.telefono));
const contar = estado => leads.filter(l => String(l.estado || '').toLowerCase() === estado).length;
const nombres = {
  nuevo: '🆕 Nuevos', asignado: '👤 Asignados', contactado: '📞 Contactados', sin_respuesta: '⏳ Sin respuesta',
  documentos: '📋 Esperando documentos', completo: '📁 Expedientes completos', matriculado: '🎓 Matriculados', perdido: '❌ Perdidos'
};
const lineas = Object.entries(nombres).map(([k, t]) => `${t}: ${contar(k)}`);
const pendientes = contar('documentos');
const completos = contar('completo');
return [{
  json: {
    total: leads.length,
    texto: `☀️ Resumen de admisiones (${$now.toFormat('dd/MM/yyyy')})\nTotal de interesados: ${leads.length}\n\n${lineas.join('\n')}\n\n` +
      (completos ? `👉 Hay ${completos} expediente(s) completos esperando tu aprobación.` : '✅ No hay expedientes esperando aprobación.') +
      (pendientes ? `\n📨 ${pendientes} familia(s) ya recibieron por WhatsApp la lista de lo que les falta.` : '')
  }
}];
