# Propagación limpia con el operador `?`

En el Nivel Básico vimos que el operador **`?`** extrae el valor de un `Ok(T)` o sale de la función devolviendo inmediatamente el `Err(E)`. Pero su verdadera potencia reside en lo que hace por debajo cuando **combinas operaciones que devuelven distintos tipos de error**.

## ¿Qué hace `?` internamente?

Cuando escribes `expresion?`, el compilador lo traduce aproximadamente a esto:

```rust,ignore
match expresion {
    Ok(valor) => valor,
    Err(error) => return Err(From::from(error)),
}
```

Fíjate en esa llamada: **`From::from(error)`**. 

Esto significa que si tu función devuelve `Result<T, MiError>` y llamas a una función que devuelve `Result<U, OtroError>`, el operador `?` **convertirá automáticamente `OtroError` en `MiError`**, siempre que exista una implementación del trait `From<OtroError> for MiError`.

## Ejemplo práctico: Encadenando lecturas y conversiones

Imagina una función que lee un archivo con un número de puerto y lo convierte a `u16`. Aquí intervienen dos errores distintos (`std::io::Error` y `std::num::ParseIntError`):

```rust
use std::fs;
use std::error::Error;

// Usamos Box<dyn Error> como tipo de error genérico capaz de envolver cualquier error estándar
fn leer_puerto_desde_archivo(ruta: &str) -> Result<u16, Box<dyn Error>> {
    // 1. fs::read_to_string devuelve Result<String, io::Error>
    // El operador `?` convierte io::Error a Box<dyn Error> automáticamente
    let contenido = fs::read_to_string(ruta)?;

    // 2. .parse() devuelve Result<u16, ParseIntError>
    // El operador `?` convierte ParseIntError a Box<dyn Error> automáticamente
    let puerto: u16 = contenido.trim().parse()?;

    Ok(puerto)
}

fn main() {
    match leer_puerto_desde_archivo("puerto.txt") {
        Ok(p) => println!("Puerto leído: {}", p),
        Err(e) => println!("No se pudo obtener el puerto: {}", e),
    }
}
```

<div class="mi-parrafo-destacado">

### 💻 ¡Te toca practicar! Experimentando con `Box<dyn Error>`

1. Crea un proyecto nuevo con `cargo new mi_proyecto` y copia el código anterior dentro de `src/main.rs`.
2. Crea un archivo llamado `puerto.txt` en la raíz del proyecto (al mismo nivel que `Cargo.toml` y la carpeta `src/`) con una sola línea que contenga el número `3000`.
3. **Prueba 1 (camino correcto):** Ejecuta `cargo run` y verifica que muestra `Puerto leído: 3000`.
4. **Prueba 2 (error de conversión):** Abre `puerto.txt`, sustituye `3000` por `puerto=3000` y vuelve a ejecutar `cargo run`. Observa cómo falla el `.parse()?` devolviendo un `ParseIntError`.
5. **Prueba 3 (error de lectura):** Vuelve a dejar `3000` dentro del archivo, pero renombra el fichero a `mi_puerto.txt`. Ejecuta `cargo run` por última vez y comprueba cómo falla ahora `fs::read_to_string()?` devolviendo un `io::Error`.

Fíjate en cómo la misma función ha sido capaz de capturar y devolver **dos tipos de error totalmente distintos** bajo el paraguas común de `Box<dyn Error>`.

</div>

## El operador `?` también funciona con `Option<T>`

Puedes usar `?` dentro de funciones que devuelvan `Option<T>` para cortar la ejecución si algún paso intermedio devuelve `None`:

```rust
fn obtener_inicial_apellido(nombre_completo: &str) -> Option<char> {
    let mut partes = nombre_completo.split_whitespace();
    let _nombre = partes.next()?;   // Si no hay nombre, devuelve None
    let apellido = partes.next()?;  // Si no hay apellido, devuelve None
    apellido.chars().next()         // Devuelve la primera letra o None
}

fn main() {
    println!("Inicial 1: {:?}", obtener_inicial_apellido("Ada Lovelace")); // Some('L')
    println!("Inicial 2: {:?}", obtener_inicial_apellido("Platón"));       // None
}
```

