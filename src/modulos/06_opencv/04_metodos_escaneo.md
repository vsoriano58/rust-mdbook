# Tercer proyecto práctico: Métodos de escaneo de imágenes en OpenCV

<!-- toc -->

Hasta ahora hemos utilizado funciones de alto nivel de OpenCV como `cvt_color` para transformar imágenes completas de una sola llamada. Sin embargo, cuando necesitas **diseñar tus propios filtros personalizados**, aplicar **umbrales complejos**, realizar **ajustes de brillo/contraste a medida** o implementar **algoritmos de visión artificial desde cero**, es imprescindible recorrer y manipular la matriz `Mat` píxel a píxel.

## ¿Por qué es tan importante dominar el escaneo a bajo nivel?

El acceso a los píxeles de una imagen es el cuello de botella más habitual en el procesamiento de visión por computador:

* **Volumen masivo de datos:** Una simple imagen Full HD (1920 × 1080) en color BGR contiene más de **6.2 millones de subpíxeles** (1920 × 1080 × 3). Si trabajas con vídeo a 60 FPS, tu código debe recorrer más de **373 millones de valores por segundo**.
* **Control total sobre el algoritmo:** Las funciones predefinidas de OpenCV cubren operaciones estándar, pero acceder directamente a la memoria de la matriz te permite inventar operadores matemáticos propios o modificar canales de forma selectiva.
* **Equilibrio entre seguridad y rendimiento:** Rust te permite elegir entre garantizar que nunca te saldrás de los límites de memoria (*bounds checking*) o exprimir hasta el último ciclo de CPU accediendo directamente a punteros crudos (`unsafe`), igualando la velocidad de C++.

## Requisitos previos del sistema (Ubuntu)
Asegúrate de tener instaladas las librerías de desarrollo de OpenCV y `clang` (necesario para que Cargo genere los enlaces FFI durante la compilación):

```bash
sudo apt update
sudo apt install libopencv-dev clang libclang-dev
```

## Creación y estructura del proyecto

Crea un proyecto nuevo con Cargo, configura la estructura de carpetas y coloca la imagen `lena.jpeg` en la raíz del proyecto:

```bash
cargo new metodos_escaneo
cd metodos_escaneo
mkdir -p .cargo
touch src/mas_seguro.rs src/tipico_rust.rs src/mas_rapido.rs
```

El proyecto quedará organizado exactamente de la siguiente manera:

```text
metodos_escaneo/
├── .cargo/
│   └── config.toml    <-- Variables de entorno para compatibilidad gráfica en Ubuntu
├── src/
│   ├── main.rs        <-- Menú interactivo para elegir y lanzar cada módulo
│   ├── mas_rapido.rs  <-- Escaneo de máximo rendimiento mediante punteros crudos (unsafe)
│   ├── mas_seguro.rs  <-- Escaneo con comprobación estricta de límites (at_2d / at_2d_mut)
│   └── tipico_rust.rs <-- Escaneo idiomático mediante iteradores y slices seguros
├── Cargo.toml
└── lena.jpeg           <-- Imagen de entrada en color
```

### Archivo `Cargo.toml`

Configura el manifiesto del proyecto con la dependencia `opencv`:

```toml
[package]
name = "metodos_escaneo"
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

## Código del proyecto

### 1. Archivo `src/main.rs` (Menú principal)

Este archivo actúa como punto de entrada y permite ejecutar cualquiera de los tres enfoques desde la terminal sin tener que comentar o descomentar código:

```rust,ignore
mod mas_seguro;
mod tipico_rust;
mod mas_rapido;

use opencv::Result;
use std::io::{self, Write}; // Para leer del teclado y limpiar el buffer de pantalla

