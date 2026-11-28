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
| `Leads` | 15 | `id`, `fecha`, `representante`, `telefono`, `email`, `estudiante`, `nivel_interes`, `sector`, `origen`, `asesor_id`, `estado`, `contactado_en`, `recordatorios_enviados`, `proximo_recordatorio` | WF0, WF1, WF1b, WF2, WF3 |
| `Documentos` | 0 | `lead_id`, `tipo`, `archivo_drive`, `legible`, `observacion_ia`, `revisado_secretaria` | WF3 |
| `Estudiantes` | 20 | `cedula`, `nombres`, `curso`, `periodo`, `estado` | WF4, WF5 |
| `Pagos` | 10 (8 confirmados) | `comprobante`, `cedula`, `monto`, `concepto`, `fecha`, `confirmado` | WF4 |
| `Certificados` | 2 (1 vigente, 1 revocado) | `uuid`, `cedula`, `tipo`, `fecha_emision`, `hash_pdf`, `estado` | WF4, WF5 |

## Valores clave

- `Leads.estado`: `nuevo`, `asignado`, `contactado`, `sin_respuesta`, `documentos`, `completo`, `matriculado`, `perdido`.
- `Leads.proximo_recordatorio`: fecha ISO que revisa WF2. WF1 la pone al asignar (alerta de sin contacto) y WF1b al marcar contactado (primer recordatorio).
- `Config.modo_demo = sí`: 1 hora equivale a 1 minuto y 1 día a 2 minutos.
- Teléfonos de demo: `5939900000NN`, falsos a propósito. Cédulas de demo: `17500000NN`.

## Privacidad

Ver [docs/PRIVACIDAD.md](../docs/PRIVACIDAD.md).
