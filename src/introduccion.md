<!--
<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="imagenes/logo2.png" alt="Logo IA abrazando Ubuntu y Rust - Halcón68" width="280" style="mix-blend-mode: lighten;">
</div>
-->


<div class="ascii-collab-box">
<pre class="ascii-collab">
                 <span class="asc-w">G</span>
                <span class="asc-c">()</span>
               <span class="asc-c">o</span>
         <span class="asc-r">.----</span><span class="asc-g">[ IA ]</span><span class="asc-r">----.</span>
        <span class="asc-r">/  (  </span><span class="asc-c">o     o</span>  <span class="asc-r">)  \</span>
       <span class="asc-r">|       ====       |</span>
  <span class="asc-w">.----</span><span class="asc-m">+</span><span class="asc-w">-----</span><span class="asc-r">'------'</span><span class="asc-w">-----</span><span class="asc-m">+</span><span class="asc-w">---.</span>
 <span class="asc-w">/         </span><span class="asc-g">¯\&#95;(^&#95;^)&#95;/¯</span>         <span class="asc-w">\</span>
<span class="asc-w">|       </span><span class="asc-r">_</span>                       <span class="asc-w">|</span>
<span class="asc-w">|     </span><span class="asc-r">/   \        .------.</span>     <span class="asc-w">|</span>
<span class="asc-w">|    </span><span class="asc-r">/  </span><span class="asc-w">*</span>  <span class="asc-r">\      /  </span><span class="asc-c">o  o</span>  <span class="asc-r">\</span>    <span class="asc-w">|</span>
<span class="asc-w">|   </span><span class="asc-r">(   </span><span class="asc-c">o</span>   <span class="asc-r">)    |  (____)  |</span>   <span class="asc-w">|</span>
<span class="asc-w">|    </span><span class="asc-r">\ </span><span class="asc-w">*  *</span> <span class="asc-r">/     / / \/ \ \</span>    <span class="asc-w">|</span>
<span class="asc-w">|     </span><span class="asc-r">'---'</span>                     <span class="asc-w">|</span>
 <span class="asc-w">\    </span><span class="asc-g">Ubuntu</span>         <span class="asc-g">Rust</span>      <span class="asc-w">/</span>
  <span class="asc-w">'---------------------------'</span>
</pre>
<p class="ascii-caption">
<b>Sinergia en código abierto:</b> el criterio humano y la asistencia de la IA trabajando juntos sobre el ecosistema libre de Ubuntu y Rust.
</p>
</div>



# Introducción al Libro sobre `Rust`

Bienvenido a este manual práctico y progresivo sobre **Rust**.

Aprender Rust suele tener fama de tener una curva de aprendizaje empinada al principio. Sin embargo, cuando se aborda con el orden adecuado —entendiendo el *porqué* de cada regla antes de pasar a la siguiente—, se convierte en uno de los lenguajes más gratificantes, seguros y divertidos de programar.

Este libro está diseñado como un cuaderno de ruta estructurado en **tres niveles progresivos**, pensado para llevarte desde tu primera línea de código hasta la creación de sistemas completos en producción con redes, interfaces gráficas, hardware embebido e inteligencia artificial.

---

<div style="margin-top: 100px;">
  <a href="#revisados" style="color: red; text-decoration: none;">👀 Ver temas revisados</a>
</div>

## Estructura del Libro

### 🟢 Nivel 1: Básico
El objetivo de este bloque es que comprendas las reglas fundamentales del lenguaje y seas capaz de escribir programas que compilen sin pelearte con el compilador:
* Configuración del entorno con **Rustup**, **Cargo** y **VS Code**.
* Variables, inmutabilidad por defecto, tipos escalares y control de flujo basado en expresiones.
* El corazón de Rust: gestión de memoria entre **Stack y Heap**, **Ownership** y **Borrowing**.
* Estructuras de datos (`Vec`, slices, `String` vs. `&str`), modelado con `struct` y `enum`, manejo seguro de errores (`Option` y `Result`), genéricos, traits e iteradores.

