# Servidores web modernos con Axum

**Axum** se integra directamente sobre el runtime **Tokio** y la librería estándar de HTTP **Hyper** en la que se apoya por debajo para recibir y enviar el tráfico HTTP. En lugar de inventar su propio sistema de tipos o macros complejas, utiliza funciones asíncronas normales de Rust como manejadores (*handlers*) de rutas.

## Instalación de dependencias

Para crear un servidor básico con Axum y soporte JSON necesitamos:

```bash
cargo add tokio --features full
cargo add axum
cargo add serde --features derive
```

## Estructura mínima de un servidor Axum

Un servidor Axum se compone de tres pasos:
1. Definir funciones `async` (*handlers*) que devuelven cualquier tipo que implemente `IntoResponse` (como `&str`, `String`, `Json<T>` o códigos de estado HTTP).
2. Asociar rutas URL y métodos HTTP (`get`, `post`, `put`, `delete`) mediante un **`Router`**.
3. Vincular un `TcpListener` de Tokio y arrancar el servidor con **`axum::serve`**.

## Nuestro primer servidor web con Axum

Veamos cómo construir un servidor HTTP funcional capaz de servir tanto texto plano como respuestas estructuradas en formato JSON:

```rust,ignore
use axum::{routing::get, Json, Router};
use serde::Serialize;

#[derive(Serialize)]
struct EstadoSistema {
    servicio: String,
    version: String,
    activo: bool,
}

// Handler que devuelve texto plano
async fn raiz() -> &'static str {
    "Servidor Rust + Axum operativo 🚀"
}

// Handler que serializa automáticamente la struct a JSON
async fn estado() -> Json<EstadoSistema> {
    let info = EstadoSistema {
        servicio: String::from("Motor de Telemetría"),
        version: String::from("1.0.0"),
        activo: true,
    };
    Json(info)
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Construimos el enrutador
    let app = Router::new()
        .route("/", get(raiz))
        .route("/api/estado", get(estado));

    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await?;
    println!("🌐 Servidor web escuchando en http://127.0.0.1:3000");

    axum::serve(listener, app).await?;
    Ok(())
}
```

### Rutas y servicios expuestos

Este servidor define dos puntos de acceso (*endpoints*) HTTP configurados en el `Router`, ambos accesibles mediante peticiones `GET`:

* **`GET /` (Raíz):** Ejecuta el *handler* `raiz()`. Devuelve un mensaje breve en **texto plano** (`text/plain`) que sirve como comprobación rápida (*health check*) para verificar que el servidor está encendido y respondiendo.
* **`GET /api/estado` (Telemetría):** Ejecuta el *handler* `estado()`. Construye una instancia de `EstadoSistema` con los datos del servicio y la devuelve serializada en **formato JSON** (`application/json`), pensado para ser consumido por otras aplicaciones o interfaces *frontend*.


---

### ¿Qué significa exactamente `0.0.0.0:3000`?

Al ejecutar `TcpListener::bind("0.0.0.0:3000")`, le estamos indicando al sistema operativo que escuche conexiones entrantes en el puerto **`3000`** a través de **todas las interfaces de red disponibles** en la máquina.

En la práctica, esto habilita tres vías de acceso:

* **Acceso local (`127.0.0.1` o `localhost`):** Puedes conectarte desde tu propio ordenador a través de la interfaz de bucle local (*loopback*).
* **Acceso en red local (LAN / Wi-Fi):** Cualquier otro dispositivo conectado a tu misma red (otro ordenador, un teléfono móvil o una placa IoT) podrá comunicarse con tu servidor usando tu IP privada (por ejemplo, `http://192.168.1.45:3000`).
* **Acceso desde Internet:** Si despliegas este programa en un servidor en la nube (VPS), dentro de un contenedor Docker, o abres el puerto en tu router, el servidor será accesible desde cualquier parte de Internet mediante su IP pública.

> **Nota de seguridad:** Si durante el desarrollo solo quieres aceptar conexiones originadas en tu propia máquina y bloquear cualquier acceso externo, debes enlazar el servidor a `127.0.0.1:3000`. En cambio, `0.0.0.0` es imprescindible cuando despliegas en producción o dentro de contenedores.

---

### Claves de diseño en este código

* **La magia del trait `IntoResponse`:** Observa que `raiz()` devuelve un `&'static str` mientras que `estado()` devuelve un `Json<EstadoSistema>`. El `Router` de Axum acepta funciones con distintos tipos de retorno gracias a que ambos implementan el *trait* `IntoResponse`, que se encarga de construir una respuesta HTTP completa (con su código de estado `200 OK` y su cabecera `Content-Type` adecuada).
* **Serialización automática con `serde`:** Al derivar `#[derive(Serialize)]` en `EstadoSistema` y envolver la instancia en `Json(info)`, Axum transforma la estructura de Rust en una cadena JSON válida y añade la cabecera `Content-Type: application/json` sin necesidad de parseo manual.
* **Separación entre red y HTTP:** Aquí creamos explícitamente el socket TCP asíncrono (`tokio::net::TcpListener`) y se lo entregamos a `axum::serve`. Esto refleja la arquitectura de capas que vimos anteriormente: Axum (apoyado en Hyper) gestiona el protocolo HTTP directamente sobre el flujo de bytes TCP que le proporciona Tokio.
* **Manejo limpio de errores con `?`:** Al hacer que `main` devuelva un `Result`, si el puerto `3000` ya estuviera ocupado por otro proceso, el operador `?` capturará el error de sistema y cerrará el programa de forma controlada en lugar de provocar un *panic*.

---

### Probando el servidor con `curl`

Con el servidor en marcha (`cargo run`), abre otra terminal y comprueba ambos *endpoints*:

```bash
# 1. Consultar la ruta raíz (devuelve texto plano)
curl -i http://127.0.0.1:3000

# 2. Consultar el estado en formato JSON
curl -i http://127.0.0.1:3000/api/estado
```

*(El flag `-i` le pide a `curl` que muestre también las cabeceras HTTP de respuesta, donde podrás verificar cómo Axum cambia automáticamente `Content-Type` entre `text/plain` y `application/json`).*


