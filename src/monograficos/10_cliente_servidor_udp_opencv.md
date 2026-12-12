# Cliente-Servidor UDP de Streaming de Vídeo con OpenCV

En este apartado damos un salto cualitativo en nuestro aprendizaje de Rust: pasamos del intercambio de mensajes de texto a la **transmisión de vídeo en tiempo real** a través de la red. Para lograrlo, combinamos la velocidad del protocolo **UDP**, la concurrencia asíncrona de **`tokio`**, la potencia de visión artificial de **OpenCV** en el servidor y una interfaz gráfica ligera construida con **`eframe` / `egui`** en el cliente.

## ¿Por qué utilizar OpenCV en este proyecto?

Acceder directamente a las APIs nativas de captura de vídeo de cada sistema operativo (V4L2 en Linux, DirectShow/Media Foundation en Windows o AVFoundation en macOS) suele ser complejo y poco portable. **OpenCV** (*Open Source Computer Vision Library*) nos resuelve este problema de raíz por tres motivos principales:

1. **Abstracción multiplataforma:** Con una sola línea (`VideoCapture::new(0, CAP_ANY)`) abrimos la cámara web independientemente del sistema operativo donde ejecutemos el servidor.
2. **Codificación rápida en memoria:** Nos permite capturar cada fotograma (`Mat`) y comprimirlo al vuelo a formato JPEG (`imencode`) directamente en un búfer de bytes, reduciendo drásticamente el ancho de banda necesario sin tocar el disco duro.
3. **Puente hacia el procesamiento avanzado:** Aunque aquí enviamos la imagen tal cual, tener el fotograma en una matriz `Mat` de OpenCV deja la puerta abierta a aplicar filtros, detección de rostros o reconocimiento de objetos antes de emitir el vídeo.

### Sobre la latencia y el retardo
Al ejecutar el sistema, observarás que existe un **pequeño retardo** (apenas unas décimas de segundo) entre lo que ocurre frente a la cámara y lo que se muestra en la ventana del cliente. Este comportamiento es **completamente normal y esperado**:

* Se debe a la suma del tiempo de exposición del sensor de la cámara, la compresión JPEG, la fragmentación/reensamblado de paquetes en red y la subida de la textura a la GPU para su renderizado.
* Hemos **minimizado al máximo este retardo** utilizando el protocolo **UDP** (evitando las retransmisiones y bloqueos propios de TCP) y descartando fotogramas antiguos si llega uno más reciente, priorizando siempre la fluidez y la inmediatez frente a la recuperación de paquetes perdidos.

---

## EStructura del proyecto

Esta vez hemos elegido la siguiente estructura de directorios y ficheros para el proyecto `cliente_servidor_udp`

```
cliente_servidor_udp
    .
    ├── cliente_udp
    │   ├── Cargo.lock
    │   ├── Cargo.toml
    │   └── src
    │       └── main.rs
    └── servidor_udp
        ├── Cargo.lock
        ├── Cargo.toml
        └── src
            └── main.rs

```

## 1. El Servidor UDP de Streaming (`servidor_udp_opencv`)

El servidor es el encargado de capturar la señal de la cámara web local, comprimir cada fotograma a JPEG, trocearlo en fragmentos que quepan dentro de un datagrama UDP y difundirlo simultáneamente a todos los espectadores conectados. Al mismo tiempo, mantiene un buzón de escucha para registrar nuevos clientes (`HOLA`) o darlos de baja (`ADIOS`).

### Código fuente del Servidor

