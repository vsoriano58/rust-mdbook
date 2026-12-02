# Procesamiento de matrices (`Mat`), filtros y detección de bordes

<!-- toc -->

> **Nota de compatibilidad (Wayland y X11):** Este proyecto ha sido desarrollado y probado en **Ubuntu 26.04 LTS utilizando el sistema de ventanas Wayland**. Al delegar la interfaz gráfica a **Slint** en lugar de usar `opencv::highgui`, **no es necesario modificar ni una sola línea de código** para ejecutarlo en **X11**: únicamente cambia la variable de entorno al lanzar `cargo run` (como verás en la sección final de pruebas).

En este capítulo construiremos una aplicación interactiva en tiempo real que captura vídeo desde tu cámara web, aplica una cadena clásica de visión artificial (**Escala de Grises → Desenfoque Gaussiano → Detección de Bordes Canny**) y permite alternar en vivo entre la imagen original a color y el mapa de bordes mediante un interruptor de Slint (además de salir pulsando la tecla **Escape**).

---

## Requisitos previos en el sistema

Antes de compilar el proyecto, asegúrate de tener instaladas las bibliotecas de desarrollo de OpenCV, LLVM/Clang y `fontconfig` (necesaria para Slint en Linux):

* **Ubuntu / Debian / Raspberry Pi OS:**
  ```bash
  sudo apt update
  sudo apt install -y libopencv-dev clang libclang-dev pkg-config libfontconfig1-dev
  ```
* **macOS (con Homebrew):**
  ```bash
  brew install opencv llvm
  ```
* **Windows:** Instala LLVM y OpenCV mediante `vcpkg` o Chocolatey (`choco install llvm opencv`) y configura las variables de entorno `OPENCV_INCLUDE_PATHS` y `OPENCV_LINK_LIBS`.

---

## Creación del proyecto y estructura de directorios

Crea un nuevo proyecto binario con Cargo y añade `opencv`, `slint` y `slint-build`:

```bash
cargo new filtro_bordes_slint
cd filtro_bordes_slint

cargo add opencv
cargo add slint
cargo add --build slint-build
```

Organiza los ficheros y directorios del proyecto con la siguiente estructura exacta:

```text
filtro_bordes_slint/
├── Cargo.toml
├── build.rs          <-- Compila la interfaz Slint antes que src/main.rs
├── src/
│   └── main.rs       <-- Captura de vídeo, procesamiento OpenCV y lógica
└── ui/
    └── bordes.slint  <-- Ventana gráfica con interruptor de filtro y tecla ESC
```

---

### Fichero `Cargo.toml`

```toml
[package]
name = "filtro_bordes_slint"
version = "0.1.0"
edition = "2024"

[dependencies]
slint = "1.9" # (o la versión que estés usando)
opencv = "0.93"

[build-dependencies]
slint-build = "1.9" # ⚠️ Debe coincidir con la misma versión exacta que `slint`
```

### Script de compilación (`build.rs`)

Crea el fichero `build.rs` en la raíz del proyecto (junto a `Cargo.toml`):

```rust,ignore
fn main() {
    slint_build::compile("ui/bordes.slint").expect("Error al compilar ui/bordes.slint");
}
```

### Interfaz gráfica (`ui/bordes.slint`)

Crea la carpeta `ui/` y dentro el archivo `bordes.slint`. Incluye el lienzo para el vídeo, un interruptor (`Switch`) para activar o desactivar el filtro Canny en tiempo real y un `FocusScope` para cerrar con **ESC**:

```slint
import { VerticalBox, HorizontalBox, Switch } from "std-widgets.slint";

export component VentanaBordes inherits Window {
    title: "OpenCV + Slint: Detector de Bordes Canny";
    width: 680px;
    height: 560px;
    background: #12161b;

    in property <image> fotograma;
    in-out property <bool> activar-canny: true;
    callback alternar-filtro(bool);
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
                Switch {
                    text: root.activar-canny ? "🔍 Filtro activo: Bordes Canny" : "📷 Vista: Cámara Original (RGB)";
                    checked <=> root.activar-canny;
                    toggled => {
                        root.alternar-filtro(self.checked);
                    }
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

En `src/main.rs` implementamos la función `detectar_bordes` (usando las firmas estándar de 4 y 6 argumentos compatibles con OpenCV 4.x en Ubuntu) y conectamos la captura de vídeo con Slint mediante un `AtomicBool` compartido entre hilos:

```rust,ignore
use opencv::{
    core::{Mat, Size},
    imgproc,
    prelude::*,
    videoio,
};
use slint::{Image, Rgb8Pixel, SharedPixelBuffer};
use std::sync::{
    atomic::{AtomicBool, Ordering},
    Arc,
};
use std::thread;

slint::include_modules!();

