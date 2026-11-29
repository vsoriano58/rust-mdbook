# Arquitectura de Servidores y APIs

En el módulo anterior trabajamos directamente con sockets TCP y UDP a nivel de bytes. Sin embargo, cuando necesitas exponer servicios hacia aplicaciones web, móviles o clientes externos a través de Internet, lo estándar es construir una **API HTTP / REST** o un canal **WebSocket**.

A continuación realizamos una descripción general de estas tecnologías.

## Protocolos de Red: TCP, UDP, HTTP/REST y WebSockets

Para entender cómo encajan estas tecnologías antes de escribir código en Rust, la clave es ver que **no compiten en el mismo nivel**, sino que funcionan como capas apiladas (la pila TCP/IP).

**Un WebSocket es un canal bidireccional persistente que vive *encima* de TCP, mientras que HTTP/REST es un modelo de petición-respuesta sin estado que también suele usar TCP, y UDP es un protocolo base ultra rápido pero sin garantías de entrega.**

---

### 1. La jerarquía de capas (El mapa mental)

Antes de comparar, visualiza cómo se apilan los protocolos:

* **Capa de Transporte (El motor):** Aquí viven **TCP** y **UDP**. Se encargan de mover bytes de una máquina a otra.
* **Capa de Aplicación (Las reglas del juego):** Aquí viven **HTTP/REST** y **WebSockets**. Usan la capa de transporte para dar formato y sentido a esos bytes.

---

### 2. TCP vs. UDP vs. WebSockets

Aunque todos mueven datos, su comportamiento y garantías son muy distintos.

| Característica | UDP | TCP | WebSocket |
| :--- | :--- | :--- | :--- |
| **Nivel / Capa** | Transporte (base) | Transporte (base) | Aplicación (corre sobre TCP) |
| **Conexión** | Sin conexión (dispara y olvida) | Orientado a conexión (requiere *handshake*) | Persistente (inicia con HTTP, sigue sobre TCP) |
| **Fiabilidad** | No garantiza entrega ni orden | Garantiza entrega, orden y sin duplicados | Hereda la fiabilidad total de TCP |
| **Formato de datos** | Datagramas (paquetes sueltos) | Flujo continuo de bytes (*stream*) | Mensajes enmarcados (*frames*: texto o binario) |
| **Bidireccionalidad** | Sí, si ambos conocen IP y puerto | Sí (*full-duplex* nativo) | Sí (*full-duplex* estructurado) |
| **Caso de uso típico** | Videojuegos *online*, *streaming* de vídeo, DNS | Bases de datos, transferencia de archivos, base web | Chats, paneles en tiempo real, notificaciones |

#### Analogías y diferencias clave

* **Analogía TCP ↔ WebSocket:** Un WebSocket *es* una conexión TCP vitaminada. Mientras TCP te entrega un "tubo de bytes crudos" donde tú tienes que decidir dónde empieza y acaba cada mensaje (*framing*), WebSocket ya incluye ese empaquetado de fábrica.
* **Diferencia UDP ↔ WebSocket:** UDP es como enviar postales por correo ordinario: llegan rápido, pero alguna puede perderse o llegar desordenada. WebSocket (al ir sobre TCP) es como una llamada telefónica: la línea queda abierta, todo lo que dices llega en orden y sabes si se corta.

---

### 3. API HTTP / REST vs. WebSockets

Ambos son protocolos de capa de aplicación y ambos empiezan igual, pero su ciclo de vida es opuesto.

#### Similitudes

* **Base común:** Ambos funcionan sobre TCP y utilizan los mismos puertos estándar (80 para tráfico normal, 443 para cifrado TLS: `https://` y `wss://`).
* **El saludo inicial:** Todo WebSocket nace como una petición HTTP normal que incluye una cabecera especial (`Upgrade: websocket`). Si el servidor acepta, la conexión HTTP "muta" a WebSocket y se queda abierta.

#### Diferencias

* **Iniciativa (Quién habla):** 
  * En **HTTP/REST**, el cliente siempre pregunta y el servidor responde (como consultar un diccionario). El servidor nunca puede iniciar la charla.
  * En **WebSockets**, cualquiera de los dos puede enviar datos en cualquier momento sin que el otro lo haya pedido antes.
* **Estado y Ciclo de vida:**
  * **HTTP/REST** es *stateless* (sin estado): abres conexión, pides un recurso, recibes respuesta y (conceptualmente) cierras. Cada petición repite cabeceras pesadas (cookies, tokens, User-Agent).
  * **WebSocket** es *stateful* (con estado): el saludo pesado se hace **una sola vez**. Después, los mensajes viajan con apenas 2 a 14 bytes de sobrecarga, lo que lo hace muy ligero y rápido.

---

## Resumen práctico en Rust

* Usa **UDP** (`tokio::net::UdpSocket`) si necesitas velocidad extrema y toleras perder algún dato.
* Usa **TCP** (`tokio::net::TcpListener`) si estás creando tu propio protocolo binario a medida desde cero.
* Usa **HTTP/REST** (`axum`, `actix-web`) para operaciones CRUD clásicas (crear usuario, pedir perfil).
* Usa **WebSockets** (`tokio-tungstenite` o el extractor `WebSocket` de `axum`) cuando el navegador o cliente necesite recibir actualizaciones en vivo del servidor.


En Rust, el framework web de referencia es **Axum**, desarrollado por el propio equipo de **Tokio**. Destaca por su diseño ergonómico basado en tipos, su ausencia de macros mágicas complejas y su altísimo rendimiento.

**En este módulo aprenderás:**

* Cómo levantar un servidor HTTP asíncrono moderno con **Axum**.
* Cómo definir **rutas**, extraer parámetros o cuerpos **JSON** y compartir estado seguro entre peticiones.
* Cómo establecer canales de comunicación bidireccional en tiempo real mediante **WebSockets**.
* Cómo construir un **Proyecto Práctico**: un backend REST y WebSocket capaz de recibir y retransmitir telemetría en vivo.

¡Construyamos servicios web ultrarrápidos!

