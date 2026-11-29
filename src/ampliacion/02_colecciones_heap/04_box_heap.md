# `Box<T>` y datos en el Heap

El puntero inteligente más directo y sencillo de Rust es **`Box<T>`**. Su función es muy clara: **permite almacenar un valor en el Heap en lugar del Stack**, dejando en el Stack únicamente un pequeño puntero hacia esos datos.

`Box<T>` no tiene penalización de rendimiento más allá de reservar memoria en el Heap, y cuando sale de su ámbito, libera tanto el puntero del Stack como los datos del Heap.

## Los tres usos principales de `Box<T>`

### 1. Datos grandes que quieres mover sin copiar
Si tienes una estructura gigante en el Stack y la pasas de una función a otra, se copiarían todos sus bytes. Si la envuelves en un `Box::new(dato)`, al moverla solo se copia la dirección del puntero (8 bytes en sistemas de 64 bits), mientras los datos permanecen quietos en el Heap.

### 2. Tipos recursivos de tamaño desconocido
El compilador necesita saber exactamente cuánto espacio ocupa cada tipo en el Stack. Si intentas definir una lista enlazada o un árbol donde una `struct` se contiene a sí misma directamente, el tamaño sería infinito y Rust no compilaría.

Al envolver la referencia recursiva en un **`Box<T>`**, su tamaño pasa a ser el de un puntero fijo y compila sin problemas:

```rust
// Una lista enlazada recursiva válida gracias a Box<T>
enum Lista {
    Nodo(i32, Box<Lista>),
    Fin,
}

use Lista::{Fin, Nodo};

fn main() {
    let lista = Nodo(10, Box::new(Nodo(20, Box::new(Nodo(30, Box::new(Fin))))));

    // Recorremos la lista siguiendo las cajas
    let mut actual = &lista;
    while let Nodo(valor, siguiente) = actual {
        print!("{} -> ", valor);
        actual = siguiente;
    }
    println!("Fin");
}
```
> **Nota:** La construcción `while let` significa literalmente: "Mientras `actual` encaje con el patrón `Nodo(valor, siguiente)`, saca sus dos piezas y ejecuta el bloque; en cuanto deje de encajar (cuando llegue a `Fin`), sal del bucle".

### Explicación

Es un buen ejemplo de `Box<T>` con una lista enlazada recursiva `(Cons List)`. Este bucle `while let` es una joya para explicar `pattern matching` combinado con la coerción `Deref` que acabamos de ver en el apartado anterior.

Así funciona el bucle paso a paso:

**Funcionamiento de `while let Nodo(valor, siguiente) = actual`**

La construcción `while let` significa literalmente como ya apuntamos en la **Nota**: "Mientras `actual` encaje con el patrón `Nodo(valor, siguiente)`, saca sus dos piezas y ejecuta el bloque; en cuanto deje de encajar (cuando llegue a `Fin`), sal del bucle".

1. El punto de partida (antes del bucle)

```rust
let mut actual = &lista;
```

-  lista es dueño de toda la cadena en memoria (10 -> 20 -> 30 -> Fin).
-  Creamos una variable mutable actual que no roba ni destruye la `lista`, sino que actúa como un "dedo señalador" (una referencia `&Lista`) apuntando al primer eslabón (Nodo(10, ...)).

2. Qué ocurre en cada vuelta del bucle

En cada iteración pasan tres cosas:

1. Comprobación y extracción (`while let Nodo(valor, siguiente) = actual`):
-  Rust mira a qué está apuntando `actual` en ese momento.
-  Si es un `Nodo`, abre la variante y extrae dos referencias:
    - `valor` (`&i32`): apunta al número guardado en ese eslabón (por ejemplo, `&10`).
    - `siguiente` (`&Box<Lista>`): apunta a la caja que contiene el resto de la lista.
-  Si es `Fin`, el patrón `Nodo(...)` no coincide, así que el bucle termina limpiamente y salta a `println!("Fin");`.
2. Imprime el dato (`print!("{} -> ", valor);`):
-  Muestra en pantalla el número al que apunta valor seguido de una flecha.
3. Avanza el puntero (`actual = siguiente;`):
-  Aquí ocurre algo muy elegante gracias a lo que vimos antes:
    - `actual` es de tipo `&Lista`.
    - siguiente es de tipo `&Box<Lista>`.
-  Como `Box<T>` implementa el trait `Deref`, Rust convierte automáticamente `&Box<Lista>` en `&Lista` (Coerción Deref) y actualiza `actual` para que ahora apunte al siguiente eslabón de la cadena.

**Seguimiento del bucle vuelta a vuelta**

| Vuelta | A qué apunta actual | ¿Encaja con Nodo(valor, siguiente)? | Qué imprime | Nuevo valor de actual |
| :--- | :--- | :--- | :--- | :--- |
| 1ª | Nodo(10, Box(...)) | Sí (valor = &10) | 10 -> | Apunta al Nodo(20, ...) |
| 2ª | Nodo(20, Box(...)) | Sí (valor = &20) | 20 -> | Apunta al Nodo(30, ...) |
| 3ª | Nodo(30, Box(...)) | Sí (valor = &30) | 30 -> | Apunta a Fin |
| 4ª | Fin | No (rompe el bucle) | (sale del while) | — |

