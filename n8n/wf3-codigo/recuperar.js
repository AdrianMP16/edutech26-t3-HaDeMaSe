// Recuperar binario (una vez por item): Drive devuelve solo los datos del archivo subido,
// así que se recupera el archivo y el contexto desde "Separar archivos" (mismo item).
const src = $('Separar archivos').item;
return {
  json: { ...src.json, archivo_drive: $json.webViewLink || '' },
  binary: src.binary
};