/// Flujo clásico de visión artificial: Escala de grises -> Desenfoque -> Bordes Canny
pub fn detectar_bordes(entrada_bgr: &Mat) -> opencv::Result<Mat> {
    let mut gris = Mat::default();
    let mut desenfocada = Mat::default();
    let mut bordes = Mat::default();

    // 1. Convertimos de BGR (3 canales) a Escala de Grises (1 canal)
    imgproc::cvt_color(entrada_bgr, &mut gris, imgproc::COLOR_BGR2GRAY, 0)?;

    // 2. Aplicamos un desenfoque Gaussiano (kernel 5x5) para reducir ruido
    imgproc::gaussian_blur(
        &gris,
        &mut desenfocada,
        Size::new(5, 5),
        1.5,
        1.5,
        opencv::core::BORDER_DEFAULT,
    )?;

    // 3. Detectamos los bordes reales con el algoritmo Canny (umbrales 50 y 150)
    imgproc::canny(&desenfocada, &mut bordes, 50.0, 150.0, 3, false)?;

    Ok(bordes)
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let ui = VentanaBordes::new()?;

    // Bandera atómica compartida entre la interfaz y el hilo de la cámara
    let usar_canny = Arc::new(AtomicBool::new(true));

    // Conectamos el interruptor de Slint con la bandera atómica
    let flag_ui = usar_canny.clone();
    ui.on_alternar_filtro(move |activo| {
        flag_ui.store(activo, Ordering::Relaxed);
    });

    // Cierre limpio al pulsar la tecla Escape
    ui.on_salir(|| {
        println!("👋 Tecla ESC pulsada. Cerrando aplicación...");
        let _ = slint::quit_event_loop();
    });

    let ui_weak = ui.as_weak();

    thread::spawn(move || {
        let mut camara = videoio::VideoCapture::new(0, videoio::CAP_V4L2)
            .expect("❌ No se pudo inicializar VideoCapture");

        if !videoio::VideoCapture::is_opened(&camara).unwrap_or(false) {
            panic!("❌ No se pudo abrir la cámara web.");
        }

        let mut bgr = Mat::default();
        let mut rgb = Mat::default();

        println!("🎥 Cámara activa. Usa el interruptor para cambiar de vista o pulsa ESC para salir.");

        loop {
            if camara.read(&mut bgr).is_err() || bgr.empty() {
                continue;
            }

            if usar_canny.load(Ordering::Relaxed) {
                // Aplicamos Canny (devuelve 1 canal) y lo convertimos a 3 canales RGB para Slint
                if let Ok(bordes_1canal) = detectar_bordes(&bgr) {
                    if imgproc::cvt_color(&bordes_1canal, &mut rgb, imgproc::COLOR_GRAY2RGB, 0)
                        .is_err()
                    {
                        continue;
                    }
                }
            } else {
                // Vista normal: convertimos directamente de BGR a RGB
                if imgproc::cvt_color(&bgr, &mut rgb, imgproc::COLOR_BGR2RGB, 0).is_err() {
                    continue;
                }
            }

            let ancho = rgb.cols() as u32;
            let alto = rgb.rows() as u32;

            if let Ok(bytes) = rgb.data_bytes() {
                let buffer = SharedPixelBuffer::<Rgb8Pixel>::clone_from_slice(bytes, ancho, alto);
                let handle = ui_weak.clone();

                let cerrar = slint::invoke_from_event_loop(move || {
                    if let Some(ventana) = handle.upgrade() {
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

* **Gestión automática de memoria en `Mat`:** Aunque `Mat` reserva memoria nativa en C++, el *crate* `opencv` implementa el *trait* **`Drop`** de Rust. Cuando las matrices locales (`gris`, `desenfocada`, `bordes`) salen del ámbito de `detectar_bordes`, su memoria se libera automáticamente sin fugas en cada fotograma.
* **Sincronización sin bloqueos (`Arc<AtomicBool>`):** Para comunicar el estado del interruptor entre el hilo gráfico y el hilo de captura de cámara sin recurrir a un `Mutex`, utilizamos un booleano atómico (`AtomicBool`). Leer y escribir un bit en memoria atómica tiene coste casi nulo y nunca bloquea la captura de vídeo.
* **Conversión `COLOR_GRAY2RGB`:** El algoritmo Canny produce una imagen binaria de **1 solo canal** (negro `0` para el fondo, blanco `255` para los bordes). Como `Image::from_rgb8` en Slint espera 3 bytes por píxel (R, G, B), convertimos la matriz de 1 canal a RGB antes de enviarla a pantalla.

---

## Cómo ejecutarlo y probarlo

1. **Si usas Wayland (Ubuntu 26.04 por defecto):**
   ```bash
   WINIT_UNIX_BACKEND=wayland SLINT_BACKEND=winit cargo run
   ```
2. **Si usas X11 (o sesión Xorg):**
   ```bash
   WINIT_UNIX_BACKEND=x11 SLINT_BACKEND=winit cargo run
   ```
3. **Pruebas interactivas:**
   * Al arrancar verás la silueta de los objetos frente a tu cámara dibujada en líneas blancas sobre fondo negro.
   * Haz clic en el interruptor superior (**"🔍 Filtro activo: Bordes Canny"**) para alternar al instante con la cámara a color original y comprobar la diferencia.
   * Pulsa la tecla **`ESC`** en cualquier momento para cerrar la aplicación de forma limpia.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/filtro_bordes_slint" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Procesamiento de matrices (Mat), filtros y detección de bordes</a>