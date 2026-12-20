# Rutas, extractores y estado compartido

La característica más elegante de Axum son los **Extractores** (*Extractors*). Basta con añadir parámetros con un tipo concreto a tu función `async` para que Axum extraiga y valide automáticamente datos de la URL, cabeceras, cuerpo JSON o el estado global de la aplicación.

## Extractores principales (`Path`, `Json` y `State`)

En otros lenguajes y *frameworks* (como Express en JavaScript o Flask en Python), las funciones que atienden peticiones suelen recibir un único objeto genérico `request` del que debemos ir extrayendo los datos manualmente (`req.params`, `req.body`, etc.).

**Axum sigue una filosofía opuesta basada en *Extractores* (*Extractors*):** tú declaras en los parámetros de la función exactamente qué piezas de la petición HTTP necesitas, y Axum se encarga de extraerlas, validarlas y convertirlas a tipos seguros de Rust antes siquiera de ejecutar el cuerpo de tu función.

Estos son los principales extractores.

* **`Path<T>`:** Extrae segmentos dinámicos de la URL (por ejemplo, `/nodos/{id}`).
* **`Json<T>`:** Deserializa el cuerpo de una petición `POST` hacia una estructura con `Deserialize`. Si el JSON está mal formado, Axum responde automáticamente con un error `400 Bad Request`.
* **`State<T>`:** Inyecta el estado compartido de la aplicación (envuelto normalmente en **`Arc<Mutex<T>>`** o **`Arc<RwLock<T>>`**).

> **Nota sobre el orden:** En la firma del *handler*, el extractor que consume el cuerpo de la petición (como `Json<T>`) debe ir siempre **en último lugar**.

## Ejemplo práctico: API REST de Telemetría con Estado en Memoria

En este ejemplo construiremos una pequeña API capaz de recibir lecturas de sensores (`POST`) y almacenarlas en memoria para ser consultadas posteriormente (`GET`) mediante identificadores dinámicos en la URL.

### Creación del proyecto y dependencias

Crea un nuevo proyecto binario con Cargo y añade las tres dependencias necesarias (`axum` para el servidor web, `tokio` como motor asíncrono y `serde` con la característica `derive` para serializar y deserializar JSON)

```bash
cargo new api_telemetria
cd api_telemetria

cargo add axum
cargo add tokio --features full
cargo add serde --features derive
```

#### El código

```rust,ignore
use axum::{
    extract::{Path, State},
    http::StatusCode,
    routing::{get, post},
    Json, Router,
};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::{Arc, Mutex};

// Alias para que la firma de nuestro estado compartido sea limpia
type BaseDatosMemoria = Arc<Mutex<HashMap<String, f32>>>;

#[derive(Deserialize)]
struct NuevaLectura {
    nodo: String,
    valor: f32,
}

#[derive(Serialize)]
struct RespuestaNodo {
    nodo: String,
    ultima_lectura: f32,
}

// POST /api/lecturas -> Guarda una nueva lectura en el estado compartido
async fn registrar_lectura(
    State(db): State<BaseDatosMemoria>,
    Json(payload): Json<NuevaLectura>,
) -> StatusCode {
    let mut mapa = db.lock().unwrap();
    mapa.insert(payload.nodo, payload.valor);
    StatusCode::CREATED
}

// GET /api/nodos/{id} -> Consulta el último valor de un nodo específico
async fn consultar_nodo(
    State(db): State<BaseDatosMemoria>,
    Path(id): Path<String>,
) -> Result<Json<RespuestaNodo>, StatusCode> {
    let mapa = db.lock().unwrap();

    match mapa.get(&id) {
        Some(&valor) => Ok(Json(RespuestaNodo {
            nodo: id,
            ultima_lectura: valor,
        })),
        None => Err(StatusCode::NOT_FOUND),
    }
}

#[tokio::main]
async fn main() {
    let estado_inicial: BaseDatosMemoria = Arc::new(Mutex::new(HashMap::new()));

    let app = Router::new()
        .route("/api/lecturas", post(registrar_lectura))
        .route("/api/nodos/{id}", get(consultar_nodo))
        .with_state(estado_inicial); // Inyectamos el estado al Router

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3008").await.unwrap();
    println!("🌐 Servidor escuchando en http://127.0.0.1:3000 (y accesible en toda la red local)");
    axum::serve(listener, app).await.unwrap();
}
```

### ¿De dónde salen `State(db)`, `Path(id)` y `Json(payload)`?

Cuando ves `Path(id): Path<String>` en la firma de una función, estás viendo dos mecanismos trabajando juntos:

1. **Los Extractores de Axum:** `State`, `Path` y `Json` son tipos envoltorio (*tuple structs*) proporcionados por `axum::extract`. Cada uno sabe cómo leer una parte concreta de la petición HTTP entrante.
2. **Desestructuración de Rust:** Al escribir `Path(id)` en el argumento en lugar de un simple nombre de variable, usamos *pattern matching* nativo de Rust para "abrir la caja" `Path` directamente en la firma y quedarnos con su contenido (`String`) en una variable local llamada `id`.

