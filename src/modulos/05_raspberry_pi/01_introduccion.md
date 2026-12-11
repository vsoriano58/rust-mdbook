# Desarrollo remoto en Raspberry Pi con SSH y VS Code

<!-- toc -->

Cuando nos adentramos en el desarrollo embebido o de sistemas físicos con Rust, nos encontramos con dos grandes familias de dispositivos según su capacidad de cómputo y memoria:

1. **Microcontroladores sin sistema operativo (*bare-metal*):** Son placas con recursos muy limitados que no tienen ni admiten un sistema operativo convencional. Para programarlas con Rust se prescinde de la biblioteca estándar (`#![no_std]`) y se requiere una cadena de herramientas específica (compilación cruzada, *HALs* o capas de abstracción de hardware y herramientas de flasheo). Ejemplos habituales son los **ESP32**, la familia **STM32**, la **Raspberry Pi Pico (RP2040/RP2350)** o los **Arduino clásicos** (como Arduino Uno).
2. **Ordenadores de placa única (SBC) con sistema operativo:** Son dispositivos mucho más potentes a los que se les instala un sistema operativo completo, generalmente una distribución de **Linux**. Esto nos permite utilizar toda la potencia de la biblioteca estándar de Rust (`std`), gestionar dependencias con Cargo de forma habitual y acceder al hardware a través de las interfaces del propio kernel. En este grupo destacan la familia **Raspberry Pi**, **Orange Pi**, **BeagleBone Black** o **NVIDIA Jetson**.

Para este libro nuestra elección ha sido la **Raspberry Pi 3 Modelo B** por su excelente relación características/precio: cuenta con conectividad Ethernet y Wi-Fi integradas, procesador ARM de cuatro núcleos y potencia suficiente para ejecutar Linux y compilar nuestros proyectos de Rust directamente en la placa.

Aunque existen técnicas de compilación cruzada (*cross-compilation*) desde un PC principal, en la práctica cotidiana con esta placa resulta mucho más cómodo y directo **desarrollar directamente sobre la propia Raspberry Pi**. Utilizando **SSH** y la extensión **Remote - SSH de Visual Studio Code**, podrás editar tus archivos `.rs` desde tu ordenador habitual como si estuvieran en tu disco local, pero compilando y ejecutando con `cargo run` en el procesador ARM y con acceso inmediato a los pines GPIO reales, sin necesidad de configurar contenedores ni enlazadores cruzados.

---

## Requisitos previos en la Raspberry Pi

Antes de conectarte desde tu ordenador principal, necesitas preparar el sistema operativo y la red de la placa. A continuación detallamos cómo hacerlo desde cero.

### 1. Instalar Raspberry Pi OS y activar SSH

Lo más habitual es que partas de una tarjeta microSD (o unidad SSD) vacía y tengas que instalar Linux en ella. La forma más sencilla y recomendada es utilizar la herramienta oficial **Raspberry Pi Imager** desde tu ordenador:

1. Descarga e instala **Raspberry Pi Imager** en tu PC e inserta la tarjeta microSD (o conecta el SSD mediante un adaptador USB).
2. En **Dispositivo**, selecciona **Raspberry Pi 3**.
3. En **Sistema Operativo**, elige **Raspberry Pi OS (64-bit)** (o la versión *Lite* sin escritorio si vas a trabajar exclusivamente por terminal, lo que ahorrará memoria RAM en la Raspberry Pi 3 B).
4. En **Almacenamiento**, selecciona tu tarjeta microSD o SSD.
5. Al pulsar **Siguiente**, el programa te preguntará si deseas aplicar ajustes personalizados (**Editar ajustes**). **Este paso es fundamental** si vas a usar la placa sin monitor ni teclado (*headless*):
   * **General:** Establece un nombre de host (por ejemplo, `raspberrypi.local`), un usuario y contraseña (por ejemplo, usuario `pi`), y si vas a conectarte de forma inalámbrica, introduce el **SSID (nombre) y contraseña de tu red Wi-Fi** junto con el país correspondiente.
   * **Servicios:** Marca la casilla **Activar SSH** y selecciona *Usar autenticación por contraseña*.
