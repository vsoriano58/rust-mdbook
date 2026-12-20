# Diseño de protocolos binarios y *Framing*

Un error muy común al empezar con TCP es pensar que cada llamada a `.write()` en el emisor corresponde exactamente a una llamada a `.read()` en el receptor. **Esto es falso.**

TCP es un **flujo continuo de bytes** (*stream*), no un envío de mensajes separados. Si envías dos mensajes seguidos (`"HOLA"` y `"MUNDO"`), el receptor puede recibir `"HOLAMUNDO"` de golpe, o recibir `"HO"` en un `read` y `"LAMUNDO"` en el siguiente.

Para saber dónde empieza y termina cada mensaje, necesitamos aplicar **Framing** (enmarcado de tramas).

## La técnica estándar: Prefijo de longitud (*Length-Prefixed*)

Consiste en enviar primero **4 bytes** (`u32` en formato *Big Endian*) indicando el tamaño exacto de la carga útil, seguidos inmediatamente por los bytes del mensaje:

```text
┌───────────────────────────┬─────────────────────────────────────────┐
│ Longitud: 11 (u32, 4 B)   │ Carga útil: "HOLA_RUST_!" (11 bytes)    │
└───────────────────────────┴─────────────────────────────────────────┘
```

## Implementación en Rust (`to_be_bytes` y `from_be_bytes`)

Rust ofrece métodos nativos ultrarrápidos para convertir números a bytes de red (*Big Endian*):

```rust,ignore
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;

/// Envía una trama con cabecera de longitud de 4 bytes
pub async fn enviar_trama(stream: &mut TcpStream, datos: &[u8]) -> std::io::Result<()> {
    let longitud = datos.len() as u32;
    // 1. Enviamos la cabecera (4 bytes en Big Endian)
    stream.write_all(&longitud.to_be_bytes()).await?;
    // 2. Enviamos la carga útil completa
    stream.write_all(datos).await?;
    Ok(())
}

/// Lee exactamente una trama completa desde el flujo TCP
pub async fn leer_trama(stream: &mut TcpStream) -> std::io::Result<Vec<u8>> {
    // 1. Leemos exactamente los 4 bytes de la cabecera
    let mut cabecera = [0_u8; 4];
    stream.read_exact(&mut cabecera).await?;
    let longitud = u32::from_be_bytes(cabecera) as usize;

    // Protección básica contra tramas maliciosas gigantes (máx. 10 MB)
    if longitud > 10 * 1024 * 1024 {
        return Err(std::io::Error::new(
            std::io::ErrorKind::InvalidData,
            "Trama demasiado grande",
        ));
    }

    // 2. Reservamos el tamaño exacto y leemos toda la carga útil
    let mut carga = vec![0_u8; longitud];
    stream.read_exact(&mut carga).await?;

    Ok(carga)
}
```

> **Consejo profesional:** Si quieres evitar escribir esto a mano en proyectos grandes, el *crate* **`tokio-util`** incluye `LengthDelimitedCodec`, que implementa este exacto mecanismo de *framing* automáticamente. También puedes construir tu propia biblioteca como mostramos en el siguiente ejemplo práctico


## Ejemplo práctico: Envío y lectura de tramas TCP asíncronas

En este ejemplo construiremos un proyecto completo en Rust utilizando **Tokio** para simular la comunicación mediante tramas con cabecera de longitud (*length-prefixed framing*). 

Haremos lo siguiente: 

1. Crear un `cliente TCP asícrono` en el fichero `main.rs` que arranque, espere 3 segundos de forma asíncrona y mande una **trama** con el saludo `“Hola Mundo”` a la dirección `"127.0.0.1:8080"` mediante la función `enviar_trama()` escrita arriba.
2. Arrancar en el mismo fichero un `servidor TCP asíncrono` que espere en la dirección anterior, reciba la **trama** del clientee con la función `leer_trama()` escrita arriba e imprrima su contenido.
3. Colocaremos las dos funciones en una librería.

Para que el servidor y el cliente funcionen de forma concurrente dentro del mismo ejecutable sin bloquearse mutuamente, lanzaremos el cliente en una tarea independiente de Tokio (`tokio::spawn`) mientras el servidor atiende la conexión en el flujo principal.

---

### 1. Creación y configuración del proyecto Cargo

Abre la terminal y crea un proyecto binario nuevo. Luego añadiremos el archivo de librería (`src/lib.rs`) manualmente, ya que Cargo detecta automáticamente ambos objetivos (*targets*) cuando coexisten en `src/`.

```bash
cargo new demo_tramas
cd demo_tramas
cargo add tokio --features full
```

