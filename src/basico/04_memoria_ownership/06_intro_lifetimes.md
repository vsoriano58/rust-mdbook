# Introducción a los Lifetimes

La segunda regla del *Borrow Checker* dice que **toda referencia debe ser siempre válida**. Esto significa que el compilador impide crear **referencias colgantes** (*dangling references*): punteros que apuntan a una zona de memoria que ya fue liberada.

A la duración durante la cual una referencia es válida se le llama **Lifetime** (tiempo de vida).

## Cómo evita Rust una referencia colgante

Observa este ejemplo donde un bloque interno crea un dato y un bloque externo intenta quedarse con una referencia a él:

```rust,compile_fail
fn main() {
    let referencia;

    {
        let dato_temporal = String::from("Soy temporal");
        referencia = &dato_temporal; // ❌ Error: `dato_temporal` no vive lo suficiente
    } // <--- Aquí se destruye `dato_temporal`

    // ⬇️❌ Si esto compilara, `referencia` apuntaría a memoria vacía o basura
    println!("{}", referencia);
}
```

El compilador compara el tiempo de vida de `referencia` (que llega hasta el `println!`) con el de `dato_temporal` (que muere al cerrarse la llave interna). Como el dato muere antes que la referencia, **rechaza el programa**.

## Una regla mental sencilla

> **El propietario siempre debe vivir al menos tanto tiempo como cualquiera de sus referencias.**

En el día a día, el compilador deduce los *lifetimes* automáticamente sin que tengas que escribir nada especial. Más adelante, en el **Nivel de Ampliación**, veremos cómo escribir anotaciones explícitas de tiempo de vida (como `'a`) cuando diseñemos funciones o estructuras complejas que almacenen referencias en su interior.

