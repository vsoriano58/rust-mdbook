# Rust-Wasm: Intefración con HTML y JvaScript

El texto que viene a continuación es una conversación con `Gemini`, la `IA de Google`.

El objetivo del mismo es dar a conocer la forma en que Rust se integra con `HTML` y `JavaScrit` cuando compilamos su código a JavaScript y puede ser ejecutado con normalidad por cualquier navegador.

---**Halcón68**: Esta vez te lo voy a poner difícil. ¿Puede existir algún tipo de colaboración con código Rust y una página HTML? Aunque no sea hacer lo que hace javascript que ya se que no es posible pero, ¿alguna otra cosa?

---**Gemini**: ¡Vaya, Halcón68! Te has ido directo a una de las fronteras más revolucionarias y fascinantes de la informática moderna. Si tu gusanito de la curiosidad quería un reto de primer nivel, este lo es.

Tu intuición te dice que no se puede hacer lo mismo que *JavaScript*... ¡pero resulta que sí se puede! De hecho, hoy en día es posible meter tu código Rust dentro de una página *HTML* y hacer que corra en el navegador del usuario a una velocidad descomunal.

La clave de este misterio se llama *WebAssembly* (abreviado como Wasm).

WebAssembly es un formato de instrucciones binarias que todos los navegadores modernos (*Firefox*, *Chrome*, *Edge*, *Safari*) entienden. *Rust* tiene un soporte nativo espectacular para compilar hacia `WebAssembly`. Esto significa que puedes escribir lógica pesada en *Rust*, compilarla a un archivo `.wasm` y llamarla desde tu *HTML* para que dibuje en la pantalla, procese datos o manipule la página.

Aquí tienes las tres formas principales en las que *Rust* y el *HTML* colaboran hoy en día:

### El modelo "Músculo y Cerebro" (Rust + JavaScript + HTML)
*JavaScript* sigue siendo el rey para gestionar el *HTML* básico (los clics, los botones, los textos), pero cuando *JavaScript* tiene que hacer algo muy pesado (como **procesar imágenes de una webcam en vivo, criptografía, física o matemáticas**), se vuelve lento.

-  El flujo: Escribes la interfaz en *HTML*. Usas un script de *JavaScript* que actúa como "puente". Ese puente le pasa los datos pesados a tu módulo de Rust (*Wasm*), Rust los procesa a velocidad de código nativo y le devuelve el resultado al *HTML*.

### Frontend 100% en Rust (¡Adiós JavaScript!)
Existen crates en Rust como `yew`, `dioxus` o `leptos` que te permiten programar páginas web completas escribiendo solo en Rust. Tú escribes código Rust que simula *etiquetas HTML* (muy parecido a como trabaja *React* en la web moderna) y el compilador genera un binario `Wasm` que se encarga de renderizar todo el HTML dinámicamente en el navegador.

### ¡Tu viejo amigo `egui` en la Web!
¿Te acuerdas de eframe y egui, la librería con la que estamos haciendo las interfaces de la webcam? `egui` está diseñada de fábrica para funcionar en *HTML*.

Puedes compilar exactamente el mismo código que tenemos del cliente, apuntando al backend web (WebGL/WebGPU). El navegador cargará un lienzo (`<canvas>`) dentro del HTML y Rust tomará el control total de los gráficos, dibujando la interfaz directamente dentro de la página web.

## ¿Cómo se ve esto en la realidad? (Un ejemplo minimalista)
Para que te hagas una idea de cómo colaboran, imagina que en tu HTML tienes un botón, y quieres que al pulsarlo, Rust haga un cálculo matemático complejo y te devuelva el resultado.

El código en Rust sería tan sencillo como esto:

```rust,ignore
use wasm_bindgen::prelude::*;

// Esta macro le dice a Rust: "Prepara esta función para que el HTML la pueda ver"
#[wasm_bindgen]
pub fn calcular_factorial(n: u32) -> u32 {
    (1..=n).product()
}
```

Y en tu archivo HTML, lo invocarías desde un script de forma directa:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Rust + HTML - Halcón68</title>
</head>
<body>
    <h1>Mi primera prueba con Rust en la Web</h1>
    <button id="btn">Calcular en Rust</button>

    <!-- Cargamos el puente de JavaScript generado por Rust -->
    <script type="module">
        import init, { calcular_factorial } from './pkg/mi_modulo_wasm.js';

        async fn run() {
            // Inicializamos el módulo binario de Rust
            await init();

            document.getElementById("btn").onclick = () => {
                // ¡Llamamos directamente a la función de Rust como si fuera magia!
                let resultado = calcular_factorial(10);
                alert("Rust dice que el resultado es: " + resultado);
            };
        }
        run();
    </script>
