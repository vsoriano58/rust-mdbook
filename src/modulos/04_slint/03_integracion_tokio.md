# Integración con Tokio y actualización desde hilos externos

Al igual que ocurre en `eframe`, **el bucle principal de eventos de Slint (`ui.run()`) debe ejecutarse siempre en el hilo principal** y nunca debe bloquearse esperando paquetes de red ni ejecutando temporizadores largos.

Además, por seguridad de memoria en los motores gráficos nativos, los objetos de interfaz de Slint (como `PanelSensores`) **no implementan el *trait* `Send`**, por lo que el compilador de Rust te impedirá moverlos directamente dentro de un `tokio::spawn` o un `std::thread::spawn`.

En este capítulo construiremos una aplicación completa y ejecutable que simula un **sensor térmico asíncrono corriendo en Tokio** en segundo plano, actualizando cada medio segundo la interfaz gráfica de Slint sin bloquear la ventana y disparando alertas visuales automáticamente al superar los `80.0 °C`.

---

## Creación del proyecto y estructura de archivos

Crea un nuevo proyecto binario con Cargo y añade **`slint`** (interfaz gráfica), **`tokio`** (con la característica `full` para habilitar `#[tokio::main]`, `tokio::spawn` y `tokio::time::sleep`) y **`slint-build`** como dependencia de compilación (`--build`):

```bash
cargo new slint_tokio_async
cd slint_tokio_async

cargo add slint
cargo add tokio --features full
cargo add --build slint-build
```

Organiza los archivos del proyecto con la siguiente estructura exacta:

```text
slint_tokio_async/
├── Cargo.toml
├── build.rs          <-- Compila el diseño .slint antes de compilar src/main.rs
├── src/
│   └── main.rs       <-- Runtime de Tokio + tarea en segundo plano + bucle Slint
└── ui/
    └── panel.slint   <-- Interfaz declarativa con tarjeta reactiva
```

> **Nota para usuarios de VS Code:** Antes de abrir `src/main.rs` o justo después de crear `build.rs`, ejecuta `cargo check` en la terminal y reinicia `rust-analyzer` (`Ctrl + Shift + P` → `rust-analyzer: Restart server`) para que el editor reconozca el código generado por `slint::include_modules!()`.

---

### Script de compilación (`build.rs`)

Crea el archivo `build.rs` en la raíz del proyecto (al mismo nivel que `Cargo.toml`):

```rust,ignore
fn main() {
    slint_build::compile("ui/panel.slint").expect("Error al compilar ui/panel.slint");
}
```

---

### Diseño de la interfaz (`ui/panel.slint`)

Crea la carpeta `ui/` y dentro el fichero `ui/panel.slint`. Definimos una ventana con un indicador térmico que cambia dinámicamente de color verde/gris a rojo intenso cuando `temp-caldera` supera los `80.0 °C`, además de un botón de reinicio manual para comprobar que la interfaz sigue respondiendo con total fluidez:

```slint
import { VerticalBox, Button } from "std-widgets.slint";

export component PanelSensores inherits Window {
    title: "Monitor Asíncrono (Slint + Tokio)";
    width: 400px;
    height: 220px;
    background: #12161b;

    in-out property <float> temp-caldera: 40.0;
    property <bool> en-alerta: root.temp-caldera > 80.0;
    callback reiniciar-sensor();

    VerticalBox {
        padding: 20px;
        spacing: 16px;

        Rectangle {
            height: 110px;
            border-radius: 8px;
            border-width: 2px;
            border-color: root.en-alerta ? #ef5350 : #37474f;
            background: #1e242b;

            animate border-color { duration: 200ms; }

            VerticalBox {
                padding: 14px;
                spacing: 6px;
                Text {
                    text: "Temperatura Caldera (Tarea Tokio)";
                    color: #90a4ae;
                    font-size: 13px;
                }
                Text {
                    text: Math.round(root.temp-caldera * 10) / 10 + " °C";
                    color: root.en-alerta ? #ff8a80 : #66bb6a;
                    font-size: 28px;
                    font-weight: 700;
                }
            }
        }

        Button {
            text: "🔄 Forzar enfriamiento a 40.0 °C";
            clicked => {
                root.reiniciar-sensor();
            }
        }
    }
}
```

---

### La solución oficial: `as_weak()` + `invoke_from_event_loop`

Para actualizar la interfaz desde una tarea asíncrona de **Tokio** o un hilo secundario de red de forma 100% segura, Slint proporciona dos herramientas diseñadas para trabajar juntas:

1. **`ui.as_weak()`:** Crea un manejador débil (`slint::Weak<T>`) que **sí implementa `Send + Sync`**, por lo que puede enviarse libremente a cualquier hilo o tarea de Tokio sin violar las reglas de concurrencia de Rust.
2. **`slint::invoke_from_event_loop(move || { ... })`:** Encola una clausura (*closure*) para que se ejecute de forma segura dentro del hilo gráfico principal de Slint en el siguiente ciclo de eventos.

