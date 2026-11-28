# Secretaría sin filas: admisiones y certificados con n8n

Track 3, n8n Hackathon Quito.

- **Módulo 1, embudo de admisiones:** respuesta automática, asignación por turnos, alertas, recordatorios y revisión de documentos con IA.
- **Módulo 2, certificados:** verificación de pago, PDF con QR de verificación y envío por Gmail.

## Branches por persona

| Branch | Rol |
|---|---|
| `p1-whatsapp-router` | P1: WhatsApp + WF0 Router + WF5 Verificación |
| `p2-wf1-nuevo-lead` | P2: WF1 Nuevo lead (Gemini + Telegram) |
| `p3-wf3-documentos` | P3: WF3 Documentos |
| `p4-wf4-certificado` | P4: WF4 Certificado |
| `p5-datos-wf2-pitch` | P5: Datos (Sheet) + WF2 Vigilante + pitch |

Cada persona trabaja en su branch y abre un Pull Request hacia `main`.
Exporten los workflows de n8n como JSON en `workflows/`.
