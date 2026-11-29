# Hilos en segundo plano y canales `mpsc` sin congelar la UI

Esta es la regla más importante al crear interfaces gráficas en Rust: **jamás realices operaciones bloqueantes (como `TcpStream::read`, `UdpSocket::recv_from` o `thread::sleep`) dentro de la función `update`**. Si lo haces, el bucle de renderizado se detendrá, la ventana dejará de responder a los clics y el sistema operativo la marcará como congelada.

En este ejemplo construiremos una aplicación que simula la llegada de paquetes de red cada segundo desde un hilo secundario en segundo plano, comunicándose con la ventana principal mediante canales seguros de Rust para actualizar un contador y mostrar el último mensaje recibido sin perder fluidez en ningún momento.

---

## Creación del proyecto y dependencias

Crea un nuevo proyecto binario con Cargo y añade `eframe`. Tanto los hilos (`std::thread`) como los canales (`std::sync::mpsc`) forman parte de la biblioteca estándar de Rust, por lo que no requieren dependencias extra:

```bash
cargo new ui_concurrente_mpsc
cd ui_concurrente_mpsc

cargo add eframe
```

---

## La arquitectura desacoplada (`Hilo de Red` -> `mpsc` -> `UI`)

La solución idiomática y segura consta de tres piezas:

1. **Un hilo secundario (`std::thread::spawn`):** Escucha la red continuamente. Cuando llega un paquete, lo envía por un canal **`std::sync::mpsc::Sender`**.
2. **Despertar la ventana (`ctx.request_repaint()`):** Por ahorro de energía, `egui` solo vuelve a ejecutar `update` cuando mueves el ratón o pulsas una tecla. Al pasarle un clon de **`egui::Context`** al hilo de red, este puede llamar a `ctx.request_repaint()` cada vez que llega un paquete para que la pantalla se actualice al instante.
3. **Lectura no bloqueante en `update` (`rx.try_recv()`):** En cada fotograma, la interfaz vacía todos los mensajes pendientes del canal usando `while let Ok(msg) = self.rx.try_recv()`, que **nunca bloquea** si el canal está vacío.

---

## Código completo

```rust,ignore
use eframe::egui;
use std::sync::mpsc::{self, Receiver};
use std::thread;
use std::time::Duration;

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([450.0, 200.0])
            .with_min_inner_size([350.0, 150.0]),
        ..Default::default()
    };

    eframe::run_native(
        "Monitor de Red Concurrente",
        opciones,
        // Aquí aprovechamos `cc` (CreationContext) para inicializar nuestra app y su hilo
        Box::new(|cc| Ok(Box::new(AppConcurrente::new(cc)))),
    )
}

struct AppConcurrente {
    rx: Receiver<String>,
    ultimo_mensaje: String,
    paquetes_recibidos: usize,
}

impl AppConcurrente {
    // Recibimos `cc: &eframe::CreationContext` al arrancar para clonar su `egui_ctx`
    fn new(cc: &eframe::CreationContext<'_>) -> Self {
        let (tx, rx) = mpsc::channel();
        let ctx_clonado = cc.egui_ctx.clone();

        // Lanzamos el hilo trabajador en segundo plano
        thread::spawn(move || {
            let mut contador = 1;
            loop {
                thread::sleep(Duration::from_secs(1));
                let dato = format!("Paquete #{} recibido desde la red", contador);

                if tx.send(dato).is_err() {
                    break; // La ventana se cerró, terminamos el hilo limpiamente
                }

                // ¡Clave! Avisamos a eframe de que hay datos nuevos para pintar
                ctx_clonado.request_repaint();
                contador += 1;
            }
        });

        Self {
            rx,
            ultimo_mensaje: String::from("Esperando datos..."),
            paquetes_recibidos: 0,
        }
    }
}

impl eframe::App for AppConcurrente {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Recogemos TODOS los mensajes pendientes sin bloquear el hilo gráfico
        while let Ok(mensaje) = self.rx.try_recv() {
            self.ultimo_mensaje = mensaje;
            self.paquetes_recibidos += 1;
        }

        egui::CentralPanel::default().show(ctx, |ui| {
            ui.heading("Recepción Asíncrona sin Bloqueos");
            ui.add_space(10.0);
            ui.label(format!("Total recibidos: {}", self.paquetes_recibidos));
            ui.strong(&self.ultimo_mensaje);
        });
    }
}
```

---

## Claves técnicas a destacar

* **El papel de `CreationContext` (`cc`) en `main`:** En ejemplos anteriores ignorábamos el parámetro `_cc` usando `Default::default()`. Aquí lo necesitamos porque `cc.egui_ctx` nos da acceso al contexto gráfico *antes* de que empiece el bucle de renderizado. Clonar `egui::Context` es una operación muy barata (internamente usa un `Arc`) y está diseñada específicamente para poder enviarse a otros hilos (`Send + Sync`).
* **`while let` en lugar de `if let` al vaciar el canal:** Si en un momento dado el hilo secundario envía 5 paquetes muy rápido entre un fotograma y otro, usar `while let Ok(mensaje) = self.rx.try_recv()` garantiza que la interfaz procese **todos** los mensajes acumulados en ese mismo fotograma en lugar de ir con retraso de uno en uno.
* **Cierre limpio y sin fugas (`tx.send(dato).is_err()`):** Cuando el usuario cierra la ventana, `eframe` destruye `AppConcurrente` y con ella el extremo receptor `rx`. En la siguiente iteración del hilo secundario, `tx.send(...)` detectará que ya no existe ningún receptor, devolverá un `Err`, y el `break` finalizará el hilo de forma ordenada.
* **Listo para redes reales:** Para convertir este esqueleto en un monitor real de red, solo tendrías que sustituir `thread::sleep(...)` dentro del `loop` por un `UdpSocket::bind(...)` con `socket.recv_from(...)` o por la lectura de un `TcpStream`.

---

## Cómo probarlo

1. Ejecuta el proyecto con `cargo run`.
2. **Prueba sin tocar el ratón:** Deja el ratón completamente quieto fuera de la ventana. Verás que el contador (`Total recibidos`) y el texto (`Paquete #1`, `#2`, `#3`...) se actualizan exactamente cada segundo por sí solos.
   *(Si comentaras la línea `ctx_clonado.request_repaint();`, comprobarías que los números parecen detenerse y solo se actualizan de golpe cuando pasas el cursor por encima de la ventana).*
3. **Prueba de fluidez:** Arrastra la ventana por el escritorio o redimensiónala mientras llegan los paquetes; notarás que el movimiento es totalmente suave y no sufre ningún microcorte a pesar del `thread::sleep(Duration::from_secs(1))` del hilo secundario.


La imagen del monitor concurrente que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/eframe_03.png" alt="Ventana egui" width="540" style="mix-blend-mode: lighten;">
</div>
