# Modelos de datos (`ListView`), animaciones y temas en Slint

Cuando construyes aplicaciones reales de monitorización o control en Rust, necesitas ir más allá de las etiquetas estáticas: las listas de eventos crecen dinámicamente, las barras de estado deben transicionar con suavidad y el usuario espera poder alternar entre modo claro y oscuro.

En este capítulo profundizaremos en estas tres capacidades clave de Slint a través de tres proyectos completos y ejecutables.

---

## Modelos de datos dinámicos (`ListView` y `VecModel`)

Cuando trabajas con registros de eventos o listas de dispositivos conectados que cambian dinámicamente desde Rust, no puedes escribir cada fila a mano en el archivo `.slint`. Para eso existen los **Modelos de Datos** combinados con **`ListView`**.

A diferencia de un bucle convencional, `ListView` es una **lista virtualizada**: aunque tu vector en Rust tenga 10.000 eventos, Slint solo crea y renderiza los elementos visuales que caben en la zona visible de la ventana, manteniendo un consumo mínimo de memoria y máxima fluidez al hacer *scroll*.

### Estructura del proyecto

```bash
cargo new slint_modelos
cd slint_modelos

cargo add slint
cargo add --build slint-build
```

Organiza los archivos con la siguiente estructura:

```text
slint_modelos/
├── Cargo.toml
├── build.rs
├── src/
│   └── main.rs
└── ui/
    └── visor_logs.slint
```

### Archivo `build.rs`

```rust,ignore
fn main() {
    slint_build::compile("ui/visor_logs.slint").expect("Error al compilar visor_logs.slint");
}
```

### Archivo de diseño (`ui/visor_logs.slint`)

En el archivo `.slint`, exportamos una estructura (`export struct`) para que Rust pueda instanciarla directamente, declaramos una propiedad de tipo array `[RegistroEvento]` y añadimos un botón para probar la inserción dinámica de filas:

```slint
import { ListView, VerticalBox, Button } from "std-widgets.slint";

export struct RegistroEvento {
    hora: string,
    mensaje: string,
    critico: bool,
}

export component VisorLogs inherits Window {
    title: "Visor de Logs Dinámico";
    width: 440px;
    height: 340px;
    background: #161b22;

    in property <[RegistroEvento]> eventos;
    callback agregar-evento();

    VerticalBox {
        padding: 12px;
        spacing: 10px;

        Text {
            text: "Historial de Eventos";
            color: #f0f6fc;
            font-size: 18px;
            font-weight: 700;
        }

        ListView {
            for ev in root.eventos : Rectangle {
                height: 32px;
                background: ev.critico ? #4a1c1c : #22272e;
                border-radius: 4px;

                HorizontalLayout {
                    padding-left: 8px;
                    spacing: 10px;
                    Text {
                        text: "[" + ev.hora + "]";
                        color: #8b949e;
                        vertical-alignment: center;
                    }
                    Text {
                        text: ev.mensaje;
                        color: ev.critico ? #ff7b72 : #c9d1d9;
                        vertical-alignment: center;
                    }
                }
            }
        }

        Button {
            text: "➕ Simular nuevo evento";
            clicked => {
                root.agregar-evento();
            }
        }
    }
}
```

### Código Rust (`src/main.rs`)

Desde Rust, utilizamos **`slint::VecModel`** envuelto en un `std::rc::Rc` para añadir, modificar o eliminar elementos en tiempo de ejecución; la interfaz detecta la mutación y se actualiza automáticamente:

