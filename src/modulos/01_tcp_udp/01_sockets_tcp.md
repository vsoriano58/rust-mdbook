# Sockets TCP síncronos y asíncronos con Tokio

El protocolo **TCP** (*Transmission Control Protocol*) ofrece un canal de comunicación fiable, ordenado y orientado a conexión entre un cliente y un servidor. 

Dependiendo de la escala de tu aplicación, en Rust puedes trabajar con TCP de dos maneras:
1. **Con hilos nativos (`std::net`):** Muy sencillo para herramientas internas o pocos clientes simultáneos.
2. **Con E/S asíncrona (`tokio::net`):** Imprescindible cuando necesitas escalar a miles de conexiones concurrentes consumiendo muy poca memoria.

## Servidor TCP concurrente con Tokio

Observa cómo un servidor con **Tokio** acepta conexiones entrantes en un bucle `loop` y lanza una tarea ligera (`tokio::spawn`) independiente para cada cliente:

```rust,ignore
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::{TcpListener, TcpStream};

async fn atender_cliente(mut socket: TcpStream, direccion: std::net::SocketAddr) {
    println!("✅ Nuevo cliente conectado desde: {}", direccion);
    let mut buffer = [0_u8; 1024];

    loop {
        // Leemos datos de forma asíncrona sin bloquear el hilo del sistema
        match socket.read(&mut buffer).await {
            Ok(0) => {
                // 0 bytes leídos significa que el cliente cerró la conexión limpiamente
                println!("🔌 Cliente {} desconectado.", direccion);
                return;
            }
            Ok(n) => {
                let recibido = String::from_utf8_lossy(&buffer[..n]);
                println!("[{}] Dice: {}", direccion, recibido.trim());

                // Devolvemos confirmación al cliente
                if let Err(e) = socket.write_all(b"OK\n").await {
                    eprintln!("Error enviando respuesta a {}: {}", direccion, e);
                    return;
                }
            }
            Err(e) => {
                eprintln!("❌ Error de lectura con {}: {}", direccion, e);
                return;
            }
        }
    }
}

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:8080").await?;
    println!("🚀 Servidor TCP asíncrono escuchando en 127.0.0.1:8080");

    loop {
        // .accept() espera asíncronamente hasta que entra un nuevo cliente
        let (socket, direccion) = listener.accept().await?;

        // Lanzamos una tarea independiente por cliente
        tokio::spawn(async move {
            atender_cliente(socket, direccion).await;
        });
    }
}
```

Vemos ahora el código del cliente y después las explicaciones conjuntas.

## Cliente TCP básico

Para conectarse a este servidor desde otro programa:

```rust,ignore
use tokio::io::{AsyncReadExt, AsyncWriteExt};
use tokio::net::TcpStream;

#[tokio::main]
async fn main() -> std::io::Result<()> {
    let mut stream = TcpStream::connect("127.0.0.1:8080").await?;
    stream.write_all(b"Hola desde Rust TCP").await?;

    let mut respuesta = [0_u8; 64];
    let n = stream.read(&mut respuesta).await?;
    println!("Respuesta del servidor: {}", String::from_utf8_lossy(&respuesta[..n]));

    Ok(())
}
```

## De un solo cliente a miles: Servidor y Cliente TCP asíncronos con Tokio

En el módulo anterior construimos un servidor TCP síncrono con `std::net`. Aquel servidor tenía una limitación grave para el mundo real: **era secuencial**. Mientras estaba atendiendo a un cliente (esperando a que escribiera algo en `read`), ningún otro usuario podía conectarse; el servidor se quedaba bloqueado en esa tubería.

Al dar el salto a **Tokio**, cambiamos las reglas del juego mediante la **programación asíncrona**: un único programa puede atender a cientos o miles de clientes simultáneos sin necesidad de crear pesados hilos del sistema operativo para cada uno.

---

### 1. Claves del Servidor Asíncrono (`servidor.rs`)

Si comparas este servidor con el que hicimos usando `std::net`, verás cinco novedades fundamentales:

1. **Los *traits* asíncronos (`AsyncReadExt` y `AsyncWriteExt`):**
   Ya no importamos `std::io::{Read, Write}`. En Tokio usamos sus equivalentes asíncronos para poder poner `.await` al leer o escribir en la red, cediendo el control al *runtime* mientras llegan los bytes.

2. **El puerto de escucha (`TcpListener::bind("127.0.0.1:8080").await?`):**
   El servidor reserva y determina el puerto fijo (`8080`) donde escuchará las llamadas entrantes. A diferencia de `std::net`, incluso el acto de enlazar el puerto es una operación `.await`.

3. **Aceptar clientes sin bloquear: `let (socket, direccion) = listener.accept().await?;`**
   Esta línea sustituye al bucle `for stream in listener.incoming()` del servidor síncrono y es una de las más importantes del programa:
   * **`listener.accept().await`:** Pausa esta tarea de forma eficiente hasta que un cliente llama a la puerta, dejando libre el procesador mientras tanto.
   * **Desestructuración de la tupla:** Cuando entra una conexión, `accept()` nos entrega dos cosas a la vez: el **`socket`** (nuestra tubería `TcpStream` dedicada a ese cliente) y su **`direccion`** (`SocketAddr`, que contiene la IP y el puerto efímero desde el que se ha conectado).

