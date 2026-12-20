# Distinción entre paralelización y vectorización en Rust

Cuando buscamos exprimir al máximo el rendimiento de una máquina moderna en Rust, es habitual confundir dos conceptos fundamentales de la arquitectura de computadores: **paralelización** y **vectorización**. Aunque ambos buscan hacer más trabajo en menos tiempo, operan a niveles físicos completamente distintos dentro del procesador.

---

## 1. Fundamentos de hardware: Núcleos vs. Registros vectoriales

### Paralelización (MIMD - Multiple Instruction, Multiple Data)
La paralelización consiste en dividir una tarea grande en subtareas independientes que se ejecutan **simultáneamente en diferentes núcleos físicos (o hilos de hardware)** de la CPU. 
* Cada núcleo tiene su propia unidad de control, su propia memoria caché L1/L2 y ejecuta su propio flujo de instrucciones.
* En Rust, esto se gestiona mediante hilos del sistema operativo (`std::thread`) o grupos de trabajo (*thread pools*) como la librería **`rayon`**.

### Vectorización o SIMD (Single Instruction, Multiple Data)
La vectorización ocurre **dentro de un mismo núcleo** de la CPU. Los procesadores modernos cuentan con unidades aritmético-lógicas especiales y registros mucho más anchos que los registros escalares tradicionales de 64 bits (`RAX`, `RBX`, etc.).
* **Arquitectura x86_64 (Intel / AMD):** Dispone de registros **XMM** (128 bits, instrucciones SSE), **YMM** (256 bits, instrucciones **AVX / AVX2**) y **ZMM** (512 bits, instrucciones **AVX-512**). Por ejemplo, un registro YMM de 256 bits puede almacenar **8 números `f32`** (32 bits cada uno) y sumarlos todos en un **único ciclo de instrucción**.
* **Arquitectura ARM (Apple Silicon, servidores Graviton, móviles):** Utiliza registros vectoriales de 128 bits con las instrucciones **NEON** o registros de longitud variable con **SVE / SVE2** (de 128 hasta 2048 bits).

> **La clave:** Paralelizar es contratar a más trabajadores (núcleos); vectorizar es darle a cada trabajador una pala más ancha (registros SIMD) para mover varios datos de un solo golpe. Y lo mejor: **son técnicas complementarias** que pueden combinarse.

---

## 2. ¿Y qué pasa con lenguajes modernos como Mojo?

A menudo surge la comparación con lenguajes orientados a la Inteligencia Artificial como **Mojo** (creado por Chris Lattner sobre la infraestructura MLIR). Es importante matizar cómo funciona:
* **Tipos SIMD nativos:** En Mojo, los tipos numéricos básicos son vectores SIMD de primera clase en el propio lenguaje. Su compilador aprovecha automáticamente los registros vectoriales de la CPU (AVX, NEON) sin necesidad de importar librerías externas ni escribir intrínsecos complejos.
* **Núcleos y GPU (CUDA / ROCm):** Mojo incluye primitivas de alto nivel (como `parallelize` o kernels compilados vía MLIR) que permiten distribuir carga entre los núcleos de la CPU o compilar directamente hacia GPUs de NVIDIA (PTX/CUDA) o AMD sin tener que reescribir el proyecto en C++ CUDA. No obstante, el programador sigue teniendo que indicar *qué* bucles o funciones deben paralelizarse o enviarse a la GPU (mediante funciones como `parallelize` o decoradores/kernels específicos), ya que la paralelización automática ciega podría degradar el rendimiento en tareas pequeñas por el coste de sincronización.

En **Rust**, tenemos control total y explícito sobre ambos mundos: el compilador (`rustc` + LLVM) intenta **autovectorizar** nuestros bucles simples cuando compilamos en modo `--release`, pero también podemos forzar la vectorización explícita o lanzar hilos paralelos con total seguridad de memoria.

---

## 3. Ejercicio práctico: Transformación matemática masiva

Vamos a poner a prueba ambos enfoques con un problema computacionalmente intensivo: tenemos un vector con **100 millones de números en coma flotante (`f32`)** y queremos aplicar a cada elemento la operación:

