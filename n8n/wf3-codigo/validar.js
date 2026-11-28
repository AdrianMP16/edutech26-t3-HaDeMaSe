// Validar datos: revisa el formulario ANTES de gastar IA.
const form = $('Formulario de documentos').first();
const d = form.json;
const errores = [];

// Cédula ecuatoriana: 10 dígitos, provincia 01-24 (o 30), tercer dígito < 6
// y dígito verificador por módulo 10 (coeficientes 2,1,2,1,...).
function cedulaValida(valor) {
  const c = String(valor || '').replace(/\D/g, '');
  if (c.length !== 10) return false;
  const provincia = parseInt(c.slice(0, 2), 10);
  if (!((provincia >= 1 && provincia <= 24) || provincia === 30)) return false;
  if (parseInt(c[2], 10) >= 6) return false;
  const coef = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let suma = 0;
  for (let i = 0; i < 9; i++) {
    let p = parseInt(c[i], 10) * coef[i];
    if (p > 9) p -= 9;
    suma += p;
  }
  return (10 - (suma % 10)) % 10 === parseInt(c[9], 10);
}

const cedula = String(d.cedula || '').replace(/\D/g, '');
const cedulaRep = String(d.cedula_rep || '').replace(/\D/g, '');
const nombresEst = String(d.nombres_estudiante || '').trim();
const nombresRep = String(d.nombres_representante || '').trim();
const email = String(d.email || '').trim();

if (!cedulaValida(cedula)) errores.push(`El número de cédula del estudiante (${d.cedula || 'vacío'}) no es una cédula ecuatoriana válida.`);
if (!cedulaValida(cedulaRep)) errores.push(`El número de cédula del representante (${d.cedula_rep || 'vacío'}) no es una cédula ecuatoriana válida.`);
if (cedula && cedula === cedulaRep) errores.push('La cédula del estudiante y la del representante no pueden ser la misma.');
if (nombresEst.split(/\s+/).filter(Boolean).length < 2) errores.push('Escribe al menos un nombre y un apellido del estudiante.');
if (nombresRep.split(/\s+/).filter(Boolean).length < 2) errores.push('Escribe al menos un nombre y un apellido del representante.');

// Teléfono al formato que guarda WF1 en Leads: 5939XXXXXXXX
let telefono = String(d.telefono || '').replace(/\D/g, '');
if (telefono.startsWith('0')) telefono = '593' + telefono.slice(1);
else if (telefono.length === 9 && telefono.startsWith('9')) telefono = '593' + telefono;
const telefonoValido = /^5939\d{8}$/.test(telefono);
if (!telefonoValido) errores.push('El teléfono debe ser un celular de Ecuador, por ejemplo 0991234567.');

const archivos = Object.keys(form.binary || {});
if (archivos.length === 0) errores.push('No adjuntaste ningún archivo.');

return [{
  json: {
    ok: errores.length === 0,
    errores,
    errores_texto: errores.map(e => '• ' + e).join('\n'),
    errores_html: errores.map(e => '<li>' + e + '</li>').join(''),
    cedula,
    cedula_rep: cedulaRep,
    nombres_estudiante: nombresEst,
    nombres_representante: nombresRep,
    email,
    telefono,
    telefono_valido: telefonoValido,
    archivos_subidos: archivos.length
  }
}];
