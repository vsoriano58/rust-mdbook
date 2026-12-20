# WebAssembly I: La pizarra

**Objetivo**

Se trata de compilar un programa Rust que utiliza Eframe (dibujo de curvas a parir de clicss de ratón) para incrustarlo en una página de `mdBook` y que funcione en el navegador la interacción con el ratón.

**¿Qué propiedades tendría?**

Sería 100% interactiva en tiempo real, exactamente igual que cuando la ejecutas como ventana nativa en tu escritorio.

De hecho, cuando compilas un proyecto eframe/egui a WebAssembly (WASM), no estás generando un vídeo ni una imagen estática: tu código Rust se ejecuta directamente dentro del navegador usando la tarjeta gráfica (WebGL/WebGPU) de tu ordenador.

**¿Cómo se verá dentro de mdBook?**

Lo vemos a continuación.

### Pruébalo en vivo:

<iframe src="../demos/curvas/index.html" width="100%" height="420px" style="border: 1px solid #444; border-radius: 6px;"></iframe>


En el rectángulo superior, puedes leer el código y hacer clic en el lienzo para dibujar las rectas a trazos sin salir del navegador.

**¿Qué ocurre al hacer clic y arrastrar el ratón?**

  - **Eventos en tiempo real**: egui captura los clics, el movimiento del ratón, la rueda de desplazamiento y el teclado directamente desde el elemento `<canvas>` de HTML5. Si tienes programado trazar una curca arrastrando el ratón, funcionará con total fluidez a 60 FPS (o los hercios de tu monitor).
  - **Controles y ventanas internas**: Todos tus botones, deslizadores (sliders), selectores de color e incluso sub-ventanas flotantes de egui se pueden mover, redimensionar y pulsar dentro del recuadro incrustado en tu página de mdBook.
  - **¿Y la `cámara web`?** Incluso podrías acceder a la cámara web desde el navegador (usando `web-sys` en lugar de una librería de escritorio como `nokhwa`), y el navegador simplemente te pediría permiso arriba a la izquierda ("¿Permitir que esta página use tu cámara?").

## Guía para incrustar app gráficas `eframe` (WASM) en `mdBook` {#guia-wasm-mdbook}

¡La aplicación de trazar curvas con el ratón es perfecta para empezar! Visualmente es muy agradecida porque verás cómo responde al instante al mover el cursor dentro de tu libro.

Aquí tienes la guía paso a paso, sin saltarnos ni un detalle, para que lo montes en unos minutos.

**Paso 1: Preparar las herramientas en tu terminal (solo la primera vez)**

Abre una terminal y ejecuta estos dos comandos para añadir el `compilador` a `WebAssembly` de Rust y `trunk` (la herramienta que empaqueta el .wasm y el HTML):

```bash
rustup target add wasm32-unknown-unknown
cargo install trunk
```

**Paso 2: Crear un proyecto limpio para la demo WASM**

Vamos a crear un proyecto independiente (por ejemplo, `demo_curvas`) para no tocar ni estropear el proyecto original que ya tienes funcionando en escritorio:

```bash
cargo new demo_curvas
cd demo_curvas
```

**Paso 3: Configurar Cargo.toml para WebAssembly**

Abre el `Cargo.toml` de `demo_curvas` y déjalo así (la característica "glow" es la que permite dibujar en el navegador mediante WebGL):

```toml
[package]
name = "demo_curvas"
version = "0.1.0"
edition = "2021"

[dependencies]
eframe = { version = "0.31", default-features = false, features = ["glow"] }
wasm-bindgen = "0.2"
wasm-bindgen-futures = "0.4"
web-sys = { version = "0.3", features = ["Window", "Document", "HtmlCanvasElement"] }
log = "0.4"
```
(Nota: Si en tu proyecto original usas una versión anterior de eframe, como "0.29" o "0.30", pon aquí esa misma versión).

**Paso 4: Crear el archivo `index.html` en la raíz de `demo_curvas`**

`trunk` necesita una `plantilla HTML` mínima donde alojar el `<canvas>` de egui. Crea un archivo llamado `index.html` en la carpeta raíz de `demo_curvas` (al lado de Cargo.toml) con este contenido exacto:

