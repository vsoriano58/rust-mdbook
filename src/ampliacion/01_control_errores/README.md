# Control de errores profesional

Bienvenido al **Nivel 2: Ampliación**. Ya sabes escribir programas en Rust que compilan y funcionan. Ahora daremos el salto hacia la escritura de código robusto, resiliente y preparado para entornos reales.

En aplicaciones de red o interfaces gráficas, un programa nunca debe cerrarse de golpe porque un archivo no exista o un paquete de red llegue corrupto. Rust obliga a tratar los fallos como valores de primera clase mediante `Option` y `Result`, y dominar sus herramientas te permitirá escribir código limpiísimo sin bloques `match` interminables.

En este capítulo aprenderás:

* Cuándo es legítimo usar `.unwrap()` o `.expect()` y por qué evitarlos en producción.
* Cómo funciona internamente el **operador `?`** y el trait `From` para unificar distintos tipos de error.
* Cómo encadenar y transformar valores con **combinadores funcionales** (`.map()`, `.and_then()`, `.ok_or()`, etc.).
* Cómo diseñar **errores personalizados** idiomáticos implementando `Display` y `std::error::Error`.
* Cómo utilizar los dos *crates* estándar de la industria: **`thiserror`** (para librerías) y **`anyhow`** (para aplicaciones).

¡Elevemos el nivel de nuestro código!

