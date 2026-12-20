# Toma de contacto con redes (`std::net`)

La biblioteca estándar de Rust incluye herramientas sólidas y multiplataforma en **`std::net`** para programar comunicaciones de red usando los dos protocolos fundamentales de Internet: **TCP** y **UDP**.

## TCP vs. UDP en pocas palabras

* **TCP (`TcpListener` y `TcpStream`):** Orientado a conexión. Garantiza que todos los bytes lleguen completos y en el orden exacto en que se enviaron. Ideal para chat, transferencia de archivos o comandos críticos.
* **UDP (`UdpSocket`):** Sin conexión, basado en datagramas independientes. Envía paquetes individuales a máxima velocidad sin esperar confirmación de entrega. Ideal para telemetría en tiempo real, sensores, audio/vídeo o videojuegos.

## Mini-servidor Eco TCP con `std::net`

Observa lo limpio que resulta crear un servidor TCP básico que escucha en el puerto `7878` y devuelve exactamente el mismo mensaje que recibe:

```rust,no_run
use std::io::{Read, Write};
use std::net::{TcpListener, TcpStream};

fn manejar_cliente(mut stream: TcpStream) {
    let mut buffer = [0_u8; 512];

    // Leemos los bytes enviados por el cliente
    if let Ok(bytes_leidos) = stream.read(&mut buffer) {
        if bytes_leidos > 0 {
            let mensaje = String::from_utf8_lossy(&buffer[..bytes_leidos]);
            println!("📥 Recibido: {}", mensaje.trim());

            // Devolvemos los mismos bytes como respuesta (Eco)
            let _ = stream.write_all(&buffer[..bytes_leidos]);
        }
    }
}

fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:7878")?;
    println!("🚀 Servidor TCP escuchando en 127.0.0.1:7878...");

    for stream in listener.incoming() {
        match stream {
            Ok(stream) => manejar_cliente(stream),
            Err(e) => eprintln!("Error aceptando conexión: {}", e),
        }
    }

    Ok(())
}
```

> **Adelanto al Nivel 3:** En el módulo especializado de redes veremos cómo escalar esto para atender múltiples clientes simultáneos usando hilos o **Tokio**, diseñar protocolos binarios propios y trabajar con datagramas **UDP**.

### Anatomía de nuestro primer servidor TCP

#### 1. ¿Qué es realmente un `TcpStream`? (La analogía de la tubería)
Un error muy habitual al empezar con programación de redes es pensar que un `TcpStream` contiene el mensaje que envía el usuario. En realidad, **un *stream* (flujo) no son los datos, sino la tubería bidireccional** que conecta al servidor con un cliente concreto mientras dura la sesión. Por un extremo entran bytes y por el otro salen bytes.

> **Ejercicio rápido:** Repasa el código de arriba y sigue el rastro de la variable `stream`. Fíjate en cómo nace en cada vuelta del bucle cuando un cliente llama a la puerta (`listener.incoming()`), viaja hacia la función `manejar_cliente` y, al llegar al final de esa función, sale de ámbito y Rust cierra automáticamente la tubería. Cada cliente tiene su propia tubería exclusiva.

#### 2. El *shadowing* en `Ok(stream) => manejar_cliente(stream)`
En el bucle `for`, la variable `stream` empieza siendo un `Result<TcpStream, Error>` (un paquete que puede contener una conexión exitosa o un fallo). Al desempaquetarlo en la rama `Ok(...)`, hemos vuelto a llamarlo `stream` aplicando ***shadowing*** (sombreado de variables).

Lo hacemos así para **mantener la coherencia semántica** con el parámetro de `manejar_cliente(mut stream: TcpStream)`, que es el estándar idiomático en Rust. Sin embargo, recuerda que ese nombre es solo una etiqueta local: podríamos haber escrito perfectamente `Ok(conexion)`, `Ok(cliente)` o incluso `Ok(pepito) => manejar_cliente(pepito)` y el programa funcionaría exactamente igual.

#### 3. Leyendo de la tubería: `if let Ok(bytes_leidos) = stream.read(&mut buffer)`
Esta línea hace dos cosas a la vez:
* **¿Qué hace?** Le pide al sistema operativo que lea los bytes que hayan llegado por la tubería y los vaya volcando dentro de nuestro array `buffer` (que tiene capacidad para 512 bytes). Es una operación bloqueante: el programa se detiene aquí esperando hasta que el cliente envíe algo.
* **¿Qué devuelve?** Devuelve un `Result<usize, std::io::Error>`. Si la lectura tiene éxito (`Ok`), nos entrega un número entero (`usize`) que indica **cuántos bytes reales se han recibido**. Usamos `if let Ok(...)` para quedarnos con ese número (`bytes_leidos`) e ignorar silenciosamente la operación si la conexión se cortó de golpe.

