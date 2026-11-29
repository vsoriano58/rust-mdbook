# La ausencia de `null` (`Option<T>`)

Tony Hoare, inventor de la referencia nula (`null`) en 1965, la llamó *"su error de los mil millones de dólares"*. El problema de `null` es que cualquier variable puede estar vacía sin que el compilador te avise, provocando fallos críticos en ejecución cuando intentas usarla.

**En Rust no existe `null`.** En su lugar, la biblioteca estándar incluye un `enum` genérico llamado **`Option<T>`** que obliga a gestionar explícitamente la posibilidad de que un valor exista o esté ausente.

## Definición de `Option<T>`

Viene incluido automáticamente en todos los programas de Rust (no hace falta importarlo) y tiene esta forma:

```rust
enum Option<T> {
    Some(T), // Contiene un valor de tipo T
    None,    // No contiene ningún valor (ausencia)
}
```
Recordemos que `T` representa a cualquier tipo de dato. Por tanto, una función que devuelva por ejemplo un `Option<i64>`, tendrá que devolver un `Some(i64)` o un `None`.


## Cómo trabajar con `Option<T>`

El compilador **no te permite** usar un `Option<i32>` como si fuera un `i32` normal. Antes debes extraer el valor comprobando si es `Some` o `None`:

```rust
fn buscar_usuario(id: u32) -> Option<String> {
    if id == 1 {
        Some(String::from("Halcón68"))
    } else {
        None
    }
}

fn main() {
    let resultado = buscar_usuario(1);

    // 1. Manejo completo con `match`
    match resultado {
        Some(nombre) => println!("Usuario encontrado: {}", nombre),
        None => println!("Usuario no encontrado en la base de datos."),
    }

    // 2. Valor por defecto cómodo con `.unwrap_or()`
    let invitado = buscar_usuario(99).unwrap_or(String::from("Anónimo"));
    println!("Nombre asignado: {}", invitado);
}
```

Gracias a `Option<T>`, cada vez que tienes una variable Option de tipo `String`, `i32` o cualquier otro tipo normal en Rust, tienes la **garantía absoluta** de que contiene un dato real o None, y nunca será nulo.

El `.unwrap_or(String::from("Anónimo"))`en la expresión:

```rust
  let invitado = buscar_usuario(99).unwrap_or(String::from("Anónimo"));
```

Permite desempaquetar la expresión `buscar_usuario(99)`, que es una variante de `Option`, y si contiene un valor real se copia en la variable `invitado` pero si contiene `None` entrega el valor `"Anonimo"` a la misma variable `invitado`.