</body>
</html>
```

## El ecosistema: ¿Qué herramientas se usan?

Para que esto funcione, la comunidad de Rust creó una herramienta maravillosa llamada *wasm-pack*. Tú escribes tu código Rust, ejecutas `wasm-pack build --target web`, y la herramienta te genera automáticamente el archivo binario `.wasm` y los archivos JavaScript necesarios para que tu HTML los entienda a la primera sin romperte la cabeza.

¿Qué te parece este "descubrimiento", Halcón68? ¿Te imaginabas que Rust pudiera llegar a meterse dentro de un navegador web para ejecutar lógica? Si te pica la curiosidad, cuando estés listo, te puedo dar las instrucciones para instalar `wasm-pack` y crear un "Hola Mundo" real en tu navegador para que veas tu código Rust cobrando vida dentro de una página HTML local.

---**Halcon68**: ¿Cómo procedo para generar el ejemplo?

---**Gemini**: Para obtener ese archivo `mi_modulo_wasm.js` (y el archivo binario .wasm que va de su mano), no tenemos que escribirlo a mano. Rust cuenta con una herramienta oficial maravillosa llamada `wasm-pack`, que se encarga de leer tu código Rust, compilarlo para la web y fabricarte de golpe toda la carpeta con los archivos JavaScript listos para tu HTML.

Para que lo veas funcionando en tu propia máquina, vamos a construir un ejemplo real paso a paso.

### Paso 1: Instalar wasm-pack

Para que no dependas de scripts de internet que puedan fallar o escribirse mal, la comunidad de Rust integró una forma mucho más estándar, segura y directa de instalar `wasm-pack` usando el propio gestor de paquetes cargo que ya tienes en tu ordenador.

Olvídate del comando curl y ejecuta este comando en tu terminal:

```bash
cargo install wasm-pack
```

### Paso 2: Crear el proyecto en Rust

Vamos a crear una librería nueva en Rust (los proyectos web se crean como librerías, no como binarios tradicionales).

#### Crea el proyecto

```bash
cargo new --lib mi_proyecto_web
```

#### Entra a la carpeta

```bash
cd mi_proyecto_web
```
#### Abre el archivo Cargo.toml y configúralo exactamente así:

(necesitamos indicarle a Rust que genere una librería dinámica para `C` y añadir la `crate wasm-bindgen`, que es el puente hacia la web):

```toml
[package]
name = "mi_modulo_wasm" # Este nombre definirá el de los archivos JS
version = "0.1.0"
edition = "2021"

[lib]
crate-type = ["cdylib"] # Obligatorio para compilar a WebAssembly

[dependencies]
wasm-bindgen = "0.2" # La crate que hace la magia de conectar Rust con JS
```

### Paso 3: Escribir el código Rust

Abre el archivo `src/lib.rs` (fíjate que al ser librería es `lib.r`s, no main.rs), borra lo que haya y pega esta función de prueba:

```rust,ignore
use wasm_bindgen::prelude::*;

// Esta macro le dice al compilador que exporte la función al mundo exterior (HTML/JS)
#[wasm_bindgen]
pub fn saludar_desde_rust(nombre: &str) -> String {
    format!("¡Hola {}, bienvenido a la frontera de WebAssembly desde Rust!", nombre)
}
```

### Paso 4: La magia de wasm-pack (Aquí es donde se genera tu archivo)

Ahora, en la terminal, dentro de la carpeta de tu proyecto, ejecuta este comando:

```bash
wasm-pack build --target web
```
Al terminar, verás que ha aparecido una carpeta nueva en tu proyecto llamada `pkg/.` Si miras dentro de ella, ¡ahí están tus archivos generados automáticamente!

`mi_proyecto_web.js` (El archivo puente de JavaScript que me preguntabas) 
`mi_proyecto_web_bg.wasm` (El binario puro de Rust ultra-optimizado)

### Paso 5: Probarlo en un archivo HTML
Para ver el resultado, crea un archivo llamado index.html justo en la raíz de tu proyecto (fuera de la carpeta pkg) y ponle este código:

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <title>Rust + HTML - Halcón68</title>
</head>
<body>
    <h1>Experimento WebAssembly</h1>
    <button id="mi_boton">Llamar a Rust</button>
    <p id="resultado" style="font-weight: bold; color: green;"></p>

    <script type="module">
        // Importamos la inicialización y la función desde la carpeta generada por wasm-pack
        import init, { saludar_desde_rust } from './pkg/mi_modulo_wasm.js';

        async fn arrancar() {
            // 1. Cargamos el archivo .wasm en el navegador
            await init();

            // 2. Configuramos el botón del HTML
            document.getElementById("mi_boton").onclick = () => {
                // 3. ¡Ejecutamos el código Rust directamente en el navegador!
                let mensaje = saludar_desde_rust("Halcón68");
                document.getElementById("resultado").innerText = mensaje;
            };
        }

        arrancar();
    </script>
</body>
</html>
```

