# Alineamiento de Memoria y Padding en Estructuras

> **Alineamiento de Memoria y *Padding* en Estructuras (`#[repr(C)]`):** Cómo ordena Rust los campos de un `struct` para ahorrar bytes frente a C, y por qué es vital entenderlo al diseñar protocolos binarios de red TCP/UDP o comunicarse con hardware.

Cuando definimos un `struct` en Rust con varios campos, nuestra intuición nos dice que su tamaño total en memoria será simplemente la suma exacta de los bytes que ocupa cada campo por separado. Sin embargo, al medirlo con `std::mem::size_of::<T>()`, descubrimos que Rust suele reservar más bytes de los esperados, o que **cambiar el orden de los campos reduce drásticamente el tamaño de la estructura**.

En este monográfico exploraremos cómo lee la CPU la memoria RAM, qué son el **alineamiento (*alignment*)** y el **relleno (*padding*)**, cómo reorganiza `rustc` nuestros datos mediante `#[repr(Rust)]`, y cómo tomar el control absoluto de la disposición física de los bytes con `#[repr(C)]` y `#[repr(packed)]` cuando trabajamos con hardware, protocolos de red o librerías externas.

---

## ¿Por qué no lee la CPU byte a byte?

Aunque solemos imaginar la memoria RAM como una larga cinta continua donde cada byte tiene su dirección (`0x00`, `0x01`, `0x02`...), los procesadores modernos (x86_64, ARM) **no acceden a la memoria de byte en byte**. En su lugar, leen y escriben bloques completos alineados con el tamaño de su bus de datos (palabras de 4 u 8 bytes, e incluso líneas de caché de 64 bytes).

Para que una lectura sea atómica y se realice en un único ciclo de reloj, **todo tipo de dato exige almacenarse en una dirección de memoria que sea múltiplo de su propio tamaño** (su **alineamiento**):

* Un `u8` (1 byte) tiene alineamiento `1`: puede vivir en cualquier dirección (`0, 1, 2, 3...`).
* Un `u16` (2 bytes) tiene alineamiento `2`: solo puede empezar en direcciones pares (`0, 2, 4, 6...`).
* Un `u32` (4 bytes) tiene alineamiento `4`: exige direcciones múltiplos de 4 (`0, 4, 8, 12...`).
* Un `u64` o `usize` (8 bytes en 64 bits) tiene alineamiento `8`: exige direcciones múltiplos de 8 (`0, 8, 16, 24...`).

Si un `u64` quedara partido a caballo entre dos bloques de 8 bytes (por ejemplo, empezando en la dirección `0x03`), la CPU tendría que realizar dos lecturas de memoria, desplazar bits y combinar los resultados, penalizando gravemente el rendimiento o provocando directamente una excepción de hardware en arquitecturas estrictas.

---

## Padding (Relleno) y Stride (Paso)

Para cumplir las reglas de alineamiento sin que tú tengas que preocuparte por ello, el compilador inserta **bytes muertos invisibles llamados *padding*** entre los campos de una estructura y al final de la misma.

### Las dos reglas de oro del diseño de memoria de un `struct`
1. **Alineamiento de cada campo:** Antes de colocar un campo con alineamiento $A$, el compilador avanza el desplazamiento (*offset*) insertando bytes de *padding* hasta alcanzar el siguiente múltiplo de $A$.
2. **Alineamiento total de la estructura:** El alineamiento de un `struct` completo es igual al **mayor alineamiento de todos sus campos**. Además, su tamaño total (`size_of`) debe ser siempre un **múltiplo de su alineamiento** para garantizar que, si creas un array `[MiStruct; 10]`, todos los elementos queden correctamente alineados uno detrás de otro.

Veamos cómo funciona esto en la práctica con una representación clásica en C (`#[repr(C)]`), donde el compilador **no puede reordenar** los campos:

```rust
#[repr(C)]
struct SensorDesordenado {
    activo: bool,     // 1 byte  (alineamiento 1)
    timestamp: u64,   // 8 bytes (alineamiento 8)
    codigo: u16,      // 2 bytes (alineamiento 2)
}
```

Suma simple de campos: $1 + 8 + 2 = 11\text{ bytes}$.
Tamaño real en memoria: **24 bytes** (¡más del doble!). Observa el mapa exacto de memoria:

```text
Offset:  0    1  2  3  4  5  6  7    8  9 10 11 12 13 14 15   16 17   18 19 20 21 22 23
       ┌────┬──────────────────────┬───────────────────────┬───────┬───────────────────┐
Campo: │bool│   7 bytes PADDING    │     timestamp (u64)   │  u16  │  6 bytes PADDING  │
       └────┴──────────────────────┴───────────────────────┴───────┴───────────────────┘
       ▲                           ▲                       ▲                           ▲
     0x00                        0x08                    0x10                        0x18 (24 bytes)
```

* Entre `activo` (byte `0`) y `timestamp` (que exige múltiplo de `8`), se desperdician **7 bytes de padding**.
* Tras `codigo` (bytes `16` y `17`), llegamos a `18` bytes; como la estructura tiene alineamiento `8`, el compilador añade otros **6 bytes de padding al final** para redondear al siguiente múltiplo de 8 (`24`).

---

## La magia de `#[repr(Rust)]`: Reordenación automática

A diferencia de C o C++, **Rust no garantiza por defecto que los campos de un `struct` se almacenen en memoria en el mismo orden en que los escribiste**.

Gracias a su representación interna **`#[repr(Rust)]`**, el compilador ordena automáticamente los campos de mayor a menor alineamiento para minimizar los huecos internos:

```rust,ignore
// Sin atributos #[repr(...)], Rust usa #[repr(Rust)] por defecto
struct SensorRust {
    activo: bool,     // 1 byte
    timestamp: u64,   // 8 bytes
    codigo: u16,      // 2 bytes
}
```

En memoria, `rustc` reordena los campos internamente como `(timestamp, codigo, activo)`:

```text
Offset:  0  1  2  3  4  5  6  7    8  9   10   11 12 13 14 15
       ┌───────────────────────┬───────┬────┬───────────────┐
Campo: │     timestamp (u64)   │  u16  │bool│ 5B PADDING    │
       └───────────────────────┴───────┴────┴───────────────┘
       ▲                       ▲       ▲                    ▲
     0x00                    0x08    0x0A                 0x10 (16 bytes)
```

Con la misma definición de código, **hemos ahorrado 8 bytes por cada instancia** (un 33 % menos de memoria) sin esfuerzo alguno. Si tenemos un vector con un millón de lecturas de sensores, esto supone ahorrar 8 MB de RAM y mejorar notablemente el aprovechamiento de la caché L1/L2 de la CPU.

---

## Directivas de representación (`#[repr(...)]`)

Cuando interactuamos con el mundo exterior (hardware, drivers, red o código C), necesitamos controlar explícitamente cómo se distribuyen los bytes. Rust ofrece varias directivas `#[repr]`:

| Directiva | Comportamiento en memoria | Caso de uso principal |
| :--- | :--- | :--- |
| **`#[repr(Rust)]`** *(Por defecto)* | Reordena campos para minimizar padding; sin garantías de ABI estable. | Código general en Rust puro (máximo rendimiento). |
| **`#[repr(C)]`** | Respeta el orden exacto de declaración e inserta padding estándar de C. | FFI (interoperabilidad con C/C++), drivers y llamadas al sistema operativo. |
| **`#[repr(packed)]`** | Elimina **todo** el padding (alineamiento = 1). | Cabeceras de paquetes de red o formatos binarios compactos en disco. |
| **`#[repr(align(N))]`** | Fuerza un alineamiento mínimo de `N` bytes (potencia de 2). | Evitar *False Sharing* entre hilos alineando datos a líneas de caché (`align(64)`). |
| **`#[repr(transparent)]`** | Garantiza exactamente la misma memoria que su único campo interno. | Patrón *Newtype* (`struct Metros(f64)`) en fronteras FFI con coste cero. |

### ⚠️ El peligro oculto de `#[repr(packed)]`
Aunque `#[repr(packed)]` elimina por completo el *padding* (reduciendo nuestro `Sensor` a exactamente `11` bytes), **tomar una referencia (`&s.timestamp`) a un campo desalineado dentro de una estructura empaquetada es Comportamiento Indefinido (*Undefined Behavior*)** en Rust.

El compilador moderno prohíbe crear referencias directas a campos empaquetados; para leerlos de forma segura debes copiar el valor por valor (`let t = s.timestamp;`) o usar `std::ptr::addr_of!`.

---

