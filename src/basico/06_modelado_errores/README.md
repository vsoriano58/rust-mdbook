# Modelado de datos y Manejo de Errores

Ya conocemos los tipos básicos y las colecciones fundamentales. Ahora daremos un salto cualitativo: aprenderemos a crear **nuestros propios tipos de datos** para representar conceptos del mundo real con total precisión y seguridad.

Además, descubrirás cómo Rust elimina de raíz dos de los mayores problemas de la programación moderna: las referencias nulas (`null`) y las excepciones no controladas.

En este capítulo aprenderás:

* Cómo agrupar datos relacionados mediante **Estructuras (`struct`)**.
* Cómo añadir comportamiento a tus estructuras con **métodos y bloques `impl`**.
* Cómo representar variantes y estados complejos mediante **Enumeraciones (`enum`)**.
* Cómo tomar decisiones exhaustivas con **`match` e `if let`**.
* Por qué Rust no tiene `null` y cómo se modela la ausencia de valor con **`Option<T>`**.
* Cómo gestionar fallos críticos y recuperables usando **`panic!`, `Result<T, E>` y el operador `?`**.

¡Empecemos a modelar datos de forma segura e idiomática!

