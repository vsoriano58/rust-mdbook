# Conversión de tipos (Casting)

Rust es extremadamente estricto con los tipos numéricos: **nunca realiza conversiones automáticas (implícitas)** entre distintos tipos, ni siquiera si parecen compatibles.

Por ejemplo, no puedes sumar un entero `i32` con un flotante `f64`, ni un `u8` con un `u32` directamente:

```rust,compile_fail
fn main() {
    let entero: i32 = 10;
    let decimal: f64 = 2.5;

    // ⬇️❌ Error de compilación: no se puede sumar i32 con f64
    let resultado = entero + decimal;
}
```

Para operar con ellos, debes convertir uno de los valores de forma explícita.

## Conversión explícita con la palabra clave `as`

Para convertir entre tipos primitivos (numéricos, booleanos o caracteres), se utiliza el operador **`as`**:

```rust
fn main() {
    let entero: i32 = 10;
    let decimal: f64 = 2.5;

    // Convertimos 'entero' a f64 antes de sumar
    let resultado = (entero as f64) + decimal;
    println!("Resultado: {}", resultado); // 12.5

    // También podemos convertir de decimal a entero (trunca los decimales)
    let truncado = decimal as i32;
    println!("Truncado: {}", truncado); // 2
}
```

## Precauciones al usar `as`

El operador `as` es muy directo, pero debes tener cuidado en dos situaciones:

1. **Pérdida de decimales:** Al convertir un flotante a entero (`2.9 as i32`), Rust **no redondea**, simplemente corta la parte decimal y devuelve `2`.
2. **Desbordamiento (*Truncation*):** Si conviertes un número grande a un tipo más pequeño donde no cabe, el valor se recortará silenciosamente. Por ejemplo, `300_u16 as u8` dará `44` (porque un `u8` solo llega hasta `255`).

```rust
fn main() {
    let numero_grande: u16 = 300;
    let numero_pequeno = numero_grande as u8;

    println!("300 convertido a u8 es: {}", numero_pequeno); // 44
}
```

> **Consejo:** Usa `as` cuando estés seguro de que el valor cabe en el tipo de destino (por ejemplo, pasar de `u8` a `u32`). Más adelante aprenderemos métodos seguros como `try_into()` para detectar si una conversión se desborda.

