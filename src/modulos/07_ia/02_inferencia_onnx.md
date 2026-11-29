# Inferencia de modelos ONNX en Rust puro con `tract-onnx`

En el mundo de la Inteligencia Artificial, el flujo de trabajo más habitual consiste en entrenar un modelo en un entorno de ciencia de datos (como Python con PyTorch o Scikit-Learn) y exportarlo a un formato estándar para ejecutarlo en producción. Ese estándar universal es **ONNX (*Open Neural Network Exchange*)**: un formato binario abierto que guarda tanto la arquitectura matemática de la red neuronal como sus pesos ya entrenados.

En este ejemplo práctico vamos a construir un sistema de **mantenimiento predictivo industrial**. Nuestro programa en Rust leerá los datos de tres sensores de una máquina (`temperatura`, `vibración` y `consumo en amperios`) y utilizará un modelo preentrenado en formato `.onnx` para calcular en tiempo real la probabilidad de que se produzca una avería.

## ¿Por qué elegir `tract-onnx`?

En el ecosistema Rust existen dos opciones principales para ejecutar modelos ONNX:

1. **`ort` (ONNX Runtime):** Envuelve la librería oficial de Microsoft escrita en C++. Es muy rápida, pero requiere descargar binarios externos y exige procesadores modernos con instrucciones `AVX2` por defecto, lo que puede provocar errores de compatibilidad en equipos antiguos, servidores virtuales o arquitecturas ARM.
2. **`tract-onnx`:** Es un motor de inferencia escrito **100 % en Rust puro**. Al compilarse directamente con `rustc` en tu máquina, garantiza portabilidad total en cualquier CPU, genera un único binario sin dependencias externas y resulta ideal para sistemas embebidos o aplicaciones de producción robustas.

---

## Preparación del proyecto y estructura de archivos

Para que puedas reproducir este ejercicio sin necesidad de instalar Python ni librerías de *Machine Learning* adicionales, vamos a aprovechar la capacidad de Cargo para gestionar **múltiples binarios** en un mismo proyecto:

* **`src/bin/crear_modelo.rs`:** Un pequeño programa auxiliar que ensamblará el archivo binario `modelo_anomalia.onnx` usando el estándar Protobuf (`prost`).
* **`src/main.rs`:** Nuestra aplicación principal de inferencia, que cargará ese modelo con `tract-onnx` y evaluará los datos de los sensores.

### 1. Creación del proyecto y dependencias

Abre tu terminal, crea un proyecto nuevo y añade las dos dependencias necesarias con `cargo add`:

```bash
cargo new detector_anomalias
cd detector_anomalias
cargo add tract-onnx@0.23.6
cargo add prost@0.13
```

### 2. Configuración de `Cargo.toml`

Al tener dos programas ejecutables en el proyecto (`crear_modelo` y el binario principal `detector_anomalias`), conviene indicar en el `Cargo.toml` cuál es el ejecutable por defecto mediante la clave `default-run`. Así, cuando escribas simplemente `cargo run`, Cargo sabrá que debe lanzar `src/main.rs`.

Asegúrate de que tu `Cargo.toml` tenga este aspecto:

```toml
[package]
name = "detector_anomalias"
version = "0.1.0"
edition = "2021"
default-run = "detector_anomalias"

[dependencies]
tract-onnx = "0.23.6"
prost = "0.13"
```

### 3. Estructura de directorios

Crea la subcarpeta `src/bin` y organiza el proyecto con la siguiente estructura:

```text
detector_anomalias/
├── Cargo.toml
├── modelo_anomalia.onnx      <-- Se generará automáticamente en la raíz
└── src/
    ├── main.rs               <-- Programa principal de inferencia
    └── bin/
        └── crear_modelo.rs   <-- Generador auxiliar del modelo ONNX
```

> **Nota importante sobre las rutas:** Cargo ejecuta siempre los binarios tomando como directorio de trabajo la **raíz del proyecto** (donde se ubica `Cargo.toml`). Por eso, cuando `crear_modelo.rs` guarde `modelo_anomalia.onnx`, lo dejará en la raíz, que es exactamente el lugar donde `main.rs` lo buscará después.

---

## Paso 1: Generar el archivo `modelo_anomalia.onnx` sin Python

Un archivo `.onnx` no es más que una estructura de datos serializada con *Protocol Buffers* (Protobuf) que describe un grafo de operaciones matemáticas. En nuestro caso, vamos a generar un modelo de **Regresión Logística** ya entrenado que aplica la siguiente fórmula:

$$z = (\text{entrada} \times \text{pesos}) + \text{sesgo}$$
$$\text{Probabilidad de fallo} = \sigma(z) = \frac{1}{1 + e^{-z}}$$

Crea el archivo `src/bin/crear_modelo.rs` y pega el siguiente código:

```rust
use prost::Message;

// Estructuras mínimas del estándar binario ONNX (Protobuf)
#[derive(Clone, PartialEq, Message)]
struct ModelProto {
    #[prost(int64, tag = "1")]
    ir_version: i64,
    #[prost(message, repeated, tag = "8")]
    opset_import: Vec<OperatorSetIdProto>,
    #[prost(message, optional, tag = "7")]
    graph: Option<GraphProto>,
}

#[derive(Clone, PartialEq, Message)]
struct OperatorSetIdProto {
    #[prost(string, tag = "1")]
    domain: String,
    #[prost(int64, tag = "2")]
    version: i64,
}

#[derive(Clone, PartialEq, Message)]
struct GraphProto {
    #[prost(message, repeated, tag = "1")]
    node: Vec<NodeProto>,
    #[prost(string, tag = "2")]
    name: String,
    #[prost(message, repeated, tag = "5")]
    initializer: Vec<TensorProto>,
    #[prost(message, repeated, tag = "11")]
    input: Vec<ValueInfoProto>,
    #[prost(message, repeated, tag = "12")]
    output: Vec<ValueInfoProto>,
}

#[derive(Clone, PartialEq, Message)]
struct NodeProto {
    #[prost(string, repeated, tag = "1")]
    input: Vec<String>,
    #[prost(string, repeated, tag = "2")]
    output: Vec<String>,
    #[prost(string, tag = "4")]
    op_type: String,
}

#[derive(Clone, PartialEq, Message)]
struct ValueInfoProto {
    #[prost(string, tag = "1")]
    name: String,
    #[prost(message, optional, tag = "2")]
    r#type: Option<TypeProto>,
}

#[derive(Clone, PartialEq, Message)]
struct TypeProto {
    #[prost(message, optional, tag = "1")]
    tensor_type: Option<TypeTensor>,
}

#[derive(Clone, PartialEq, Message)]
struct TypeTensor {
    #[prost(int32, tag = "1")]
    elem_type: i32, // 1 corresponde a FLOAT (f32) en ONNX
    #[prost(message, optional, tag = "2")]
    shape: Option<TensorShapeProto>,
}

#[derive(Clone, PartialEq, Message)]
struct TensorShapeProto {
    #[prost(message, repeated, tag = "1")]
    dim: Vec<Dimension>,
}

#[derive(Clone, PartialEq, Message)]
struct Dimension {
    #[prost(int64, tag = "1")]
    dim_value: i64,
}

#[derive(Clone, PartialEq, Message)]
struct TensorProto {
    #[prost(int64, repeated, tag = "1")]
    dims: Vec<i64>,
    #[prost(int32, tag = "2")]
    data_type: i32,
    #[prost(float, repeated, tag = "4")]
    float_data: Vec<f32>,
    #[prost(string, tag = "8")]
    name: String,
}

fn tensor_info(nombre: &str, dims: &[i64]) -> ValueInfoProto {
    ValueInfoProto {
        name: nombre.to_string(),
        r#type: Some(TypeProto {
            tensor_type: Some(TypeTensor {
                elem_type: 1,
                shape: Some(TensorShapeProto {
                    dim: dims.iter().map(|&d| Dimension { dim_value: d }).collect(),
                }),
            }),
        }),
    }
}

fn main() -> std::io::Result<()> {
    let modelo = ModelProto {
        ir_version: 8,
        opset_import: vec![OperatorSetIdProto {
            domain: String::new(),
            version: 13,
        }],
        graph: Some(GraphProto {
            name: "detector_anomalias".to_string(),
            // Entrada: 1 muestra con 3 características
            input: vec![tensor_info("entrada_sensores", &[1, 3])],
            // Salida: 1 probabilidad
            output: vec![tensor_info("probabilidad_fallo", &[1, 1])],
            // Parámetros entrenados congelados (pesos y sesgo)
            initializer: vec![
                TensorProto {
                    name: "pesos".to_string(),
                    dims: vec![3, 1],
                    data_type: 1,
                    float_data: vec![0.05, 2.5, 0.2],
                },
                TensorProto {
                    name: "sesgo".to_string(),
                    dims: vec![1, 1],
                    data_type: 1,
                    float_data: vec![-7.0],
                },
            ],
            // Grafo de operaciones: MatMul -> Add -> Sigmoid
            node: vec![
                NodeProto {
                    op_type: "MatMul".to_string(),
                    input: vec!["entrada_sensores".to_string(), "pesos".to_string()],
                    output: vec!["mult".to_string()],
                },
                NodeProto {
                    op_type: "Add".to_string(),
                    input: vec!["mult".to_string(), "sesgo".to_string()],
                    output: vec!["logits".to_string()],
                },
                NodeProto {
                    op_type: "Sigmoid".to_string(),
                    input: vec!["logits".to_string()],
                    output: vec!["probabilidad_fallo".to_string()],
                },
            ],
        }),
    };

    std::fs::write("modelo_anomalia.onnx", modelo.encode_to_vec())?;
    println!("✅ Archivo 'modelo_anomalia.onnx' generado correctamente.");
    Ok(())
}
```