6. Guarda los ajustes y confirma la escritura en la tarjeta. Una vez finalizada, insértala en la Raspberry Pi y conéctala a la corriente.

*(Nota: Si ya tenías Raspberry Pi OS instalado pero sin SSH activo, puedes habilitarlo conectando un monitor y teclado o desde una terminal ejecutando `sudo raspi-config` -> **Interface Options** -> **SSH** -> **Yes**).*

---

### 2. Conexión a la red: por cable o por Wi-Fi

Para comunicarte por SSH desde tu ordenador con la Raspberry Pi, ambos equipos deben estar en la misma red. Tienes dos formas de lograrlo:

#### Opción A: Conectando por cable Ethernet

Es la conexión más estable y rápida, ideal si no configuraste el Wi-Fi previamente:

* **Conexión al router (recomendada):** Conecta un cable de red RJ45 desde el puerto Ethernet de la Raspberry Pi 3 B a uno de los puertos LAN libres de tu router doméstico. El router le asignará automáticamente una dirección IP mediante DHCP y la placa tendrá acceso directo a Internet para descargar Rust y los *crates*.
* **Conexión directa al puerto Ethernet del ordenador:** Si no tienes el router cerca, puedes unir con un cable Ethernet la Raspberry Pi directamente al puerto de red de tu PC.
  * *En Windows:* Abre el **Panel de control** -> **Redes e Internet** -> **Centro de redes y recursos compartidos** -> **Cambiar configuración del adaptador**. Selecciona tu conexión principal (Wi-Fi), haz clic derecho -> **Propiedades** -> pestaña **Uso compartido** y marca *Permitir que los usuarios de otras redes se conecten a través de la conexión a Internet de este equipo*, eligiendo el adaptador Ethernet en el desplegable.
  * *En Linux (NetworkManager):* Edita las propiedades de la conexión cableada y, en los ajustes de IPv4, cambia el método a **Compartido con otros equipos** (*Shared to other computers*).
  * De este modo, tu PC actuará como pasarela, dará una IP a la Raspberry Pi y le compartirá su conexión a Internet.

#### Opción B: Conectando por Wi-Fi

Si tienes un router Wi-Fi en casa y configuraste el nombre de la red y la contraseña en los ajustes avanzados de *Raspberry Pi Imager* (paso 1.5), la placa se conectará automáticamente a tu red inalámbrica al arrancar.

* **¿Cómo saber la IP de la Raspberry Pi?**
  1. **Por nombre de red (mDNS):** En la mayoría de redes domésticas modernas (Windows 10/11, macOS y Linux), puedes referirte a la placa directamente usando el nombre de host seguido de `.local` (por ejemplo, `raspberrypi.local`).
  2. **Desde el router o escáner de red:** Si el nombre `.local` no resuelve, entra en la página de configuración de tu router (habitualmente `192.168.1.1` o `192.168.0.1`) y consulta la lista de dispositivos conectados para localizar la IP asignada a la Raspberry Pi (por ejemplo, `192.168.1.45`).

---

### 3. Comprobar la conexión e instalar Rust en la Raspberry Pi

Con la Raspberry Pi encendida y conectada a la red, abre una terminal en tu ordenador (PowerShell o Terminal en Windows, Terminal en macOS/Linux) y conéctate mediante SSH sustituyendo `usuario` y la dirección por los tuyos:

```bash
ssh usuario@raspberrypi.local
# O bien usando su dirección IP:
# ssh usuario@192.168.1.45
```

La primera vez te pedirá confirmar la huella digital del servidor (*fingerprint*); escribe `yes` y pulsa Enter. Después introduce tu contraseña.

Una vez dentro de la consola de la Raspberry Pi, actualiza los paquetes del sistema e instala las dependencias básicas de compilación (`build-essential`, necesarias para el enlazador de Rust) junto con la cadena de herramientas oficial de Rust (`rustup`):

