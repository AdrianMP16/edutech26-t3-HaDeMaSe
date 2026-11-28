// Interpretar WA: decide a qué documento del expediente corresponde y aplica las reglas del colegio.
const d = $('Datos del mensaje').first().json;
const previos = $('Leer documentos previos').all().map(i => i.json).filter(r => r && r.tipo);
const hoy = $now.toFormat('yyyy-MM-dd');
const digitos = s => String(s || '').replace(/\D/g, '');
const tokens = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toUpperCase().replace(/[^A-Z ]/g, ' ').split(/\s+/).filter(t => t.length > 2);
function nombresCoinciden(declarado, visible) {
  const a = tokens(declarado), b = new Set(tokens(visible));
  if (!a.length || !b.size) return null;
  return a.filter(t => b.has(t)).length >= Math.min(2, a.length);
}
function cedulaValida(valor) {
  const c = digitos(valor);
  if (c.length !== 10) return false;
  const p = parseInt(c.slice(0, 2), 10);
  if (!((p >= 1 && p <= 24) || p === 30) || parseInt(c[2], 10) >= 6) return false;
  const coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let s = 0;
  for (let i = 0; i < 9; i++) { let x = parseInt(c[i], 10) * coef[i]; if (x > 9) x -= 9; s += x; }
  return (10 - (s % 10)) % 10 === parseInt(c[9], 10);
}
function leerJson(j) {
  const partes = j?.candidates?.[0]?.content?.parts || j?.content?.parts || [];
  const txt = partes.filter(p => !p.thought).map(p => p.text || '').join('') || j?.text || '';
  const m = String(txt).match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}
const edad = nac => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(nac || '')) return null;
  const [y, mo, da] = nac.split('-').map(Number);
  const [hy, hm, hd] = hoy.split('-').map(Number);
  return hy - y - ((hm < mo || (hm === mo && hd < da)) ? 1 : 0);
};
const yaValido = tipo => {
  const p = previos.filter(x => x.tipo === tipo).pop();
  return !!(p && /^s/i.test(String(p.legible)));
};
const TIPOS = {
  cedula_estudiante: 'Cédula del estudiante',
  cedula_representante: 'Cédula del representante',
  certificado_promocion: 'Certificado de promoción del año anterior',
  foto: 'Foto del estudiante'
};

const r = leerJson($input.first().json);
const motivos = [];
let campo = '';
let valido = true;

if (!r) {
  motivos.push('No pude revisar el archivo; envíalo otra vez como una foto clara.');
  valido = false;
} else if (r.tipo_documento === 'cedula') {
  const pista = d.caption.toLowerCase();
  const esEst = nombresCoinciden(d.estudiante, r.nombre_visible);
  const esRep = nombresCoinciden(d.representante, r.nombre_visible);
  const anios = edad(r.fecha_nacimiento);
  if (esEst === true) campo = 'cedula_estudiante';
  else if (esRep === true) campo = 'cedula_representante';
  else if (/estudiante|hij[oa]|niñ[oa]|alumn[oa]/.test(pista)) campo = 'cedula_estudiante';
  else if (/representante|pap[aá]|mam[aá]|padre|madre|\bmi\b|m[ií]a/.test(pista)) campo = 'cedula_representante';
  else if (anios !== null) campo = anios < 18 ? 'cedula_estudiante' : 'cedula_representante';
  else if (yaValido(TIPOS.cedula_estudiante) && !yaValido(TIPOS.cedula_representante)) campo = 'cedula_representante';
  else if (yaValido(TIPOS.cedula_representante) && !yaValido(TIPOS.cedula_estudiante)) campo = 'cedula_estudiante';

  if (!campo) {
    valido = false;
    motivos.push('No supe de quién es esta cédula. Envíala de nuevo escribiendo "estudiante" o "representante" en el mensaje.');
  } else {
    const persona = campo === 'cedula_estudiante' ? d.estudiante : d.representante;
    if (r.legible !== true) { valido = false; motivos.push(r.observacion || 'La cédula no se lee bien; tómale una foto con buena luz, de frente y sin cortes.'); }
    const num = digitos(r.numero_visible);
    if (r.legible === true && !cedulaValida(num)) { valido = false; motivos.push('No pude leer un número de cédula válido; envía una foto más nítida del frente.'); }
    const vence = String(r.fecha_expiracion || '');
    if (/^\d{4}-\d{2}-\d{2}$/.test(vence) && vence < hoy) { valido = false; motivos.push(`La cédula está caducada (venció el ${vence}); envía una cédula vigente.`); }
    if (nombresCoinciden(persona, r.nombre_visible) === false) {
      valido = false;
      motivos.push(`El nombre de la cédula (${r.nombre_visible}) no coincide con ${persona}.`);
    }
  }
} else if (r.tipo_documento === 'certificado_promocion') {
  campo = 'certificado_promocion';
  if (r.legible !== true) { valido = false; motivos.push(r.observacion || 'El certificado no se lee bien; envía una foto más nítida o el PDF.'); }
  if (nombresCoinciden(d.estudiante, r.nombre_visible) === false) {
    valido = false;
    motivos.push(`El certificado está a nombre de ${r.nombre_visible}, no de ${d.estudiante}.`);
  }
} else if (r.tipo_documento === 'foto_carnet') {
  campo = 'foto';
  if (r.legible !== true) { valido = false; motivos.push(r.observacion || 'La foto no es clara; envía una foto tipo carnet, de frente y con buena luz.'); }
} else {
  valido = false;
  motivos.push('Este archivo no parece ninguno de los documentos que pedimos (cédulas, certificado de promoción o foto tipo carnet).');
}

const num = digitos(r?.numero_visible);
// Nombre tal como aparece en la cédula, en mayúsculas y sin espacios de más (máx. 80 caracteres).
const nombreOficial = s => String(s || '').replace(/[^\p{L}\s'.-]/gu, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 80);
return [{
  json: {
    lead_id: d.telefono,
    telefono: d.telefono,
    campo,
    tipo: TIPOS[campo] || '',
    reconocido: !!campo,
    valido: !!campo && valido,
    numero_visible: num,
    nombre_visible: r?.nombre_visible || '',
    observacion_ia: (!!campo && valido)
      // Se guarda el nombre oficial que leyó Gemini en la cédula: lo usan las alertas de pago (WF7).
      ? (campo.startsWith('cedula') ? `Cédula ${num}${nombreOficial(r?.nombre_visible) ? ' de ' + nombreOficial(r.nombre_visible) : ''} verificada.` : '')
      : [...new Set(motivos)].join(' ')
  }
}];
