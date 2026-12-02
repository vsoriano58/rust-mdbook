# Fundamentos de OpenCV en Rust: La estructura `Mat` y tipos básicos

<!-- toc -->

Antes de manipular imágenes píxel a píxel o aplicar filtros, es fundamental comprender cómo representa OpenCV una imagen en memoria. El corazón de toda la biblioteca es la estructura **`Mat`** (*Matrix*), un contenedor multidimensional que almacena tanto una **cabecera** (dimensiones, tipo de dato, número de canales, puntero) como el **bloque de datos** con los valores de los píxeles.

En este capítulo construiremos un proyecto de laboratorio llamado `fundamentos_mat` para practicar la creación, clonación, recorte (ROI) y especificación de colores en Rust.

## Creación y estructura del proyecto

```bash
cargo new fundamentos_mat
cd fundamentos_mat
```

### Archivo `Cargo.toml`

```toml
[package]
name = "fundamentos_mat"
version = "0.1.0"
edition = "2024"

[dependencies]
opencv = "0.93"
```

---

## Anatomía de los tipos en OpenCV (`CV_8UC3`)

Cuando creas una matriz desde cero, debes indicar qué tipo de dato almacena cada píxel y cuántos canales tiene. OpenCV utiliza una nomenclatura estándar muy compacta:

\\[
    \\text{CV\_C}
\\]


Por ejemplo, **`CV_8UC3`** significa:
* **`CV_`**: Prefijo de OpenCV.
* **`8U`**: Entero sin signo de 8 bits (`u8` en Rust), con valores entre **`0` y `255`**.
* **`C3`**: **3 canales** por píxel (en Rust cada píxel se representa con el tipo `Vec3b`, equivalente a `[u8; 3]`).

| Constante | Tipo en Rust por píxel | Canales | Uso habitual |
| :--- | :--- | :---: | :--- |
| **`CV_8UC1`** | `u8` | 1 | Imágenes en escala de grises o máscaras binarias. |
| **`CV_8UC3`** | `Vec3b` (`[u8; 3]`) | 3 | Imágenes en color estándar (**BGR**). |
| **`CV_8UC4`** | `Vec4b` (`[u8; 4]`) | 4 | Imágenes en color con canal Alfa (transparencia). |
| **`CV_32F`** | `f32` | 1 | Cálculos matemáticos en coma flotante (filtros, gradientes). |
| **`CV_64F`** | `f64` | 1 | Matrices de alta precisión (álgebra lineal, calibración). |

---

## Cómo se especifica un color: `Scalar` y el orden BGR

En OpenCV, los colores se definen mediante la estructura **`Scalar::new(v0, v1, v2, v3)`** (un vector de 4 valores `f64`).

> **Regla de oro:** OpenCV **no usa RGB**, sino **BGR** (*Blue, Green, Red*). El primer número es siempre el canal Azul.

* **Azul puro:** `Scalar::new(255.0, 0.0, 0.0, 0.0)`
* **Verde puro:** `Scalar::new(0.0, 255.0, 0.0, 0.0)`
* **Rojo puro:** `Scalar::new(0.0, 0.0, 255.0, 0.0)`
* **Blanco:** `Scalar::new(255.0, 255.0, 255.0, 0.0)`
* **Negro / Escala de grises:** `Scalar::all(0.0)` o `Scalar::new(128.0, 0.0, 0.0, 0.0)` (en matrices de 1 canal solo se usa el primer valor).

---

## Código práctico: `src/main.rs`

A diferencia de C++, en Rust no existe la sobrecarga del operador `=`. Además, aprovecharemos el ***shadowing*** (sombreado de variables con `let`) para ir reutilizando nombres de variables limpiamente a medida que transformamos matrices.

Copia el siguiente código en `src/main.rs` y ejecútalo con `cargo run`:

```rust,ignore
use opencv::{
    core::{self, Mat, Point2f, Point3f, Range, Rect, Scalar, Vec3b, Vector},
    prelude::*,
    Result,
};

fn main() -> Result<()> {
    // =========================================================================
    // 1. CREACIÓN EXPLÍCITA DE MATRICES Y COLORES (Scalar)
    // =========================================================================
    // Creamos una matriz pequeña de 2x2 píxeles, 3 canales (BGR), rellena de ROJO puro
    let m = Mat::new_rows_cols_with_default(
        2,
        2,
        core::CV_8UC3,
        Scalar::new(0.0, 0.0, 255.0, 0.0), // B=0, G=0, R=255
    )?;
    println!("Matriz 2x2 roja:\n{:?}\n", m);

    // Aplicamos SHADOWING sobre 'm' para redimensionarla (4x4, 2 canales) y rellenarla de 255
    let mut m = Mat::new_rows_cols_with_default(4, 4, core::CV_8UC2, Scalar::all(0.0))?;
    m.set_to(&Scalar::new(255.0, 255.0, 0.0, 0.0), &core::no_array())?;
    println!("Matriz 'm' sombreada (4x4, 2 canales):\n{:?}\n", m);

    // =========================================================================
    // 2. INICIALIZADORES TIPO MATLAB (zeros, ones, eye)
    // =========================================================================
    // .to_mat()? materializa la expresión matricial en un objeto Mat real
    let identidad = Mat::eye(4, 4, core::CV_64F)?.to_mat()?;
    let unos = Mat::ones(2, 2, core::CV_32F)?.to_mat()?;
    let ceros = Mat::zeros(3, 3, core::CV_8UC1)?.to_mat()?;

    println!("Identidad 4x4: {:?}", identidad);
    println!("Unos 2x2: {:?}", unos);
    println!("Ceros 3x3: {:?}\n", ceros);

    // =========================================================================
    // 3. MATRICES PEQUEÑAS CON VALORES CONCRETOS (Kernels / Filtros)
    // =========================================================================
    // Muy útil para definir máscaras de convolución manualmente (ej. filtro de enfoque)
    let datos_kernel: [f64; 9] = [
         0.0, -1.0,  0.0,
        -1.0,  5.0, -1.0,
         0.0, -1.0,  0.0,
    ];
    // Creamos un Mat 1D desde el slice y le damos forma de 3x3 con reshape()
    let kernel = Mat::from_slice(&datos_kernel)?;
    let kernel = kernel.reshape(1, 3)?; // Shadowing: 1 canal, 3 filas
    println!("Kernel 3x3:\n{:?}\n", kernel);

    // =========================================================================
    // 4. COPIA SUPERFICIAL vs. COPIA PROFUNDA (Memoria compartida)
    // =========================================================================
    // Creamos una imagen negra de 100x100 en color
    let mut imagen = Mat::new_rows_cols_with_default(100, 100, core::CV_8UC3, Scalar::all(0.0))?;

    // COPIA SUPERFICIAL (clone): Crea una nueva cabecera que apunta a LOS MISMOS píxeles.
    // Es instantánea (O(1)), pero modificar una modifica la otra.
    let mut alias_imagen = imagen.clone();
    alias_imagen.set_to(&Scalar::new(255.0, 0.0, 0.0, 0.0), &core::no_array())?; // Pintamos de azul

    // Verificamos que 'imagen' también cambió a azul (B=255, G=0, R=0)
    let pixel_verificacion = *imagen.at_2d::<Vec3b>(0, 0)?;
    println!("Píxel (0,0) tras modificar copia superficial: {:?}", pixel_verificacion);

    // COPIA PROFUNDA (try_clone): Duplica tanto la cabecera como todos los píxeles en memoria.
    let mut copia_independiente = imagen.try_clone()?;
    copia_independiente.set_to(&Scalar::new(0.0, 255.0, 0.0, 0.0), &core::no_array())?; // Verde

    println!(
        "Original sigue azul: {:?} | Copia independiente es verde: {:?}\n",
        imagen.at_2d::<Vec3b>(0, 0)?,
        copia_independiente.at_2d::<Vec3b>(0, 0)?
    );

    // =========================================================================
    // 5. REGIONES DE INTERÉS (ROI - Region of Interest)
    // =========================================================================
    // Un ROI recorta una sub-ventana SIN copiar memoria. Si pintas en el ROI,
    // estás pintando directamente dentro de la imagen original.
    let rectangulo = Rect::new(10, 10, 50, 50); // x=10, y=10, ancho=50, alto=50
    let mut roi_rect = Mat::roi_mut(&mut imagen, rectangulo)?;
    roi_rect.set_to(&Scalar::new(0.0, 0.0, 255.0, 0.0), &core::no_array())?; // Cuadrado rojo dentro

    // También podemos crear un ROI usando rangos de filas y columnas
    let roi_rangos = Mat::rowscols(&imagen, &Range::all()?, &Range::new(1, 3)?)?;
    println!("Dimensiones del ROI por rangos: {:?}\n", roi_rangos.size()?);

    // =========================================================================
    // 6. MATRICES CON VALORES ALEATORIOS (randu)
    // =========================================================================
    let mut aleatoria = Mat::new_rows_cols_with_default(3, 2, core::CV_8UC3, Scalar::all(0.0))?;
    core::randu(&mut aleatoria, &Scalar::all(0.0), &Scalar::all(255.0))?;
    println!("Matriz aleatoria 3x2:\n{:?}\n", aleatoria);

    // =========================================================================
    // 7. PUNTOS 2D, 3D Y CONVERSIÓN DE VECTORES DE RUST
    // =========================================================================
    let p2d = Point2f::new(5.0, 1.0);
    let p3d = Point3f::new(2.0, 6.0, 7.0);
    println!("Punto 2D: (x={}, y={}) | Punto 3D: {:?}", p2d.x, p2d.y, p3d);

    // Convertir un Vec<f32> estándar de Rust a una matriz Mat de 1 columna
    let vec_rust: Vec<f32> = vec![std::f32::consts::PI, 2.0, 3.01];
    let mat_desde_vec = Mat::from_slice(&vec_rust)?;
    println!("Vec<f32> convertido a Mat: {:?}", mat_desde_vec.size()?);

    // Vector de puntos 2D usando la colección nativa de OpenCV (Vector<Point2f>)
    let mut lista_puntos: Vector<Point2f> = Vector::new();
    for i in 0..5 {
        lista_puntos.push(Point2f::new((i * 5) as f32, (i % 7) as f32));
    }
    println!("Vector<Point2f> de OpenCV: {:?}", lista_puntos);

    Ok(())
}
```

