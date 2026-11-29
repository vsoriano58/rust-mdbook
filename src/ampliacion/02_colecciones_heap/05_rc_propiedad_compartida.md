# Propiedad compartida con `Rc<T>`

Recuerda la primera regla del Ownership: *"Cada valor tiene un único propietario"*. Sin embargo, hay situaciones en las que **un mismo dato debe tener múltiples propietarios al mismo tiempo** y no sabemos cuál de ellos terminará de usarlo primero (por ejemplo, en nodos de un grafo o componentes de una interfaz gráfica que comparten una misma configuración).

Para estos casos existe **`Rc<T>`** (*Reference Counting* o Conteo de Referencias).

## Cómo funciona `Rc<T>`

`Rc<T>` lleva la cuenta de cuántas referencias apuntan al dato en el Heap:
* Cada vez que llamas a **`Rc::clone(&puntero)`**, el contador aumenta en 1 (no duplica los datos, solo incrementa un número, por lo que es instantáneo).
* Cuando cada propietario sale de su ámbito, el contador disminuye en 1.
* Solo cuando el contador llega a **`0`**, Rust libera el dato de la memoria.

```rust
use std::rc::Rc;

fn main() {
    let configuracion = Rc::new(String::from("Modo Oscuro Activado"));
    println!("Dueños iniciales: {}", Rc::strong_count(&configuracion)); // 1

    {
        // Creamos dos nuevos copropietarios
        let panel_lateral = Rc::clone(&configuracion);
        let barra_superior = Rc::clone(&configuracion);

        println!("Dueños dentro del bloque: {}", Rc::strong_count(&configuracion)); // 3
        println!("Panel lee: {}", panel_lateral);
        println!("Barra lee: {}", barra_superior);
    } // panel_lateral y barra_superior salen del ámbito aquí

    println!("Dueños al salir del bloque: {}", Rc::strong_count(&configuracion)); // 1
} // Aquí el contador llega a 0 y se libera el String
```

### Explicación

**¿Qué ocurre por debajo en este programa? (Propiedad compartida sin copiar datos)**

Ya hemos indicado que por regla general, en Rust **cada valor solo puede tener un único dueño**. Si intentaras asignar `configuracion` a dos variables distintas, el valor se movería y dejaría de estar disponible en la original.

Con **`Rc<T>`** (*Reference Counting*, contador de referencias), rompemos esa limitación de forma segura:

1. **Un solo texto en memoria, varios dueños:** Al llamar a `Rc::clone(&configuracion)`, Rust **no duplica el `String`** en memoria (lo que sería lento si ocupara megabytes). Simplemente crea un nuevo puntero hacia el mismo dato y suma `1` al contador interno de dueños (`strong_count`).
2. **Limpieza automática al salir de escena:** Cuando termina el bloque interno (`}`), `panel_lateral` y `barra_superior` desaparecen y el contador baja automáticamente de `3` a `1`. El `String` sigue vivo porque `configuracion` aún lo necesita.
3. **El último apaga la luz:** Al llegar al final de `main()`, `configuracion` sale de ámbito, el contador llega a `0` y es entonces cuando Rust libera definitivamente la memoria del `String`.

> **Nota importante:** `Rc<T>` solo permite **lectura compartida** (todos pueden leer `"Modo Oscuro Activado"`, pero nadie puede modificarlo directamente) y está pensado únicamente para programas de **un solo hilo** (para múltiples hilos existe su hermano `Arc<T>`).


## Dos reglas importantes sobre `Rc<T>`

1. **Solo para un único hilo (*Single-threaded*):** `Rc<T>` no es seguro para compartir entre distintos hilos de ejecución (para multihilo usaremos su hermano atómico **`Arc<T>`**, que veremos en el Capítulo 5).
2. **Es inmutable por defecto:** `Rc<T>` permite que múltiples partes lean el dato a la vez, pero no permite modificarlo directamente. En el siguiente capítulo veremos cómo combinarlo con **`RefCell<T>`** para lograr mutabilidad compartida segura.

### Evitar ciclos de memoria con `Weak<T>`
Si dos `Rc<T>` se apuntan mutuamente entre sí, sus contadores nunca llegarían a `0` y producirían una fuga de memoria. Para referencias padre-hijo o de observación que no deban mantener vivo el dato, Rust ofrece **`Rc::downgrade(&rc)`**, que crea una referencia débil **`Weak<T>`** (no suma al contador principal y se lee con `.upgrade()`, devolviendo un `Option<Rc<T>>`).

