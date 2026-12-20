# El Trait `Copy`

Aunque estudiaremos la gestión de memoria en profundidad en el Capítulo 4, hay un concepto clave que conviene entender desde hoy mismo: **qué ocurre cuando asignas una variable a otra**.

Observa este ejemplo con números enteros:

```rust
fn main() {
    let a = 42;
    let b = a; // Se copia el valor de 'a' en 'b'

    // Ambas variables siguen siendo totalmente válidas
    println!("a = {}, b = {}", a, b);
}
```

En este caso, `a` vale `42` y `b` recibe una copia exacta del número `42`. Ambas variables son independientes; si modificas una, la otra no se entera.

## ¿Por qué ocurre esto?

Todos los **tipos escalares** que acabamos de ver (enteros, flotantes, booleanos y caracteres) tienen un tamaño fijo, pequeño y conocido en tiempo de compilación. Por ello, Rust los guarda directamente en una zona de memoria ultrarrápida llamada **Stack** (pila).

Para indicar que un tipo de dato es tan ligero y seguro que puede duplicarse bit a bit sin coste alguno, Rust le otorga una propiedad especial llamada **el Trait `Copy`**.

## Tipos que implementan `Copy`

* Todos los tipos enteros (`i32`, `u8`, `usize`, etc.).
* Todos los tipos flotantes (`f32`, `f64`).
* El tipo booleano (`bool`).
* El tipo carácter (`char`).
* Tuplas y arrays, **siempre y cuando** todos los elementos que contengan implementen también `Copy`.

> **Adelanto importante:** Más adelante veremos tipos complejos como `String` (texto dinámico) o `Vec` (vectores) que **no** tienen el trait `Copy` porque viven en otra zona de memoria llamada *Heap*. En esos casos, asignar `let b = a;` no copia el dato, sino que como veremos **mueve** su propiedad. ¡Saber distinguir si un tipo es `Copy` o no te ahorrará muchos quebraderos de cabeza!

