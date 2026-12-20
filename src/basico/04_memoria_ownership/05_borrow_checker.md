# Las reglas del Borrow Checker

El componente del compilador encargado de vigilar todos los préstamos se llama **Borrow Checker** (comprobador de préstamos). Para garantizar que tu programa nunca sufra errores de memoria ni condiciones de carrera (*data races*), aplica **dos reglas estrictas** en cualquier ámbito:

1. **Puedes tener tantas referencias inmutables (`&T`) como quieras al mismo tiempo, O bien una única referencia mutable (`&mut T`), pero nunca ambas a la vez.**
2. **Las referencias deben ser siempre válidas** (nunca pueden apuntar a un dato que ya ha sido destruido).

## Lectores vs. Escritor único

Piensa en un documento compartido en red: muchas personas pueden leerlo a la vez sin problemas, pero si alguien está editándolo, nadie más debería leerlo ni editarlo hasta que termine, para evitar leer datos a medias o sobrescribir cambios.

```rust,compile_fail
fn main() {
    let mut s = String::from("Rust");

    let r1 = &s;     // ✅ Préstamo inmutable 1 (ok)
    let r2 = &s;     // ✅ Préstamo inmutable 2 (ok)
    let r3 = &mut s; // ❌ Error: no puedes prestar como mutable mientras hay préstamos inmutables activos

    println!("{}, {}, y {}", r1, r2, r3);
}
```

<p class="mi-parrafo-destacado">
    Al llegar a la línea <code>let r3 = &mut s</code>, las referencias <code>r1</code> y <code>r2</code> están activas porque se utilizan el la última lína <code>println!()</code>
</p>

### El ámbito de uso real (*Non-Lexical Lifetimes*)

El compilador de Rust es muy inteligente: el préstamo de una referencia termina **en el último punto donde se utiliza**, no necesariamente al final de la llave `}`.

```rust
fn main() {
    let mut s = String::from("Rust");

    let r1 = &s;
    let r2 = &s;
    println!("Lectura: {} y {}", r1, r2);
    // A partir de esta línea, r1 y r2 ya no se vuelven a usar nunca más.

    // ✅ Ahora sí es totalmente válido crear una referencia mutable
    let r3 = &mut s;
    r3.push_str(" es genial");
    println!("Escritura: {}", r3);
}
```