### Código completo (`src/main.rs`)

```rust,ignore
use std::sync::{
    atomic::{AtomicBool, Ordering},
    Arc,
};
use std::time::Duration;
use tokio::time::sleep;

slint::include_modules!();

#[tokio::main]
async fn main() -> Result<(), slint::PlatformError> {
    let ui = PanelSensores::new()?;

    // Bandera compartida para poder reiniciar la temperatura desde el botón de la UI
    let reiniciar = Arc::new(AtomicBool::new(false));
    let reiniciar_boton = reiniciar.clone();

    ui.on_reiniciar_sensor(move || {
        reiniciar_boton.store(true, Ordering::Relaxed);
    });

    // 1. Obtenemos un manejador débil (Send + Sync) antes de entrar en Tokio
    let ui_weak = ui.as_weak();

    // 2. Lanzamos una tarea asíncrona en segundo plano con Tokio
    tokio::spawn(async move {
        let mut temp = 40.0_f32;
        loop {
            sleep(Duration::from_millis(500)).await;

            // Si el usuario pulsó el botón de reinicio, volvemos a 40.0 °C
            if reiniciar.swap(false, Ordering::Relaxed) {
                temp = 40.0;
            } else {
                temp += 2.5;
                if temp > 95.0 {
                    temp = 40.0;
                }
            }

            // Clonamos el Weak para transferirlo a la clausura de esta iteración
            let handle = ui_weak.clone();

            // 3. Solicitamos actualizar la UI de forma segura en el hilo principal
            let _ = slint::invoke_from_event_loop(move || {
                if let Some(ventana) = handle.upgrade() {
                    ventana.set_temp_caldera(temp);
                }
            });
        }
    });

    // 4. Arrancamos el bucle gráfico en el hilo principal (bloquea hasta cerrar la ventana)
    ui.run()
}
```

---

## Claves técnicas a destacar

* **¿Por qué `ui.run()` funciona dentro de `#[tokio::main]`?**
  La macro `#[tokio::main]` inicia un *runtime* multihilo en segundo plano y ejecuta `main()` en el hilo principal del sistema operativo. Mientras la tarea de `tokio::spawn` corre en los hilos trabajadores de Tokio, `ui.run()` toma el control del hilo principal para atender los eventos de ventana del sistema operativo. Cuando el usuario cierra la ventana, `ui.run()` retorna `Ok(())` y el programa finaliza limpiamente.
* **Doble salto de propiedad (`ui_weak.clone()` → `handle.upgrade()`):**
  * La tarea de Tokio vive en un bucle infinito (`loop`), por lo que necesita conservar su copia de `ui_weak` para futuras iteraciones; por eso la clonamos en cada vuelta (`let handle = ui_weak.clone()`).
  * Dentro de `invoke_from_event_loop`, llamamos a **`handle.upgrade()`**, que devuelve `Option<PanelSensores>`. Si el usuario cerró la ventana justo milisegundos antes de que se ejecutara la clausura, `upgrade()` devolverá `None` de forma segura en lugar de provocar un fallo de memoria.
* **Descarte seguro de errores (`let _ = slint::invoke_from_event_loop(...)`):**
  `invoke_from_event_loop` devuelve un `Result<(), EventLoopError>`. Solo falla si el bucle de eventos de Slint ya se ha cerrado (por ejemplo, al salir de la aplicación), por lo que ignorar el resultado con `let _ =` es el patrón estándar y seguro.
* **Adaptación a redes reales:**
  Para conectar este patrón con el módulo de servidores que vimos anteriormente, basta con sustituir el bloque `sleep(...)` dentro de `tokio::spawn` por un cliente WebSocket (`tokio-tungstenite`), una petición periódica con `reqwest` o un `tokio::net::UdpSocket`.

---

## Cómo probarlo

1. Ejecuta el proyecto desde la terminal con `cargo run`.
2. **Observa la actualización automática:** Sin tocar el ratón ni el teclado, verás cómo el indicador sube automáticamente `2.5 °C` cada medio segundo (`40.0 °C`, `42.5 °C`, `45.0 °C`...).
3. **Comprueba la alerta reactiva:** Al pasar de **`80.0 °C`**, el borde y el texto de la tarjeta cambiarán automáticamente a rojo alerta sin haber escrito código de dibujo en Rust.
4. **Comprueba la ausencia de bloqueos:** Haz clic en el botón **"🔄 Forzar enfriamiento a 40.0 °C"** en cualquier momento o arrastra la ventana por el escritorio; comprobarás que la interfaz responde de forma instantánea mientras la tarea de Tokio sigue operando en segundo plano.

La imagen del monitor asíncrono que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/slint_05.png" alt="Ventana egui" width="480" style="mix-blend-mode: lighten;">
</div>


