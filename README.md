# La Secre: admisiones y certificados con n8n

Track 3, n8n Hackathon Quito.

- **Módulo 1, embudo de admisiones:** respuesta automática, asignación por turnos, alertas, recordatorios y revisión de documentos con IA.
- **Módulo 2, certificados:** verificación de pago, PDF con QR de verificación y envío por Gmail.

## Problema

En temporada de matrículas, la secretaría de un colegio particular o fiscomisional se satura con dos procesos que hoy se hacen a mano:

1. **Admisiones.** Responde las mismas preguntas cien veces, nadie controla si un asesor llegó a contactar al interesado, y las familias que no reciben seguimiento se van a otro colegio. Además persigue documentos incompletos o ilegibles con idas y vueltas por mensaje.
2. **Certificados.** Cada certificado (matrícula, notas, conducta, asistencia) se verifica, arma y entrega a mano. Quien lo recibe, como una empresa, no tiene una forma rápida de confirmar que es auténtico.

El resultado: la secretaría dedica su tiempo a perseguir papeles en vez de revisar expedientes listos.

## Usuario

| Usuario | Qué necesita | Qué le da la solución |
|---|---|---|
| **Secretaría** (usuario principal) | Dejar de perseguir papeles | Solo recibe expedientes completos y certificados listos para firmar |
| **Familia interesada** (representante) | Información rápida y saber qué falta | Respuesta inmediata por WhatsApp y aviso exacto de qué documento volver a subir |
| **Asesor de admisiones** | Saber a quién contactar | Asignación por turnos con aviso en Telegram |
| **Coordinador de admisiones** | Que ningún interesado quede sin atender | Alerta si nadie lo contactó en 24 h |
| **Estudiante o representante** que pide un certificado | Recibirlo sin hacer fila | Formulario y PDF por correo en minutos |
| **Colecturía** | Confirmar pagos sin buscar a mano | Verificación automática contra `Pagos` o botón de confirmación en Telegram |
| **Empresa u otro tercero** | Confirmar que un certificado es auténtico | Escanea el QR y ve si es Válido, Revocado o No existe |

Está pensada para instituciones **particulares y fiscomisionales**: tienen admisiones competitivas y cobran por certificados y matrícula, y normalmente no cuentan con un equipo de TI.

## Evidencia

