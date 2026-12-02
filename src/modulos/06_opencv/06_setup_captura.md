# Captura de Vídeo en Tiempo Real con OpenCV y Slint (Wayland y X11)

<!-- toc -->

Este programa está probado y verificado en **Ubuntu 26.04 LTS utilizando el sistema de ventanas Wayland**. En distribuciones Linux modernas con Wayland, abrir ventanas directamente mediante el módulo `highgui` de OpenCV suele provocar conflictos con las librerías gráficas tradicionales (Qt/GTK). Para resolverlo de forma limpia y multiplataforma, delegamos la captura y el procesamiento de imagen a **OpenCV** en un hilo secundario y mostramos los fotogramas de forma nativa en una ventana de **Slint**.

> **Nota de compatibilidad con X11:** No necesitas modificar ni una sola línea del código Rust ni del archivo `.slint` para ejecutar este programa en sistemas con **X11**. Slint detecta automáticamente el servidor gráfico activo (Wayland o X11), o puedes indicarlo explícitamente al arrancar mediante una variable de entorno (`WINIT_UNIX_BACKEND=x11 cargo run`), tal como veremos en la sección de pruebas.

---

## Requisitos previos en el sistema

Antes de compilar el proyecto, asegúrate de tener instaladas las librerías de desarrollo de OpenCV, LLVM/Clang (necesario para que el *crate* `opencv` genere los enlaces con C++) y `fontconfig` (necesario para Slint en Linux):

* **Ubuntu / Debian / Raspberry Pi OS:**
  ```bash
  sudo apt update
  sudo apt install libopencv-dev clang libclang-dev pkg-config libfontconfig1-dev
  ```
* **macOS (con Homebrew):**
  ```bash
  brew install opencv llvm
  ```
* **Windows:** Instala LLVM y OpenCV mediante `vcpkg` o Chocolatey (`choco install llvm opencv`) y configura las variables de entorno `OPENCV_INCLUDE_PATHS` y `OPENCV_LINK_LIBS`.

---

## Creación del proyecto y estructura de directorios

Crea un nuevo proyecto binario con Cargo y añade las tres dependencias necesarias: **`opencv`** para la captura de vídeo, **`slint`** para la interfaz gráfica y **`slint-build`** como dependencia de compilación (`--build`):

```bash
cargo new camara_opencv_slint
cd camara_opencv_slint

cargo add opencv
cargo add slint
cargo add --build slint-build
```

Organiza los archivos y carpetas del proyecto con la siguiente estructura exacta:

```text
camara_opencv_slint/
├── Cargo.toml
├── build.rs          <-- Compila el diseño .slint antes de compilar Rust
├── src/
│   └── main.rs       <-- Captura de cámara en segundo plano y envío de fotogramas
└── ui/
    └── camara.slint  <-- Ventana nativa donde se renderiza el vídeo
```

---

### Script de compilación (`build.rs`)

Crea el fichero `build.rs` en la raíz del proyecto (al mismo nivel que `Cargo.toml`) para compilar la interfaz declarativa antes de construir el binario:

```rust,ignore
fn main() {
    slint_build::compile("ui/camara.slint").expect("Error al compilar ui/camara.slint");
}
```

---

### Diseño de la ventana (`ui/camara.slint`)

Crea la carpeta `ui/` y guarda dentro el archivo `camara.slint`. Define una ventana con un elemento `Image` que ajustará automáticamente las proporciones del vídeo recibido desde Rust:

```slint
import { VerticalBox } from "std-widgets.slint";

export component VentanaCamara inherits Window {
    title: "Captura Rust + OpenCV (Nativo Wayland)";
    width: 660px;
    height: 520px;
    background: #12161b;

    in property <image> fotograma;
    callback salir();

    // Damos foco automático al teclado al abrir la ventana
    init => {
        foco-teclado.focus();
    }

    foco-teclado := FocusScope {
        key-pressed(event) => {
            if (event.text == Key.Escape) {
                root.salir();
                return accept;
            }
            return reject;
        }

        VerticalBox {
            padding: 10px;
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

Sustituye el contenido de `src/main.rs` por el siguiente código completo:

```rust,ignore
use opencv::{
    core::Mat,
    imgproc,
    prelude::*,
    videoio,
};
use slint::{Image, Rgb8Pixel, SharedPixelBuffer};
use std::thread;

