# Hardware y Sistemas Embebidos con Raspberry Pi

Hasta ahora nuestros programas han vivido dentro de la memoria y la red de un ordenador convencional. En este módulo daremos el salto al mundo físico ejecutando Rust sobre una **Raspberry Pi**.

Rust es un lenguaje excepcional para sistemas embebidos e Internet de las Cosas (IoT): ofrece un consumo mínimo de memoria RAM, ausencia total de pausas por recolector de basura, velocidad nativa y un sistema de tipos que impide configurar un mismo pin físico dos veces por accidente.

En este módulo aprenderás:

* Cómo configurar la **compilación cruzada (*Cross-Compilation*)** desde tu PC hacia arquitectura **ARM** sin tener que compilar lentamente dentro de la Raspberry Pi.
* Cómo controlar salidas digitales, leer botones con **interrupciones** y generar señales **PWM** usando el *crate* estándar **`rppal`**.
* Cómo comunicarte con sensores reales y pantallas mediante los buses industriales **I2C** y **SPI**.
* Cómo construir un **Proyecto Práctico**: una estación de sensores en Raspberry Pi que lee la temperatura interna del procesador y el estado de un botón físico, enviándolos por **UDP** hacia tus monitores visuales en `eframe` o `Slint`.

¡Conectemos el código con la electrónica!

