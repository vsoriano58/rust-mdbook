# Proyecto: Streaming de vídeo procesado hacia `eframe` o `Slint`

Las ventanas de prueba de OpenCV (`highgui::imshow`) son útiles para depurar rápido, pero **no permiten integrar botones, gráficas ni paneles modernos**.

En este proyecto integrador conectarás **OpenCV** con nuestra interfaz nativa en **`eframe` (`egui`)**:
1. Un hilo secundario captura vídeo de la cámara, aplica detección de bordes en tiempo real (o mantiene color) y convierte el `Mat` de BGR a **RGB** (`ColorImage` de `egui`).
2. Envía el fotograma por un canal **`mpsc`** hacia la interfaz gráfica.
3. `eframe` carga esos bytes en una **textura GPU (`TextureHandle`)** y los pinta fluidamente dentro de una aplicación con controles interactivos.

## Crear el proyecto

**Paso 1: Crear la estructura del proyecto**

```bash
cargo new visor_camara_egui
cd visor_camara_egui
```

**Paso 2: Configurar `Cargo.toml`**

```toml
[package]
name = "streaming_video"
version = "0.1.0"
edition = "2024"

[dependencies]
eframe = "0.31"
opencv = { version = "0.93", default-features = false, features = ["imgproc", "videoio"] }
```

## Código completo (`src/main.rs`)

Requiere `eframe` y `opencv`.

```rust,ignore
use eframe::egui::{self, ColorImage, TextureHandle, TextureOptions};
use opencv::{
    core::Mat,
    imgproc,
    prelude::*,
    videoio,
};
use std::sync::{
    atomic::{AtomicBool, Ordering},
    mpsc::{self, Receiver},
    Arc,
};
use std::thread;

struct VisorCamaraApp {
    rx_frames: Receiver<ColorImage>,
    textura: Option<TextureHandle>,
    modo_bordes: Arc<AtomicBool>,
    activar_filtro_ui: bool,
}

impl VisorCamaraApp {
    fn new(cc: &eframe::CreationContext<'_>) -> Self {
        let (tx, rx_frames) = mpsc::channel();
        let ctx = cc.egui_ctx.clone();

        // Bandera atómica compartida para activar/desactivar el filtro desde la UI al instante
        let modo_bordes = Arc::new(AtomicBool::new(false));
        let modo_bordes_hilo = Arc::clone(&modo_bordes);

        // Hilo de captura y procesamiento de visión artificial
        thread::spawn(move || {
            let mut cam = videoio::VideoCapture::new(0, videoio::CAP_ANY)
                .expect("No se pudo abrir la webcam");
            let mut bgr = Mat::default();
            let mut rgb = Mat::default();

            loop {
                if cam.read(&mut bgr).is_err() || bgr.empty() {
                    continue;
                }

                // Si el usuario activó el modo bordes, procesamos el fotograma
                if modo_bordes_hilo.load(Ordering::Relaxed) {
                    let mut gris = Mat::default();
                    let mut canny = Mat::default();
                    let _ = imgproc::cvt_color(
                        &bgr,
                        &mut gris,
                        imgproc::COLOR_BGR2GRAY,
                        0,
                    );
                    let _ = imgproc::canny(&gris, &mut canny, 50.0, 150.0, 3, false);
                    let _ = imgproc::cvt_color(
                        &canny,
                        &mut rgb,
                        imgproc::COLOR_GRAY2RGB,
                        0,
                    );
                } else {
                    // Convertimos de BGR (OpenCV) a RGB (egui)
                    let _ = imgproc::cvt_color(
                        &bgr,
                        &mut rgb,
                        imgproc::COLOR_BGR2RGB,
                        0,
                    );
                }

                // Extraemos el slice crudo de bytes RGB y construimos la ColorImage de egui
                if let (Ok(size), Ok(bytes)) = (rgb.size(), rgb.data_bytes()) {
                    let imagen = ColorImage::from_rgb(
                        [size.width as usize, size.height as usize],
                        bytes,
                    );

                    if tx.send(imagen).is_err() {
                        break; // La ventana se cerró
                    }
                    ctx.request_repaint();
                }
            }
        });

        Self {
            rx_frames,
            textura: None,
            modo_bordes,
            activar_filtro_ui: false,
        }
    }
}

impl eframe::App for VisorCamaraApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Salir al pulsar Escape o Q
        if ctx.input(|i| i.key_pressed(egui::Key::Escape) || i.key_pressed(egui::Key::Q)) {
            ctx.send_viewport_cmd(egui::ViewportCommand::Close);
        }
        // Recibimos el último fotograma disponible
        while let Ok(nueva_imagen) = self.rx_frames.try_recv() {
            match &mut self.textura {
                Some(tex) => tex.set(nueva_imagen, TextureOptions::LINEAR),
                None => {
                    self.textura = Some(ctx.load_texture(
                        "stream_camara",
                        nueva_imagen,
                        TextureOptions::LINEAR,
                    ));
                }
            }
        }

        egui::TopBottomPanel::top("barra_vision").show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.heading("👁️ Visión Artificial Rust + OpenCV");
                ui.separator();
                if ui
                    .checkbox(&mut self.activar_filtro_ui, "Activar Detección de Bordes (Canny)")
                    .changed()
                {
                    self.modo_bordes
                        .store(self.activar_filtro_ui, Ordering::Relaxed);
                }
            });
        });

        egui::CentralPanel::default().show(ctx, |ui| {
            if let Some(tex) = &self.textura {
                ui.image((tex.id(), tex.size_vec2()));
            } else {
                ui.centered_and_justified(|ui| {
                    ui.label("Iniciando flujo de cámara...");
                });
            }
        });
    }
}

fn main() -> eframe::Result {
    eframe::run_native(
        "Streaming OpenCV -> eframe",
        eframe::NativeOptions::default(),
        Box::new(|cc| Ok(Box::new(VisorCamaraApp::new(cc)))),
    )
}
```

