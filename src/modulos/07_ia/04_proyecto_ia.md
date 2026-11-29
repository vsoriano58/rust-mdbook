# Proyecto final: Asistente inteligente en local con interfaz gráfica

Para cerrar el libro con broche de oro, vamos a construir una aplicación de escritorio completa que integra **todo lo aprendido a lo largo de los tres niveles**: interfaces gráficas nativas, comunicaciones de red, serialización de datos, concurrencia segura e Inteligencia Artificial local.

## ¿Qué vamos a construir y cómo funciona?

Nuestro objetivo es crear un **Asistente de Chat con IA** que se ejecute al 100 % en nuestro ordenador, sin depender de internet ni de servicios externos en la nube.

Si conectáramos directamente la interfaz gráfica con el servidor de IA en el mismo hilo de ejecución, la ventana quedaría completamente congelada cada vez que el modelo tardara unos segundos en pensar su respuesta. Para evitarlo, diseñaremos una **arquitectura desacoplada en dos hilos** comunicados mediante canales seguros de Rust (`std::sync::mpsc`):

1. **Hilo principal (Interfaz Gráfica con `eframe` / `egui`):** Se encarga exclusivamente de dibujar la ventana, leer lo que escribe el usuario y mostrar el historial de mensajes a 60 fotogramas por segundo sin interrupciones.
2. **Hilo trabajador en segundo plano (`std::thread`):** Permanece a la espera de nuevas preguntas. Cuando recibe una, construye una petición HTTP POST con **`reqwest`**, la serializa a JSON con **`serde`**, espera la respuesta del modelo en **Ollama** y la envía de vuelta al hilo gráfico, solicitando un repintado inmediato de la pantalla (`ctx.request_repaint()`).

```text
+-----------------------------------+       Canal mpsc (tx_preguntas)       +-----------------------------------+
|      Hilo Principal (egui)        | ------------------------------------> |    Hilo Trabajador (std::thread)  |
|  - Dibuja chat y barra de texto   |                                       |  - Cliente HTTP (reqwest)         |
|  - Muestra spinner mientras espera| <------------------------------------ |  - Serialización JSON (serde)     |
+-----------------------------------+      Canal mpsc (rx_respuestas)       +-----------------------------------+
                                                                                            |   ^
                                                                                  HTTP POST |   | JSON
                                                                                (/generate) v   | (response)
                                                                            +-----------------------------------+
                                                                            |     Servidor Local Ollama         |
                                                                            |  (127.0.0.1:11434 -> llama3.2)    |
                                                                            +-----------------------------------+
```

---

## Preparación del entorno y del proyecto

### Arrancar el servidor Ollama y descargar el modelo

**¿Necesitamos guardar algún archivo de modelo dentro de nuestra carpeta del proyecto Rust?**
**No.** A diferencia de los capítulos anteriores donde cargábamos un archivo `.onnx` desde el disco, aquí utilizamos **Ollama** como servidor independiente. Ollama gestiona sus propios modelos en una carpeta global del sistema y los expone mediante una API REST local en el puerto `11434`.

Antes de ejecutar nuestra aplicación en Rust, sigue estos dos pasos en una terminal:

1. **Descarga el modelo `llama3.2`** (solo es necesario la primera vez; ocupa unos 2 GB):
   ```bash
   ollama pull llama3.2
   ```
2. **Arranca el servidor de Ollama** para que quede escuchando peticiones en `http://127.0.0.1:11434`:
   ```bash
   ollama serve
   ```
   *(Nota: en Linux o macOS, si Ollama ya se instaló como servicio del sistema en segundo plano, puede indicarte que el puerto `11434` ya está en uso; en ese caso, el servidor ya está listo y no necesitas hacer nada más).*

### Creación del proyecto y dependencias en Rust

Abre otra terminal, crea el proyecto Cargo y añade las tres librerías necesarias con sus características (*features*) correspondientes:

