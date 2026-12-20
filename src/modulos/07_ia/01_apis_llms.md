# Consumo de APIs de LLMs y generación estructurada

<!-- toc -->

Bienvenido al punto de encuentro entre el rendimiento de **Rust** y el potencial de la **Inteligencia Artificial moderna**. Si ya has dado tus primeros pasos programando con IA (quizás entrenando algún pequeño modelo de clasificación en Python o usando librerías clásicas), en este capítulo vamos a cambiar las reglas del juego: dejaremos de entrenar modelos desde cero para aprender a **consumir modelos preentrenados** mediante APIs y obligarlos a devolver datos estructurados que nuestro código en Rust pueda procesar con total seguridad.

## ¿Dónde nos situamos? El mapa de la IA

Para ubicarnos rápidamente, podemos dividir la Inteligencia Artificial práctica actual en dos grandes familias según su propósito:

* **IA Analítica o Predictiva:** Es la IA tradicional que clasifica, predice números o detecta patrones (por ejemplo, predecir el precio de una vivienda, detectar spam o reconocer dígitos escritos a mano).
* **IA Generativa (GenAI):** Es la rama en la que nos centraremos aquí. En lugar de limitarse a etiquetar o predecir un dato existente, estos sistemas son capaces de **crear contenido nuevo** (texto, código, imágenes o audio) que no estaba explícitamente en sus datos de entrenamiento, siguiendo patrones aprendidos.

Dentro de la IA Generativa, nosotros trabajaremos específicamente con **LLMs (*Large Language Models* o Grandes Modelos de Lenguaje)**, redes neuronales gigantescas especializadas en comprender y generar lenguaje humano (y código de programación).

## ¿Cómo funciona y qué "sabe" un LLM?

Un LLM es, en esencia, un motor estadístico avanzado entrenado para predecir la siguiente palabra (o fragmento de palabra, llamado *token*) más probable dada una secuencia de texto previa. 

A diferencia de los modelos pequeños que se entrenan para una tarea única, modelos modernos como **Llama 3.2** son **modelos fundacionales de propósito general**. Han sido entrenados previamente con cantidades masivas de texto extraído de internet, libros, artículos científicos y repositorios de código. Por eso, el modelo "conoce" prácticamente cualquier tema general: sabe historia, cocina, matemáticas y cómo escribir código en Rust. No necesitamos enseñarle qué es un *struct* o un *JSON*; ya lo sabe porque formó parte de su entrenamiento base.

## El dúo dinámico: Ollama y Llama 3.2 en tu máquina

Habitualmente, cuando usamos herramientas como ChatGPT, nuestro programa envía una petición por internet a servidores gigantescos en la nube. Sin embargo, en este capítulo ejecutaremos todo en **local** (en tu propio ordenador) por tres razones clave: **privacidad total** (tus datos nunca salen de tu equipo), **coste cero** (sin pagar suscripciones ni *tokens*) y **control absoluto** sobre el entorno.

Para lograr esto sin complicarnos con configuraciones de hardware complejas, usamos dos piezas que trabajan juntas:

1. **El modelo (`llama3.2`):** Es el "cerebro". Es un archivo pesado que contiene millones de parámetros matemáticos (pesos) congelados tras su entrenamiento. Por sí solo, este archivo no sabe recibir peticiones de red ni hablar HTTP.
2. **El servidor (`Ollama`):** Es el "envoltorio" o motor de ejecución. Ollama carga el modelo `llama3.2` en la memoria de tu ordenador (RAM o GPU), gestiona los recursos de hardware y levanta un servidor web local (normalmente en `http://localhost:11434`) con una **API REST**.

El flujo de comunicación completo en nuestra máquina sigue este esquema:

```text
+--------------------+     HTTP POST (JSON)      +-------------------------+

|                    | ------------------------> |                         |
|  Tu App en Rust    |   (Prompt + Historial)    |     Servidor Ollama     |
|    (reqwest)       |                           |  (localhost:11434/api)  |
|                    | <------------------------ |                         |
+--------------------+     HTTP Response (JSON)  +-------------------------+
                                                            |   ^
                                              Inferencia    |   | Tokens
                                             (RAM / GPU)    v   | generados
                                                 +-------------------------+

                                                 |     Modelo llama3.2     |
                                                 |  (Pesos preentrenados)  |
                                                 +-------------------------+
```

