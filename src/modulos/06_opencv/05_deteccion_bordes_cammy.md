# Cuarto proyecto práctico: Detección de bordes en tiempo real con el filtro Canny

<!-- toc -->

Además de permitirnos recorrer y manipular las matrices píxel a píxel a bajo nivel, OpenCV pone a nuestra disposición una extensa colección de **filtros y operadores morfológicos prefabricados** listos para usar: suavizados (gaussiano, mediana), transformaciones morfológicas (erosión, dilatación, aperturas y cierres), detección de esquinas (Harris, Shi-Tomasi) y detectores de contornos.

Entre todos ellos, el **detector de bordes de Canny** (*Canny Edge Detector*) destaca por ser uno de los algoritmos más espectaculares, precisos y utilizados en visión artificial. Con muy pocas líneas de código, es capaz de transformar una escena compleja en un mapa limpio de líneas blancas sobre fondo negro que resalta exclusivamente la estructura geométrica de los objetos.

## Requisitos previos del sistema (Ubuntu)
Asegúrate de tener instaladas las librerías de desarrollo de OpenCV y `clang` (necesario para que Cargo genere los enlaces FFI durante la compilación):

```bash
sudo apt update
sudo apt install libopencv-dev clang libclang-dev
```

## Creación y estructura del proyecto

Crea un proyecto nuevo con Cargo y configura la estructura de archivos:

```bash
cargo new deteccion_bordes_canny
cd deteccion_bordes_cammy
mkdir -p .cargo
```

El proyecto quedará organizado de la siguiente manera:

```text
deteccion_bordes_cammy/
├── Cargo.toml
├── .cargo/
│   └── config.toml    <-- Variables de entorno para compatibilidad gráfica en Ubuntu
└── src/
    └── main.rs        <-- Código de captura de webcam, filtrado Canny y visualización
```

### Archivo `Cargo.toml`

Configura el manifiesto del proyecto con la dependencia `opencv`:

```toml
[package]
name = "deteccion_bordes_canny"
version = "0.1.0"
edition = "2024"

[dependencies]
# Activamos la versión moderna compatible con OpenCV 4.x
opencv = "0.93"
```

### Archivo `.cargo/config.toml`

Crea el archivo `.cargo/config.toml` con el siguiente contenido para asegurar compatibilidad total tanto en sesiones **X11** (Ubuntu 24.04) como en **Wayland** (Ubuntu 26.04):

```toml
[env]
# Evita que Qt intente leer esquemas obsoletos de xsettings en GNOME/Ubuntu 26.04
QT_QPA_PLATFORMTHEME = ""
# Fuerza a Qt a usar XWayland si Wayland nativo da problemas con OpenCV HighGUI
QT_QPA_PLATFORM = "xcb"
```

### Archivo `src/main.rs`

Sustituye el contenido de `src/main.rs` por el siguiente código para capturar el vídeo de la webcam mediante V4L2, convertir cada fotograma a escala de grises y aplicar el detector de bordes Canny en tiempo real:

```rust,ignore
use opencv::{
    highgui,
    imgproc, // Módulo necesario para el filtro Canny
    videoio,
    prelude::*,
    Result,
};

pub fn main() -> Result<()> {
    println!("Abriendo webcam para el Laboratorio Canny...");

    // Forzamos el driver nativo de Linux (V4L2) para ir directos al grano
    let mut camara = videoio::VideoCapture::new(0, videoio::CAP_V4L2)?;
    if !videoio::VideoCapture::is_opened(&camara)? {
        panic!("No se pudo abrir la webcam.");
    }

    let ventana_bordes = "Filtro Canny - Detección de Bordes en Rust";
    highgui::named_window(ventana_bordes, highgui::WINDOW_AUTOSIZE)?;

    // Necesitamos tres matrices
    let mut frame_color = Mat::default();
    let mut frame_gris = Mat::default();
    let mut frame_bordes = Mat::default();

    println!("Bucle Canny iniciado. Presiona 'q' en la ventana para salir.");

    loop {
        camara.read(&mut frame_color)?;

        if frame_color.size()?.width > 0 {
            // Paso 1: Canny necesita obligatoriamente que la imagen esté en escala de grises
            imgproc::cvt_color(
                &frame_color, 
                &mut frame_gris, 
                imgproc::COLOR_BGR2GRAY, 
                0
            )?;

            // Paso 2: Aplicamos el filtro Canny
            // Parámetros: origen, destino, umbral inferior, umbral superior, tamaño de apertura, gradiente L2
            imgproc::canny(
                &frame_gris, 
                &mut frame_bordes, 
                50.0,   // Umbral mínimo: bordes con menos intensidad que esto se descartan
                150.0,  // Umbral máximo: bordes con más intensidad que esto se guardan sí o sí
                3,      // Tamaño del operador Sobel (debe ser impar: 3, 5, 7)
                false   // Si usa la ecuación de precisión L2 (más lenta) o L1 (más rápida)
            )?;

            // Paso 3: Mostrar el resultado (Verás una matriz de píxeles blancos sobre fondo negro)
            highgui::imshow(ventana_bordes, &frame_bordes)?;
        }

        // Escuchar la tecla 'q' (ASCII 113) para salir de forma limpia
        if highgui::wait_key(10)? == 113 {
            break;
        }
    }

    highgui::destroy_all_windows()?;
    println!("Laboratorio Canny cerrado correctamente.");
    Ok(())
}
```

## ¿Cómo funciona `imgproc::canny` por dentro?

El algoritmo de Canny no es un simple filtro de una pasada, sino un proceso multietapa que combina reducción de ruido, cálculo de gradientes y filtrado inteligente:

1. **Conversión previa a escala de grises (`COLOR_BGR2GRAY`):** La detección de bordes se basa en cambios bruscos de luminosidad (gradientes), por lo que la información cromática no es necesaria y ralentizaría el cálculo.
2. **Umbralización por histéresis (`threshold1 = 50.0`, `threshold2 = 150.0`):**
   * **Por encima de `150.0`:** Se consideran **bordes fuertes** (seguros) y se dibujan en blanco (`255`).
   * **Por debajo de `50.0`:** Se descartan automáticamente como ruido (`0`).
   * **Entre `50.0` y `150.0`:** Se consideran **bordes débiles** y solo se conservan si están conectados físicamente a un borde fuerte, logrando trazos continuos sin ruido suelto.
3. **Tamaño de apertura (`aperture_size = 3`):** Define el tamaño del kernel del operador Sobel ($3 \times 3$) utilizado para calcular las derivadas horizontales y verticales de la imagen. Valores mayores (`5` o `7`) detectan bordes a mayor escala pero aumentan el coste computacional.
4. **Norma del gradiente (`l2gradient = false`):**
   * `false`: Usa una aproximación rápida mediante suma de valores absolutos ($|G_x| + |G_y|$), ideal para vídeo en tiempo real.
   * `true`: Calcula la distancia euclídea exacta ($\sqrt{G_x^2 + G_y^2}$), ligeramente más precisa pero más costosa para la CPU.

## Compilación y ejecución

Conecta tu cámara web y ejecuta el proyecto en modo *release* para obtener la máxima fluidez de fotogramas:

```bash
cargo run --release
```

### Resultado

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../../imagenes/canny.png" alt="Ventana egui" width="540" style="mix-blend-mode: lighten;">
</div>

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/deteccion_bordes_canny" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Detección de bordes en tiempo real con el filtro Canny</a>
