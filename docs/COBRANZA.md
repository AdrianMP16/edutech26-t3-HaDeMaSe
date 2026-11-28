# Cobranza de pensiones: términos y protección de datos

> **Prototipo con datos ficticios.** Estos términos son de la institución de demo "Unidad Educativa Horizonte (demo)" y sirven para mostrar cómo WF11 aplica reglas de cobranza respetuosas. **No son asesoría legal.** Una institución real debe revisarlos con su asesor jurídico antes de usarlos.

Las mismas reglas están en los [términos y condiciones](TERMINOS.md#52-cobranza-de-pensiones-y-reporte-por-deuda-vencida) (sección 5.2) y en la [política de privacidad](PRIVACIDAD.md#62-cobranza-de-pensiones-y-reporte-de-deudas-vencidas) (sección 6.2).

## Términos de pago

- La pensión se paga en 10 cuotas mensuales, de septiembre a junio, **hasta el día 10 de cada mes**. Los valores por grado están en "Pensiones y valores por grado 2027-2028".
- Después del día 10 se aplica un **recargo de USD 5** por mes atrasado, igual que en "Costos y formas de pago 2027-2028".
- Los pagos solo se hacen en la cuenta del colegio o en colecturía. El colegio **nunca** pide pagos a cuentas personales ni por llamadas.

## Niveles de aviso

| Nivel | Cuándo | Qué recibe el representante | Quién actúa |
|---|---|---|---|
| **Recordatorio** | Antes del vencimiento (desde 15 días antes) | Mensaje amable con el monto y la fecha límite. Evento en el calendario de colecturía | Automático |
| **Aviso de atraso** | 1 a 30 días de atraso | Aviso del saldo pendiente con el recargo y las formas de pago | Automático |
| **Aviso formal y convenio** | 31 a 60 días de atraso | Aviso formal y **oferta voluntaria de un convenio de pago** en cuotas, que puede respaldarse con un pagaré | Colecturía confirma el convenio con la familia |
| **Revisión para buró de crédito** | Más de 60 días de atraso | Notificación previa: el caso pasa a revisión de administración | **Administración decide**; nunca es automático |

Los casos con estado `convenio` siguen el calendario del convenio y no reciben avisos de atraso.

## Pagaré y convenio de pago

- El pagaré **solo se firma de forma voluntaria**, como parte de un convenio de pago acordado con el representante. No es un requisito para seguir estudiando.
- El convenio indica las cuotas, las fechas y el total. Colecturía registra en la pestaña `Pensiones` si el pagaré está `firmado`.

## Buró de crédito

- **WF11 no reporta a ningún buró.** Solo marca los casos de más de 60 días para que administración los revise.
- Un caso solo puede considerarse para reporte si:
  1. el representante dio su **consentimiento expreso** en el contrato de matrícula (`consentimiento_buro = sí`);
  2. recibió una **notificación previa** con el monto y el plazo para pagar o reclamar;
  3. tuvo la oportunidad de **pagar, firmar un convenio o impugnar** la deuda.
- Sin consentimiento, el caso se gestiona solo con convenio de pago y contacto directo.

## Protección de datos personales

Se aplica la Ley Orgánica de Protección de Datos Personales del Ecuador:

- **Solo el representante registrado** recibe mensajes sobre pagos, en el teléfono que consta en la matrícula. Nunca se escribe a números no registrados ni a terceros.
- **Nunca se contacta al estudiante** por temas de deuda, y la deuda no se menciona frente a otros estudiantes.
- **Datos mínimos:** los mensajes llevan el nombre del estudiante, el mes, el monto y la fecha. La cédula se muestra enmascarada (solo los últimos 4 dígitos).
- El colegio **no condiciona el derecho a la educación al pago**: no retiene calificaciones ni certificados ni impide la asistencia como forma de presión.
- El representante puede pedir acceso, corrección o eliminación de sus datos en secretaría.
- Los datos de cobranza solo los ven colecturía y administración.

## Cómo lo aplica WF11

1. **Todos los días a las 08:00** (y con un webhook para la demo) lee la pestaña `Pensiones` y calcula los días de atraso de cada cuota pendiente.
2. Para cada cuota que vence pronto crea un **evento en Google Calendar** el día del vencimiento, como recordatorio para colecturía.
3. Envía el aviso del nivel que corresponde por **WhatsApp al representante registrado**, una sola vez por nivel (`nivel_aviso` y `ultimo_aviso` evitan repetir).
4. Manda a colecturía un **resumen por Telegram**: recordatorios, atrasos, convenios por ofrecer y casos para revisión de buró (solo los que tienen consentimiento).
5. Nunca envía a números que no estén registrados como representante y nunca reporta a un buró por sí solo.
