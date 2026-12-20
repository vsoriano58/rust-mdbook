# Proyecto: Chat y telemetría cliente-servidor

En sistemas reales (como drones, robótica o videojuegos multijugador) se combinan ambos protocolos: **UDP** para enviar telemetría continua a alta velocidad (temperatura, posición, estado) y **TCP** para enviar comandos críticos que no pueden perderse (como reiniciar un nodo o cambiar una configuración).

En este proyecto construirás un **Nodo Receptor Central** usando **Tokio** que escucha simultáneamente **TCP (puerto 8080)** y **UDP (puerto 9000)** en paralelo.

## 1. Creación y configuración del proyecto Cargo

Abre una terminal, crea el proyecto y añade las dependencias necesarias (`tokio`, `serde` y `serde_json`):

```bash
cargo new nodo_central_hibrido
cd nodo_central_hibrido
cargo add tokio --features full
cargo add serde --features derive
cargo add serde_json
```

Tu archivo `Cargo.toml` quedará configurado con estas dependencias:

```toml
[package]
name = "nodo_central_hibrido"
version = "0.1.0"
edition = "2024"

[dependencies]
serde = { version = "1.0", features = ["derive"] }
serde_json = "1.0"
tokio = { version = "1", features = ["full"] }
```

## 2. Código completo del Servidor Híbrido (`src/main.rs`)

Sustituye el contenido de `src/main.rs` por el siguiente código:

```rust,no_run
use serde::{Deserialize, Serialize};
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, UdpSocket};

#[derive(Serialize, Deserialize, Debug, Clone)]
struct TelemetriaUdp {
    nodo: String,
    temperatura: f32,
    cpu_uso: u8,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // 1. Tarea asíncrona dedicada al canal de Telemetría UDP (Alta frecuencia)
    let tarea_udp = tokio::spawn(async {
        let socket = UdpSocket::bind("0.0.0.0:9000")
            .await
            .expect("No se pudo abrir puerto UDP 9000");
        println!("📡 Receptor UDP de telemetría activo en :9000");

        let mut buf = [0_u8; 1024];
        loop {
            if let Ok((len, origen)) = socket.recv_from(&mut buf).await {
                // Deserializamos el datagrama JSON recibido
                if let Ok(datos) = serde_json::from_slice::<TelemetriaUdp>(&buf[..len]) {
                    println!(
                        "[UDP {}] Nodo: {} | Temp: {:.1}°C | CPU: {}%",
                        origen, datos.nodo, datos.temperatura, datos.cpu_uso
                    );
                } else {
                    println!(
                        "[UDP {}] Datagrama crudo: {}",
                        origen,
                        String::from_utf8_lossy(&buf[..len])
                    );
                }
            }
        }
    });

    // 2. Tarea asíncrona dedicada al canal de Comandos TCP (Fiable)
    let tarea_tcp = tokio::spawn(async {
        let listener = TcpListener::bind("0.0.0.0:8080")
            .await
            .expect("No se pudo abrir puerto TCP 8080");
        println!("🔒 Servidor TCP de comandos activo en :8080");

        loop {
            if let Ok((mut socket, origen)) = listener.accept().await {
                tokio::spawn(async move {
                    let mut buf = [0_u8; 512];
                    if let Ok(n) = socket.read(&mut buf).await {
                        if n > 0 {
                            let comando = String::from_utf8_lossy(&buf[..n]);
                            println!(
                                "[TCP {}] ⚡ Comando crítico recibido: {}",
                                origen,
                                comando.trim()
                            );
                            let _ = socket.write_all(b"COMANDO_EJECUTADO\n").await;
                        }
                    }
                });
            }
        }
    });

    // Ejecutamos ambos servicios concurrentemente
    let _ = tokio::join!(tarea_udp, tarea_tcp);
    Ok(())
}
```

## 3. Cómo probarlo desde tu terminal

1. **Arranca el servidor híbrido** en una terminal:
   ```bash
   cargo run
   ```

2. **Abre una segunda terminal** y prueba ambos canales usando `netcat` (`nc`) en Linux/macOS (en Windows puedes usar WSL o un pequeño cliente en Rust):

   * **Enviar telemetría por UDP:**
     ```bash
     echo '{"nodo":"RPi-01","temperatura":42.5,"cpu_uso":18}' | nc -u -w1 127.0.0.1 9000
     ```

   * **Enviar un comando crítico por TCP:**
     ```bash
     echo "REINICIAR_SENSOR" | nc 127.0.0.1 8080
     ```

¡Ya tienes un servidor híbrido TCP/UDP funcional y concurrente que luego podrás conectar directamente a tus interfaces gráficas en **eframe** o **Slint**!


