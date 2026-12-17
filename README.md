# El recibo absurdo

**Doce patrones de Inngest para hacer algo que podría resolverse con un solo botón.**

El recibo absurdo es una demo donde un botón debería mostrar un recibo ficticio en pantalla y ya. En vez de eso lo redacta, lo dibuja, espera un visto bueno, lo programa, lo cancela si hace falta, lo manda a varios destinatarios y mide si le gustó a cada uno. Está hecho así a propósito: cada vuelta de más es un patrón distinto de Inngest y el recorrido completo se puede seguir paso a paso en el panel. Todos los datos son ficticios.

Proyecto desarrollado para el [build-a-thon 12 Days of Workflows de Inngest](https://www.inngest.com/12-days-of-workflows#submit).

## Demo pública

**[Probar El recibo absurdo](https://recibo-absurdo-inngest.vercel.app)**

La demostración permite ejecutar los doce escenarios y observar sus resultados en tiempo real sin iniciar sesión.

- [Repositorio en GitHub](https://github.com/Linder-debug/recibo-absurdo-inngest)
- [Ejemplos oficiales de 12 Days of Workflows](https://github.com/inngest/12-days-of-workflows)

## La historia

La Imprenta Celeste ofrece un servicio bastante particular: alquilar una nube por siete soles ficticios.

Emitir el comprobante debería ser sencillo. Sin embargo, la impresora se atasca, alguien intenta pagar un importe negativo, un recibo necesita aprobación, otro se programa para más tarde y tres destinatarios esperan recibir su copia.

Cada situación permite experimentar con un patrón diferente de ejecución durable.

## Los doce patrones

| Día | Patrón | Funcionalidad de Inngest | Demostración |
| --- | --- | --- | --- |
| 01 | Pasos durables | `step.run()` | El render falla y se reintenta sin repetir la redacción. |
| 02 | Fallo definitivo | `NonRetriableError`, `onFailure` | Un monto inválido se rechaza sin reintentos y genera un aviso. |
| 03 | Invocación | `step.invoke()` | Una función hija dibuja el recibo con sus propios reintentos. |
| 04 | Espera de evento | `step.waitForEvent()` | Solo una aprobación con el ID correcto desbloquea el recibo. Sin aprobación, vence. |
| 05 | Espera y cancelación | `step.sleepUntil()`, `cancelOn` | Una entrega programada puede cancelarse antes de su ejecución. |
| 06 | Concurrencia por clave | `concurrency` | Una ráfaga de una cuenta ficticia deja capacidad disponible para otra. |
| 07 | Límite de inicio | `throttle` | Cuatro solicitudes de dibujo se procesan con sus inicios espaciados. |
| 08 | Debounce | `debounce` | Ocho ediciones rápidas generan una única vista previa con el último texto. |
| 09 | Fan-out | `step.sendEvent()` | Luna, Sol y Mar reciben entregas independientes. Solo Sol necesita un reintento. |
| 10 | Prioridad | `priority`, `concurrency` | Una entrega urgente adelanta a las normales en cola sin interrumpir las activas. |
| 11 | Lotes | `batchEvents` | Una función independiente agrupa 120 aperturas y muestra el número real de escrituras simuladas. |
| 12 | Evaluación | `group.experiment()`, `createScorer()`, `defer()` | Se comparan dos tonos y se atribuye cada reacción a la variante que generó el texto. |

## Estado del proyecto

- [x] Doce patrones implementados.
- [x] 18 pruebas automatizadas aprobadas en local.
- [x] Código disponible en un repositorio público.
- [x] Despliegue en Vercel.
- [x] Ambas aplicaciones sincronizadas con Inngest Cloud.
- [x] Doce escenarios probados en la URL pública.
- [x] Resultados en directo mediante Inngest Realtime.
- [x] Comparación de variantes visible en Inngest Cloud.

## Tecnologías

- Node.js
- JavaScript con módulos ES
- HTML y CSS
- Inngest SDK 3 y SDK 4
- Inngest Dev Server
- Inngest Realtime
- Inngest Cloud
- Vercel Functions
- Zod
- Node.js Test Runner

La demostración funciona sin una base de datos adicional.

## Arquitectura

```mermaid
flowchart TD
    A[Visitante] --> B[Interfaz del recibo]
    B --> C[API de seguimiento]
    C --> D[Pase temporal y suscripción]
    D --> B
    B --> E[API de escenarios 1 a 9]
    B --> F[API de escenarios 10 a 12]
    E --> G[Inngest]
    F --> G
    G --> H[Funciones durables]
    G --> I[Laboratorio de prioridad, lotes y evaluación]
    H --> J[Inngest Realtime]
    I --> J
    J --> B
    I --> K[Experimentos en Inngest Cloud]
```

La interfaz obtiene una suscripción temporal antes de iniciar cada escenario. Las funciones publican los resultados en el canal correspondiente y el navegador actualiza el recibo mediante WebSocket.

### Aplicaciones de Inngest

| Aplicación | Endpoint | Responsabilidad |
| --- | --- | --- |
| `recibo-absurdo` | `/api/inngest` | Patrones 1 a 9 y emisión de eventos. |
| `recibo-laboratorio` | `/api/laboratorio` | Prioridad, lotes y evaluación de variantes. |

Los primeros nueve patrones utilizan Inngest SDK 3. El laboratorio utiliza SDK 4 para acceder a las funcionalidades de experimentación y evaluación.

La versión 4 se instala mediante el alias `inngest4` de npm. Durante el desarrollo local, un hilo independiente de Node.js permite aislar ambos SDK.

## Estructura del proyecto

```text
recibo-absurdo-inngest/
├── api/
│   ├── inngest.mjs
│   ├── laboratorio.mjs
│   ├── lanzar.mjs
│   ├── probar.mjs
│   └── seguir.mjs
├── public/
│   └── index.html
├── acceso.mjs
├── publicar.mjs
├── flujos.mjs
├── esperas.mjs
├── rafagas.mjs
├── laboratorio.mjs
├── local.mjs
├── patrones.json
├── pruebas.test.mjs
├── integrar.mjs
├── bloque2.test.mjs
├── bloque3.test.mjs
├── bloque4.test.mjs
├── publico.test.mjs
├── package.json
├── package-lock.json
├── .gitignore
└── README.md
```

| Archivo | Responsabilidad |
| --- | --- |
| `flujos.mjs` | Pasos durables, errores definitivos e invocación. |
| `esperas.mjs` | Aprobación, programación, cancelación y concurrencia. |
| `rafagas.mjs` | Throttle, debounce y fan-out. |
| `laboratorio.mjs` | Prioridad, lotes y experimentos. |
| `acceso.mjs` | Generación y validación de pases temporales. |
| `publicar.mjs` | Publicación de resultados mediante Realtime. |
| `local.mjs` | Servidor de desarrollo y registro temporal para pruebas. |
| `patrones.json` | Contrato de los doce escenarios. |
| `public/index.html` | Interfaz interactiva. |

## Ejecutar en local

### Requisitos

- Node.js 22 o superior.
- npm.
- Git.
- Un navegador moderno con soporte para WebSocket.

El desarrollo y las pruebas se realizaron con Node.js 24 e Inngest CLI 1.57.0.

No necesitas credenciales de producción ni una cuenta de Inngest Cloud para ejecutar la demo localmente.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Linder-debug/recibo-absurdo-inngest.git
cd recibo-absurdo-inngest
```

### 2. Instalar dependencias

```bash
npm ci
```

### 3. Iniciar la aplicación

En la primera terminal:

```bash
npm run dev
```

Se iniciarán dos servicios locales.

| Dirección | Servicio |
| --- | --- |
| http://127.0.0.1:3000 | Interfaz, API y funciones principales. |
| http://127.0.0.1:3001 | Funciones del laboratorio. |

### 4. Iniciar Inngest Dev Server

En una segunda terminal:

```bash
npx inngest-cli@1.57.0 dev --no-discovery -u http://127.0.0.1:3000/api/inngest -u http://127.0.0.1:3001/api/laboratorio
```

Es importante registrar ambos endpoints para que estén disponibles los doce escenarios.

### 5. Abrir la demostración

- [Demo local](http://127.0.0.1:3000)
- [Panel de Inngest Dev Server](http://127.0.0.1:8288)

Comprueba que aparecen las aplicaciones `recibo-absurdo` y `recibo-laboratorio`.

## Variables de entorno

| Variable | Local | Producción | Finalidad |
| --- | --- | --- | --- |
| `INNGEST_EVENT_KEY` | No necesaria | Obligatoria | Enviar eventos a Inngest Cloud. |
| `INNGEST_SIGNING_KEY` | No necesaria | Obligatoria | Autenticar las funciones y las operaciones autorizadas del servidor. |
| `RECIBO_SECRET` | Generada automáticamente si falta | Obligatoria | Firmar los pases temporales de los visitantes. |
| `INNGEST_DEV` | `1`, configurado automáticamente | No definir | Activar el modo de desarrollo. |
| `INNGEST_BASE_URL` | `http://127.0.0.1:8288`, configurado automáticamente | No definir | Conectar con el Dev Server local. |
| `RECIBO_BATCH_SIZE` | Opcional, `50` por defecto o `5` para reproducir Cloud | Opcional, máximo de 5 aplicado por el código | Configurar el tamaño de los lotes de aperturas. |

### Desarrollo local

`local.mjs` configura automáticamente el modo de desarrollo.

Cuando falta `RECIBO_SECRET`, se genera un secreto aleatorio de 32 bytes en memoria que cambia al reiniciar el proceso.

Para reproducir localmente el tamaño de lote utilizado en producción:

```bash
RECIBO_BATCH_SIZE=5 npm run dev
```

En PowerShell:

```powershell
$env:RECIBO_BATCH_SIZE = "5"
npm run dev
```

### Producción

Configura las siguientes variables privadas en Vercel:

```text
INNGEST_EVENT_KEY
INNGEST_SIGNING_KEY
RECIBO_SECRET
```

Las dos claves de Inngest deben pertenecer al mismo entorno de Inngest Cloud.

`RECIBO_SECRET` debe mantenerse estable entre las distintas funciones e instancias del despliegue.

### Generar RECIBO_SECRET

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

El comando genera un valor hexadecimal aleatorio de 64 caracteres.

Guarda el resultado directamente en la configuración privada de Vercel.

El código exige un secreto de al menos 32 caracteres.

### Protección de credenciales

- No utilizar el prefijo `NEXT_PUBLIC_` para estas variables.
- No incluir claves permanentes en el HTML ni en el JavaScript del navegador.
- No publicar archivos `.env` en GitHub.
- No registrar secretos en mensajes de depuración.
- No reutilizar credenciales de aplicaciones ajenas a esta demostración.

## Seguimiento público y pases temporales

La demostración utiliza Inngest Realtime para mostrar los resultados sin que el visitante necesite iniciar sesión.

### Generación del pase

Cuando se selecciona un escenario, el navegador solicita una suscripción temporal:

```text
POST /api/seguir?dia=1
```

El servidor:

1. Valida que el escenario esté entre los días 1 y 12.
2. Genera un UUID aleatorio para el recibo.
3. Establece un vencimiento de 120 segundos.
4. Firma el pase mediante HMAC-SHA256 utilizando `RECIBO_SECRET`.
5. Solicita a Inngest una suscripción limitada al canal de esa ejecución y al tema `paso`.
6. Devuelve al navegador el pase y los datos necesarios para establecer la conexión WebSocket.

La estructura lógica del pase es:

```text
día.identificador.vencimiento.evento.firma
```

El navegador envía el pase en la cabecera `X-Recibo`.

El servidor comprueba la firma mediante `timingSafeEqual`, valida su vencimiento y verifica que corresponda al escenario solicitado.

Los pases manipulados, vencidos o pertenecientes a otro escenario se rechazan.

### Aislamiento de visitantes

Cada ejecución utiliza un canal independiente:

```text
recibo-<UUID>
```

El tema de publicación es `paso`.

El navegador obtiene una suscripción restringida a ese canal. Las funciones publican únicamente los campos necesarios para representar el resultado de la demostración.

Las credenciales permanentes permanecen en el servidor.

### Confirmación de cancelaciones

El día 5 genera un pase adicional vinculado al evento original.

El servidor consulta el estado de la ejecución en Inngest para confirmar la cancelación antes de comunicarla al visitante.

### Conservación de resultados

La interfaz guarda la última captura recibida en `sessionStorage`.

Esto permite recargar la pestaña y consultar el resultado más reciente.

El seguimiento tiene las siguientes características:

- No existe un historial público global de recibos.
- Los resultados no se comparten entre dispositivos.
- Los mensajes perdidos durante una desconexión no se recuperan automáticamente.
- La interfaz espera hasta 60 segundos para recibir la confirmación final.
- Las trazas durables se conservan en Inngest según la retención del entorno.

En desarrollo, `/registro` proporciona un registro temporal en memoria para las pruebas automatizadas.

La interfaz pública recibe sus resultados mediante Realtime y no depende del servidor local.

## Pruebas automatizadas

El proyecto utiliza el módulo integrado `node:test`.

| Archivo | Pruebas | Cobertura |
| --- | ---: | --- |
| `pruebas.test.mjs` | 2 | Contrato de los doce patrones. |
| `integrar.mjs` | 3 | Pasos durables, fallo definitivo e invocación. |
| `bloque2.test.mjs` | 3 | Aprobación, cancelación y concurrencia. |
| `bloque3.test.mjs` | 3 | Throttle, debounce y fan-out. |
| `bloque4.test.mjs` | 3 | Prioridad, lotes y evaluación. |
| `publico.test.mjs` | 4 | Pases temporales, aislamiento, cancelación y caducidad. |
| **Total** | **18** | |

### Ejecutar todas las pruebas

Con la aplicación y el Dev Server activos, abre una tercera terminal.

```bash
node --test --test-concurrency=5 pruebas.test.mjs integrar.mjs bloque2.test.mjs bloque3.test.mjs bloque4.test.mjs publico.test.mjs
```

Resultado de referencia:

```text
tests 18
pass 18
fail 0
cancelled 0
skipped 0
```

### Ejecutar las pruebas por separado

```bash
npm test
npm run integration
node --test bloque2.test.mjs
node --test bloque3.test.mjs
node --test bloque4.test.mjs
node --test publico.test.mjs
```

Las dos pruebas del contrato pueden ejecutarse sin iniciar los servidores. Las otras dieciséis requieren la aplicación local y ambos endpoints registrados en Inngest Dev Server.

Durante la ejecución de la suite completa, evita activar manualmente escenarios que compartan las mismas colas.

## Cómo experimentar con los doce escenarios

### 01. Pasos durables

Pulsa **Atascar la impresora**.

El recibo se redacta una sola vez. El primer render falla, se reintenta y finalmente se entrega.

### 02. Fallo definitivo

Pulsa **Probar un monto negativo**.

Un importe ficticio de -7 soles provoca un `NonRetriableError`. La función `onFailure` registra el aviso correspondiente.

### 03. Invocación

Pulsa **Delegar el dibujo a otra función**.

La función principal invoca a una función hija que administra sus propios reintentos.

### 04. Espera de evento

Pulsa **Esperar el visto bueno**.

Puedes aprobar otro identificador, aprobar el recibo correcto o dejar que transcurran ocho segundos sin intervenir.

Solo la aprobación correcta desbloquea el recibo.

### 05. Espera y cancelación

Pulsa **Programar una entrega**.

Cancela antes de que transcurran ocho segundos y observa la confirmación de Inngest.

Repite el escenario sin cancelar para comprobar la entrega programada.

### 06. Concurrencia por clave

Pulsa **Comparar dos cuentas**.

La cuenta A genera cuatro solicitudes y la cuenta B genera una.

El límite global es de dos tareas, con un máximo de una tarea simultánea por cuenta.

### 07. Límite de inicio

Pulsa **Espaciar cuatro dibujos**.

La función utiliza `throttle` con un inicio cada dos segundos y sin ráfaga adicional.

Los resultados muestran los tiempos de inicio de cada dibujo.

### 08. Debounce

Pulsa **Editar ocho veces**.

Se envían ocho ediciones rápidas del mismo recibo. Después de una pausa de tres segundos aparece una única vista previa.

```text
Alquiler de una nube · versión 8
```

### 09. Fan-out

Pulsa **Enviar a Luna, Sol y Mar**.

El buzón ficticio de Sol falla intencionadamente durante el primer intento.

- Luna recibe una entrega.
- Mar recibe una entrega.
- Sol necesita dos intentos para completar su entrega.

### 10. Prioridad

Pulsa **Colar una entrega urgente**.

Se envían dieciocho solicitudes normales y, después de 1,3 segundos, una urgente.

La función utiliza un límite de concurrencia de uno y asigna a la urgente una prioridad de 120 segundos.

La urgente adelanta a solicitudes que todavía esperan en cola. La ejecución activa termina sin interrupciones.

La posición exacta depende del planificador y de la carga del entorno.

### 11. Lotes

Pulsa **Agrupar 120 aperturas**.

Se generan 120 eventos ficticios que procesa una función independiente mediante `batchEvents`.

El tamaño máximo depende del entorno:

| Entorno | Máximo por lote | Escrituras esperadas con lotes completos |
| --- | ---: | ---: |
| Desarrollo local | 50 | 3 |
| Inngest Cloud Free | 5 | 24 |

En desarrollo local, la distribución habitual es:

```text
50 + 50 + 20 = 120 aperturas
```

En producción, el límite del plan Free es de cinco eventos por lote:

```text
24 × 5 = 120 aperturas
```

El tiempo máximo de espera por lote es de cinco segundos.

La interfaz suma las aperturas recibidas y muestra los tamaños reales de los lotes y el número de escrituras simuladas. Si un lote se cierra por tiempo antes de alcanzar su máximo, pueden producirse más escrituras.

La prueba automatizada comprueba que los 120 identificadores se procesan exactamente una vez y que ningún lote supera el límite configurado.

[Documentación oficial de batching y límites por plan](https://www.inngest.com/docs/guides/batching)

### 12. Evaluación

Pulsa **Comparar dos tonos**.

El experimento genera cuatro recibos ficticios, dos por variante.

| Variante | Texto |
| --- | --- |
| `formal` | Alquiler de una nube por un día. |
| `absurdo` | Tu nube tiene llaves. Devuélvela sin lluvia. |

Cada ejecución conserva la referencia a su variante y utiliza un evaluador diferido para atribuir la reacción correspondiente.

## Resultados del experimento en Inngest Cloud

La comparación se verificó en el panel de Inngest Cloud con cuatro ejecuciones del experimento `tono-recibo`.

| Variante | Reacciones positivas | Total | Puntuación |
| --- | ---: | ---: | ---: |
| Absurdo | 2 | 2 | 100 % |
| Formal | 1 | 2 | 50 % |

```text
Absurdo  ████████████████████  100 %
Formal   ██████████             50 %
```

Las reacciones son ficticias y deterministas para que la demostración sea reproducible. Los porcentajes muestran el funcionamiento de la atribución de resultados y no representan preferencias reales ni conclusiones estadísticas.

### Configuración del experimento

| Campo | Valor |
| --- | --- |
| Aplicación | `recibo-laboratorio` |
| Función principal | `tonos` |
| Experimento | `tono-recibo` |
| Variante A | `formal` |
| Variante B | `absurdo` |
| Evaluador | `evaluar-reaccion` |
| Métrica | `me-gusta` |

La implementación utiliza:

- `scoreMiddleware()`
- `group.experiment()`
- `experiment.fixed()`
- `createScorer()`
- `defer()`
- `experimentRef`

El Dev Server permite comprobar localmente los textos, las variantes y las reacciones. La comparación del experimento se visualiza en Inngest Cloud.

## Despliegue en Vercel

### 1. Preparar Inngest Cloud

Accede a [Inngest Cloud](https://app.inngest.com/) y selecciona el entorno destinado a la demostración.

Obtén su Event Key y Signing Key.

### 2. Importar el repositorio en Vercel

Importa el repositorio de GitHub como un proyecto independiente.

| Ajuste | Configuración |
| --- | --- |
| Framework Preset | Other |
| Root Directory | Raíz del repositorio |
| Install Command | `npm ci` |
| Build Command | Sin comando personalizado |
| Output Directory | `public` |
| Node.js | 24.x |

La interfaz es estática y los endpoints de servidor están en `api/`.

`local.mjs` se utiliza exclusivamente durante el desarrollo local.

### 3. Configurar las variables privadas

Añade las siguientes variables al entorno de producción de Vercel:

```text
INNGEST_EVENT_KEY
INNGEST_SIGNING_KEY
RECIBO_SECRET
```

No configures `INNGEST_DEV` ni `INNGEST_BASE_URL` en producción.

El tamaño máximo de lote de cinco eventos se aplica automáticamente en Vercel.

### 4. Desplegar

Publica el proyecto y comprueba que la página principal es accesible desde una ventana privada sin iniciar sesión.

La URL pública de esta demostración es:

https://recibo-absurdo-inngest.vercel.app

### 5. Sincronizar ambas aplicaciones en Inngest Cloud

Registra los dos endpoints en el mismo entorno de Inngest Cloud.

**Aplicación principal — 10 funciones**

```text
https://recibo-absurdo-inngest.vercel.app/api/inngest
```

**Laboratorio — 4 funciones**

```text
https://recibo-absurdo-inngest.vercel.app/api/laboratorio
```

Si replicas el proyecto en otro dominio, sustituye el dominio de estas direcciones por el de tu propio despliegue.

Comprueba que ambas aplicaciones aparecen en el panel y que sus funciones están registradas.

Cuando se modifiquen las definiciones de las funciones, comprueba que la sincronización esté actualizada.

Los siguientes endpoints pertenecen a la interfaz y no necesitan registrarse como aplicaciones de Inngest:

| Endpoint | Finalidad |
| --- | --- |
| `/api/probar` | Iniciar los escenarios 1 a 9, aprobar y cancelar. |
| `/api/lanzar` | Iniciar los escenarios 10 a 12. |
| `/api/seguir` | Generar suscripciones temporales y consultar cancelaciones autorizadas. |

### 6. Verificar el despliegue

Comprueba los siguientes puntos:

- La página abre sin autenticación.
- Los doce botones inician sus respectivos escenarios.
- Los resultados aparecen en el recibo mediante Realtime.
- Las aprobaciones se correlacionan correctamente.
- Las cancelaciones se confirman mediante Inngest.
- El escenario de lotes contabiliza las 120 aperturas.
- El experimento registra ambas variantes y sus puntuaciones.
- Las claves privadas permanecen en el servidor.

### Límites de uso

La demostración es pública. Se recomienda revisar periódicamente el consumo de eventos y ejecuciones y configurar límites de solicitudes en Vercel cuando sea necesario.

El día 11 genera 120 eventos por activación. Los pases temporales restringen las acciones de cada ejecución, pero la creación de nuevas demostraciones permanece abierta a los visitantes.

## Solución de problemas

### Los escenarios 10, 11 y 12 no responden

Comprueba que `/api/laboratorio` esté sincronizado y que las cuatro funciones del laboratorio aparezcan en Inngest.

En desarrollo, verifica también que el puerto 3001 esté activo.

### Inngest rechaza el tamaño del lote

El plan Free admite un máximo de cinco eventos por lote.

Comprueba que el despliegue de producción utiliza ese límite y vuelve a sincronizar el laboratorio después de actualizar el código.

### El recibo permanece en «Conectando…»

Comprueba que el navegador admite WebSocket y que la conexión con Inngest Realtime está disponible.

En local, revisa que el Dev Server esté activo.

En producción, revisa las variables privadas y la sincronización de las aplicaciones.

### Una solicitud devuelve 400 o 403

Comprueba que el pase corresponde al escenario solicitado y que no han transcurrido más de 120 segundos desde su generación.

Inicia una nueva demostración para obtener otro pase.

### Aparecen errores de render o de monto inválido

Algunos errores forman parte de la demostración:

- El primer render falla intencionadamente.
- El escenario de monto inválido genera un error definitivo.
- El primer intento de entrega a Sol falla intencionadamente.

Observa los reintentos y el resultado final en el panel de Inngest.

### La comparación del día 12 no aparece en el Dev Server

El panel de comparación de experimentos requiere Inngest Cloud.

La interfaz local permite comprobar la atribución de las reacciones y los resultados simulados.

## Datos y privacidad

Todos los datos de esta demostración son ficticios.

- No se procesan recibos reales.
- No se realizan cobros ni movimientos de dinero.
- No se envían correos electrónicos reales.
- Las cuentas y los destinatarios son simulados.
- Las reacciones del experimento son sintéticas.
- Las escrituras por lotes son simuladas.
- No existe conexión con ninguna aplicación de gastos.
- No se utilizan bases de datos financieras.
- Los comprobantes no tienen valor fiscal.

El proyecto funciona como una demostración técnica independiente.

## Recursos

- [Demo pública](https://recibo-absurdo-inngest.vercel.app)
- [Inngest](https://www.inngest.com/)
- [Documentación de Inngest](https://www.inngest.com/docs)
- [Inngest Cloud](https://app.inngest.com/)
- [12 Days of Workflows](https://www.inngest.com/12-days-of-workflows)
- [Repositorio oficial de ejemplos](https://github.com/inngest/12-days-of-workflows)
- [Ejemplo oficial del día 12](https://github.com/inngest/12-days-of-workflows/tree/main/days/12-measure-what-works)
- [Step Experiments](https://www.inngest.com/docs/features/inngest-functions/steps-workflows/step-experiments)
- [Documentación de Vercel](https://vercel.com/docs)
