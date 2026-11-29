# Sentencias vs. Expresiones

Para escribir código idiomático en Rust es fundamental entender la diferencia entre una **sentencia** (*statement*) y una **expresión** (*expression*). Rust es un lenguaje basado principalmente en expresiones, lo que lo hace muy conciso.

## ¿Cuál es la diferencia?

* **Sentencia:** Es una instrucción que realiza una acción pero **no devuelve ningún valor**. Terminan siempre con punto y coma (`;`). Por ejemplo, declarar una variable (`let x = 5;`) es una sentencia.
* **Expresión:** Es cualquier fragmento de código que **evalúa y produce un valor resultante**. Las expresiones **no llevan punto y coma al final**.

```rust
fn main() {
    // 'let y = ...' es una sentencia.
    // Todo el bloque entre llaves { ... } es una expresión que devuelve un valor.
    let y = {
        let x = 3;
        x + 1 // Sin punto y coma: esta expresión devuelve 4
    };

    println!("El valor de y es: {}", y); // Imprime 4
}
```

## El poder del punto y coma (`;`)

Si añades un punto y coma al final de una expresión, **la conviertes automáticamente en una sentencia**, lo que significa que deja de devolver su valor y en su lugar devuelve un tipo vacío llamado **tipo unidad `()`** (*unit type*).

Observa este error clásico al empezar con Rust:

```rust,compile_fail
fn main() {
    let n = doble(5);
    println!("El doble es: {}", n);
}

fn doble(x: i32) -> i32 {
    // ⬇️❌ Error de compilación: al poner ';', la función devuelve () en lugar de i32
    x * 2;
}
```

El compilador te avisará con un mensaje muy claro (`mismatched types: expected i32, found ()`) e incluso te sugerirá quitar el punto y coma.

## Cuándo usar `return`

Aunque la última expresión sin punto y coma es la forma estándar de devolver un dato, puedes usar `return` cuando necesites salir de una función antes de llegar al final:

```rust
fn dividir_seguro(dividendo: f64, divisor: f64) -> f64 {
    if divisor == 0.0 {
        return 0.0; // Salida anticipada
    }

    dividendo / divisor // Retorno normal al final
}

fn main() {
    println!("10 / 2 = {}", dividir_seguro(10.0, 2.0));
    println!("10 / 0 = {}", dividir_seguro(10.0, 0.0));
}
```

