# WF7 Alertas de pago de matrícula (P3)

Cuando la familia ya terminó la conversación de admisión por WhatsApp y el estudiante quedó **matriculado**, WF7 le manda al representante su **estado de cuenta de la matrícula**: total a pagar, lo abonado, lo que está en revisión y el saldo. Si ya pagó todo, le llega un mensaje de **agradecimiento**. Secretaría recibe un resumen por Telegram.

| | |
|---|---|
| ID en n8n | `t1gh1EM0BroQTQmX` |
| Archivo | [`n8n/WF7_Alertas_pago_matricula.json`](../n8n/WF7_Alertas_pago_matricula.json) |
| Código y pruebas | [`n8n/wf7-codigo/`](../n8n/wf7-codigo/): `node n8n/wf7-codigo/test.js` (7 pruebas) |
| Regenerar el JSON | `python n8n/wf7-codigo/exportar.py` |

## Cómo se dispara

| Disparador | Para qué |
|---|---|
| **Enviar alertas ahora** (manual) | Mandar todas las alertas en la demo |
| **Cada lunes 09:00** (hora de Ecuador) | Recordatorio semanal. Solo corre si el workflow está **publicado** |
| **Llamado desde otro workflow** | Avisar a una sola familia. Recibe `telefono` o `cedula`, p. ej. desde WF1b cuando el lead pasa a `matriculado`, o desde WF0 cuando la familia pregunta "¿cuánto debo?" |

## Flujo

```mermaid
flowchart LR
    T["Manual · Lunes 09:00 ·<br/>otro workflow"] --> A["Ajustes:<br/>costos por nivel"]
    A --> S["Sheet: Config, Estudiantes,<br/>Pagos, Leads, Documentos"]
    S --> E["Estado de cuenta<br/>por estudiante matriculado"]
    E --> W{"¿Tiene WhatsApp?"}
    W -- sí --> P{"¿Saldo = 0?"}
    P -- sí --> G["WhatsApp: 🎉 gracias por pagar"]
    P -- no --> C["WhatsApp: 🧾 estado de cuenta"]
    E --> R["Telegram a secretaría:<br/>pagados, por cobrar, sin WhatsApp"]
```

## Qué calcula

- **Total de la matrícula** según el curso del estudiante, con la tabla de [costos y pagos](../data/conocimiento/costos_y_pagos.md): Inicial USD 180 · EGB 1ro–7mo USD 200 · EGB 8vo–10mo USD 220 · BGU USD 240. Se cambia en el nodo **Ajustes** (`costos_matricula`).
- **Abonado**: suma de los pagos de `Pagos` de esa cédula cuyo `concepto` dice "matrícula" y están `confirmado = sí`. Los pagos de certificados no cuentan.
- **En revisión**: pagos de matrícula todavía no confirmados por colecturía. Se muestran aparte y **no** se restan del saldo.
- **Saldo** = total − abonado (nunca negativo). Si es 0, se manda el agradecimiento.
- Montos en cualquier formato: `100`, `20,50`, `$ 1.250,00`, `USD 240.00`.

## El mensaje

> 🧾 *Estado de cuenta · Matrícula 2027-2028*
> Unidad Educativa Horizonte
> N.º EC-0012-202611281035 · Emitido el 28/11/2026 10:35
>
> 👤 Estudiante: Juan Carlos Pérez López (••••••0012)
> 🎓 Curso: 8vo EGB
>
> 💵 Total de la matrícula: USD 220.00
> ✅ Abonado: USD 100.00
> 🔎 En revisión: USD 20.50
> ❗ *Saldo pendiente: USD 120.00*
> 🟩🟩⬜⬜⬜ 45% pagado
>
> Pagos confirmados:
> • 05/11/2026 · Comp. A1 · USD 100.00 ✔️
>
> En revisión por colecturía:
> • 20/11/2026 · Comp. A2 · USD 20.50 🔎
>
> 📅 Fecha límite: 15/01/2027
> 💳 Puedes pagar por transferencia o depósito… o tarjeta en colecturía.
> Los pagos se confirman con el número de comprobante. Si ya pagaste, escríbenos aquí el número de comprobante.

Además de lo pedido lleva, como una factura: número de estado de cuenta, **fecha y hora de emisión** (hora de Ecuador), cédula enmascarada, curso, periodo, detalle de cada pago (fecha, comprobante y monto), avance en %, fecha límite y formas de pago.

Si el saldo es 0:

> 🎉 *¡Gracias por pagar la matrícula!* … ✅ Pagado: USD 240.00 · 🟩🟩🟩🟩🟩 100% … El cupo de María José para 2027-2028 está asegurado. ¡Bienvenidos! 🙌

## A quién le llega

Solo a estudiantes con `Estudiantes.estado = matriculado`. Como `Estudiantes` no guarda el teléfono del representante, WF7 lo busca así, en orden:

1. Una columna `telefono_representante` en `Estudiantes`, si el equipo la agrega.
2. La cédula del estudiante que WF3 verificó en `Documentos` (*"Cédula 1750000012 verificada."*): el `lead_id` de esa fila es el teléfono.
3. El nombre del estudiante en `Leads` (sin tildes, al menos 2 nombres o apellidos iguales).

Quien no tenga WhatsApp aparece en el resumen de Telegram como **"Sin WhatsApp del representante"**, con su saldo, para que secretaría lo llame.

## Para la demo

En `Pagos` hoy solo hay pagos de certificados. Para ver los dos mensajes, agreguen filas de matrícula con datos ficticios, por ejemplo:

| comprobante | cedula | monto | concepto | fecha | confirmado |
|---|---|---|---|---|---|
| M001 | *(cédula de un estudiante matriculado)* | 100 | Matrícula 2027-2028 | 2026-11-05 | sí |
| M002 | *(otra cédula)* | 240 | Matrícula 2027-2028 | 2026-11-10 | sí |

y que ese estudiante tenga el teléfono del celular de prueba (por `Leads` o por `telefono_representante`). Luego, en n8n, **Execute workflow** sobre *Enviar alertas ahora*.

**Ventana de 24 horas de WhatsApp:** con el número de prueba, un mensaje que inicia la empresa solo llega si la familia escribió en las últimas 24 horas. Por eso encaja "después de la conversación" de WhatsApp. En producción, el recordatorio semanal necesita una plantilla aprobada por Meta.

## Estado

- [x] Creado en n8n y probado con datos simulados (saldo pendiente, pagado, sin WhatsApp y resumen)
- [x] 7 pruebas automáticas
- [x] **Publicado** el 28/11/2026: el envío automático corre cada lunes a las 09:00 (hora de Ecuador). Cada lunes gasta pocas ejecuciones (1 + los mensajes). Para pausarlo, *Unpublish* en n8n
- [ ] Datos de matrícula en `Pagos` para la demo
- [ ] Opcional: que WF1b o WF0 lo llamen con `telefono` cuando un lead pasa a `matriculado`
