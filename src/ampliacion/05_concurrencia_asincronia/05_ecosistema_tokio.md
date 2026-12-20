# El ecosistema Tokio

**Tokio** es el *runtime* asíncrono más utilizado y maduro del ecosistema Rust. Proporciona el planificador de tareas (*scheduler*), temporizadores, operaciones de archivos y sockets de red TCP/UDP asíncronos de altísimo rendimiento.

## Configuración en `Cargo.toml`

Para utilizar Tokio en un proyecto, añadimos el *crate* activando sus características completas (`full`):

```bash
cargo add tokio --features full
```

## Anatomía de un programa con Tokio

Como la función `main` estándar de Rust no puede ser `async` por sí sola, utilizamos la macro **`#[tokio::main]`** para arrancar el motor asíncrono automáticamente. Dentro de él, usamos **`tokio::spawn`** para lanzar tareas ligeras concurrentes:

```rust,edition2024
use tokio::time::{sleep, Duration};

async fn consultar_sensor(nombre: &str, milisegundos: u64) -> String {
    println!("⏳ Consultando {}...", nombre);
    // Usamos tokio::time::sleep (asíncrono), NUNCA std::thread::sleep (que bloquearía el hilo)
    sleep(Duration::from_millis(milisegundos)).await;
    format!("✅ {} respondió en {} ms", nombre, milisegundos)
}

#[tokio::main]
async fn main() {
    // Lanzamos dos tareas concurrentes al mismo tiempo con tokio::spawn
    let tarea1 = tokio::spawn(async {
        consultar_sensor("Nodo-Norte", 500).await
    });

    let tarea2 = tokio::spawn(async {
        consultar_sensor("Nodo-Sur", 200).await
    });

    // Esperamos ambos resultados con .await
    let res1 = tarea1.await.unwrap();
    let res2 = tarea2.await.unwrap();

    println!("{}", res1);
    println!("{}", res2);
}
```

Fíjate en la salida: aunque `Nodo-Norte` se lanzó primero, `Nodo-Sur` termina antes (a los 200 ms) y ambas tareas se completan en un total de **500 ms** en lugar de sumar 700 ms.

> **Regla de oro en código asíncrono:** Dentro de una función `async`, **nunca llames a operaciones bloqueantes** como `std::thread::sleep` o `std::net::TcpStream` estándar, ya que congelarías todo el hilo del runtime. Utiliza siempre sus equivalentes asíncronos de Tokio (`tokio::time::sleep`, `tokio::net::TcpStream`, etc.).

> **🧠 Para pensar: ¿Por qué usamos `.unwrap()` después de `.await` y en qué orden ocurren las cosas?**
>
> Fíjate en la línea `let res1 = tarea1.await.unwrap();`. Aunque `consultar_sensor` devuelve un `String` directo (y no un `Result`), al lanzar la tarea con `tokio::spawn` obtenemos un manejador (`JoinHandle`). Al esperarlo con `.await`, Tokio nos entrega un **`Result<String, JoinError>`** por dos motivos:
> 1. **Protección ante fallos externos:** Una tarea lanzada en segundo plano podría sufrir un pánico (`panic!`) inesperado o ser cancelada antes de acabar. Por eso Tokio envuelve el resultado en un `Result` obligándonos a gestionarlo.
> 2. **Por qué usamos `.unwrap()` aquí:** Como en este ejemplo controlamos el código del sensor y sabemos con certeza que no va a entrar en pánico ni a ser cancelado (`Err`), desempaquetamos el valor directamente con `.unwrap()` para obtener el `String` limpio.
>
> **¿Y en qué orden arrancan y terminan las tareas?**
> * **Ejecución simultánea:** Al llamar a `tokio::spawn`, ambas tareas entran en la cola del *runtime* de Tokio casi al mismo tiempo (normalmente `tarea1` arrancará unos nanosegundos antes por orden de aparición, aunque en sistemas multihilo el planificador puede intercalarlas).
> * **Finalización independiente:** Aunque `Nodo-Norte` (500 ms) se lanzó primero, **`Nodo-Sur` (200 ms) terminará mucho antes** en segundo plano y dejará su resultado listo en memoria. El programa tardará en total **~500 ms** (la duración de la tarea más lenta), y finalmente imprimirá primero `Nodo-Norte` y luego `Nodo-Sur` únicamente porque así ordenamos los `println!` al final de `main`.