```rust,ignore
use tokio::net::UdpSocket;
use std::sync::Arc;
use tokio::sync::Mutex;
use std::collections::HashSet;
use std::net::SocketAddr;
use std::time::Duration;
use opencv::{prelude::*, videoio, imgcodecs, core::Vector};

const CHUNK_SIZE: usize = 60000; // Tamaño máximo por fragmento UDP para evitar desbordar el búfer UDP

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    println!("🚀 Inicializando Servidor UDP de Streaming en el puerto 5555...");

    let socket = UdpSocket::bind("127.0.0.1:5555").await?;
    let socket_receptor = Arc::new(socket);
    let socket_emisor = Arc::clone(&socket_receptor);

    let clientes: Arc<Mutex<HashSet<SocketAddr>>> = Arc::new(Mutex::new(HashSet::new()));
    let clientes_emisor = Arc::clone(&clientes);

    // TAREA ASÍNCRONA: Captura de cámara y Emisión de Vídeo
    tokio::spawn(async move {
        // Inicializamos la cámara local (índice 0 por defecto)
        let mut camara = videoio::VideoCapture::new(0, videoio::CAP_ANY)
            .expect("❌ No se pudo abrir la cámara web");
        let mut frame = Mat::default();
        let mut frame_id: u32 = 0;

        loop {
            // Controlar los FPS del streaming de forma asíncrona (~30 FPS)
            tokio::time::sleep(Duration::from_millis(33)).await;

            // Leer frame de la cámara
            if let Ok(true) = camara.read(&mut frame) {
                if frame.empty() { continue; }

                // Comprimir el frame en formato JPEG
                let mut buffer_jpeg = Vector::<u8>::new();
                let params = Vector::<i32>::new(); // Parámetros por defecto
                if let Ok(true) = imgcodecs::imencode(".jpg", &frame, &mut buffer_jpeg, &params) {
                    let datos_jpeg = buffer_jpeg.to_vec();
                    frame_id += 1;

                    // Calcular la fragmentación
                    let total_bytes = datos_jpeg.len();
                    let total_chunks = ((total_bytes as f64) / (CHUNK_SIZE as f64)).ceil() as u32;

                    let lista_clientes = clientes_emisor.lock().await;
                    if !lista_clientes.is_empty() {
                        // Iterar y enviar cada fragmento
                        for chunk_idx in 0..total_chunks {
                            let inicio = (chunk_idx as usize) * CHUNK_SIZE;
                            let fin = std::cmp::min(inicio + CHUNK_SIZE, total_bytes);
                            let datos_chunk = &datos_jpeg[inicio..fin];

                            // Construir encabezado de 12 bytes (frame_id, chunk_idx, total_chunks)
                            let mut paquete = Vec::with_capacity(12 + datos_chunk.len());
                            paquete.extend_from_slice(&frame_id.to_be_bytes());
                            paquete.extend_from_slice(&chunk_idx.to_be_bytes());
                            paquete.extend_from_slice(&total_chunks.to_be_bytes());
                            paquete.extend_from_slice(datos_chunk);

                            // Enviar a todos los clientes suscritos
                            for cliente in lista_clientes.iter() {
                                let _ = socket_emisor.send_to(&paquete, cliente).await;
                            }
                        }
                    }
                }
            }
        }
    });

    // BUCLE PRINCIPAL: Escuchar registros "HOLA" / "ADIOS"
    let mut buffer = [0u8; 1024];
    loop {
        let (bytes_leidos, direccion_cliente) = socket_receptor.recv_from(&buffer).await?;
        let mensaje = String::from_utf8_lossy(&buffer[..bytes_leidos]).trim().to_string();

        if mensaje == "HOLA" {
            let mut lista_clientes = clientes.lock().await;
            if lista_clientes.insert(direccion_cliente) {
                println!("➕ Nuevo espectador registrado: {}", direccion_cliente);
            }
        } else if mensaje == "ADIOS" {
            let mut lista_clientes = clientes.lock().await;
            if lista_clientes.remove(&direccion_cliente) {
                println!("➖ Espectador desconectado: {}", direccion_cliente);
            }
        }
    }
}
```

