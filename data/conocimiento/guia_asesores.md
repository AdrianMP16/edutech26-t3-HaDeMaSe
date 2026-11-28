# Guía rápida para asesores y secretaría (demo)

> Cómo funciona el sistema "Secretaría sin filas" en el día a día.

## Estados de un lead

| Estado | Qué significa | Qué hacer |
|---|---|---|
| `nuevo` | La familia escribió y todavía no tiene asesor | Nada: el sistema lo asigna solo, por turnos |
| `asignado` | Tiene asesor, pero nadie la contactó | Llamar o escribir en menos de 24 horas y tocar **[Ya lo contacté]** en Telegram |
| `contactado` | El asesor ya habló con la familia | Acompañar la entrega de documentos |
| `sin_respuesta` | La familia no respondió a los recordatorios | Intentar una última llamada; si no responde, marcar `perdido` |
| `documentos` | La familia está subiendo documentos | Revisar qué falta en el expediente |
| `completo` | Expediente al 100% | Secretaría lo revisa y lo aprueba |
| `matriculado` | Pagó la matrícula | Ninguna |
| `perdido` | Se fue a otro colegio o desistió | Ninguna |

## Avisos que llegan por Telegram

- **Asignación nueva:** trae el nombre del representante, del estudiante y el curso, con el botón **[Ya lo contacté]**. Tocarlo cambia el estado a `contactado` y programa los recordatorios.
- **📩 Mensaje de una familia:** cuando una familia que ya tiene sus datos completos vuelve a escribir (por ejemplo, para preguntar algo o corregir un dato), el mensaje llega al asesor asignado. Responder a la familia por WhatsApp o por llamada.
- **⚠️ Nadie lo contactó:** le llega al coordinador si un lead pasa el tiempo límite en `asignado`.
- **Expediente completo:** le llega a secretaría con los botones **✅ Aprobar** y **❌ Pedir corrección**.

## Recordatorios automáticos

Si la familia no responde, el sistema le manda recordatorios por WhatsApp a los 2 y a los 4 días. Si la familia escribe, los recordatorios se cortan solos.

## Lo que el asesor no debe hacer

- No confirmar cupos: los confirma secretaría después de la evaluación.
- No prometer becas ni descuentos que no estén en "Costos y formas de pago".
- No pedir documentos por correo personal: siempre por WhatsApp del colegio o por el formulario.

## Si algo falla

- Si el bot no responde a una familia, avisar al equipo de soporte con el número y la hora.
- Si un documento fue rechazado por error, secretaría puede aprobarlo con el botón de Telegram.