## Encendiendo el motor manualmente: `Runtime::new()` y `block_on`

Hasta ahora hemos usado la macro `#[tokio::main]` para convertir directamente nuestra función `main` en asíncrona. Sin embargo, esa macro no es magia: por debajo, lo único que hace es crear un motor de ejecución (*runtime*) de Tokio y bloquear el hilo principal hasta que termina nuestro código.

Habrá ocasiones en las que **no podrás o no querrás usar `#[tokio::main]`** (por ejemplo, si el hilo principal ya está ocupado por un motor de videojuegos o una interfaz gráfica síncrona, o si solo necesitas ejecutar una consulta puntual de red dentro de un programa tradicional). En esos casos, creamos el contexto asíncrono manualmente y tendemos un puente desde el mundo síncrono usando **`.block_on()`**.

```rust,edition2024
use tokio::time::{sleep, Duration};

async fn operacion(n: i32) {
    // Tarea 1
    sleep(Duration::from_millis(100)).await;
    println!("(op{}) Tarea 1 terminada", n);

    // Tarea 2 no empieza hasta que termina Tarea 1
    sleep(Duration::from_millis(100)).await;
    println!("(op{}) Tarea 2 terminada", n);
}

fn main() {
    // 1. Definimos un bloque asíncrono (esto aún NO ejecuta nada, solo crea un Future)
    let bloque_async = async {
        // Llamar a una función `async` devuelve un `Future` inactivo
        let op = operacion(1);

        // Con `.await` activamos el `Future` y esperamos su resultado
        op.await;
        println!("Termina la operación asíncrona");
    };

    // 2. Creamos manualmente el motor (Runtime) de Tokio
    let rt = tokio::runtime::Runtime::new().unwrap();

    // 3. Tendemos el puente: el `main` síncrono se detiene aquí hasta que `bloque_async` termine
    rt.block_on(bloque_async);

    println!("Fin del programa síncrono");
}
```

> **🧠 Para pensar: ¿En qué se diferencia este ejemplo del anterior y cuándo usar cada uno?**
>
> * **Diferencia de estructura:** En el ejemplo anterior (`#[tokio::main]`), todo el programa nacía dentro del mundo asíncrono y lanzábamos dos tareas en paralelo con `tokio::spawn`. Aquí, **`fn main()` es una función síncrona normal y corriente**. La línea `rt.block_on(...)` actúa como una frontera: detiene el hilo principal síncrono, enciende los "mensajeros en patinete" de Tokio para resolver todo lo que hay dentro de `bloque_async` (en este caso, dos pasos secuenciales de 100 ms), y cuando termina, devuelve el control al `main` síncrono para imprimir `"Fin"`.
> * **Los `Future` son perezosos (*lazy*):** Fíjate en que al escribir `let b = async { ... }` y `let op = operacion(1);`, Rust no ejecuta ni una sola línea de código. En Rust, un `Future` es como un plano en papel: **no ocurre nada hasta que alguien lo impulsa con `.await` o `block_on`**.
> * **¿Cuándo es imprescindible hacerlo así?**
>   1. **Interfaces gráficas (GUI):** Bibliotecas gráficas como `eframe`/`egui` exigen controlar el hilo principal de forma síncrona para dibujar ventanas a 60 FPS. Si necesitas descargar datos de internet en segundo plano, creas un `Runtime` de Tokio aparte y lanzas tus tareas ahí sin congelar la ventana.
>   2. **Migración progresiva:** Si tienes una aplicación grande escrita de forma clásica y quieres modernizar solo un módulo de red a `async`, `rt.block_on()` te permite integrar Tokio justo donde lo necesitas sin reescribir toda la arquitectura del programa.

