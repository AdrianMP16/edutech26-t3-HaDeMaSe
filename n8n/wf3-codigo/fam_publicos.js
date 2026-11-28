// Filtrar documentos públicos: de la carpeta del RAG solo pasan los que puede leer una familia.
// Se excluyen los de uso interno (guías y guiones para asesores, cupos, directorios internos, etc.).
const cfg = $('Ajustes').first().json;
const excluir = new RegExp(cfg.excluir_documentos || 'interno|asesor|gui[oó]n|confidencial|privado', 'i');
const vistos = new Set();
return $input.all()
  .map(i => i.json)
  .filter(f => f && f.id && f.name)
  .filter(f => !excluir.test(f.name))
  .filter(f => /document|text|pdf/i.test(String(f.mimeType || 'document')))
  .filter(f => { const k = f.name.trim().toLowerCase(); if (vistos.has(k)) return false; vistos.add(k); return true; })
  .map(f => ({ json: { id: f.id, name: f.name } }));
