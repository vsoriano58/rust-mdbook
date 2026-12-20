# Detección de objetos y rostros en tiempo real

<!-- toc -->

> **Nota de compatibilidad (Wayland y X11):** Este proyecto está probado en **Ubuntu 26.04 LTS con Wayland**. Al renderizar el vídeo mediante **Slint** en lugar de `opencv::highgui`, **no necesitas cambiar ni una sola línea de código** para ejecutarlo en **X11**: basta con ajustar la variable de entorno al lanzar `cargo run`.

Una de las aplicaciones más vistosas de OpenCV es localizar rostros, ojos o matrículas en tiempo real mediante **Clasificadores en Cascada (*Haar Cascades*)** utilizando el módulo **`opencv::objdetect`**.

En este capítulo construiremos un detector facial en vivo que captura la cámara web, ecualiza el contraste de la imagen, localiza los rostros presentes dibujando un marco verde alrededor de cada uno y muestra el conteo en tiempo real en una ventana de **Slint** (con cierre rápido mediante la tecla **Escape**).

---

## Requisitos previos y obtención del modelo XML

Además de las dependencias del sistema (`libopencv-dev`, `clang`, `libclang-dev`, `pkg-config`, `libfontconfig1-dev`), necesitas el archivo modelo preentrenado **`haarcascade_frontalface_default.xml`**.

En sistemas Ubuntu/Debian, este archivo ya viene incluido al instalar OpenCV (`opencv-data` o `libopencv-dev`), o puedes descargarlo directamente en la raíz de tu proyecto:

```bash
# Opción A: Copiarlo desde la instalación local de OpenCV en Ubuntu/Debian
cp /usr/share/opencv4/haarcascades/haarcascade_frontalface_default.xml .

# Opción B: Descargarlo desde el repositorio oficial de OpenCV si no está en /usr/share
curl -LO https://githubusercontent.com
```

---

## Creación del proyecto y estructura de directorios

Crea un nuevo proyecto binario con Cargo y añade `opencv`, `slint` y `slint-build`:

```bash
cargo new detector_rostros_slint
cd detector_rostros_slint

cargo add opencv
cargo add slint
cargo add --build slint-build
```

Asegúrate de colocar el archivo `.xml` en la raíz del proyecto junto a `Cargo.toml` y `build.rs`:

```text
detector_rostros_slint/
├── Cargo.toml
├── build.rs                                <-- Compila la interfaz Slint
├── haarcascade_frontalface_default.xml     <-- Modelo preentrenado de OpenCV
├── src/
│   └── main.rs                             <-- Detección facial y captura de cámara
└── ui/
    └── detector.slint                      <-- Interfaz gráfica Wayland/X11
```

### Fichero `Cargo.toml`

```toml
[package]
name = "detector_rostros_slint"
version = "0.1.0"
edition = "2024"

[dependencies]
opencv = "0.102.0"
slint = "1.19.1"

[build-dependencies]
slint-build = "1.19.1"
```

---

### Script de compilación (`build.rs`)

Crea el archivo `build.rs` en la raíz del proyecto:

```rust,ignore
fn main() {
    slint_build::compile("ui/detector.slint").expect("Error al compilar ui/detector.slint");
}
```

### Interfaz gráfica (`ui/detector.slint`)

Crea la carpeta `ui/` y dentro el archivo `detector.slint`. Mostrará el vídeo procesado con los recuadros verdes, un indicador superior con el número de rostros detectados y soporte para salir con **ESC**:

```slint
import { VerticalBox, HorizontalBox } from "std-widgets.slint";

export component VentanaDetector inherits Window {
    title: "OpenCV + Slint: Detección Facial en Vivo";
    width: 680px;
    height: 560px;
    background: #12161b;

    in property <image> fotograma;
    in property <int> rostros-detectados: 0;
    callback salir();

    init => {
        foco.focus();
    }

    foco := FocusScope {
        key-pressed(event) => {
            if (event.text == Key.Escape) {
                root.salir();
                return accept;
            }
            return reject;
        }

        VerticalBox {
            padding: 12px;
            spacing: 10px;

            HorizontalBox {
                Text {
                    text: root.rostros-detectados == 0
                        ? "🔍 Buscando rostros..."
                        : "✅ Rostros detectados: " + root.rostros-detectados;
                    color: root.rostros-detectados > 0 ? #00e676 : #90a4ae;
                    font-size: 16px;
                    font-weight: 700;
                }
            }

            Image {
                source: root.fotograma;
                image-fit: contain;
            }
        }
    }
}
```

---

### Código principal en Rust (`src/main.rs`)

En `src/main.rs` cargamos el clasificador en cascada dentro del hilo de captura, detectamos los rostros en cada fotograma, dibujamos los rectángulos sobre la matriz BGR y enviamos el resultado convertido a RGB hacia Slint:

```rust,ignore
use opencv::{
    core::{Mat, Rect, Scalar, Size, Vector},
    imgproc, objdetect,
    prelude::*,
    videoio,
};
use slint::{Image, Rgb8Pixel, SharedPixelBuffer};
use std::thread;

slint::include_modules!();

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let ui = VentanaDetector::new()?;

    // Cierre limpio al pulsar la tecla Escape
    ui.on_salir(|| {
        println!("👋 Tecla ESC pulsada. Cerrando detector...");
        let _ = slint::quit_event_loop();
    });

    let ui_weak = ui.as_weak();

    thread::spawn(move || {
        let mut camara = videoio::VideoCapture::new(0, videoio::CAP_V4L2)
            .expect("❌ No se pudo inicializar VideoCapture");

        if !videoio::VideoCapture::is_opened(&camara).unwrap_or(false) {
            panic!("❌ No se pudo abrir la cámara web.");
        }

        // Cargamos el clasificador preentrenado desde la raíz del proyecto
        let mut detector = objdetect::CascadeClassifier::new("haarcascade_frontalface_default.xml")
            .expect("❌ No se encontró haarcascade_frontalface_default.xml");

        let mut frame = Mat::default();
        let mut gris = Mat::default();
        let mut gris_ecualizado = Mat::default();
        let mut rgb = Mat::default();

        println!("🎥 Detector facial activo. Pulsa ESC o cierra la ventana para salir.");

        loop {
            if camara.read(&mut frame).is_err() || frame.empty() {
                continue;
            }

            // 1. Convertimos a escala de grises y ecualizamos el histograma para mejorar el contraste
            if imgproc::cvt_color(&frame, &mut gris, imgproc::COLOR_BGR2GRAY, 0).is_err() {
                continue;
            }
            if imgproc::equalize_hist(&gris, &mut gris_ecualizado).is_err() {
                continue;
            }

            // 2. Vector donde OpenCV depositará los rectángulos detectados
            let mut rostros = Vector::<Rect>::new();
            if detector
                .detect_multi_scale(
                    &gris_ecualizado,
                    &mut rostros,
                    1.1,               // Factor de escala entre pasadas (10% por nivel)
                    4,                 // Mínimo de vecinos para confirmar detección y evitar falsos positivos
                    0,
                    Size::new(60, 60), // Tamaño mínimo del rostro en píxeles
                    Size::new(0, 0),
                )
                .is_err()
            {
                continue;
            }

            let cantidad = rostros.len() as i32;

            // 3. Dibujamos un rectángulo verde alrededor de cada rostro encontrado
            for rect in rostros {
                let _ = imgproc::rectangle(
                    &mut frame,
                    rect,
                    Scalar::new(0.0, 255.0, 0.0, 0.0), // Color BGR: Verde puro
                    2,                                 // Grosor de línea en píxeles
                    imgproc::LINE_8,
                    0,
                );
            }

            // 4. Convertimos el fotograma anotado de BGR a RGB para mostrarlo en Slint
            if imgproc::cvt_color(&frame, &mut rgb, imgproc::COLOR_BGR2RGB, 0).is_err() {
                continue;
            }

            let ancho = rgb.cols() as u32;
            let alto = rgb.rows() as u32;

            if let Ok(bytes) = rgb.data_bytes() {
                let buffer = SharedPixelBuffer::<Rgb8Pixel>::clone_from_slice(bytes, ancho, alto);
                let handle = ui_weak.clone();

                let cerrar = slint::invoke_from_event_loop(move || {
                    if let Some(ventana) = handle.upgrade() {
                        ventana.set_rostros_detectados(cantidad);
                        ventana.set_fotograma(Image::from_rgb8(buffer));
                    }
                })
                .is_err();

                if cerrar {
                    break;
                }
            }
        }
    });

    ui.run()?;
    Ok(())
}
```

---

## Claves técnicas a destacar

* **¿Por qué ecualizar el histograma (`equalize_hist`)?** Los clasificadores Haar funcionan buscando contrastes rápidos entre zonas claras y oscuras (por ejemplo, la frente iluminada frente a las cuencas de los ojos). Aplicar `imgproc::equalize_hist` redistribuye el brillo de la imagen en escala de grises, haciendo que la detección sea mucho más fiable en habitaciones con poca luz o contraluz.
* **Ajuste de sensibilidad en `detect_multi_scale`:**
  * **`scale_factor` (`1.1`):** Reduce la imagen un 10 % en cada iteración para encontrar rostros tanto cerca como lejos de la cámara. Un valor más bajo (`1.05`) detecta más rostros pero consume más CPU.
  * **`min_neighbors` (`4`):** Exige que al menos 4 ventanas candidatas solapadas coincidan en la misma zona antes de dar por válido un rostro, filtrando falsas alarmas en el fondo.
* **Orden de operaciones (`rectangle` antes de `BGR2RGB`):** Dibujamos los rectángulos directamente sobre `frame` (que está en formato BGR, donde el verde es `(0, 255, 0)`) y realizamos la conversión a RGB justo al final para que tanto el vídeo como los recuadros se vean con sus colores reales en Slint.

---

## Cómo ejecutarlo y probarlo

1. Verifica que `haarcascade_frontalface_default.xml` está en la raíz del proyecto junto a `Cargo.toml`.
2. **Si usas Wayland (Ubuntu 26.04 por defecto):**
   ```bash
   WINIT_UNIX_BACKEND=wayland SLINT_BACKEND=winit cargo run
   ```
3. **Si usas X11 (o sesión Xorg):**
   ```bash
   WINIT_UNIX_BACKEND=x11 SLINT_BACKEND=winit cargo run
   ```
4. **Pruebas interactivas:**
   * Sitúate frente a la cámara web: verás un marco verde siguiendo tu rostro en tiempo real y el marcador superior cambiará a **`✅ Rostros detectados: 1`**.
   * Si se acerca otra persona (o muestras una foto de un rostro frente a la cámara), el contador subirá automáticamente y dibujará un rectángulo independiente para cada rostro.
   * Pulsa la tecla **`ESC`** para cerrar la aplicación de forma limpia.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/detector_rostros_slint" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Detección de objetos y rostros en tiempo real</a>

