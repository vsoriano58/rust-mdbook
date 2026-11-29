# Proyecto: Monitor visual de red TCP/UDP en `eframe`

En este proyecto integrador uniremos todo lo aprendido en este módulo con nuestro receptor UDP del Módulo 1. Construiremos una aplicación de escritorio nativa que escucha datagramas JSON en el **puerto UDP `9000`**, muestra el estado de conexión con un indicador LED dibujado con `Painter` y grafica la temperatura recibida en tiempo real.

## Dependencias (`Cargo.toml`)

```bash
cargo add eframe
cargo add serde --features derive
cargo add serde_json
```

## Código completo (`src/main.rs`)

```rust,ignore
use eframe::egui::{self, Color32, Pos2, Stroke, Vec2};
use serde::Deserialize;
use std::collections::VecDeque;
use std::net::UdpSocket;
use std::sync::mpsc::{self, Receiver};
use std::thread;

#[derive(Deserialize, Debug, Clone)]
struct PaqueteSensor {
    nodo: String,
    temperatura: f32,
}

struct MonitorTelemetriaApp {
    rx: Receiver<PaqueteSensor>,
    historial_temp: VecDeque<f32>,
    ultimo_nodo: String,
    ultima_temp: f32,
    total_paquetes: usize,
}

impl MonitorTelemetriaApp {
    fn new(cc: &eframe::CreationContext<'_>) -> Self {
        let (tx, rx) = mpsc::channel();
        let ctx = cc.egui_ctx.clone();

        // Hilo dedicado exclusivamente a escuchar el socket UDP :9000
        thread::spawn(move || {
            let socket = UdpSocket::bind("0.0.0.0:9000")
                .expect("No se pudo abrir el puerto UDP 9000");
            let mut buffer = [0_u8; 1024];

            loop {
                if let Ok((bytes, _origen)) = socket.recv_from(&mut buffer) {
                    if let Ok(paquete) = serde_json::from_slice::<PaqueteSensor>(&buffer[..bytes]) {
                        if tx.send(paquete).is_err() {
                            break;
                        }
                        ctx.request_repaint();
                    }
                }
            }
        });

        Self {
            rx,
            historial_temp: VecDeque::from(vec![20.0; 60]),
            ultimo_nodo: String::from("Ninguno"),
            ultima_temp: 0.0,
            total_paquetes: 0,
        }
    }
}

impl eframe::App for MonitorTelemetriaApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Procesamos todos los paquetes UDP acumulados desde el último fotograma
        while let Ok(pkt) = self.rx.try_recv() {
            self.ultimo_nodo = pkt.nodo;
            self.ultima_temp = pkt.temperatura;
            self.total_paquetes += 1;

            self.historial_temp.pop_front();
            self.historial_temp.push_back(pkt.temperatura);
        }

        egui::TopBottomPanel::top("cabecera").show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.heading("📡 Monitor UDP en Tiempo Real (Puerto 9000)");
                ui.separator();
                // Dibujamos un LED verde si ya recibimos al menos un paquete
                let (resp, painter) = ui.allocate_painter(Vec2::splat(16.0), egui::Sense::hover());
                let color_led = if self.total_paquetes > 0 {
                    Color32::GREEN
                } else {
                    Color32::RED
                };
                painter.circle_filled(resp.rect.center(), 6.0, color_led);
                ui.label(if self.total_paquetes > 0 { "Activo" } else { "Esperando..." });
            });
        });

        egui::CentralPanel::default().show(ctx, |ui| {
            ui.add_space(10.0);
            ui.horizontal(|ui| {
                ui.group(|ui| {
                    ui.label("Último Nodo:");
                    ui.heading(&self.ultimo_nodo);
                });
                ui.group(|ui| {
                    ui.label("Temperatura Actual:");
                    ui.heading(format!("{:.1} °C", self.ultima_temp));
                });
                ui.group(|ui| {
                    ui.label("Paquetes Recibidos:");
                    ui.heading(format!("{}", self.total_paquetes));
                });
            });

            ui.add_space(15.0);
            ui.label("Histórico de Temperatura (Rango 0°C - 100°C):");

            // Gráfica vectorial en vivo
            let (resp, painter) = ui.allocate_painter(Vec2::new(560.0, 220.0), egui::Sense::hover());
            let rect = resp.rect;
            painter.rect_filled(rect, 4.0, Color32::from_rgb(18, 22, 28));

            let paso_x = rect.width() / (self.historial_temp.len() - 1) as f32;
            let puntos: Vec<Pos2> = self
                .historial_temp
                .iter()
                .enumerate()
                .map(|(i, &temp)| {
                    let norm = (temp.clamp(0.0, 100.0)) / 100.0;
                    let x = rect.left() + (i as f32 * paso_x);
                    let y = rect.bottom() - (norm * rect.height());
                    Pos2::new(x, y)
                })
                .collect();

            painter.add(egui::Shape::line(
                puntos,
                Stroke::new(2.5, Color32::from_rgb(255, 167, 38)),
            ));
        });
    }
}

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default().with_inner_size([600.0, 380.0]),
        ..Default::default()
    };

    eframe::run_native(
        "Monitor Telemetría UDP",
        opciones,
        Box::new(|cc| Ok(Box::new(MonitorTelemetriaApp::new(cc)))),
    )
}
```