#### 4. Convirtiendo bytes a texto seguro: `String::from_utf8_lossy(&buffer[..bytes_leidos])`
Aquí entran en juego dos piezas clave de Rust:
* **El recorte (`&buffer[..bytes_leidos]`):** Como nuestro `buffer` tiene 512 huecos inicializados a cero, si el cliente solo envió `"Hola"` (4 bytes), los otros 508 huecos están vacíos. Con el *slice* `[..bytes_leidos]` recortamos únicamente la parte útil que acabamos de leer para no imprimir 508 caracteres nulos.
* **La conversión (`from_utf8_lossy`):** Los datos viajan por la red como bytes crudos (`u8`), no como texto. Este método convierte esos bytes en una cadena legible (`Cow<str>`). El apellido **`_lossy`** ("con pérdida") es un salvavidas: si el cliente envía bytes corruptos o caracteres que no son UTF-8 válidos, en lugar de hacer que el servidor entre en *panic* y se caiga, Rust sustituye los bytes inválidos por el símbolo de reemplazo `` y sigue funcionando.

## Mini-cliente Eco TCP con `std::net`

Ahora que tenemos el servidor escuchando en el puerto `7878`, necesitamos el otro extremo de la tubería: un cliente que llame a esa dirección, envíe un mensaje y lea el eco de vuelta.

Mientras que el servidor usaba `TcpListener` para esperar llamadas, el cliente usa directamente `TcpStream::connect(...)` para iniciar la conexión:

```rust,no_run
use std::io::{Read, Write};
use std::net::TcpStream;

fn main() -> std::io::Result<()> {
    // 1. Conectamos con el servidor (creamos nuestro extremo de la tubería)
    let mut stream = TcpStream::connect("127.0.0.1:7878")?;
    println!("✅ Conectado al servidor TCP");

    // 2. Enviamos un mensaje convertido a bytes
    let mensaje = "¡Hola desde el cliente Rust!";
    stream.write_all(mensaje.as_bytes())?;
    println!("📤 Enviado: {}", mensaje);

    // 3. Preparamos un buffer y esperamos la respuesta (el eco)
    let mut buffer = [0_u8; 512];
    let bytes_leidos = stream.read(&mut buffer)?;

    let respuesta = String::from_utf8_lossy(&buffer[..bytes_leidos]);
    println!("📥 Respuesta del servidor: {}", respuesta);

    Ok(())
}
```

### Claves de este cliente
* **La misma tubería desde el otro lado:** Fíjate en que una vez ejecutado `TcpStream::connect(...)`, las operaciones `write_all` y `read` son idénticas a las del servidor. En TCP la comunicación es simétrica.
* **De texto a bytes (`.as_bytes()`):** Por la red no viajan `String` ni `&str`, solo secuencias de bytes (`&[u8]`). El método `.as_bytes()` nos da esa vista cruda lista para empujarla por el *stream*.
* **El operador `?`:** Si ejecutas este cliente sin haber arrancado antes el servidor, `TcpStream::connect` devolverá un error (`ConnectionRefused`) y el programa terminará limpiamente informando del fallo sin entrar en *panic*.

---

## Pon en marcha tu aplicación Cliente / Servidor en un proyecto con Cargo

Como un servidor TCP se queda escuchando de forma indefinida, **no podemos probar este conjunto desde el botón *Play* del libro**. Es el momento perfecto para llevarlo a tu terminal y ver cómo Cargo permite tener **dos ejecutables distintos dentro de un mismo proyecto**.

#### 1. Crea el proyecto y organiza los binarios
Abre tu terminal, crea un proyecto nuevo y organiza la carpeta `src/bin/` de la siguiente manera:

```bash
cargo new eco_tcp
cd eco_tcp
mkdir -p src/bin
```

Por convención, Cargo compila como ejecutables independientes todos los archivos `.rs` que coloques dentro de `src/bin/`:

```text
eco_tcp/
├── Cargo.toml
└── src/
    └── bin/
        ├── servidor.rs   <-- Pega aquí el código del Mini-servidor
        └── cliente.rs    <-- Pega aquí el código del Mini-cliente
```

*(Nota: Puedes borrar el archivo `src/main.rs` que genera Cargo por defecto).*

#### 2. Ejecuta ambos programas en dos terminales
Para ver la comunicación en tiempo real, necesitarás abrir **dos pestañas o ventanas de terminal** situadas dentro de la carpeta `eco_tcp`:

1. **En la Terminal 1 (arranca primero el servidor):**
   ```bash
   cargo run --bin servidor
   ```
   Verás el mensaje `🚀 Servidor TCP escuchando en 127.0.0.1:7878...` y el cursor se quedará esperando.

2. **En la Terminal 2 (lanza el cliente):**
   ```bash
   cargo run --bin cliente
   ```
   El cliente se conectará, enviará el saludo, mostrará el eco recibido y finalizará. Si miras la **Terminal 1**, verás que el servidor sigue vivo y ha impreso el mensaje recibido. Puedes ejecutar el cliente tantas veces como quieras.

> **Reto para practicar:** Modifica `cliente.rs` para que, usando `std::io::stdin()`, lea el mensaje que escribas por teclado en la terminal antes de enviárselo al servidor.