$$y_i = \sqrt{x_i \cdot 2.5 + 1.0}$$

### Configuración del proyecto (`Cargo.toml`)

Para este ejercicio usaremos `rayon` (el estándar de facto en Rust para paralelismo de datos) y `wide` (un *crate* maduro en Rust estable que ofrece tipos SIMD portátiles como `f32x8` sin depender de *nightly*):

```toml
[package]
name = "paralelismo_vs_simd"
version = "0.1.0"
edition = "2021"

[dependencies]
rayon = "1.10"
wide = "0.7"
```

### Código completo (`src/main.rs`)

```rust,ignore
use rayon::prelude::*;
use std::hint::black_box;
use std::time::Instant;
use wide::f32x8;

const TAMANO: usize = 100_000_000; // 100 millones de elementos (~400 MB)

/// 1. Método Escalar (un solo núcleo, sin SIMD explícito)
fn calculo_escalar(datos: &[f32], salida: &mut [f32]) {
    for (x, y) in datos.iter().zip(salida.iter_mut()) {
        *y = (x * 2.5 + 1.0).sqrt();
    }
}

/// 2. Método Vectorizado (un solo núcleo, usando registros AVX2 de 256 bits -> 8 floats a la vez)
fn calculo_vectorizado(datos: &[f32], salida: &mut [f32]) {
    let factor = f32x8::splat(2.5);
    let suma = f32x8::splat(1.0);

    // Dividimos los slices en bloques exactos de 8 elementos
    let mut chunks_in = datos.chunks_exact(8);
    let mut chunks_out = salida.chunks_exact_mut(8);

    // Iteramos usando referencia mutable (&mut) para no consumir los iteradores
    for (in_chunk, out_chunk) in (&mut chunks_in).zip(&mut chunks_out) {
        // Cargamos 8 floats de golpe en un registro vectorial (256 bits)
        let v = f32x8::from(in_chunk);
        // Operamos sobre los 8 valores en paralelo dentro del mismo núcleo
        let res = (v * factor + suma).sqrt();
        // Volcamos los 8 resultados a memoria
        out_chunk.copy_from_slice(&res.to_array());
    }

    // Ahora sí, extraemos los elementos sobrantes (si TAMANO no fuera múltiplo de 8)
    let resto_in = chunks_in.remainder();
    let resto_out = chunks_out.into_remainder();

    for (x, y) in resto_in.iter().zip(resto_out.iter_mut()) {
        *y = (x * 2.5 + 1.0).sqrt();
    }
}

/// 3. Método Paralelizado (múltiples núcleos con Rayon)
fn calculo_paralelo(datos: &[f32], salida: &mut [f32]) {
    datos
        .par_iter()
        .zip(salida.par_iter_mut())
        .for_each(|(x, y)| {
            *y = (x * 2.5 + 1.0).sqrt();
        });
}

fn main() {
    // Inicializamos los vectores en el heap
    let datos: Vec<f32> = (0..TAMANO).map(|i| i as f32 * 0.01).collect();
    let mut salida = vec![0.0_f32; TAMANO];

    // --- Medición 1: Escalar ---
    let inicio = Instant::now();
    calculo_escalar(black_box(&datos), black_box(&mut salida));
    let t_escalar = inicio.elapsed();
    println!("1. Escalar (1 núcleo):        {:?}", t_escalar);

    // --- Medición 2: Vectorizado (SIMD) ---
    let inicio = Instant::now();
    calculo_vectorizado(black_box(&datos), black_box(&mut salida));
    let t_simd = inicio.elapsed();
    println!("2. Vectorizado (SIMD 1 core): {:?}", t_simd);

    // --- Medición 3: Paralelizado (Multi-core) ---
    let inicio = Instant::now();
    calculo_paralelo(black_box(&datos), black_box(&mut salida));
    let t_paralelo = inicio.elapsed();
    println!("3. Paralelo (Rayon):          {:?}", t_paralelo);
}
```