4. **Concurrencia ligera con `tokio::spawn`:**
   ```rust
   tokio::spawn(async move {
       atender_cliente(socket, direccion).await;
   });
   ```
   En cuanto aceptamos al cliente, **no lo atendemos dentro del bucle principal** (si lo hiciéramos, volveríamos a bloquear la entrada a los demás). En su lugar, lanzamos una **tarea asíncrona independiente** (*green thread*) con `tokio::spawn`, le movemos (`move`) la propiedad de ese `socket` y su `direccion`, y el bucle `loop` vuelve inmediatamente a `listener.accept()` listo para recibir al siguiente usuario.

5. **El bucle de conversación en `atender_cliente`:**
   * A diferencia del ejemplo anterior que leía una vez y colgaba, aquí usamos un `loop` interno para mantener la sesión abierta mientras el cliente siga enviando mensajes.
   * **Detectar el cierre limpio (`Ok(0)`):** En TCP, cuando `socket.read(&mut buffer).await` devuelve `Ok(0)` (cero bytes leídos), no es un error: es la señal estándar de que el cliente ha cerrado su extremo de la tubería. En ese momento salimos con `return`, la variable `socket` sale de ámbito y Tokio libera los recursos automáticamente.
   * **Literales de bytes (`b"OK\n"`):** Al poner una `b` delante de las comillas, Rust convierte directamente el texto en un *slice* de bytes (`&[u8]`), ahorrándonos tener que llamar a `.as_bytes()`.

6. **La instrucción `if let Err(e) = socket.write_all(...)`**
   * El objetivo principal es intentar enviar los bytes "OK\n" al cliente (socket.write_all(...)) como acuse de recibo. Si todo va bien y el mensaje llega, el if let Err(e) simplemente se ignora y el programa sigue su ejecución normal.
   * **La red de seguridad:** Como en la programación en red nunca puedes fiarte de que el otro extremo siga conectado (el cliente pudo cerrar la ventana de golpe o perder el Wi-Fi justo después de mandar su mensaje), `write_all` devuelve un `Result`.
   * Si el socket se ha caído o hay un fallo de red, entra en el bloque `if let`. En ese caso:
	  1. Imprime el fallo por la salida de errores estándar (`eprintln!`) en la terminal del servidor para dejar constancia.
	  2. Ejecuta `return`; para abortar inmediatamente esa tarea asíncrona y liberar la memoria de esa conexión muerta, sin tumbar al resto del servidor ni afectar a otros clientes.
---

### 2. Claves del Cliente Asíncrono (`cliente.rs`)

El cliente es mucho más breve porque solo necesita abrir una única tubería y no requiere `tokio::spawn`:

* **Conexión asíncrona:** `TcpStream::connect("127.0.0.1:8080").await?` llama a la puerta del servidor y espera de forma no bloqueante hasta que se completa el saludo TCP (*three-way handshake*).
* **Flujo directo de ida y vuelta:** Envía el mensaje en bytes (`write_all(b"...")`), espera la confirmación `"OK\n"` del servidor en un pequeño *buffer* de 64 bytes (`read(&mut respuesta).await?`) y termina ejecutando `Ok(())`, lo que cierra su conexión y hace que el servidor reciba ese `Ok(0)` que vimos antes.

---

### 3. Pon en marcha ambos programas en un solo proyecto Cargo

Al igual que hicimos en el módulo anterior, vamos a aprovechar la carpeta `src/bin/` de Cargo para tener el servidor y el cliente dentro del mismo proyecto, compartiendo la dependencia de `tokio`.

#### Paso 1: Crea el proyecto y añade Tokio
Abre tu terminal y ejecuta:

```bash
cargo new tcp_tokio
cd tcp_tokio
cargo add tokio --features full
mkdir -p src/bin
```

*(Nota: En un proyecto real en producción activaríamos solo las features necesarias de Tokio, como `net`, `io-util`, `rt-multi-thread` y `macros`, pero para aprender `--features full` nos garantiza tener todo disponible sin preocuparnos por configuraciones).*

#### Paso 2: Organiza los archivos
Borra el archivo `src/main.rs` que genera Cargo por defecto y guarda cada código dentro de `src/bin/`:

```text
tcp_tokio/
├── Cargo.toml          <-- Incluye `tokio` con `features = ["full"]`
└── src/
    └── bin/
        ├── servidor.rs   <-- Código del Servidor Tokio
        └── cliente.rs    <-- Código del Cliente Tokio
```

#### Paso 3: Prueba la concurrencia en dos terminales
1. **En la Terminal 1 (arranca el servidor):**
   ```bash
   cargo run --bin servidor
   ```
   Verás: `🚀 Servidor TCP asíncrono escuchando en 127.0.0.1:8080`.

2. **En la Terminal 2 (lanza el cliente varias veces):**
   ```bash
   cargo run --bin cliente
   ```
   Cada vez que lances el cliente, verás cómo el servidor imprime su dirección IP junto a un **puerto distinto** asignado por el sistema operativo (por ejemplo, `127.0.0.1:54321`, `127.0.0.1:54322`), registra el mensaje y detecta al instante su desconexión limpia.

> **Prueba de fuego:** Si tienes `nc` (Netcat) o `telnet` instalado, abre **dos o tres terminales más** y ejecuta `nc 127.0.0.1 8080` en todas ellas a la vez. Comprobarás que puedes escribir mensajes desde varias terminales simultáneamente y el servidor responde `"OK"` a todas sin bloquearse jamás.



