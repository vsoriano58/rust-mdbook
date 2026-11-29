# Funciones y parámetros

Las funciones son los bloques de construcción fundamentales en Rust. De hecho, ya has estado usando la más importante de todas desde el principio: la función `main`, que actúa como punto de entrada de cualquier programa ejecutable.

Por convención, tanto los nombres de las funciones como los de las variables se escriben en **snake_case** (todo en minúsculas y con guiones bajos separando las palabras).

## Declaración y llamada

Para crear una función usamos la palabra clave `fn`, seguida del nombre, paréntesis y llaves `{}`:

```rust
fn main() {
    println!("Iniciando programa...");
    saludar();
}

fn saludar() {
    println!("¡Hola desde una función secundaria!");
}
```

A diferencia de lenguajes como C, **no importa si defines tus funciones antes o después de `main`**, siempre que estén en un ámbito visible para el compilador.

## Parámetros (tipos obligatorios)

Cuando una función necesita recibir datos para trabajar, definimos **parámetros** dentro de sus paréntesis. 

En Rust, **es obligatorio anotar el tipo de dato de cada parámetro**. El compilador nunca intenta adivinar los tipos en la firma de una función; esto garantiza que las interfaces de tus funciones sean siempre claras y sin ambigüedades.

```rust
fn main() {
    mostrar_temperatura(24, 'C');
}

fn mostrar_temperatura(grados: i32, unidad: char) {
    println!("La temperatura actual es de {}°{}", grados, unidad);
}
```

## Valores de retorno (`->`)

Las funciones también pueden devolver un resultado al código que las llamó. Para ello, indicamos el tipo de dato de salida después de una flecha **`->`** tras los paréntesis:

```rust
fn main() {
    let resultado = sumar(15, 27);
    println!("La suma es: {}", resultado);
}

fn sumar(a: i32, b: i32) -> i32 {
    a + b // Sin punto y coma: este valor se devuelve automáticamente
}
```

> **Fíjate en la última línea de `sumar`:** No lleva la palabra clave `return` ni punto y coma (`;`). Aunque Rust tiene la palabra `return` para salidas anticipadas, lo idiomático es devolver el último valor del bloque omitiendo el punto y coma. En el siguiente apartado veremos exactamente por qué funciona así.