- **38.731 estudiantes dejaron la educación privada** en Ecuador entre 2024 y 2025 ([El Mercurio](https://elmercurio.com.ec/?p=1212591), con datos del Ministerio de Educación).
- **Más del 60% de los colegios particulares opera por debajo del 75% de su capacidad** (estudio de Mattilda, en el mismo artículo).
- En un estudio de cliente incógnito de admisiones, **el 44% de las consultas no recibió respuesta**, y la respuesta promedio tardó 14 horas ([UPCEA 2025](https://upcea.edu/secret-shopper-2025/)).
- Ecuador tiene **18 millones de conexiones móviles** (98,8% de la población) ([DataReportal 2025](https://datareportal.com/reports/digital-2025-ecuador)), y WhatsApp es el canal donde ya están las familias.

Todas las cifras, con fuentes y su nivel de confiabilidad, están en [docs/EVIDENCIA.md](docs/EVIDENCIA.md).

> **Pendiente (P5):** sumar datos locales (mentor o colegios reales).

## Arquitectura

Todo corre en **n8n Cloud** con nodos nativos. Un solo **Google Sheet** es la base de datos y el contrato entre workflows; su pestaña `Config` permite que cada institución adapte la solución sin tocar los workflows.

```mermaid
flowchart LR
    subgraph Entradas
        WA["WhatsApp<br/>(familia)"]
        FD["Form documentos"]
        FC["Form certificado"]
        SCAN["Escaneo del QR<br/>(empresa)"]
        TGB["Botones de Telegram<br/>(asesor / colecturía)"]
    end

    subgraph "Módulo 1: Admisiones"
        WF0["WF0 Router<br/>WhatsApp Trigger"]
        WF1["WF1 Nuevo lead"]
        WF1b["WF1b Callbacks<br/>Telegram Trigger"]
        WF2["WF2 Vigilante<br/>Schedule"]
        WF3["WF3 Documentos"]
    end

    subgraph "Módulo 2: Certificados"
        WF4["WF4 Certificado"]
        WF5["WF5 Verificación<br/>Webhook GET"]
    end

    subgraph Servicios
        GEM["Gemini Flash"]
        GS[("Google Sheet<br/>7 pestañas")]
        DRV["Drive + Docs"]
        GM["Gmail"]
        TG["Telegram"]
        QC["QuickChart QR"]
    end

    WA --> WF0 --> WF1
    WF1 -- "extrae datos y redacta" --> GEM
    WF1 -- "respuesta" --> WA
    WF1 -- "aviso al asesor" --> TG
    TGB --> WF1b
    WF2 -- "alerta sin contacto" --> TG
    WF2 -- "recordatorios" --> WA
    FD --> WF3
    WF3 -- "revisa imágenes" --> GEM
    WF3 -- "guarda archivos" --> DRV
    WF3 -- "qué falta" --> WA
    FC --> WF4
    WF4 -- "plantilla y PDF" --> DRV
    WF4 -- "QR con UUID" --> QC
    WF4 -- "envía PDF" --> GM
    SCAN --> WF5

    WF0 & WF1 & WF1b & WF2 & WF3 & WF4 & WF5 -.-> GS
```

### Workflows

| WF | Disparador | Qué hace | Responsable |
|---|---|---|---|
| WF0 Router | WhatsApp Trigger (el único) | Recibe cada mensaje y lo reparte a WF1 | P1 |
| WF1 Nuevo lead | Llamado por WF0 | Gemini extrae datos y redacta la respuesta, asigna por turnos y avisa por Telegram | P2 |
| WF1b Callbacks | Telegram Trigger (el único) | Recibe los clics de los botones de Telegram y reparte: `contactado:` (WF1) y `pago:` (WF4) | P2 |
| WF2 Vigilante | Schedule | Alerta de "sin contacto" y recordatorios a los 2 y 4 días | P2 |
| WF3 Documentos | Form con archivos | Gemini con visión revisa cada documento; avisa qué falta o marca el expediente como completo | P3 |
| WF3d Documentos por WhatsApp | Llamado por WF0 (foto o PDF) | Gemini identifica el documento que la familia manda al chat, lo revisa y responde con el avance del expediente | P3 |
| WF3b Decisión de secretaría | Llamado por WF1b (`exp:`) | Botones Aprobar / Pedir corrección del expediente completo | P3 |
| WF3c Resumen diario | Schedule 08:00 (inactivo) | Resumen de leads por estado a secretaría | P3 |
| WF4 Certificado | Form | Verifica el pago, arma el PDF con QR desde la plantilla y lo envía por Gmail | P4 |
| WF5 Verificación | Webhook GET `/verificar?id=<uuid>` | Página pública: Válido, Revocado o No existe | P1 |
| WF6 Asistente de secretaría | Telegram Trigger (bot propio, @Asis_Secretaria_bot) | RAG interno: asesores y secretaría preguntan por Telegram y Gemini responde con los documentos de Drive y los datos del Sheet ([docs/RAG.md](docs/RAG.md)) | P1 |
| WF7 Alertas de pago de matrícula | Manual, lunes 09:00 o llamado por otro workflow | Estado de cuenta de la matrícula por WhatsApp (total, abonado, saldo) o agradecimiento si ya pagó; resumen a secretaría | P3 |

### Datos (Google Sheet)

`Config` · `Asesores` · `Leads` · `Documentos` · `Estudiantes` · `Pagos` · `Certificados`. Nadie cambia columnas sin avisar al grupo.

### Decisiones clave

- **Un solo trigger por canal.** Una app de Meta y un bot de Telegram tienen una sola URL de webhook cada uno, así que WF0 (WhatsApp) y WF1b (Telegram) reciben todo y reparten al resto.
- **Sin nodos Wait largos.** Los recordatorios se programan en la columna `proximo_recordatorio`, que revisa WF2, para que nada se pierda si n8n se reinicia.
- **Modo demo.** Con `modo_demo = sí` en `Config`, 1 hora equivale a 1 minuto y 1 día a 2 minutos.
- **Seguridad del QR.** El QR solo lleva la URL con el UUID, nunca datos personales. Se guarda el hash SHA-256 del PDF para detectar alteraciones, y una revocación se ve al instante.
- **La IA filtra, no decide.** Gemini solo descarta lo incompleto o ilegible; la revisión final y la firma siguen siendo de la institución.
- **Solo datos ficticios.** La capa gratuita de Gemini puede usar lo que se le envía.

## Estructura del repositorio

| Ruta | Qué hay |
|---|---|
| `n8n/` | Workflows exportados de n8n (JSON, listos para *Import from File*) |
| `docs/` | Credenciales y cuentas ([CREDENCIALES.md](docs/CREDENCIALES.md)), política de privacidad ([PRIVACIDAD.md](docs/PRIVACIDAD.md)), guía de WF3 ([P3.md](docs/P3.md)), alertas de pago ([WF7_pagos.md](docs/WF7_pagos.md)) |
| `data/` | Descripción de los datos ficticios y del Google Sheet ([data/README.md](data/README.md)) |
| `.env.example` | Variables y IDs necesarios para montar el sistema en otra instancia (sin secretos) |
| `PRIOR_WORK.md` | Qué existía antes del hackathon y qué usamos de terceros |
| `AI_USAGE.md` | Cómo usamos IA dentro del producto y para construirlo |
| `LICENSE` | Licencia MIT |

## Branches por persona

| Branch | Rol |
|---|---|
| `p1-whatsapp-router` | P1: WhatsApp + WF0 Router + WF5 Verificación |
| `p2-wf1-lead-wf2-vigilante` | P2: WF1 Nuevo lead + WF2 Vigilante + exportar workflows |
| `p3-wf3-documentos` | P3: WF3 Documentos |
| `p4-wf4-certificado` | P4: WF4 Certificado |
| `p5-datos-pitch` | P5: Datos (Sheet y accesos) + pitch |

Cada persona trabaja en su branch y abre un Pull Request hacia `main`.
Exporten los workflows de n8n como JSON en `n8n/`.

**Credenciales y cuentas (n8n, WhatsApp, Telegram, Gemini, Sheets):** ver [docs/CREDENCIALES.md](docs/CREDENCIALES.md).

## Carga por persona

### P1: WhatsApp + WF0 Router + WF5 Verificación

Guía detallada en [`docs/P1.md`](docs/P1.md). Workflows en `n8n/WF0_*.json` y `n8n/WF5_verificacion.json`.

**Viernes (hasta las 21:00)**
- [x] App de Meta con WhatsApp, destinatarios verificados y token de 60 días (lo hizo Rubiel, ver `docs/CREDENCIALES.md`)
- [x] Workflows WF0 (prueba hola y Router) y WF5 subidos a n8n con `WhatsApp account` y `Google Sheets account`
- [x] Credencial WhatsApp OAuth API (App ID + App Secret) para el Trigger de WF0
- [x] Activar `WF0 Router (prueba hola)`; un celular del equipo recibe respuesta

**Sábado (hasta las 11:00)**
- [x] `WF0 Router`: Sheet y WF1 conectados, activo en lugar de "prueba hola"
- [x] `WF5 Verificación`: activo, con Comprobar PDF; URL usada por P4 en el QR

### P2: WF1 Nuevo lead + WF2 Vigilante

**WF1 Nuevo lead (llamado por WF0)**
- [x] Clave de API en Google AI Studio con el Gmail del proyecto, cargada como credencial de Gemini en n8n
- [x] Bot de Telegram con @BotFather; guardar el `chat_id` de cada asesor en `Asesores`
- [x] Information Extractor: sacar representante, estudiante, nivel o curso de interés y sector
- [x] Si faltan datos, pedirlos por WhatsApp; si están completos, responder con la info de `Config` de ese nivel (sin inventar precios ni cupos) + link al formulario de documentos
- [x] Asignación por turnos (asesor activo con `ultimo_asignado_en` más antiguo, y actualizar esa fecha)
- [x] Telegram al asesor con botón [Ya lo contacté], que cambia el estado a `contactado` y llena `contactado_en`

**WF2 Vigilante (heredado de P5)**
- [x] Schedule trigger, **inactivo durante el desarrollo** (se prueba con ejecución manual)
- [x] Leer `Config` (`horas_sin_contacto`, `dias_recordatorio`, `modo_demo`); en modo demo 1 hora = 1 minuto y 1 día = 2 minutos
- [x] Alerta "nadie lo contactó" al coordinador por Telegram si un lead `asignado` pasa `horas_sin_contacto` sin `contactado_en`
- [x] Recordatorios por WhatsApp a los 2 y 4 días usando `proximo_recordatorio` y `recordatorios_enviados` (sin nodos Wait largos); pasar a `sin_respuesta` tras el último
- [ ] Probarlo a mano con leads ficticios del Sheet
- [ ] Sáb: activarlo cada minuto **30 minutos antes de la demo** (avisar al grupo: gasta ejecuciones)

**Cierre (heredado de P5)**
- [ ] Sáb 13:00–14:00: exportar los JSON de todos los workflows a `n8n/` y dejar los datos de demo limpios

### P5: Datos + pitch
- [ ] Crear el Gmail del proyecto y compartir los accesos (n8n, Sheet, Drive)
- [ ] Sheet con las 7 pestañas + datos ficticios (3 asesores, 15 leads, 20 estudiantes, 10 pagos)
- [ ] Pedir al mentor una cifra de impacto realista para el pitch
- [ ] Sáb: guion, 3 diapositivas, video de respaldo (guardado en 2 laptops) y ensayos con cronómetro (pitch en 2:50 o menos)
