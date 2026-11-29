# Arquitectura de componentes, propiedades y callbacks

La clave para mantener limpio un proyecto en Slint es dividir la interfaz en **componentes pequeños y reutilizables** (como un indicador de sensor, un botón personalizado o una tarjeta de estado) en lugar de escribir toda la ventana en un único bloque gigante.

## Flujo de datos en Slint (`in`, `out`, `in-out`)

Cada componente puede exponer propiedades tipadas hacia el exterior o hacia Rust indicando su dirección de flujo:

* **`in property <T>`:** Rust (o un componente padre) escribe el valor, y el componente lo muestra en pantalla.
* **`out property <T>`:** El componente calcula o produce un valor que Rust puede leer.
* **`in-out property <T>`:** Lectura y escritura bidireccional.
* **`callback nombre(...)`:** Evento que el componente dispara hacia Rust (por ejemplo, cuando el usuario pulsa un interruptor).

## Interfaces Declarativas y Reactivas con `Slint`

A diferencia de `egui` (donde reconstruimos la interfaz en cada fotograma mediante código Rust imperativo), **Slint** sigue un enfoque **declarativo y reactivo**: definimos la estructura visual, los estilos y las reglas de actualización en un lenguaje de marcado propio (`.slint`), y el compilador de Slint traduce ese diseño directamente a código Rust nativo optimizado antes de compilar nuestra aplicación.

En este ejemplo construiremos un **Monitor de Planta Industrial** con tarjetas reutilizables (`TarjetaSensor`) que cambian de color automáticamente cuando los valores superan un umbral de alerta, junto con un interruptor (`Switch`) conectado a Rust mediante un *callback*.

---

### Creación del proyecto y estructura de archivos

Crea un nuevo proyecto binario con Cargo y añade **`slint`** como dependencia normal y **`slint-build`** como dependencia de compilación (`--build`):

```bash
cargo new monitor_slint
cd monitor_slint

cargo add slint
cargo add --build slint-build
```

A continuación, crea la carpeta `ui/` en la raíz del proyecto y organiza los archivos con la siguiente estructura exacta:

```text
monitor_slint/
├── Cargo.toml
├── build.rs          <-- Compila el archivo .slint antes que src/main.rs
├── src/
│   └── main.rs       <-- Lógica en Rust y conexión de eventos
└── ui/
    └── panel.slint   <-- Diseño declarativo de la interfaz
```

---

### Archivo de diseño (`ui/panel.slint`)

Crea el fichero `ui/panel.slint` con la definición del componente reutilizable `TarjetaSensor` y la ventana principal `PanelSensores`:

```slint
import { VerticalBox, HorizontalBox, Switch } from "std-widgets.slint";

// 1. Definimos un componente reutilizable
component TarjetaSensor inherits Rectangle {
    in property <string> titulo: "Sensor";
    in property <float> valor: 0.0;
    in property <string> unidad: "°C";
    in property <bool> alerta: false;

    height: 90px;
    border-radius: 8px;
    border-width: 2px;
    // Cambio reactivo de color según si hay alerta
    border-color: root.alerta ? #ef5350 : #37474f;
    background: #1e242b;

    VerticalBox {
        padding: 12px;
        Text {
            text: root.titulo;
            color: #90a4ae;
            font-size: 13px;
        }
        Text {
            text: Math.round(root.valor * 10) / 10 + " " + root.unidad;
            color: root.alerta ? #ff8a80 : #ffffff;
            font-size: 24px;
            font-weight: 700;
        }
    }
}

// 2. Ventana principal que instancia varias tarjetas
export component PanelSensores inherits Window {
    title: "Monitor de Planta";
    width: 460px;
    height: 220px;
    background: #12161b;

    in property <float> temp-caldera: 45.2;
    in property <float> presion-linea: 3.8;
    callback alternar-bomba(bool);

    VerticalBox {
        padding: 16px;
        spacing: 16px;

        HorizontalBox {
            spacing: 12px;
            TarjetaSensor {
                titulo: "Temperatura Caldera";
                valor: root.temp-caldera;
                unidad: "°C";
                alerta: root.temp-caldera > 80.0;
            }
            TarjetaSensor {
                titulo: "Presión Línea";
                valor: root.presion-linea;
                unidad: "bar";
                alerta: root.presion-linea > 6.0;
            }
        }

        Switch {
            text: "Activar Bomba de Refrigeración";
            toggled => {
                root.alternar-bomba(self.checked);
            }
        }
    }
}
```

---

### Script de compilación (`build.rs`)

