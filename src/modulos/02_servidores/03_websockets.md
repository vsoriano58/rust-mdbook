# Servidor WebSocket (Eco Bidireccional) con Axum

A diferencia de las peticiones HTTP tradicionales, un WebSocket mantiene un canal abierto y bidireccional entre el cliente y el servidor. En este ejemplo construiremos un servidor de **eco** capaz de recibir mensajes de texto y responder en tiempo real.

---

## Creación del proyecto y dependencias

Para compilar este proyecto necesitamos dos *crates*: **`axum`** con la característica `ws` activada (que habilita los extractores de WebSocket) y **`tokio`** con todas sus funcionalidades (`full`) para ejecutar el *runtime* asíncrono y abrir el *socket* TCP.

```bash
cargo new servidor_websocket
cd servidor_websocket

cargo add axum --features ws
cargo add tokio --features full
```

---

### Código completo

```rust,no_run
use axum::{
    extract::ws::{Message, WebSocket, WebSocketUpgrade},
    response::IntoResponse,
    routing::get,
    Router,
};

// 1. Handler HTTP que acepta la actualización a WebSocket
async fn ws_handler(ws: WebSocketUpgrade) -> impl IntoResponse {
    ws.on_upgrade(manejar_socket)
}

// 2. Bucle de comunicación bidireccional una vez establecida la conexión
async fn manejar_socket(mut socket: WebSocket) {
    println!("🔌 Nuevo cliente WebSocket conectado");

    // Enviamos un mensaje inicial de bienvenida
    if socket
        .send(Message::Text("Conexión WebSocket establecida".into()))
        .await
        .is_err()
    {
        return;
    }

    // Escuchamos mensajes entrantes del cliente de forma asíncrona
    while let Some(Ok(mensaje)) = socket.recv().await {
        match mensaje {
            Message::Text(texto) => {
                println!("📩 Recibido por WS: {}", texto);
                let respuesta = format!("Eco servidor: {}", texto);
                if socket.send(Message::Text(respuesta.into())).await.is_err() {
                    break;
                }
            }
            Message::Close(_) => {
                println!("👋 Cliente cerró el WebSocket");
                break;
            }
            _ => {}
        }
    }
}

#[tokio::main]
async fn main() {
    let app = Router::new().route("/ws", get(ws_handler));

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("⚡ Servidor WebSocket listo en ws://127.0.0.1:3000/ws");
    axum::serve(listener, app).await.unwrap();
}
```

---

### ¿Cómo funciona `manejar_socket`?

Todo comienza en `ws_handler`: cuando un cliente hace una petición HTTP `GET /ws` con la cabecera de actualización (`Upgrade: websocket`), el extractor `WebSocketUpgrade` acepta el cambio de protocolo mediante `ws.on_upgrade(manejar_socket)` y delega la conexión ya abierta a nuestra función asíncrona `manejar_socket(mut socket: WebSocket)`.

A partir de ese momento ocurre lo siguiente:

1. **Propiedad exclusiva del canal (`mut socket`):** Cada cliente conectado ejecuta su propia tarea asíncrona independiente con su propio objeto `socket`, que debe ser mutable (`mut`) porque tanto enviar como recibir bytes altera su estado interno.
2. **Saludo inicial (`socket.send(...)`):** Nada más abrirse el canal, el servidor toma la iniciativa (algo imposible en HTTP clásico) y envía un mensaje de bienvenida. Si el envío falla (`.is_err()`), significa que el cliente se desconectó de inmediato y salimos con `return`.
3. **Bucle de escucha continua (`while let Some(Ok(mensaje)) = socket.recv().await`):**
   * `socket.recv().await` suspende la tarea sin bloquear el hilo hasta que llega un paquete (*frame*) del cliente.
   * Si el cliente envía texto (`Message::Text(texto)`), lo imprimimos en consola y devolvemos una respuesta precedida de `"Eco servidor: "`. Si falla el envío, rompemos el bucle con `break`.
   * Si el cliente cierra la pestaña o finaliza la conexión (`Message::Close(_)`), registramos la despedida y salimos del bucle, tras lo cual Rust libera automáticamente los recursos del `socket`.
   * El brazo comodín `_ => {}` ignora otros tipos de tramas internas del protocolo (como datos binarios `Message::Binary` o latidos `Ping`/`Pong`, que Axum ya responde automáticamente por debajo).

#### ¿Qué hace exactamente `.into()`?

En Axum (desde la versión `0.8`), la variante `Message::Text` no almacena un `String` tradicional, sino un tipo especializado llamado **`Utf8Bytes`** (diseñado para gestionar cadenas UTF-8 en red sin realizar copias innecesarias en memoria).

Como nosotros tenemos un literal `&str` (`"Conexión WebSocket establecida"`) o un `String` (`respuesta`), llamamos a **`.into()`** (del *trait* estándar `std::convert::Into`) para que Rust los convierta de forma ergonómica y segura al tipo `Utf8Bytes` que exige `Message::Text`.

---

### Cómo probar el servidor WebSocket

A diferencia de una API REST, no podemos probar un WebSocket con un `curl` estándar porque requiere mantener una conexión interactiva abierta. Tienes dos formas muy sencillas de probarlo una vez arrancado con `cargo run`:

#### Opción A: Desde la consola de cualquier navegador web (Sin instalar nada)
1. Abre tu navegador (Chrome, Firefox, Edge) y pulsa **F12** para abrir las *Herramientas de Desarrollador*.
2. Ve a la pestaña **Consola (Console)**, pega el siguiente código JavaScript y pulsa **Enter**:

```javascript
const ws = new WebSocket("ws://127.0.0.1:3000/ws");

ws.onopen = () => {
    console.log("✅ Conectado al servidor Rust");
    ws.send("¡Hola desde el navegador!");
};

ws.onmessage = (evento) => {
    console.log("📨 Mensaje recibido:", evento.data);
};
```

Verás inmediatamente en la consola del navegador tanto el saludo inicial (`Conexión WebSocket establecida`) como el eco (`Eco servidor: ¡Hola desde el navegador!`). Puedes seguir enviando mensajes escribiendo `ws.send("Otro mensaje")` y cerrar la conexión con `ws.close()`.

#### Opción B: Desde la terminal con `websocat`
Si prefieres probarlo desde la línea de comandos (el equivalente a `curl` para WebSockets), puedes instalar **`websocat`** (escrito en Rust) y conectarte directamente:

```bash
# Instalar websocat (una sola vez)
cargo install websocat

# Conectarse al servidor y escribir mensajes interactivamente
websocat ws://127.0.0.1:3000/ws
```

Nada más conectar verás el mensaje de bienvenida; escribe cualquier texto y pulsa **Enter** para recibir el eco al instante.