Gracias a Ollama, nuestro programa en Rust no necesita saber nada sobre tensores ni tarjetas gráficas; simplemente usa un cliente HTTP como **`reqwest`** para enviar texto, y Ollama se encarga de pasárselo al modelo y devolvernos la respuesta.

## ¿Es una conversación real? El envío del estado

Cuando interactúas con un chat de IA, da la sensación de que el modelo recuerda lo que dijiste hace cinco minutos. Sin embargo, **los LLMs no tienen memoria propia (son *stateless* o sin estado)**. Cada vez que le envías una petición a Ollama, el modelo parte completamente de cero.

Entonces, ¿cómo mantiene el hilo? El truco está en el **registro de estado (historial de mensajes)** que envía nuestro programa en Rust. En cada nueva interacción, Rust le manda al servidor una lista ordenada con **toda la conversación acumulada hasta ese momento**, etiquetando quién dijo cada cosa mediante roles:

* **`system` (Sistema):** Instrucciones ocultas que definen el comportamiento del modelo (ej. *"Eres un asistente experto en Rust que solo responde en formato JSON"*).
* **`user` (Usuario):** Lo que nosotros o nuestra aplicación preguntamos.
* **`assistant` (Asistente):** Las respuestas que el propio modelo dio en turnos anteriores.

El modelo lee todo ese bloque de golpe, genera la siguiente respuesta coherente con el historial y vuelve a "olvidarlo" todo hasta que Rust le envíe la lista actualizada en la siguiente petición.

## El reto de este capítulo: de texto libre a datos estructurados

Por naturaleza, un LLM es "charlatán": si le pides los datos de un cliente, te responderá con frases amables como *"¡Claro! Aquí tienes los datos que pediste..."*. Eso es genial para un humano, pero terrible para un lenguaje fuertemente tipado como Rust. 

En las siguientes secciones veremos cómo construir las peticiones HTTP desde Rust utilizando **`reqwest`**, gestionar este historial de estado y, lo más importante, **forzar al modelo a responder siguiendo un esquema rígido (JSON)** para deserializar su respuesta directamente en nuestros propios `struct` de Rust.


La forma más rápida de dotar de capacidades de razonamiento, diagnóstico o procesamiento de lenguaje natural a una aplicación en Rust es conectarla mediante HTTP con un servidor de modelos (ya sea una API en la nube o un motor local como **Ollama** o **llama.cpp**).

En este capítulo construiremos un **analizador inteligente de telemetría** en Rust que envía un registro de estado de un servidor a un modelo de lenguaje local ejecutándose en **Ollama**, y obliga al modelo a responder estrictamente con un **objeto JSON tipado** que deserializamos directamente en una `struct` nativa de Rust mediante **`reqwest`** y **`serde_json`**.

---

## Requisitos previos (Servidor LLM local)

Para ejecutar este ejemplo en tu propia máquina sin depender de claves de API externas ni conexión a Internet, instala **Ollama** y descarga un modelo ligero como `llama3.2`:

```bash
# 1. Instalar Ollama
sudo snap install ollama

# 2. Descargar el modelo y dejar el servicio listo (escucha en el puerto 11434)
ollama pull llama3.2
```

*(Nota: Al instalar Ollama en Linux, el demonio suele quedar activo en segundo plano en `http://127.0.0.1:11434`. Si no lo estuviera, puedes arrancarlo en otra terminal con `ollama serve`).*

---

## Creación del proyecto y estructura de directorios

Crea un nuevo proyecto binario con Cargo y añade las cuatro dependencias necesarias (`reqwest` con soporte JSON, `tokio` como *runtime* asíncrono, `serde` y `serde_json`):

```bash
cargo new analizador_llm_rust
cd analizador_llm_rust

cargo add reqwest --features json
cargo add tokio --features full
cargo add serde --features derive
cargo add serde_json
```

La estructura de ficheros y directorios del proyecto es limpia y minimalista:

```text
analizador_llm_rust/
├── Cargo.toml      <-- Dependencias (reqwest, tokio, serde, serde_json)
└── src/
    └── main.rs     <-- Cliente HTTP asíncrono y deserialización estructurada
```

---

### Código completo (`src/main.rs`)

Sustituye el contenido de `src/main.rs` por el siguiente programa ejecutable:

```rust
use reqwest::Client;
use serde::{Deserialize, Serialize};

// Estructura que serializamos para enviar a la API de Ollama
#[derive(Serialize)]
struct PeticionOllama {
    model: String,
    prompt: String,
    stream: bool,
    format: String, // Obliga al modelo a generar una salida JSON sintácticamente válida
}

// Estructura intermedia que envuelve la respuesta de Ollama
#[derive(Deserialize)]
struct RespuestaOllama {
    response: String,
}

// Estructura de dominio que queremos que rellene la IA
#[derive(Deserialize, Debug)]
struct AnalisisTelemetria {
    estado_general: String,
    requiere_accion: bool,
    recomendacion: String,
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let cliente = Client::new();

    let log_sensor = "CPU 94%, Temp 86C, 3 paquetes perdidos en interfaz eth0";

    let prompt = format!(
        "Analiza este log de servidor: '{}'. \
         Responde SOLO con un objeto JSON válido que contenga exactamente estas tres claves: \
         'estado_general' (string: 'NORMAL', 'ADVERTENCIA' o 'CRITICO'), \
         'requiere_accion' (booleano: true o false), \
         'recomendacion' (string breve en español con la acción a tomar).",
        log_sensor
    );

    let cuerpo = PeticionOllama {
        model: String::from("llama3.2"),
        prompt,
        stream: false,
        format: String::from("json"),
    };

    println!("⏳ Enviando telemetría a Ollama para su análisis...");

    // Enviamos la petición POST al endpoint local de Ollama
    let res: RespuestaOllama = cliente
        .post("http://127.0.0.1:11434/api/generate")
        .json(&cuerpo)
        .send()
        .await?
        .error_for_status()? // Convierte errores HTTP (404, 500) en Err de Rust
        .json()
        .await?;

    // Deserializamos el texto JSON devuelto por el modelo a nuestra struct tipada
    let analisis: AnalisisTelemetria = serde_json::from_str(&res.response)?;

    println!("\n🤖 Diagnóstico estructurado de la IA:");
    println!("   • Estado general  : {}", analisis.estado_general);
    println!("   • Requiere acción : {}", analisis.requiere_accion);
    println!("   • Recomendación   : {}", analisis.recomendacion);

    Ok(())
}
```

---

## Claves técnicas a destacar

* **Doble capa de deserialización:** Observa que realizamos dos parseos JSON encadenados:
  1. Primero, `.json::<RespuestaOllama>().await?` parsea la respuesta HTTP del servidor Ollama, cuyo campo `response` contiene el texto generado por el modelo como un `String` escapado.
  2. Segundo, `serde_json::from_str::<AnalisisTelemetria>(&res.response)?` transforma ese texto interno en nuestra estructura fuerte `AnalisisTelemetria`. Si el modelo se equivocara de tipo (por ejemplo, devolviendo texto en lugar de un `bool` para `requiere_accion`), Rust lo detectará de inmediato con un error controlado en lugar de fallar silenciosamente más adelante.
* **Garantía de formato (`format: "json"`):** Al activar el modo JSON en Ollama (conocido como *constrained sampling*), el motor de inferencia restringe los *tokens* que el modelo puede elegir para garantizar que el resultado siempre tenga llaves, comillas y comas válidas. No obstante, sigue siendo imprescindible describir los nombres y tipos exactos de las claves dentro del `prompt`.
* **Control de errores HTTP (`.error_for_status()?`):** Por defecto, `reqwest` considera exitosa una respuesta aunque el servidor devuelva un `404 Not Found` (por ejemplo, si olvidaste descargar el modelo `llama3.2`). Encadenar `.error_for_status()?` hace que cualquier código HTTP de error se propague automáticamente mediante el operador `?`.
* **Conexión con el resto de tu arquitectura:** Esta misma función puede integrarse dentro del servidor **Axum** o el panel **Slint** que construiste en módulos anteriores para generar diagnósticos automáticos cada vez que un sensor supere su umbral de temperatura.

---

## Cómo ejecutarlo y probarlo

1. Asegúrate de que el servicio de Ollama está activo y tienes el modelo descargado (`ollama list` debería mostrar `llama3.2`).
2. Ejecuta el programa desde la carpeta del proyecto:
   ```bash
   cargo run
   ```
3. Tras unos instantes de inferencia, verás en tu terminal una salida estructurada similar a esta:
   ```text
   ⏳ Enviando telemetría a Ollama para su análisis...

   🤖 Diagnóstico estructurado de la IA:
      • Estado general  : CRITICO
      • Requiere acción : true
      • Recomendación   : Revisar procesos con alto consumo de CPU, verificar el sistema de refrigeración y comprobar el cableado o saturación de eth0.
   ```
