# Proyecto: Panel de control industrial en Slint

En este proyecto integrador construirás un **Panel de Control Industrial (SCADA)** completo que combina diseño declarativo animado en **Slint** con comunicaciones de red bidireccionales reales en **Tokio**.

El objetivo de esta aplicación es actuar como una consola de supervisión para un reactor térmico:
* **Recepción continua de telemetría por UDP (`0.0.0.0:9000`):** Una tarea asíncrona de Tokio escucha datagramas JSON en segundo plano sin bloquear la ventana gráfica.
* **Visualización reactiva y animada:** Un LED superior cambia de rojo a verde al recibir datos, y una barra de progreso animada refleja la temperatura del reactor (`0 °C` a `100 °C`), cambiando automáticamente a color rojo de alerta cuando supera los `75.0 °C`.
* **Envío de comandos críticos por TCP (`127.0.0.1:8080`):** Al pulsar el botón de **Parada de Emergencia**, la interfaz lanza una tarea asíncrona que abre una conexión TCP con el controlador remoto y transmite la orden `EMERGENCIA_STOP`.

---

## Creación del proyecto y estructura de archivos

Crea un nuevo proyecto binario con Cargo y añade todas las dependencias necesarias (`slint` para la UI, `slint-build` como dependencia de compilación, `tokio` como motor asíncrono de red y `serde` + `serde_json` para deserializar los datagramas):

```bash
cargo new panel_industrial_slint
cd panel_industrial_slint

cargo add slint
cargo add --build slint-build
cargo add tokio --features full
cargo add serde --features derive
cargo add serde_json
```

A continuación, crea la carpeta `ui/` y organiza los archivos exactamente con la siguiente estructura:

```text
panel_industrial_slint/
├── Cargo.toml
├── build.rs          <-- Compila ui/control.slint antes que src/main.rs
├── src/
│   └── main.rs       <-- Lógica asíncrona (Tokio UDP/TCP) y puente con Slint
└── ui/
    └── control.slint <-- Diseño declarativo, animaciones y estilos del panel
```

> **Recordatorio sobre `rust-analyzer` y Linux:**
> * En sistemas Linux basados en Debian/Ubuntu, asegúrate de tener instaladas las cabeceras de fuentes (`sudo apt install -y pkg-config libfontconfig1-dev`).
> * Si tu editor subraya en rojo `slint::include_modules!()` antes de compilar, ejecuta `cargo check` una vez en la terminal para que `build.rs` genere el código de la interfaz y reinicia el servidor de lenguaje (`rust-analyzer: Restart server`).

---

### Script de compilación (`build.rs`)

Crea el fichero `build.rs` en la raíz del proyecto para que Cargo compile el archivo de diseño antes de compilar el código Rust:

```rust,ignore
fn main() {
    slint_build::compile("ui/control.slint").expect("Error al compilar ui/control.slint");
}
```

---

### Diseño visual (`ui/control.slint`)

Crea el fichero `ui/control.slint` con la definición de la ventana `PanelIndustrial`, sus propiedades de entrada (`in property`), el *callback* de emergencia y las animaciones de transición:

```slint
import { Button, VerticalBox, HorizontalBox } from "std-widgets.slint";

export component PanelIndustrial inherits Window {
    title: "SCADA Rust + Slint";
    width: 480px;
    height: 280px;
    background: #14181d;

    in property <float> temperatura: 25.0;
    in property <string> estado-red: "Esperando telemetría UDP :9000...";
    in property <bool> conectado: false;
    callback parada-emergencia();

    VerticalBox {
        padding: 20px;
        spacing: 18px;

        // Cabecera con LED de estado animado
        HorizontalBox {
            spacing: 10px;
            Rectangle {
                width: 14px;
                height: 14px;
                border-radius: 7px;
                background: root.conectado ? #00e676 : #ff5252;
                animate background { duration: 200ms; }
            }
            Text {
                text: root.estado-red;
                color: #b0bec5;
                font-size: 13px;
                vertical-alignment: center;
            }
        }

        // Indicador numérico y barra animada
        VerticalBox {
            spacing: 8px;
            Text {
                text: "Temperatura del Reactor: " + Math.round(root.temperatura * 10) / 10 + " °C";
                color: #ffffff;
                font-size: 20px;
                font-weight: 700;
            }

            Rectangle {
                height: 24px;
                background: #263238;
                border-radius: 6px;

                Rectangle {
                    x: 0px;
                    width: Math.clamp(root.temperatura / 100.0, 0.0, 1.0) * parent.width;
                    height: parent.height;
                    border-radius: 6px;
                    background: root.temperatura > 75.0 ? #ff5252 : #29b6f6;

                    animate width, background {
                        duration: 300ms;
                        easing: ease-out;
                    }
                }
            }
        }

        // Botón de acción crítica
        Button {
            text: "🛑 ENVIAR PARADA DE EMERGENCIA (TCP)";
            height: 42px;
            clicked => {
                root.parada-emergencia();
            }
        }
    }
}
```

---

### Lógica asíncrona en Rust (`src/main.rs`)

Sustituye el contenido de `src/main.rs` por el siguiente código completo, que enlaza la recepción UDP y el envío TCP con la interfaz gráfica:

```rust,ignore
use serde::Deserialize;
use slint::SharedString;
use tokio::io::AsyncWriteExt;
use tokio::net::{TcpStream, UdpSocket};

slint::include_modules!();

#[derive(Deserialize)]
struct DatoReactor {
    nodo: String,
    temperatura: f32,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let ui = PanelIndustrial::new()?;

    // 1. Tarea de escucha UDP en segundo plano
    let ui_udp = ui.as_weak();
    tokio::spawn(async move {
        let socket = UdpSocket::bind("0.0.0.0:9000")
            .await
            .expect("No se pudo vincular puerto UDP 9000");
        let mut buf = [0_u8; 512];

        loop {
            if let Ok((len, origen)) = socket.recv_from(&mut buf).await {
                if let Ok(dato) = serde_json::from_slice::<DatoReactor>(&buf[..len]) {
                    let handle = ui_udp.clone();
                    let estado_texto = format!("Conectado a {} ({})", dato.nodo, origen);

                    let _ = slint::invoke_from_event_loop(move || {
                        if let Some(ventana) = handle.upgrade() {
                            ventana.set_conectado(true);
                            ventana.set_estado_red(SharedString::from(estado_texto));
                            ventana.set_temperatura(dato.temperatura);
                        }
                    });
                }
            }
        }
    });

    // 2. Callback del botón: envía comando crítico por TCP al puerto 8080
    let ui_tcp = ui.as_weak();
    ui.on_parada_emergencia(move || {
        let handle = ui_tcp.clone();
        tokio::spawn(async move {
            let resultado = match TcpStream::connect("127.0.0.1:8080").await {
                Ok(mut stream) => {
                    let _ = stream.write_all(b"EMERGENCIA_STOP\n").await;
                    "⚡ Orden de parada enviada por TCP"
                }
                Err(_) => "❌ Error: Servidor TCP :8080 no disponible",
            };

            let _ = slint::invoke_from_event_loop(move || {
                if let Some(ventana) = handle.upgrade() {
                    ventana.set_estado_red(SharedString::from(resultado));
                }
            });
        });
    });

    ui.run()?;
    Ok(())
}
```

---

### Claves técnicas a destacar

* **Dos protocolos para dos necesidades distintas:** Este diseño refleja cómo trabajan los sistemas industriales reales. Para la **telemetría continua** usamos **UDP** (ligero, sin sobrecarga de conexión, ideal para lecturas periódicas donde el último dato es el que importa), mientras que para la **parada de emergencia** usamos **TCP** (garantiza que la orden llega íntegra y nos permite confirmar al operario si el servidor remoto realmente aceptó la conexión).
* **Por qué lanzamos `tokio::spawn` dentro de `on_parada_emergencia`:** El *callback* `on_parada_emergencia` se ejecuta dentro del hilo gráfico principal de Slint. Si hiciéramos `TcpStream::connect(...).await` directamente ahí (lo cual ni siquiera compila porque el *closure* del *callback* es síncrono), bloquearíamos la interfaz si el servidor remoto tardase en responder. Al delegar la conexión TCP a un `tokio::spawn`, la ventana sigue respondiendo al instante.
* **Protección matemática en el diseño (`Math.clamp`):** En `ui/control.slint`, usamos `Math.clamp(root.temperatura / 100.0, 0.0, 1.0) * parent.width` para acotar la proporción entre `0.0` y `1.0`. Si un sensor envía por error `145.0 °C`, la barra azul/roja nunca desbordará el ancho de su contenedor gris.
* **`SharedString` al cruzar hacia Slint:** Como `estado_texto` es un `String` estándar de Rust creado dinámicamente con `format!`, lo convertimos mediante `SharedString::from(...)` antes de pasarlo a `ventana.set_estado_red(...)`.

---

### Instrucciones para probar el sistema completo

Para probar todas las funciones del panel necesitas **tres terminales** abiertas:

#### Paso 1: Levantar un servidor TCP simulado (Terminal 1)
Antes de arrancar el panel (o en cualquier momento), simula el controlador del reactor escuchando órdenes críticas en el puerto TCP `8080` con `netcat`:

```bash
nc -l -p 8080
```
*(En algunos sistemas como macOS o BSD el comando es `nc -l 8080` sin `-p`).*

#### Paso 2: Arrancar el Panel Industrial (Terminal 2)
Dentro de la carpeta `panel_industrial_slint`, ejecuta:

```bash
cargo run
```
Verás la ventana **"SCADA Rust + Slint"** con el LED superior en rojo y el mensaje `"Esperando telemetría UDP :9000..."`.

#### Paso 3: Enviar lecturas de temperatura por UDP (Terminal 3)
Envía lecturas simuladas al puerto UDP `9000` para observar cómo cambia el LED, avanza la barra y salta la alerta roja al superar los `75 °C`:

```bash
# 1. Lectura normal (42.5 °C -> LED verde, barra azul)
echo '{"nodo":"Reactor-Alfa","temperatura":42.5}' | nc -u -w0 127.0.0.1 9000

# 2. Lectura crítica (88.4 °C -> Barra pasa a rojo alerta suavemente)
echo '{"nodo":"Reactor-Alfa","temperatura":88.4}' | nc -u -w0 127.0.0.1 9000
```

#### Paso 4: Probar la Parada de Emergencia por TCP
1. Haz clic en el botón **"🛑 ENVIAR PARADA DE EMERGENCIA (TCP)"** en la ventana de Slint.
2. Observa la **Terminal 1** (donde dejaste `nc -l -p 8080`): verás aparecer el mensaje **`EMERGENCIA_STOP`** y la cabecera del panel cambiará a `"⚡ Orden de parada enviada por TCP"`.
3. Si vuelves a pulsar el botón ahora que `nc` ya se cerró, comprobarás cómo el manejo de errores captura el fallo de conexión y muestra `"❌ Error: Servidor TCP :8080 no disponible"` sin bloquear ni cerrar la aplicación.

¡Con este proyecto ya tienes la capacidad de construir paneles industriales completos combinando **Slint**, **Tokio**, **UDP** y **TCP**!

La imagen del panel SCADA que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/slint_06.png" alt="Ventana egui" width="480" style="mix-blend-mode: lighten;">
</div>

