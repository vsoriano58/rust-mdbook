# Bucles en Rust

Rust dispone de tres tipos de bucles diseñados para cubrir cualquier necesidad de repetición de forma clara y segura: **`loop`**, **`while`** y **`for`**.

## 1. Bucle infinito con `loop`

La palabra clave `loop` crea un bucle infinito que se repite sin parar hasta que tú le indiques explícitamente que se detenga mediante **`break`**. También puedes usar **`continue`** para saltar directamente a la siguiente iteración.

Una característica única de Rust es que **`loop` es una expresión que puede devolver un valor** colocándolo justo después de `break`:

```rust
fn main() {
    let mut contador = 0;

    let resultado = loop {
        contador += 1;

        if contador == 10 {
            // Salimos del bucle y devolvemos el valor calculado
            break contador * 2;
        }
    };

    println!("El resultado del bucle es: {}", resultado); // 20
}
```

Este patrón es muy útil en tareas que deben reintentarse hasta tener éxito, como esperar una conexión de red o leer un sensor.

## 2. Bucle condicional con `while`

Cuando quieras repetir un bloque de código **mientras una condición sea verdadera**, usa `while`:

```rust
fn main() {
    let mut cuenta_atras = 3;

    while cuenta_atras > 0 {
        println!("{}...", cuenta_atras);
        cuenta_atras -= 1;
    }

    println!("¡Despegue! 🚀");
}
```

## 3. Bucle iterador con `for` (El más recomendado)

Cuando necesitas recorrer una colección de elementos o repetir algo un número concreto de veces, **`for` es el bucle más seguro y rápido en Rust**.

A diferencia de recorrer un array usando índices con `while` (donde podrías salirte de los límites o hacer que el programa compruebe el tamaño en cada vuelta), `for` recorre los elementos directamente sin riesgo de errores de índice:

```rust
fn main() {
    let numeros = [1, 2, 3, 4, 5];

    for elemento in numeros {
        println!("Valor: {}", elemento);
    }
}
```

