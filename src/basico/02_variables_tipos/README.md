# Primeros pasos: Variables y Tipos

Ahora que ya tenemos nuestro entorno listo y sabemos crear proyectos con Cargo, toca aprender cómo guarda y manipula datos un programa en Rust.

Este capítulo sienta las bases de la filosofía del lenguaje: **seguridad y claridad desde la primera variable**. Veremos por qué Rust protege tus datos contra cambios accidentales y cómo su sistema de tipos evita errores clásicos antes de ejecutar el programa.

En este capítulo aprenderás:

* Cómo declarar variables y por qué son **inmutables por defecto**.
* La diferencia entre constantes (`const`) y el sombreado de variables (**Shadowing**).
* Los cuatro **tipos escalares** fundamentales: enteros, flotantes, booleanos y caracteres.
* Qué es el **Trait `Copy`** y cómo se comportan los datos simples en memoria.
* Cómo convertir entre distintos tipos numéricos de forma explícita (**Casting**).

¡Abramos el editor y empecemos a escribir código!