```rust,ignore
use slint::{Model, ModelRc, SharedString, VecModel};
use std::rc::Rc;

slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    let ui = VisorLogs::new()?;

    // 1. Creamos el modelo dinámico en Rust
    let modelo = Rc::new(VecModel::from(vec![
        RegistroEvento {
            hora: SharedString::from("10:00:01"),
            mensaje: SharedString::from("Servidor TCP iniciado"),
            critico: false,
        },
        RegistroEvento {
            hora: SharedString::from("10:02:15"),
            mensaje: SharedString::from("Temperatura alta detectada"),
            critico: true,
        },
    ]));

    // 2. Conectamos el modelo con la propiedad `eventos` de Slint
    ui.set_eventos(ModelRc::from(modelo.clone()));

    // 3. Podemos añadir elementos en el arranque...
    modelo.push(RegistroEvento {
        hora: SharedString::from("10:05:00"),
        mensaje: SharedString::from("Refrigeración activada"),
        critico: false,
    });

    // 4. ...o de forma reactiva cuando el usuario pulsa un botón
    let modelo_clonado = modelo.clone();
    ui.on_agregar_evento(move || {
        let total = modelo_clonado.row_count() + 1;
        let es_critico = total % 3 == 0; // Cada tercer evento será crítico

        modelo_clonado.push(RegistroEvento {
            hora: SharedString::from(format!("10:0{}:30", total)),
            mensaje: SharedString::from(if es_critico {
                format!("Alerta de umbral en nodo #{}", total)
            } else {
                format!("Telemetría recibida #{}", total)
            }),
            critico: es_critico,
        });
    });

    ui.run()
}
```

### Claves técnicas y cómo probarlo

* **`SharedString`:** Slint utiliza su propio tipo de cadena optimizado con conteo de referencias (`SharedString`) para evitar copias innecesarias al cruzar la frontera entre Rust y la interfaz gráfica.
* **`Rc<VecModel<T>>` y `ModelRc<T>`:** Al conservar una copia de `Rc<VecModel>` en Rust (`modelo_clonado`) y entregar un `ModelRc` a Slint, ambos comparten el acceso al mismo vector en el hilo principal. Cada llamada a `modelo.push(...)` notifica internamente al `ListView` para que dibuje la nueva fila.
* **Prueba:** Ejecuta `cargo run`. Verás los 3 eventos iniciales y, cada vez que pulses el botón **"➕ Simular nuevo evento"**, aparecerá una nueva fila al instante (alternando filas normales y críticas en rojo).

La imagen del visor de logs dinámico que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/slint_02.png" alt="Ventana egui" width="480" style="mix-blend-mode: lighten;">
</div>

---

## Animaciones suaves con `animate`

En Slint no necesitas calcular fotogramas ni interpolaciones matemáticas a mano como en `egui`. Animar cualquier propiedad visual (ancho, alto, posición `x`/`y`, opacidad o colores) requiere una sola declaración mediante la palabra clave **`animate`**.

Cada vez que el valor de una propiedad animada cambia (ya sea por interacción del usuario o desde Rust), Slint calcula automáticamente la transición suave durante el tiempo indicado.

### Estructura del proyecto

```bash
cargo new slint_animaciones
cd slint_animaciones

cargo add slint
cargo add --build slint-build
```

```text
slint_animaciones/
├── Cargo.toml
├── build.rs
├── src/
│   └── main.rs
└── ui/
    └── animacion.slint
```

### Archivo `build.rs`

```rust,ignore
fn main() {
    slint_build::compile("ui/animacion.slint").expect("Error al compilar animacion.slint");
}
```

### Archivo de diseño (`ui/animacion.slint`)

Construiremos un medidor de carga de CPU con botones para variar el porcentaje y observar cómo tanto el ancho de la barra como su color transicionan suavemente:

