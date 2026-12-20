# Lifetimes en funciones y reglas de elisión

Si siempre tuviéramos que escribir `'a` en cada referencia de cada función, programar en Rust sería agotador. Por ejemplo, esta función compila perfectamente sin escribir ni un solo lifetime:

```rust
fn primera_palabra(texto: &str) -> &str {
    texto.split_whitespace().next().unwrap_or("")
}

fn main() {
    println!("{}", primera_palabra("Hola mundo Rust"));
}
```

Esto ocurre porque el equipo de Rust incorporó en el compilador las **Reglas de Elisión de Lifetimes** (*Lifetime Elision Rules*): patrones tan predecibles que el compilador rellena las anotaciones `'a` por ti automáticamente.

## Las 3 reglas de elisión del compilador

Cuando el compilador analiza la firma de una función sin lifetimes explícitos, aplica estas tres reglas en orden:

1. **Cada parámetro que sea una referencia recibe su propio parámetro de lifetime distinto.**
   * `fn foo(x: &i32, y: &i32)` se traduce internamente a `fn foo<'a, 'b>(x: &'a i32, y: &'b i32)`.
2. **Si hay exactamente un parámetro de entrada por referencia, ese mismo lifetime se asigna automáticamente a todas las referencias de salida.**
   * `fn primera_palabra(texto: &str) -> &str` se traduce a `fn primera_palabra<'a>(texto: &'a str) -> &'a str`.
3. **Si hay varios parámetros por referencia, pero uno de ellos es `&self` o `&mut self` (es decir, es un método de una `struct`), el lifetime de `self` se asigna a todas las referencias de salida.**

## Cuándo SÍ debes escribirlos a mano

Solo tendrás que anotar lifetimes manualmente cuando el compilador aplique las tres reglas anteriores y **aún quede alguna referencia de salida sin lifetime asignado**.

Ese es exactamente el caso de nuestra función `mas_larga(x: &str, y: &str) -> &str`:
* Aplicamos la regla 1. Nos queda: `mas_larga<'a, 'b>(x: &'a str, y: &'b str) -> &str`:
* Tiene **dos** parámetros de entrada por referencia (no aplica la regla 2).
* No es un método con `&self` (no aplica la regla 3).
* **Conclusión:** El lifetime de salida queda sin deducir y el compilador exige que el programador lo anote manualmente.


