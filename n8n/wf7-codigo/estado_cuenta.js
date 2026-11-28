// Armar estados de cuenta: un item por estudiante matriculado con el total de la matrícula,
// lo abonado (pagos confirmados), lo que está en revisión y el saldo, listo para enviar por WhatsApp.
const cfg = $('Ajustes').first().json;
const config = $('Leer Config').first().json || {};
const filas = nodo => $(nodo).all().map(i => i.json).filter(r => r && Object.keys(r).length);
const estudiantes = filas('Leer Estudiantes');
const pagos = filas('Leer Pagos');
const leads = filas('Leer Leads');
const documentos = filas('Leer Documentos');
const pedido = $('Pedido').first().json || {};

const digitos = v => String(v ?? '').replace(/\D/g, '');
const tokens = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(t => t.length > 2);
const mismoNombre = (a, b) => {
  const x = tokens(a), y = new Set(tokens(b));
  if (!x.length || !y.size) return false;
  return x.filter(t => y.has(t)).length >= Math.min(2, x.length, y.size);
};
const telefonoEc = v => {
  let t = digitos(v);
  if (t.startsWith('0')) t = '593' + t.slice(1);
  else if (t.length === 9 && t.startsWith('9')) t = '593' + t;
  return /^5939\d{8}$/.test(t) ? t : '';
};
// "100", "100.5", "$ 1.250,00", "USD 220" -> número
const monto = v => {
  if (typeof v === 'number') return v;
  let s = String(v ?? '').replace(/[^\d.,-]/g, '');
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = /,\d{1,2}$/.test(s) ? s.replace(',', '.') : s.replace(/,/g, '');
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : 0;
};
const usd = n => 'USD ' + (Math.round(n * 100) / 100).toFixed(2);
const si = v => /^(s[ií]|si|yes|true|1|x|confirmado)$/i.test(String(v ?? '').trim());
const fechaCorta = v => {
  const s = String(v ?? '').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  return m ? `${m[3]}/${m[2]}/${m[1]}` : s;
};

// Valor de la matrícula según el curso (tabla de costos en "Ajustes").
const costos = typeof cfg.costos_matricula === 'string' ? JSON.parse(cfg.costos_matricula) : cfg.costos_matricula;
function totalMatricula(curso) {
  const c = String(curso || '').toLowerCase();
  if (/inicial/.test(c)) return { nivel: 'Inicial', total: costos.inicial };
  if (/bgu|bachiller/.test(c)) return { nivel: 'BGU', total: costos.bgu };
  const n = parseInt((c.match(/(\d{1,2})/) || [])[1], 10);
  if (n >= 8 && n <= 10) return { nivel: 'EGB 8vo a 10mo', total: costos.egb_superior };
  if (n >= 1 && n <= 7) return { nivel: 'EGB 1ro a 7mo', total: costos.egb_basica };
  return { nivel: 'General', total: costos.general };
}

// Teléfono del representante: columna propia en Estudiantes, la cédula verificada por WF3 en Documentos,
// o el nombre del estudiante en Leads.
function telefonoDe(est) {
  const propio = telefonoEc(est.telefono_representante || est.telefono);
  if (propio) return { telefono: propio, via: 'Estudiantes' };
  const ced = digitos(est.cedula);
  const doc = documentos.filter(d => /c[eé]dula del estudiante/i.test(String(d.tipo)) && ced && digitos(d.observacion_ia).includes(ced)).pop();
  if (doc && telefonoEc(doc.lead_id)) return { telefono: telefonoEc(doc.lead_id), via: 'Documentos' };
  const lead = leads.filter(l => telefonoEc(l.telefono) && mismoNombre(est.nombres, l.estudiante)).pop();
  if (lead) return { telefono: telefonoEc(lead.telefono), via: 'Leads', representante: String(lead.representante || '').trim() };
  return { telefono: '', via: '' };
}

// Nombre oficial leído por Gemini en la cédula: WF3 guarda "Cédula 1751294721 de MANOLO HERNANDEZ verificada."
const nombreEnDoc = obs => ((String(obs || '').match(/c[eé]dula\s+\d{10}\s+de\s+(.+?)\s+verificada/i) || [])[1] || '').trim();
const esValido = d => /^s/i.test(String(d.legible || ''));
function nombreOficialEstudiante(ced) {
  const d = documentos.filter(x => /c[eé]dula del estudiante/i.test(String(x.tipo)) && esValido(x) && digitos(x.observacion_ia).includes(ced)).pop();
  return d ? nombreEnDoc(d.observacion_ia) : '';
}
function nombreOficialRepresentante(telefono) {
  if (!telefono) return '';
  const d = documentos.filter(x => /c[eé]dula del representante/i.test(String(x.tipo)) && esValido(x) && telefonoEc(x.lead_id) === telefono).pop();
  return d ? nombreEnDoc(d.observacion_ia) : '';
}

