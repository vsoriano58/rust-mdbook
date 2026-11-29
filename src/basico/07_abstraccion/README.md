# Abstracción e Idiomaticidad

Hasta ahora hemos escrito código concreto para tipos específicos. Pero, ¿qué ocurre cuando quieres escribir una función que sirva para cualquier tipo de dato, o definir un comportamiento común que puedan compartir distintas estructuras?

En Rust, las abstracciones siguen una regla de oro llamada **Abstracciones de Coste Cero** (*Zero-Cost Abstractions*): puedes escribir código de alto nivel, limpio y elegante sin perder ni una pizca de rendimiento frente al código de bajo nivel escrito a mano.

En este capítulo aprenderás:

* Cómo eliminar código duplicado utilizando **Tipos Genéricos (`<T>`)**.
* Cómo definir contratos de comportamiento compartido mediante **Traits**.
* Cuáles son los **Traits estándar imprescindibles** (`Debug`, `Display`, `PartialEq`, `Default`) y cómo activarlos automáticamente con `#[derive]`.
* Cómo crear funciones anónimas que capturan su entorno con **Closures**.
* Cómo procesar colecciones de forma funcional, elegante y ultrarrápida usando **Iteradores**.

¡Demos el salto hacia el Rust verdaderamente idiomático!