---

### Anatomía de `registrar_lectura` (`POST /api/lecturas`)

Esta función se ejecuta cuando un cliente envía datos nuevos al servidor. Observa cómo trabaja cada pieza:

* **`State(db): State<BaseDatosMemoria>`:** En `main()`, creamos un `HashMap` protegido por un `Mutex` (para evitar carreras de datos entre hilos) y envuelto en un `Arc` (para poder compartir su propiedad de forma segura entre múltiples peticiones concurrentes), e inyectamos esa referencia en el enrutador con `.with_state(estado_inicial)`. Al pedir `State(db)`, Axum clona automáticamente el puntero `Arc` (una operación casi gratuita) y nos entrega acceso directo a esa base de datos compartida en la variable `db`.
* **`Json(payload): Json<NuevaLectura>`:** Este extractor lee el cuerpo (*body*) de la petición HTTP, verifica que sea JSON válido y lo deserializa automáticamente en nuestra `struct NuevaLectura` gracias a `serde`. Si el cliente envía un JSON mal formado o le falta un campo, **Axum rechaza la petición automáticamente con un error `400 Bad Request` o `422 Unprocessable Entity`** sin que nuestra función llegue a ejecutarse.
* **Bloqueo e inserción (`db.lock().unwrap()`):** Adquirimos el cerrojo exclusivo del `Mutex` para obtener acceso mutable al `HashMap`, insertamos el par `(nodo, valor)` y devolvemos el código HTTP `201 Created` (`StatusCode::CREATED`). En cuanto la función termina, `mapa` sale de ámbito y el cerrojo se libera automáticamente.

---

### Anatomía de `consultar_nodo` (`GET /api/nodos/{id}`)

Cuando un cliente accede a una URL como `http://localhost:3000/api/nodos/25`, Axum dispara este *handler*:

* **`Path(id): Path<String>`:** En el `Router` definimos la ruta dinámica `/api/nodos/{id}`. El extractor `Path` captura el segmento variable de la URL (`"25"`) y lo convierte al tipo indicado (`String`). Si hubiéramos escrito `Path(id): Path<u32>`, Axum intentaría convertir `"25"` a número entero y devolvería un error `400 Bad Request` automáticamente si alguien llamara a `/api/nodos/abc`.
* **`State(db)`:** Al igual que en el *handler* anterior, recibimos un clon del puntero `Arc` apuntando exactamente al mismo `HashMap` en memoria donde `registrar_lectura` guardó los datos.
* **Retorno falible (`Result<Json<RespuestaNodo>, StatusCode>`):** En Axum, un `Result` donde tanto el caso `Ok` como el `Err` implementan `IntoResponse` es una respuesta HTTP válida:
  * Si `mapa.get(&id)` encuentra el nodo (`Some(&valor)`), devolvemos `Ok(Json(...))`, que responde con un estado `200 OK` y los datos serializados en JSON.
  * Si el nodo no existe (`None`), devolvemos `Err(StatusCode::NOT_FOUND)`, enviando una respuesta limpia con el código HTTP `404 Not Found`.

> **Regla importante de orden en Axum:** Los extractores que consumen el cuerpo de la petición (como `Json` o `String`) **siempre deben ir en último lugar** en la lista de parámetros de la función, ya que el flujo de bytes del cuerpo HTTP solo puede leerse una vez. Extractores que solo leen metadatos o estado (`State`, `Path`, `Query`, `HeaderMap`) pueden ir antes en cualquier orden.



## Probando la API en funcionamiento

Una vez arrancado el servidor con `cargo run`, abre una segunda terminal y ejecuta los siguientes comandos con `curl` para comprobar el ciclo completo de escritura y lectura:

### Paso 1: Registrar una nueva lectura (`POST`)
Enviamos un objeto JSON con los datos del nodo `"25"` indicando la cabecera `Content-Type: application/json`:

```bash
curl -i -X POST http://127.0.0.1:3000/api/lecturas \
  -H "Content-Type: application/json" \
  -d '{"nodo": "25", "valor": 23.8}'
```

El servidor responderá con **`HTTP/1.1 201 Created`**, confirmando que la lectura se ha guardado en el `HashMap` compartido.

### Paso 2: Consultar un nodo existente (`GET`)
Ahora pedimos la última lectura registrada para el nodo `"25"` a través de su ruta dinámica:

```bash
curl -i http://127.0.0.1:3000/api/nodos/25
```

El servidor devolverá **`HTTP/1.1 200 OK`** junto con el JSON generado automáticamente:

```json
{"nodo":"25","ultima_lectura":23.8}
```

### Paso 3: Consultar un nodo inexistente (Manejo de errores)
Si intentamos consultar un identificador que aún no ha enviado datos (por ejemplo, el nodo `"99"`):

```bash
curl -i http://127.0.0.1:3000/api/nodos/gg
```

El servidor responderá de forma controlada con **`HTTP/1.1 404 Not Found`**.


