# Política de privacidad: Secretaría sin filas (prototipo)

Última actualización: 28 de noviembre de 2026 (se agregó el buró de crédito, sección 6).

"Secretaría sin filas" (también llamado "La Secre") es un **prototipo académico** creado por el equipo HaDeMaSe para el n8n Hackathon Quito (Track 3). Automatiza la atención a familias interesadas en matricularse en una unidad educativa, la revisión de documentos, los pagos y la emisión de certificados verificables. La app de Meta asociada es **AdmisionesHademase**.

Esta política se complementa con los [términos y condiciones](TERMINOS.md).

## 1. Aviso de uso académico

Este prototipo **no debe recibir datos personales reales**. Funciona con datos ficticios creados por el equipo para la demostración, y la institución que aparece en él es inventada.

Para recordarlo, se muestra un aviso en cada punto donde se piden datos:

- El mensaje de WhatsApp que pide los datos faltantes (WF1).
- El formulario de documentos de admisión (WF3).
- El formulario de solicitud de certificado (WF4).

Quien quiera probarlo debe usar nombres, cédulas, teléfonos, correos, comprobantes y documentos inventados. **No se deben enviar datos ni documentos de menores de edad.**

## 2. Responsable

El responsable del prototipo es el equipo HaDeMaSe, como proyecto académico sin fines comerciales. Contacto: *issues* del repositorio <https://github.com/AdrianMP16/edutech26-t3-HaDeMaSe/issues>.

## 3. Qué datos puede recibir el sistema

Si alguien usa el prototipo, el sistema puede recibir:

- **Por WhatsApp:** número de teléfono, nombre del perfil, texto de los mensajes, notas de voz y fotos o PDF que se envíen.
- **Datos que la persona decida escribir:** nombre del representante, nombre del estudiante, curso de interés y sector.
- **Formulario de documentos:** correo, celular, nombres y números de cédula, fotos de cédulas, certificado de promoción y foto del estudiante.
- **Formulario de certificado:** cédula del estudiante, correo, número y foto del comprobante de pago.
- **Buró de crédito (solo con autorización expresa):** cédula del representante, si autorizó la consulta y cuándo, y el **puntaje** de buró. En la demo los puntajes son ficticios. Ver la sección 6.
- **Telegram (uso interno del equipo):** identificador de chat y mensajes de quienes hacen de asesores, secretaría o colecturía en la demo, y fotos de facturas de prueba.

## 4. Para qué se usan

Solo para que la demostración funcione:

- Responder la consulta con la información (ficticia) de la institución.
- Asignar la consulta a un asesor y avisarle por Telegram.
- Enviar recordatorios, revisar si los documentos están completos y legibles, y agendar citas de pago.
- Leer comprobantes y facturas de prueba, y emitir y verificar certificados de demostración.
- Con autorización del representante, calcular beneficios de pago (descuentos o más plazo) según su puntaje de buró. Ver la sección 6.

No vendemos ni compartimos estos datos con fines comerciales, no los usamos para publicidad y no tomamos con ellos decisiones que tengan efectos reales sobre nadie.

## 5. Base para tratarlos

El sistema solo trata lo que la persona decide enviar al usar la demo, después de ver el aviso de uso académico. Usar el prototipo implica aceptar esta política y los términos. Como el prototipo está pensado solo para datos ficticios, no se busca obtener ni conservar datos personales reales.

## 6. Buró de crédito

El prototipo demuestra cómo un colegio podría usar el puntaje de buró de crédito del representante **solo para darle mejores condiciones de pago**: descuento en la matrícula, descuento en las pensiones o más días de plazo para pagar cada pensión.

- **Qué datos:** la cédula del representante, si autorizó la consulta y en qué fecha, el puntaje de buró y la fecha de la consulta. **No se guarda el reporte completo** (deudas, entidades, historial), solo el puntaje.
- **Base para tratarlos:** el **consentimiento expreso, libre e informado** del representante, con una casilla propia y opcional en el formulario de documentos, que no hace falta marcar para enviar el expediente. Sin esa autorización no se consulta ni se guarda nada, y se cobran los valores normales.
- **Para qué no se usan:** el puntaje nunca se usa para negar la admisión, un cupo, una beca ni un servicio, ni para subir valores o acortar plazos. Tampoco se comparte con docentes, asesores de admisiones ni otras familias.
- **Quién lo ve:** solo secretaría y colecturía. Se guarda en una pestaña aparte (`Buro`) de la hoja de datos, y los mensajes a la familia solo muestran el beneficio, nunca el puntaje.
- **Cuánto tiempo:** mientras dure el año lectivo de la autorización, o hasta que el representante la retire. Al retirarla, el puntaje se elimina y se dejan de aplicar los beneficios.
- **Derechos:** el representante puede pedir ver su puntaje registrado, corregirlo o eliminarlo, como se explica en la sección 10.
- **En la demo:** los puntajes son **ficticios**. El prototipo no se conecta a ningún buró de crédito real. **No envíes tu reporte de buró ni datos crediticios reales.**

Una institución real que quiera usar esta función, además de lo anterior, tendría que consultar el buró por medio de una entidad autorizada en el Ecuador, con la autorización por escrito del titular, y revisar el tratamiento de datos crediticios con un abogado.

## 7. Dónde se procesan

Los datos se procesan en los servicios que usa el prototipo: WhatsApp Business Platform (Meta), Telegram, n8n Cloud, Google Sheets, Google Drive, Google Docs, Gmail, Google Calendar y Google Gemini. Algunos de estos servicios guardan la información en servidores fuera del Ecuador. Cada uno aplica su propia política de privacidad.

## 8. Cuánto tiempo se guardan

- Los datos de la demostración se eliminan al terminar el hackathon.
- Si llega algún dato real por error, el equipo lo borra en cuanto lo detecta o cuando la persona lo pide.

## 9. Seguridad

El acceso a la hoja de datos, a Drive y a los workflows está limitado al equipo. El QR de los certificados solo lleva un código aleatorio, nunca datos personales. Aun así, al ser un prototipo, no ofrece las garantías de seguridad de un sistema en producción; por eso no se deben enviar datos reales.

## 10. Tus derechos

Puedes pedir en cualquier momento que accedamos, corrijamos o **eliminemos** cualquier dato tuyo que haya llegado al sistema, o que dejemos de usarlo. Para hacerlo, abre un *issue* en <https://github.com/AdrianMP16/edutech26-t3-HaDeMaSe/issues>. **No escribas tus datos personales en el issue**: los issues son públicos. Basta con decir que quieres que borremos tus datos y el equipo te contactará.

## 11. Si una institución real lo adopta

Este prototipo no está pensado para datos reales. Una institución que quiera usarlo con familias reales debe tener su propia política de privacidad, pedir el consentimiento correspondiente (en especial para datos de menores) y cumplir la Ley Orgánica de Protección de Datos Personales del Ecuador.

## 12. Cambios

El equipo puede actualizar esta política. La versión vigente es la publicada en este repositorio.