```bash
cargo new asistente_ia_local
cd asistente_ia_local
cargo add eframe
cargo add reqwest --features blocking,json
cargo add serde --features derive
```

### Estructura de directorios y `Cargo.toml`

Al tratarse de una aplicación de escritorio con un único ejecutable, mantendremos la estructura estándar de Cargo:

```text
asistente_ia_local/
├── Cargo.toml
└── src/
    └── main.rs    <-- Interfaz gráfica e hilo de comunicación con Ollama
```

Comprueba que tu archivo `Cargo.toml` incluya las dependencias y *features* activadas:

```toml
[package]
name = "asistente_ia_local"
version = "0.1.0"
edition = "2021"

[dependencies]
eframe = "0.31" # (O la versión instalada por cargo add)
reqwest = { version = "0.12", features = ["blocking", "json"] }
serde = { version = "1.0", features = ["derive"] }
```

---

### Código completo (`src/main.rs`)

Abre `src/main.rs` y sustituye su contenido por el siguiente código:

```rust
use eframe::egui;
use reqwest::blocking::Client;
use serde::{Deserialize, Serialize};
use std::sync::mpsc::{self, Receiver, Sender};
use std::thread;

// Estructura que serializamos a JSON para enviar a la API de Ollama
#[derive(Serialize)]
struct SolicitudChat {
    model: String,
    prompt: String,
    stream: bool,
}

// Estructura donde deserializamos la respuesta JSON de Ollama
#[derive(Deserialize)]
struct RespuestaChat {
    response: String,
}

struct MensajeHistorial {
    autor: String,
    texto: String,
}

struct AsistenteLocalApp {
    entrada_usuario: String,
    historial: Vec<MensajeHistorial>,
    tx_preguntas: Sender<String>,
    rx_respuestas: Receiver<String>,
    pensando: bool,
}

impl AsistenteLocalApp {
    fn new(cc: &eframe::CreationContext<'_>) -> Self {
        // Creamos dos canales unidireccionales para comunicar la GUI con el hilo de red
        let (tx_preguntas, rx_preguntas) = mpsc::channel::<String>();
        let (tx_respuestas, rx_respuestas) = mpsc::channel::<String>();
        let ctx = cc.egui_ctx.clone();

        // Hilo trabajador dedicado a consultar el modelo de IA en segundo plano
        thread::spawn(move || {
            let cliente = Client::new();

            // El bucle se bloquea esperando preguntas sin afectar a la interfaz gráfica
            while let Ok(pregunta) = rx_preguntas.recv() {
                let cuerpo = SolicitudChat {
                    model: String::from("llama3.2"),
                    prompt: pregunta,
                    stream: false,
                };

                let respuesta_texto = match cliente
                    .post("http://127.0.0.1:11434/api/generate")
                    .json(&cuerpo)
                    .send()
                {
                    Ok(resp) => match resp.json::<RespuestaChat>() {
                        Ok(datos) => datos.response,
                        Err(e) => format!("Error leyendo JSON del modelo: {}", e),
                    },
                    Err(_) => String::from(
                        "❌ No se pudo conectar con Ollama en http://127.0.0.1:11434.                          Asegúrate de tenerlo arrancado con 'ollama serve'.",
                    ),
                };

                // Enviamos la respuesta de vuelta al hilo principal
                if tx_respuestas.send(respuesta_texto).is_err() {
                    break;
                }

                // Despertamos a egui para que dibuje la respuesta inmediatamente
                ctx.request_repaint();
            }
        });

        Self {
            entrada_usuario: String::new(),
            historial: vec![MensajeHistorial {
                autor: String::from("IA Local"),
                texto: String::from(
                    "¡Hola! Soy tu asistente ejecutándose en local con Rust. ¿En qué te ayudo?",
                ),
            }],
            tx_preguntas,
            rx_respuestas,
            pensando: false,
        }
    }

    fn enviar_mensaje(&mut self) {
        let texto = self.entrada_usuario.trim().to_string();
        if texto.is_empty() || self.pensando {
            return;
        }

        self.historial.push(MensajeHistorial {
            autor: String::from("Tú"),
            texto: texto.clone(),
        });
        self.entrada_usuario.clear();
        self.pensando = true;

        // Enviamos la consulta al hilo trabajador de forma instantánea
        let _ = self.tx_preguntas.send(texto);
    }
}

impl eframe::App for AsistenteLocalApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Comprobamos sin bloquear (try_recv) si llegó alguna respuesta desde el hilo de IA
        while let Ok(respuesta) = self.rx_respuestas.try_recv() {
            self.historial.push(MensajeHistorial {
                autor: String::from("IA Local"),
                texto: respuesta,
            });
            self.pensando = false;
        }

        // Panel superior con el título y el indicador visual de carga
        egui::TopBottomPanel::top("barra_superior").show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.heading("🧠 Asistente IA Local en Rust");
                if self.pensando {
                    ui.spinner();
                    ui.label("Generando respuesta...");
                }
            });
        });

        // Panel inferior con la caja de texto y el botón de envío
        egui::TopBottomPanel::bottom("barra_entrada").show(ctx, |ui| {
            ui.add_space(6.0);
            ui.horizontal(|ui| {
                let campo = ui.add_sized(
                    [ui.available_width() - 80.0, 28.0],
                    egui::TextEdit::singleline(&mut self.entrada_usuario)
                        .hint_text("Escribe tu consulta y pulsa Enter..."),
                );

                // Permitir enviar pulsando la tecla Enter
                if campo.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                    self.enviar_mensaje();
                }

                if ui
                    .add_enabled(!self.pensando, egui::Button::new("Enviar"))
                    .clicked()
                {
                    self.enviar_mensaje();
                }
            });
            ui.add_space(6.0);
        });

        // Panel central con el historial desplazable de la conversación
        egui::CentralPanel::default().show(ctx, |ui| {
            egui::ScrollArea::vertical()
                .stick_to_bottom(true)
                .show(ui, |ui| {
                    for msg in &self.historial {
                        ui.group(|ui| {
                            ui.strong(&msg.autor);
                            ui.label(&msg.texto);
                        });
                        ui.add_space(4.0);
                    }
                });
        });
    }
}

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default().with_inner_size([560.0, 480.0]),
        ..Default::default()
    };

    eframe::run_native(
        "Asistente IA Rust",
        opciones,
        Box::new(|cc| Ok(Box::new(AsistenteLocalApp::new(cc)))),
    )
}
```

