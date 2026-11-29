# Anatomía de `async` / `.await` (Máquinas de Estado y `Pin<P>`)

*Cómo transforma el compilador una función `async` en un `enum` máquina de estados y por qué existe `Pin` para evitar que las referencias internas se invaliden en memoria.*

En los niveles anteriores aprendimos a utilizar `async` y `.await` para escribir código asíncrono limpio y legible con motores como `tokio`. A simple vista, la sintaxis parece idéntica a la de JavaScript, Python o C#. Sin embargo, por debajo ocurre algo radicalmente distinto.

Mientras que otros lenguajes ejecutan cada función asíncrona inmediatamente y reservan memoria dinámica para promesas y cierres en el *Heap*, Rust aplica su filosofía de **abstracciones de coste cero**: una función `async` no hace absolutamente nada hasta que alguien la consulta, y el compilador la transforma en una **máquina de estados finitos** libre de asignaciones dinámicas innecesarias.

En este monográfico abriremos el compilador para descubrir qué genera exactamente `async / .await`, por qué las variables locales que sobreviven a un `.await` crean un problema de memoria fascinante (las **estructuras autorreferenciales**) y cómo interviene el tipo **`Pin<P>`** para garantizar que todo sea 100 % seguro.

---

## El corazón de la asincronía: El *trait* `Future` y el modelo *Poll*

En Rust, toda expresión o función `async` devuelve un tipo opaco que implementa el *trait* estándar `std::future::Future`:

```rust,ignore
pub trait Future {
    type Output;

    fn poll(self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output>;
}

pub enum Poll<T> {
    Ready(T),
    Pending,
}
```

### Evaluación perezosa (*Lazy*) frente a evaluación ansiosa (*Eager*)
A diferencia de una `Promise` en JavaScript (que empieza a ejecutarse en el instante en que se crea), en Rust **los futuros son perezosos (*lazy*)**:

1. Llamar a `descargar_datos().await` **no ejecuta ninguna instrucción**; simplemente construye una estructura de datos en memoria que representa el trabajo pendiente.
2. Para que el futuro avance, un ejecutor (*runtime* como Tokio o `block_on`) debe invocar repetidamente su método **`.poll(...)`**.
3. Si el dato aún no está listo (por ejemplo, faltan paquetes por llegar de la tarjeta de red), `.poll()` devuelve **`Poll::Pending`**, registra el **`Waker`** incluido dentro del contexto `cx`, y cede el control del hilo de la CPU para que otro futuro pueda ejecutarse.
4. Cuando el sistema operativo avisa de que los datos han llegado, el `Waker` notifica al ejecutor para que vuelva a llamar a `.poll()` y el futuro continúe exactamente donde se quedó.

---

## De función `async` a Máquina de Estados (`enum`)

¿Cómo sabe una función `async` en qué línea exacta debe reanudar su ejecución tras devolver `Poll::Pending`?

Durante la compilación, `rustc` reescribe tu función `async` transformándola en un **`enum` que actúa como una Máquina de Estados**. Cada punto `.await` se convierte en un estado distinto, y **todas las variables locales que necesiten sobrevivir de un estado al siguiente se guardan como campos dentro de esa variante del `enum`**.

Observa esta función de ejemplo:

```rust,ignore
async fn procesar_pedido(id: u32) -> usize {
    let prefijo = format!("PEDIDO-{}", id); // Variable local viva tras el primer .await
    let datos = leer_red(&prefijo).await;   // ──▶ Punto de suspensión 1
    let longitud = datos.len();
    guardar_disco(longitud).await;          // ──▶ Punto de suspensión 2
    longitud
}
```

Internamente, el compilador genera una estructura equivalente a esta máquina de estados:

```rust,ignore
enum ProcesarPedidoStateMachine {
    // Estado 0: Recién creada, aún no se ha llamado a poll()
    Inicio {
        id: u32,
    },
    // Estado 1: Suspendida esperando a leer_red(&prefijo).await
    EsperandoRed {
        prefijo: String,           // Guardada porque aún existe el préstamo &prefijo
        futuro_red: LeerRedFuture, // El sub-futuro en curso
    },
    // Estado 2: Suspendida esperando a guardar_disco(longitud).await
    EsperandoDisco {
        longitud: usize,           // Guardada para devolverla al final
        futuro_disco: GuardarDiscoFuture,
    },
    // Estado 3: Completada (no se debe volver a llamar a poll)
    Terminada,
}
```