### 🟡 Nivel 2: Ampliación
Una vez que dominas las bases, este nivel te prepara para escribir código **idiomático, concurrente y de calidad profesional**:
* Control avanzado de errores con el operador `?`, combinadores funcionales, `thiserror` y `anyhow`.
* Colecciones avanzadas y punteros inteligentes (`Box<T>`, `Rc<T>` y `RefCell<T>`).
* Comprensión sin estrés de los **Lifetimes (`'a`)** en funciones y estructuras.
* Arquitectura modular a escala, documentación con `cargo doc` y pruebas automatizadas.
* **Concurrencia y Asincronía:** hilos nativos, canales `mpsc`, estado compartido con `Arc<Mutex<T>>` y el ecosistema **Tokio**.
* Primera toma de contacto práctica con **Serde**, **SQLite**, redes (`std::net`), **`eframe`** y **`Slint`**.

### 🔴 Nivel 3: Módulos Especializados
Este bloque está dedicado íntegramente a aplicar Rust en proyectos reales de ingeniería:
1. **Programación de Redes (TCP y UDP):** Sockets asíncronos, protocolos binarios (*framing*) y telemetría de baja latencia.
2. **Arquitectura de Servidores y APIs:** Desarrollo de servicios web modernos y **WebSockets** con **Axum**.
3. **Interfaces Gráficas Nativas con `eframe` (`egui`):** Paneles, gráficas vectoriales en tiempo real y comunicación multihilo sin congelar la pantalla.
4. **Interfaces Declarativas con `Slint`:** Diseño moderno separado de la lógica, animaciones e integración con Tokio.
5. **Hardware y Sistemas Embebidos con Raspberry Pi:** Compilación cruzada hacia ARM, control de pines GPIO/PWM y buses **I2C/SPI** con `rppal`.
6. **Visión Artificial con OpenCV:** Captura de cámara, filtros, detección de objetos y *streaming* hacia interfaces gráficas.
7. **Inteligencia Artificial Aplicada en Rust:** Consumo de APIs de LLMs, inferencia local con **ONNX Runtime (`ort`)** y tensores nativos con **Candle**.

### 🟣 Nivel 4: Monográficos
El último bloque está dedicado a temas estrechamente relacionados con los anteriores, pero abordados desde una perspectiva más profunda y teórica. Todo lo aprendido en los tres primeros niveles te convencerá de lo útil que resulta entender qué ocurre realmente bajo el capó.
1. Anatomía de un Binario en Ejecución: Cómo el sistema operativo carga un ejecutable en RAM y reparte tus variables entre las secciones .text, .rodata, .data, el Stack y el Heap.

2. **El *Borrow Checker* bajo el capó (NLL y Polonius):** Cómo evolucionó Rust desde los ámbitos léxicos antiguos hasta los *Non-Lexical Lifetimes* actuales usando grafos de flujo de control.
3. **Despacho Estático vs. Dinámico (`Monomorphization` y `VTables`):** Qué ocurre exactamente en el binario cuando usas genéricos (`fn procesar<T: Trait>`) frente a objetos rasgo (`&dyn Trait` o `Box<dyn Trait>`), y cómo se construye una tabla virtual en memoria.
4. **Anatomía de `async` / `.await` (Máquinas de Estado y `Pin<P>`):** Cómo transforma el compilador una función `async` en un `enum` máquina de estados y por qué existe `Pin` para evitar que las referencias internas se invaliden en memoria.
5. **Alineamiento de Memoria y *Padding* en Estructuras (`#[repr(C)]`):** Cómo ordena Rust los campos de un `struct` para ahorrar bytes frente a C, y por qué es vital entenderlo al diseñar protocolos binarios de red TCP/UDP o comunicarse con hardware.
---

## Cómo aprovechar este libro

* **Ejecuta los ejemplos:** En los capítulos básicos encontrarás bloques de código con un botón de reproducción (**▶**) en su esquina superior derecha. Púlsalo para compilar y ejecutar el código directamente desde el navegador.
* **Lee los mensajes del compilador:** En Rust, el compilador no es un obstáculo, sino tu mejor compañero de equipo. Sus mensajes de error suelen incluir la explicación exacta del problema y cómo solucionarlo.
* **Construye los proyectos:** Al final de cada bloque encontrarás un proyecto integrador que une todo lo aprendido. Escríbelo, modifícalo y experimenta con él.

¡Abre tu editor, prepara tu terminal y disfruta del viaje por el ecosistema Rust! 🦀

---

<p style="max-width: 82ch;margin:100px">----------</p>

