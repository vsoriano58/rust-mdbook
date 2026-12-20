# Referencias y Borrowing

Tener que mover la propiedad de un dato cada vez que lo pasas a una función (y tener que devolverlo para seguir usándolo) sería muy incómodo. 

Para solucionar esto, Rust permite **prestar** un valor sin entregar su propiedad. A esta acción se le llama **Borrowing** (préstamo), y se realiza creando una **referencia** con el símbolo **`&`**.

## Referencias inmutables (`&T`)

Una referencia apunta a un valor perteneciente a otro propietario, pero **no posee el dato**. Por lo tanto, cuando la referencia deja de usarse, el dato original no se borra de la memoria.

```rust
fn main() {
    let texto = String::from("Aprendiendo Rust");

    // Pasamos una referencia (&texto), no el texto en sí
    let longitud = calcular_longitud(&texto);

    // ✅ 'texto' sigue siendo válido porque nunca cedimos su propiedad
    println!("La frase '{}' tiene {} bytes.", texto, longitud);
}

// La firma indica que recibe una referencia a un String (&String)
fn calcular_longitud(s: &String) -> usize {
    s.len()
} // 's' sale del ámbito, pero como no es propietaria, no destruye el String
```

Por defecto, las referencias son **inmutables**: puedes leer el dato al que apuntan, pero no puedes modificarlo.

## Referencias mutables (`&mut T`)

Si necesitas que una función modifique un dato prestado sin tomar su propiedad, debes crear una **referencia mutable** usando **`&mut`**:

```rust
fn main() {
    // 1. La variable original debe ser mutable
    let mut saludo = String::from("Hola");

    // 2. Pasamos un préstamo mutable (&mut)
    agregar_nombre(&mut saludo);

    println!("{}", saludo); // Imprime: "Hola, Halcón68!"
}

// 3. La función acepta una referencia mutable (&mut String)
fn agregar_nombre(texto: &mut String) {
    texto.push_str(", Halcón68!");
}
```

