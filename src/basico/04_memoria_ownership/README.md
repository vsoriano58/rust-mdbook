# La clave de Rust: Memoria, Ownership y Borrowing

Has llegado al corazón de Rust. Lo que vas a aprender en este capítulo es la característica más importante del lenguaje y la razón por la que ofrece seguridad en memoria sin necesidad de un recolector de basura.

Mientras que otros lenguajes te obligan a liberar memoria a mano (con riesgo de fallos graves) o detienen el programa periódicamente para limpiarla, **Rust gestiona la memoria mediante un conjunto de reglas estrictas que el compilador comprueba antes de ejecutar nada**.

En este capítulo aprenderás:

* Cómo divide tu programa la memoria entre el **Stack** y el **Heap**.
* Las tres **reglas de oro del Ownership** (propiedad).
* La diferencia entre mover un dato (**Move**) y duplicarlo (**Clone**).
* Cómo prestar datos sin entregar su propiedad mediante **referencias y Borrowing**.
* Las leyes del **Borrow Checker** para evitar conflictos de lectura y escritura.
* Una primera toma de contacto visual con los **Lifetimes** (tiempos de vida).

Tómate este capítulo con calma. Una vez que hagas "clic" con estos conceptos, programar en Rust se vuelve natural y fluido.