> **Nota importante de compilación:** Para medir rendimientos reales en Rust, ejecuta siempre con optimizaciones activadas y habilitando las instrucciones nativas de tu procesador:
> ```bash
> RUSTFLAGS="-C target-cpu=native" cargo run --release
> ```

---

## 4. Explicación del código y análisis de resultados

1. **`std::hint::black_box`:** En nuestras mediciones envolvemos los datos con `black_box`. Si no lo hiciéramos, el compilador de Rust es tan inteligente que detectaría que no leemos el vector `salida` después de calcularlo y eliminaría los bucles por completo durante la optimización.
2. **En `calculo_vectorizado`:**
   * `f32x8::splat(2.5)` crea un vector de 8 carriles (*lanes*) donde todos contienen el valor `2.5`.
   * `chunks_exact(8)` garantiza al compilador que cada iteración recibe exactamente 8 elementos contiguos, eliminando comprobaciones de límites (*bounds checks*) innecesarias.
   * Al compilar con `target-cpu=native` en un procesador moderno, `(v * factor + suma).sqrt()` se traduce directamente a instrucciones ensamblador como `vfmadd213ps` (multiplicación y suma fusionadas) y `vsqrtps` sobre registros **YMM**.
3. **En `calculo_paralelo`:**
   * Cambiar `.iter()` por `.par_iter()` hace que **Rayon** divida los 100 millones de elementos en bloques y los reparta mediante *work-stealing* entre todos los hilos disponibles de la CPU.
4. **El fenómeno de la autovectorización:**
   * Si ejecutas el ejemplo con `RUSTFLAGS="-C target-cpu=native"`, notarás algo fascinante: **el tiempo de `calculo_escalar` y `calculo_vectorizado` será casi idéntico**, y **`calculo_paralelo` será el más rápido de todos**. ¿Por qué? Porque LLVM (el *backend* de Rust) detecta que el bucle escalar es limpio y sin dependencias entre iteraciones, y lo **autovectoriza** solo. A su vez, Rayon paraleliza el bucle en varios núcleos, y LLVM *también* vectoriza cada uno de esos sub-bucles internos, combinando ambas técnicas automáticamente.
   * Si compilas sin `target-cpu=native` (por defecto Rust apunta a una arquitectura x86_64 base con SSE2 de 128 bits), `calculo_vectorizado` con `f32x8` suele superar al escalar en operaciones complejas donde el compilador no se atreve a autovectorizar.

---

## 5. Conclusión

| Característica | Vectorización (SIMD) | Paralelización (Multi-hilo) |
| :--- | :--- | :--- |
| **Recurso hardware** | Registros anchos (XMM, YMM, ZMM, NEON) dentro de **un núcleo**. | Múltiples **núcleos físicos/lógicos** de la CPU. |
| **Coste de arranque** | Cero (es una instrucción máquina directa). | Alto (creación/sincronización de hilos). |
| **Ideal para...** | Bucles pequeños o grandes de cálculo numérico puro y datos contiguos en memoria. | Tareas pesadas e independientes que superan decenas de microsegundos. |
| **Herramientas en Rust** | Autovectorización de LLVM, `wide`, `pulp`, `std::arch` (`std::simd` en *nightly*). | `std::thread`, `rayon`, `crossbeam`. |

**Regla de oro en Rust:** Escribe primero código iterativo limpio y contiguo en memoria (`Vec`, *slices* y `.chunks_exact()`), dejando que el compilador autovectorice por ti. Cuando el volumen de datos sea grande, añade **Rayon** (`.par_iter()`) para escalar a todos los núcleos. Reserva la vectorización manual explícita (`wide` o intrínsecos `std::arch`) para aquellos cuellos de botella críticos donde hayas comprobado con un *profiler* que el compilador no ha logrado vectorizar el bucle.

## Resultados

1. Escalar (1 núcleo):        1.360936005s
2. Vectorizado (SIMD 1 core): 3.565334467s
3. Paralelo (Rayon):          416.240222ms

A la vista de los resultados: ¡**Rayon** es un rayo!

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-32/paralelismo_vs_simd" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Paralelismo vs SIMD</a>