## Cómo funciona por dentro y controles de ejecución

Este ejemplo combina la potencia de procesamiento nativo de **OpenCV** con la interfaz inmediata de **`egui` / `eframe`**, resolviendo el reto clásico de no bloquear la interfaz gráfica mientras se captura vídeo en tiempo real:

1. **Arquitectura multihilo (`std::thread` + `mpsc`):**  
   La captura desde la cámara web (`VideoCapture`) y el cálculo del filtro de bordes se ejecutan en un hilo secundario independiente. De este modo, la interfaz gráfica siempre responde con fluidez aunque el procesamiento de imagen sea pesado. Cada fotograma convertido a `ColorImage` se envía al hilo principal mediante un canal `mpsc::channel`.

2. **Sincronización sin bloqueos (`Arc<AtomicBool>`):**  
   Para comunicar al instante la casilla de verificación de la interfaz con el bucle de la cámara sin usar *mutex* costosos, compartimos una bandera atómica (`AtomicBool`). Al marcar o desmarcar el filtro, el hilo de visión artificial cambia de modo en el siguiente fotograma.

3. **Conversión de espacio de color (`BGR` $\rightarrow$ `RGB`):**  
   OpenCV almacena las imágenes en orden **BGR** (Azul, Verde, Rojo), mientras que `egui` espera píxeles en **RGB**. Por ello, antes de construir la textura de pantalla, transformamos la matriz con `imgproc::cvt_color`.

4. **Actualización eficiente de texturas en GPU (`TextureHandle`):**  
   En lugar de crear una textura nueva en cada fotograma (lo que saturaría la memoria gráfica), reutilizamos el mismo `TextureHandle` llamando a `.set()`, volcando únicamente los nuevos bytes sobre la textura existente y solicitando el repintado con `ctx.request_repaint()`.

### Controles durante la ejecución

* **Activar / desactivar el filtro:** Haz clic en la casilla **«Activar Detección de Bordes (Canny)»** en la barra superior para alternar en vivo entre la imagen original de la cámara y la detección de contornos.
* **Salir de la aplicación:** Puedes cerrar el programa limpiamente en cualquier momento pulsando las teclas **`Esc`** o **`Q`** (o haciendo clic en el botón de cierre de la ventana). Al cerrarse la interfaz, el canal de comunicación se desconecta y el hilo de captura libera la cámara web automáticamente.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/visor_camara_egui" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Streaming de vídeo procesado hacia eframe o Slint</a>
