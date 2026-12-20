# Primeros pasos en GUI declarativa con `Slint`

Mientras que `eframe` apuesta por el modo inmediato escrito 100% en código Rust, **Slint** sigue un enfoque **declarativo moderno** (similar a QML o SwiftUI): separas por completo el diseño visual de la lógica de negocio.

* **Diseño visual (`.slint`):** Describes ventanas, botones, animaciones y estilos en un lenguaje declarativo limpio con vista previa en tiempo real.
* **Lógica (`.rs`):** Conectas las propiedades y eventos de la interfaz directamente con tu código Rust compilado a velocidad nativa.

## Estructura de un proyecto con Slint

En `Cargo.toml` añadimos `slint` como dependencia normal y `slint-build` como dependencia de compilación (`[build-dependencies]`):

```toml
[dependencies]
slint = "1.8"

[build-dependencies]
slint-build = "1.8"
```

### 1. El archivo de diseño (`ui/ventana.slint`)

```slint
import { Button, VerticalBox } from "std-widgets.slint";

export component VentanaPrincipal inherits Window {
    title: "Demo Slint + Rust";
    width: 320px;
    height: 180px;

    // Propiedad reactiva conectada con Rust
    in-out property <int> contador: 0;
    // Evento (callback) que llamará al código Rust al pulsar el botón
    callback boton-pulsado();

    VerticalBox {
        alignment: center;
        Text {
            text: "Pulsaciones: " + root.contador;
            font-size: 20px;
            horizontal-alignment: center;
        }
        Button {
            text: "Sumar +1";
            clicked => { root.boton-pulsado(); }
        }
    }
}
```

### 2. El script de compilación (`build.rs` en la raíz del proyecto)

```rust,ignore
fn main() {
    slint_build::compile("ui/ventana.slint").unwrap();
}
```

### 3. La lógica en Rust (`src/main.rs`)

```rust,ignore
slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    let ui = VentanaPrincipal::new()?;

    // Creamos un manejador débil para actualizar la UI desde el callback
    let ui_handle = ui.as_weak();
    ui.on_boton_pulsado(move || {
        if let Some(ventana) = ui_handle.upgrade() {
            let actual = ventana.get_contador();
            ventana.set_contador(actual + 1);
        }
    });

    ui.run()
}
```

---

¡Enhorabuena! Has completado todo el **Nivel 2: Ampliación**. Ya tienes las herramientas profesionales necesarias para abordar los módulos especializados de redes e interfaces gráficas.

### Cómo montar y ejecutar este proyecto Slint con Cargo

A diferencia de los proyectos habituales donde todo vive dentro de `src/`, **Slint** utiliza un paso previo de compilación para traducir el archivo visual `.slint` a código Rust nativo antes de compilar tu programa. Por eso verás dos novedades en la estructura del proyecto: el archivo `build.rs` en la raíz y la carpeta `ui/`.

#### 1. Estructura de directorios y archivos

Así es como debe quedar la jerarquía de tu proyecto una vez creados todos los ficheros:

```text
demo_slint/
├── Cargo.toml          <-- Dependencias (`slint` y `slint-build`)
├── build.rs            <-- Script que compila la interfaz antes que `main.rs`
├── ui/
│   └── ventana.slint   <-- Diseño visual declarativo de la ventana
└── src/
    └── main.rs         <-- Lógica de la aplicación en Rust
```

#### 2. Paso a paso para ponerlo en marcha en tu terminal

Sigue estos cuatro pasos en orden para crear y lanzar la aplicación desde cero:

1. **Crea el proyecto y entra en su carpeta:**
   ```bash
   cargo new demo_slint
   cd demo_slint
   ```

2. **Añade las dependencias en `Cargo.toml`:**
   Puedes abrir `Cargo.toml` y pegar las secciones `[dependencies]` y `[build-dependencies]` mostradas arriba, o hacerlo directamente desde la terminal con Cargo:
   ```bash
   cargo add slint@1.8
   cargo add --build slint-build@1.8
   ```

3. **Crea la carpeta `ui/` y los tres archivos de código:**
   * Crea el directorio `ui` en la raíz del proyecto (`mkdir ui`) y guarda dentro el diseño en **`ui/ventana.slint`**.
   * Crea el archivo **`build.rs`** en la raíz del proyecto (al mismo nivel que `Cargo.toml`, **no** dentro de `src/`).
   * Sustituye el contenido de **`src/main.rs`** por la lógica en Rust.

4. **Compila y ejecuta:**
   ```bash
   cargo run
   ```
   *(La primera compilación tardará un par de minutos mientras Cargo descarga y compila el motor gráfico de Slint; las siguientes serán casi instantáneas).*

> **Consejo para Visual Studio Code (Vista previa en tiempo real):** Si utilizas **VS Code**, te recomendamos instalar la extensión oficial **Slint** desde el *Marketplace* (`Slint.slint`). Además de ofrecer resaltado de sintaxis y autocompletado para los archivos `.slint`, incluye un botón de **vista previa en vivo** (*Show Preview*) en la esquina superior derecha del editor que te permitirá ver cómo va quedando tu ventana en tiempo real mientras escribes el diseño, sin necesidad de compilar todo el proyecto Rust cada vez.

> **¿Cómo funciona la magia por detrás?** Al ejecutar `cargo run`, Cargo detecta automáticamente la existencia de `build.rs` y lo ejecuta primero. Ese script compila `ui/ventana.slint` y genera por detrás la `struct VentanaPrincipal` con sus métodos `get_contador()`, `set_contador()` y `on_boton_pulsado()`, que luego importas en `src/main.rs` gracias a la macro `slint::include_modules!();`.
