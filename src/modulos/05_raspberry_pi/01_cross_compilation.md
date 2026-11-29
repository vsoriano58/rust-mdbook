# Desarrollo remoto en Raspberry Pi con SSH y VS Code

Aunque existen técnicas de compilación cruzada (*cross-compilation*) desde un PC principal, en la práctica cotidiana con modelos modernos como **Raspberry Pi 4 o Raspberry Pi 5** resulta mucho más cómodo y directo **desarrollar directamente sobre la propia placa**.

Utilizando **SSH** a través de tu red Wi-Fi y la extensión **Remote - SSH de Visual Studio Code**, podrás editar tus archivos `.rs` desde tu ordenador habitual como si estuvieran en tu disco local, pero compilando y ejecutando con `cargo run` directamente en el procesador ARM y con acceso inmediato a los pines GPIO reales de la Raspberry Pi, sin necesidad de instalar Docker, Podman ni enlazadores cruzados.

---

## Requisitos previos en la Raspberry Pi

Antes de conectarte desde tu ordenador, asegúrate de que la Raspberry Pi tiene activado el acceso remoto y las herramientas de Rust instaladas:

1. **Activar el servidor SSH:**
   * Si grabaste la tarjeta microSD con *Raspberry Pi Imager*, puedes dejar SSH activado desde los ajustes avanzados (*OS Customisation*).
   * Si ya estás dentro de Raspberry Pi OS, ábrelo en una terminal ejecutando `sudo raspi-config` -> **Interface Options** -> **SSH** -> **Yes**.
2. **Tener Rust y Cargo instalados en la Raspberry Pi:**
   Conéctate a la placa (como veremos en el siguiente paso) e instala la cadena de herramientas oficial:
   ```bash
   curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
   source "$HOME/.cargo/env"
   ```

---

## Conectarse por SSH desde tu red Wi-Fi

Asegúrate de que tanto tu PC de desarrollo como la Raspberry Pi estén conectados a la **misma red Wi-Fi**.

### Paso A: Localizar la Raspberry Pi en la red
Puedes conectarte de dos formas desde la terminal de tu PC:

1. **Usando su nombre de red local (mDNS — la forma más cómoda):**
   Por defecto, Raspberry Pi OS anuncia su nombre en la red local con el sufijo `.local` (normalmente `raspberrypi.local`, o el *hostname* que configuraras al instalar el sistema).
2. **Usando su dirección IP local:**
   Si conoces la IP asignada por tu router Wi-Fi (por ejemplo, `192.168.1.50`), puedes usarla directamente. *(Si tienes un monitor conectado a la Pi, puedes ver su IP ejecutando `hostname -I` en su terminal).*

### Paso B: Abrir la sesión SSH desde la terminal
Abre una terminal en tu ordenador (Linux, macOS o PowerShell en Windows) y ejecuta:

```bash
ssh usuario@raspberrypi.local
```

*(Sustituye `usuario` por tu nombre de usuario en la Raspberry Pi —por ejemplo `pi` o `vicent`— o usa la IP en lugar del nombre: `ssh usuario@192.168.1.50`).*

* La primera vez que te conectes, te preguntará si confías en la huella digital del servidor (*fingerprint*). Escribe **`yes`** y pulsa Enter.
* Introduce tu contraseña de usuario de la Raspberry Pi (por seguridad no se mostrarán asteriscos mientras la escribes) y entrarás directamente en la consola de la placa.

> **Consejo práctico (conexión sin contraseña):** Si vas a trabajar a menudo, puedes copiar tu clave pública SSH desde tu PC con `ssh-copy-id usuario@raspberrypi.local`. A partir de ese momento, tanto la terminal como VS Code entrarán al instante sin pedirte la contraseña cada vez.

---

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