### Aspectos clave del Servidor
* **Fragmentación UDP (`CHUNK_SIZE = 60000`):** El tamaño máximo teórico de un paquete UDP es de 65.507 bytes, pero una imagen JPEG comprimida suele ocupar entre 40 KB y 150 KB. Para evitar que el sistema operativo descarte paquetes demasiado grandes, dividimos cada imagen en trozos seguros de 60.000 bytes.
* **Protocolo binario propio (Cabecera de 12 bytes):** Como UDP no garantiza el orden de llegada ni agrupa los mensajes, añadimos una cabecera manual al principio de cada datagrama usando *Big Endian* (`to_be_bytes()`):
  1. `frame_id` (`u32`, 4 bytes): Identifica a qué fotograma pertenece el fragmento.
  2. `chunk_idx` (`u32`, 4 bytes): Indica qué número de trozo es (`0, 1, 2...`).
  3. `total_chunks` (`u32`, 4 bytes): Indica en cuántos trozos totales se dividió ese fotograma.
* **Control de tasa de refresco (~30 FPS):** Mediante `tokio::time::sleep(Duration::from_millis(33)).await` limitamos la emisión a unos 30 fotogramas por segundo sin bloquear el hilo del gestor de suscripciones (`HOLA` / `ADIOS`).
* **Difusión selectiva (*Multicast* a nivel de aplicación):** Si `lista_clientes` está vacía, el servidor omite el envío por red, ahorrando ancho de banda mientras nadie esté mirando.

---

## 2. El Cliente Receptor con Interfaz Gráfica (`cliente_udp_opencv`)

A diferencia del servidor, **el cliente no necesita tener instalado OpenCV**. Toda la decodificación de los bytes JPEG recibidos por la red se realiza mediante el *crate* puro de Rust `image`, y la visualización en ventana se delega a `eframe` / `egui`. Esto hace que el cliente sea sumamente ligero y fácil de compilar en cualquier equipo.

### Código fuente del Cliente

