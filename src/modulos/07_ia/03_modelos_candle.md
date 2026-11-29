# Modelos de Machine Learning nativos con `Candle`

Hasta ahora hemos visto cómo ejecutar modelos ya entrenados y exportados al estándar ONNX. Sin embargo, ¿qué ocurre si necesitamos construir operaciones matemáticas desde cero, realizar transformaciones de tensores a medida o ejecutar arquitecturas modernas directamente en el código sin pasar por formatos intermedios?

Aquí es donde entra **`Candle`**, un *framework* de Machine Learning minimalista desarrollado por **Hugging Face** y escrito **100 % en Rust nativo**. Frente a soluciones tradicionales como PyTorch (`libtorch`) o motores en C++ como `ort`, Candle demuestra que es posible realizar computación numérica de alto rendimiento y ejecutar redes neuronales profundas sin arrastrar dependencias pesadas ni entornos de Python.

## ¿Por qué elegir Candle?

* **Binarios limpios y ligeros:** Al no depender de `libtorch` ni de intérpretes externos, compila directamente a un único ejecutable autocontenido, ideal para contenedores Docker ligeros, servidores en la nube o dispositivos embebidos.
* **Abstracción de hardware (`Device`):** Permite escribir el código una sola vez y ejecutar las operaciones en CPU o en GPU (NVIDIA CUDA o Apple Metal) cambiando únicamente la variable del dispositivo (`Device`).
* **Ecosistema modular:** Se divide en paquetes pequeños (`candle-core` para tensores, `candle-nn` para capas de redes neuronales y `candle-transformers` para modelos listos para usar como **Whisper**, **Llama**, **BERT** o **YOLO**).

---

## Preparación del proyecto y estructura de archivos

En este ejemplo práctico vamos a simular el funcionamiento matemático fundamental de una **capa densa (lineal) de una red neuronal**: multiplicaremos una matriz de pesos por un vector de datos de entrada utilizando la API de tensores nativos de `candle-core`.

### 1. Creación del proyecto y dependencias

Abre tu terminal, crea un proyecto nuevo de tipo binario y añade la librería base `candle-core`:

```bash
cargo new intro_candle
cd intro_candle
cargo add candle-core
```

> **Nota sobre tiempos de compilación:** La primera vez que ejecutes `cargo run` o `cargo build`, Cargo descargará y compilará las dependencias matemáticas internas de Candle. Este proceso puede tardar entre 1 y 2 minutos dependiendo de tu equipo, pero las compilaciones posteriores serán prácticamente instantáneas.

### 2. Estructura del proyecto

Como se trata de un único ejecutable, mantendremos la estructura estándar de Cargo:

```text
intro_candle/
├── Cargo.toml
└── src/
    └── main.rs    <-- Código principal con operaciones de tensores
```

Si revisas tu archivo `Cargo.toml`, verás la dependencia recién añadida:

```toml
[package]
name = "intro_candle"
version = "0.1.0"
edition = "2021"

[dependencies]
candle-core = "0.8" # (O la versión más reciente instalada por cargo add)
```

---

## Operaciones básicas con Tensores en Candle

El bloque de construcción fundamental en cualquier sistema de *Deep Learning* es el **Tensor**: una generalización de escalares (0D), vectores (1D) y matrices (2D) a cualquier número de dimensiones.

En Candle, todo tensor está asociado explícitamente a dos propiedades desde el momento en que se crea:
1. **Su tipo de dato (`DType`):** En nuestro ejemplo usamos números en coma flotante de 32 bits (`f32`), el estándar habitual en redes neuronales.
2. **Su dispositivo de memoria (`Device`):** Indica dónde residen los datos físicamente (`Device::Cpu` en la memoria RAM principal, o `Device::new_cuda(0)` en la memoria VRAM de una tarjeta gráfica).

Abre el archivo `src/main.rs` y sustituye su contenido por el siguiente código:

```rust,ignore
use candle_core::{Device, Result, Tensor};

fn main() -> Result<()> {
    // 1. Seleccionamos la CPU como dispositivo de cómputo
    // (En equipos con GPU NVIDIA compatible bastaría con cambiarlo a Device::new_cuda(0)?)
    let device = Device::Cpu;

    // 2. Creamos dos matrices (Tensores 2D) directamente en la memoria del dispositivo
    // Matriz de pesos de forma [2 filas, 2 columnas]
    let pesos = Tensor::new(&[[0.5_f32, -0.2], [0.8, 0.1]], &device)?;

    // Vector columna de entrada de forma [2 filas, 1 columna]
    let entrada = Tensor::new(&[[10.0_f32], [25.0]], &device)?;

    // 3. Multiplicación matricial nativa (.matmul)
    // Dimensiones: [2, 2] x [2, 1] -> Resultado de forma [2, 1]
    let salida = pesos.matmul(&entrada)?;

    println!("Tensor de pesos:\n{}\n", pesos);
    println!("Tensor de entrada:\n{}\n", entrada);
    println!("Resultado de la capa neuronal:\n{}", salida);

    Ok(())
}
```

---

## Ejecución y resultado esperado

Lanza el programa desde la raíz del proyecto:

```bash
cargo run
```

### Salida por consola

Candle incluye un formateador visual muy cómodo para inspeccionar los valores, las dimensiones (*shape*) y el tipo de dato de cada tensor al imprimirlo con `{}`:

```text
Tensor de pesos:
[[ 0.5000, -0.2000],
 [ 0.8000,  0.1000]]
Tensor[[2, 2], f32]

Tensor de entrada:
[[10.0000],
 [25.0000]]
Tensor[[2, 1], f32]

Resultado de la capa neuronal:
[[ 0.0000],
 [10.5000]]
Tensor[[2, 1], f32]
```

### Puntos clave para recordar

* **Seguridad de dimensiones en tiempo de ejecución:** Si intentaras multiplicar dos tensores con dimensiones incompatibles (por ejemplo, `[2, 2]` por `[3, 1]`), Candle devolvería un `Err` controlado a través del tipo `candle_core::Result<()>` en lugar de provocar un fallo de memoria.
* **Control explícito de errores:** Observa que `main()` devuelve `candle_core::Result<()>`, lo que nos permite propagar limpiamente cualquier error matemático o de dispositivo usando el operador `?` de Rust.
* **El paso natural hacia redes completas:** A partir de esta multiplicación matricial básica (`.matmul`), añadir un vector de sesgo (`.broadcast_add`) y una función de activación (como `.relu()` o `.sigmoid()`) constituye exactamente el bloque fundamental de cualquier red neuronal moderna.