fn main() -> Result<()> {
    println!("====================================================");
    println!("          MÉTODOS DE ESCANEO EN OPENCV              ");
    println!("====================================================");
    println!("1 -> Ejecutar Método Más Seguro");
    println!("2 -> Ejecutar Método Típico de Rust");
    println!("3 -> Ejecutar Método Más Rápido (Unsafe)");
    println!("====================================================");
    print!("Selecciona una opción (1-3): ");
    
    // Obligamos a la consola a mostrar el texto del "print!" inmediatamente
    io::stdout().flush().unwrap();

    // Leemos la entrada del usuario
    let mut opcion = String::new();
    io::stdin().read_line(&mut opcion).unwrap();

    // Usamos match para decidir qué módulo ejecutar sin comentar nada
    match opcion.trim() {
        "1" => {
            println!("\n[INFO] Iniciando método MÁS SEGURO...\n");
            mas_seguro::main()?;
        }
        "2" => {
            println!("\n[INFO] Iniciando método TÍPICO DE RUST...\n");
            tipico_rust::main()?;
        }
        "3" => {
            println!("\n[INFO] Iniciando método MÁS RÁPIDO (UNSAFE)...\n");
            mas_rapido::main()?;
        }
        _ => {
            println!("\n[ERROR] Opción no válida. Por favor, ejecuta de nuevo.");
        }
    }

    Ok(())
}
```

### 2. Archivo `src/mas_seguro.rs` (Método más seguro)

Este enfoque utiliza los métodos de acceso indexado de OpenCV (`at_2d` para lectura y `at_2d_mut` para escritura) indicando las coordenadas `(fila, columna)` de cada píxel.

* **Ventaja:** Realiza comprobaciones de límites (*bounds checking*) y de tipo de dato en cada acceso. Si intentas leer fuera de la matriz o equivocas el tipo de canal (`Vec3b` vs `u8`), el programa detiene la ejecución de forma controlada en lugar de corromper memoria.
* **Desventaja:** Es el más lento de los tres, ya que calcula el desplazamiento de memoria y verifica los bordes millones de veces por imagen. Ideal para prototipado rápido o imágenes pequeñas.

```rust,ignore
/*
    El método más seguro
    Equivalente al .at<T>() de C++
    Muestra lena.jpeg en Grises
*/
use opencv::{
    core::{Mat, Vec3b}, // Vec3b representa un píxel de 3 bytes (B, G, R)
    highgui,
    imgcodecs, // Módulo para leer y guardar archivos de imagen en disco
    prelude::*,
    Result,
};

// Ponemos 'pub' para que el main pueda ver la función
pub fn procesar(img_color: &Mat, img_gris: &mut Mat, filas: i32, columnas: i32) -> Result<()> {
    for y in 0..filas {
        for x in 0..columnas {
            let pixel_bgr: Vec3b = *img_color.at_2d::<Vec3b>(y, x)?;
            let luminosidad = (0.299 * pixel_bgr[2] as f32) + (0.587 * pixel_bgr[1] as f32) + (0.114 * pixel_bgr[0] as f32);
            *img_gris.at_2d_mut::<u8>(y, x)? = luminosidad as u8;
        }
    }
    Ok(())
}

pub fn main()-> Result<()> {

    let img_color = imgcodecs::imread("lena.jpeg", imgcodecs::IMREAD_COLOR)?;
    let dimensiones = img_color.size()?;
    let filas = dimensiones.height;
    let columnas = dimensiones.width;
    let mut img_gris = Mat::new_rows_cols_with_default(filas, columnas, opencv::core::CV_8UC1, opencv::core::Scalar::all(0.0))?;

    // Ejecutamos la función
    // ============================
    procesar(&img_color, &mut img_gris, filas, columnas)?;

    // Mostrar resultados
    // ==================
    highgui::named_window("Resultado", highgui::WINDOW_AUTOSIZE)?;
    highgui::imshow("Resultado", &img_gris)?;
    
    loop {
        if highgui::wait_key(0)? == 113 { break; }
    }
    highgui::destroy_all_windows()?;
    
    Ok(())
}
```

### 3. Archivo `src/tipico_rust.rs` (Método típico de Rust)

Este enfoque extrae los datos subyacentes de la imagen como un *slice* continuo de Rust (`data_bytes` / `data_bytes_mut`) o fila a fila (`at_row_mut`) y los procesa mediante **iteradores** (`iter_mut()`, `chunks_exact_mut(3)`, etc.).

* **Ventaja:** Combina **seguridad total de memoria** con una **velocidad cercana al máximo teórico**. Al trabajar con *slices* e iteradores, el compilador de Rust elimina las comprobaciones de límites redundantes dentro del bucle y aplica auto-vectorización SIMD. Es el enfoque recomendado en producción.
* **Desventaja:** Pierdes la noción directa de coordenadas $(x, y)$ si recorres toda la imagen como un único bloque lineal, salvo que iteres fila por fila.

```rust,ignore
/*
    El método típico de Rust (a lo Rust)
    Seguro, Rápido e Idiomático
    Muestra lena.jpeg en Color y BN
*/
use opencv::{
    core::{Mat, Vec3b, Size}, // Vec3b representa un píxel de 3 bytes (B, G, R)
    highgui,
    imgcodecs, // Módulo para leer y guardar archivos de imagen en disco
    prelude::*,
    Result,
};

