# Secretaría sin filas: admisiones y certificados con n8n

Track 3, n8n Hackathon Quito.

- **Módulo 1, embudo de admisiones:** respuesta automática, asignación por turnos, alertas, recordatorios y revisión de documentos con IA.
- **Módulo 2, certificados:** verificación de pago, PDF con QR de verificación y envío por Gmail.

## Branches por persona

| Branch | Rol |
|---|---|
| `p1-whatsapp-router` | P1: WhatsApp + WF0 Router + WF5 Verificación |
| `p2-wf1-lead-wf2-vigilante` | P2: WF1 Nuevo lead + WF2 Vigilante + exportar workflows |
| `p3-wf3-documentos` | P3: WF3 Documentos |
| `p4-wf4-certificado` | P4: WF4 Certificado |
| `p5-datos-pitch` | P5: Datos (Sheet y accesos) + pitch |

Cada persona trabaja en su branch y abre un Pull Request hacia `main`.
Exporten los workflows de n8n como JSON en `workflows/`.

## Carga por persona

### P2: WF1 Nuevo lead + WF2 Vigilante

**WF1 Nuevo lead (llamado por WF0)**
- [ ] Clave de API en Google AI Studio con el Gmail del proyecto, cargada como credencial de Gemini en n8n
- [ ] Bot de Telegram con @BotFather; guardar el `chat_id` de cada asesor en `Asesores`
- [ ] Information Extractor: sacar representante, estudiante, nivel o curso de interés y sector
- [ ] Si faltan datos, pedirlos por WhatsApp; si están completos, responder con la info de `Config` de ese nivel (sin inventar precios ni cupos) + link al formulario de documentos
- [ ] Asignación por turnos (asesor activo con `ultimo_asignado_en` más antiguo, y actualizar esa fecha)
- [ ] Telegram al asesor con botón [Ya lo contacté], que cambia el estado a `contactado` y llena `contactado_en`

**WF2 Vigilante (heredado de P5)**
- [ ] Schedule trigger, **inactivo durante el desarrollo** (se prueba con ejecución manual)
- [ ] Leer `Config` (`horas_sin_contacto`, `dias_recordatorio`, `modo_demo`); en modo demo 1 hora = 1 minuto y 1 día = 2 minutos
- [ ] Alerta "nadie lo contactó" al coordinador por Telegram si un lead `asignado` pasa `horas_sin_contacto` sin `contactado_en`
- [ ] Recordatorios por WhatsApp a los 2 y 4 días usando `proximo_recordatorio` y `recordatorios_enviados` (sin nodos Wait largos); pasar a `sin_respuesta` tras el último
- [ ] Probarlo a mano con leads ficticios del Sheet
- [ ] Sáb: activarlo cada minuto **30 minutos antes de la demo** (avisar al grupo: gasta ejecuciones)

**Cierre (heredado de P5)**
- [ ] Sáb 13:00–14:00: exportar los JSON de todos los workflows a `workflows/` y dejar los datos de demo limpios

### P5: Datos + pitch
- [ ] Crear el Gmail del proyecto y compartir los accesos (n8n, Sheet, Drive)
- [ ] Sheet con las 7 pestañas + datos ficticios (3 asesores, 15 leads, 20 estudiantes, 10 pagos)
- [ ] Pedir al mentor una cifra de impacto realista para el pitch
- [ ] Sáb: guion, 3 diapositivas, video de respaldo (guardado en 2 laptops) y ensayos con cronómetro (pitch en 2:50 o menos)
