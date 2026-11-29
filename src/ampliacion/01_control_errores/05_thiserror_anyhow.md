# Ecosistema estándar de errores (`thiserror` y `anyhow`)

Escribir a mano las implementaciones de `Display`, `Error` y `From` (como hicimos en el apartado anterior) es excelente para entender cómo funciona Rust por dentro, pero en proyectos grandes resulta repetitivo.

Por ello, la comunidad de Rust ha estandarizado dos *crates* que cubren prácticamente el 100% de los casos de uso reales: **`thiserror`** y **`anyhow`**.

## ¿Cuál elegir? La regla de oro

* **Usa `thiserror` cuando escribas una librería o módulo reutilizable:** Permite crear enums de error tipados con muy poco código mediante macros, para que quien use tu código pueda hacer `match` sobre los fallos exactos.
* **Usa `anyhow` cuando escribas una aplicación ejecutable (CLI, servidor, GUI):** Cuando solo te importa propagar cualquier error hacia arriba añadiendo contexto legible para registrarlo o mostrarlo al usuario.

---

## 1. `thiserror`: Errores tipados sin código repetitivo

Instalación: `cargo add thiserror`

Con `thiserror`, el ejemplo completo del apartado anterior se reduce a unas pocas líneas muy limpias:

```rust,ignore
use std::num::ParseIntError;
use thiserror::Error;

#[derive(Error, Debug)]
pub enum ErrorConfiguracion {
    #[error("La línea debe tener el formato 'IP:PUERTO'")]
    FormatoInvalido,

    // `#[from]` genera automáticamente `impl From<ParseIntError>`
    #[error("El puerto no es un número válido: {0}")]
    PuertoNoNumerico(#[from] ParseIntError),

    #[error("El puerto {0} no está permitido (debe ser >= 1024)")]
    PuertoFueraDeRango(u16),
}
```

## 2. `anyhow`: Gestión ágil en aplicaciones

Instalación: `cargo add anyhow`

`anyhow` proporciona su propio tipo **`anyhow::Result<T>`**, capaz de envolver **cualquier error** que implemente `std::error::Error`, y añade el método **`.context()`** para explicar qué estaba intentando hacer el programa cuando ocurrió el fallo:

```rust,ignore
use anyhow::{Context, Result};
use std::fs;

fn cargar_configuracion() -> Result<u16> {
    let contenido = fs::read_to_string("config.txt")
        .context("No se pudo abrir el archivo de configuración 'config.txt'")?;

    let puerto: u16 = contenido
        .trim()
        .parse()
        .context("El contenido de 'config.txt' no es un número de puerto válido")?;

    Ok(puerto)
}

fn main() -> Result<()> {
    let puerto = cargar_configuracion()?;
    println!("Iniciando servicio en puerto {}", puerto);
    Ok(())
}
```

Si `config.txt` no existe, `anyhow` imprimirá una traza clara y estructurada con toda la cadena de causas:

```text
Error: No se pudo abrir el archivo de configuración 'config.txt'

Caused by:
    No such file or directory (os error 2)
```

> **Consejo de arquitectura:** En proyectos grandes es habitual combinar ambos: usar `thiserror` en tus módulos internos de lógica o red para tener errores bien definidos, y `anyhow` en `main.rs` o en la capa de interfaz para recogerlos todos con contexto.