**index.html**

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Demo eframe WASM</title>
    <link data-trunk rel="rust" />
    <style>
        html, body {
            margin: 0;
            padding: 0;
            width: 100%;
            height: 100%;
            overflow: hidden;
            background-color: #1e1e1e;
        }
        canvas {
            width: 100%;
            height: 100%;
            display: block;
        }
    </style>
</head>
<body>
    <canvas id="canvas_egui"></canvas>
</body>
</html>
```

**Paso 5: Adaptar src/main.rs para arrancar en web**

En WebAssembly, main arranca `eframe::WebRunner` conectándolo al `<canvas id="canvas_egui">` del HTML. Copia este código en `src/main.rs` (puedes sustituir el contenido de update por tu propio código de curvas si quieres):

```rust
use eframe::egui;

#[derive(Default)]
struct AppCurvas {
    trazos: Vec<Vec<egui::Pos2>>,
}

impl eframe::App for AppCurvas {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        egui::CentralPanel::default().show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.label("Arrastra el ratón para dibujar:");
                if ui.button("Borrar lienzo").clicked() {
                    self.trazos.clear();
                }
            });

            let (response, painter) = ui.allocate_painter(
                ui.available_size(),
                egui::Sense::drag(),
            );

            // Capturar puntos mientras se arrastra el ratón
            if response.drag_started() {
                self.trazos.push(Vec::new());
            }
            if let Some(pos) = response.interact_pointer_pos() {
                if let Some(trazo_actual) = self.trazos.last_mut() {
                    trazo_actual.push(pos);
                }
            }

            // Dibujar las curvas acumuladas
            let estilo_linea = egui::Stroke::new(3.0, egui::Color32::from_rgb(100, 220, 130));
            for trazo in &self.trazos {
                if trazo.len() >= 2 {
                    painter.add(egui::Shape::line(trazo.clone(), estilo_linea));
                }
            }
        });
    }
}

#[cfg(target_arch = "wasm32")]
fn main() {
    use eframe::wasm_bindgen::JsCast as _;

    eframe::WebLogger::init(log::LevelFilter::Debug).ok();
    let web_options = eframe::WebOptions::default();

    wasm_bindgen_futures::spawn_local(async {
        let document = web_sys::window()
            .expect("Sin ventana")
            .document()
            .expect("Sin documento");

        let canvas = document
            .get_element_by_id("canvas_egui")
            .expect("No se encontró canvas_egui")
            .dyn_into::<web_sys::HtmlCanvasElement>()
            .expect("No es un HtmlCanvasElement");

        eframe::WebRunner::new()
            .start(
                canvas,
                web_options,
                Box::new(|_cc| Ok(Box::new(AppCurvas::default()))),
            )
            .await
            .expect("Fallo al iniciar eframe en WASM");
    });
}

#[cfg(not(target_arch = "wasm32"))]
fn main() {}
```

**Paso 6: Compilar con trunk (¡El truco de la ruta relativa!)**

Este es el paso más importante para que funcione dentro de mdBook: debes pasarle `--public-url ./` para que el HTML busque el archivo `.wasm `en su misma carpeta y no en la raíz del servidor.

Ejecuta en la carpeta `demo_curvas`:

```bash
trunk build --release --public-url ./
```

Esto creará una carpeta llamada dist/ dentro de demo_curvas con 3 o 4 archivos listos para web (index.html, .js y .wasm).

**Paso 7: Meterlo en tu mdBook**

1. Ve a la carpeta `src/` de tu mdBook y crea una subcarpeta `demos/curvas/` (por ejemplo: mi_libro/src/demos/curvas/).
2. Copia todo el contenido de la carpeta `dist/` dentro de `mi_libro/src/demos/curvas/`.
3. En la página .md donde quieras mostrarlo, pega este `<iframe>`:

**Demo interactiva en vivo**

```
<iframe src="../../demos/curvas/index.html" width="100%" height="420px" style="border: 1px solid #444; border-radius: 6px;"></iframe>
```

4. Arranca mdbook serve, ve a esa página y ¡a dibujar curvas con el ratón!

<iframe src="../demos/curvas/index.html" width="100%" height="420px" style="border: 1px solid #444; border-radius: 6px;"></iframe>

**Descargate el proyectos Rust desde aqui:**

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-29/demo_curvas" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: La Pizarra</a>