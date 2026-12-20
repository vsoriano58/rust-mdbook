# Serialización y deserialización con `Serde`

Cuando envías datos por la red o los guardas en un archivo de configuración, no puedes enviar directamente una `struct` de memoria de Rust; necesitas convertirla a un formato universal como **JSON** o **TOML**.

* **Serializar:** Convertir una estructura de Rust en texto o bytes (por ejemplo, `Struct -> JSON`).
* **Deserializar:** Reconstruir una estructura de Rust a partir de texto o bytes (`JSON -> Struct`).

En Rust, el estándar absoluto para esto es el *crate* **`serde`**, acompañado del *crate* específico del formato que quieras usar (como `serde_json` o `toml`).

## Instalación

```bash
cargo add serde --features derive
cargo add serde_json
```

### Serialización automática

El flag ``--features derive`` activa la compilación de las macros procedimentales (`#[derive(Serialize, Deserialize)]`) del crate `serde`, permitiéndote generar código de serialización de forma automática.

**¿Por qué es necesario este flag?**

Por defecto, el crate `serde` solo incluye las definiciones de los traits `Serialize` y `Deserialize` (el contrato que dice qué deben cumplir), pero no incluye las macros necesarias para implementarlos automáticamente. Para habilitar el `atributo #[derive(Serialize, Deserialize)]` y evitar escribir ese código a mano, es obligatorio activar el flag `--features derive` derive en la instalación.

En el archivo Cargo.toml, ese comando se traduce en esta línea:

```toml
[dependencies]
serde = { version = "1.0", features = ["derive"] }
```

**¿Qué te permite hacer en el código?**

-  Con `--features derive`: Puedes anotar tus estructuras y enumeraciones directamente para que Rust genere la implementación por ti:

```rust,ignore
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize)]
struct Usuario {
    nombre: String,
    edad: u8,
}
```

-  Sin `--features derive`: El atributo `#[derive(Serialize, Deserialize)]` daría un error de compilación, obligándote a implementar manualmente los traits Serialize y Deserialize línea por línea para cada tipo de dato.

## Ejemplo práctico con JSON

Basta con añadir **`#[derive(Serialize, Deserialize)]`** encima de tu estructura o enumeración para que Rust genere automáticamente todo el código de conversión:

```rust,edition2024
use serde::{Deserialize, Serialize};

#[derive(Serialize, Deserialize, Debug)]
struct PaqueteSensor {
    id_nodo: String,
    temperatura: f32,
    alertas: Vec<String>,
}

fn main() -> Result<(), serde_json::Error> {
    let lectura = PaqueteSensor {
        id_nodo: String::from("SENSOR-01"),
        temperatura: 24.8,
        alertas: vec![String::from("Batería OK")],
    };

    // 1. Serializar: de Struct a String JSON
    let json_texto = serde_json::to_string_pretty(&lectura)?;
    println!("JSON generado:\n{}", json_texto);

    // 2. Deserializar: de String JSON de vuelta a Struct
    let recuperado: PaqueteSensor = serde_json::from_str(&json_texto)?;
    println!("\nEstructura recuperada: {:?}", recuperado);

    Ok(())
}
```

> **Nota para TOML:** Si quieres leer archivos de configuración estilo `Cargo.toml`, instalas `cargo add toml` y utilizas exactamente los mismos `#[derive(Serialize, Deserialize)]` llamando a `toml::from_str(&texto)` y `toml::to_string(&datos)`.