La estructura de archivos resultante será la siguiente:

```text
demo_tramas/
├── Cargo.toml
└── src/
    ├── lib.rs   # Contiene las funciones enviar_trama y leer_trama
    └── main.rs  # Contiene la función main asíncrona (servidor + cliente)
```

---

### 2. Código de la librería (`src/lib.rs`)

Crea el archivo `src/lib.rs` e incluye las dos funciones de manejo de tramas con visibilidad pública (`pub`) para poder importarlas desde el ejecutable:

```rust
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;

/// Envía una trama con cabecera de longitud de 4 bytes
pub async fn enviar_trama(stream: &mut TcpStream, datos: &[u8]) -> std::io::Result<()> {
    let longitud = datos.len() as u32;
    // 1. Enviamos la cabecera (4 bytes en Big Endian)
    stream.write_all(&longitud.to_be_bytes()).await?;
    // 2. Enviamos la carga útil completa
    stream.write_all(datos).await?;
    Ok(())
}

/// Lee exactamente una trama completa desde el flujo TCP
pub async fn leer_trama(stream: &mut TcpStream) -> std::io::Result<Vec<u8>> {
    // 1. Leemos exactamente los 4 bytes de la cabecera
    let mut cabecera = [0_u8; 4];
    stream.read_exact(&mut cabecera).await?;
    let longitud = u32::from_be_bytes(cabecera) as usize;

    // Protección básica contra tramas maliciosas gigantes (máx. 10 MB)
    if longitud > 10 * 1024 * 1024 {
        return Err(std::io::Error::new(
            std::io::ErrorKind::InvalidData,
            "Trama demasiado grande",
        ));
    }

    // 2. Reservamos el tamaño exacto y leemos toda la carga útil
    let mut carga = vec![0_u8; longitud];
    stream.read_exact(&mut carga).await?;

    Ok(carga)
}
```

---

### 3. Código del ejecutable (`src/main.rs`)

Sustituye el contenido de `src/main.rs` por el siguiente código. 

> **Nota importante:** El servidor debe ejecutar `TcpListener::bind` *antes* de lanzar la tarea del cliente. De este modo garantizamos que el puerto ya está abierto y escuchando cuando el cliente despierte tras sus 3 segundos de espera.

```rust
use std::time::Duration;
use tokio::net::{TcpListener, TcpStream};
use tokio::time::sleep;

// Importamos las funciones desde nuestra propia librería (nombre del paquete)
use demo_tramas::{enviar_trama, leer_trama};

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let direccion = "127.0.0.1:8080";

    // 1. Arrancamos el servidor vinculándolo a la dirección y puerto
    let listener = TcpListener::bind(direccion).await?;
    println!("Servidor escuchando en {}", direccion);

    // 2. Lanzamos el cliente en una tarea asíncrona independiente (en segundo plano)
    tokio::spawn(async move {
        println!("Cliente iniciado: esperando 3 segundos...");
        sleep(Duration::from_secs(3)).await;

        // Conectamos con el servidor
        let mut stream = TcpStream::connect(direccion)
            .await
            .expect("El cliente no pudo conectar");

        // Enviamos la trama
        let mensaje = "Hola Mundo";
        enviar_trama(&mut stream, mensaje.as_bytes())
            .await
            .expect("Error al enviar la trama");

        println!("Cliente: trama enviada con éxito.");
    });

    // 3. El servidor espera y acepta la conexión del cliente
    let (mut socket, _) = listener.accept().await?;

    // Leemos los bytes de la trama usando la función de la librería
    let bytes_recibidos = leer_trama(&mut socket).await?;
    let longitud = bytes_recibidos.len();

    // Convertimos los bytes a texto UTF-8 para imprimirlos
    let carga = String::from_utf8_lossy(&bytes_recibidos);

    println!("La trama es {} y tiene {} bytes", carga, longitud);

    Ok(())
}
```

---

### 4. Ejecución y salida esperada

Ejecuta el proyecto desde la raíz con `cargo run`. Observarás la siguiente secuencia en la terminal:

1. Al instante se imprimen los mensajes de arranque del servidor y del cliente:
   ```text
   Servidor escuchando en 127.0.0.1:8080
   Cliente iniciado: esperando 3 segundos...
   ```
2. Tras transcurrir **3 segundos**, el cliente se conecta, envía los 10 bytes correspondientes a `"Hola Mundo"` (codificado en UTF-8) y el servidor los lee y muestra por pantalla:
   ```text
   Cliente: trama enviada con éxito.
   La trama es Hola Mundo y tiene 10 bytes
   ```
