# Closures (Funciones anónimas)

Un **Closure** (clausura) es una función anónima que puedes guardar dentro de una variable o pasar como argumento a otra función. 

A diferencia de las funciones normales (`fn`), los closures tienen dos ventajas clave:
1. **Sintaxis ultra compacta:** No suelen necesitar anotar los tipos de sus parámetros ni de retorno, porque el compilador los deduce por el contexto.
2. **Capturan su entorno:** Pueden leer y usar variables definidas en el ámbito donde fueron creados.

## Sintaxis básica

Los parámetros de un closure se escriben entre barras verticales **`|parametros|`** seguidos del cuerpo:

```rust
fn main() {
    // Closure guardado en una variable
    let multiplicar = |a: i32, b: i32| -> i32 { a * b };

    // Versión corta: Rust infiere tipos y no hacen falta llaves para una sola expresión
    let sumar_diez = |x| x + 10;

    println!("3 x 4 = {}", multiplicar(3, 4));
    println!("5 + 10 = {}", sumar_diez(5));
}
```

## Captura del entorno y la palabra clave `move`

Observa cómo un closure accede directamente a una variable externa (`factor`) sin que se la pasemos como parámetro:

```rust
fn main() {
    let factor = 3;

    // Captura `factor` por referencia inmutable automáticamente
    let escalar = |numero| numero * factor;

    println!("Resultado: {}", escalar(7)); // 21
    println!("Factor sigue disponible aquí: {}", factor);
}
```

### Forzar la toma de propiedad con `move`

Si quieres que el closure **tome la propiedad (*Ownership*)** de las variables que captura del entorno (algo imprescindible cuando envías un closure a otro hilo de ejecución), debes escribir la palabra clave **`move`** delante de los parámetros:

```rust
fn main() {
    let nombre = String::from("Halcón68");

    // `move` transfiere la propiedad de `nombre` al interior del closure
    let saludar = move || {
        println!("¡Bienvenido de nuevo, {}!", nombre);
    };

    saludar();
    // ❌ `nombre` ya no puede usarse aquí porque fue movido dentro del closure
}
```

