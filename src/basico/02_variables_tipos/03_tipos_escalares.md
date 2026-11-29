# Tipos escalares

Rust es un lenguaje de **tipado estático**: el compilador debe conocer el tipo exacto de todas las variables en tiempo de compilación. Aunque casi siempre deduce el tipo automáticamente (*inferencia de tipos*), hay ocasiones en las que debemos indicarlo escribiendo `: tipo` después del nombre.

Un **tipo escalar** representa un único valor. Rust tiene cuatro tipos escalares principales:

## 1. Enteros (*Integers*)

Son números sin parte decimal. Se dividen en enteros **con signo** (`i`, pueden ser negativos o positivos) y **sin signo** (`u`, solo positivos o cero), seguidos del número de bits que ocupan en memoria:

| Tamaño | Con signo | Sin signo |
| :--- | :--- | :--- |
| 8 bits | `i8` | `u8` |
| 16 bits | `i16` | `u16` |
| 32 bits | `i32` *(por defecto)* | `u32` |
| 64 bits | `i64` | `u64` |
| 128 bits | `i128` | `u128` |
| Arquitectura | `isize` | `usize` |

* **`isize` y `usize`:** Dependen de la arquitectura del ordenador (64 bits en sistemas modernos de 64 bits). `usize` se usa constantemente para indexar colecciones y medir tamaños en memoria.
* **Separador visual:** Puedes usar guiones bajos (`_`) en números largos para leerlos mejor sin alterar su valor (por ejemplo, `1_000_000`).

```rust
fn main() {
    let edad: u8 = 35;
    let temperatura: i32 = -5;
    let poblacion = 47_500_000; // Rust deduce i32 por defecto
    let hex_color = 0xff_00_aa; // Notación hexadecimal

    println!("Edad: {}, Temp: {}, Población: {}, Hex: {}", edad, temperatura, poblacion, hex_color);
}
```

## 2. Flotantes (*Floating-Point*)

Son números con decimales. Rust dispone de dos tamaños según la precisión que necesites:

* **`f32`:** Precisión simple (32 bits).
* **`f64`:** Precisión doble (64 bits). **Es el tipo por defecto** en CPUs modernas porque ofrece mayor exactitud prácticamente a la misma velocidad.

```rust
fn main() {
    let pi = 3.141592;      // f64 por defecto
    let precio: f32 = 19.99; // f32 explícito

    println!("Pi: {}, Precio: {}", pi, precio);
}
```

## 3. Booleanos (`bool`)

Representan valores de verdad y ocupan 1 byte en memoria. Solo tienen dos valores posibles: **`true`** o **`false`**.

```rust
fn main() {
    let activo = true;
    let tiene_permiso: bool = false;

    println!("Activo: {}, Permiso: {}", activo, tiene_permiso);
}
```

## 4. Caracteres (`char`)

El tipo `char` representa un único carácter y se escribe siempre entre **comillas simples (`' '`)** (las comillas dobles `" "` se reservan para cadenas de texto).

A diferencia de lenguajes como C, donde un `char` ocupa 1 byte ASCII, en Rust un `char` ocupa **4 bytes** y representa un **Valor Escalar Unicode**. Esto significa que puede almacenar letras acentuadas, caracteres chinos, símbolos matemáticos e incluso emojis.

```rust
fn main() {
    let letra = 'R';
    let vocal_acentuada: char = 'á';
    let emoji = '🦀';

    println!("{} {} {}", letra, vocal_acentuada, emoji);
}
```

