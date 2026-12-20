# Proyecto: Estación de sensores en Raspberry Pi conectada por UDP

En este proyecto integrador crearás el **Nodo Emisor** que corre dentro de la **Raspberry Pi**. Este programa:
1. Lee la **temperatura real del procesador** de la Raspberry Pi directamente desde el archivo virtual del sistema Linux (`/sys/class/thermal/thermal_zone0/temp`).
2. Lee el estado de un **pulsador físico conectado al GPIO 27** mediante `rppal` (si el código se ejecuta en un PC normal sin Raspberry Pi, incluye compilación condicional para simular los datos y permitir probarlo en cualquier equipo).
3. Serializa los datos a **JSON** y los envía cada segundo por **UDP** a la dirección IP de tu ordenador donde está corriendo tu monitor visual en **eframe** o **Slint**.

Crea un nuevo proyecto binario con Cargo y añade las siguientes dependencias: 

```bash
cargo add serde --features derive
cargo add serde_json
cargo add rppal

```

Requiere `rppal` (en Linux ARM).

## Código completo (`src/main.rs`)

```rust,ignore
use serde::Serialize;
use std::fs;
use std::net::UdpSocket;
use std::thread;
use std::time::Duration;

#[derive(Serialize, Debug)]
struct PaqueteTelemetria {
    nodo: String,
    temperatura: f32,
    alerta_boton: bool,
}

/// Lee la temperatura real de la CPU en Linux/Raspberry Pi
fn leer_temperatura_cpu() -> f32 {
    if let Ok(contenido) = fs::read_to_string("/sys/class/thermal/thermal_zone0/temp") {
        if let Ok(miligrados) = contenido.trim().parse::<f32>() {
            return miligrados / 1000.0;
        }
    }
    // Valor de respaldo si se ejecuta fuera de Linux
    42.0
}

fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Sustituye esta IP por la dirección IP de tu ordenador receptor en la red local
    let destino_monitor = "192.168.1.100:9000";

    // Abrimos un socket UDP en cualquier puerto libre local
    let socket = UdpSocket::bind("0.0.0.0:0")?;
    println!("🍓 Nodo Raspberry Pi transmitiendo telemetría hacia {}", destino_monitor);

    // Inicializamos el pin GPIO 27 solo cuando compilamos para Linux ARM (Raspberry Pi)
    #[cfg(target_arch = "aarch64")]
    let pin_boton = {
        let gpio = rppal::gpio::Gpio::new()?;
        gpio.get(27)?.into_input_pullup()
    };

    loop {
        let temp_actual = leer_temperatura_cpu();

        #[cfg(target_arch = "aarch64")]
        let boton_pulsado = pin_boton.is_low();

        #[cfg(not(target_arch = "aarch64"))]
        let boton_pulsado = false;

        let paquete = PaqueteTelemetria {
            nodo: String::from("RaspberryPi-01"),
            temperatura: temp_actual,
            alerta_boton: boton_pulsado,
        };

        // Serializamos a JSON y lo enviamos por UDP
        let json_bytes = serde_json::to_vec(&paquete)?;
        socket.send_to(&json_bytes, destino_monitor)?;

        println!("📤 Enviado: {:?}", paquete);
        thread::sleep(Duration::from_secs(1));
    }
}
```

## El ecosistema completo funcionando

Con este proyecto cierras el círculo entre hardware y software:
* Tu **Raspberry Pi** captura eventos físicos reales y los envía por **UDP**.
* Tu **PC de escritorio** recibe los datagramas y los pinta en tiempo real en tu ventana de **eframe** o **Slint**.

