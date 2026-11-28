(function(){
var CSS = "\ndialog.md{border:0;padding:0;border-radius:16px;box-shadow:0 24px 60px rgba(15,23,42,.35);width:420px;max-width:calc(100vw - 24px);overflow:hidden}\ndialog.md::backdrop{background:rgba(15,23,42,.45);backdrop-filter:blur(2px)}\ndialog.md[open]{animation:mdin .18s ease-out}\n@keyframes mdin{from{opacity:0;transform:translateY(10px) scale(.98)}to{opacity:1;transform:none}}\n.md-h{background:var(--navy);color:#fff;padding:14px 18px;display:flex;align-items:center;gap:10px}\n.md-h b{font-size:15px;display:block}.md-h small{opacity:.8;font-size:12px}\n.md-h .x{margin-left:auto;background:rgba(255,255,255,.14);border:0;color:#fff;width:30px;height:30px;border-radius:8px;cursor:pointer;font-size:15px}\n.md-b{padding:16px 18px}\n.ra-op{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:12px;padding:11px 13px;margin-bottom:8px;cursor:pointer;transition:border-color .15s,background .15s}\n.ra-op:hover{border-color:#94a3b8}.ra-op input{accent-color:var(--navy);width:17px;height:17px}\n.ra-op:has(input:checked){border-color:var(--navy);background:#eef3f9}\n.ra-op .av{width:34px;height:34px;border-radius:50%;background:var(--navy);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;flex:none}\n.ra-op .nm{font-weight:700;color:var(--ink)}.ra-op .ct{font-size:12px;color:var(--mute)}\n.md-f{display:flex;justify-content:flex-end;gap:8px;padding:0 18px 16px}\n.md-f .btn{padding:8px 14px;font-size:13.5px}\ndialog.chat{width:460px;height:640px;max-height:calc(100vh - 24px)}\ndialog.chat[open]{display:flex;flex-direction:column}\n.cf-msgs{flex:1;overflow-y:auto;padding:14px;background:#efeae2;display:flex;flex-direction:column;gap:6px}\n.cf-m{max-width:80%;padding:8px 11px 5px;border-radius:10px;font-size:14px;line-height:1.4;white-space:pre-wrap;word-wrap:break-word;box-shadow:0 1px 1px rgba(0,0,0,.08)}\n.cf-m small{display:block;text-align:right;font-size:10.5px;color:#64748b;margin-top:2px}\n.cf-m.in{background:#fff;align-self:flex-start;border-top-left-radius:2px}\n.cf-m.out{background:#d9fdd3;align-self:flex-end;border-top-right-radius:2px}\n.cf-m.ev{align-self:center;background:#fff7d6;color:#7c5e10;font-size:12px;max-width:92%;text-align:center;border-radius:8px}\n.cf-m.ev small{text-align:center}\n.cf-vacio{margin:auto;color:#64748b;font-size:13px;text-align:center;background:rgba(255,255,255,.7);padding:10px 14px;border-radius:10px}\n.cf-av{font-size:12px;padding:8px 14px;background:#fff7ed;color:#9a3412;border-top:1px solid #fed7aa;display:none}\n.cf-in{display:flex;gap:8px;padding:10px;background:#f0f2f5;align-items:flex-end}\n.cf-in textarea{flex:1;resize:none;border:0;border-radius:20px;padding:10px 14px;font:inherit;font-size:14px;max-height:110px;outline:none}\n.cf-in button{width:42px;height:42px;border:0;border-radius:50%;background:#128c7e;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex:none}\n.cf-in button:disabled{opacity:.5;cursor:default}\n.cf-pie{display:flex;justify-content:space-between;align-items:center;padding:6px 12px 10px;background:#f0f2f5;font-size:11.5px;color:#64748b}\n.cf-pie a{color:#128c7e;font-weight:700;text-decoration:none}\n.btn.chat{background:#128c7e;border-color:#128c7e}\n\n#chat-fab{position:fixed;right:24px;bottom:24px;z-index:9998;width:62px;height:62px;border-radius:50%;border:0;cursor:pointer;background:linear-gradient(135deg,#1f3a5f,#2f5d8f);color:#fff;box-shadow:0 10px 28px rgba(15,23,42,.28);display:flex;align-items:center;justify-content:center;transition:transform .2s,box-shadow .2s}\n#chat-fab:hover{transform:translateY(-2px) scale(1.04);box-shadow:0 14px 34px rgba(15,23,42,.34)}\n#chat-fab svg{width:28px;height:28px}\n#chat-fab .pulse{position:absolute;inset:0;border-radius:50%;border:2px solid #a6844e;animation:chpulse 2.4s ease-out infinite}\n#chat-fab .dot{position:absolute;top:4px;right:4px;width:14px;height:14px;border-radius:50%;background:#a6844e;border:2px solid #fff}\n@keyframes chpulse{0%{transform:scale(1);opacity:.8}100%{transform:scale(1.45);opacity:0}}\n#chat-tip{position:fixed;right:96px;bottom:38px;z-index:9997;background:#fff;color:#1f3a5f;font-weight:600;font-size:13px;padding:8px 12px;border-radius:10px;box-shadow:0 6px 18px rgba(15,23,42,.15);border:1px solid #e5e7eb;white-space:nowrap}\n#chat-box{position:fixed;right:24px;bottom:100px;z-index:9999;width:390px;max-width:calc(100vw - 32px);height:600px;max-height:calc(100vh - 130px);background:#fff;border-radius:18px;box-shadow:0 24px 60px rgba(15,23,42,.3);display:flex;flex-direction:column;overflow:hidden;opacity:0;transform:translateY(16px) scale(.97);pointer-events:none;transition:opacity .2s,transform .2s;border:1px solid #e5e7eb}\n#chat-box.abierto{opacity:1;transform:none;pointer-events:auto}\n.ch-head{background:linear-gradient(135deg,#1f3a5f,#2f5d8f);color:#fff;padding:14px 16px;display:flex;align-items:center;gap:12px}\n.ch-av{width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.16);display:flex;align-items:center;justify-content:center;font-size:20px;flex:none}\n.ch-head b{display:block;font-size:15px}.ch-head small{opacity:.85;font-size:12px;display:flex;align-items:center;gap:6px}\n.ch-head small i{width:8px;height:8px;border-radius:50%;background:#4ade80;display:inline-block}\n.ch-head button{margin-left:auto;background:rgba(255,255,255,.14);border:0;color:#fff;width:32px;height:32px;border-radius:8px;cursor:pointer;font-size:16px}\n.ch-head button:hover{background:rgba(255,255,255,.26)}\n.ch-msgs{flex:1;overflow-y:auto;padding:16px;background:#f6f7f9;display:flex;flex-direction:column;gap:10px;scroll-behavior:smooth}\n.ch-m{max-width:85%;padding:10px 13px;border-radius:14px;font-size:14px;line-height:1.45;white-space:pre-wrap;word-wrap:break-word;animation:chin .18s ease-out}\n.ch-m.bot{background:#fff;color:#0f172a;border:1px solid #e5e7eb;border-bottom-left-radius:4px;align-self:flex-start}\n.ch-m.yo{background:#1f3a5f;color:#fff;border-bottom-right-radius:4px;align-self:flex-end}\n.ch-m.err{background:#fee2e2;color:#b91c1c;border:1px solid #fca5a5;align-self:flex-start}\n@keyframes chin{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}\n.ch-typing{display:flex;gap:4px;padding:12px 14px}.ch-typing span{width:7px;height:7px;border-radius:50%;background:#94a3b8;animation:chdot 1.2s infinite}\n.ch-typing span:nth-child(2){animation-delay:.15s}.ch-typing span:nth-child(3){animation-delay:.3s}\n@keyframes chdot{0%,60%,100%{transform:translateY(0);opacity:.5}30%{transform:translateY(-5px);opacity:1}}\n.ch-sug{display:flex;flex-wrap:wrap;gap:6px;padding:0 16px 10px;background:#f6f7f9}\n.ch-sug button{border:1px solid #cbd5e1;background:#fff;color:#1f3a5f;border-radius:999px;padding:6px 11px;font-size:12.5px;cursor:pointer;font-weight:600}\n.ch-sug button:hover{background:#1f3a5f;color:#fff;border-color:#1f3a5f}\n.ch-in{display:flex;gap:8px;padding:12px;border-top:1px solid #e5e7eb;background:#fff}\n.ch-in textarea{flex:1;resize:none;border:1px solid #cbd5e1;border-radius:12px;padding:10px 12px;font:inherit;font-size:14px;max-height:110px;outline:none}\n.ch-in textarea:focus{border-color:#1f3a5f;box-shadow:0 0 0 3px rgba(31,58,95,.12)}\n.ch-in button{width:44px;border:0;border-radius:12px;background:#1f3a5f;color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center}\n.ch-in button:disabled{opacity:.45;cursor:default}\n.ch-pie{font-size:11px;color:#64748b;text-align:center;padding:0 12px 10px;background:#fff}\n@media (max-width:520px){#chat-box{right:8px;left:8px;width:auto;bottom:90px;height:calc(100vh - 110px)}#chat-tip{display:none}#chat-fab{right:16px;bottom:16px}}\n";
var HTML = "\n<dialog class=\"md\" id=\"dlg-ra\">\n  <form method=\"post\" action=\"panel-accion\">\n    <div class=\"md-h\"><div><b id=\"ra-tit\">Reasignar familia</b><small id=\"ra-sub\"></small></div><button type=\"button\" class=\"x\" data-cerrar>✕</button></div>\n    <div class=\"md-b\"><input type=\"hidden\" name=\"clave\" id=\"ra-clave\"><input type=\"hidden\" name=\"accion\" value=\"reasignar\"><input type=\"hidden\" name=\"lead_id\" id=\"ra-lead\">\n      <div style=\"font-size:13px;color:var(--mute);margin-bottom:10px\">Elige quién atenderá a esta familia. Se le avisará por Telegram.</div>\n      <div id=\"ra-ops\"></div></div>\n    <div class=\"md-f\"><button type=\"button\" class=\"btn sec\" data-cerrar>Cancelar</button><button class=\"btn\" id=\"ra-ok\" disabled>Asignar</button></div>\n  </form>\n</dialog>\n<dialog class=\"md chat\" id=\"dlg-chat\">\n  <div class=\"md-h\" style=\"background:#075e54\"><div style=\"width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;align-items:center;justify-content:center;font-weight:700\" id=\"cf-ini\">?</div><div><b id=\"cf-nom\">Familia</b><small id=\"cf-tel\"></small></div><button type=\"button\" class=\"x\" id=\"cf-rec\" title=\"Actualizar\">↻</button><button type=\"button\" class=\"x\" style=\"margin-left:6px\" data-cerrar>✕</button></div>\n  <div class=\"cf-msgs\" id=\"cf-msgs\"></div>\n  <div class=\"cf-av\" id=\"cf-av\"></div>\n  <form class=\"cf-in\" id=\"cf-form\"><textarea id=\"cf-txt\" rows=\"1\" placeholder=\"Escribe un mensaje…\"></textarea><button id=\"cf-env\" aria-label=\"Enviar\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"currentColor\"><path d=\"M2 21l21-9L2 3v7l15 2-15 2z\"/></svg></button></form>\n  <div class=\"cf-pie\"><span>Se envía desde el WhatsApp del colegio y queda guardado.</span><a id=\"cf-wa\" target=\"_blank\" rel=\"noopener\">Abrir en WhatsApp ↗</a></div>\n</dialog>\n\n\n<div id=\"chat-tip\">¿Dudas? Pregúntale a La Secre</div>\n<button id=\"chat-fab\" aria-label=\"Abrir asistente\" title=\"Asistente de La Secre\"><span class=\"pulse\"></span><span class=\"dot\"></span><svg viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z\"/><path d=\"M8.5 11h.01M12 11h.01M15.5 11h.01\"/></svg></button>\n<div id=\"chat-box\" role=\"dialog\" aria-label=\"Asistente de La Secre\">\n  <div class=\"ch-head\"><div class=\"ch-av\">🎓</div><div><b>La Secre · Asistente</b><small><i></i>Documentos del colegio + datos en vivo</small></div><button id=\"ch-limpiar\" title=\"Nueva conversación\">↺</button><button id=\"ch-cerrar\" title=\"Cerrar\">✕</button></div>\n  <div class=\"ch-msgs\" id=\"ch-msgs\"></div>\n  <div class=\"ch-sug\" id=\"ch-sug\"></div>\n  <form class=\"ch-in\" id=\"ch-form\"><textarea id=\"ch-txt\" rows=\"1\" placeholder=\"Escribe tu pregunta…\"></textarea><button id=\"ch-env\" aria-label=\"Enviar\"><svg width=\"18\" height=\"18\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M22 2 11 13\"/><path d=\"M22 2 15 22l-4-9-9-4z\"/></svg></button></form>\n  <div class=\"ch-pie\">Responde con los mismos documentos del bot de Telegram. Puede equivocarse: verifica lo importante.</div>\n</div>\n\n";

var CLAVE = new URLSearchParams(location.search).get('clave') || ((document.querySelector('input[name=clave]') || {}).value) || '';
if (!CLAVE || !document.querySelector('.pestanas')) return;
var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
var wr = document.createElement('div'); wr.innerHTML = HTML; while (wr.firstChild) document.body.appendChild(wr.firstChild);
// Asesores activos con Telegram: ids y nombres de las subpestañas, opciones de los selectores
var ASES = [], vistos = {};
document.querySelectorAll('select[name=asesor_id] option[value]').forEach(function(o){ if (o.value && !vistos[o.value]) { vistos[o.value] = 1; ASES.push({ id: o.value, nombre: o.textContent.trim(), pendientes: 0, total: 0 }); } });
ASES.forEach(function(a){
  var lab = document.querySelector('.subtabs label[for="a-' + a.id + '"]'); var c = lab && lab.querySelector('.c'); a.pendientes = c ? parseInt(c.textContent, 10) || 0 : 0;
  var sp = document.querySelector('.sp-' + a.id + ' .mini b'); a.total = sp ? parseInt(sp.textContent, 10) || 0 : 0;
});
var nombreDe = function(id){ var lab = document.querySelector('.subtabs label[for="a-' + id + '"]'); return lab ? lab.firstChild.textContent.trim() : ''; };
// Reemplazar "Elegir asesor + Reasignar" por un botón que abre la ventanita, y agregar 💬 Chat
document.querySelectorAll('form.inl').forEach(function(f){
  var ac = f.querySelector('input[name=accion]'); if (!ac || ac.value !== 'reasignar') return;
  var lead = (f.querySelector('input[name=lead_id]') || {}).value || ''; var tr = f.closest('tr'); var td = tr && tr.cells[0];
  var nom = td ? (td.childNodes[0].textContent || '').trim() : lead;
  var sp = f.closest('.subp'); var act = ''; if (sp) { var m = sp.className.match(/sp-(\S+)/); act = m ? m[1] : ''; }
  var b = document.createElement('button'); b.type = 'button'; b.className = 'btn sec js-reasig';
  b.dataset.lead = lead; b.dataset.nom = nom; b.dataset.act = act; b.dataset.actn = act ? nombreDe(act) : '';
  b.textContent = act ? '🔁 Reasignar' : 'Elegir asesor';
  f.replaceWith(b);
  var tel = td ? ((td.textContent.match(/tel\.\s*\+?(\d{7,15})/) || [])[1] || '') : '';
  if (sp && tel) { var c = document.createElement('button'); c.type = 'button'; c.className = 'btn chat js-chat'; c.dataset.lead = lead; c.dataset.nom = nom; c.dataset.tel = tel; c.textContent = '💬 Chat'; var cell = b.parentNode; cell.insertBefore(c, cell.firstChild); cell.insertBefore(document.createTextNode(' '), c.nextSibling); }
});


(function(){
  
  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
  document.querySelectorAll('dialog.md').forEach(function(d){
    d.addEventListener('click', function(e){ if (e.target === d || e.target.closest('[data-cerrar]')) d.close(); });
  });
  // ---- Reasignar ----
  var dra = document.getElementById('dlg-ra'), ops = document.getElementById('ra-ops'), ok = document.getElementById('ra-ok');
  document.getElementById('ra-clave').value = CLAVE;
  document.addEventListener('click', function(e){
    var b = e.target.closest('.js-reasig'); if (!b) return;
    var act = b.dataset.act || '';
    document.getElementById('ra-lead').value = b.dataset.lead;
    document.getElementById('ra-tit').textContent = act ? 'Reasignar familia' : 'Asignar asesor';
    document.getElementById('ra-sub').textContent = b.dataset.nom + (b.dataset.actn ? ' · hoy con ' + b.dataset.actn : '');
    var lista = ASES.filter(function(a){ return String(a.id) !== String(act); });
    ops.innerHTML = lista.length ? lista.map(function(a){ var ini = a.nombre.replace(/\(.*?\)/g,'').trim().split(/\s+/).map(function(p){ return p[0]; }).slice(0,2).join('').toUpperCase(); return '<label class="ra-op"><input type="radio" name="asesor_id" value="' + esc(a.id) + '"><span class="av">' + esc(ini) + '</span><span><span class="nm">' + esc(a.nombre) + '</span><br><span class="ct">' + a.pendientes + ' por contactar · ' + a.total + ' familias</span></span></label>'; }).join('') : '<div class="vacio">No hay otro asesor activo con Telegram.</div>';
    ok.disabled = true; ok.textContent = act ? 'Reasignar' : 'Asignar';
    dra.showModal();
  });
  ops.addEventListener('change', function(){ ok.disabled = false; });
  dra.querySelector('form').addEventListener('submit', function(){ ok.disabled = true; ok.textContent = 'Guardando…'; });
  // ---- Chat con la familia ----
  var dch = document.getElementById('dlg-chat'), cm = document.getElementById('cf-msgs'), av = document.getElementById('cf-av'), ct = document.getElementById('cf-txt'), ce = document.getElementById('cf-env');
  var lead = null, timer = null, firma = '';
  function hora(f){ var d = new Date(f); return isNaN(d) ? '' : d.toLocaleString('es-EC', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); }
  function pintar(h){
    var f = JSON.stringify(h); if (f === firma) return; firma = f;
    if (!h.length) { cm.innerHTML = '<div class="cf-vacio">Todavía no hay mensajes registrados con esta familia.<br>Escribe el primero abajo 👇</div>'; return; }
    cm.innerHTML = h.map(function(m){ var d = String(m.direccion || '').toLowerCase(); var c = d === 'entrante' ? 'in' : (d === 'saliente' ? 'out' : 'ev'); return '<div class="cf-m ' + c + '">' + esc(m.texto) + '<small>' + (c === 'out' && m.autor ? esc(m.autor) + ' · ' : '') + hora(m.fecha) + '</small></div>'; }).join('');
    cm.scrollTop = cm.scrollHeight;
  }
  function aviso(t){ av.style.display = t ? 'block' : 'none'; av.textContent = t || ''; }
  function llamar(cuerpo){
    return fetch('panel-whatsapp', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ clave: CLAVE, lead_id: lead }, cuerpo)) })
      .then(function(r){ return r.json(); });
  }
  function cargar(){ if (!lead) return; llamar({ accion: 'leer' }).then(function(j){ if (j.historial) pintar(j.historial); if (!j.ok) aviso(j.error); }).catch(function(){ aviso('No hay conexión con el chat (¿WF9e publicado?).'); }); }
  document.addEventListener('click', function(e){
    var b = e.target.closest('.js-chat'); if (!b) return;
    lead = b.dataset.lead; firma = '';
    document.getElementById('cf-nom').textContent = b.dataset.nom;
    document.getElementById('cf-tel').textContent = '+' + b.dataset.tel;
    document.getElementById('cf-ini').textContent = b.dataset.nom.trim().charAt(0).toUpperCase();
    document.getElementById('cf-wa').href = 'https://wa.me/' + b.dataset.tel;
    cm.innerHTML = '<div class="cf-vacio">Cargando conversación…</div>'; aviso('');
    dch.showModal(); ct.focus(); cargar();
    clearInterval(timer); timer = setInterval(cargar, 15000);
  });
  dch.addEventListener('close', function(){ clearInterval(timer); lead = null; });
  document.getElementById('cf-rec').onclick = cargar;
  ct.addEventListener('input', function(){ ct.style.height = 'auto'; ct.style.height = Math.min(ct.scrollHeight, 110) + 'px'; });
  ct.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } });
  document.getElementById('cf-form').onsubmit = function(e){ e.preventDefault(); enviar(); };
  function enviar(){
    var t = ct.value.trim(); if (!t || !lead) return;
    ce.disabled = true; aviso('');
    var tmp = document.createElement('div'); tmp.className = 'cf-m out'; tmp.style.opacity = '.6'; tmp.innerHTML = esc(t) + '<small>enviando…</small>';
    var v = cm.querySelector('.cf-vacio'); if (v) v.remove();
    cm.appendChild(tmp); cm.scrollTop = cm.scrollHeight; ct.value = ''; ct.style.height = 'auto';
    llamar({ accion: 'enviar', texto: t }).then(function(j){
      if (j.ok) { firma = ''; pintar(j.historial || []); }
      else { tmp.remove(); ct.value = t; aviso(j.error || 'No se pudo enviar.'); }
    }).catch(function(){ tmp.remove(); ct.value = t; aviso('No hay conexión con el chat (¿WF9e publicado?).'); })
      .then(function(){ ce.disabled = false; ct.focus(); });
  }
})();


