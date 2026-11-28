// Interpretar respuesta IA: aplica las reglas del colegio sobre lo que leyó Gemini.
const hoy = $now.toFormat('yyyy-MM-dd');
const digitos = s => String(s || '').replace(/\D/g, '');
const tokens = s => String(s || '')
  .normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toUpperCase().replace(/[^A-Z ]/g, ' ')
  .split(/\s+/).filter(t => t.length > 2);

// null = no se puede comparar; true/false = coincide o no.
function nombresCoinciden(declarado, visible) {
  const a = tokens(declarado);
  const b = new Set(tokens(visible));
  if (!a.length || !b.size) return null;
  const comunes = a.filter(t => b.has(t)).length;
  return comunes >= Math.min(2, a.length);
}

// Acepta la respuesta cruda de la API de Gemini (candidates, sin las partes de "pensamiento")
// o la forma simplificada del nodo de n8n.
function leerJson(j) {
  const partes = j?.candidates?.[0]?.content?.parts || j?.content?.parts || [];
  const txt = partes.filter(p => !p.thought).map(p => p.text || '').join('') || j?.text || j?.output || '';
  const m = String(txt).match(/\{[\s\S]*\}/);
  if (!m) return null;
  try { return JSON.parse(m[0]); } catch (e) { return null; }
}

// Nombre tal como aparece en la cédula, en mayúsculas y sin espacios de más (máx. 80 caracteres).
const nombreOficial = s => String(s || '').replace(/[^\p{L}\s'.-]/gu, ' ').replace(/\s+/g, ' ').trim().toUpperCase().slice(0, 80);

const vistos = {};
return $input.all().map((item, i) => {
  const ctx = $('Preparar IA').itemMatching(i).json;
  const r = leerJson(item.json);
  const motivos = [];
  let valido = true;

  if (!r) {
    valido = false;
    motivos.push('No pudimos revisar este archivo; súbelo de nuevo como una foto clara (JPG o PNG).');
  } else {
    if (r.legible !== true) {
      valido = false;
      motivos.push(r.observacion || 'La imagen no se lee bien; tómala con buena luz, de frente y sin cortes.');
    } else if (r.coincide_con_requerido !== true) {
      valido = false;
      motivos.push(r.observacion || `Este archivo no corresponde a: ${ctx.tipo_requerido}.`);
    }

    if (ctx.numero_esperado) {
      const visto = digitos(r.numero_visible);
      if (visto && visto !== ctx.numero_esperado) {
        valido = false;
        motivos.push(`El número de la cédula (${visto}) no coincide con el que escribiste (${ctx.numero_esperado}).`);
      }
    }

    if (ctx.es_cedula) {
      const vence = String(r.fecha_expiracion || '');
      if (/^\d{4}-\d{2}-\d{2}$/.test(vence) && vence < hoy) {
        valido = false;
        motivos.push(`La cédula está caducada (venció el ${vence}); sube una cédula vigente.`);
      }
      const coincide = nombresCoinciden(ctx.nombre_esperado, r.nombre_visible);
      if (coincide === false) {
        valido = false;
        motivos.push(`El nombre en la cédula (${r.nombre_visible}) no coincide con ${ctx.nombre_esperado}.`);
      }
    }
  }

  if (ctx.hash) {
    if (vistos[ctx.hash]) {
      valido = false;
      motivos.push(`Es el mismo archivo que subiste como "${vistos[ctx.hash]}".`);
    } else {
      vistos[ctx.hash] = ctx.tipo_requerido;
    }
  }

  const unicos = [...new Set(motivos)];
  return {
    json: {
      lead_id: ctx.lead_id,
      campo: ctx.campo,
      tipo: ctx.tipo_requerido,
      archivo: ctx.archivo,
      archivo_drive: ctx.archivo_drive || '',
      hash: ctx.hash || '',
      valido,
      tipo_detectado: r?.tipo_detectado || '',
      nombre_visible: r?.nombre_visible || '',
      numero_visible: digitos(r?.numero_visible),
      fecha_expiracion: r?.fecha_expiracion || '',
      observacion_ia: valido
        // Se guarda el nombre oficial que leyó Gemini en la cédula: lo usan las alertas de pago (WF7).
        ? (ctx.es_cedula && digitos(r?.numero_visible)
          ? `Cédula ${digitos(r.numero_visible)}${nombreOficial(r.nombre_visible) ? ' de ' + nombreOficial(r.nombre_visible) : ''} verificada.`
          : '')
        : unicos.join(' ')
    }
  };
});
