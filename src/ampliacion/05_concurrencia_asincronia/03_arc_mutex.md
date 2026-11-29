# Estado compartido seguro (`Arc<Mutex<T>>`)

A veces necesitas que varios hilos lean y modifiquen una misma estructura de datos compartida en memoria (por ejemplo, una lista de clientes conectados o un contador global de paquetes).

En anteriores Capítulos usamos `Rc<RefCell<T>>` para esto en un solo hilo. Sin embargo, ni `Rc` ni `RefCell` son seguros entre múltiples hilos (el compilador te impedirá enviarlos a otro `thread::spawn`). Sus equivalentes seguros para multihilo son **`Arc<T>`** y **`Mutex<T>`**.

## ¿Qué son `Mutex<T>` y `Arc<T>`?

* **`Mutex<T>` (*Mutual Exclusion*):** Es un candado que protege un dato. Para acceder al dato interior, un hilo debe pedir el bloqueo con **`.lock()`**, lo que nos entrega un **guardián de bloqueo** (*MutexGuard*). Mientras ese hilo tenga el candado, cualquier otro hilo que intente acceder esperará su turno ordenadamente. En el siguiente ejemplo, cuando la variable guardián `num` sale de su ámbito (al llegar a la llave de cierre `}`), el candado se libera automáticamente.
. Para acceder al dato interior, un hilo debe pedir el bloqueo con **`.lock()`**. Mientras ese hilo tenga el candado, cualquier otro hilo que intente acceder esperará su turno ordenadamente. En el siguiente ejemplo, cuando el guardia sale de su ámbito, el candado se libera automáticamente.
* **`Arc<T>` (*Atomic Reference Counting*):** Funciona exactamente igual que `Rc<T>` contando dueños, pero utiliza operaciones atómicas del procesador para que varios hilos puedan clonar y soltar referencias al mismo tiempo sin errores.

## El patrón estándar: `Arc<Mutex<T>>`

```rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    // Envolvemos el contador compartido en Arc<Mutex<...>>
    let paquetes_totales = Arc::new(Mutex::new(0));
    let mut manejadores = vec![];

    for id_hilo in 1..=5 {
        // Clonamos el puntero Arc para darle una copia a cada hilo
        let contador_clonado = Arc::clone(&paquetes_totales);

        let handle = thread::spawn(move || {
            // Pedimos el bloqueo exclusivo del Mutex
            // `num` es el guardián (`MutexGuard<i32>`), por eso usamos `*num` para modificar el valor interior.
            let mut num = contador_clonado.lock().unwrap();
            *num += 10;
            println!("Hilo #{} sumó 10 paquetes.", id_hilo);
            // Al cerrarse la llave, `num` se destruye y el Mutex se desbloquea solo
        });

        manejadores.push(handle);
    }

    for h in manejadores {
        h.join().unwrap();
    }

    println!("Total acumulado: {}", *paquetes_totales.lock().unwrap()); // 50
}
```

> **🧠 Para pensar: ¿Por qué escribimos `*num += 10` con un asterisco?**
>
> Fíjate en la línea `*num += 10;`. Cuando llamamos a `.lock().unwrap()`, Rust no nos entrega el número entero `0` directamente, sino un **guardián de bloqueo** (`MutexGuard<i32>`). Este guardián es un **puntero inteligente (*smart pointer*)** que envuelve el dato y se comporta como una referencia mutable hacia él.
>
> Por eso, igual que ocurre con cualquier referencia normal en Rust, **necesitamos usar el operador de desreferencia (`*`)** para atravesar el envoltorio del guardián y modificar el número real que hay dentro:
> * `num` es el guardián que vigila el candado.
> * `*num` es el valor `i32` protegido en su interior.
>
> **¿Y por qué necesitamos combinar `Arc` + `Mutex`?**
> Cada herramienta cumple una misión distinta y por separado no bastarían:
> 1. **`Arc` (*Atomic Reference Counting*)** permite que varios hilos sean *copropietarios* de la misma caja fuerte en memoria, pero por seguridad solo ofrece acceso de **lectura compartida** (inmutable).
> 2. **`Mutex`** aporta la **mutabilidad interior** segura: permite modificar el dato desde dentro aunque varios hilos compartan el acceso, garantizando mediante su candado que nunca entren dos hilos a escribir a la vez.