Al salir del bucle, se ejecuta `println!("Fin");`, dejando en pantalla:

10 -> 20 -> 30 -> Fin

Dos detalles clave para destacar:

  - Por qué `let mut actual = &lista` y no simplemente `let mut actual = lista`: La lista en sí no se modifica nunca; lo que es mutable (mut) es la referencia actual para poder ir moviéndola de un nodo al siguiente sin destruir los datos.
  - Conexión directa con `Deref`: El hecho de que `actual = siguiente;` funcione sin tener que escribir `actual = &**siguiente;` es una demostración real de la **Coerción Deref** de `Box<Lista>` a `Lista`.


> **Nota cultural: ¿Qué es una *Cons List*?**
>
> La estructura que acabamos de definir se conoce en programación como una ***Cons List*** (abreviatura del inglés *construct list*, "lista de construcción"), un patrón clásico nacido en el lenguaje **Lisp** en los años 50.
>
> Su idea consiste en construir una lista encadenando pares de dos elementos: **un dato actual** y **el resto de la lista**, cerrando la cadena con un marcador vacío al final.
>
> En la documentación oficial de Rust suele escribirse en inglés usando las variantes `Cons` y `Nil`. En nuestro ejemplo lo hemos traducido para hacerlo más intuitivo, pero la estructura es exactamente la misma:
>
> * **`Nodo(i32, Box<Lista>)`** equivale a `Cons`: guarda el número actual (`i32`) y apunta al siguiente eslabón mediante `Box<Lista>`.
> * **`Fin`** equivale a `Nil`: marca el final de la cadena (no contiene ningún dato).
>
> **¿Por qué es imprescindible `Box<Lista>` aquí?**  
> El compilador de Rust necesita conocer en tiempo de compilación cuánta memoria exacta ocupa cada tipo. Si escribiéramos `Nodo(i32, Lista)` directamente, Rust calcularía un tamaño infinito (una lista dentro de otra, dentro de otra...) y rechazaría el código. Al envolver la siguiente `Lista` dentro de un `Box`, cada `Nodo` pasa a tener un tamaño fijo y conocido en el *stack* (4 bytes del `i32` + el tamaño fijo de un puntero hacia el *heap*).

### 3. Polimorfismo dinámico (*Trait Objects*: `Box<dyn Trait>`)
Cuando quieres guardar en un mismo vector distintos tipos que comparten un mismo `Trait` (por ejemplo, distintos tipos de botones o componentes visuales), los envuelves en **`Box<dyn MiTrait>`**:

```rust
trait Dibujable {
    fn dibujar(&self);
}

struct Boton;
impl Dibujable for Boton {
    fn dibujar(&self) {
        println!("Dibujando un [Botón]");
    }
}

struct Etiqueta;
impl Dibujable for Etiqueta {
    fn dibujar(&self) {
        println!("Dibujando una 'Etiqueta'");
    }
}

fn main() {
    // Un vector heterogéneo que contiene distintos tipos que implementan Dibujable
    let interfaz: Vec<Box<dyn Dibujable>> = vec![
        Box::new(Boton),
        Box::new(Etiqueta),
    ];

    for componente in &interfaz {
        componente.dibujar();
    }
}
```

### Explicación

**El truco de las cajas uniformes**

A primera vista parece un programa sencillo: dibujamos un botón y una etiqueta. Pero si te fijas bien, **acabas de lograr algo que en Rust normalmente está prohibido**: meter tipos de datos completamente distintos (`Boton` y `Etiqueta`) dentro del mismo `Vec`.

En Rust, un `Vec<T>` exige que todos sus elementos ocupen exactamente el mismo espacio en memoria. Un `Boton` puede tener ancho, alto y color, mientras que una `Etiqueta` solo guarda un texto: tienen tamaños diferentes, así que `Vec<Dibujable>` daría error de compilación.

**¿Cómo lo resolvemos con `Box<dyn Dibujable>`?**

1. **La caja uniforme (`Box<...>`):** Aunque los objetos por dentro tengan tamaños distintos, **todos los punteros `Box` ocupan exactamente lo mismo** en el *stack* (el tamaño de una dirección de memoria). Al meter cada componente en su propia caja en el *heap*, el vector ya tiene elementos del mismo tamaño.
2. **La etiqueta de capacidad (`dyn Dibujable`):** La palabra clave `dyn` (*dynamic dispatch*) le dice a Rust: *"No me importa qué tipo concreto hay dentro de esta caja, solo me importa que sabe ejecutar el método `.dibujar()`"*.
3. **El bucle ciego (`componente.dibujar()`):** Cuando el `for` recorre la interfaz, no sabe ni le importa si toca un botón, una etiqueta o un futuro menú desplegable. Simplemente llama a `.dibujar()` y cada componente responde a su manera en tiempo de ejecución.

> **En resumen:** `Box<dyn Trait>` es la puerta de entrada de Rust a la **programación orientada a objetos clásica (polimorfismo)**. Te permite crear listas abiertas y extensibles (como los elementos de una interfaz gráfica o los enemigos de un videojuego) sin perder la seguridad de memoria de Rust.