4. **Prueba adicional:** Modifica la variable `log_sensor` en `src/main.rs` por `"CPU 12%, Temp 38C, 0 paquetes perdidos"` y vuelve a ejecutar `cargo run` para comprobar cómo `requiere_accion` cambia automáticamente a `false` y `estado_general` pasa a `"NORMAL"`.

## Interpretación de los resultados y comportamiento del modelo

Para entender la salida que acaba de generar nuestro programa, conviene repasar primero **qué le hemos preguntado exactamente** a `llama3.2` y bajo qué reglas le hemos obligado a responder.

### ¿Qué le hemos pedido a Ollama?

En nuestro `prompt`, le entregamos un registro simulado de telemetría con tres métricas preocupantes:
* **CPU al 94 %** (muy cerca de la saturación total).
* **Temperatura a 86 °C** (umbral térmico elevado).
* **3 paquetes perdidos en `eth0`** (fallo intermitente en la tarjeta de red).

Al mismo tiempo, le impusimos una restricción estricta: **no responder con texto libre**, sino rellenar tres campos concretos (`estado_general`, `requiere_accion` y `recomendacion`) siguiendo nuestro esquema JSON.

### ¿Por qué ha respondido eso?

El modelo ha evaluado las tres métricas en conjunto y ha devuelto:

```text
🤖 Diagnóstico estructurado de la IA:
   • Estado general  : ADVERTENCIA
   • Requiere acción : true
   • Recomendación   : Verificar la interfaz eth0 y intentar restablecer la conexión
```

1. **Clasificación (`ADVERTENCIA`):** De las tres opciones que le dimos (`NORMAL`, `ADVERTENCIA` o `CRITICO`), `llama3.2` interpretó que, aunque la CPU y la temperatura son altas y hay pérdida de paquetes, el servidor sigue respondiendo y no ha colapsado por completo. *(Nota: Al ser modelos probabilísticos, si ejecutas el programa varias veces con los mismos datos, en alguna ocasión puede clasificarlo como `CRITICO` en lugar de `ADVERTENCIA`).*
2. **Decisión booleana (`true`):** Detecta que la situación no se resolverá sola y marca `requiere_accion = true`. En una aplicación real, tu código Rust usaría este `bool` dentro de un `if analisis.requiere_accion` para disparar una alerta por Telegram, encender un ventilador o registrar una incidencia.
3. **Consejo accionable:** Genera una recomendación en lenguaje natural centrada en el síntoma más concreto del log (la pérdida de paquetes en `eth0`). *(Observa incluso el pequeño desliz gramatical "y intentar": es una prueba clara de que el texto ha sido generado en tiempo real por el modelo local en tu CPU/GPU y no proviene de una plantilla fija).*

### ¿Qué otros resultados puede dar si cambias los datos de entrada?

La gran ventaja de este enfoque frente a las reglas tradicionales (`if temp > 80`) es que **el modelo entiende el contexto de cualquier texto de log** sin que tengas que programar cientos de condiciones a mano:

* **Escenario 1: Sistema sano**
  * *Entrada:* `"CPU 14%, Temp 39C, 0 paquetes perdidos en interfaz eth0"`
  * *Salida esperada:* `estado_general: "NORMAL"`, `requiere_accion: false`, `recomendacion: "El sistema opera dentro de los parámetros normales; no se requieren acciones."`
* **Escenario 2: Fallo crítico de almacenamiento o caída total**
  * *Entrada:* `"Disco /var/log al 100%, servicio PostgreSQL caído (exit code 1), Temp 98C"`
  * *Salida esperada:* `estado_general: "CRITICO"`, `requiere_accion: true`, `recomendacion: "Liberar espacio urgente en /var/log, revisar refrigeración y reiniciar el servicio PostgreSQL."`
* **Escenario 3: Información ambigua o incompleta**
  * *Entrada:* `"Reinicio programado completado hace 2 minutos. Sin errores en dmesg."`
  * *Salida esperada:* `estado_general: "NORMAL"`, `requiere_accion: false`, `recomendacion: "Monitorizar la estabilidad tras el reinicio; todo funciona correctamente."`

> **Conclusión clave:** Combinar **Rust + `serde` + LLMs** te permite tratar a una inteligencia artificial como si fuera una función tipada más de tu programa: le pasas texto desestructurado (logs, correos, alertas de sensores) y recibes a cambio una `struct` segura sobre la que tu código puede tomar decisiones deterministas.
