# Mutabilidad interior con `RefCell<T>`

Recuerda las reglas del *Borrow Checker*: puedes tener muchos lectores (`&T`) o un único escritor (`&mut T`), comprobado en **tiempo de compilación**. 

Sin embargo, existen diseños totalmente seguros (especialmente en **interfaces gráficas** como `eframe` o `Slint`, donde varios botones o paneles comparten un mismo estado) en los que necesitas **modificar un dato a través de una referencia aparentemente inmutable**. A este patrón se le llama **Mutabilidad Interior**.

## ¿Qué hace `RefCell<T>`?

**`std::cell::RefCell<T>`** traslada la comprobación de las reglas de préstamo **desde el tiempo de compilación al tiempo de ejecución**:

* Permite pedir préstamos inmutables en ejecución con **`.borrow()`**.
* Permite pedir un préstamo mutable en ejecución con **`.borrow_mut()`**.
* Si rompes la regla en ejecución (por ejemplo, pides dos `.borrow_mut()` simultáneos sin soltar el primero), el programa entra en `panic!` controlado para proteger la memoria.

## El patrón estrella en GUI: `Rc<RefCell<T>>`

En el capítulo anterior vimos que `Rc<T>` permite tener **múltiples dueños** de un dato en un mismo hilo, pero solo permite leerlo. Si combinamos **`Rc<RefCell<T>>`**, obtenemos **múltiples dueños que además pueden modificar el dato compartido**:

```rust
use std::cell::RefCell;
use std::rc::Rc;

struct EstadoApp {
    contador_clics: u32,
    ultimo_evento: String,
}

fn main() {
    // 1. Envolvemos el estado en Rc<RefCell<...>>
    let estado_compartido = Rc::new(RefCell::new(EstadoApp {
        contador_clics: 0,
        ultimo_evento: String::from("Inicio"),
    }));

    // 2. Clonamos el puntero Rc para dos componentes distintos de la interfaz
    let boton_sumar = Rc::clone(&estado_compartido);
    let etiqueta_pantalla = Rc::clone(&estado_compartido);

    // 3. El botón pide acceso mutable con .borrow_mut() y actualiza el estado
    {
        let mut estado = boton_sumar.borrow_mut();
        estado.contador_clics += 1;
        estado.ultimo_evento = String::from("Clic en botón +1");
    } // El préstamo mutable se libera automáticamente aquí al cerrarse la llave

    // 4. La etiqueta lee el nuevo estado con .borrow()
    let lectura = etiqueta_pantalla.borrow();
    println!(
        "Pantalla muestra -> Clics: {}, Evento: '{}'",
        lectura.contador_clics, lectura.ultimo_evento
    );
}
```

> **Buenas prácticas con `RefCell<T>`:** Mantén siempre los bloques donde llamas a `.borrow_mut()` lo más cortos posible (usando llaves `{ ... }` si hace falta) para asegurarte de que el préstamo mutable se suelta antes de que otra parte del código intente leer el dato.

