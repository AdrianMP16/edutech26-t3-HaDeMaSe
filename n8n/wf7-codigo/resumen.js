// Resumen para secretaría: cuántas alertas salieron, cuántos ya pagaron y a quién no se pudo avisar.
const todos = $('Armar estados de cuenta').all().map(i => i.json);
// Si WF7 lo llamó otro workflow para una sola familia (p. ej. al confirmar un pago), no se manda resumen.
const pedido = $('Pedido').first().json || {};
if (pedido.comprobante || pedido.telefono || pedido.cedula) return [];
const conTel = todos.filter(e => e.telefono);
const sinTel = todos.filter(e => !e.telefono);
const pagados = conTel.filter(e => e.pagado);
const pendientes = conTel.filter(e => !e.pagado);
const usd = n => 'USD ' + (Math.round(n * 100) / 100).toFixed(2);
const porCobrar = pendientes.reduce((s, e) => s + e.saldo, 0);

const lineas = [
  `💳 Alertas de matrícula enviadas (${$now.setZone('America/Guayaquil').toFormat('dd/MM HH:mm')})`,
  `✅ Matrícula pagada: ${pagados.length}`,
  `⏳ Con saldo pendiente: ${pendientes.length} (por cobrar ${usd(porCobrar)})`
];
if (pendientes.length) lineas.push(...pendientes.slice(0, 10).map(e => `• ${e.estudiante} (${e.curso}): debe ${e.saldo_txt}`));
if (sinTel.length) {
  lineas.push('', `📵 Sin WhatsApp del representante: ${sinTel.length}`);
  lineas.push(...sinTel.slice(0, 10).map(e => `• ${e.estudiante} (${e.cedula_oculta}) — saldo ${e.saldo_txt}`));
}
if (!todos.length) lineas.push('', 'No hay estudiantes matriculados que coincidan.');
return [{ json: { texto: lineas.join('\n'), enviados: conTel.length, sin_telefono: sinTel.length } }];