---

## Ejecución y detalles clave del código

Con el servidor Ollama activo en segundo plano, compila y lanza tu aplicación desde la raíz del proyecto:

```bash
cargo run
```

### Conceptos importantes que intervienen en este programa

* **Por qué usamos `reqwest::blocking` en lugar de `async/await`:** Al lanzar nuestro propio hilo dedicado (`thread::spawn`), podemos utilizar el cliente síncrono (`blocking`) de forma sencilla y lineal sin necesidad de arrastrar todo el motor asíncrono de `tokio`, manteniendo el binario más simple y rápido de compilar.
* **`stream: false` en la petición a Ollama:** Por defecto, Ollama envía la respuesta palabra por palabra en múltiples fragmentos JSON. Al indicar `stream: false`, le pedimos que espere a completar la respuesta entera y nos devuelva un único objeto JSON limpio, fácil de deserializar en nuestra estructura `RespuestaChat`.
* **El papel vital de `ctx.request_repaint()`:** Los entornos gráficos de modo inmediato como `egui` ahorran batería y CPU dejando de redibujar la ventana cuando el usuario no mueve el ratón ni pulsa teclas. Llamar a `ctx.request_repaint()` desde el hilo trabajador avisa a la interfaz de que han llegado nuevos datos y debe actualizarse al instante, incluso si el ratón está quieto.
* **Estado bloqueante (`self.pensando`):** Mientras esperamos respuesta, desactivamos el botón *Enviar* (`ui.add_enabled(!self.pensando, ...)`) y mostramos un `ui.spinner()` animado para ofrecer retroalimentación visual al usuario y evitar consultas duplicadas.

