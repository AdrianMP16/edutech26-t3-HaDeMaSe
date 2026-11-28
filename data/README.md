# Datos

Todos los datos del proyecto son **ficticios**, creados para la demo. No hay datos reales de familias, estudiantes ni menores.

## Dónde están

Un solo Google Sheet, `Secretaría sin filas - Datos (demo)`, con una pestaña por tabla. Lo creó el workflow `Utilidad: crear Sheet del proyecto` en n8n. Su ID y cómo conectarlo están en [docs/CREDENCIALES.md](../docs/CREDENCIALES.md).

Los archivos que suben las familias se guardan en Google Drive, en `Documentos_Aspirantes/Aspirante_<cédula>/`.

## Pestañas

| Pestaña | Filas de demo | Columnas | La usan |
|---|---|---|---|
| `Config` | 1 | `nombre_institucion`, `tipo`, `correo`, `info_por_nivel`, `documentos_requeridos`, `horas_sin_contacto`, `dias_recordatorio`, `modo_demo`, `link_formulario_documentos`, `chat_id_coordinador` | Todos |
| `Asesores` | 3 | `id`, `nombre`, `telegram_chat_id`, `activo`, `ultimo_asignado_en` | WF1, WF2 |
| `Leads` | 75 (`L-DEMO-01` a `L-DEMO-75`) | `id`, `fecha`, `representante`, `telefono`, `email`, `estudiante`, `nivel_interes`, `sector`, `origen`, `asesor_id`, `estado`, `contactado_en`, `recordatorios_enviados`, `proximo_recordatorio` | WF0, WF1, WF1b, WF2, WF3, WF6 |
| `Documentos` | 84 (expedientes de `L-DEMO-16` a `L-DEMO-42`) | `lead_id`, `tipo`, `archivo_drive`, `legible`, `observacion_ia`, `revisado_secretaria` | WF3, WF6 |
| `Estudiantes` | 20 | `cedula`, `nombres`, `curso`, `periodo`, `estado` | WF4, WF5 |
| `Pagos` | 10 (8 confirmados) | `comprobante`, `cedula`, `monto`, `concepto`, `fecha`, `confirmado` | WF4 |
| `Certificados` | 2 (1 vigente, 1 revocado) | `uuid`, `cedula`, `tipo`, `fecha_emision`, `hash_pdf`, `estado` | WF4, WF5 |
| `Buro` | 20 (ficticias) | `cedula_estudiante`, `cedula_representante`, `autoriza_consulta`, `fecha_autorizacion`, `puntaje`, `fecha_consulta`, `fuente` | WF7 |
| `Beneficios_buro` | 3 niveles | `nivel`, `puntaje_min`, `puntaje_max`, `descuento_matricula_pct`, `descuento_pension_pct`, `dias_extra_pension` | WF7 |
| `Pensiones` | 30 (cuotas de septiembre a diciembre de 2026: 25 pendientes, 3 pagadas, 2 en convenio) | `id`, `cedula`, `estudiante`, `representante`, `telefono`, `curso`, `mes`, `monto`, `vencimiento`, `estado`, `pagare`, `consentimiento_buro`, `nivel_aviso`, `ultimo_aviso` | WF11 |

## Valores clave

- `Leads.estado`: `nuevo`, `asignado`, `contactado`, `sin_respuesta`, `documentos`, `completo`, `matriculado`, `perdido`.
- `Leads.proximo_recordatorio`: fecha ISO que revisa WF2. WF1 la pone al asignar (alerta de sin contacto) y WF1b al marcar contactado (primer recordatorio).
- `Config.modo_demo = sí`: 1 hora equivale a 1 minuto y 1 día a 2 minutos.
- Teléfonos de demo: `5939900000NN` (`L-DEMO-01` a `15`), `5939900010NN` (`L-DEMO-16` a `75`) y `5939900020NN` (representantes en `Pensiones`), falsos a propósito. Cédulas de demo: `17500000NN` y `17500010NN`.
- Los leads `L-DEMO-16` a `75` tienen `proximo_recordatorio` vacío: WF2 no les manda alertas ni recordatorios.
- En `Documentos`, `lead_id` es el teléfono del lead y `archivo_drive = demo-sin-archivo` (no hay archivos reales detrás).

## Buró de crédito y beneficios de pago