```bash
sudo apt update && sudo apt install -y build-essential curl
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Durante la instalación de `rustup`, pulsa `1` (o simplemente Enter) para aceptar la instalación estándar. Cuando termine, carga las variables de entorno en tu sesión actual (o cierra y abre tu terminal) y verifica que el compilador y Cargo funcionan correctamente:

```bash
source "\$HOME/.cargo/env"
rustc --version
cargo --version
```

## Trabajar con VS Code directamente en la Raspberry Pi

Con **Visual Studio Code** puedes abrir una carpeta situada dentro de la Raspberry Pi, disfrutar de autocompletado completo con **`rust-analyzer`** y lanzar `cargo run` en su terminal integrada sin configurar contenedores ni compilación cruzada.

### Paso 1: Instalar la extensión Remote - SSH
1. Abre **Visual Studio Code** en tu ordenador principal.
2. Ve a la pestaña de **Extensiones** (`Ctrl+Shift+X`).
3. Busca e instala la extensión oficial de Microsoft llamada **`Remote - SSH`**.

### Paso 2: Conectar VS Code a la Raspberry Pi
1. Haz clic en el **icono azul de conexión remota** situado en la esquina inferior izquierda de la ventana de VS Code (`><`), o pulsa `F1` y escribe **`Remote-SSH: Connect to Host...`**.
2. Selecciona **`+ Add New SSH Host...`** e introduce el comando de conexión:
   ```text
   ssh usuario@raspberrypi.local
   ```
3. Elige el archivo de configuración SSH por defecto cuando te lo pregunte y haz clic en **Connect** en la notificación que aparecerá abajo a la derecha.
4. Selecciona **Linux** como plataforma del servidor remoto e introduce tu contraseña si te la solicita.
5. Cuando la esquina inferior izquierda muestre **`SSH: raspberrypi.local`**, ya estás trabajando dentro de la Raspberry Pi.

### Paso 3: Instalar `rust-analyzer` en el entorno remoto y compilar
1. En VS Code, pulsa **`File > Open Folder...`** (`Archivo > Abrir carpeta...`) y selecciona o crea la carpeta de tu proyecto dentro de la Raspberry Pi (por ejemplo, `/home/usuario/proyectos/mi_sensor_gpio`).
2. Abre la pestaña de **Extensiones** (`Ctrl+Shift+X`) e instala **`rust-analyzer`** (verás un botón que dice *"Install in SSH: raspberrypi.local"*). Esto ejecutará el analizador de código directamente en la placa para que reconozca las librerías de hardware (como `rppal`) sin errores falsos.
3. Abre la terminal integrada de VS Code (`Ctrl+Ñ` o `` Ctrl+` ``) y trabaja con total normalidad:
   ```bash
   cargo new mi_proyecto_pi
   cd mi_proyecto_pi
   cargo run
   ```

---

## Ventajas y recomendaciones para este flujo de trabajo

* **Cero fricción con librerías del sistema:** Si tu proyecto utiliza periféricos, cámaras (OpenCV) o buses I2C/SPI de la Raspberry Pi, al compilar nativamente en la placa Cargo enlaza directamente con las librerías reales de Raspberry Pi OS sin problemas de arquitecturas cruzadas.
* **Control de memoria en modelos con poca RAM:** Si utilizas una Raspberry Pi con 1 GB o 2 GB de RAM (como una Pi 3 o Zero 2 W) y compilas proyectos grandes con `rust-analyzer` abierto, limita el número de trabajos paralelos de Cargo añadiendo en `~/.cargo/config.toml` dentro de la Pi:
  ```toml
  [build]
  jobs = 2
  ```
  De este modo evitarás que el sistema se quede sin memoria durante la compilación.
* **Persistencia:** Todo tu código fuente reside de forma limpia en el directorio de la Raspberry Pi, pero puedes sincronizarlo fácilmente con **Git** desde la propia terminal integrada de VS Code.

## Detalles del hardware

