# Hilos nativos (`std::thread`)

Cuando ejecutas un programa en Rust, comienza con un único hilo principal (`main`). Si necesitas realizar tareas pesadas en paralelo aprovechando los distintos núcleos de tu procesador, puedes crear nuevos hilos del sistema operativo mediante **`std::thread::spawn`**.

## Creación y espera de hilos (`.join()`)

`thread::spawn` recibe un *closure* con el código que se ejecutará en el nuevo hilo y devuelve un **`JoinHandle`**. 

Si el hilo principal (`main`) termina antes que los hilos secundarios, el sistema operativo cierra todo el programa de golpe. Para evitarlo, llamamos a **`.join()`** sobre el manejador, lo que bloquea el hilo actual hasta que el hilo secundario termine su trabajo:

```rust,edition 2024
use std::thread;
use std::time::{Duration, Instant};

fn main() {
    // 1. Guardamos la marca de tiempo exacta al iniciar
    let inicio = Instant::now();

    // Lanzamos un hilo secundario
    let manejador = thread::spawn(|| {
        for i in 1..=4 {
            println!("  [Hilo secundario] Procesando paquete #{}", i);
            thread::sleep(Duration::from_millis(200));
        }
    });

    for i in 1..=2 {
        println!("[Hilo principal] Atendiendo interfaz #{}", i);
        thread::sleep(Duration::from_millis(300));
    }

    // Esperamos a que el hilo secundario termine antes de cerrar `main`
    manejador.join().expect("El hilo secundario entró en pánico");

    // 2. Calculamos el tiempo transcurrido
    let duracion = inicio.elapsed();
    println!("Todos los hilos han finalizado en {:.2?}.", duracion);
}
```

> **💡 Observación: ¿Por qué tarda ~800 ms y no 1400 ms?**
>
> Si sumamos todas las pausas (`sleep`) de este programa de forma tradicional, esperaríamos un tiempo total de **1400 ms**:
> - **Hilo principal:** 2 iteraciones × 300 ms = 600 ms
> - **Hilo secundario:** 4 iteraciones × 200 ms = 800 ms
>
> Sin embargo, al medir con `Instant::now()`, la consola muestra alrededor de **800 ms**. Esto demuestra matemáticamente que ambos hilos se han ejecutado **al mismo tiempo**: mientras el hilo principal atendía la interfaz (600 ms), el hilo secundario ya estaba procesando sus paquetes en paralelo. 
>
> Gracias a `manejador.join()`, el programa espera únicamente lo que tarda la tarea más larga (800 ms) más unos pocos microsegundos extra que tarda el sistema operativo en crear y gestionar el hilo.


## Captura de variables con `move`

Un hilo secundario puede vivir más tiempo que la función que lo creó. Por ello, **Rust no permite que un hilo tome referencias prestadas (`&T`)** de variables locales del hilo principal: debes transferirle la propiedad completa usando la palabra clave **`move`** delante del *closure*:

```rust
use std::thread;

fn main() {
    let mensaje_red = String::from("PING 192.168.1.1");

    // `move` obliga al closure a tomar la propiedad de `mensaje_red`
    let hilo = thread::spawn(move || {
        println!("Enviando desde hilo independiente: {}", mensaje_red);
    });

    // ❌ Aquí `mensaje_red` ya no está disponible porque pertenece al hilo secundario
    hilo.join().unwrap();
}
```

> **⚠️ ¿Qué pasaría si quitamos la palabra clave `move`?**
>
> Si escribimos `thread::spawn(|| { ... })` sin `move`, **el código ni siquiera compilará** (`error[E0373]: closure may outlive the current function`).
>
> Por defecto, los *closures* en Rust intentan capturar las variables del entorno por referencia (`&mensaje_red`). Sin embargo, el compilador no puede garantizar cuánto tiempo vivirá el hilo secundario respecto al hilo principal (`main`):
> 1. Si `main` termina antes, destruye `mensaje_red` y deja al hilo secundario con una **referencia colgante** (*dangling pointer*) apuntando a memoria inválida.
> 2. Aunque nosotros hayamos escrito `hilo.join().unwrap();` para esperar al hilo, el compilador no se fía: una instrucción anterior en `main` podría entrar en pánico (`panic!`), desenrollar la pila (*stack unwinding*) y liberar `mensaje_red` sin haber llegado nunca a ejecutar el `.join()`.
>
> Al añadir `move`, obligamos al hilo secundario a **tomar la propiedad (*ownership*)** completa de `mensaje_red`. De este modo, el dato viaja seguro hacia el nuevo hilo y solo se destruirá cuando ese hilo termine, evitando errores de memoria antes incluso de ejecutar el programa.

## Préstamo seguro de variables con ámbitos (`std::thread::scope`)

Como acabamos de ver, `thread::spawn` nos obliga a transferir la propiedad (*ownership*) de las variables mediante `move` porque el compilador no sabe cuándo terminará el hilo. Pero, ¿qué ocurre si tenemos una lista grande de direcciones IP o un bloque de configuración en `main` y queremos que **varios hilos lo lean a la vez sin tener que clonarlo ni ceder su propiedad**?

Para resolver esto, Rust incluye **`std::thread::scope`**. Esta función crea un "ámbito" (una especie de corralito temporal) con una garantía absoluta para el compilador: **todos los hilos lanzados dentro de `thread::scope` terminarán obligatoriamente antes de que el programa salga de sus llaves `{ ... }`**.

Gracias a esa garantía, el *borrow checker* nos permite prestar variables locales por referencia (`&`) de forma totalmente segura y **sin usar `move`**.

```rust
use std::thread;

fn main() {
    // Una variable local que pertenece a `main`
    let servidores = vec!["192.168.1.10", "192.168.1.20", "192.168.1.30"];
    let puerto = 8080;

    // Creamos un ámbito seguro para los hilos
    thread::scope(|s| {
        // Hilo 1: lee `servidores` y `puerto` directamente por referencia (SIN `move`)
        s.spawn(|| {
            println!("Hilo 1 revisando principal: {}:{}", servidores[0], puerto);
        });

        // Hilo 2: también lee `servidores` y `puerto` al mismo tiempo (SIN `move`)
        s.spawn(|| {
            println!("Hilo 2 revisando respaldo: {}:{}", servidores[1], puerto);
        });

        // <-- Al llegar a esta llave de cierre, Rust espera AUTOMÁTICAMENTE
        // a que todos los hilos lanzados con `s.spawn` hayan terminado.
    });

    // Como los hilos ya han muerto, `main` sigue siendo el dueño intacto de `servidores`
    println!("Auditoría finalizada sobre {} servidores.", servidores.len());
}
```

> **💡 Observaciones clave sobre `thread::scope`:**
>
> * **Cero `move` y cero clonaciones:** Ambos hilos acceden directamente a `servidores` y `puerto` mediante préstamos inmutables (`&`), ahorrando memoria y evitando tener que hacer `.clone()`. Si intentaras hacer esto mismo con `thread::spawn(|| ...)` sin `move`, el compilador te daría un error inmediatamente.
> * **Sin necesidad de `.join()` manual:** No hace falta guardar los manejadores ni llamar a `.join()` uno por uno. Cuando el bloque `thread::scope(|s| { ... })` llega a su llave de cierre, bloquea el hilo principal hasta que todos los hilos internos (`s.spawn`) finalizan.
> * **Cuándo elegir cada uno:** Usa `thread::spawn` con `move` cuando el hilo deba vivir de forma independiente o en segundo plano durante toda la vida del programa. Usa `thread::scope` cuando quieras dividir un trabajo puntual entre varios hilos usando datos locales y recoger los resultados al instante.