// Ponemos 'pub' para que el main pueda ver la función
pub fn procesar(img_color: &Mat, img_gris: &mut Mat, filas: i32, columnas: i32) -> Result<()> {
    // 3. OBTENER LOS SLICES NATIVOS DE MEMORIA
    // data_color será un &[u8] con tamaño (filas * columnas * 3)
    {
        let data_color: &[u8] = img_color.data_bytes()?;
        
        // data_gris será un &mut [u8] con tamaño (filas * columnas * 1)
        let data_gris: &mut [u8] = img_gris.data_bytes_mut()?;
    
        // 4. EL BUCLE "A LO RUST" usando Iteradores y Chunks (Trozos)
        // .chunks(3) agrupa el array de bytes de 3 en 3 automáticamente. Cada trozo es [B, G, R]
        // .zip vincula cada trozo de color con una celda mutable del array de grises
        for (pixel_bgr, pixel_gris) in data_color.chunks(3).zip(data_gris.iter_mut()) {
            let azul = pixel_bgr[0] as f32;
            let verde = pixel_bgr[1] as f32;
            let rojo = pixel_bgr[2] as f32;

             // Aplicamos la fórmula de luminancia directamente
            let luminosidad = (0.299 * rojo) + (0.587 * verde) + (0.114 * azul);
            
            // Modificamos el byte de destino a través de la referencia del iterador
            *pixel_gris = luminosidad as u8;
        }
    }  

   

    // 5. Mostrar pantallas y esperar cierre con 'q'
    let ventana_original = "Lena Color (Slices)";
    let ventana_resultado = "Lena Gris (Iteradores Rust)";
    
    highgui::named_window(ventana_original, highgui::WINDOW_AUTOSIZE)?;
    highgui::named_window(ventana_resultado, highgui::WINDOW_AUTOSIZE)?;

    highgui::imshow(ventana_original, &img_color)?;
    highgui::imshow(ventana_resultado, img_gris)?;

    println!("Presiona 'q' en la ventana para salir.");
    loop {
        if highgui::wait_key(0)? == 113 {
            break;
        }
    }

    highgui::destroy_all_windows()?;


    Ok(())
}

pub fn main()-> Result<()> {

    let img_color = imgcodecs::imread("lena.jpeg", imgcodecs::IMREAD_COLOR)?;
    let dimensiones = img_color.size()?;
    let filas = dimensiones.height;
    let columnas = dimensiones.width;
    let mut img_gris = Mat::new_rows_cols_with_default(filas, columnas, opencv::core::CV_8UC1, opencv::core::Scalar::all(0.0))?;

    // Ejecutamos la función
    // ============================
    procesar(&img_color, &mut img_gris, filas, columnas)?;
    
    Ok(())
}
```

### 4. Archivo `src/mas_rapido.rs` (Método más rápido - `unsafe`)

Este enfoque replica el estilo clásico de C/C++ en OpenCV: obtiene un puntero crudo al inicio de cada fila (`ptr` / `ptr_mut`) y avanza por la memoria mediante aritmética de punteros dentro de un bloque `unsafe`.

* **Ventaja:** Elimina absolutamente cualquier sobrecarga de abstracción o comprobación en tiempo de ejecución. Ofrece el control más bajo posible sobre la caché del procesador y el alineamiento (*step*) de cada fila.
* **Desventaja:** Desactiva las garantías del *borrow checker* y de límites de memoria de Rust. Un error en el cálculo de índices provocará un fallo de segmentación (*Segmentation Fault*) o corrupción silenciosa de datos.

```rust,ignore
/*
    El método de Punteros Directos
    Ultra rápido, requiere unsafe
    Muestra lena.jpeg en Color y BN
*/
use opencv::{
    core::{Mat}, // Vec3b representa un píxel de 3 bytes (B, G, R)
    highgui,
    imgcodecs, // Módulo para leer y guardar archivos de imagen en disco
    prelude::*,
    Result,
};