```rust,ignore
use tokio::net::UdpSocket;
use std::sync::{Arc, Mutex};
use std::time::Duration;
use std::collections::HashMap;
use eframe::egui;

struct StreamApp {
    frame_compartido: Arc<Mutex<Option<image::RgbaImage>>>,
    textura_video: Option<egui::TextureHandle>,
    receptor_socket: std::sync::mpsc::Receiver<Arc<UdpSocket>>,
    socket_emisor_adios: Option<Arc<UdpSocket>>,
}

impl StreamApp {
    fn new(cc: &eframe::CreationContext<'_>, frame_compartido: Arc<Mutex<Option<image::RgbaImage>>>) -> Self {
        let frame_clone = Arc::clone(&frame_compartido);
        let ctx_clone = cc.egui_ctx.clone();
        
        let (transmisor_socket, receptor_socket) = std::sync::mpsc::channel();

        tokio::spawn(async move {
            if let Err(e) = iniciar_receptor_udp(frame_clone, ctx_clone, transmisor_socket).await {
                eprintln!("❌ Error en el hilo UDP: {:?}", e);
            }
        });

        Self {
            frame_compartido,
            textura_video: None,
            receptor_socket,
            socket_emisor_adios: None,
        }
    }
}

impl eframe::App for StreamApp {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        if self.socket_emisor_adios.is_none() {
            if let Ok(socket_recibido) = self.receptor_socket.try_recv() {
                self.socket_emisor_adios = Some(socket_recibido);
            }
        }

        if ctx.input(|i| i.key_pressed(egui::Key::Escape)) {
            println!("🛑 Tecla ESC detectada. Cerrando aplicación de forma ordenada...");
            
            if let Some(ref socket) = self.socket_emisor_adios {
                let socket_clone = Arc::clone(socket);
                tokio::spawn(async move {
                    let _ = socket_clone.send_to(b"ADIOS", "127.0.0.1:5555").await;
                });
            }

            ctx.send_viewport_cmd(egui::ViewportCommand::Close);
            return;
        }

        if let Ok(mut guard) = self.frame_compartido.lock() {
            if let Some(nueva_imagen) = guard.take() {
                let dimensiones = nueva_imagen.dimensions();
                let color_image = egui::ColorImage::from_rgba_unmultiplied(
                    [dimensiones.0 as usize, dimensiones.1 as usize],
                    nueva_imagen.as_raw(),
                );
                
                self.textura_video = Some(ctx.load_texture(
                    "webcam_frame",
                    color_image,
                    Default::default(),
                ));
            }
        }

        egui::CentralPanel::default().show(ctx, |ui| {
            ui.heading("📡 Streaming UDP - Renderizado con eframe");
            ui.label("💡 Presiona la tecla 'ESC' en cualquier momento para salir.");
            
            if let Some(ref textura) = self.textura_video {
                ui.image(egui::load::SizedTexture::new(textura.id(), ui.available_size()));
            } else {
                ui.centered_and_justified(|ui| {
                    ui.label("🔄 Esperando señal de vídeo del servidor...");
                });
            }
        });
    }
}

async fn iniciar_receptor_udp(
    frame_destino: Arc<Mutex<Option<image::RgbaImage>>>,
    ctx_egui: egui::Context,
    transmisor_socket: std::sync::mpsc::Sender<Arc<UdpSocket>>,
) -> Result<(), Box<dyn std::error::Error>> {
    // Vinculamos a cualquier puerto local disponible (:0)
    let socket = Arc::new(UdpSocket::bind("127.0.0.1:0").await?);
    let _ = transmisor_socket.send(Arc::clone(&socket));

    // Nos suscribimos al servidor enviando "HOLA"
    socket.send_to(b"HOLA", "127.0.0.1:5555").await?;

    let mut buffer = vec![0u8; 65535];
    let mut fragmentos: HashMap<u32, Vec<Option<Vec<u8>>>> = HashMap::new();
    let mut ultimo_frame_mostrado: u32 = 0;

    loop {
        let (bytes_leidos, _) = socket.recv_from(&mut buffer).await?;
        if bytes_leidos <= 12 {
            continue;
        }

        // Leemos los 12 bytes de cabecera
        let frame_id = u32::from_be_bytes(buffer[0..4].try_into()?);
        let chunk_idx = u32::from_be_bytes(buffer[4..8].try_into()?);
        let total_chunks = u32::from_be_bytes(buffer[8..12].try_into()?);
        let datos_chunk = buffer[12..bytes_leidos].to_vec();

        // Descartamos paquetes tardíos de fotogramas ya superados
        if frame_id <= ultimo_frame_mostrado {
            continue;
        }

        let entrada = fragmentos
            .entry(frame_id)
            .or_insert_with(|| vec![None; total_chunks as usize]);

        if (chunk_idx as usize) < entrada.len() {
            entrada[chunk_idx as usize] = Some(datos_chunk);
        }

        // Si ya tenemos todos los fragmentos de este fotograma, lo reconstruimos
        if entrada.iter().all(|f| f.is_some()) {
            let mut jpeg_completo = Vec::new();
            for trozo in entrada.drain(..) {
                if let Some(bytes) = trozo {
                    jpeg_completo.extend_from_slice(&bytes);
                }
            }
            fragmentos.remove(&frame_id);
            fragmentos.retain(|&id, _| id > frame_id);
            ultimo_frame_mostrado = frame_id;

            // Decodificamos el JPEG y lo pasamos a la interfaz gráfica
            if let Ok(img) = image::load_from_memory(&jpeg_completo) {
                let rgba = img.to_rgba8();
                if let Ok(mut guard) = frame_destino.lock() {
                    *guard = Some(rgba);
                }
                ctx_egui.request_repaint();
            }
        }
    }
}

#[tokio::main]
async fn main() -> Result<(), eframe::Error> {
    let frame_compartido = Arc::new(Mutex::new(None));
    let opciones = eframe::NativeOptions::default();

    eframe::run_native(
        "Cliente Streaming UDP",
        opciones,
        Box::new(|cc| Ok(Box::new(StreamApp::new(cc, Arc::clone(&frame_compartido))))),
    )
}
```