// Beneficios por buró de crédito: solo si el representante autorizó la consulta y su puntaje entra en un nivel
// de la pestaña Beneficios_buro. Solo mejora las condiciones: sin autorización o sin nivel, se cobra lo normal.
// Si las pestañas no existen o no se leyeron, no hay beneficio.
const filasOpcional = nodo => { try { return filas(nodo); } catch (e) { return []; } };
const buro = filasOpcional('Leer Buro');
const niveles = filasOpcional('Leer Beneficios buro')
  .map(r => ({
    nivel: String(r.nivel || '').trim(),
    min: monto(r.puntaje_min), max: String(r.puntaje_max ?? '').trim() === '' ? Infinity : monto(r.puntaje_max),
    matricula: Math.min(100, Math.max(0, monto(r.descuento_matricula_pct))),
    pension: Math.min(100, Math.max(0, monto(r.descuento_pension_pct))),
    dias: Math.max(0, Math.round(monto(r.dias_extra_pension)))
  }))
  .filter(r => r.nivel && (r.matricula > 0 || r.pension > 0 || r.dias > 0));
function beneficioBuro(ced) {
  const fila = buro.filter(b => digitos(b.cedula_estudiante) === ced).pop();
  if (!fila || !si(fila.autoriza_consulta)) return null;
  const puntaje = monto(fila.puntaje);
  if (!(puntaje > 0)) return null;
  return niveles.find(r => puntaje >= r.min && puntaje <= r.max) || null;
}
const pct = n => (Math.round(n * 100) / 100).toString().replace('.', ',') + '%';

// Pago recién confirmado por colecturía (cuando WF4 llama a WF7 tras el botón "✅ Confirmar pago").
const pagoNuevo = pedido.comprobante
  ? `✅ *Pago confirmado*: Comp. ${pedido.comprobante}${pedido.monto ? ' · ' + usd(monto(pedido.monto)) : ''}${pedido.concepto ? ' · ' + pedido.concepto : ''}\n\n`
  : '';

const ahora = $now.setZone(cfg.zona_horaria || 'America/Guayaquil');
const emitido = ahora.toFormat('dd/MM/yyyy HH:mm');
const filtroTel = telefonoEc(pedido.telefono);
const filtroCed = digitos(pedido.cedula);

// ¿De qué es el pago recién confirmado? Matrícula (por defecto) o un certificado / otro concepto.
const normalizar = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const costosCert = typeof cfg.costos_certificados === 'string' && cfg.costos_certificados ? JSON.parse(cfg.costos_certificados) : (cfg.costos_certificados || {});
const conceptoPago = String(pedido.concepto || '').trim();
const esMatricula = !conceptoPago || /matr[ií]cula/i.test(conceptoPago) && !/certificado/i.test(conceptoPago);
function totalOtroConcepto(concepto) {
  const c = normalizar(concepto);
  const clave = Object.keys(costosCert).find(k => c.includes(normalizar(k)));
  return clave ? Number(costosCert[clave]) : monto(pedido.monto);
}

// Con un pago confirmado se avisa aunque el estudiante aún no figure como "matriculado" (primer pago).
let lista = estudiantes;
if (pagoNuevo && filtroCed && !estudiantes.some(e => digitos(e.cedula) === filtroCed)) {
  lista = [{ cedula: filtroCed, nombres: '', curso: '', estado: '' }];
}

