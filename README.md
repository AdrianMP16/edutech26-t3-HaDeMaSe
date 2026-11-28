# La Secre: admisiones y certificados con n8n

Track 3, n8n Hackathon Quito.

> ⚠️ **Prototipo de uso académico.** Funciona solo con datos ficticios. No envíes datos personales reales (tuyos ni de menores) por WhatsApp ni por los formularios. Ver [términos y condiciones](docs/TERMINOS.md) y [política de privacidad](docs/PRIVACIDAD.md).

Automatiza la secretaría de colegios particulares y fiscomisionales que no tienen un área de TI, usando WhatsApp, Telegram y Google, con n8n e IA.

- **Módulo 1, embudo de admisiones:** respuesta automática por WhatsApp, asignación por turnos, alertas, recordatorios y revisión de documentos con IA.
- **Módulo 2, pagos y certificados:** cobranza de pensiones con avisos escalonados y respeto de datos (WF11), citas de pago en Google Calendar, lectura de facturas con IA, certificados en PDF con QR verificable y envío por Gmail.
- **Asistente de secretaría:** un bot de Telegram que responde con los documentos y datos del colegio (RAG).

> **¿Quieres probarlo?** Ve a [Cómo correrlo](#cómo-correrlo).

## Problema

En Ecuador hay unas **3.021 instituciones educativas particulares y 616 fiscomisionales** (datos abiertos del Ministerio de Educación). Con pocas excepciones, la atención a las familias, las admisiones y los certificados los lleva una secretaría de una o dos personas, con un WhatsApp, una hoja de cálculo y papel. El problema tiene dos causas:

1. **No tienen un área de TI.** La mayoría son instituciones pequeñas o medianas, sin presupuesto para un equipo de tecnología ni para un sistema a medida. Nadie puede automatizar lo repetitivo, así que todo depende de que la secretaría alcance a responder.
2. **Tienen recursos, pero la atención no es prioridad.** Otras sí podrían pagar tecnología, pero la invierten en notas o en plataformas académicas, no en la atención a la familia interesada. Se asume que la familia "esperará". En la práctica, una familia que pregunta y no recibe respuesta a tiempo **escribe al siguiente colegio de la lista**.

En temporada de matrículas, esto se nota en tres procesos que hoy se hacen a mano:

| Proceso | Qué pasa hoy | Qué se pierde |
|---|---|---|
| **Admisiones** | La secretaría responde las mismas preguntas cien veces. Nadie controla si el asesor llegó a llamar. Los documentos llegan incompletos o ilegibles y se piden una y otra vez por mensaje | Familias que se van con la competencia por falta de respuesta o de seguimiento |
| **Pagos de matrícula** | Las citas de pago se coordinan por mensaje y las facturas se transcriben a mano | Tiempo de colecturía y errores de registro |
| **Certificados** | Cada certificado se verifica, se arma y se entrega a mano, con fila. Quien lo recibe, por ejemplo una empresa, no tiene cómo confirmar rápido que es auténtico | Horas de secretaría y certificados que nadie puede verificar |

**El resultado:** la secretaría dedica su tiempo a perseguir papeles en vez de atender a las familias y revisar expedientes listos. Y el colegio pierde matrículas que ya tenía casi ganadas.

## Usuario

Quien adopta la solución es la **institución**: el rector o la administración, que necesita llenar cupos sin contratar más personal ni un equipo de TI. Quienes la usan a diario son:

| Usuario | Qué necesita | Qué le da La Secre | Canal |
|---|---|---|---|
| **Secretaría** (usuario principal) | Dejar de perseguir papeles y de responder lo mismo | Solo recibe expedientes completos para aprobar con un botón, certificados listos y un asistente que responde sus dudas | Telegram |
| **Familia interesada** (representante) | Información rápida, a cualquier hora, y saber exactamente qué le falta | Respuesta en segundos, con la información de su nivel, y aviso preciso de qué documento volver a enviar | WhatsApp |
| **Asesor de admisiones** | Saber a quién contactar y no perder a nadie | Asignación por turnos, aviso con botones (✅ contactado, 📅 agendar pago) y un asistente con costos, cupos y reglas | Telegram |
| **Coordinador de admisiones** | Que ninguna familia quede sin atender | Alerta si nadie la contactó en 24 h; la familia recibe recordatorios automáticos a los 2 y 4 días | Telegram |
| **Colecturía** | Registrar pagos sin transcribir a mano | Envía la foto de la factura y la IA la lee, encuentra a la familia y la registra; confirma pagos de certificados con un botón | Telegram |
| **Estudiante o representante** que pide un certificado | Recibirlo sin hacer fila | Formulario y PDF por correo en minutos | Formulario web y Gmail |
| **Empresa u otro tercero** | Confirmar que un certificado es auténtico | Escanea el QR y ve si es Válido, Revocado o No existe | Página web pública |

**A quién va dirigida:** instituciones **particulares y fiscomisionales**, pequeñas o medianas. Tienen admisiones competitivas, cobran matrícula y certificados, y no tienen un área de TI, o no la dedican a la atención a la familia. No necesitan instalar nada: usan WhatsApp, Telegram y Google, que ya conocen.

## Evidencia

### El problema existe

- **Los colegios particulares compiten por cada familia.** 38.731 estudiantes dejaron la educación privada en Ecuador entre 2024 y 2025, y más del 60% de los colegios particulares opera por debajo del 75% de su capacidad ([El Mercurio, sept. 2025](https://elmercurio.com.ec/?p=1212591), con datos del Ministerio de Educación y del estudio de Mattilda).
- **La respuesta tardía hace perder familias.** En un estudio de cliente incógnito de admisiones, el **44% de las consultas no recibió ninguna respuesta**. Las que sí, esperaron en promedio **14 horas** ([UPCEA 2025](https://upcea.edu/secret-shopper-2025/), educación superior en EE. UU.).
- **Las familias ya están en el canal.** Ecuador tiene 18 millones de conexiones móviles (98,8% de la población) y 15,2 millones de usuarios de internet ([DataReportal 2025](https://datareportal.com/reports/digital-2025-ecuador)). En América Latina, el 57% de los adultos ya habló con empresas por WhatsApp (Mobile Time y Blend, referencial).
- **Los certificados casi nunca se verifican.** Solo el 49% de los empleadores verifica la formación de los postulantes (HireRight, citado por [SHRM](https://shrm.org/topics-tools/tools/hr-answers/employer-verify-applicants-education), referencial).

### La solución funciona (probado con datos ficticios)

| Qué probamos | Resultado |
|---|---|
| Una familia escribe al WhatsApp de prueba | La Secre responde en segundos, registra el lead, lo asigna por turnos y el asesor recibe el aviso en Telegram |
| El asesor toca ✅ y luego 📅 Agendar pago | El lead pasa a `contactado`, se programan los recordatorios, se crea el evento en Google Calendar y la familia recibe la cita por WhatsApp |
| Colecturía envía una factura en PDF | La IA lee número, cliente y total, encuentra a la familia por nombre y registra USD 240 en `Pagos` |
| La familia envía una cédula ilegible | La IA la rechaza y explica qué volver a enviar (ejemplo real en `Documentos`) |
| Secretaría pregunta al asistente | Responde con los 17 documentos del colegio y los datos vivos del Sheet |
| Se emite un certificado y se escanea su QR | La página pública muestra Válido o Revocado |

El detalle de todas las cifras, con su fuente y nivel de confiabilidad, está en [docs/EVIDENCIA.md](docs/EVIDENCIA.md).

> **Pendiente (P5):** sumar un dato local (mentor o colegio real), por ejemplo cuántas consultas recibe un colegio de Quito en temporada y cuántas quedan sin respuesta.

## Arquitectura

Todo corre en **n8n Cloud** con nodos nativos y 15 workflows, sin servidores propios. Un solo **Google Sheet** es la base de datos y el contrato entre workflows; su pestaña `Config` permite que cada institución adapte la solución (nombre, costos por nivel, documentos, tiempos) sin tocar los workflows.

### Capas

| Capa | Qué usa | Para qué |
|---|---|---|
| **Canales** | WhatsApp Cloud API (familias), 2 bots de Telegram (equipo del colegio), formularios de n8n, página web pública | Donde ya están las personas: nadie instala nada |
| **Orquestación** | n8n Cloud: 15 workflows, dos de ellos son los únicos triggers de cada canal (WF0 y WF1b) | Reparte cada mensaje o clic al workflow que corresponde |
| **IA** | Google Gemini (Flash): extracción de datos, redacción, visión de documentos y facturas, notas de voz, RAG con embeddings | Filtra y redacta; nunca aprueba ni firma |
| **Datos** | Google Sheets (7 pestañas), Drive (documentos, base de conocimiento, PDF), Docs (plantilla), Calendar | Base de datos auditable por la secretaría, sin base de datos propia |
| **Salida** | WhatsApp, Telegram, Gmail, QuickChart (QR) | Respuestas, avisos, certificados |

### Diagrama general

```mermaid
flowchart LR
    subgraph Canales
        WA["WhatsApp<br/>familia"]
        TG1["Bot Telegram<br/>asesores y colecturía"]
        TG2["Bot asistente<br/>secretaría"]
        FD["Formulario<br/>documentos"]
        FC["Formulario<br/>certificado"]
        QR["Escaneo del QR<br/>empresa"]
    end

    subgraph M1["Módulo 1: Admisiones"]
        WF0["WF0 Router<br/>único WhatsApp Trigger"]
        WF1["WF1 Nuevo lead"]
        WF2["WF2 Vigilante<br/>cada minuto"]
        WF3["WF3 / WF3d<br/>Documentos"]
        WF3b["WF3b Decisión<br/>de secretaría"]
    end

    subgraph M2["Módulo 2: Pagos y certificados"]
        WF1b["WF1b Callbacks<br/>único Telegram Trigger"]
        WF10["WF10 Agendar pago"]
        WF8["WF8 Leer factura"]
        WF7["WF7 Estado de cuenta"]
        WF4["WF4 Certificado"]
        WF5["WF5 Verificación"]
    end

    WF6["WF6 Asistente RAG"]

    subgraph Servicios
        GEM["Gemini Flash"]
        GS[("Google Sheet<br/>7 pestañas")]
        DRV["Drive + Docs"]
        CAL["Google Calendar"]
        GM["Gmail"]
    end

    WA --> WF0
    WF0 -- "texto o voz" --> WF1
    WF0 -- "foto o PDF" --> WF3
    FD --> WF3
    WF1 -- "aviso con botones" --> TG1
    WF3 -- "expediente completo" --> WF3b
    WF2 -- "alerta y recordatorios" --> TG1
    WF2 -- "recordatorios" --> WA

    TG1 --> WF1b
    WF1b -- "contactado" --> GS
    WF1b -- "aprobar / corregir" --> WF3b
    WF1b -- "agendar" --> WF10
    WF1b -- "factura" --> WF8
    WF1b -- "confirmar pago" --> WF4
    WF8 --> WF7
    WF10 --> CAL
    FC --> WF4
    WF4 -- "PDF con QR" --> GM
    QR --> WF5

    TG2 --> WF6

    M1 -. "IA" .-> GEM
    M2 -. "IA" .-> GEM
    WF6 -. "IA" .-> GEM
    M1 -. "leen y escriben" .-> GS
    M2 -.-> GS
    WF6 -.-> GS
    WF6 -. "documentos" .-> DRV
    WF3 -. "archivos" .-> DRV
    WF4 -. "plantilla y PDF" .-> DRV
```

### Flujo principal: de la primera pregunta a la matrícula

```mermaid
sequenceDiagram
    actor F as Familia (WhatsApp)
    participant N as n8n (WF0, WF1, WF2, WF3)
    participant S as Google Sheet
    actor A as Asesor (Telegram)
    actor Sec as Secretaría (Telegram)

    F->>N: "Quiero información para 8vo"
    N->>S: Crea el lead y elige asesor por turnos
    N-->>F: Información del nivel en segundos y pide los datos que faltan
    N-->>A: Aviso con [✅ Ya lo contacté] y [📅 Agendar pago]
    alt Nadie la contacta en 24 h
        N-->>Sec: Alerta al coordinador
    end
    A->>N: ✅ Contactado
    N->>S: estado = contactado, programa recordatorios
    F->>N: Envía la cédula (foto)
    N->>N: Gemini revisa el documento
    N-->>F: "Está borrosa, envía otra" o avance del expediente
    N-->>Sec: Expediente completo [Aprobar] [Pedir corrección]
    Sec->>N: Aprobar
    N-->>F: Aviso por WhatsApp
    A->>N: 📅 Agendar pago
    N-->>F: Cita de pago (evento en Google Calendar)
```

### Workflows

| WF | Disparador | Qué hace | Responsable |
|---|---|---|---|
| WF0 Router | WhatsApp Trigger (el único) | Recibe cada mensaje (texto, voz, foto o PDF), busca el teléfono en `Leads` y lo reparte | P1 |
| WF1 Nuevo lead | Llamado por WF0 | Gemini extrae datos y redacta la respuesta con la información de `Config`, asigna por turnos y avisa al asesor con botones | P2 |
| WF1b Callbacks | Telegram Trigger (el único del bot del proyecto) | Recibe clics y mensajes y reparte: `contactado:` (WF1), `pago:` (WF4), `exp:` (WF3b), `agendar:` y respuestas `#AGENDAR` (WF10), fotos de facturas (WF8) | P2 |
| WF2 Vigilante | Schedule | Alerta de "sin contacto" al coordinador y recordatorios a la familia a los 2 y 4 días | P2 |
| WF3 Documentos | Formulario con archivos | Gemini con visión revisa cada documento; avisa qué falta o marca el expediente como completo | P3 |
| WF3d Documentos por WhatsApp | Llamado por WF0 (foto o PDF) | Identifica el documento enviado al chat, lo revisa y responde con el avance del expediente | P3 |
| WF3e Asistente para familias | Llamado por WF0 (pregunta de una familia) | Responde con los documentos públicos del RAG y solo los datos de esa familia; botón para contactar con un especialista | P3 |
| WF3b Decisión de secretaría | Llamado por WF1b (`exp:`) | Aprobar o pedir corrección del expediente; avisa a la familia | P3 |
| WF3c Resumen diario | Schedule 08:00 (inactivo) | Resumen de leads por estado a secretaría | P3 |
| WF4 Certificado | Formulario y WF1b (`pago:`) | Verifica el pago, arma el PDF con QR desde la plantilla, guarda el hash y lo envía por Gmail | P4 |
| WF5 Verificación | Webhook GET `/verificar?id=<uuid>` | Página pública: Válido, Revocado o No existe | P1 |
| WF6 Asistente de secretaría | Telegram Trigger (bot propio) | RAG interno: responde con los documentos de Drive y los datos del Sheet ([docs/RAG.md](docs/RAG.md)) | P1 |
| WF7 Estado de cuenta | Llamado por WF8 u otro workflow, manual o lunes 09:00 | Estado de cuenta por WhatsApp (total, pagado y saldo) o agradecimiento si ya pagó; resumen a secretaría | P3 |
| WF8 Leer factura | Llamado por WF1b (foto o PDF) | Gemini lee la factura, encuentra a la familia y registra el pago en `Pagos` | Equipo |
| WF10 Agendar pago | Llamado por WF1b (`agendar:`) | Gemini interpreta la fecha, crea el evento en Google Calendar y avisa a la familia | Equipo |
| WF11 Cobranza de pensiones | Schedule 08:00 y webhook de demo | Recordatorios antes del vencimiento (evento en Google Calendar), avisos de atraso por WhatsApp, oferta de convenio con pagaré y lista para revisión de buró solo con consentimiento; resumen a colecturía por Telegram ([docs/COBRANZA.md](docs/COBRANZA.md)) | P2 |

### Datos (Google Sheet)

| Pestaña | Contenido |
|---|---|
| `Config` | Datos de la institución, información por nivel, documentos requeridos, tiempos de alerta y recordatorio, modo demo |
| `Asesores` | Asesores, su `chat_id` de Telegram y el último turno asignado |
| `Leads` | Familias interesadas, estado (`nuevo` → `asignado` → `contactado` → `documentos` → `completo` → `matriculado`, o `sin_respuesta` / `perdido`) y fechas |
| `Documentos` | Cada documento recibido, si es legible, la observación de la IA y si secretaría lo revisó |
| `Estudiantes`, `Pagos`, `Certificados` | Datos para certificados, pagos registrados y certificados emitidos con su hash y estado |

Columnas y valores en [data/README.md](data/README.md). Nadie cambia columnas sin avisar al grupo.

### Decisiones clave

- **Un solo trigger por canal.** Una app de Meta y un bot de Telegram tienen una sola URL de webhook cada uno, así que WF0 (WhatsApp) y WF1b (Telegram) reciben todo y reparten al resto. El asistente usa un segundo bot para no interferir.
- **Sin nodos Wait largos.** Los recordatorios se programan en la columna `proximo_recordatorio`, que revisa WF2, para que nada se pierda si n8n se reinicia.
- **Configurable sin programar.** Costos, documentos y tiempos viven en `Config` y en los Google Docs de la base de conocimiento; cambiar de institución no requiere tocar workflows.
- **Modo demo.** Con `modo_demo = sí` en `Config`, 1 hora equivale a 1 minuto y 1 día a 2 minutos.
- **Seguridad del QR.** El QR solo lleva la URL con el UUID, nunca datos personales. Se guarda el hash SHA-256 del PDF para detectar alteraciones, y una revocación se ve al instante.
- **La IA filtra, no decide.** Gemini descarta lo incompleto o ilegible y redacta; la aprobación, la firma y los cupos siguen siendo de la institución.
- **Acceso restringido.** El asistente y el registro de facturas solo responden a los `chat_id` del equipo (`Asesores` y coordinador).
- **Solo datos ficticios.** La capa gratuita de Gemini puede usar lo que se le envía.

## Cómo correrlo

La demo está **desplegada en n8n Cloud** (`https://cubedesu.app.n8n.cloud`) y funciona con datos ficticios. Hay dos formas de verla: usar la instancia del equipo o montarla en una instancia propia.

### Opción A: probar la demo desplegada (2 minutos)

| Qué probar | Cómo | Qué pasa |
|---|---|---|
| **Verificación de un certificado** (sin cuenta) | Abrir [verificar?id=57a33e7d-…](https://cubedesu.app.n8n.cloud/webhook/verificar?id=57a33e7d-b561-402d-8b8b-cd5a14290251) | Página pública "Certificado válido" (WF5). Con un id inexistente muestra "No existe" |
| **Formulario de documentos** | Abrir [form/documentos](https://cubedesu.app.n8n.cloud/form/documentos) y subir fotos de prueba | Gemini revisa cada documento y responde qué falta (WF3) |
| **Familia que escribe por WhatsApp** | Escribir al número de prueba de Meta **+1 555 166 8938** un mensaje completo, por ejemplo: *"Hola, soy Ana Pérez, quiero inscribir a mi hijo Juan en 8vo, vivimos en Cumbayá"* | Se crea el lead, se asigna un asesor y el aviso llega al bot de Telegram del equipo (WF0 → WF1). Meta solo permite **responder** por WhatsApp a los números verificados de la app (ver [docs/CREDENCIALES.md](docs/CREDENCIALES.md)) |
| **Botones del asesor** | En el bot del proyecto (Telegram), tocar ✅ *Ya lo contacté* y 📅 *Agendar pago* | El lead pasa a `contactado` y se crea la cita en Google Calendar (WF1b → WF10) |
| **Factura por Telegram** | Enviar al bot del proyecto el PDF [data/pruebas/factura_demo_001-001-000000902.pdf](data/pruebas/factura_demo_001-001-000000902.pdf) (solo desde un `chat_id` del equipo) | Gemini lee la factura, encuentra a la familia y registra el pago (WF8) |
| **Asistente de secretaría** | Escribir a **@Asis_Secretaria_bot** (solo `chat_id` autorizados), por ejemplo *"¿Cuánto es la pensión de 9no?"* | Responde con los documentos del colegio y los datos del Sheet (WF6) |
| **Cobranza de pensiones** | En n8n, abrir *WF11 Cobranza de pensiones* y ejecutar el trigger *Ejecutar ahora (demo)* | Recordatorios con evento en Calendar, avisos de atraso y resumen a colecturía por Telegram |

> **Modo demo:** con `Config.modo_demo = sí`, 1 hora equivale a 1 minuto y 1 día a 2 minutos. WF2 Vigilante se activa 30 minutos antes de la demo.

### Opción B: montarlo en otra instancia de n8n (unos 30 minutos)

1. **Requisitos:** una instancia de n8n (Cloud o self-hosted), una cuenta de Google, una app de Meta con WhatsApp Cloud API (número de prueba), dos bots de Telegram creados con @BotFather y una clave de Google AI Studio (Gemini).
2. **Variables:** copiar [`.env.example`](.env.example) a `.env` y completarlo como guía. Los secretos **no** van en el repo: se cargan como credenciales de n8n.
3. **Credenciales en n8n:** crear `Google Sheets account`, `Google Drive account`, `Google Docs account`, `Gmail account`, `Google Calendar account` (OAuth2 con la misma cuenta de Google), `WhatsApp account` (token del usuario del sistema), `WhatsApp OAuth API` (para el trigger de WF0), `Telegram account` (bot del proyecto), `Telegram RAG` (bot del asistente) y `Google Gemini(PaLM) Api account`. Detalle en [docs/CREDENCIALES.md](docs/CREDENCIALES.md).
4. **Datos:** crear el Google Sheet con las pestañas y columnas de [data/README.md](data/README.md) y cargar los datos ficticios. Crear en Drive las carpetas `Documentos_Aspirantes` y `Conocimiento_RAG`, y subir a esta última los documentos de [`data/conocimiento/`](data/conocimiento) y [`data/rag/`](data/rag) como Google Docs.
5. **Importar los workflows:** en n8n, *Workflows → Import from File* con cada JSON de [`n8n/`](n8n). Reemplazar en los nodos el ID del Sheet, de las carpetas de Drive y el Phone Number ID de WhatsApp, y elegir las credenciales del paso 3.
6. **Activar en este orden:** primero los subworkflows (WF1, WF3b, WF3d, WF4, WF7, WF8, WF10), después los que reciben eventos (WF0, WF1b, WF3, WF5, WF6) y al final los programados (WF2, WF11), solo cuando se necesiten.
7. **Conectar los canales:** en Meta, apuntar el webhook de WhatsApp a la URL del trigger de WF0 y suscribir la app a la cuenta de WhatsApp. En Telegram, cada asesor toca *Iniciar* en el bot y su `chat_id` se carga en la pestaña `Asesores`. Enviar `/actualizar` al asistente para cargar su índice.
8. **Probar:** escribir al número de WhatsApp desde un celular verificado y seguir la tabla de la opción A.

## Estructura del repositorio

| Ruta | Qué hay |
|---|---|
| `n8n/` | Workflows exportados de n8n (JSON, listos para *Import from File*) |
| `docs/` | Credenciales y cuentas ([CREDENCIALES.md](docs/CREDENCIALES.md)), términos y condiciones ([TERMINOS.md](docs/TERMINOS.md)), política de privacidad ([PRIVACIDAD.md](docs/PRIVACIDAD.md)), guía de WF3 ([P3.md](docs/P3.md)), términos de cobranza y protección de datos ([COBRANZA.md](docs/COBRANZA.md)), alertas de pago ([WF7_pagos.md](docs/WF7_pagos.md)) |
| `pitch/` | PDF del pitch ([La-Secre-pitch.pdf](pitch/La-Secre-pitch.pdf)) y los scripts que generan las escenas del video, la música y el PDF |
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