Crea el archivo `build.rs` en la raíz del proyecto (al mismo nivel que `Cargo.toml`). Cargo ejecutará este *script* automáticamente antes de compilar tu código Rust para transformar `ui/panel.slint` en estructuras y métodos de Rust:

```rust,ignore
fn main() {
    slint_build::compile("ui/panel.slint").expect("Error al compilar la interfaz Slint");
}
```

---

### Código principal en Rust (`src/main.rs`)

En `src/main.rs` importamos el código generado por `build.rs` mediante la macro `slint::include_modules!()`, instanciamos la ventana `PanelSensores` y reaccionamos cuando el usuario pulsa el interruptor de la bomba:

```rust,ignore
slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    // Instanciamos la ventana principal definida en ui/panel.slint
    let ui = PanelSensores::new()?;

    // Obtenemos un puntero débil (Weak) a la UI para usarlo dentro del closure sin crear ciclos
    let ui_handle = ui.as_weak();

    // Conectamos el callback `alternar-bomba` definido en el archivo .slint
    ui.on_alternar_bomba(move |activada| {
        if let Some(ui) = ui_handle.upgrade() {
            if activada {
                println!("💧 Bomba de refrigeración ENCENDIDA -> Enfriando caldera...");
                ui.set_temp_caldera(42.5);
                ui.set_presion_linea(3.2);
            } else {
                println!("🔥 Bomba de refrigeración APAGADA -> ¡Subida térmica simulada!");
                ui.set_temp_caldera(86.4); // Supera 80.0 -> Activa alerta roja en la tarjeta
                ui.set_presion_linea(6.8); // Supera 6.0 -> Activa alerta roja en la tarjeta
            }
        }
    });

    // Arrancamos el bucle de eventos de la ventana
    ui.run()
}
```

---

### Claves técnicas a destacar

* **Conversión automática de nombres (`kebab-case` → `snake_case`):** En el lenguaje `.slint` es habitual escribir identificadores con guiones medios (`temp-caldera`, `alternar-bomba`). Al generar código Rust, Slint los convierte automáticamente a guiones bajos y genera *getters*, *setters* y manejadores de eventos tipados (`set_temp_caldera(f32)`, `get_temp_caldera()`, `on_alternar_bomba(...)`).
* **Reactividad sin lógica manual en Rust:** Observa que en `src/main.rs` en ningún momento cambiamos el color de los bordes ni el color del texto. En `ui/panel.slint` declaramos `alerta: root.temp-caldera > 80.0;` y `border-color: root.alerta ? #ef5350 : #37474f;`. En cuanto Rust llama a `ui.set_temp_caldera(86.4)`, Slint recalcula automáticamente la condición y repinta la tarjeta en rojo.
* **Uso de `ui.as_weak()` en los *closures*:** Como `ui` es dueño del *closure* que registra en `on_alternar_bomba`, pasar directamente una referencia fuerte (`ComponentHandle`) crearía un ciclo de referencias en memoria. El patrón estándar en Slint es clonar una referencia débil con **`ui.as_weak()`** y recuperarla temporalmente dentro del evento mediante **`ui_handle.upgrade()`**.
* **Cero sobrecarga en tiempo de ejecución:** A diferencia de soluciones basadas en navegadores web (como Electron o Tauri), Slint no incrusta un motor web ni JavaScript; compila el árbol de componentes directamente a código máquina nativo de Rust, lo que lo hace ideal tanto para aplicaciones de escritorio ligeras como para sistemas embebidos.

---

### Cómo probarlo

1. Ejecuta `cargo run` en la terminal. La primera compilación tardará un poco más mientras compila el motor gráfico de Slint, pero las siguientes serán muy rápidas.
2. Verás la ventana **"Monitor de Planta"** con dos tarjetas oscuras mostrando `45.2 °C` y `3.8 bar` en estado normal.
3. **Haz clic en el interruptor (*Switch*)** *"Activar Bomba de Refrigeración"*:
   * Al **encenderlo**, la terminal mostrará el mensaje de refrigeración y los valores bajarán a `42.5 °C` y `3.2 bar`.
   * Al **apagarlo**, simulamos un sobrecalentamiento (`86.4 °C` y `6.8 bar`): verás cómo **ambas tarjetas cambian inmediatamente su borde y texto a rojo alerta** sin haber escrito una sola línea de dibujo en Rust.


La imagen del monitor de planta que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/slint_01.png" alt="Ventana egui" width="540" style="mix-blend-mode: lighten;">
</div>