---

## Conclusiones y cierre: ¡Has llegado al final del viaje!

A lo largo de este libro has recorrido un camino extraordinario: desde tu primer `println!("Hello, world!")` hasta dominar la gestión de memoria sin recolector de basura, levantar servidores concurrentes TCP/UDP, controlar hardware en una Raspberry Pi, procesar imágenes y vídeo con OpenCV, ejecutar inferencias matemáticas con ONNX y Candle, e integrar modelos de Inteligencia Artificial generativa dentro de interfaces gráficas nativas.

### ¿Qué te llevas de este recorrido?

1. **Seguridad y confianza al compilar:** Si tu código compila en Rust, tienes la garantía de que está libre de condiciones de carrera en hilos y de los errores de memoria más peligrosos de la programación de sistemas.
2. **Un ecosistema versátil:** Has comprobado que con un mismo lenguaje y una única herramienta (`cargo`) puedes programar desde microcontroladores y redes hasta aplicaciones visuales con IA.
3. **Control total sobre el rendimiento:** Sabes exactamente qué ocurre en cada hilo, cada asignación de memoria y cada petición de red de tus programas.

Rust es un lenguaje exigente al principio, pero ahora cuentas con una base sólida, moderna y práctica para construir cualquier sistema que imagines con velocidad y seguridad absolutas. **¡Enhorabuena y feliz programación!**




















---  --------------------------------

# Proyecto: Asistente inteligente o clasificador visual en local

Para cerrar el libro con broche de oro, integraremos **todo lo aprendido a lo largo de los tres niveles**:
* **Interfaz nativa en `eframe` (`egui`):** Una ventana de chat limpia y responsiva.
* **Red y serialización (`reqwest` + `serde`):** Comunicación HTTP en segundo plano con un modelo local en **Ollama** (`http://127.0.0.1:11434`).
* **Concurrencia sin bloqueos (`std::thread` + canales `mpsc`):** Mientras la IA piensa y genera la respuesta, la interfaz sigue funcionando a 60 FPS sin congelarse.

## Requisitos previos

1. Tener **Ollama** instalado en tu equipo y haber descargado un modelo ligero ejecutando en tu terminal:
   ```bash
   ollama run llama3.2
   ```
2. Añadir las dependencias al proyecto Cargo:
   ```bash
   cargo add eframe
   cargo add reqwest --features blocking,json
   cargo add serde --features derive
   ```

## Código completo (`src/main.rs`)