Si quieres experimentar con algunos programas que verás en los siguientes apartados necesitarás algunos de los componentes de hardware que mostramos a continuación. Se pueden adquirir en multitud de tiendas en Internet.

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/pi/grupo1.png" alt="grupo 1" width="540" style="mix-blend-mode: lighten;">
</div>

De izquierda a derecha tenemos:

-  **Raspberry PI 3 B**. Puedes comprarla como producto único pero te aconsejo un pack como el mostrado que incluye una caja de proteción que no es necesaria montar para empezar a experimentar, fuente de alimentación, refrigeradores para los circuitos que más se calientan (tampoco es necesario montarlos si no haces trabajos pesados como vídeo) y una tarjeta de memoria virgen en la que tienes que instalar Linux.
-  **Conector en T**. Imprescindible para llevar las conexiones de los pines de la Raspberry PI a las placas de montaje.
-  **Placas de montaje**. Ahí es donde cablearas todos los componentes hacia la Raspberri PI.

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/pi/grupo2.png" alt="grupo 2" width="540" style="mix-blend-mode: lighten;">
</div>

De izquierda a derecha tenemos:

-  **Cables de unión**. Yo solo he utilizado cables macho-macho pero los pacs suelen incorporar varias combinaciones como macho-hembra y hembra-hembra.
- **Interruptores y pulsadores**. Son los actuadores sobre la Raspberry PI. Desde mi punto de vista su funcionamiento es muy precario pero son necesarios.

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/pi/grupo3.png" alt="grupo 3" width="540" style="mix-blend-mode: lighten;">
</div>

De izquierda a derecha y de arriba a abjo tenemos:

- **Leds**. Para la señalización de la activación de los pines de la Raspberry PI.
- **Sensor BME 280**. Es un sensor de temperatura, humedad y presión.
- **Multíemetro digital**. Te permitirá confirmar la continuidad de los ciruitos así como el voltaje en cualquier punto del circuito.
- **Soldador**. Si deseas incorporar el sensor BME 280 a tu circuito necesitaras primero soldarlo a un soporte con pines.

## Simulación de un PLC en Rust (sin necesidad de hardware)

Vamos a familiarizarnos con los procesos a tiempo real mediante tres ejemplos:

- Proyecto 1.1: El Ciclo de Scan básico (Entradas fijas)
- Proyecto 1.2: Simulación interactiva con lectura no bloqueante
- Proyecto 2: Arquitectura asíncrona con `tokio` y canales `watch`

Antes de conectar cables, resistencias o trabajar directamente con los pines GPIO de nuestra **Raspberry Pi**, vamos a construir un **simulador de Autómata Programable (PLC)** directamente en nuestro ordenador de desarrollo.

> **Nota importante:** Para ejecutar y probar todos los proyectos de este apartado **no necesitas tener una Raspberry Pi conectada**. Todo el código corre de forma nativa en tu PC (Linux, Windows o macOS) utilizando la consola como panel de control y el teclado como botonera física.

### ¿Por qué empezar simulando en el PC?
En el desarrollo profesional de sistemas embebidos y automatización industrial, escribir la lógica de control directamente sobre el hardware real desde el primer minuto suele ser lento y propenso a errores. Simular el comportamiento del sistema en nuestro equipo aporta tres ventajas clave:

1. **Separación de responsabilidades (Arquitectura limpia):** Desacoplamos la *lógica de negocio* (qué debe hacer la máquina) de la *capa de hardware* (cómo se leen o escriben los voltajes en los pines físicos).
2. **Ciclo de desarrollo ultrarrápido:** Compilar, probar y depurar en nuestro ordenador toma apenas unos segundos, sin necesidad de transferir binarios por red ni montar prototipos electrónicos previos.
3. **Comprensión del Ciclo de Scan:** Nos permite visualizar paso a paso cómo funciona el corazón de cualquier autómata industrial: leer entradas, ejecutar la lógica, actualizar salidas y esperar al siguiente ciclo.

---

## Proyecto 1.1: El Ciclo de Scan básico (Entradas fijas)

