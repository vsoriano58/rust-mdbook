# Paso de mensajes con canales (`mpsc`)

Existe un lema muy famoso en la programación concurrente moderna: *"No te comuniques compartiendo memoria; comparte memoria comunicándote"*.

Para lograr esto, la biblioteca estándar incluye **canales** en `std::sync::mpsc` (siglas de *Multiple Producer, Single Consumer*: **múltiples productores, un único consumidor**). Piensa en un canal como un río: varios hilos pueden echar datos por un extremo (**`tx`**, transmisor) y un hilo los recoge en orden por el otro extremo (**`rx`**, receptor).

## Enviar datos entre hilos

Cuando envías un valor por un canal con `.send()`, **se transfiere su propiedad (*Ownership*)** al hilo receptor, garantizando que el hilo emisor no pueda volver a tocarlo por accidente:

```rust
use std::sync::mpsc;
use std::thread;
use std::time::Duration;

fn main() {
    // Creamos el canal: tx (transmisor) y rx (receptor)
    let (tx, rx) = mpsc::channel();

    // Clonamos el transmisor para tener un segundo productor
    let tx2 = tx.clone();

    // Hilo productor 1 (simula sensor de temperatura)
    thread::spawn(move || {
        let lecturas = vec!["Temp: 22.5°C", "Temp: 23.0°C"];
        for dato in lecturas {
            tx.send(String::from(dato)).unwrap();
            thread::sleep(Duration::from_millis(250));
        }
    });

    // Hilo productor 2 (simula sensor de red)
    thread::spawn(move || {
        let estado = String::from("Red: Enlace Gigabit OK");
        tx2.send(estado).unwrap();
        // ❌ Si aquí intentaras hacer `println!("{}", estado);` el código NO compilaría:
        // la propiedad de `estado` ha viajado por el canal hacia el receptor.
    });

    // El hilo principal actúa como consumidor iterando sobre `rx`.
    // El bucle termina automáticamente cuando todos los transmisores (`tx` y `tx2`) se cierran.
    for mensaje_recibido in rx {
        println!("📥 Recibido en central: {}", mensaje_recibido);
    }
}
```

> **🧠 Para pensar: ¿Por qué `.send()` nos quita la propiedad (*ownership*) del mensaje?**
>
> Fíjate en lo que ocurre en el segundo hilo productor con la variable `estado`: en cuanto llamamos a `tx2.send(estado)`, **ese hilo deja de ser su dueño** y no puede volver a leerla ni modificarla. ¿Es esto un capricho teórico del compilador o tiene un motivo práctico vital?
>
> Imagina qué pasaría si Rust permitiera que el sensor siguiera usando `estado` después de enviarlo por el canal:
> 1. El hilo consumidor (`main`) recibe el `String` y empieza a leerlo o modificarlo.
> 2. Al mismo tiempo, el hilo productor (el sensor) decide sobrescribir o liberar esa misma variable `estado` en memoria.
> 3. **Resultado:** Una condición de carrera (*data race*) clásica: corrupción de datos silenciosa o un cierre inesperado del programa.
>
> Al exigir que `.send()` tome la propiedad del dato, Rust aplica en tiempo de compilación el mismo principio que una carta física en el correo: **una vez que metes la carta en el buzón, ya no la tienes en tu mano**. Así garantiza que en cada instante solo un hilo tiene acceso al dato, eliminando los errores de sincronización sin necesidad de candados.
>
> **Un detalle más para observar:** Fíjate en que en este programa **no hemos usado `.join()`** en ningún sitio. ¿Cómo sabe el bucle `for mensaje_recibido in rx` cuándo debe detenerse y dejar terminar a `main`? Porque Rust destruye automáticamente `tx` y `tx2` cuando sus respectivos hilos llegan a su llave de cierre `}`. En el instante en que **todos** los transmisores desaparecen, el canal se cierra solo y el bucle `for` termina de forma limpia.


> **Conexión con interfaces gráficas:** Este patrón es exactamente el que se utiliza en **eframe** o **Slint** para que un hilo de red envíe los mensajes recibidos al hilo principal de la ventana sin bloquear los fotogramas por segundo (FPS).

