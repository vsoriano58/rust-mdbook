# Tu primer proyecto con Cargo

Aunque existe el compilador `rustc`, en la práctica **nunca compilamos archivos sueltos a mano**. Para todo usamos **Cargo**, el sistema de compilación y gestor de paquetes oficial de Rust.

Cargo se encarga de crear la estructura de carpetas, descargar librerías externas (*crates*), compilar tu código y ejecutar tus pruebas.

## Creando un proyecto nuevo

Abre tu terminal, ve a la carpeta donde guardes tus proyectos y ejecuta:

```bash
cargo new hola_rust
cd hola_rust
```

Cargo habrá generado automáticamente esta estructura:

```text
hola_rust/
├── Cargo.toml
└── src/
    └── main.rs
```

* **`Cargo.toml`:** Es el archivo de configuración del proyecto (en formato TOML). Contiene el nombre, la versión, la edición de Rust y la lista de dependencias externas.
* **`src/main.rs`:** Es el punto de entrada de tu programa. Todo proyecto ejecutable empieza en la función `main`.

Si abres `src/main.rs`, verás el clásico ejemplo inicial:

```rust
fn main() {
    println!("Hello, world!");
}
```

## Los tres comandos diarios de Cargo

Dentro de la carpeta `hola_rust`, usarás constantemente estos tres comandos en tu terminal:

1. **`cargo check`:** Comprueba rápidamente si tu código compila y no tiene errores, **sin generar el archivo ejecutable**. Es muy rápido y lo usarás todo el tiempo mientras escribes código.
2. **`cargo build`:** Compila el proyecto y genera un ejecutable en la carpeta `target/debug/hola_rust`.
3. **`cargo run`:** Compila el código (si hubo cambios) y ejecuta el programa directamente en un solo paso.

Pruébalo ahora mismo ariendo tu terminal en la carpeta del proyecto (**hola_rust**) y ejecuta:

```bash
cargo run
```

Verás cómo Cargo compila el paquete y muestra `Hello, world!` en pantalla.

## Compilación para producción (`--release`)

Por defecto, `cargo build` compila en modo *debug*: tarda muy poco en compilar, pero el programa resultante no está optimizado para velocidad máxima.

Cuando termines un proyecto y quieras el máximo rendimiento posible, añade la bandera `--release`:

```bash
cargo build --release
cargo run --release
```

El ejecutable final se guardará en `target/release/hola_rust`, completamente optimizado.