En este primer acercamiento modelamos la estructura clásica de un PLC síncrono. El programa ejecuta un bucle infinito dividido en **cuatro fases deterministas** cada 100 milisegundos (una frecuencia de 10 Hz), utilizando un estado fijo de interruptores y pulsadores.

### Distribución de carpetas y archivos de los proyectos 1.1 y 1.2

```
simulacion_plc
    .
    ├── Cargo.lock
    ├── Cargo.toml
    └── src
        └── bin
            ├── main1.rs
            └── main2.rs

```

**Órdenes para ejecutar cada proyecto:**

```bash
cargo run --bin main1
cargo run --bin main2
```

### Código fuente (`src/bin/main1.rs`)

```rust,ignore
use std::thread;
use std::time::Duration;

/*
    Es el proyecto inicial. No permite interacción desde el teclado.
    Simplemente copia el estado fijo de las entradas en las salidas.
*/

// 1. Definimos las Imágenes de Proceso (Estructuras de datos)
struct ImagenEntradas {
    pulsadores: [bool; 2],
    interruptores: [bool; 8],
}

#[derive(Debug, Clone, Copy, PartialEq)]
struct ImagenSalidas {
    leds: [bool; 8],
}

fn simular_entradas(entradas: &mut ImagenEntradas) {
    entradas.pulsadores[0] = true;
    entradas.pulsadores[1] = false;

    entradas.interruptores[0] = true;
    entradas.interruptores[1] = true;
    entradas.interruptores[2] = true;
    entradas.interruptores[3] = true;
    entradas.interruptores[4] = false;
    entradas.interruptores[5] = false;
    entradas.interruptores[6] = false;
    entradas.interruptores[7] = false;
}

fn ejecutar_logica(entradas: &ImagenEntradas, salidas: &mut ImagenSalidas) {
    salidas.leds = entradas.interruptores;
}

fn actualizar_salidas(salidas: &ImagenSalidas, num_ciclo: u32) {
    if num_ciclo == 1 {
        println!("{:?}", salidas.leds);
    }
}

fn main() {
    // Inicialización
    let mut entradas = ImagenEntradas {
        pulsadores: [false; 2],
        interruptores: [false; 8],
    };
    let mut salidas = ImagenSalidas { leds: [false; 8] };

    println!("Iniciando ciclo de control...");

    let mut num_ciclo: u32 = 0;

    loop {
        num_ciclo += 1;

        // --- FASE 1: Leer entradas ---
        // Aquí, en el Modo Hardware leerías los GPIOs.
        // En el Modo Simulación, puedes hardcodearlo o leer del teclado/archivo.
        simular_entradas(&mut entradas);

        // --- FASE 2: Lógica del programa ---
        // Tu lógica de control que decide qué LEDs se encienden
        ejecutar_logica(&entradas, &mut salidas);

        // --- FASE 3: Volcar a salidas ---
        // Aquí escribirías en los GPIOs de los LEDs. En simulación, imprimes por consola.
        actualizar_salidas(&salidas, num_ciclo);

        // --- FASE 4: Tiempo de ciclo (Ej: 100ms / 10Hz) ---
        thread::sleep(Duration::from_millis(100));
    }
}
```

### Conceptos clave del Proyecto 1.1
* **Imágenes de Proceso (`ImagenEntradas` e `ImagenSalidas`):** En un PLC real nunca se leen los pines físicos en mitad de un cálculo lógico, porque una señal podría cambiar a mitad de ejecución y provocar estados incoherentes. En su lugar, se toma una "fotografía" completa de todas las entradas al inicio del ciclo, se opera sobre esa memoria y se vuelcan las salidas al final.
* **Propiedad y préstamos (`&` vs `&mut`):** Observa cómo `ejecutar_logica` recibe `entradas` como referencia inmutable (`&ImagenEntradas`) —garantizando en tiempo de compilación que la lógica de control nunca alterará por accidente el estado leído de los sensores— y `salidas` como referencia mutable (`&mut ImagenSalidas`).
* **Temporización síncrona (`thread::sleep`):** El hilo principal se detiene 100 ms al final de cada iteración para evitar consumir el 100 % de un núcleo de la CPU y mantener un ritmo constante de muestreo.

