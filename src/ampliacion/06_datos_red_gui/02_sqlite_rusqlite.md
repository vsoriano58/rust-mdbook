# Persistencia ligera con SQLite (`rusqlite`)

Para guardar registros históricos, configuraciones complejas o inventarios sin necesidad de instalar un servidor de bases de datos externo, **SQLite** es la opción ideal: toda la base de datos vive en un único archivo local.

El *crate* más utilizado en Rust para trabajar con SQLite es **`rusqlite`**.

## Instalación

La característica `bundled` compila SQLite directamente dentro de tu programa, evitando que el usuario tenga que instalar librerías extra en su sistema operativo:

```bash
cargo add rusqlite --features bundled
```

## Crear tablas, insertar y consultar

```rust,edition2024
use rusqlite::{params, Connection, Result};

#[derive(Debug)]
struct Dispositivo {
    id: i32,
    nombre: String,
    ip: String,
}

fn main() -> Result<()> {
    // Abre (o crea si no existe) el archivo `red.db`
    let conn = Connection::open("red.db")?;

    // 1. Crear tabla si no existe
    conn.execute(
        "CREATE TABLE IF NOT EXISTS dispositivos (
            id     INTEGER PRIMARY KEY,
            nombre TEXT NOT NULL,
            ip     TEXT NOT NULL
        )",
        [],
    )?;

    // 2. Insertar datos usando parámetros seguros (`params!`) para evitar inyección SQL
    conn.execute(
        "INSERT INTO dispositivos (nombre, ip) VALUES (?1, ?2)",
        params!["Router Principal", "192.168.1.1"],
    )?;

    // 3. Consultar filas y mapearlas a nuestra struct
    let mut stmt = conn.prepare("SELECT id, nombre, ip FROM dispositivos")?;
    let dispositivos_iter = stmt.query_map([], |fila| {
        Ok(Dispositivo {
            id: fila.get(0)?,
            nombre: fila.get(1)?,
            ip: fila.get(2)?,
        })
    })?;

    for disp in dispositivos_iter {
        println!("Registro encontrado: {:?}", disp?);
    }

    Ok(())
}
```

**¿Dónde se guarda la base de datos? (Disco vs. Memoria)**

Al ejecutar este ejemplo interactivo desde el libro, el código se compila y corre en un entorno aislado (`Rust Playground`). Aunque `Connection::open("red.db")` crea un archivo físico en el disco de ese servidor temporal, este se destruye en cuanto termina la ejecución. Si copias este código a un proyecto local en tu ordenador, verás aparecer el archivo `red.db` en la raíz de tu carpeta y los datos persistirán entre ejecuciones.

Si en tus propios proyectos o tests necesitas una base de datos **ultra rápida, temporal** y que viva exclusivamente en la **memoria RAM** (sin tocar el disco duro), solo tienes que cambiar la línea de conexión por:

```rust
// Crea una base de datos temporal en memoria RAM que desaparece al cerrar la conexión
let conn = Connection::open_in_memory("red.db")?;
```



