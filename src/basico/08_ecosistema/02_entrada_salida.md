# Entrada y salida por consola

Para crear herramientas interactivas por terminal necesitamos mostrar mensajes claros al usuario y leer lo que escribe por teclado utilizando el módulo **`std::io`** de la biblioteca estándar.

## Lectura desde teclado (`stdin`)

Leer una línea de texto desde la entrada estándar implica interactuar con el sistema operativo, una operación que puede fallar. Por ello, `read_line` devuelve un `Result` que debemos gestionar:

```rust,no_run
use std::io::{self, Write};

fn main() {
    let mut nombre = String::new();

    // print! (sin ln) no vacía el búfer automáticamente; flush() fuerza a mostrarlo antes de leer
    print!("Introduce tu nombre de usuario: ");
    io::stdout().flush().expect("Error al limpiar la salida estándar");

    // Leemos lo que escribe el usuario y lo guardamos dentro de `nombre`
    io::stdin()
        .read_line(&mut nombre)
        .expect("No se pudo leer la línea");

    // IMPORTANTE: read_line incluye el salto de línea ('\n' o '\r\n') al pulsar Enter.
    // `.trim()` elimina los espacios y saltos de línea sobrantes.
    let nombre_limpio = nombre.trim();

    println!("¡Hola, {}! Bienvenido a Rust.", nombre_limpio);
}
```

## Convertir texto leído a números (`.parse()`)

Como todo lo que entra por teclado llega como texto (`String`), si quieres leer un número debes convertirlo usando el método **`.parse()`**, que devuelve un `Result` por si el usuario escribe letras en lugar de dígitos:

```rust,no_run
use std::io;

fn main() {
    println!("Escribe un puerto de red (1 - 65535):");

    let mut entrada = String::new();
    io::stdin()
        .read_line(&mut entrada)
        .expect("Fallo al leer teclado");

    // Indicamos el tipo destino (`u16`) con turbofish `::<u16>` o anotando la variable
    match entrada.trim().parse::<u16>() {
        Ok(puerto) => println!("Puerto válido configurado: {}", puerto),
        Err(_) => println!("Error: debes introducir un número válido entre 1 y 65535."),
    }
}
```

## Formateo avanzado con `println!`

La macro `println!` ofrece especificadores muy útiles dentro de las llaves `{}` para dar formato profesional a tus salidas:

```rust
fn main() {
    let pi = 3.14159265;
    let byte: u8 = 255;

    println!("Dos decimales: {:.2}", pi);           // 3.14
    println!("Hexadecimal: 0x{:X}", byte);          // 0xFF
    println!("Binario (8 bits): {:08b}", byte);     // 11111111
    println!("Alineado derecha: |{:>10}|", "Rust"); // |      Rust|
}
```

