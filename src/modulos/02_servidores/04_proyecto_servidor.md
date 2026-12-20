# Proyecto Final: Hub de Telemetría en Tiempo Real (REST + WebSockets)

En este proyecto integraremos todo lo aprendido en el módulo combinando dos protocolos distintos dentro de un mismo servidor Axum:

1. **Ingesta mediante API REST (`POST /api/telemetria`):** Sensores o dispositivos externos envían sus lecturas en formato JSON mediante peticiones HTTP clásicas.
2. **Difusión mediante WebSockets (`GET /ws`):** Uno o varios paneles visuales (*dashboards*) mantienen una conexión abierta y reciben al instante cada nueva lectura conforme llega al servidor, sin necesidad de recargar ni hacer peticiones repetitivas.

Para conectar ambas partes sin bloqueos ni `Mutex`, utilizaremos un canal **`tokio::sync::broadcast`**, diseñado específicamente para enviar una copia de cada mensaje a múltiples receptores simultáneos (*uno a muchos*).

---

## Creación del proyecto y dependencias

Crea un nuevo proyecto binario con Cargo y añade `axum` (con soporte para WebSockets), `tokio` (para el *runtime* asíncrono y los canales `broadcast`), `serde` (para derivar la serialización) y `serde_json` (para convertir la estructura a una cadena de texto JSON que pueda viajar por el canal):

```bash
cargo new hub_telemetria
cd hub_telemetria

cargo add axum --features ws
cargo add tokio --features full
cargo add serde --features derive
cargo add serde_json
```

---

### Código completo del servidor

```rust,no_run
use axum::{
    extract::{
        ws::{Message, WebSocket, WebSocketUpgrade},
        State,
    },
    http::StatusCode,
    response::IntoResponse,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use tokio::sync::broadcast;

#[derive(Clone, Serialize, Deserialize, Debug)]
struct EventoTelemetria {
    dispositivo: String,
    temperatura: f32,
    estado: String,
}

#[tokio::main]
async fn main() {
    // Canal broadcast de Tokio: permite enviar un mismo mensaje a N receptores a la vez
    let (tx, _rx) = broadcast::channel::<String>(100);

    let app = Router::new()
        .route("/api/telemetria", post(recibir_telemetria))
        .route("/ws", get(conectar_ws))
        .with_state(tx);

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    println!("🚀 Hub de Telemetría activo en http://127.0.0.1:3000");
    println!("   -> Enviar datos: POST /api/telemetria");
    println!("   -> Escuchar vivo: WS /ws");

    axum::serve(listener, app).await.unwrap();
}

// Endpoint REST para ingesta de datos de sensores
async fn recibir_telemetria(
    State(tx): State<broadcast::Sender<String>>,
    Json(evento): Json<EventoTelemetria>,
) -> StatusCode {
    if let Ok(json_texto) = serde_json::to_string(&evento) {
        println!("📡 Nueva telemetría recibida: {}", json_texto);
        // Difundimos el JSON a todos los clientes WebSocket conectados (ignoramos si hay 0 oyentes)
        let _ = tx.send(json_texto);
        StatusCode::ACCEPTED
    } else {
        StatusCode::BAD_REQUEST
    }
}

// Endpoint WebSocket para paneles visuales en tiempo real
async fn conectar_ws(
    ws: WebSocketUpgrade,
    State(tx): State<broadcast::Sender<String>>,
) -> impl IntoResponse {
    // Suscribimos este nuevo cliente al canal broadcast
    let rx = tx.subscribe();
    ws.on_upgrade(move |socket| retransmitir_a_cliente(socket, rx))
}

async fn retransmitir_a_cliente(mut socket: WebSocket, mut rx: broadcast::Receiver<String>) {
    println!("🖥️ Nuevo panel visual suscrito al flujo en vivo");

    while let Ok(mensaje_json) = rx.recv().await {
        if socket.send(Message::Text(mensaje_json.into())).await.is_err() {
            println!("🔌 Panel visual desconectado");
            break;
        }
    }
}
```

---

### Anatomía del código: ¿Cómo trabajan juntas las piezas?

#### `main()` y el canal `broadcast` sin `Mutex`
* **`broadcast::channel::<String>(100)`:** Crea un canal de difusión con capacidad para almacenar hasta `100` mensajes en cola. Nos devuelve un transmisor (`tx`) y un receptor inicial (`_rx`, que descartamos con `_` porque cada cliente WebSocket creará el suyo propio al conectarse).
* **¿Por qué no usamos `Arc<Mutex<...>>` aquí?** A diferencia de un `HashMap`, el tipo `broadcast::Sender` ya está diseñado para ser clonado de forma segura y barata entre hilos (`tx.clone()`), por lo que podemos pasarlo directamente a `.with_state(tx)` sin envolverlo en un `Arc` ni bloquear hilos con un `Mutex`.

