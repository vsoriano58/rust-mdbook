# Vectores (`Vec<T>`)

Cuando necesitas una lista de elementos **del mismo tipo** cuyo tamaño pueda **crecer o reducirse mientras se ejecuta el programa**, utilizas un **Vector (`Vec<T>`)**.

A diferencia de los arrays, los vectores guardan sus elementos de forma contigua en el **Heap**, por lo que no implementan el trait `Copy` y siguen las reglas estándar de *Ownership*.

En la notación `Vec<T>`, `T` se denomina *genérico*. La letra `T` actúa como un comodín, es decir, podemos particularizar la expresión para distintos tipos de datos y obtener, por ejemplo `Vec<i32>`, `Vec<String>`, o por cualquier tipo de dato que nosotros definamos. Veremos más adelante que podemos imponer restricciones de forma que no todos los tipos de datos puedan sustituir a `T`.

## Creación e inserción de elementos

Puedes crear un vector vacío con `Vec::new()` o inicializarlo directamente con datos usando la macro **`vec![]`**:

```rust
fn main() {
    // 1. Vector vacío (necesita 'mut' para añadir datos)
    let mut puntuaciones: Vec<i32> = Vec::new();
    puntuaciones.push(100);
    puntuaciones.push(250);
    puntuaciones.push(180);

    // 2. Vector inicializado con la macro vec! (Rust deduce Vec<&str>)
    let mut lenguajes = vec!["Rust", "C", "Python"];
    lenguajes.push("Go");

    // Eliminar y recuperar el último elemento con .pop()
    if let Some(ultimo) = lenguajes.pop() {
        println!("Se eliminó: {}", ultimo);
    }

    println!("Puntuaciones: {:?}", puntuaciones);
    println!("Lengiajes: {:?}", lenguajes);
}
```

## Lectura segura: `[indice]` vs `.get(indice)`

Existen dos formas de leer un elemento de un vector:

1. **Con corchetes (`v[i]` o `&v[i]`):** Es directo, pero si el índice no existe, el programa entra en **pánico** y se cierra.
2. **Con el método `.get(i)`:** Devuelve un tipo `Option<&T>` (`Some(&valor)` si existe, o `None` si está fuera de rango). **Es la forma recomendada** cuando el índice viene del exterior o puede fallar.

```rust
fn main() {
    let colores = vec!["Rojo", "Verde", "Azul"];

    // Forma directa (peligrosa si el índice no es seguro)
    let primero = colores[0];
    let segundo = &colores[1];

    println!("Primer color: {}", primero);
    println!("Segundo color: {}", segundo);

    // Forma segura con .get()
    match colores.get(10) {
        Some(color) => println!("Color encontrado: {}", color),
        None => println!("No existe ningún color en la posición 10."),
    }
}
```

## Recorrer y modificar un vector

Puedes recorrer los elementos de un vector usando referencias inmutables o mutables:

```rust
fn main() {
    let mut precios = vec![10, 20, 30];

    // Recorrer modificando cada elemento en su sitio (&mut)
    for precio in &mut precios {
        *precio += 5; // '*' desreferencia para modificar el valor original
    }

    // Recorrer solo para leer (&)
    for precio in &precios {
        println!("Nuevo precio: {} €", precio);
    }
}
```