### Lo que ocurre en cada llamada a `poll()`:
* **Primera llamada (en `Inicio`):** Construye `prefijo`, crea `futuro_red`, cambia su propio estado a `EsperandoRed` y llama a `futuro_red.poll()`. Si devuelve `Pending`, sale de la función conservando `prefijo` y `futuro_red` dentro del `enum`.
* **Segunda llamada (en `EsperandoRed`):** Salta directamente al código del estado `EsperandoRed` (mediante un `match self`) y vuelve a consultar `futuro_red.poll()`. Cuando devuelve `Ready(datos)`, calcula `longitud`, destruye `prefijo`, transiciona al estado `EsperandoDisco` y avanza.

> **El secreto del rendimiento de Rust:** El tamaño total en memoria de toda esta máquina de estados se conoce en tiempo de compilación (es el tamaño de su variante más grande) y puede alojarse directamente en el *Stack* sin reservar memoria dinámica en el *Heap*.

---

## El problema: Estructuras autorreferenciales (*Self-Referential Structs*)

Fíjate con detenimiento en la variante `EsperandoRed` del ejemplo anterior:

```rust,ignore
EsperandoRed {
    prefijo: String,           // Dato dueño almacenado en el campo 1
    futuro_red: LeerRedFuture, // Contiene una referencia (&prefijo) al campo 1
}
```

Aquí surge un problema clásico de la programación de sistemas: **`futuro_red` contiene un puntero interno que apunta a otro campo (`prefijo`) dentro de la misma estructura en memoria**. Es decir, la máquina de estados se ha convertido en una **estructura autorreferencial**.

¿Qué pasaría si, mientras el futuro está suspendido en `EsperandoRed`, moviéramos la máquina de estados de una dirección de memoria a otra (por ejemplo, al pasarla por valor a otra función o al reubicar un `Vec`)?

```text
ANTES DE MOVER LA ESTRUCTURA (Dirección 0x1000):
┌──────────────────────────────────────────────────────────┐
│ 0x1000: prefijo ("PEDIDO-42")                            │
│ 0x1018: futuro_red { ptr: 0x1000 }  ──▶ Apunta a prefijo │
└──────────────────────────────────────────────────────────┘

DESPUÉS DE MOVERLA POR VALOR (Dirección 0x2000):
┌──────────────────────────────────────────────────────────┐
│ 0x2000: prefijo ("PEDIDO-42")                            │
│ 0x2018: futuro_red { ptr: 0x1000 }  ──▶ ¡PUNTERO COLGANTE! (Apunta a memoria inválida)
└──────────────────────────────────────────────────────────┘
```

En Rust, mover un valor hace una copia bit a bit (*memcpy*) a la nueva dirección sin actualizar los punteros internos. Si se permitiera mover libremente un futuro mientras está en ejecución, `ptr` seguiría apuntando a `0x1000`, provocando corrupción de memoria (*Undefined Behavior*).

---

## La solución: `Pin<P>` y el *trait* `Unpin`

Para impedir que una estructura autorreferencial pueda moverse en memoria una vez que ha comenzado a ejecutarse, Rust introdujo el envoltorio **`std::pin::Pin<P>`** (donde `P` es un puntero, como `&mut T` o `Box<T>`).

### ¿Qué hace exactamente `Pin<P>`?
`Pin` no modifica los bytes del objeto ni añade coste en tiempo de ejecución: es un **guardián en tiempo de compilación**. Cuando envuelves un puntero en `Pin<P>`:

1. **Bloquea el acceso a `&mut T`:** `Pin` te impide obtener una referencia mutable normal (`&mut T`) al valor interior, porque en Rust tener `&mut T` permite mover el contenido usando funciones como `std::mem::swap` o `std::mem::replace`.
2. **Garantiza una dirección fija:** Promete al sistema de tipos que el objeto permanecerá **anclado (*pinned*) en esa misma dirección de memoria** hasta que se ejecute su destructor (`Drop`).
3. **Por eso `Future::poll` exige `self: Pin<&mut Self>`:** Al obligar a que el receptor de `poll` sea `Pin<&mut Self>`, Rust garantiza que nadie podrá mover el futuro en memoria entre una llamada a `poll()` y la siguiente.

### ¿Qué es el *marker trait* `Unpin`?
La inmensa mayoría de tipos normales en Rust (`i32`, `String`, `Vec<T>`, estructuras sin referencias internas) **no tienen ningún problema si se mueven en memoria**. Para ellos, el compilador implementa automáticamente el *trait* marcador **`Unpin`**.