```rust,ignore
use eframe::egui;
use reqwest::blocking::Client;
use serde::{Deserialize, Serialize};
use std::sync::mpsc::{self, Receiver, Sender};
use std::thread;

#[derive(Serialize)]
struct SolicitudChat {
    model: String,
    prompt: String,
    stream: bool,
}

#[derive(Deserialize)]
struct RespuestaChat {
    response: String,
}

struct MensajeHistorial {
    autor: String,
    texto: String,
}

struct AsistenteLocalApp {
    entrada_usuario: String,
    historial: Vec<MensajeHistorial>,
    tx_preguntas: Sender<String>,
    rx_respuestas: Receiver<String>,
    pensando: bool,
}

impl AsistenteLocalApp {
    fn new(cc: &eframe::CreationContext<'_>) -> Self {
        let (tx_preguntas, rx_preguntas) = mpsc::channel::<String>();
        let (tx_respuestas, rx_respuestas) = mpsc::channel::<String>();
        let ctx = cc.egui_ctx.clone();

        // Hilo trabajador dedicado a consultar el modelo de IA en segundo plano
        thread::spawn(move || {
            let cliente = Client::new();

            while let Ok(pregunta) = rx_preguntas.recv() {
                let cuerpo = SolicitudChat {
                    model: String::from("llama3.2"),
                    prompt: pregunta,
                    stream: false,
                };

                let respuesta_texto = match cliente
                    .post("http://127.0.0")
                    .json(&cuerpo)
                    .send()
                {
                    Ok(resp) => match resp.json::<RespuestaChat>() {
                        Ok(datos) => datos.response,
                        Err(e) => format!("Error leyendo JSON del modelo: {}", e),
                    },
                    Err(_) => String::from(
                        "❌ No se pudo conectar con Ollama en http://127.0.0.1:11434. \
                         Asegúrate de tenerlo arrancado.",
                    ),
                };

                if tx_respuestas.send(respuesta_texto).is_err() {
                    break;
                }
                ctx.request_repaint();
            }
        });

        Self {
            entrada_usuario: String::new(),
            historial: vec![MensajeHistorial {
                autor: String::from("IA Local"),
                texto: String::from("¡Hola! Soy tu asistente ejecutándose en local con Rust. ¿En qué te ayudo?"),
            }],
            tx_preguntas,
            rx_respuestas,
            pensando: false,
        }
    }

    fn enviar_mensaje(&mut self) {
        let texto = self.entrada_usuario.trim().to_string();
        if texto.is_empty() || self.pensando {
            return;
        }

        self.historial.push(MensajeHistorial {
            autor: String::from("Tú"),
            texto: texto.clone(),
        });
        self.entrada_usuario.clear();
        self.pensando = true;

        let _ = self.tx_preguntas.send(texto);
    }
}

impl eframe::App for AsistenteLocalApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Comprobamos si llegó alguna respuesta desde el hilo de IA
        while let Ok(respuesta) = self.rx_respuestas.try_recv() {
            self.historial.push(MensajeHistorial {
                autor: String::from("IA Local"),
                texto: respuesta,
            });
            self.pensando = false;
        }

        egui::TopBottomPanel::top("barra_superior").show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.heading("🧠 Asistente IA Local en Rust");
                if self.pensando {
                    ui.spinner();
                    ui.label("Generando respuesta...");
                }
            });
        });

        egui::TopBottomPanel::bottom("barra_entrada").show(ctx, |ui| {
            ui.add_space(6.0);
            ui.horizontal(|ui| {
                let campo = ui.add_sized(
                    [ui.available_width() - 80.0, 28.0],
                    egui::TextEdit::singleline(&mut self.entrada_usuario)
                        .hint_text("Escribe tu consulta y pulsa Enter..."),
                );

                // Permitir enviar pulsando la tecla Enter
                if campo.lost_focus() && ui.input(|i| i.key_pressed(egui::Key::Enter)) {
                    self.enviar_mensaje();
                }

                if ui
                    .add_enabled(!self.pensando, egui::Button::new("Enviar"))
                    .clicked()
                {
                    self.enviar_mensaje();
                }
            });
            ui.add_space(6.0);
        });

        egui::CentralPanel::default().show(ctx, |ui| {
            egui::ScrollArea::vertical().stick_to_bottom(true).show(ui, |ui| {
                for msg in &self.historial {
                    ui.group(|ui| {
                        ui.strong(&msg.autor);
                        ui.label(&msg.texto);
                    });
                    ui.add_space(4.0);
                }
            });
        });
    }
}

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default().with_inner_size([560.0, 480.0]),
        ..Default::default()
    };

    eframe::run_native(
        "Asistente IA Rust",
        opciones,
        Box::new(|cc| Ok(Box::new(AsistenteLocalApp::new(cc)))),
    )
}
```

---

## ¡Has llegado al final del viaje!

Desde tu primer `println!("Hello, world!")` hasta levantar servidores concurrentes TCP/UDP, controlar hardware en una Raspberry Pi, procesar vídeo con OpenCV y ejecutar modelos de Inteligencia Artificial dentro de interfaces gráficas nativas.

Rust es un lenguaje exigente al principio, pero ahora cuentas con una base sólida y práctica para construir cualquier sistema que imagines con velocidad y seguridad absolutas. ¡Feliz programación!

