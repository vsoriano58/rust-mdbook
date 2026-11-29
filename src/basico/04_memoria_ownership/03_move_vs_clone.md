# Move vs. Clone

Ahora veamos qué sucede cuando asignas una variable a otra o la pasas a una función, dependiendo de si el dato vive en el **Stack** o en el **Heap**.

## El movimiento (*Move*) en datos del Heap

Observa qué ocurre cuando asignamos un `String` a otra variable:

```rust,compile_fail
fn main() {
    let s1 = String::from("datos importantes");
    let s2 = s1; // s1 se MUEVE a s2

    // ⬇️❌ Error de compilación: borrow of moved value: `s1`
    println!("s1 dice: {}", s1);
}
```

¿Por qué deja de ser válida `s1`? Recuerda la segunda regla del Ownership: **solo puede haber un propietario a la vez**.

Si `s1` y `s2` apuntaran a la misma memoria del Heap, cuando ambas salieran de su ámbito al final de `main`, ambas intentarían liberar la misma memoria dos veces (*double free error*), corrompiendo el programa.

Para evitarlo, Rust **mueve** la propiedad de `s1` a `s2` e invalida `s1` inmediatamente.

```text
   STACK                          HEAP
  ┌──────────┐
  │ s1 (❌)  │  (Invalidada)
  └──────────┘
  ┌──────────┐                  ┌─────────────────────┐
  │ s2 (✅)  ├─────────────────►│ "datos importantes" │
  └──────────┘                  └─────────────────────┘
```

Lo mismo ocurre si pasas `s1` como argumento a una función: la función toma la propiedad del `String` y `s1` deja de estar disponible en el lugar desde donde la llamaste.

## Duplicar datos explícitamente con `Clone`

Si realmente necesitas conservar ambas variables independientes con una copia completa de los datos en el Heap, debes llamar al método **`.clone()`**:

```rust
fn main() {
    let s1 = String::from("datos importantes");
    let s2 = s1.clone(); // Se duplica tanto el puntero como los datos en el Heap

    // ✅ Ahora ambas variables son válidas y propietarias de su propia memoria
    println!("s1 = '{}', s2 = '{}'", s1, s2);
}
```

> **Recuerda el Trait `Copy`:** Como vimos en el Capítulo 2, los tipos simples del Stack (como `i32`, `bool` o `char`) **nunca se mueven**, siempre se copian automáticamente porque duplicarlos en el Stack tiene un coste despreciable. En cambio, en el Heap, clonar es una operación costosa, por eso Rust te obliga a escribir `.clone()` de forma explícita.

