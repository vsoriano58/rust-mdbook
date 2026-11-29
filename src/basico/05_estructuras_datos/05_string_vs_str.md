# `String` vs. `&str`

Una de las mayores dudas al empezar con Rust es entender por qué existen dos tipos principales para manejar texto: **`String`** y **`&str`**. La respuesta está directamente relacionada con el **Heap** y los **Slices** que acabamos de estudiar.

Internamente, el texto en Rust es siempre una secuencia de bytes codificada en **UTF-8 válido**.

## 1. `String` (Texto propietario en el Heap)

* Es un tipo de texto **dinámico, mutable y propietario** de sus datos.
* Guarda sus bytes en el **Heap**, por lo que puede crecer, recortarse o modificarse en tiempo de ejecución.
* No implementa `Copy` (si lo asignas a otra variable, se mueve).

```rust
fn main() {
    let mut saludo = String::from("Hola");
    saludo.push_str(", mundo"); // Podemos añadir texto porque vive en el Heap
    saludo.push('!');
    println!("{}", saludo);
}
```

## 2. `&str` (*String Slice* o vista de texto)

* Es una **referencia inmutable** (un *slice*) que apunta a una secuencia de texto UTF-8 almacenada en cualquier lugar: dentro de un `String` en el Heap, o directamente incrustada dentro del ejecutable binario del programa.
* Todos los literales de texto escritos entre comillas dobles `"como este"` son de tipo `&str`.
* No es propietaria de los datos, es ligera y muy rápida de pasar entre funciones.

```rust
fn main() {
    let mensaje = String::from("Servidor TCP activo");

    // Un &str apuntando a los primeros 8 bytes del String
    let palabra: &str = &mensaje[0..8];
    println!("Primera palabra: {}", palabra);
}
```

## Cómo convertir entre ambos

Convertir de uno a otro es una operación constante en Rust:

```rust
fn main() {
    // De &str a String (crea una copia nueva en el Heap)
    let literal: &str = "Rust";
    let texto_heap: String = literal.to_string();
    let otro_heap: String = String::from(literal);

    // De String a &str (gratis, solo crea una referencia)
    let vista: &str = &texto_heap;

    imprimir_texto(literal);
    imprimir_texto(&texto_heap); // Rust convierte &String a &str automáticamente
    imprimir_texto(vista);
}

// Consejo idiomático: en funciones de solo lectura, pide siempre `&str`
fn imprimir_texto(t: &str) {
    println!("Texto recibido: {}", t);
}
```

Como puedes observar la funcion `println!()` imprime el texto que recibe tanto si es un `String` como si es un `&str`.

> **Regla de oro:** Usa **`String`** cuando necesites almacenar texto dentro de una estructura de datos o cuando vayas a construir y modificar cadenas dinámicamente. Usa **`&str`** como parámetro en funciones que solo necesiten leer el texto, así aceptarás tanto literales como `String` sin obligar a nadie a clonar memoria.