#### `recibir_telemetria` (La entrada REST)
* Recibe el transmisor `State(tx)` y deserializa automáticamente el JSON entrante en `Json(evento)`.
* **`serde_json::to_string(&evento)`:** Vuelve a convertir la estructura `EventoTelemetria` en una cadena `String` en formato JSON lista para enviarse por el canal.
* **`let _ = tx.send(json_texto);`:** Publica el mensaje para todos los clientes suscritos. El método `send` devuelve un `Err` únicamente si en ese instante hay **cero** clientes WebSocket escuchando; como para nuestro servidor es perfectamente normal recibir datos aunque nadie esté mirando el panel todavía, descartamos ese resultado con `let _ =` y respondemos con `StatusCode::ACCEPTED` (`202 Accepted`).

#### `conectar_ws` (La suscripción)
* Combina dos extractores: `WebSocketUpgrade` (para aceptar el cambio de protocolo HTTP → WebSocket) y `State(tx)` (para acceder al canal de difusión).
* **`let rx = tx.subscribe();`:** Crea un nuevo receptor (`broadcast::Receiver`) exclusivo para el cliente que acaba de llegar. A partir de este momento, `rx` recibirá una copia de todo lo que se envíe por `tx`.
* **`ws.on_upgrade(move |socket| ...)`:** Utiliza un *closure* `move` para transferir la propiedad tanto del nuevo `socket` como de su receptor `rx` a la tarea asíncrona que gestionará esa conexión.

#### `retransmitir_a_cliente` (El flujo en vivo)
* **`while let Ok(mensaje_json) = rx.recv().await`:** La tarea queda suspendida de forma eficiente esperando a que llegue un nuevo mensaje por el canal interno `rx`.
* En cuanto `recibir_telemetria` llama a `tx.send(...)`, todas las tareas `retransmitir_a_cliente` activas despiertan simultáneamente y envían el JSON por su respectivo `socket`.
* Si el envío falla (`.is_err()`, por ejemplo porque el usuario cerró la pestaña del navegador), rompemos el bucle con `break`; al salir de la función, Rust destruye `rx` y `socket`, desuscribiendo automáticamente al cliente del canal sin fugas de memoria.

---

### Cómo probar el Hub en tiempo real

Para apreciar la potencia de esta arquitectura, lo ideal es abrir **dos clientes WebSocket simultáneos** (simulando dos pantallas de control) y enviar datos desde una terminal.

> **Nota sobre puertos:** Si tienes `mdbook serve` ocupando el puerto `3000`, recuerda cambiar `0.0.0.0:3000` por otro puerto libre (como `0.0.0.0:3004`) antes de ejecutar `cargo run`.

#### Paso 1: Arrancar el servidor
En una terminal dentro de la carpeta del proyecto:
```bash
cargo run
```

#### Paso 2: Suscribir dos paneles visuales (WebSockets)
Abre **dos pestañas distintas** en tu navegador, pulsa **F12** en ambas para abrir la **Consola** y ejecuta este código en cada una:

```javascript
const ws = new WebSocket("ws://127.0.0.1:3000/ws");

ws.onopen = () => console.log("🟢 Conectado al Hub de Telemetría");
ws.onmessage = (evento) => {
    const datos = JSON.parse(evento.data);
    console.log("🌡️ Lectura en vivo:", datos);
};
```
*(Si prefieres hacerlo desde terminales con `websocat`, ejecuta `websocat ws://127.0.0.1:3000/ws` en dos ventanas diferentes).*

#### Paso 3: Simular sensores enviando lecturas (`POST`)
Abre otra terminal y envía varias lecturas mediante `curl`:

```bash
# Lectura del sensor norte
curl -i -X POST http://127.0.0.1:3000/api/telemetria \
  -H "Content-Type: application/json" \
  -d '{"dispositivo": "Sensor-Norte-01", "temperatura": 24.5, "estado": "OK"}'

# Lectura de alerta en la caldera
curl -i -X POST http://127.0.0.1:3000/api/telemetria \
  -H "Content-Type: application/json" \
  -d '{"dispositivo": "Caldera-Principal", "temperatura": 89.2, "estado": "ALERTA"}'
```

Observa cómo **ambas pestañas del navegador reciben el objeto JSON de forma simultánea e instantánea** en cuanto ejecutas cada comando `curl`.

