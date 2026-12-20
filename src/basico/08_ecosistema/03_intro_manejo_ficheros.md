# Introducción al manejo de ficheros

En los programas reales, los datos no suelen quedarse únicamente en la memoria o en la consola: necesitamos guardarlos en disco para que persistan cuando el programa termine, o leer información almacenada previamente.

En el módulo `std::fs` (*File System*), Rust ofrece herramientas muy cómodas para trabajar con ficheros de texto sin complicarnos demasiado. Aquí aprenderás las cinco operaciones esenciales que necesitarás en los ejercicios prácticos de este nivel.

---

## Escribir un fichero de texto completo (`fs::write`)

La forma más directa de crear un fichero y guardar texto en él es mediante la función `std::fs::write`.

```rust
use std::fs;

fn main() {
    let contenido = "Hola, Rust.\nEsta es la segunda línea de nuestro fichero.\n";

    // Si el fichero no existe, lo crea. Si ya existe, sobrescribe su contenido.
    match fs::write("notas.txt", contenido) {
        Ok(_) => println!("Fichero guardado correctamente."),
        Err(e) => println!("Error al escribir el fichero: {}", e),
    }
}
```

<div class="mi-parrafo-destacado">

**¡Cuidado con sobrescribir!** La función `fs::write` reemplaza por completo el contenido anterior si el archivo ya existía. Para añadir líneas sin borrar lo anterior, usaremos `OpenOptions` un poco más abajo.

</div>

---

## Leer un fichero de texto completo (`fs::read_to_string`)

Para cargar todo el contenido de un archivo de texto dentro de un `String` de una sola vez, disponemos de `std::fs::read_to_string`:

```rust
use std::fs;

fn main() {
    match fs::read_to_string("notas.txt") {
        Ok(texto) => {
            println!("Contenido del fichero:\n{}", texto);
        }
        Err(e) => {
            println!("No se pudo leer el fichero: {}", e);
        }
    }
}
```

Fíjate en que ambas funciones devuelven un `Result`:
* `fs::write` devuelve `Result<(), std::io::Error>` (si todo va bien, devuelve `Ok(())`).
* `fs::read_to_string` devuelve `Result<String, std::io::Error>` (si todo va bien, entrega el `String` con todo el texto).

---

## Control más fino con `File` y los *traits* `Read` y `Write`

Cuando trabajas directamente con el manejador del archivo (`std::fs::File`), debes importar también los *traits* `std::io::Read` y `std::io::Write`, que son los que dotan a `File` de los métodos para leer y escribir:

```rust
use std::fs::File;
use std::io::{Read, Write};

fn main() -> std::io::Result<()> {
    // 1. Creamos el archivo y escribimos en él
    let mut archivo_salida = File::create("registro.txt")?;
    archivo_salida.write_all(b"Inicio del registro en Rust\n")?;

    // 2. Abrimos el archivo y leemos su contenido en un String
    let mut archivo_entrada = File::open("registro.txt")?;
    let mut contenido = String::new();
    archivo_entrada.read_to_string(&mut contenido)?;

    println!("Leído desde File:\n{}", contenido);
    Ok(())
}
```

### Detalles clave de este ejemplo
* **`b"..."` (literal de bytes):** El método `write_all` espera una porción de bytes (`&[u8]`). Al anteponer una `b` a las comillas, Rust convierte la cadena directamente en bytes (también podrías usar `texto.as_bytes()`).
* **Cierre automático (RAII):** En Rust **no necesitas llamar a `.close()`**. Cuando `archivo_salida` y `archivo_entrada` salen de su ámbito al terminar `main`, Rust cierra los ficheros automáticamente.

---

## Añadir texto al final sin borrar (`OpenOptions`)

Tanto `fs::write` como `File::create` borran el archivo si ya existía. Cuando necesitamos ir añadiendo líneas nuevas al final —por ejemplo, en un archivo de registro (*log*) o en una lista de tareas—, utilizamos **`std::fs::OpenOptions`** siguiendo el patrón *builder* (encadenando opciones):

```rust
use std::fs::OpenOptions;
use std::io::Write;

fn main() -> std::io::Result<()> {
    let mut archivo = OpenOptions::new()
        .create(true) // Lo crea si todavía no existe
        .append(true) // Añade el texto al final sin borrar lo anterior
        .open("registro.txt")?;

    writeln!(archivo, "Nueva entrada añadida al registro.")?;

    println!("Línea añadida correctamente.");
    Ok(())
}
```

* **`.create(true)`**: Evita un error si es la primera vez que ejecutamos el programa y el fichero aún no existe.
* **`.append(true)`**: Sitúa el cursor de escritura al final del fichero.
* **`writeln!(archivo, ...)`**: Funciona exactamente igual que `println!`, pero escribe el texto (con su salto de línea final) dentro del archivo en lugar de hacerlo en la consola.

---

## Leer un fichero línea a línea (`BufReader`)

Si un archivo tiene miles de líneas, cargarlo entero en memoria con `read_to_string` puede ser poco eficiente. Para leerlo poco a poco y procesarlo línea a línea, envolvemos el `File` dentro de un **`std::io::BufReader`** (lector con *buffer*):

```rust
use std::fs::File;
use std::io::{BufRead, BufReader};

fn main() -> std::io::Result<()> {
    let archivo = File::open("registro.txt")?;
    let lector = BufReader::new(archivo);

    // .lines() devuelve un iterador sobre cada línea del fichero
    for (indice, linea) in lector.lines().enumerate() {
        let texto_linea = linea?; // Cada línea puede dar un error de lectura
        println!("Línea {}: {}", indice + 1, texto_linea);
    }

    Ok(())
}
```

* **`BufRead`**: Es el *trait* que habilita el método `.lines()` sobre `BufReader`.
* **Iterador limpio**: El método `.lines()` elimina automáticamente el salto de línea (`\n` o `\r\n`) del final de cada frase, entregándote cada línea lista para analizarla.

---

## Resumen rápido: ¿Qué herramienta elegir?

| Necesidad | Herramienta en `std` |
| :--- | :--- |
| Guardar un `String` completo (sobrescribiendo) | `fs::write("ruta", texto)` |
| Leer todo el archivo a un `String` de golpe | `fs::read_to_string("ruta")` |
| Añadir líneas al final sin perder lo anterior | `OpenOptions::new().create(true).append(true)` |
| Procesar archivos grandes línea a línea | `BufReader::new(archivo).lines()` |

