# 🦀 Curso Completo de Rust (mdBook)

Bienvenido al repositorio oficial del **Curso de Rust**, una guía estructurada y progresiva en español diseñada para aprender el lenguaje desde sus fundamentos hasta el desarrollo de aplicaciones especializadas.

📖 **Leer el libro online:** [MdBook](https://vsoriano58.github.io/rust-mdbook/) 

💻 **Repositorio de código y ejemplos:** [codigo-rust](https://github.com/vsoriano58/codigo-rust/tree/main/tema-22)

---

## 📚 Estructura del Contenido

El libro está dividido en tres grandes bloques de aprendizaje progresivo:

### 🟢 Nivel 1: Básico
Fundamentos esenciales del lenguaje y su modelo de memoria:
* **Introducción y Entorno:** Instalación con `rustup`, uso de `cargo`, VS Code y Rust Playground.
* **Variables y Tipos:** Inmutabilidad, *shadowing*, tipos escalares, operadores, *trait* `Copy` y *casting*.
* **Control de Flujo:** Funciones, expresiones vs. sentencias, condicionales y bucles.
* **Memoria, Ownership y Borrowing:** Stack y Heap, reglas de propiedad, *Move* vs. *Clone*, referencias, *Borrow Checker* e introducción a *Lifetimes*.
* **Estructuras de Datos:** Tuplas, arrays, vectores (`Vec<T>`), *slices* (`&[T]`) y cadenas (`String` vs. `&str`).
* **Modelado y Errores:** `struct`, `enum`, `match`, `if let`, `Option<T>` y manejo de errores con `Result` y `panic!`.
* **Abstracción:** Genéricos, *traits*, *closures* e iteradores.
* **Ecosistema y Práctica:** Módulos, E/S por consola, ficheros, `crates.io`, proyecto final y colección de ejercicios resueltos y propuestos.

### 🟡 Nivel 2: Ampliación
Herramientas profesionales y arquitectura de software en Rust:
* **Control de Errores Profesional:** Propagación con `?`, combinadores funcionales, errores personalizados, `thiserror` y `anyhow`.
* **Colecciones y Memoria en el Heap:** Mapas (`HashMap`, `BTreeMap`), conjuntos, punteros inteligentes (`Deref`), `Box<T>` y `Rc<T>`.
* **Lifetimes Avanzados:** Anatomía de `'a`, elisión, *lifetimes* en estructuras, `'static` y mutabilidad interior (`RefCell<T>`).
* **Arquitectura y Calidad:** Módulos a escala, encapsulación, *Workspaces* de Cargo, `cargo doc` y pruebas automatizadas.
* **Concurrencia y Asincronía:** Hilos nativos, canales (`mpsc`), estado compartido (`Arc<Mutex<T>>`), programación asíncrona y **Tokio**.
* **Datos, Red e Interfaces:** Serialización con **Serde**, SQLite (`rusqlite`), redes (`std::net`) e interfaces gráficas con **egui** y **Slint**.

### 🔴 Nivel 3: Módulos Especializados
Desarrollo de aplicaciones reales, sistemas conectados, hardware y multimedia:
* **Programación de Redes (TCP y UDP):** Sockets síncronos y asíncronos con Tokio, protocolos binarios, *framing*, *multicast*, *broadcast* y proyecto de chat/telemetría.
* **Arquitectura de Servidores y APIs:** Desarrollo web moderno con **Axum**, extractores, estado compartido, **WebSockets** en tiempo real y backend de telemetría.
* **Interfaces Gráficas Nativas con eframe (egui):** Layouts avanzados, dibujo personalizado con *Painter*, gráficas en tiempo real, concurrencia con canales `mpsc` y monitor visual de red.
* **Interfaces Declarativas con Slint:** Arquitectura de componentes, *callbacks*, `ListView`, animaciones, integración con Tokio y panel de control industrial.
* **Hardware y Sistemas Embebidos (Raspberry Pi):** Compilación cruzada hacia ARM, control de pines GPIO/PWM e interrupciones (`rppal`), buses I2C/SPI y estación de sensores por UDP.
* **Visión Artificial con OpenCV:** Captura de webcam, manipulación de matrices (`Mat`), filtros, escala de grises, detección de bordes (Canny), detección de rostros/objetos y *streaming* de vídeo hacia GUI.
* **Inteligencia Artificial Aplicada:** Consumo de APIs de LLMs, inferencia local con **ONNX Runtime** (`ort`), modelos nativos con **Candle** y proyecto de asistente/clasificador local.

### 🟣 Nivel 4: Monográficos
Inmersión profunda en la arquitectura interna de Rust, el compilador y el rendimiento a bajo nivel:
* **El binario en ejecución:** Cómo se organiza y ejecuta un programa compilado en Rust en el sistema operativo.
* **El Borrow Checker bajo el capó:** Funcionamiento interno de *Non-Lexical Lifetimes* (NLL) y *Polonius*.
* **Despacho Estático vs. Dinámico:** Análisis de *Monomorphization* y tablas virtuales (*VTables*).
* **Anatomía de `async` / `.await`:** Construcción de máquinas de estado por el compilador y el papel de `Pin<P>`.
* **Alineamiento de Memoria y Padding:** Optimización de tamaño y disposición de datos en memoria dentro de estructuras (`struct`).


## 🛠️ Cómo compilar y leer este libro en local

Si deseas descargar este repositorio para leer el libro sin conexión o contribuir con mejoras, necesitas tener instalado **mdBook**.

1. **Instala mdBook** (si aún no lo tienes):
   ```bash
   cargo install mdbook
   ```

2. **Clona este repositorio:**
   ```bash
   git clone https://vsoriano58.github.io/rust-mdbook/
   cd rust-msbook
   ```

3. **Levanta el servidor local:**
   ```bash
   mdbook serve --open
   ```
   Esto abrirá el libro automáticamente en tu navegador (normalmente en `http://localhost:3000`).

---

## ✍️ Autor

* **Halcón68** [@vsoriano58](https://github.com/vsoriano58/)

---


## 🌍 Licencia, Traducciones y Publicación

Este proyecto nace con un espíritu **completamente altruista y de código abierto**. El autor no busca ningún beneficio económico, sino aportar un grano de arena a la comunidad educativa.

El material está protegido bajo la licencia **Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional (CC BY-NC-SA 4.0)**.

* **Traducciones:** Se autoriza y fomenta la traducción de este libro a cualquier idioma. Si deseas traducirlo, eres libre de hacerlo citando la autoría original.
* **Publicación y Difusión:** Cualquier centro educativo, instituto, profesor o entidad cultural que desee utilizar, imprimir o publicar este libro de forma gratuita puede hacerlo libremente. 
* **Uso Comercial:** Queda estrictamente prohibida la venta o explotación comercial de este material por parte de terceros.

