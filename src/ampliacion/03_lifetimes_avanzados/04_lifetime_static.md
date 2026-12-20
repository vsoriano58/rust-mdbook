# El tiempo de vida estático (`'static`)

Existe un lifetime especial reservado en Rust llamado **`'static`**. Indica que la referencia afectada puede vivir durante **toda la ejecución completa del programa** desde que arranca hasta que se cierra.

## 1. Literales de texto (`&'static str`)

Todos los literales de texto escritos entre comillas en tu código tienen el tipo `&'static str`. Esto se debe a que el texto se guarda directamente incrustado dentro del archivo ejecutable compilado y nunca se borra de la memoria mientras el programa esté abierto:

```rust
fn main() {
    let mensaje: &'static str = "Este texto vive durante todo el programa";
    println!("{}", mensaje);
}
```

## 2. El límite de tipo `T: 'static` en hilos y closures

Verás aparecer `'static` muy a menudo en mensajes de error del compilador cuando trabajes con hilos (`std::thread::spawn`) o tareas asíncronas (`tokio::spawn`).

Cuando un hilo nuevo arranca, puede sobrevivir más tiempo que la función que lo creó. Por eso, Rust exige que cualquier dato que envíes a otro hilo cumpla **`T: 'static`**.

**¡Atención! Esto NO significa que solo puedas enviar constantes.** Significa que el tipo `T` **no debe contener referencias temporales prestadas** (es decir, debe ser propietario de sus datos, como un `String`, un `Vec<u8>` o un `i32` movidos con `move`):

```rust
use std::thread;

fn main() {
    // `datos` es un String propietario (cumple String: 'static)
    let datos = String::from("Paquete procesado en segundo plano");

    // Movemos la propiedad al hilo secundario
    let manejador = thread::spawn(move || {
        println!("{}", datos);
    });

    manejador.join().unwrap();
}
```
Al

> **Cuidado con una trampa habitual:** Si el compilador te sugiere añadir `'static` para arreglar un error de referencias colgantes, párate a pensar. Casi siempre el problema real es que estás intentando devolver una referencia a una variable local que muere al terminar la función; la solución correcta suele ser devolver el dato propietario (`String`) en lugar de una referencia (`&'static str`).

