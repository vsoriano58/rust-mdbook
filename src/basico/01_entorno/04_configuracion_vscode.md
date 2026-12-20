# Configuración de VS Code

Aunque puedes escribir Rust en cualquier editor de texto, **Visual Studio Code** junto con su extensión oficial ofrece una experiencia de desarrollo excepcional, con ayuda en tiempo real para entender los tipos de datos y errores del compilador.

## Extensiones imprescindibles

Abre VS Code, ve al panel de extensiones (`Ctrl + Shift + X` o `Cmd + Shift + X` en macOS) e instala las siguientes:

1. **`rust-analyzer` (Oficial):** Es el motor inteligente de Rust. Analiza tu código mientras escribes, muestra errores al instante, ofrece autocompletado y te permite navegar por la documentación.
2. **`Even Better TOML`:** Añade resaltado de sintaxis y validación de errores para los archivos `Cargo.toml`.
3. **`CodeLLDB` (en Linux/macOS) o `C/C++` (en Windows):** Necesarias si deseas usar el depurador visual (*debugger*) poniendo puntos de interrupción (*breakpoints*) en tu código.

## Una función clave: *Inlay Hints*

Cuando instales `rust-analyzer`, notarás que en el editor aparecen etiquetas grises pequeñas al lado de tus variables, como `: i32` o `: &str`.

**No forman parte de tu código real.** Son pistas visuales (*Inlay Hints*) que genera `rust-analyzer` para mostrarte qué tipo de dato ha deducido el compilador en cada línea. Esto es una ayuda enorme mientras aprendes Rust.

## Abriendo proyectos correctamente

> **Importante:** Abre siempre en VS Code la **carpeta raíz del proyecto** (donde se encuentra el archivo `Cargo.toml`), no un archivo `.rs` suelto. De lo contrario, `rust-analyzer` no sabrá cómo está estructurado el proyecto y no podrá ayudarte.

Puedes abrir un proyecto directamente desde la terminal escribiendo:

```bash
code .
```

## Configurando Visual Studio Code de forma gráfica

Una vez instalado VS Code en tu ordenador, si prefieres tunearlo de forma gráfica para que entienda Rust a
la perfección sigue estos pasos.

- Abre VS Code, haz clic en el icono de Extensiones en la barra lateral izquierda (verás que parecen 4 cuadraditos flotantes como se muestra abajo en la segunda imagen) e instala las tres extensiones que te indicamos después de leer estas instrucciones.

  - Fíjate en estos dos botones en la barra lateral izquierda de VS Code:  

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/img2.png" alt="Ficheros">
</div>

<p>Figura 1: Botón de <b>ficheros</b>. Para visualizar los ficheros de nuestro directorio (cuando lo tengamos) en el panel izquierdo de VS Code.</p>

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/img3.png" alt="Ficheros">
</div>

<p>Figura 2: Botón de <b>extensiones</b>. Para visualizar las extensiones y el cuadro de búsqueda en el panel izquierdo.</p>

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/img4.png" alt="Ficheros">
</div>

<p>Figura 3: Cuadro de <b>búsqueda</b> de extensiones.</p>

**El botón de estensiones**

<div style="max-width: 82ch; text-align: left; margin: 20px 0;">
  <img src="../../imagenes/img3.png" alt="Ficheros">
</div>

Cuando pulses sobre este botón te aparecerá en la parte superior izquierda del editor un campo que permite buscar extensiones introduciendo su nombre. Una vez encontrada la extensión te la presentará en la parte de arriba de la la lista de extensiones. Haz click sobre ella y te aparecerá la información correspondiente a la derecha con un botón install para instalarla.

Al pulsar sobre install te aparece una ventana como la de abajo:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/img5.png" alt="Ficheros">
</div>

<p>Figura 4: Ventana para <b>aceptar</b> la instalación</p>

Pulsa sobre **Trust Publisher & Install** para decir que confías en la extensión y se instalará.

Estas son las tres extensiones que tienes que instalar.

1. `Rust Analyzer`: Es el cerebro. Te coloreará el código, te auto-completará palabras y te avisará de los errores en rojo antes de que compiles. (¡Ojo! No instales la que se llama solo Rust, esa es antigua; busca **Rust Analyzer**).
2. `Even Better TOML`: Sirve para que tu ordenador entienda los archivos de configuración de tus proyectos de Rust (los archivos .toml) donde añadiremos las craques (librerías externas).
3. `CodeLLDB`: Es la lupa del detective. Te permitirá pausar tu programa línea a línea si algo falla para ver qué hay dentro de la memoria.