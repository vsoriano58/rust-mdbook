# Instalación y herramientas (Rustup)

Para trabajar con Rust no descargamos el compilador de forma aislada, sino que instalamos **Rustup**, el gestor oficial de versiones y herramientas (**toolchains**) de Rust.

## 🚀 Instrucciones de instalación paso a paso en Linux

**Paso 1: Instalar los cimientos.** Abre tu terminal y escribe el comando para instalar las herramientas base (en Ubuntu/Debian):

```bash
sudo apt update && sudo apt install build-essential -y
```

**Paso 2: Instalar curl.** Abre tu terminal y ejecuta el siguiente comando:

```bash
sudo apt install curl -y
```

**Paso 3: Instalar Rust.** Copia, pega y ejecuta este comando oficial en la terminal para descargar e instalar Rust automáticamente:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```

Cuando te pregunte en la pantalla, pulsa la tecla `1` y luego `ENTER` para elegir la instalación por defecto.

**Paso 4: Activar el motor.** Cierra la terminal y vuélvela a abrir, o escribe este comando para que tu sistema sepa dónde está Rust:

```bash
source "$HOME/.cargo/env"
```

**Paso 5: El editor visual.** Instala Visual Studio Code desde la tienda de software de tu distribución o desde su web oficial.

## 🚀 Instrucciones de instalación paso a paso en Windows

- **Paso 1: Los cimientos (¡Crucial!)**. Para que Rust funcione en Windows, necesita las *herramientas de compilación de Microsoft C++*. No te preocupes, no hace falta que instales todo el programa pesado de Visual Studio, solo utilizaremos una versión ligera.

  - Entra en la página oficial de [Descargas de Visual Studio](https://visualstudio.microsoft.com/es/downloads/).
  - No le des al botón de descargar la versión Community que sale arriba del todo.
  - Baja por la página web hasta encontrar una sección desplegable llamada *Herramientas para Visual Studio* (o *Tools for Visual Studio*). 
  - Despliégala y encontrarás una subsección titulada *Herramientas de compilación para Visual Studio 2026* con un botón a la derecha para descargar. Haz clic en `Descargar`.  
  -  Al abrir el archivo descargado se iniciará el asistente. En la ventana de selección de componentes, asegúrate de marcar la casilla *Desarrollo para el escritorio con C++* en la esquina superior izquierda.
  - Pulsa en Instalar. (Aviso: tardará unos minutos porque, aunque es una versión reducida, sigue pesando bastante. ¡Paciencia!) 

- **Paso 2: El instalador de Rust**. Ve a la web oficial [rustup.rs](https://rustup.rs/), pulsa sobre el enlace *display all supported installers.* y descarga el archivo ejecutable *rustup-init.exe*. Haz doble clic en él. Se abrirá una pantalla negra de consola. Pulsa la tecla `1` y luego `ENTER`. ¡Rust ya está en tu sistema!

Para que se reconozca la instalación, cierra la terminal que has estado utilizando y vuelve a abrir otra terminal.

- **Paso 3: El editor visual**. Descarga e instala *Visual Studio Code* desde su [página oficial.](https://code.visualstudio.com/Download?_exp_download=fb315fc982)


## 🚀 Instrucciones de instalación paso a paso en macOS

- **Paso 1: Activar las herramientas de Apple.** Abre la aplicación *Terminal* (búscala en tu Spotlight con *Cmd + Espacio*) y escribe este comando:

```bash
xcode-select --install
```

Si no están instaladas, te aparecerá una ventana emergente en tu Mac. Dale a *Instalar* y acepta los términos.

Si ya estan instaladas no tienes que hacer nada.

- **Paso 2: Descargar Rust.** En esa misma terminal, pega el comando universal de instalación:

```bash
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
```
Pulsa `1` y luego `ENTER` cuando te lo pida la pantalla.

- *Paso 3: El editor visual.* Descarga Visual Studio Code para Mac desde la web oficial, arrástralo a tu carpeta de Aplicaciones y ábrelo.

## Comprobando la instalación

Abre una terminal nueva y verifica que tanto el compilador (`rustc`) como el gestor de proyectos (`cargo`) responden correctamente:

```bash
rustc --version
cargo --version
```

Deberías ver en pantalla el número de versión instalada y la fecha de compilación.

## Comandos útiles de Rustup

Con el tiempo querrás mantener tu entorno al día. Estos son los comandos básicos que usarás:

* `rustup update`: Actualiza Rust y todas sus herramientas a la última versión estable (sale una versión nueva cada 6 semanas).
* `rustup doc`: Abre en tu navegador la documentación oficial completa de Rust **sin necesidad de conexión a Internet**.
* `rustup self uninstall`: Desinstala Rust y todas sus herramientas de tu equipo de forma limpia.

<div class="mi-parrafo-destacado">
<p>Las instrucciones para la <b>instalación de programas</b> evolucionan constantemente. Si ha pasado algún tiempo desde que se escribió este tutorial, es posible que aún siguiendo los pasos indicados en los apartados, no consigas una instalación 100% operativa, teniendo en cuenta que en los tres sistemas operativos que hemos considerado se requieren requisitos previos.</p>

<p>Si esto te ocurre no te desanimes en absoluto. Siempre tienes la posibilidad de solicitarle ayuda para la instalación a una <b>IA</b>. Prueba con formular una consulta similar a esta:</p>

<p>¿Qué pasos debo seguir para instalar <b>Rust</b> y sus <b>requisitos previos </b>en mi sistema Ubuntu / Windows / macOS?</p>
</div>


