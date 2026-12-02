# Primer proyecto práctico: Captura de webcam en tiempo real

<!-- toc -->

Antes de profundizar en el recorrido píxel a píxel de matrices y en la aplicación de filtros convolucionales, vamos a construir un proyecto base que verifique que nuestro entorno Rust + OpenCV funciona correctamente, abra la cámara web del ordenador y muestre el vídeo en directo.

## Requisitos previos del sistema (Ubuntu)
Asegúrate de tener instaladas las librerías de desarrollo de OpenCV y `clang` (necesario para que Cargo genere los enlaces FFI durante la compilación):

```bash
sudo apt update
sudo apt install libopencv-dev clang libclang-dev
```

## Creación y estructura del proyecto

Crea un proyecto nuevo con Cargo y configura la estructura de archivos:

```bash
cargo new hola_opencv
cd hola_opencv
mkdir -p .cargo
```

El proyecto quedará organizado de la siguiente manera:

```text
hola_opencv/
├── Cargo.toml
├── .cargo/
│   └── config.toml    <-- Variables de entorno para compatibilidad gráfica en Ubuntu
└── src/
    └── main.rs        <-- Código de captura y visualización de vídeo
```

### Archivo `Cargo.toml`

Configura el manifiesto del proyecto con la dependencia `opencv`:

```toml
[package]
name = "hola_opencv"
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
# Fuerza a Qt a usar XWayland si Wayland nativo da problemas con highgui::imshow
QT_QPA_PLATFORM = "xcb"
```

### Código fuente (`src/main.rs`)

Escribe el programa principal que abre la cámara `0` (cero) del sistema, crea una ventana limpia sin barras de herramientas extra (`WINDOW_GUI_NORMAL`) y entra en un bucle de lectura continua hasta que pulses la tecla **`q`** (código ASCII `113`):

```rust,ignore
use opencv::{
    highgui,    // Para crear ventanas y manejar eventos de teclado/ratón
    videoio,    // Para el control de cámaras y archivos de vídeo
    prelude::*, // Trae los rasgos necesarios (traits) como MatTraitConst
    Result,
};

fn main() -> Result<()> {
    // Imprime la versión usando la función oficial de OpenCV
    println!("Versión de OpenCV en uso: {}", opencv::core::get_version_string()?);
    println!("Abriendo la webcam del ordenador...");

    // 1. Inicializar la cámara por defecto (ID 0 suele ser la webcam integrada)
    // Usamos el backend por defecto (CAP_ANY)
    let mut camara = videoio::VideoCapture::new(0, videoio::CAP_ANY)?;
    
    // Comprobar si el sistema operativo dio permiso y abrió la cámara
    if !videoio::VideoCapture::is_opened(&camara)? {
        panic!("¡No se pudo abrir la webcam del ordenador!");
    }

    // 2. Crear la ventana donde mostraremos la imagen
    // WINDOW_GUI_NORMAL oculta las barras de herramientas superiores/inferiores de Qt
    // WINDOW_NORMAL permite Redimensionamiento libre y Escalado automático de la ventana
    // WINDOW_AUTOSIZE ajustaría la ventana automáticamente al tamaño exacto de la imagen y 
    // bloquea sus bordes para que no puedas estirarla ni encogerla.
    let nombre_ventana = "Webcam Halcon68 - Rust + OpenCV";
    highgui::named_window(
        nombre_ventana,
        highgui::WINDOW_NORMAL | highgui::WINDOW_GUI_NORMAL,
    )?;

    // 3. Mat es la estructura matriz donde se almacena cada fotograma (Frame)
    let mut frame = Mat::default();

    println!("Bucle de captura iniciado. Presiona 'q' en la ventana para salir.");

    loop {
        // Capturar el fotograma actual de la webcam y meterlo en la matriz
        camara.read(&mut frame)?;

        // Si por algún motivo el frame está vacío, saltamos este ciclo
        if frame.size()?.width > 0 {
            // Mostrar la imagen en la ventana creada
            highgui::imshow(nombre_ventana, &frame)?;
        }

        // Esperar 10 milisegundos a que se pulse una tecla. 
        // 113 es el código ASCII de la letra 'q'
        let tecla = highgui::wait_key(10)?;
        if tecla == 113 {
            break;
        }
    }

    // Al salir del bucle, Rust destruye las variables de forma segura
    highgui::destroy_all_windows()?;
    println!("Sistema de visión cerrado correctamente.");
    Ok(())
}
```

### Ejecución

Lanza el programa desde la raíz de `hola_opencv`:

```bash
cargo run
```

*(Nota: la primera compilación tardará unos instantes mientras el crate `opencv` genera y compila los enlaces FFI contra las cabeceras C++ del sistema. Las siguientes compilaciones serán muy rápidas).*