(function(){
  
  var fab = document.getElementById('chat-fab'), box = document.getElementById('chat-box'), tip = document.getElementById('chat-tip');
  var msgs = document.getElementById('ch-msgs'), sug = document.getElementById('ch-sug'), form = document.getElementById('ch-form'), txt = document.getElementById('ch-txt'), env = document.getElementById('ch-env');
  var historial = [], ocupado = false;
  var SUG = ['¿Qué familias siguen sin respuesta?', '¿Cuántas familias tiene cada asesor?', '¿Qué requisitos pide la matrícula?', '¿Qué expedientes tienen documentos ilegibles?'];
  function esc(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }
  function fmt(s){ return esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>'); }
  function burbuja(texto, quien){ var d = document.createElement('div'); d.className = 'ch-m ' + quien; d.innerHTML = fmt(texto); msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d; }
  function bienvenida(){ msgs.innerHTML = ''; burbuja('¡Hola! Soy el asistente de La Secre. Conozco los documentos oficiales del colegio y los datos del panel (familias, asesores, expedientes y certificados). ¿En qué te ayudo?', 'bot'); sugerencias(true); }
  function sugerencias(ver){ sug.innerHTML = ''; if (!ver) return; SUG.forEach(function(s){ var b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.onclick = function(){ enviar(s); }; sug.appendChild(b); }); }
  function abrir(v){ box.classList.toggle('abierto', v); if (tip) tip.style.display = 'none'; var dot = fab.querySelector('.dot'); if (dot) dot.remove(); var p = fab.querySelector('.pulse'); if (p) p.remove(); if (v) setTimeout(function(){ txt.focus(); }, 200); }
  fab.onclick = function(){ abrir(!box.classList.contains('abierto')); };
  document.getElementById('ch-cerrar').onclick = function(){ abrir(false); };
  document.getElementById('ch-limpiar').onclick = function(){ historial = []; bienvenida(); };
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape') abrir(false); });
  setTimeout(function(){ if (tip) tip.style.display = 'none'; }, 7000);
  txt.addEventListener('input', function(){ txt.style.height = 'auto'; txt.style.height = Math.min(txt.scrollHeight, 110) + 'px'; });
  txt.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); enviar(txt.value); } });
  form.onsubmit = function(e){ e.preventDefault(); enviar(txt.value); };
  function enviar(t){
    t = String(t || '').trim(); if (!t || ocupado) return;
    ocupado = true; env.disabled = true; sugerencias(false);
    burbuja(t, 'yo'); txt.value = ''; txt.style.height = 'auto';
    var esc2 = document.createElement('div'); esc2.className = 'ch-m bot ch-typing'; esc2.innerHTML = '<span></span><span></span><span></span>'; msgs.appendChild(esc2); msgs.scrollTop = msgs.scrollHeight;
    fetch('panel-chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clave: CLAVE, pregunta: t, historial: historial }) })
      .then(function(r){ return r.json().catch(function(){ return { ok: false, respuesta: 'Respuesta inválida del servidor (' + r.status + ').' }; }); })
      .then(function(j){ esc2.remove(); if (j && j.ok) { burbuja(j.respuesta, 'bot'); historial.push({ rol: 'yo', texto: t }, { rol: 'bot', texto: j.respuesta }); historial = historial.slice(-8); } else { burbuja((j && j.respuesta) || 'No pude responder.', 'err'); } })
      .catch(function(){ esc2.remove(); burbuja('No hay conexión con el asistente. Revisa que el workflow WF9d esté publicado.', 'err'); })
      .then(function(){ ocupado = false; env.disabled = false; txt.focus(); });
  }
  bienvenida();
})();

})();
