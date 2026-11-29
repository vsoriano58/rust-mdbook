# Documentación profesional (`cargo doc`)

En Rust, la documentación es una herramienta de primera clase integrada en el compilador. Cualquier comentario que empiece con **tres barras `///`** justo encima de una función, estructura o módulo se convierte automáticamente en documentación oficial en formato Markdown.

## Comentarios de documentación y *Doctests*

Dentro de un comentario `///` puedes añadir secciones como `# Ejemplos`, `# Errores` o `# Panics`. 

Lo más sorprendente de Rust es que **los bloques de código dentro de tus comentarios son compilados y ejecutados automáticamente como pruebas** cuando lanzas `cargo test`. A esto se le llama **Doctests**: garantiza que tus ejemplos de documentación nunca queden desactualizados ni rotos.

```rust
/// Calcula el precio final tras aplicar un porcentaje de descuento
/// # Argumentos
///
/// * `precio` - El importe original en euros.
/// * `porcentaje` - El descuento a aplicar (entre 0.0 y 100.0).
///
/// # Ejemplos
///
/// ```
/// let final_precio = prueba_doc::aplicar_descuento(100.0, 20.0);
/// assert_eq!(final_precio, 80.0);
/// ```
pub fn aplicar_descuento(precio: f64, porcentaje: f64) -> f64 {
    precio * (1.0 - (porcentaje / 100.0))
}
```

> **Nota:** Para documentar el módulo o el *crate* completo desde la primera línea de un archivo (`lib.rs` o `main.rs`), se utilizan comentarios con exclamación **`//!`**.

#### Pruébalo tú mismo en tu terminal

Si quieres ver en acción tanto la página web de documentación como la ejecución automática del ejemplo de arriba, crea un proyecto de biblioteca de prueba en tu ordenador:

1. **Crea una biblioteca nueva** (recuerda que los *doc-tests* necesitan un `src/lib.rs`):
   ```bash
   cargo new prueba_doc --lib
   cd prueba_doc
   ```

2. **Sustituye el contenido de `src/lib.rs`** por el siguiente código:
   ```rust
   /// Calcula el precio final tras aplicar un porcentaje de descuento.
   ///
   /// # Argumentos
   ///
   /// * `precio` - El importe original en euros.
   /// * `porcentaje` - El descuento a aplicar (entre 0.0 y 100.0).
   ///
   /// # Ejemplos
   ///
   /// ```
   /// let final_precio = prueba_doc::aplicar_descuento(100.0, 20.0);
   /// assert_eq!(final_precio, 80.0);
   /// ```
   pub fn aplicar_descuento(precio: f64, porcentaje: f64) -> f64 {
       precio * (1.0 - (porcentaje / 100.0))
   }
   ```

3. **Ejecuta el ejemplo de la documentación como un test real:**
   ```bash
   cargo test --doc
   ```
   Verás en la terminal una sección llamada `Doc-tests prueba_doc` confirmando que el ejemplo dentro del comentario `///` ha compilado y pasado el `assert_eq!` con éxito (`test result: ok. 1 passed`).

4. *(Opcional)* **Genera y abre la documentación en tu navegador:**
   ```bash
   cargo doc --no-deps --open
   ```




## Generar y abrir la web de documentación

Ejecuta este comando en la terminal de tu proyecto:

```bash
cargo doc --open
```

Cargo generará una página web estática completa (con el mismo aspecto exacto que `docs.rs`, incluyendo buscador instantáneo y enlaces entre tipos) y la abrirá automáticamente en tu navegador. Si añades `--no-deps`, generará únicamente la documentación de tu código sin incluir la de las librerías externas.