// Ponemos 'pub' para que el main pueda ver la función
pub fn procesar(img_color: &Mat, img_gris: &mut Mat, filas: i32, columnas: i32) -> Result<()> {
    // 3. BUCLE DE ESCANEO UTILIZANDO PUNTEROS CRUDOS
    for y in 0..filas {
        // Obtenemos los punteros al inicio de la fila 'y' para ambas matrices
        // .ptr(y) nos devuelve un puntero nativo de C++ administrado por Rust
        let ptr_color_fila = img_color.ptr(y)?;
        let ptr_gris_fila = img_gris.ptr_mut(y)?;

        // Como vamos a operar directamente desreferenciando memoria, abrimos el bloque unsafe
        unsafe {
            for x in 0..columnas {
                // En la imagen a color, cada píxel ocupa 3 bytes correlativos (B, G, R)
                // Calculamos el desplazamiento (offset) en la memoria multiplicando x * 3
                let offset_color = (x * 3) as isize;

                // Leemos los tres bytes contiguos usando aritmética de punteros (.add)
                let azul = *ptr_color_fila.add(offset_color as usize) as f32;
                let verde = *ptr_color_fila.add((offset_color + 1) as usize) as f32;
                let rojo = *ptr_color_fila.add((offset_color + 2) as usize ) as f32;

                // Aplicamos la fórmula matemática de luminancia estándar
                let luminosidad = (0.299 * rojo) + (0.587 * verde) + (0.114 * azul);

                // En la imagen gris, cada píxel ocupa 1 solo byte. El offset es simplemente 'x'
                let offset_gris = x as isize;

                // Escribimos directamente en la dirección de memoria apuntada
                *ptr_gris_fila.add(offset_gris as usize) = luminosidad as u8;
            }
        }
    }  

   

    // 5. Mostrar pantallas y esperar cierre con 'q'
    let ventana_original = "Lena Color (Slices)";
    let ventana_resultado = "Lena Gris (Iteradores Rust)";
    
    highgui::named_window(ventana_original, highgui::WINDOW_AUTOSIZE)?;
    highgui::named_window(ventana_resultado, highgui::WINDOW_AUTOSIZE)?;

    highgui::imshow(ventana_original, &img_color)?;
    highgui::imshow(ventana_resultado, img_gris)?;

    println!("Presiona 'q' en la ventana para salir.");
    loop {
        if highgui::wait_key(0)? == 113 {
            break;
        }
    }

    highgui::destroy_all_windows()?;


    Ok(())
}

pub fn main()-> Result<()> {

    let img_color = imgcodecs::imread("lena.jpeg", imgcodecs::IMREAD_COLOR)?;
    if img_color.empty() {
        panic!("¡Error! No se encontró el archivo 'lena.jpeg' en el directorio actual.");
    }
    let dimensiones = img_color.size()?;
    let filas = dimensiones.height;
    let columnas = dimensiones.width;
    let mut img_gris = Mat::new_rows_cols_with_default(filas, columnas, opencv::core::CV_8UC1, opencv::core::Scalar::all(0.0))?;

    // Ejecutamos la función
    // ============================
    procesar(&img_color, &mut img_gris, filas, columnas)?;
    
    Ok(())
}
```

## Compilación y ejecución

Asegúrate de tener `lena.jpeg` dentro de la carpeta `metodos_escaneo/` y ejecuta el proyecto en modo *release* (fundamental para apreciar las diferencias reales de velocidad entre los tres métodos):

```bash
cargo run --release
```

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/metodos_escaneo" style="color: white; text-decoration: none;">⬇️ Descargar proyecto:  Métodos de escaneo de imágenes en OpenCV</a>

