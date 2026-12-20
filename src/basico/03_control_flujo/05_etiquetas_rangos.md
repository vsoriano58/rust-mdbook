# Etiquetas de bucle y rangos

Para sacar todo el partido a los bucles en Rust, conviene conocer dos herramientas muy prácticas: los **rangos** para generar secuencias numéricas y las **etiquetas** para controlar bucles anidados.

## Rangos (`..` y `..=`)

Cuando quieres ejecutar un bucle `for` un número determinado de veces, puedes usar un **rango** de la biblioteca estándar en lugar de crear un array manualmente:

* **`inicio..fin` (Rango exclusivo):** Incluye el inicio, pero **excluye** el número final. Por ejemplo, `1..5` genera `1, 2, 3, 4`.
* **`inicio..=fin` (Rango inclusivo):** Incluye tanto el inicio como el final. Por ejemplo, `1..=5` genera `1, 2, 3, 4, 5`.
* **`.rev()`:** Invierte el orden de cualquier rango.

```rust
fn main() {
    println!("Rango exclusivo (1..4):");
    for i in 1..4 {
        println!("i = {}", i);
    }

    println!("\nCuenta atrás con rango inclusivo invertido:");
    for numero in (1..=3).rev() {
        println!("{}...", numero);
    }
    println!("¡Listo!");
}
```

## Etiquetas de bucle (*Loop Labels*)

Si tienes un bucle dentro de otro bucle, por defecto `break` y `continue` solo afectan al bucle más interno en el que se encuentran.

Si necesitas salir de un bucle exterior desde dentro de uno interior, puedes ponerle una **etiqueta** al bucle exterior. Las etiquetas empiezan siempre con una **comilla simple (`'`)**, por ejemplo `'bucle_externo:`:

```rust
fn main() {
    let mut fila = 0;

    'externo: loop {
        println!("--- Fila {} ---", fila);
        let mut columna = 0;

        loop {
            println!("  Columna {}", columna);

            if fila == 1 && columna == 2 {
                println!("¡Objetivo encontrado! Saliendo de ambos bucles.");
                // Rompemos directamente el bucle etiquetado como 'externo
                break 'externo;
            }

            columna += 1;
            if columna == 3 {
                break; // Este break solo sale del bucle interno
            }
        }

        fila += 1;
    }
}
```

Las etiquetas también funcionan exactamente igual con `continue 'externo;` y se pueden aplicar tanto a `loop` como a `while` y `for`.