---

## Proyecto 1.2: Simulación interactiva con lectura no bloqueante

El proyecto anterior es estático. Para convertir nuestra terminal en un verdadero banco de pruebas interactivo, necesitamos leer las pulsaciones del teclado **sin detener el ciclo de scan del PLC**. Si usáramos una lectura estándar (`stdin().read_line()`), el autómata quedaría congelado esperando a que pulsáramos `Enter`.

(Ver configuración de carpetas y archivos en Proyecto 1.2)

Para resolverlo añadimos la dependencia `crossterm` en nuestro `Cargo.toml`:

```toml
[dependencies]
crossterm = "0.29.0"
```

### Código fuente (`src/bin/main2.rs`)

```rust,ignore
use std::io::Write;
use std::thread;
use std::time::Duration;
// Importamos herramientas para leer el teclado sin bloquear el ciclo del PLC
use crossterm::event::{self, Event, KeyCode};

/*
    Es la versión posterior en la que utilizamos la librería 'crossterm'
    para poder leer el teclado sin afectar al hilo principal en el que corre el
    bocle infinito loop.
*/

struct ImagenEntradas {
    pulsadores: [bool; 2],
    interruptores: [bool; 8],
}

#[derive(Debug, Clone, Copy, PartialEq)]
struct ImagenSalidas {
    leds: [bool; 8],
}

// Ahora pasamos las entradas para MODIFICARLAS según el teclado, no con valores fijos
fn simular_entradas_teclado(entradas: &mut ImagenEntradas) {
    // Comprobamos si hay algún evento de teclado listo en la cola (espera 0 milisegundos, no bloquea)
    if event::poll(Duration::from_millis(0)).unwrap() {
        if let Event::Key(key_event) = event::read().unwrap() {
            // Evaluamos qué tecla se pulsó
            match key_event.code {
                // Si pulsas números del 0 al 7, invertimos (Toggle) el interruptor correspondiente
                KeyCode::Char('0') => entradas.interruptores[0] = !entradas.interruptores[0],
                KeyCode::Char('1') => entradas.interruptores[1] = !entradas.interruptores[1],
                KeyCode::Char('2') => entradas.interruptores[2] = !entradas.interruptores[2],
                KeyCode::Char('3') => entradas.interruptores[3] = !entradas.interruptores[3],
                KeyCode::Char('4') => entradas.interruptores[4] = !entradas.interruptores[4],
                KeyCode::Char('5') => entradas.interruptores[5] = !entradas.interruptores[5],
                KeyCode::Char('6') => entradas.interruptores[6] = !entradas.interruptores[6],
                KeyCode::Char('7') => entradas.interruptores[7] = !entradas.interruptores[7],
                KeyCode::Char('q') => {
                    println!("\nApagando simulador de PLC...");
                    std::process::exit(0);
                }
                _ => {} // Ignorar cualquier otra tecla
            }
        }
    }
}

fn ejecutar_logica(entradas: &ImagenEntradas, salidas: &mut ImagenSalidas) {
    // Los LEDs reflejan el estado de los interruptores
    salidas.leds = entradas.interruptores;
}

// Eliminamos el filtro de "num_ciclo == 1" para ver los cambios en tiempo real
fn actualizar_salidas(salidas: &ImagenSalidas, num_ciclo: u32) {
    // Imprime una línea limpia actualizando el estado de los LEDs en el ciclo actual
    print!("\r[Ciclo: {:05}] LEDs: {:?}", num_ciclo, salidas.leds);
    std::io::stdout().flush().unwrap(); // Fuerza a la consola a mostrar la línea inmediatamente
}

fn main() {
    // Inicialización (Todos los interruptores empiezan en FALSE)
    let mut entradas = ImagenEntradas {
        pulsadores: [false; 2],
        interruptores: [false; 8],
    };
    let mut salidas = ImagenSalidas { leds: [false; 8] };

    println!("Iniciando ciclo de control del PLC...");
    println!("Instrucciones: Pulsa las teclas del [0 al 7] para conmutar interruptores. Pulsa [q] para salir.\n");

    let mut num_ciclo: u32 = 0;

    loop {
        num_ciclo += 1;

        // --- FASE 1: Leer teclado sin bloquear ---
        simular_entradas_teclado(&mut entradas);

        // --- FASE 2: Lógica del programa ---
        ejecutar_logica(&entradas, &mut salidas);

        // --- FASE 3: Volcar a salidas en la consola ---
        actualizar_salidas(&salidas, num_ciclo);

        // --- FASE 4: Tiempo de ciclo (100ms) ---
        thread::sleep(Duration::from_millis(100));
    }
}
```

