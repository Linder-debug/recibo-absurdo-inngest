# El recibo absurdo

Un botón pide un recibo ficticio. Para entregarlo, la demo lo redactará, lo dibujará, esperará un visto bueno, lo programará y medirá si le gustó a su destinatario simulado. Todo eso para mostrar algo que podía salir en una sola pantalla. Es un ejercicio para el [build-a-thon 12 Days of Workflows](https://www.inngest.com/12-days-of-workflows#submit), basado en los [ejemplos de Inngest](https://github.com/inngest/12-days-of-workflows).

**Estado actual** · Días 1–3 probados en local. Días 4–12 pendientes. Sin despliegue.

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

## Ejecutar el primer bloque

Usa Node 22 o superior. En la raíz ejecuta en una terminal

```sh
npm install
npm test
npm run dev
```

En otra terminal inicia el servidor local de Inngest

```sh
npx inngest-cli@1.57.0 dev --no-discovery -u http://127.0.0.1:3000/api/inngest
```

Cuando aparezca recibo-absurdo en http://127.0.0.1:8288, ejecuta `npm run integration` en una tercera terminal.

Abre http://127.0.0.1:3000 y prueba los tres botones.

Los errores de atasco y monto negativo son intencionales.

El primer y tercer escenario deben registrar una sola redacción y dos intentos de dibujo con el mismo identificador de redacción. En el tercero el dibujo tiene su propia ejecución.

El segundo termina en Failed con un único intento de validación y un aviso de onFailure.

El servidor local recuerda hasta 100 recibos en memoria y los olvida al reiniciar. Inngest conserva las ejecuciones según la retención del entorno. No se necesita base de datos para estas pruebas.

## Alcance del bloque

La carpeta public contiene la página estática y api contiene las funciones Node.

Fuera de localhost la interfaz solo confirma el envío y muestra el ID del evento. El resultado se consulta en Inngest.

Para un despliegue posterior se requiere configurar Inngest Cloud y sincronizar /api/inngest.

No publiques el modo de desarrollo ni el servidor local.