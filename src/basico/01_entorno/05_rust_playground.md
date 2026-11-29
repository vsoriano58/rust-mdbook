# Rust Playground

A veces quieres probar una idea rápida, verificar cómo funciona una sintaxis concreta o compartir un fragmento de código con otra persona sin crear un proyecto nuevo en tu ordenador. Para eso existe **Rust Playground**.

Es un entorno web oficial accesible desde cualquier navegador en: [play.rust-lang.org](https://play.rust-lang.org/?version=stable&mode=debug&edition=2024)

## Qué puedes hacer en Rust Playground

* **Ejecutar código al instante:** Escribe tu código dentro de `fn main()` y pulsa el botón **Run** (o `Ctrl + Enter`) para ver el resultado en la parte inferior.
* **Probar librerías populares:** El Playground incluye preinstalados los 100 *crates* más populares del ecosistema (como `serde`, `rand` o `tokio`), por lo que puedes importarlos sin configurar nada.
* **Compartir enlaces permanentes:** Al pulsar el botón **Share**, genera una URL única con tu código exacto. Es la herramienta estándar en foros, Discord o GitHub para pedir ayuda mostrando un ejemplo reproducible.
* **Herramientas de formato y análisis:** En el menú **Tools** puedes ejecutar `rustfmt` para formatear tu código automáticamente o `Clippy` para recibir consejos de estilo y mejora.

## Código interactivo en este libro

A lo largo de este libro encontrarás bloques de código con un botón de reproducción (**▶**) en la esquina superior derecha, como este:

```rust
fn main() {
    let lenguaje = "Rust";
    println!("¡Ejecutando {} directamente desde el libro!", lenguaje);
}
```

Pulsa el botón **▶** para ejecutarlo. **mdBook** utiliza internamente el motor de Rust Playground para compilar y mostrarte la salida real sin salir de la página.