## Claves técnicas y anatomía del proyecto integrador

Este programa demuestra cómo varias herramientas del ecosistema Rust encajan entre sí sin fricciones. Repasemos las decisiones clave que hacen posible esta arquitectura:

### Deserialización directa desde bytes crudos (`serde_json::from_slice`)
* En el hilo de red recibimos los datos en un *buffer* binario fijo de 1024 bytes (`[0_u8; 1024]`).
* En lugar de gastar memoria convirtiendo esos bytes a un `String` intermedio y luego parsearlo, utilizamos **`serde_json::from_slice(&buffer[..bytes])`**, que lee directamente la porción exacta de bytes recibidos (`..bytes`) y valida tanto el formato JSON como la codificación UTF-8 en una sola pasada.
* Si llega un paquete mal formado o corrupto por la red, el `if let Ok(...)` simplemente lo ignora de forma segura sin interrumpir el bucle ni cerrar el servidor.

### Transferencia de propiedad (*Ownership*) a través del canal
* Observa que `PaqueteSensor` contiene un `String` (`nodo`), un tipo alojado en el *heap* que no implementa `Copy`.
* Cuando el hilo de red ejecuta `tx.send(paquete)`, **transfiere la propiedad completa** de la estructura (junto con su `String` interno) hacia el hilo de la interfaz gráfica sin copiar ni clonar memoria y sin necesidad de bloqueos (`Mutex`).

### Protección visual con `.clamp(0.0, 100.0)`
* En una aplicación real, un sensor defectuoso podría enviar una temperatura anómala como `-50.0` o `350.0`.
* Al aplicar **`temp.clamp(0.0, 100.0)`** antes de normalizar la coordenada `Y`, garantizamos matemáticamente que el valor quede acotado dentro del rango esperado, evitando que la línea naranja se salga por encima o por debajo del recuadro negro del osciloscopio.

### Composición libre de `Painter` y *widgets* estándar
* En la barra superior (`TopBottomPanel`), combinamos etiquetas tradicionales (`ui.heading`, `ui.label`) con un pequeño lienzo personalizado de `16x16` píxeles (`Vec2::splat(16.0)`) donde dibujamos un círculo relleno (`painter.circle_filled`) a modo de LED de estado.
* En `egui`, cualquier elemento visual personalizado se comporta como un *widget* más dentro del flujo horizontal o vertical de la interfaz.

### Nota sobre el comando de prueba (`nc -u -w1`)
* En el comando de prueba utilizamos `nc` (*netcat*) con el *flag* **`-u`** (modo UDP) y **`-w1`** (*timeout* de 1 segundo). Dado que UDP no tiene concepto de "cierre de conexión" como TCP, `-w1` indica a `netcat` que envíe el datagrama y cierre el programa tras un segundo en lugar de quedarse esperando indefinidamente en la terminal.


## Prueba el monitor en vivo

Arranca la ventana con `cargo run` y abre otra terminal para simular el envío de lecturas mediante `netcat` (`nc`).

### Envío de lecturas individuales

Puedes enviar paquetes sueltos para comprobar cómo el LED pasa a verde y los indicadores numéricos se actualizan al instante:

```bash
echo '{"nodo":"Sensor-Caldera","temperatura":54.2}' | nc -u -w1 127.0.0.1 9000
echo '{"nodo":"Sensor-Caldera","temperatura":72.8}' | nc -u -w1 127.0.0.1 9000
```

### Simulación de flujo continuo (Script en Bash)

Para ver la gráfica naranja dibujándose en movimiento sin tener que lanzar comandos a mano, ejecuta este pequeño bucle directamente en tu terminal Bash. Enviará **30 lecturas consecutivas** con temperaturas simuladas entre `20 °C` y `89 °C` cada 200 milisegundos (usando `/dev/udp`, una característica nativa de Bash que ni siquiera requiere tener `nc` instalado):

```bash
for i in {1..30}; do
  TEMP="$((20 + RANDOM % 70)).$((RANDOM % 10))"
  echo "{\"nodo\":\"Sensor-Caldera\",\"temperatura\":$TEMP}" > /dev/udp/127.0.0.1/9000
  echo "Enviado paquete #$i -> ${TEMP} °C"
  sleep 0.2
done
```

> **Alternativa con `netcat`:** Si utilizas otro intérprete de comandos (como `zsh` o `fish`) donde `/dev/udp` no está disponible, sustituye la línea de envío por:
> `echo "{\"nodo\":\"Sensor-Caldera\",\"temperatura\":$TEMP}" | nc -u -w0 127.0.0.1 9000`
> *(El flag `-w0` cierra `netcat` inmediatamente tras enviar el datagrama sin esperar 1 segundo entre iteraciones).*

Observa cómo la interfaz gráfica permanece completamente fluida mientras la curva avanza en tiempo real y el contador de paquetes sube hasta 30 sin perder ni un solo fotograma.

La imagen del monitor de telemetría que debes obtener al ejecutar el programa y las pruebas es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/eframe_04.png" alt="Ventana egui" width="540" style="mix-blend-mode: lighten;">
</div>
