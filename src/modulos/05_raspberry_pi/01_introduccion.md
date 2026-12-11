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
  <img src="https://vsoriano58.github.io/rust-mdbook/modulos/imagenes/pi/grupo1.png" alt="grupo 1" width="540" style="mix-blend-mode: lighten;">
</div>

De izquierda a derecha tenemos:

-  **Raspberry PI 3 B**. Puedes comprarla como producto único pero te aconsejo un pack como el mostrado que incluye una caja de proteción que no es necesaria montar para empezar a experimentar, fuente de alimentación, refrigeradores para los circuitos que más se calientan (tampoco es necesario montarlos si no haces trabajos pesados como vídeo) y una tarjeta de memoria virgen en la que tienes que instalar Linux.
-  **Conector en T**. Imprescindible para llevar las conexiones de los pines de la Raspberry PI a las placas de montaje.
-  **Placas de montaje**. Ahí es donde cablearas todos los componentes hacia la Raspberri PI.

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="https://vsoriano58.github.io/rust-mdbook/modulos/imagenes/pi/grupo2.png" alt="grupo 2" width="540" style="mix-blend-mode: lighten;">
</div>

De izquierda a derecha tenemos:

-  **Cables de unión**. Yo solo he utilizado cables macho-macho pero los pacs suelen incorporar varias combinaciones como macho-hembra y hembra-hembra.
- **Interruptores y pulsadores**. Son los actuadores sobre la Raspberry PI. Desde mi punto de vista su funcionamiento es muy precario pero son necesarios.

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="https://vsoriano58.github.io/rust-mdbook/modulos/imagenes/pi/grupo3.png" alt="grupo 3" width="540" style="mix-blend-mode: lighten;">
</div>

De izquierda a derecha y de arriba a abjo tenemos:

- **Leds**. Para la señalización de la activación de los pines de la Raspberry PI.
- **Sensor BME 280**. Es un sensor de temperatura, humedad y presión.
- **Multíemetro digital**. Te permitirá confirmar la continuidad de los ciruitos así como el voltaje en cualquier punto del circuito.
- **Soldador**. Si deseas incorporar el sensor BME 280 a tu circuito necesitaras primero soldarlo a un soporte con pines.