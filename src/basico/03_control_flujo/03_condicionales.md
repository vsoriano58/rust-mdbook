# Condicionales (`if` / `else`)

Las estructuras condicionales permiten ejecutar distintos caminos de código según se cumpla o no una condición.

## Sintaxis básica

En Rust, la condición de un `if` **no necesita ir entre paréntesis**, pero el bloque de código siempre debe ir delimitado por llaves `{}`:

```rust
fn main() {
    let numero = 7;

    if numero < 5 {
        println!("El número es menor que 5");
    } else if numero == 5 {
        println!("El número es exactamente 5");
    } else {
        println!("El número es mayor que 5");
    }
}
```

## La condición debe ser estrictamente `bool`

A diferencia de lenguajes como C, Python o JavaScript, **Rust nunca convierte números ni cadenas en booleanos de forma automática**. Si escribes `if numero { ... }`, el compilador dará un error porque espera un `bool` (`true` o `false`), no un entero.

```rust
fn main() {
    let intentos = 3;

    // ✅ Debemos hacer la comparación explícita
    if intentos > 0 {
        println!("Aún te quedan {} intentos.", intentos);
    }
}
```

## Usar `if` dentro de una sentencia `let`

Como `if` es una **expresión**, puede devolver un valor y asignarse directamente a una variable. Esto sustituye al operador ternario (`condicion ? a : b`) de otros lenguajes de forma mucho más legible:

```rust
fn main() {
    let es_vip = true;

    // Cada rama devuelve un valor sin punto y coma
    let descuento = if es_vip { 20 } else { 5 };

    println!("Tienes un descuento del {}%", descuento);
}
```

> **Regla importante:** Cuando uses `if` para asignar un valor, **todas las ramas deben devolver exactamente el mismo tipo de dato**. No puedes devolver un número entero en el `if` y un texto en el `else`, ya que Rust necesita conocer el tipo exacto de la variable `descuento` en tiempo de compilación.