- La autorización llega por la casilla opcional **"Beneficios de pago por buró de crédito"** del formulario de documentos (WF3): si se marca, WF3 crea o actualiza la fila del estudiante con `autoriza_consulta = sí`, la fecha y `fuente = formulario de documentos`, sin puntaje. El puntaje lo carga secretaría después de la consulta. Desmarcarla en un reenvío no retira la autorización: eso se pide a secretaría.
- `Buro` guarda **solo el puntaje** de buró del representante, y solo si `autoriza_consulta = sí`. Los 20 puntajes de demo son **ficticios** (`fuente = demo (ficticio)`); no hay conexión con ningún buró real. Se puede restringir el acceso a esta pestaña porque es aparte.
- `Beneficios_buro` define los niveles. Secretaría los cambia sin tocar los workflows. `puntaje_max` vacío = sin tope. Valores de demo:

| Nivel | Puntaje | Matrícula | Pensiones | Plazo extra por pensión |
|---|---|---|---|---|
| Oro | 900 o más | −10% | −5% | +10 días |
| Plata | 800 a 899 | −5% | −3% | +7 días |
| Bronce | 700 a 799 | — | — | +5 días |

- Debajo del nivel más bajo, sin autorización o sin puntaje, se cobra lo normal: **los beneficios solo mejoran las condiciones**.
- WF7 aplica el descuento de matrícula al total del estado de cuenta y le avisa a la familia el descuento de pensiones y el plazo extra. Nunca muestra el puntaje.
- Las pestañas las creó `Utilidad: crear pestañas de buró` ([export](../n8n/Utilidad_crear_pestanas_buro.json)) el 28/11. **Ya se ejecutó; no volver a correrla** (duplicaría filas).

## Base de conocimiento del asistente (WF6)

Los documentos que consulta el asistente interno de Telegram (WF6) son Google Docs en la carpeta de Drive `Conocimiento_RAG`. Hay 17, todos ficticios:

- 4 originales: manual de admisiones, costos y formas de pago, reglamento interno y guía rápida para asesores.
- 13 en [`data/rag/`](rag/), que son la fuente de los Google Docs: pensiones por grado, calendario 2027-2028, avisos y circulares, preguntas frecuentes, becas y descuentos, transporte, uniformes y textos, clubes y servicios, trámites y certificados, normas de evaluación y convivencia, cupos por curso, directorio y guion para asesores.

Los valores coinciden con "Costos y formas de pago 2027-2028". Si se cambia un documento en Drive, hay que mandar `/actualizar` al asistente para volver a cargar el índice.

## Base de conocimiento del asistente para familias (WF3e)

El chatbot de WhatsApp para familias (WF3e) **no debe usar los documentos internos** de `Conocimiento_RAG`: tienen guiones para asesores, cupos por paralelo e instrucciones de uso interno. Tiene su propia base en [`data/rag_familias/`](rag_familias/), 10 documentos ficticios escritos para representantes:

- Bienvenida y contacto, admisión paso a paso, costos, pagos y becas, **inclusión, discapacidad y necesidades educativas especiales**, salud, bienestar y seguridad, vida escolar, vida académica, calendario, trámites y certificados, y preguntas frecuentes.
- Las cifras y fechas coinciden con `data/rag/` (pensiones, calendario, transporte, becas).
- WF3e corta cada documento en 6.000 caracteres y el total en 60.000: cada archivo está por debajo de 6.000 y el total es de unos 41.000.
- WF3e filtra por el nombre del Google Doc: los títulos no usan las palabras que excluye (`interno`, `asesor`, `guion`, `confidencial`, `privado`).
- En Drive están en la carpeta `Conocimiento_Familias` (ID `1HkPlU-Fcs_QbPv4rf9PiBQBPZIo93CAR`), separada de `Conocimiento_RAG`. Los subió la utilidad `Utilidad: cargar conocimiento de familias` ([export](../n8n/Utilidad_cargar_conocimiento_familias.json)) el 28/11. **Ya se ejecutó; no volver a correrla** (crearía otra carpeta).
- **Para cambiar un documento ya subido:** editar el `.md` en `data/rag_familias/`, mezclarlo en `main` y ejecutar `Utilidad: actualizar documentos de familias` ([export](../n8n/Utilidad_actualizar_documentos_familias.json)), agregando el Doc a su lista si hace falta. Reemplaza el texto del Google Doc (no crea otro) y revisa el título antes. Esta sí se puede volver a ejecutar. Después, `/actualizar` en el bot de secretaría.
- WF3e lee solo `Conocimiento_Familias` desde el 28/11 y WF0 le pasa las preguntas de las familias con datos completos. WF6 (secretaría) ya indexa las dos carpetas desde el 28/11; al revés no, porque las familias no deben ver lo interno.

## Privacidad

Ver [docs/PRIVACIDAD.md](../docs/PRIVACIDAD.md).
