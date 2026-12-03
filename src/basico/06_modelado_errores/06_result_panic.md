# Errores recuperables e irrecuperables

En Rust, los errores no se gestionan mediante excepciones como en otros lenguajes (Java, Python o C++). En su lugar, Rust agrupa los fallos en dos categorías muy claras: **errores irrecuperables** y **errores recuperables**.

Esta distinción obliga al programador a decidir desde el principio si un fallo debe detener el programa por completo o si es una situación prevista que el código puede manejar.

---

## Errores irrecuperables con `panic!`

Un error irrecuperable ocurre cuando el programa llega a un estado inválido del que no tiene sentido continuar (por ejemplo, intentar acceder a una posición fuera de los límites de un vector).

Para estos casos, Rust proporciona la macro `panic!`:

```rust
fn main() {
    println!("Iniciando el sistema...");
    panic!("¡Error crítico! No se puede continuar.");
    println!("Esta línea nunca se ejecutará.");
}
```

Cuando se ejecuta `panic!`:
1. El programa imprime un mensaje de error en la consola.
2. Desenrolla (*unwinding*) y limpia la memoria de la pila (*stack*).
3. Finaliza la ejecución inmediatamente.

<div class="mi-parrafo-destacado">

**Nota:** Si quieres ver exactamente la secuencia de llamadas que provocó el pánico, puedes ejecutar tu programa con la variable de entorno `RUST_BACKTRACE=1` (por ejemplo: `RUST_BACKTRACE=1 cargo run`).

</div>

---

## Errores recuperables con `Result<T, E>`

La mayoría de los errores no requieren detener todo el programa. Si intentas abrir un archivo que no existe o falla una conexión de red, lo normal es capturar ese fallo e intentar otra acción (crear el archivo, pedir otra ruta al usuario o reintentar).

Para esto Rust utiliza el *enum* estándar **`Result<T, E>`**, que tiene una estructura muy parecida a `Option<T>` (visto en el apartado anterior), pero incluye información sobre qué ha salido mal. En este caso en la enum `Result` intervienen dos tipos genéricos de datos que en principio pueden ser cualesquiera:

```rust
enum Result<T, E> {
    Ok(T),   // La operación tuvo éxito y devuelve la variante Ok con un valor de tipo T
    Err(E),  // La operación falló y devuelve la variante Err con un error de tipo E
}
```

### Ejemplo práctico: abrir un archivo

```rust
use std::fs::File;

fn main() {
    let resultado_archivo = File::open("configuracion.txt");

    let archivo = match resultado_archivo {
        Ok(file) => file,
        Err(error) => {
            println!("No se pudo abrir el archivo: {:?}", error);
            return;
        }
    };

    println!("Archivo abierto correctamente: {:?}", archivo);
}
```
Si la función `File::open("configuracion.txt")` de la biblioteca estándar de Rust (`std`) tiene **éxito** —porque el fichero existe y es accesible—, devuelve la variante `Ok(file)`, donde `file` es ya el manejador del archivo `"configuracion.txt"`. Si la operación **falla**, devuelve la variante `Err(error)`, donde `error` contiene los detalles del fallo producido.

- La rama `Ok(file) => file,` del `match` la podríamos haber escrito utilizando cualquier otro nombre para la variable, por ejemplo `Ok(manejador) => manejador,`, y funcionaría igual.

  Esta rama extrae el valor `file` que viene envuelto en `Ok`, lo devuelve y el `match` se lo asigna finalmente a la variable `archivo`.
- La rama `Err(error) => { ... }` también admitiría cualquier otro nombre de variable, como `Err(e) => { ... }`. En este caso, imprime el error por pantalla y ejecuta `return;` para salir de `main` inmediatamente (evitando así tener que asignar un valor a `archivo`).

**El bloque `match` inspecciona qué variante contiene `resultado_archivo` y ejecuta únicamente la rama correspondiente.**

Al igual que `Option`, el *enum* `Result` y sus variantes `Ok` y `Err` están incluidos en el preludio de Rust, por lo que no necesitas importarlos con `use`.


---

## Atajos útiles: `unwrap()` y `expect()`

Escribir un bloque `match` cada vez que una función devuelve un `Result` puede resultar repetitivo cuando estás haciendo pruebas rápidas o cuando estás 100 % seguro de que la operación no va a fallar.

* **`unwrap()`**: Devuelve el valor dentro de `Ok(T)`. Si recibe un `Err(E)`, llama automáticamente a `panic!`.
* **`expect("mensaje")`**: Funciona igual que `unwrap()`, pero te permite personalizar el mensaje de pánico para facilitar la depuración.

```rust
use std::fs::File;

fn main() {
    // Si falla, entra en pánico con un mensaje genérico
    let f1 = File::open("datos.txt").unwrap();

    // Si falla, entra en pánico mostrando tu mensaje personalizado
    let f2 = File::open("datos.txt")
        .expect("Falta el archivo datos.txt en la raíz del proyecto");
}
```

---

## Propagación de errores con el operador `?`

Cuando escribes una función que puede fallar, lo habitual es no gestionar el error dentro de ella, sino **devolverlo** a la función que la llamó para que sea esta quien decida qué hacer. Esto se conoce como **propagar el error**.

El operador **`?`** simplifica enormemente esta tarea:

```rust,ignore
use std::fs::File;
use std::io::{self, Read};

fn leer_usuario_desde_archivo() -> Result<String, io::Error> {
    let mut archivo = File::open("usuario.txt")?;
    let mut nombre = String::new();
    archivo.read_to_string(&mut nombre)?;
    Ok(nombre)
}
```

### ¿Qué hace exactamente `?`?
* Si el `Result` es **`Ok(valor)`**, extrae el `valor` y la función continúa ejecutándose.
* Si el `Result` es **`Err(e)`**, detiene la función en ese mismo instante y devuelve `Err(e)` como resultado de toda la función.

*(Recuerda: el operador `?` solo puede utilizarse dentro de funciones cuyo tipo de retorno sea compatible, como `Result` u `Option`).*

---

## Resumen: ¿Cuándo usar cada uno?

| Situación | Herramienta recomendada |
| :--- | :--- |
| Error de programación o estado imposible (ej. índice fuera de rango) | `panic!` |
| Prototipos rápidos, ejemplos o tests | `.unwrap()` o `.expect()` |
| Fallos esperables en producción (archivos, red, entrada de usuario) | `Result<T, E>` con `match` o `?` |