```slint
import { VerticalBox, HorizontalBox, Button } from "std-widgets.slint";

export component MedidorCarga inherits Window {
    title: "Animaciones en Slint";
    width: 380px;
    height: 180px;
    background: #12161b;

    in-out property <float> nivel-carga: 0.35;

    VerticalBox {
        padding: 20px;
        spacing: 16px;

        Text {
            text: "Carga del Sistema: " + Math.round(root.nivel-carga * 100) + "%";
            color: #ffffff;
            font-size: 16px;
            font-weight: 700;
        }

        // Contenedor fondo de la barra (300px fijos)
        Rectangle {
            width: 300px;
            height: 24px;
            background: #263238;
            border-radius: 6px;

            // Barra interior animada
            Rectangle {
                x: 0px;
                width: root.nivel-carga * 300px;
                height: 24px;
                background: root.nivel-carga > 0.8 ? #ef5350 : #66bb6a;
                border-radius: 6px;

                // Interpolación automática en 250ms al cambiar ancho o color
                animate width, background {
                    duration: 250ms;
                    easing: ease-in-out;
                }
            }
        }

        HorizontalBox {
            spacing: 10px;
            Button {
                text: "Reposo (20%)";
                clicked => { root.nivel-carga = 0.20; }
            }
            Button {
                text: "Normal (55%)";
                clicked => { root.nivel-carga = 0.55; }
            }
            Button {
                text: "Sobrecarga (95%)";
                clicked => { root.nivel-carga = 0.95; }
            }
        }
    }
}
```

### Código Rust (`src/main.rs`)

Como toda la lógica de animación reside declarativamente en `.slint`, el código de arranque en Rust es mínimo:

```rust,ignore
slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    let ui = MedidorCarga::new()?;
    ui.run()
}
```

### Claves técnicas y cómo probarlo

* **Curvas de aceleración (`easing`):** Slint soporta curvas estándar como `linear`, `ease-in`, `ease-out` y `ease-in-out` (que acelera suavemente al principio y frena al llegar al destino, dando un aspecto natural).
* **Interpolación de colores:** Al incluir `background` dentro del bloque `animate`, Slint no cambia el color de golpe al cruzar el umbral de `0.8`, sino que realiza un fundido gradual de verde (`#66bb6a`) a rojo (`#ef5350`).
* **Prueba:** Ejecuta `cargo run` y alterna entre los botones **"Reposo (20%)"** y **"Sobrecarga (95%)"**. Observarás cómo la barra se estira y cambia de color progresivamente en un cuarto de segundo.

La animación que debes obtener al ejecutar el programa tiene la siguiente base:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/slint_03.png" alt="Ventana egui" width="480" style="mix-blend-mode: lighten;">
</div>

---

## Temas y paletas dinámicas (`global` y `Palette`)

Para evitar repetir códigos hexadecimales por toda la interfaz y permitir que tu aplicación cambie entre **modo oscuro** y **modo claro** con un solo clic, Slint ofrece dos herramientas fundamentales:

1. **Los *Singletons* globales (`export global Tema`):** Un bloque accesible desde cualquier archivo o componente de la aplicación que centraliza colores, tamaños de fuente y márgenes.
2. **El objeto integrado `Palette`:** Importado desde `"std-widgets.slint"`, permite leer o forzar el esquema de color nativo (`ColorScheme.dark` / `ColorScheme.light`) para que incluso los controles estándar (`Button`, `Switch`, `LineEdit`) cambien su aspecto automáticamente.

### Estructura del proyecto

```bash
cargo new slint_temas
cd slint_temas

cargo add slint
cargo add --build slint-build
```

```text
slint_temas/
├── Cargo.toml
├── build.rs
├── src/
│   └── main.rs
└── ui/
    └── temas.slint
```

### Archivo `build.rs`

```rust,ignore
fn main() {
    slint_build::compile("ui/temas.slint").expect("Error al compilar temas.slint");
}
```

### Archivo de diseño (`ui/temas.slint`)

Definimos un objeto global `Tema` con propiedades reactivas que dependen de `modo-oscuro`, junto con una animación suave en los colores de fondo:

```slint
import { VerticalBox, HorizontalBox, Switch, Button, Palette } from "std-widgets.slint";

// 1. Singleton global con la paleta de nuestra aplicación
export global Tema {
    in-out property <bool> modo-oscuro: true;

    out property <color> fondo-ventana: modo-oscuro ? #0d1117 : #f6f8fa;
    out property <color> fondo-tarjeta: modo-oscuro ? #161b22 : #ffffff;
    out property <color> borde-tarjeta: modo-oscuro ? #30363d : #d0d7de;
    out property <color> texto-principal: modo-oscuro ? #f0f6fc : #1f2328;
    out property <color> texto-secundario: modo-oscuro ? #8b949e : #656d76;
    out property <color> acento: modo-oscuro ? #58a6ff : #0969da;
}

export component PanelTemas inherits Window {
    title: "Gestión de Temas en Slint";
    width: 420px;
    height: 240px;
    background: Tema.fondo-ventana;

    // Sincronizamos el tema de los widgets estándar con nuestro global
    init => {
        Palette.color-scheme = Tema.modo-oscuro ? ColorScheme.dark : ColorScheme.light;
    }

    animate background { duration: 200ms; }

    VerticalBox {
        padding: 20px;
        spacing: 16px;

        HorizontalBox {
            Text {
                text: "Panel de Control";
                color: Tema.texto-principal;
                font-size: 20px;
                font-weight: 700;
                vertical-alignment: center;
            }

            Switch {
                text: Tema.modo-oscuro ? "🌙 Oscuro" : "☀️ Claro";
                checked: Tema.modo-oscuro;
                toggled => {
                    Tema.modo-oscuro = self.checked;
                    Palette.color-scheme = self.checked ? ColorScheme.dark : ColorScheme.light;
                }
            }
        }

        // Tarjeta que consume los colores del global `Tema`
        Rectangle {
            background: Tema.fondo-tarjeta;
            border-color: Tema.borde-tarjeta;
            border-width: 1px;
            border-radius: 8px;
            height: 110px;

            animate background, border-color { duration: 200ms; }

            VerticalBox {
                padding: 14px;
                spacing: 6px;
                Text {
                    text: "Estado de la conexión";
                    color: Tema.texto-secundario;
                    font-size: 13px;
                }
                Text {
                    text: "Enlazado al servidor central";
                    color: Tema.acento;
                    font-size: 16px;
                    font-weight: 600;
                }
            }
        }
    }
}
```

### Código Rust (`src/main.rs`)

Además de permitir cambiar el tema desde el interruptor visual, también podemos leer o modificar el estado del *singleton* `Tema` directamente desde Rust usando `ui.global::<Tema>()`:

```rust,ignore
slint::include_modules!();

fn main() -> Result<(), slint::PlatformError> {
    let ui = PanelTemas::new()?;

    // Ejemplo: podemos consultar el estado inicial del global `Tema` desde Rust
    let es_oscuro = ui.global::<Tema>().get_modo_oscuro();
    println!("🎨 Tema inicial cargado -> Modo oscuro: {}", es_oscuro);

    ui.run()
}
```

### Claves técnicas y cómo probarlo

* **Acceso a globales desde Rust (`ui.global::<Tema>()`):** Al marcar el bloque como `export global Tema`, Slint genera un *trait* en Rust que te permite leer o cambiar el tema programáticamente en cualquier momento mediante `ui.global::<Tema>().set_modo_oscuro(false)`.
* **Sinergia entre `Tema` y `animate`:** Al animar `background` y `border-color` en la ventana y en la tarjeta, el cambio entre modo claro y modo oscuro produce una transición elegante y suave en lugar de un parpadeo brusco.
* **Prueba:** Ejecuta `cargo run` y pulsa el interruptor superior derecho (**"🌙 Oscuro"** / **"☀️ Claro"**). Verás cómo toda la ventana, la tarjeta, los textos y los controles nativos cambian de paleta simultáneamente y con un fundido suave de 200 milisegundos.

La imagen de paletas dinámicas que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/slint_04.png" alt="Ventana egui" width="480" style="mix-blend-mode: lighten;">
</div>