### Conceptos clave del Proyecto 1.2
* **Sondeo no bloqueante (*Non-blocking polling*):** La llamada `event::poll(Duration::from_millis(0))` consulta al sistema operativo si hay alguna tecla pulsada en ese instante. Si no hay nada, devuelve `false` inmediatamente y el PLC continúa su ciclo sin perder ni un milisegundo.
* **Control de flujo con `match`:** La coincidencia de patrones de Rust nos permite mapear de forma limpia y segura las teclas `'0'` a `'7'` para conmutar el estado booleano (`!`) de cada interruptor virtual, además de ofrecer una salida ordenada con la tecla `'q'`.
* **Refresco de consola en una sola línea (`\r` y `flush()`):** El carácter de retorno de carro `\r` devuelve el cursor al principio de la línea actual sin saltar a la siguiente, creando un panel dinámico. Como Rust almacena en búfer la salida estándar hasta encontrar un salto de línea (`\n`), llamamos explícitamente a `std::io::stdout().flush()` para obligar a que el estado de los LEDs se dibuje en pantalla en cada ciclo.

---

## Proyecto 2: Arquitectura asíncrona con `tokio` y canales `watch`

En los dos ejemplos anteriores todo ocurría dentro de un único hilo secuencial. Sin embargo, en sistemas embebidos modernos suele ser necesario atender tareas con ritmos muy distintos: por un lado, un lazo de control rápido y periódico; por otro, comunicaciones de red, lectura de sensores lentos o interfaces de usuario bloqueantes.

En este proyecto damos el salto a la **programación asíncrona** con `tokio`, separando la captura de eventos y el lazo de control en dos tareas concurrentes comunicadas mediante un canal de estado.

Necesitaremos añadir `tokio` en `Cargo.toml`:

```toml
[dependencies]
tokio = { version = "1", features = ["full"] }
```

Distribución de carpetas y ficheros:

```
simulacion_tokio
    .
    ├── Cargo.lock
    ├── Cargo.toml
    └── src
        └── main.rs

```
### Código fuente (`src/main.rs`)

```rust,ignore
use std::io::{self, BufRead, Write};
use std::time::Duration;
use tokio::sync::watch;
use tokio::time::sleep;

#[tokio::main]
async fn main() {
    // Creamos un canal para enviar el estado de la Entrada (empieza en false)
    let (tx, rx) = watch::channel(false);

    // TAREA 1: Escuchar el teclado en segundo plano (Tarea independiente)
    tokio::spawn(async move {
        let stdin = io::stdin();
        let mut lineas = stdin.lock().lines();

        println!("INFO: Presiona ENTER para alternar la Entrada (True/False)");

        while let Some(Ok(_)) = lineas.next() {
            // Leemos el valor actual y lo invertimos
            let valor_actual = *tx.borrow();
            let nuevo_valor = !valor_actual;

            // Enviamos el nuevo valor al bucle principal
            let _ = tx.send(nuevo_valor);
            println!("\n[TECLADO] -> Has cambiado la Entrada a: {}", nuevo_valor);
        }
    });

    // TAREA 2: El bucle principal (El lazo de control del PLC)
    let mut receptor_entrada = rx;
    let mut salida = false;

    loop {
        // 1. Leer la variable de Entrada desde el canal
        let entrada = *receptor_entrada.borrow_and_update();

        // 2. Lógica del PLC: "La salida sigue a la entrada"
        salida = entrada;

        // 3. Mostrar el estado de las variables
        print!("\r[PLC SIMULADO] Entrada: {} | Salida: {} ", entrada, salida);
        io::stdout().flush().unwrap();

        // Simulamos el tiempo de ciclo del PLC (ej. 100ms) para no saturar la CPU
        sleep(Duration::from_millis(100)).await;
    }
}
```

