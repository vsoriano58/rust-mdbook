# Variables e inmutabilidad por defecto

En la mayoría de los lenguajes de programación, cuando creas una variable puedes modificar su valor libremente en cualquier momento. **En Rust ocurre justo lo contrario: todas las variables son inmutables por defecto.**

Cuando vinculas un valor a un nombre usando la palabra clave `let`, ese valor queda bloqueado y no puede cambiar.

```rust,compile_fail
fn main() {
    let puntos = 10;
    println!("Puntos iniciales: {}", puntos);

    // ⬇️❌ Error de compilación: no se puede asignar dos veces a una variable inmutable
    puntos = 20;
    println!("Puntos actuales: {}", puntos);
}
```

Si intentas compilar este código, el compilador te detendrá con un mensaje claro: `cannot assign twice to immutable variable 'puntos'`.

## ¿Por qué Rust hace esto?

La inmutabilidad por defecto no es un capricho; es una herramienta de diseño:

* **Evita errores silenciosos:** Si una parte de tu programa asume que un valor nunca cambiará, el compilador garantiza que otra parte del código no lo altere por accidente.
* **Facilita la lectura:** Cuando lees `let x = 5;`, sabes con total certeza que `x` siempre valdrá `5` mientras exista.

## Hacer una variable mutable con `mut`

Cuando realmente necesites que un dato cambie a lo largo del programa (como un contador o la posición de un jugador), debes indicarlo de forma explícita añadiendo la palabra clave **`mut`** después de `let`.

```rust
fn main() {
    let mut puntos = 10;
    println!("Puntos iniciales: {}", puntos);

    // ✅ Ahora sí es válido porque declaramos 'mut'
    puntos = 20;
    println!("Puntos actuales: {}", puntos);
}
```

Usar `mut` actúa como una señal visual para ti y para cualquier persona que lea tu código: *"atención, el valor de esta variable va a cambiar más adelante"*.
