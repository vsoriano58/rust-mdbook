# Datagramas UDP: Cliente-Servidor, Broadcast y Multicast

A diferencia de TCP, **UDP** (*User Datagram Protocol*) **no establece una conexión previa** ni garantiza que los paquetes lleguen en orden o que lleguen siquiera. A cambio, elimina por completo la sobrecarga de confirmaciones y retransmisiones, logrando la **mínima latencia posible** (ideal para videojuegos en tiempo real, streaming de vídeo, VoIP o telemetría IoT).

Además, cada paquete UDP (**datagrama**) conserva sus límites exactos: si envías 50 bytes, el receptor recibe exactamente un datagrama de 50 bytes (no necesitas cabeceras de longitud como en TCP).

---

## 1. Cliente y Servidor en UDP (`UdpSocket`): Unicast

En TCP teníamos dos tipos distintos (`TcpListener` para escuchar y `TcpStream` para hablar). En UDP **solo existe `UdpSocket`**. La diferencia entre servidor y cliente es puramente funcional:

* **El Servidor UDP** se vincula (`bind`) a un puerto fijo y conocido para esperar mensajes de cualquiera.
* **El Cliente UDP** se vincula a un puerto aleatorio asignado por el sistema (`0.0.0.0:0`) y envía datagramas directamente a la dirección del servidor (`send_to`).

A esto se le llama comunicación **Unicast** (punto a punto: un emisor y un receptor).

### El Servidor Eco UDP

Escucha en el puerto `9000` y devuelve exactamente el mismo mensaje a quien se lo haya enviado:

```rust,no_run
use std::net::UdpSocket;

fn main() -> std::io::Result<()> {
    // El servidor necesita un puerto fijo y conocido
    let socket = UdpSocket::bind("0.0.0.0:9000")?;
    println!("📡 Servidor Eco UDP escuchando en el puerto 9000...");

    let mut buffer = [0_u8; 1500]; // Tamaño típico máximo (MTU Ethernet)

    loop {
        // recv_from bloquea hasta recibir un datagrama y nos dice quién lo envió
        let (cantidad, origen) = socket.recv_from(&mut buffer)?;
        let mensaje = String::from_utf8_lossy(&buffer[..cantidad]);

        println!("Recibido de {} ({} bytes): {}", origen, cantidad, mensaje);

        // Respondemos (Eco) directamente a la dirección de origen
        socket.send_to(&buffer[..cantidad], origen)?;
    }
}
```

### El Cliente UDP

Envía un mensaje al servidor y espera su respuesta:

```rust,no_run
use std::net::UdpSocket;
use std::time::Duration;

fn main() -> std::io::Result<()> {
    // El puerto :0 indica al sistema operativo que asigne cualquier puerto libre
    let socket = UdpSocket::bind("0.0.0.0:0")?;
    
    // Buena práctica en UDP: poner un tiempo límite de espera por si el paquete se pierde
    socket.set_read_timeout(Some(Duration::from_secs(3)))?;

    let servidor = "127.0.0.1:9000";
    let mensaje = b"Hola servidor UDP!";

    // Enviamos el datagrama sin haber hecho "connect" previo
    socket.send_to(mensaje, servidor)?;

    let mut buffer = [0_u8; 1500];
    let (cantidad, _) = socket.recv_from(&mut buffer)?;
    
    println!("Respuesta del servidor: {}", String::from_utf8_lossy(&buffer[..cantidad]));
    Ok(())
}
```

---

## 2. De uno a muchos: Broadcast y Multicast

Hasta aquí hemos visto comunicación uno a uno (**Unicast**). Pero la verdadera magia de UDP frente a TCP es su capacidad nativa para enviar un único datagrama a **múltiples receptores a la vez** sin tener que abrir una conexión con cada uno.

### Broadcast (Difusión a toda la red local)

El **Broadcast** consiste en gritar un mensaje a **todos los dispositivos** conectados a tu misma red local (LAN) usando la dirección especial `255.255.255.255`.

* **¿Para qué se usa?** Para el **descubrimiento automático de servicios**. Por ejemplo, cuando una app móvil busca una impresora Wi-Fi o un televisor en casa sin que tengas que escribir su IP a mano.
* **Limitación:** Los routers bloquean el tráfico Broadcast para que no salga a Internet, y puede saturar la red local si se abusa de él porque obliga a todos los equipos a procesar el paquete.

#### Ejemplo de emisor Broadcast

```rust,no_run
use std::net::UdpSocket;

fn main() -> std::io::Result<()> {
    let socket = UdpSocket::bind("0.0.0.0:0")?;
    
    // Por seguridad, Rust exige activar explícitamente el permiso de Broadcast
    socket.set_broadcast(true)?;

    // Todos los equipos de la red local que escuchen en el puerto 9000 lo recibirán
    socket.send_to(b"HAY_ALGUN_SERVIDOR_AQUI?", "255.255.255.255:9000")?;
    println!("📢 Mensaje Broadcast enviado a toda la subred.");
    
    Ok(())
}
```

> **Nota:** Nuestro **Servidor Eco UDP** anterior ya es capaz de recibir este mensaje Broadcast sin cambiar una sola línea, porque escucha en `0.0.0.0:9000`.

---

### Multicast (Suscripción por canales)

El **Multicast** es la evolución inteligente del Broadcast. En lugar de molestar a toda la red, el emisor envía datagramas a una **dirección IP de grupo** (reservadas en el rango `224.0.0.0` a `239.255.255.255`). Solo los dispositivos que se hayan suscrito explícitamente a ese grupo reciben los paquetes.

* **¿Para qué se usa?** Retransmisiones de IPTV en directo, cotizaciones bursátiles en tiempo real o sincronización entre nodos de un clúster.

#### Ejemplo de receptor suscrito a un grupo Multicast

```rust,no_run
use std::net::{Ipv4Addr, UdpSocket};

fn main() -> std::io::Result<()> {
    // 1. Escuchamos en el puerto del servicio
    let socket = UdpSocket::bind("0.0.0.0:9001")?;

    // 2. Nos suscribimos al grupo Multicast 239.0.0.1 en la interfaz por defecto (0.0.0.0)
    let grupo = Ipv4Addr::new(239, 0, 0, 1);
    let interfaz = Ipv4Addr::UNSPECIFIED; // 0.0.0.0
    socket.join_multicast_v4(&grupo, &interfaz)?;

    println!("📻 Suscrito al canal Multicast {}:9001...", grupo);

    let mut buffer = [0_u8; 1500];
    loop {
        let (cantidad, origen) = socket.recv_from(&mut buffer)?;
        println!(
            "Mensaje del grupo recibido desde {}: {}",
            origen,
            String::from_utf8_lossy(&buffer[..cantidad])
        );
    }
}
```

> **Nota:** Para enviar a este grupo, un emisor solo necesita hacer un `socket.send_to(datos, "239.0.0.1:9001")` normal.

---

## Resumen comparativo

| Modo | Destinatarios | Dirección típica | Caso de uso real |
| :--- | :--- | :--- | :--- |
| **Unicast** | 1 receptor concreto | IP del servidor (ej. `192.168.1.50`) | Partidas online, DNS, llamadas VoIP |
| **Broadcast** | Todos en la red local | `255.255.255.255` | Descubrir impresoras o dispositivos IoT |
| **Multicast** | Solo suscriptores del grupo | `224.0.0.0` – `239.255.255.255` | IPTV, streaming masivo en red local |