### Aspectos clave del Cliente
* **Desacoplamiento entre Red e Interfaz Gráfica:** Las interfaces gráficas deben ejecutarse en el hilo principal sin bloqueos, mientras que la escucha de red es asíncrona. Ambos mundos se comunican de forma segura mediante un `Arc<Mutex<Option<image::RgbaImage>>>` y llamando a `ctx_egui.request_repaint()` cada vez que hay un fotograma listo para pintar.
* **Puerto dinámico (`127.0.0.1:0`):** Al vincular el socket del cliente al puerto `0`, el sistema operativo le asigna automáticamente un puerto libre distinto cada vez. Gracias a ello podemos lanzar múltiples instancias del cliente en la misma máquina sin colisiones.
* **Cierre ordenado con la tecla `ESC`:** Al pulsar `Escape`, la interfaz envía el mensaje `"ADIOS"` al servidor antes de cerrar la ventana, evitando que el servidor siga enviando datagramas innecesarios a un puerto cerrado.
* **Descarte de fotogramas atrasados:** Si un fragmento de un fotograma antiguo llega tarde por la red, el cliente lo ignora (`if frame_id <= ultimo_frame_mostrado`) en lugar de retroceder en el tiempo, manteniendo la latencia al mínimo.

---

## 3. Cómo realizar las pruebas con múltiples clientes

Para comprobar la capacidad real de difusión concurrente del servidor, te proponemos lanzar **un servidor y dos o tres clientes simultáneos** siguiendo estos pasos:

1. **Terminal 1 — Arrancar el servidor:**

   Asegúrate de tener la cámara web conectada y libre (no usada por otra aplicación) y ejecuta el servidor desde su propia carpeta en modo `--release` para obtener el máximo rendimiento de compresión JPEG:
   ```bash
   cargo run --release
   ```
   Verás el mensaje: `🚀 Inicializando Servidor UDP de Streaming en el puerto 5555...`

2. **Terminal 2 — Lanzar el primer cliente:**
   Abre una nueva pestaña o ventana de terminal desde la carpeta del cliente y ejecuta:
   ```bash
   cargo run --release
   ```
   En la consola del servidor aparecerá `➕ Nuevo espectador registrado: 127.0.0.1:<puerto_1>` y se abrirá la primera ventana mostrando el vídeo en directo.

3. **Terminales 3 y 4 — Lanzar un segundo y tercer cliente:**
   Repite el comando anterior en dos terminales adicionales:
   ```bash
   cargo run --release
   ```
   Observarás cómo el servidor registra los nuevos puertos (`<puerto_2>`, `<puerto_3>`) y las **tres ventanas reproducen la señal de la cámara al unísono** sin que el servidor tenga que capturar ni comprimir la imagen tres veces (comprime una sola vez y envía los paquetes a todos los suscriptores).

4. **Comprobar la desconexión limpia:**
   Selecciona una de las ventanas de cliente y pulsa la tecla **`ESC`**. La ventana se cerrará al instante y en la terminal del servidor aparecerá `➖ Espectador desconectado: 127.0.0.1:<puerto>`, mientras los demás clientes continúan recibiendo el vídeo sin interrupciones.

---

## 4. Conclusión

Con este proyecto hemos integrado en una misma arquitectura real de Rust varias piezas clave de la programación moderna de sistemas:

* **Visión artificial y multimedia** mediante OpenCV para la captura y codificación eficiente.
* **Redes de baja latencia** con UDP y un protocolo binario propio de fragmentación.
* **Concurrencia asíncrona** con `tokio` para atender múltiples clientes sin bloquear la emisión.
* **Interfaces gráficas nativas** con `eframe`/`egui` totalmente desacopladas de la capa de red.

Este patrón —*capturar una vez, codificar en memoria y difundir por UDP a múltiples suscriptores*— es la base sobre la que se construyen sistemas de videovigilancia en tiempo real, telemetría con cámara para drones o robots móviles y transmisiones en directo desde dispositivos embebidos como la **Raspberry Pi**.

**Descargate el proyectos Rust desde aqui:**

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-33/cliente_servidor_udp_opencv" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: La Pizarra</a>