const salida = [];
for (const est of lista) {
  if (!pagoNuevo && String(est.estado || '').trim().toLowerCase() !== 'matriculado') continue;
  const ced = digitos(est.cedula);
  if (!ced) continue;
  const contacto = telefonoDe(est);
  if (filtroCed && ced !== filtroCed) continue;
  if (filtroTel && contacto.telefono !== filtroTel) continue;

  const mat = totalMatricula(est.curso);
  const nivel = esMatricula ? mat.nivel : '';
  const beneficio = beneficioBuro(ced);
  const totalBase = esMatricula ? mat.total : totalOtroConcepto(conceptoPago);
  // El descuento de matrícula solo se aplica a la matrícula, nunca a certificados.
  const descuento = esMatricula && beneficio ? Math.round(totalBase * beneficio.matricula) / 100 : 0;
  const total = Math.round((totalBase - descuento) * 100) / 100;
  const partesBeneficio = beneficio ? [
    descuento > 0 ? `matrícula -${pct(beneficio.matricula)} (ahorras ${usd(descuento)})` : '',
    beneficio.pension > 0 ? `pensiones -${pct(beneficio.pension)}` : '',
    beneficio.dias > 0 ? `+${beneficio.dias} días de plazo para pagar cada pensión` : ''
  ].filter(Boolean) : [];
  const delConcepto = p => esMatricula
    ? /matr[ií]cula/i.test(String(p.concepto)) && !/certificado/i.test(String(p.concepto))
    : normalizar(p.concepto) === normalizar(conceptoPago);
  const suyos = pagos.filter(p => digitos(p.cedula) === ced && delConcepto(p));
  // El pago recién confirmado cuenta aunque la hoja aún no lo muestre.
  if (pagoNuevo && !suyos.some(p => String(p.comprobante).trim() === String(pedido.comprobante).trim())) {
    suyos.push({ comprobante: pedido.comprobante, cedula: ced, monto: pedido.monto, concepto: conceptoPago, fecha: ahora.toFormat('yyyy-MM-dd'), confirmado: 'sí' });
  }
  const confirmados = suyos.filter(p => si(p.confirmado));
  const enRevision = suyos.filter(p => !si(p.confirmado));
  const abonado = confirmados.reduce((s, p) => s + monto(p.monto), 0);
  const revision = enRevision.reduce((s, p) => s + monto(p.monto), 0);
  const saldo = Math.max(0, Math.round((total - abonado) * 100) / 100);
  const pagado = saldo <= 0;
  const avance = total > 0 ? Math.min(100, Math.round((abonado / total) * 100)) : 0;
  const bloques = Math.round(avance / 20);
  const lineaPago = p => `• ${fechaCorta(p.fecha) || 's/f'} · Comp. ${p.comprobante || 's/n'} · ${usd(monto(p.monto))}`;
  // Nombres: primero el oficial de la cédula (leído por Gemini), luego el de las hojas.
  const oficialEst = nombreOficialEstudiante(ced);
  const nombreEst = oficialEst || String(est.nombres || '').trim();
  const oficialRep = nombreOficialRepresentante(contacto.telefono);
  const nombreRep = oficialRep || contacto.representante || '';

  salida.push({
    json: {
      cedula: ced,
      concepto: esMatricula ? 'matricula' : conceptoPago,
      titulo: esMatricula ? `Matrícula ${String(est.periodo || cfg.periodo || '').trim()}`.trim() : conceptoPago,
      cierre: esMatricula
        ? `El cupo${nombreEst ? ' de ' + nombreEst : ''} para ${String(est.periodo || cfg.periodo || '').trim()} está asegurado. ¡Bienvenidos! 🙌`
        : 'Tu trámite sigue en proceso; si es un certificado, te llegará por correo en minutos.',
      pagado_ahora_txt: pagoNuevo ? usd(monto(pedido.monto)) : '',
      cedula_oculta: '••••••' + ced.slice(-4),
      estudiante: nombreEst || 'el estudiante',
      nombre_oficial: !!oficialEst,
      curso: String(est.curso || '').trim() || 'por confirmar',
      periodo: String(est.periodo || cfg.periodo || '').trim(),
      nivel,
      telefono: contacto.telefono,
      telefono_via: contacto.via,
      representante: nombreRep,
      saludo: nombreRep ? `Hola, ${nombreRep} 👋\n\n` : '',
      institucion: String(config.nombre_institucion || cfg.institucion || 'la institución'),
      numero: `EC-${ced.slice(-4)}-${ahora.toFormat('yyyyMMddHHmm')}`,
      emitido,
      total, abonado, revision, saldo, pagado, avance,
      total_base: totalBase, descuento_buro: descuento,
      beneficio_nivel: beneficio ? beneficio.nivel : '',
      beneficio_pension_pct: beneficio ? beneficio.pension : 0,
      beneficio_dias_extra: beneficio ? beneficio.dias : 0,
      beneficio_txt: esMatricula && partesBeneficio.length
        ? `\n🎁 Beneficio por buró de crédito (nivel ${beneficio.nivel}): ${partesBeneficio.join(' · ')}`
        : '',
      total_txt: usd(total) + (descuento > 0 ? ` (antes ${usd(totalBase)})` : ''), abonado_txt: usd(abonado), revision_txt: usd(revision), saldo_txt: usd(saldo),
      barra: '🟩'.repeat(bloques) + '⬜'.repeat(5 - bloques),
      pagos_confirmados: confirmados.length ? confirmados.map(p => lineaPago(p) + ' ✔️').join('\n') : '• Aún no hay pagos confirmados.',
      pagos_revision: enRevision.map(p => lineaPago(p) + ' 🔎').join('\n'),
      fecha_limite: fechaCorta(cfg.fecha_limite_matricula),
      formas_pago: String(cfg.formas_pago || ''),
      recargo: String(cfg.recargo || ''),
      pago_nuevo: pagoNuevo,
      disparo: pagoNuevo ? 'pago_confirmado' : (filtroTel || filtroCed ? 'pedido' : 'masivo')
    }
  });
}
return salida;