---

## Paso 2: Programa principal de inferencia (`src/main.rs`)

Ahora escribimos nuestra aplicación principal. Observa cómo `tract-onnx` sigue un patrón de construcción (*builder*) en cuatro etapas muy claras:

1. **Carga y definición de forma (`.with_input_fact`):** Le indicamos de antemano el tipo de dato (`f32`) y las dimensiones exactas (`[1, 3]`) de la entrada `0`.
2. **Optimización (`.into_optimized()`):** `tract` analiza el grafo matemático y simplifica operaciones antes de ejecutar nada.
3. **Compilación del plan (`.into_runnable()`):** Prepara el modelo para ejecutar inferencias repetidas a máxima velocidad.
4. **Ejecución (`.run(...)`):** Pasa los tensores empaquetados con la macro `tvec!` y extrae el resultado.

Abre `src/main.rs` y escribe el siguiente código:

```rust
use tract_onnx::prelude::*;

fn main() -> TractResult<()> {
    // 1. Cargamos el modelo ONNX, fijamos la forma de entrada, lo optimizamos y lo hacemos ejecutable
    let modelo = tract_onnx::onnx()
        .model_for_path("modelo_anomalia.onnx")?
        // Entrada 0: tensor f32 de 1 fila (muestra) por 3 columnas (sensores)
        .with_input_fact(0, f32::fact([1, 3]).into())?
        .into_optimized()?
        .into_runnable()?;

    // 2. Creamos el tensor de entrada con las lecturas actuales:
    // [temperatura = 78.5°C, vibracion = 0.42 mm/s, consumo = 12.1 A]
    let datos_sensor: Tensor = tract_ndarray::arr2(&[[78.5_f32, 0.42, 12.1]]).into();

    // 3. Ejecutamos la inferencia (tvec! crea el vector de entradas de tract)
    let salidas = modelo.run(tvec!(datos_sensor.into()))?;

    // 4. Extraemos la vista del array del primer tensor de salida (índice 0)
    let prediccion = salidas[0].to_plain_array_view::<f32>()?;
    let probabilidad: f32 = prediccion[[0, 0]];

    println!("📊 Tensor de salida completo: {:?}", prediccion);
    println!("⚠️  Probabilidad de fallo calculada: {:.2}%", probabilidad * 100.0);

    Ok(())
}
```

---

## Paso 3: Ejecución completa

Ahora ejecuta los dos pasos desde la terminal en la raíz de tu proyecto:

1. **Genera el modelo `.onnx` (solo es necesario hacerlo una vez):**
   ```bash
   cargo run --bin crear_modelo
   ```
   Verás por consola:
   ```text
   ✅ Archivo 'modelo_anomalia.onnx' generado correctamente.
   ```

2. **Ejecuta la aplicación principal de inferencia:**
   ```bash
   cargo run
   ```
   *(Al haber configurado `default-run` en `Cargo.toml`, ejecutará directamente `src/main.rs`)*.

### Resultado esperado

```text
📊 Tensor de salida completo: [[0.5974858]], shape=[1, 1], strides=[1, 1], layout=CFcf (0xf), dynamic ndim=2
⚠️  Probabilidad de fallo calculada: 59.75%
```

### Puntos clave para recordar

* **Independencia total:** Una vez creado `modelo_anomalia.onnx`, ese mismo archivo puede ser leído por Python, C++, Java o Rust indistintamente, porque cumple con la especificación oficial ONNX.
* **Acceso posicional:** `tract-onnx` identifica las entradas y salidas por su índice numérico (`0`, `1`...) según el orden en el que fueron definidas en el grafo del modelo.
* **Ecosistema integrado:** `tract-onnx` reexporta su propia versión compatible de `ndarray` bajo el nombre `tract_ndarray`, evitando así conflictos de versiones en tu `Cargo.toml`.