* Si un tipo `T` implementa **`Unpin`**, `Pin<&mut T>` permite extraer `&mut T` libremente sin restricciones.
* Si un tipo `T` **no implementa `Unpin`** (`!Unpin`, como las máquinas de estados generadas por bloques `async` con referencias internas), `Pin<P>` aplica todo su blindaje para prohibir cualquier movimiento en memoria.

### ¿Cómo se ancla un futuro en la práctica?
* **En el *Heap*:** Utilizando `Box::pin(mi_futuro)`, que reserva memoria en el *Heap* y devuelve un `Pin<Box<F>>` inamovible.
* **En el *Stack*:** Utilizando la macro `std::pin::pin!(mi_futuro)`, que ancla el futuro en el marco de pila actual asegurando que no pueda moverse antes de destruirse.

---

## Ejemplo práctico: Construyendo un `Future` manual

Para consolidar cómo interactúan `Pin`, `Context` y `Waker`, vamos a implementar desde cero nuestro propio `Future` sin usar `async` ni dependencias externas: un temporizador contador que requiere 3 consultas (`poll`) antes de completarse.

Crea un proyecto nuevo con `cargo new futuro_manual` y escribe este código en `src/main.rs`:

```rust
use std::future::Future;
use std::pin::Pin;
use std::task::{Context, Poll};

// Nuestra máquina de estados manual (no tiene punteros internos, por lo que es Unpin)
struct ContadorFuturo {
    pasos_restantes: u8,
}

impl Future for ContadorFuturo {
    type Output = &'static str;

    fn poll(mut self: Pin<&mut Self>, cx: &mut Context<'_>) -> Poll<Self::Output> {
        if self.pasos_restantes == 0 {
            println!("✅ [Poll] ¡Trabajo completado!");
            Poll::Ready("Resultado final obtenido")
        } else {
            println!(
                "⏳ [Poll] Aún pendiente... quedan {} pasos.",
                self.pasos_restantes
            );
            self.pasos_restantes -= 1;

            // Avisamos al ejecutor de que este futuro está listo para volver a ser consultado
            cx.waker().wake_by_ref();
            Poll::Pending
        }
    }
}

// Un mini-ejecutor síncrono de 15 líneas para comprender qué hace Tokio por debajo
fn ejecutar_hasta_completar<F: Future>(futuro: F) -> F::Output {
    // Anclamos el futuro en el Stack usando la macro estándar pin!
    let mut futuro_anclado = std::pin::pin!(futuro);

    // Creamos un Waker vacío (noop) y su Context correspondiente
    let waker = std::task::Waker::noop();
    let mut contexto = Context::from_waker(waker);

    loop {
        match futuro_anclado.as_mut().poll(&mut contexto) {
            Poll::Ready(resultado) => return resultado,
            Poll::Pending => {
                // En un runtime real, aquí el hilo dormiría o ejecutaría otras tareas
                println!("🔄 [Ejecutor] El futuro devolvió Pending; volviendo a consultar...");
            }
        }
    }
}

fn main() {
    let mi_futuro = ContadorFuturo { pasos_restantes: 3 };
    let mensaje = ejecutar_hasta_completar(mi_futuro);
    println!("🎉 Main recibió: {}", mensaje);
}
```

*(Nota: `Waker::noop()` forma parte de la librería estándar estable desde Rust 1.85).*

### Resultado esperado al ejecutar `cargo run`

```text
⏳ [Poll] Aún pendiente... quedan 3 pasos.
🔄 [Ejecutor] El futuro devolvió Pending; volviendo a consultar...
⏳ [Poll] Aún pendiente... quedan 2 pasos.
🔄 [Ejecutor] El futuro devolvió Pending; volviendo a consultar...
⏳ [Poll] Aún pendiente... quedan 1 pasos.
🔄 [Ejecutor] El futuro devolvió Pending; volviendo a consultar...
✅ [Poll] ¡Trabajo completado!
🎉 Main recibió: Resultado final obtenido
```

---

## Conclusiones

* **Los futuros en Rust son perezosos (*lazy*):** Construir un futuro no ejecuta código; es el motor (*runtime*) quien impulsa su avance invocando `.poll()` de forma cooperativa.
* **`async / .await` es azúcar sintáctico sobre máquinas de estados:** El compilador transforma cada función asíncrona en un `enum` cuyo tamaño fijo se conoce al compilar, evitando asignaciones dinámicas innecesarias.
* **`Pin<P>` protege las referencias internas:** Cuando una variable local cruza un `.await` siendo prestada, la máquina de estados se vuelve autorreferencial; `Pin` garantiza que su dirección en memoria nunca cambie mientras esté activa, preservando la seguridad de memoria sin recolector de basura.

