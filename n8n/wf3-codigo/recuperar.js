// Recuperar binario (una vez por item): Drive devuelve solo los datos del archivo subido,
// así que se recupera el archivo y el contexto desde "Hash archivo".
const src = $('Hash archivo').item;
return {
  json: { ...src.json, archivo_drive: $json.webViewLink || '' },
  binary: src.binary
};