## Diferencias clave entre C++ y Rust a recordar

1. **Cuidado con `.clone()` vs `.try_clone()`:**
   * En Rust, `a.clone()` en un `Mat` hace una **copia superficial** (comparte los píxeles, igual que `Mat B(A);` en C++).
   * Si quieres una **copia profunda independiente** (igual que `A.clone()` en C++), debes usar **`a.try_clone()?`**.
2. **Inspección de valores en consola:**
   * En C++ puedes hacer `cout << M` para imprimir todos los números de una matriz pequeña. En Rust, `println!("{:?}", m)` solo imprime los metadatos de la cabecera (`Mat { type: "CV_8UC3", rows: 2, cols: 2, ... }`). Para ver los valores numéricos de matrices pequeñas puedes usar `m.data_typed::<f64>()?` o `m.at_2d::<Vec3b>(fila, col)?`.
3. **Interoperabilidad con `Vec<T>`:**
   * Cuando una función de OpenCV pide un array dinámico de entrada/salida (como contornos o listas de puntos), se utiliza `opencv::core::Vector<T>` en lugar del `std::vec::Vec<T>` estándar.


### Observaciones


**1. ¿Qué significa `&core::no_array()`?**

`&core::no_array()` es el equivalente en Rust al `cv::noArray()` de C++, y sirve para indicar que no vas a pasar ninguna máscara opcional a la función.

-  Por qué existe: La función `set_to` de OpenCV acepta dos parámetros: el valor/color que quieres asignar y una máscara (una matriz en blanco y negro que dice qué píxeles pintar y cuáles ignorar).
-  Por qué no se usa None: Como el crate opencv de Rust es un enlace directo (FFI) sobre la librería original en C++, no utiliza el `Option<T>` nativo de Rust en este tipo de funciones. En su lugar, C++ usa un objeto vacío llamado `noArray()`.
-  Resultado práctico: Al pasar `&core::no_array()`, le dices a OpenCV: "No hay ninguna restricción de máscara; pinta absolutamente todos los píxeles de alias_imagen".


**2. ¿Cómo se interpreta `*imagen.at_2d::<Vec3b>(0, 0)?`?**

Esta expresión lee el valor del primer píxel de la imagen desglosándose en cuatro pasos de izquierda a derecha:
1. .at_2d(...): Es el método de OpenCV para acceder a una coordenada (fila, columna) en una matriz bidimensional.
2. ::<Vec3b> (Sintaxis Turbofish): Como en Rust los tipos deben conocerse al compilar y una Mat puede guardar enteros, decimales o colores, debes decirle explícitamente qué tipo de dato esperas sacar. Vec3b significa Vector de 3 bytes (u8), que es el formato estándar de una imagen a color de 8 bits en orden BGR (Azul, Verde, Rojo).
3. (0, 0): Son las coordenadas del píxel: fila 0, columna 0 (la esquina superior izquierda). (Ojo para el libro: en OpenCV primero va la Y [fila] y luego la X [columna], al revés que en geometría cartesiana).
4. El `*` al principio y el `?` al final:
  - El `?` desenvuelve el Result (por si las coordenadas (0, 0) estuvieran fuera de los límites o el tipo Vec3b no coincidiera con la matriz).
  - `.at_2d `devuelve una referencia (&Vec3b) al píxel original. El asterisco `*` (desreferenciación) extrae y copia el valor real (Vec3b) para guardarlo en tu variable `pixel_verificacion` sin mantener prestada (borrowed) la imagen entera.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-22/fundamentos_mat" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Fundamentos de OpenCV en Rust: La estructura Mat y tipos básicos</a>