## Experimentando en código: Inspecciona tus estructuras

Puedes comprobar el tamaño, el alineamiento y el desplazamiento exacto (`offset_of!`) de cada campo directamente desde la biblioteca estándar de Rust sin dependencias externas.

Crea un proyecto nuevo (`cargo new memoria_structs`) y ejecuta este código en `src/main.rs`:

```rust
use std::mem::{align_of, offset_of, size_of};

#[repr(C)]
struct CabeceraC {
    activo: bool,
    timestamp: u64,
    codigo: u16,
}

struct CabeceraRust {
    activo: bool,
    timestamp: u64,
    codigo: u16,
}

#[repr(C, packed)]
struct CabeceraEmpaquetada {
    activo: bool,
    timestamp: u64,
    codigo: u16,
}

fn main() {
    println!("=== 1. #[repr(C)] (Orden fijo con padding) ===");
    println!(
        "Tamaño: {} bytes | Alineamiento: {} bytes",
        size_of::<CabeceraC>(),
        align_of::<CabeceraC>()
    );
    println!(
        "Offsets -> activo: {}, timestamp: {}, codigo: {}\n",
        offset_of!(CabeceraC, activo),
        offset_of!(CabeceraC, timestamp),
        offset_of!(CabeceraC, codigo)
    );

    println!("=== 2. #[repr(Rust)] (Reordenado por el compilador) ===");
    println!(
        "Tamaño: {} bytes | Alineamiento: {} bytes",
        size_of::<CabeceraRust>(),
        align_of::<CabeceraRust>()
    );
    println!(
        "Offsets -> activo: {}, timestamp: {}, codigo: {}\n",
        offset_of!(CabeceraRust, activo),
        offset_of!(CabeceraRust, timestamp),
        offset_of!(CabeceraRust, codigo)
    );

    println!("=== 3. #[repr(C, packed)] (Sin padding) ===");
    println!(
        "Tamaño: {} bytes | Alineamiento: {} bytes",
        size_of::<CabeceraEmpaquetada>(),
        align_of::<CabeceraEmpaquetada>()
    );
    println!(
        "Offsets -> activo: {}, timestamp: {}, codigo: {}",
        offset_of!(CabeceraEmpaquetada, activo),
        offset_of!(CabeceraEmpaquetada, timestamp),
        offset_of!(CabeceraEmpaquetada, codigo)
    );
}
```

### Resultado esperado por consola

```text
=== 1. #[repr(C)] (Orden fijo con padding) ===
Tamaño: 24 bytes | Alineamiento: 8 bytes
Offsets -> activo: 0, timestamp: 8, codigo: 16

=== 2. #[repr(Rust)] (Reordenado por el compilador) ===
Tamaño: 16 bytes | Alineamiento: 8 bytes
Offsets -> activo: 10, timestamp: 0, codigo: 8

=== 3. #[repr(C, packed)] (Sin padding) ===
Tamaño: 11 bytes | Alineamiento: 1 bytes
Offsets -> activo: 0, timestamp: 1, codigo: 9
```

Observa cómo en `CabeceraRust` el compilador ha movido `timestamp` al inicio (`offset: 0`), seguido de `codigo` (`offset: 8`) y `activo` (`offset: 10`), reduciendo el tamaño de **24 bytes a 16 bytes** de forma automática.

> **Tip profesional:** Si quieres auditar el diseño de memoria de todas las estructuras de un proyecto real durante la compilación, puedes ejecutar `RUSTFLAGS="-Zprint-type-sizes" cargo +nightly build` para obtener un informe detallado de cada byte de *padding* generado por `rustc`.

---

## Conclusiones

* **La eficiencia empieza en la disposición de los datos:** El hardware exige alineamiento; entender el *padding* te permite diseñar estructuras más compactas que aprovechan mejor la caché de la CPU.
* **Confía en `#[repr(Rust)]` para el código interno:** Rust optimiza automáticamente el orden de tus campos, una ventaja que lenguajes como C o C++ no pueden aplicar por compatibilidad histórica.
* **Usa `#[repr(C)]` solo en las fronteras:** Resérvalo para interactuar con bibliotecas externas (FFI) o memoria mapeada de hardware, ordenando manualmente los campos de mayor a menor tamaño cuando escribas estructuras `#[repr(C)]` para evitar desperdiciar memoria.