## Explicación

### Anatomía de la ventana y el bucle: `named_window` y `wait_key`

Al leer por primera vez el código anterior, dos líneas suelen llamar especialmente la atención: la combinación de opciones en `named_window` y esa pausa de `10` milisegundos dentro del bucle. Veamos qué ocurre exactamente bajo el capó.

#### 1. ¿Son obligatorios los dos flags en `named_window`?

```rust
highgui::named_window(
    nombre_ventana,
    highgui::WINDOW_NORMAL | highgui::WINDOW_GUI_NORMAL,
)?;
```

**No es obligatorio poner ambos**, pero cada uno controla un aspecto independiente de la ventana mediante el operador OR a nivel de bits (`|`):

* **`WINDOW_NORMAL` (Tamaño):** Permite al usuario estirar o encoger la ventana arrastrando sus bordes con el ratón. Si no lo pones, OpenCV usa `WINDOW_AUTOSIZE`, que fija la ventana al tamaño exacto de la imagen en píxeles e impide redimensionarla.
* **`WINDOW_GUI_NORMAL` (Interfaz):** Solicita una ventana limpia. En sistemas donde OpenCV usa Qt (como Ubuntu), el valor por defecto añade una barra superior con botones de zoom y guardado; este flag la oculta.

Si quieres una ventana limpia pero de tamaño fijo, basta con usar únicamente `highgui::WINDOW_GUI_NORMAL`.

---

#### 2. ¿Cómo se reparten los tiempos en `highgui::wait_key(10)`?

Efectivamente, **esa llamada se ejecuta en cada iteración del bucle (una vez por cada fotograma)**. Sin embargo, el nombre `wait_key` es algo engañoso porque no es una simple pausa ciega: **es el motor que repinta la ventana y escucha al sistema operativo**.

Cuando llamas a `highgui::imshow(...)`, OpenCV **no dibuja la imagen en ese instante**; simplemente deja la matriz preparada en memoria. Es al llegar a `wait_key(10)` cuando se desencadena esta secuencia exacta dentro de cada vuelta del `loop`:

```text
Iteración del bucle (1 fotograma):
┌───────────────────┬──────────────────────────────────────────────────────────┐
│  1. Renderizado   │  2. Ventana de escucha (hasta 10 ms)                     │
│  (unos pocos ms)  │  - Vigila el teclado                                     │
│  Dibuja el frame  │  - Atiende eventos del ratón (mover/redimensionar)       │
│  en pantalla      │  - Si pulsas una tecla en el ms 3 -> sale al instante    │
└───────────────────┴──────────────────────────────────────────────────────────┘
```

1. **Primero despacha los eventos gráficos pendientes (renderizado):** Nada más entrar en `wait_key`, OpenCV entrega el control al sistema de ventanas (X11/Wayland/Qt) para que **dibuje realmente el fotograma en pantalla** y procese si has movido o redimensionado la ventana. *(Si eliminaras `wait_key` del bucle, la ventana se quedaría gris o congelada y jamás verías el vídeo).*
2. **Después espera *hasta* 10 ms escuchando el teclado:** Durante el tiempo restante, el hilo se queda en reposo vigilando si pulsas alguna tecla:
   * **Si no pulsas nada:** Agota los 10 ms, devuelve `-1` y el bucle pasa inmediatamente a capturar el siguiente fotograma de la cámara.
   * **Si pulsas una tecla antes de tiempo (por ejemplo, en el milisegundo 3):** No espera a terminar los 10 ms; `wait_key` despierta al instante y devuelve su código ASCII (`113` para `'q'`).

#### ¿Qué pasaría si pusiéramos `highgui::wait_key(1000)`?

Si cambias `10` por `1000` (1 segundo):
1. El programa **dibujará el fotograma actual inmediatamente** en pantalla (en el milisegundo 0).
2. A continuación, se quedará esperando **hasta 1 segundo entero** antes de volver a leer la webcam.
3. Si no tocas el teclado, verás el vídeo a **1 fotograma por segundo (1 FPS)**, como una presentación de diapositivas.
4. Si pulsas una tecla a los 200 ms, saldrá de la espera en ese mismo instante sin completar el segundo.

> **Consejo práctico:** En vídeo en tiempo real usamos valores pequeños (`1` a `15` ms) para dejar respirar a la CPU sin frenar los FPS de la cámara. En cambio, cuando mostramos una **fotografía estática**, usamos `highgui::wait_key(0)`, que significa *"dibuja la imagen y espera indefinidamente hasta que el usuario pulse cualquier tecla"*.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/hola_opencv" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Captura de webcam en tiempo real</a>