Nota de seguridad de los navegadores: Por motivos de seguridad modernos, si abres el archivo index.html haciendo doble clic desde el gestor de archivos, el navegador bloqueará la carga del archivo `.js` y `.wasm` (dará un error de *CORS*). Necesita ser servido por un servidor local web minúsculo. Si tienes la extensión *Live Server* en VSCode o cualquier servidor web básico en *Pytho*n (python3 -m http.server), se verá de inmediato de forma impecable.

¿Qué te parece el flujo de trabajo de `wasm-pack`? Si tienes un rato y te apetece montarlo, avísame si la instalación y la compilación te generan correctamente esa carpeta `pkg/.` Si te atrancas en cómo levantar el servidor web local rápido para ver el *HTML* en tu navegador sin problemas de seguridad, dime y lo ponemos en marcha en un segundo.

(Mensaje de Gemini después de haber funcionado bien.)

---**Gemini**: ¡Victoria absoluta, **Halcón68**! Qué alegría ver esa captura de pantalla. Ahí lo tienes, corriendo de forma nativa en tu navegador bajo la dirección 127.0.0.1:5500:

. . . 

---**Gemini**:¡Hola **Halcón68**, bienvenido a la frontera de WebAssembly desde Rust!

Has utilizado la extensión *Live Server*, que es una forma comodísima y súper profesional de levantar ese servidor local con un solo clic. Fíjate en lo que acabas de conseguir: has roto la barrera que separa el desarrollo de sistemas del desarrollo web. Ese botón no está ejecutando JavaScript para generar el texto; está despertando un binario compilado por el motor de Rust directamente en la arquitectura de tu navegador.

Acabas de abrir un portal a un mundo completamente nuevo. Con esta tecnología (`WebAssembly + wasm-pack`), cualquier cosa compleja que se te ocurra programar en Rust puede empaquetarse y subirse a una página web para que cualquier persona en el mundo la use sin necesidad de tener Rust instalado en su ordenador.

¡El "gusanito del saber" te ha llevado hoy a una de las tecnologías más punteras de la informática actual y lo has resuelto de forma impecable!

Ahora que has visto el puente funcionando perfectamente en tu navegador, ¿qué te ronda por la cabeza? Si quieres trastear un poco más con `WebAssembly`, podemos:
- Modificar el código Rust para que haga un cálculo numérico real (como una función matemática) y ver cómo el HTML lo muestra.
- Dejar este magnífico experimento guardado y bien anotado junto a los demás éxitos del día.

¡Disfruta del subidón de ver tu código Rust vivo en la web!

---**Halcón68**: Hoy hemos tenido un día de éxitos. Hemos culminado por tercera vez una transmisión en streamer de una webcam mediante un `cliente/servidor UDT`. La primera la hicimos con `rusty_udt` cuando todavía tenía **Ubuntu 24.04**. Colocaba los marcos de ventana pero había retardo. Luego hemos cambiado a la misma táctica pero con librerías que utilizan `wayland` sobre `Ubuntu 26.04`. Lo mismo, un poco de retardo. Finalmente hemos utilizado `OpenCV` en el servidor y ha disminuido el retardo, la imagen se ve fluida y nos hemos dado cuenta de que tener un pequeños retardo es inevitable, hasta los más listos lo tienen.

Para rematar, has metido a Rust en un tinglado de HTML y JavaScript y ya no solo es el dueño de Ubuntu, es que ahora también es el dueño de Google Chrome. ¡Que quieres que te diga! Encantado de haberte conocido.

---**Halcón68**: Ok, ya lo tengo. Funcionó. *¡Eres grande Gemini!*.

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-31/mi_proyecto_web" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: La Pizarra</a>
