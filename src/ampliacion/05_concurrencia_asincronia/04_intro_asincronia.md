# Introducción a la programación asíncrona

Los hilos nativos (`std::thread`) son ideales para cálculos intensivos de CPU, pero cada hilo del sistema operativo consume memoria (varios megabytes de stack) y cambiar entre miles de ellos es costoso.

Si estás construyendo un servidor de red que debe mantener **10.000 conexiones abiertas** que pasan la mayor parte del tiempo esperando a que lleguen datos por el cable, usar 10.000 hilos nativos no es eficiente. Para esto existe la **programación asíncrona**.

## Paralelismo vs. Asincronía

* **Paralelismo (Hilos):** Varios trabajadores haciendo tareas distintas al mismo tiempo en distintos núcleos.
* **Asincronía (`async` / `.await`):** Un único trabajador muy ágil que, cuando lanza una operación lenta (como esperar un paquete de red), **no se queda bloqueado mirando la pantalla**: pausa esa tarea, avanza con otras diez tareas listas y retoma la primera en cuanto llegan los datos.

## `Future`, `async` y `.await`

En Rust, la programación asíncrona se apoya en dos palabras clave:

1. **`async fn`:** Convierte una función en asíncrona. En lugar de devolver el resultado inmediatamente, devuelve un **`Future`** (una promesa de que habrá un valor en el futuro).
2. **`.await`:** Pausa la ejecución de la tarea actual hasta que el `Future` esté listo, **cediendo el control** para que otras tareas puedan ejecutarse mientras tanto.

> **Un detalle crucial en Rust:** Los `Future` en Rust son **perezosos (*lazy*)**. Si llamas a una `async fn` sin hacer `.await` ni entregársela a un motor de ejecución, **no ocurre absolutamente nada**. A diferencia de JavaScript o Python, Rust no incluye un motor asíncrono dentro de la biblioteca estándar; necesitamos elegir un **Runtime** externo, siendo **Tokio** el estándar indiscutible.

