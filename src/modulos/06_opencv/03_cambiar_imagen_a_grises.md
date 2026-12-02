# Segundo proyecto práctico: Transformando los colores en grises

<!-- toc -->

Después de haber verificado que nuestro entorno Rust + OpenCV funciona correctamente, vamos a construir un proyecto práctico que cargue una imagen desde disco (`lena.jpeg`), aplique una transformación del espacio de color para convertirla a escala de grises, guarde el resultado en un nuevo archivo y muestre ambas imágenes en pantalla.

## Requisitos previos del sistema (Ubuntu)
Asegúrate de tener instaladas las librerías de desarrollo de OpenCV y `clang` (necesario para que Cargo genere los enlaces FFI durante la compilación):

```bash
sudo apt update
sudo apt install libopencv-dev clang libclang-dev
```

## Creación y estructura del proyecto

Crea un proyecto nuevo con Cargo, configura la estructura de archivos y coloca la imagen `lena.jpeg` en la raíz del proyecto:

```bash
cargo new cambiar_a_grises
cd cambiar_a_grises
mkdir -p .cargo
```

El proyecto quedará organizado de la siguiente manera:

```text
cambiar_a_grises/
├── Cargo.toml
├── lena.jpeg          <-- Imagen de entrada en color
├── lena_grises.jpeg   <-- Imagen resultante generada al ejecutar el programa
├── .cargo/
│   └── config.toml    <-- Variables de entorno para compatibilidad gráfica en Ubuntu
└── src/
    └── main.rs        <-- Código de conversión, guardado y visualización
```

### Archivo `Cargo.toml`

Configura el manifiesto del proyecto con la dependencia `opencv`:

```toml
[package]
name = "cambiar_a_grises"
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

Sustituye el contenido de `src/main.rs` por el siguiente código para cargar `lena.jpeg`, transformar su espacio de color de BGR a escala de grises, guardar el resultado en disco y mostrar ambas ventanas:

```rust,ignore
use opencv::{
    core::{Mat, Vector},
    highgui,
    imgcodecs,
    imgproc,
    prelude::*,
    Result,
};

fn main() -> Result<()> {
    // 1. Cargar la imagen desde disco en formato BGR por defecto
    let imagen_color = imgcodecs::imread("lena.jpeg", imgcodecs::IMREAD_COLOR)?;

    if imagen_color.empty() {
        panic!("Error: No se pudo cargar 'lena.jpeg'. Verifica que el archivo existe en la raíz del proyecto.");
    }

    // 2. Crear una matriz vacía de destino para almacenar la imagen en grises
    let mut imagen_grises = Mat::default();

    // 3. Convertir el espacio de color de BGR (orden nativo de OpenCV) a escala de grises
    imgproc::cvt_color(
        &imagen_color,
        &mut imagen_grises,
        imgproc::COLOR_BGR2GRAY,
        0,
    )?;

    // 4. Guardar la imagen resultante en disco
    // Se pasa un vector vacío como tercer argumento para usar los parámetros de compresión por defecto
    imgcodecs::imwrite("lena_grises.jpeg", &imagen_grises, &Vector::new())?;
    println!("Imagen guardada correctamente como 'lena_grises.jpeg'.");

    // 5. Crear ventanas y mostrar tanto la imagen original como la transformada
    highgui::named_window("Imagen Original (BGR)", highgui::WINDOW_AUTOSIZE)?;
    highgui::named_window("Imagen en Grises", highgui::WINDOW_AUTOSIZE)?;

    highgui::imshow("Imagen Original (BGR)", &imagen_color)?;
    highgui::imshow("Imagen en Grises", &imagen_grises)?;

    // 6. Esperar indefinidamente hasta que el usuario pulse cualquier tecla
    println!("Pulsa cualquier tecla sobre una de las ventanas para salir...");
    highgui::wait_key(0)?;

    // 7. Cerrar todas las ventanas abiertas
    highgui::destroy_all_windows()?;

    Ok(())
}
```

## Deducción automática de canales

En la instrucción:

```rust
 imgproc::cvt_color(
    &imagen_color,
    &mut imagen_grises,
    imgproc::COLOR_BGR2GRAY,
    0,
)?;
```

-  Deducción automática (0): Pasando un 0 como último parámetro le indicamos a OpenCV que calcule automáticamente cuántos canales necesita la matriz de salida basándose en el código de conversión elegido: COLOR_BGR2GRAY necesita 1 canal de salida.
-  Valor explícito (1, 3, 4): Solo se usa en casos muy concretos donde un mismo código permite varias salidas (por ejemplo, convertir de Bayer a RGB con 3 canales o RGBA con 4 canales). Si pasaras un número incompatible con la conversión (como 3 en COLOR_BGR2GRAY), OpenCV lanzaría un error en tiempo de ejecución.

## ¿Cómo funciona la conversión y el guardado?

### La fórmula de luminancia (`COLOR_BGR2GRAY`)
Convertir una imagen a escala de grises no consiste en calcular un promedio simple de los tres canales $(R + G + B) / 3$, ya que el ojo humano no percibe todos los colores con la misma intensidad: somos mucho más sensibles al verde y bastante menos sensibles al azul.

Para respetar la percepción visual humana, OpenCV utiliza la recomendación estándar **ITU-R BT.601** (luminancia ponderada), calculando el valor de cada píxel gris $Y$ mediante la siguiente ecuación lineal:

$$Y = 0.299 \cdot R + 0.587 \cdot G + 0.114 \cdot B$$

* **Canal Verde ($G$):** Aporta el **58.7 %** del brillo final.
* **Canal Rojo ($R$):** Aporta el **29.9 %** del brillo final.
* **Canal Azul ($B$):** Aporta solo el **11.4 %** del brillo final.

Al aplicar `imgproc::cvt_color`, la matriz pasa de tener **3 canales** (`CV_8UC3`, 24 bits por píxel) a tener **1 único canal** (`CV_8UC1`, 8 bits por píxel con valores entre `0` y `255`), reduciendo a un tercio su peso en memoria.

### Guardado en disco con `imgcodecs::imwrite`
La función `imgcodecs::imwrite` serializa una matriz `Mat` y la escribe en el sistema de archivos deduciendo automáticamente el formato a partir de la extensión del nombre de archivo (`.jpeg`, `.png`, `.bmp`, etc.):

* **Primer parámetro (`"lena_grises.jpeg"`):** Ruta y nombre del archivo de salida.
* **Segundo parámetro (`&imagen_grises`):** Referencia a la matriz que contiene los datos de la imagen.
* **Tercer parámetro (`&Vector::new()`):** Vector de parámetros de codificación (`opencv::core::Vector<i32>`). Al pasarlo vacío, OpenCV aplica la calidad por defecto (95 sobre 100 en el caso de JPEG).

## Compilación y ejecución

Asegúrate de tener `lena.jpeg` dentro de la carpeta `cambiar_a_grises/` y ejecuta el proyecto con Cargo:

```bash
cargo run
```
### Resultado

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../../imagenes/lenas.png" alt="Ventana egui" width="540" style="mix-blend-mode: lighten;">
</div>

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/cambiar_a_grises" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Transformando los colores en grises</a>
