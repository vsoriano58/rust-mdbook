# Punteros inteligentes y el trait `Deref`

En Rust ya conoces las **referencias normales (`&T`)**: simplemente apuntan a un valor prestado en memoria sin poseerlo ni tener responsabilidades extra.

Un **Puntero Inteligente** (*Smart Pointer*), en cambio, es una estructura de datos que actúa como un puntero, pero **posee metadatos y capacidades adicionales**, como contar cuántos dueños tiene un dato o liberar memoria automáticamente cuando deja de usarse. De hecho, `String` y `Vec<T>` ya son punteros inteligentes.

## ¿Qué hace que una struct sea un Puntero Inteligente?

Los punteros inteligentes implementan dos traits fundamentales de la biblioteca estándar:

1. **`Drop`:** Permite ejecutar código personalizado de limpieza cuando el puntero sale de su ámbito (`}`), liberando recursos de memoria, archivos o sockets de red.
2. **`Deref`:** Permite que el puntero inteligente se comporte como una referencia normal (`&T`), habilitando el operador de desreferencia `*` y la **coerción `Deref`**.

## La magia de la coerción `Deref`

Gracias al trait `Deref`, Rust convierte automáticamente una referencia a un puntero inteligente en una referencia al tipo que guarda dentro cuando lo pasas a una función. 

Por eso, cuando tienes un `String` (puntero inteligente) y lo pasas como `&String` a una función que espera un `&str`, Rust ejecuta `Deref` en cascada automáticamente sin que tengas que hacer conversiones manuales:

```rust
use std::ops::Deref;

// Creamos nuestro propio puntero inteligente de ejemplo (similar a Box<T>)
struct MiCaja<T>(T);

impl<T> MiCaja<T> {
    fn new(valor: T) -> Self {
        MiCaja(valor)
    }
}

impl<T> Deref for MiCaja<T> {
    type Target = T;

    fn deref(&self) -> &Self::Target {
        &self.0
    }
}

fn saludar(nombre: &str) {
    println!("Hola, {}!", nombre);
}

fn main() {
    let caja_texto = MiCaja::new(String::from("Halcón68"));

    // Coerción Deref en acción:
    // &MiCaja<String> -> &String -> &str automáticamente
    saludar(&caja_texto);
}
```

> **Nota:** struct `MiCaja<T>(T);` es una estructura tipo tupla (`Tuple Struct`) con un único campo sin nombre al que accedemos por posición mediante `.0` (`self.0`).


### Explicaciones sobre el escenario que se plantea en el programa

Vamos a analizar de forma detallada lo que ocurre en este escenario porque nos va a revelar cómo trabaja **Rust** facilitando la codificación al programador. El proceso es complejo pero el resultado posibilita un código limpio.

Tratamos con uno de los puntos más densos de Rust porque mezcla tres mecanismos distintos a la vez. 

1. Qué hacen los `::` en `&Self::Target`

En Rust, los dos puntos dobles `::` son el operador de ruta (como las barras / en las carpetas de Ubuntu: carpeta/archivo). Sirven para entrar dentro de un espacio de nombres, un struct o un trait y sacar algo que está definido ahí dentro.

Fíjate en la diferencia entre `.` y `::`

-  El punto `.` se usa sobre datos reales en ejecución (ej. self.0 accede al dato de la caja).
-  Los dos puntos :: se usan sobre tipos y definiciones en tiempo de compilación (ej. String::from, MiCaja::new, Self::Target).

En el código:

1. `Self` (con mayúscula) significa "este mismo tipo" (es decir, `MiCaja<T>`).
2. `Target` es el tipo asociado que definiste justo una línea antes (`type Target = T;`).
3. Por tanto, `Self::Target` significa literalmente: "ve dentro de la definición de `MiCaja<T>` y saca el tipo `Target` que definimos ahí" (que es `T`).
4. Con el `&` delante, `&Self::Target` es exactamente lo mismo que escribir `&T`.

**Veamos ahora la función `saludar()`**

2. ¿Por qué `saludar(&caja_texto)` ocurre "automáticamente"?

La función saludar pide un texto prestado (&str):

```rust
fn saludar(nombre: &str) {
    println!("Hola, {}!", nombre);
}
```
Cuando escribes `saludar(&caja_texto)`, le estás pasando un `&MiCaja<String>`, pero la función exige un `&str`. En casi cualquier otro lenguaje esto daría un error de tipos inmediato.

¿Por qué Rust NO da error y lo arregla solo? Porque el compilador aplica una regla llamada **Coerción Deref** (Deref Coercion).

Cómo piensa el compilador paso a paso cuando ve saludar(&caja_texto):

1. Comprueba si encajan:
  - Tengo: &MiCaja<String>
  - Necesito: &str
  - ¿Son iguales? No.
2. Busca si el tipo tiene implementado el trait Deref (Primer salto):
  - El compilador mira `MiCaja<String>` y ve que implementaste `Deref` con `Target = String`.
  - Entonces piensa: "¡Ajá! Si llamo a `caja_texto.deref()`, puedo transformar `&MiCaja<String>` en `&String`.
  - Ahora tiene: `&String`.
  - ¿Es `&String` igual a `&str`? Todavía no.
3. Vuelve a repetir el truco sobre el nuevo tipo (Segundo salto):
  - Como todavía no encajan, el compilador mira `String` y ve que los creadores de **Rust** ya implementaron `Deref` para `String` con `Target = str`.
  - Entonces piensa: "¡Genial! Si vuelvo a llamar a `.deref()` sobre ese `String`, lo transformo en `&str`".
  - Ahora tiene: &str.
  - ¿Es &str igual a &str? ¡SÍ! Encajan.
4. Reescribe la llamada por debajo antes de compilar:

Y tú puedes escribir esto tan limpio:

```rust
saludar(&caja_texto);
```

Mientras el compilador, en silencio y sin que tú te enteres, lo traduce por dentro a esto:
```rust
saludar(&(*(*caja_texto))); // o saludar(caja_texto.deref().deref())
```

**Resumen (La regla en 3 frases)**

1. No es magia negra, es una cadena de llamadas a `.deref()`: El compilador intenta encajar el tipo que le das con el tipo que pide la función.
2. Solo ocurre en referencias (`&`): La `Coerción Deref` solo se activa cuando pasas una referencia (como `&caja_texto`) a una función o método.
3. Cero coste: Aunque dé dos o tres saltos (`&MiCaja<String> ➔ &String ➔ &str`), todo esto lo resuelve el compilador antes de crear el programa final; en ejecución es igual de rápido que si lo hubieras escrito a mano.