slint::include_modules!();

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let ui = VentanaCamara::new()?;

    // Conectamos la tecla Escape con el cierre limpio del bucle de eventos de Slint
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

        println!("🎥 Cámara activa en Wayland. Pulsa ESC o cierra la ventana para salir.");

        loop {
            if camara.read(&mut bgr).is_err() || bgr.empty() {
                continue;
            }

            if imgproc::cvt_color(&bgr, &mut rgb, imgproc::COLOR_BGR2RGB, 0).is_err() {
                continue;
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

> **Nota sobre versiones de OpenCV:** Si utilizas una versión de OpenCV anterior a la `4.11` y el compilador indica que no encuentra `AlgorithmHint`, simplemente elimina el quinto parámetro (`, opencv::core::AlgorithmHint::ALGO_HINT_DEFAULT`) de la llamada a `imgproc::cvt_color`.

---

## Claves técnicas a destacar

* **Backend `CAP_V4L2` en Linux:** Al abrir la cámara con `videoio::CAP_V4L2` en lugar de `CAP_ANY`, evitamos que OpenCV intente negociar tuberías multimedia a través de GStreamer, eliminando advertencias en consola y acelerando el arranque del dispositivo `/dev/video0`. *(En Windows puedes usar `CAP_DSHOW` o `CAP_ANY`, y en macOS `CAP_AVFOUNDATION` o `CAP_ANY`).*
* **Conversión de espacio de color (`BGR` → `RGB`):** Por razones históricas, OpenCV almacena las imágenes en memoria ordenando los canales como Azul-Verde-Rojo (`BGR`). Si pasáramos esa matriz directamente a Slint, los colores aparecerían invertidos (las caras se verían azuladas). Con `imgproc::cvt_color` transformamos cada fotograma a `RGB` antes de crear la imagen.
* **Transferencia segura entre hilos (`SharedPixelBuffer`):** El hilo de captura crea un `SharedPixelBuffer<Rgb8Pixel>` a partir de los bytes crudos de la matriz `Mat` y lo envía al hilo principal mediante `slint::invoke_from_event_loop`. Dentro del hilo gráfico, `Image::from_rgb8(buffer)` envuelve esos píxeles sin realizar copias adicionales.
* **Cierre limpio del hilo de captura:** Cuando el usuario cierra la ventana, `ui.run()` termina y se destruye el bucle de eventos de Slint. En la siguiente iteración, `invoke_from_event_loop` devuelve un `Err`, lo que activa el `break` y libera la cámara web de inmediato.

---

## Cómo probarlo (Wayland y X11)

Con una cámara web conectada al equipo, ejecuta el proyecto desde la terminal:

### En Ubuntu 26.04 con Wayland (por defecto)
```bash
SLINT_BACKEND=winit cargo run
```

Funciona también simplemente con:

```bash
cargo run
```

### En sistemas con X11 (sin modificar el código)
Si ejecutas el programa en una sesión X11 (o quieres forzar XWayland dentro de Ubuntu), basta con indicar el *backend* gráfico en la misma línea de ejecución:
```bash
WINIT_UNIX_BACKEND=x11 SLINT_BACKEND=winit cargo run
```

Verás abrirse la ventana **"Captura Rust + OpenCV"** mostrando el vídeo fluido de tu cámara web sin errores ni conflictos con el gestor de ventanas.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/camara_opencv_slint" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Captura de Vídeo en Tiempo Real con OpenCV y Slint (Wayland y X11)</a>
