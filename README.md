# El recibo absurdo

Un botón pide un recibo ficticio. Para entregarlo, la demo lo redactará, lo dibujará, esperará un visto bueno, lo programará y medirá si le gustó a su destinatario simulado. Todo eso para mostrar algo que podía salir en una sola pantalla. Es un ejercicio para el [build-a-thon 12 Days of Workflows](https://www.inngest.com/12-days-of-workflows#submit), basado en los [ejemplos de Inngest](https://github.com/inngest/12-days-of-workflows).

**Estado:** base de trabajo. El flujo todavía no está implementado, desplegado ni enviado al concurso.

**URL de la demo:** `PENDIENTE_URL_PUBLICA`

## Mapa de los doce patrones

| Día | Patrón | En la demo | Resultado que habrá que probar |
| --- | --- | --- | --- |
| 01 | Pasos durables | Separar redacción, render y entrega con `step.run()` | Si falla el render, no se vuelve a redactar el recibo |
| 02 | Fallo definitivo | Validar antes de procesar; `NonRetriableError` y `onFailure` | Un monto simulado inválido se rechaza sin reintentos; queda un aviso en el registro de la demo |
| 03 | Invocación | Llamar a una función de render con `step.invoke()` | El render tiene sus reintentos sin repetir la redacción |
| 04 | Espera de evento | Esperar aprobación correlacionada con el ID del recibo | Un visto bueno de otro recibo no desbloquea el actual |
| 05 | Espera y cancelación | Programar con `step.sleepUntil()` y cancelar con `cancelOn` | Un recibo cancelado antes de la hora no llega |
| 06 | Concurrencia por clave | Limitar tareas por cuenta ficticia y en total | Una ráfaga de una cuenta no ocupa todos los cupos |
| 07 | Límite de inicio | Espaciar llamadas al render simulado con `throttle` | Una ráfaga se encola sin saturar el render |
| 08 | Debounce | Regenerar la vista previa solo después de una pausa | Ocho ediciones rápidas producen una sola vista previa |
| 09 | Fan-out | Crear un evento por destino simulado | Si falla un destino, los demás no reciben una segunda entrega |
| 10 | Prioridad | Dar preferencia a las entregas urgentes aún en cola | La urgente adelanta a las en cola sin cortar las activas |
| 11 | Lotes | Escribir eventos de apertura juntos con `batchEvents`, en otra función | 120 eventos se guardan como 50 + 50 + 20, en tres escrituras |
| 12 | Evaluación | Comparar dos tonos de recibo y atribuir la reacción al texto que lo generó | Cada resultado se guarda con su variante; la comparación se verifica en Inngest Cloud |

## Organización inicial

- `patrones.json`: contrato de los doce pasos y estado actual de cada uno.
- `pruebas.test.mjs`: prueba del contrato; aún no valida una integración con Inngest.
- `.gitignore`: excluye dependencias, resultados y archivos de entorno.

Cuando se implemente, separar `src/workflows/` (orquestación, render, entrega, métricas y evaluación) de `src/simuladores/` (servicios falsos) y `test/` (escenarios de principio a fin). El proceso de métricas por lotes va separado de las funciones que usan prioridad, cancelación o debounce.

## Probar la base

Con Node.js 22 o superior, desde la carpeta clonada:

```sh
node --test pruebas.test.mjs
```

La prueba no llama a servicios externos y no requiere credenciales. Para practicar los escenarios con Inngest antes de implementarlos aquí, sigue el README del [repositorio del curso](https://github.com/inngest/12-days-of-workflows).

## Antes de entregar

1. Implementar los doce patrones y probar al menos un caso de fallo o cambio de estado de cada uno.
2. Desplegar la demo y confirmar que funciona sin la sesión del autor. Reemplazar `PENDIENTE_URL_PUBLICA` por la URL verificada.
3. En el formulario, enlazar esa URL y este repositorio y explicar en pocas líneas por qué la demo es rara y cómo funciona.

Usar solo datos, cuentas y destinatarios simulados. No cargar recibos reales, datos financieros, direcciones de correo, claves ni archivos `.env`. La demo no debe enviar correos reales ni mover dinero.