### Conceptos clave del Proyecto 2
* **Concurrencia cooperativa (`tokio::spawn` y `.await`):** En lugar de bloquear todo el programa esperando a que el usuario pulse `Enter`, lanzamos una tarea independiente en segundo plano. Mientras tanto, el bucle principal ejecuta `sleep(...).await`, cediendo el control al *runtime* de Tokio para que gestione otras tareas sin bloquear hilos del sistema operativo.
* **Canales de último valor (`tokio::sync::watch`):** A diferencia de una cola tradicional (`mpsc`) donde se acumulan todos los mensajes enviados, un canal `watch` **solo conserva el valor más reciente**. Esto es ideal para sensores o entradas digitales de un PLC: al lazo de control no le interesa cuántas veces rebotó un interruptor hace dos segundos, sino cuál es su estado exacto en el instante en que comienza el ciclo actual (`borrow_and_update()`).
* **Seguridad sin `Mutex` explícitos:** Gracias al paso de mensajes mediante canales (`tx` transmisor y `rx` receptor), evitamos condiciones de carrera (*data races*) al compartir el estado entre tareas sin tener que gestionar bloqueos manuales.

---

## Conclusión: Preparando el salto a la Raspberry Pi

Con estos tres programas hemos construido los cimientos de nuestra arquitectura de control antes de tocar un solo cable:

1. Hemos implementado el **Ciclo de Scan** clásico mediante imágenes de proceso en memoria (**Proyecto 1.1**).
2. Hemos logrado interactuar en tiempo real con el autómata sin bloquear su temporización (**Proyecto 1.2**).
3. Hemos desacoplado la adquisición de señales del lazo de control mediante programación asíncrona y canales de estado (**Proyecto 2**).

### ¿Qué cambiará cuando pasemos a la Raspberry Pi real?
La gran ventaja del diseño que acabas de escribir es que **el núcleo de tu programa (`ejecutar_logica`) no cambiará ni una sola línea** cuando ejecutes el código en la Raspberry Pi:

* **Sustitución de la capa de entrada/salida:** En lugar de llamar a `simular_entradas_teclado` o imprimir por consola con `println!`, utilizaremos un *crate* de acceso al hardware de Linux/Raspberry Pi como **`rppal`** (*Raspberry Pi Peripheral Access Library*).
* **De teclas a pines GPIO reales:** Las funciones `simular_entradas` pasarán a leer el nivel lógico (`Level::High` o `Level::Low`) de los pines físicos conectados a tus pulsadores reales, y `actualizar_salidas` activará o desactivará los pines GPIO conectados a tus LEDs o relés.
* **Compilación nativa o cruzada:** Podremos compilar directamente en la Raspberry Pi con `cargo run` o compilar desde nuestro PC hacia la arquitectura ARM (`aarch64-unknown-linux-gnu`) y transferir el binario listo para funcionar.

En el siguiente apartado conectaremos la protoboard, configuraremos los pines GPIO y veremos cómo este mismo código cobra vida encendiendo LEDs físicos en el mundo real.

## Descargar el proyecto

<a href="https://download-directory.github.io/?url=https://github.com/vsoriano58/codigo-rust/tree/main/tema-21/simulaciones_plc" style="color: white; text-decoration: none;">⬇️ Descargar proyecto: Transformando los colores en grises</a>