Aprender un lenguaje como Rust requiere paciencia, curiosidad y no rendirse cuando el compilador nos corrige una y otra vez. Este libro nace del deseo de acompañarte en ese camino, con calma y paso a paso. Antes de entrar en materia, quiero compartir contigo unas líneas personales a modo de bienvenida:

> *Si algún día no ves en mis ojos la sonrisa,*  
> *bésame, bésame para que nazca.*  
> *Las briznas de libertad nunca enmohecen.*  
>
> *Si no ves en mis labios la dulzura,*  
> *bésame, bésame para que nazca,*  
> *Los sueños no perecen.*  
>
> *Si no ves en mi gesto la ternura,*  
> *bésame, bésame para que nazca.*  
> *Deja que los deseos caminen.*  
>
> *Estoy contigo.*  
>
> — **Halcón68**

<p style="max-width: 82ch;margin:100px; text-align:center">----------</p>

## Estado de la obra y registro de revisiones

Este libro es una **obra viva en constante evolución**. Todos los temas cuentan ya con su estructura base, pero cada capítulo se somete a una revisión en profundidad —ampliando explicaciones técnicas y verificando cada ejemplo compilado— antes de darse por cerrado.

<div id="revisados">

* **Primera publicación en GitHub:** Noviembre de 2026

En la siguiente tabla se van incorporando los **temas completos** a medida que todos sus apartados quedan revisados y validados:

### Nivel 1 · Básico

| Tema | Revisado |
| :--- | :---: |
| **1. Introducción y Entorno** *(5 apartados)* | 2 de diciembre de 2026 |
| **2. Primeros pasos: Variables y Tipos** *(6 apartados)* | 2 de diciembre de 2026 |
| **3. Lógica básica y Control de flujo** *(4 apartados)* | 2 de diciembre de 2026 |
| **4. La clave de Rust: Memoria, Ownership y Borrowing** *(6 apartados)* | 2 de diciembre de 2026 |
| **5. Estructuras de datos fundamentales** *(5 apartados)* | 3 de diciembre de 2026 |
| **6. Modelado de datos y Manejo de Errores** *(6 apartados)* | 3 de diciembre de 2026 |
| **7. Abstracción e Idiomaticidad** *(5 apartados)* | 4 de diciembre de 2026 |
| **8. Ecosistema y Primeros pasos prácticos** *(5 apartados)* | 4 de diciembre de 2026 |

### Nivel 2 · Ampliacióm
| Tema | Revisado |
| :--- | :---: |
| **11. Control de errores profesional** *(5 apartados)* | 5 de diciembre de 2026 |
| **12. Colecciones avanzadas y Memoria en el Heap** *(5 apartados)* | 5 de diciembre de 2026 |
| **13. Referencias avanzadas y Lifetimes** *(5 apartados)* | 6 de diciembre de 2026 |
| **14. Arquitectura de Proyectos y Calidad** *(4 apartados)* | 6 de diciembre de 2026 |
| **15. Concurrencia y Asincronía** *(4 apartados)* | 6 de diciembre de 2026 |
| **16. Datos, Red e Interfaces (Toma de contacto)** *(5 apartados)* | 6 de diciembre de 2026 |

### Nivel 3 · Módulos especializado
| Tema | Revisado |
| :--- | :---: |
| **17. Programación de Redes: TCP y UDP** *(4 apartados)* | 6 de diciembre de 2026 |
| **18. Arquitectura de Servidores y APIs** *(4 apartados)* | 6 de diciembre de 2026 |
| **19. Interfaces Gráficas Nativas con eframe** *(4 apartados)* | 6 de diciembre de 2026 |
| **20. Interfaces Declarativas Modernas con Slint** *(4 apartados)* | 6 de diciembre de 2026 |
| **21. Hardware y Sistemas Embebidos con Raspberry Pi** *(4 apartados)* | Se ampliará |
| **22. Visión Artificial con OpenCV** *(9 apartados)* | 1 de diciembre de 2026 |
| **23. Inteligencia Artificial Aplicada en Rust** *(4 apartados)* | 6 de diciembre de 2026 |


### Nivel 4 · Monográficos

| Tema | Revisado |
| :--- | :---: |
| **24. El binario en ejecución** | 2 de diciembre de 2026 |


<p style="margin:100px"; align="center">----------</p>