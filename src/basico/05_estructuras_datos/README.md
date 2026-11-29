# Estructuras de datos fundamentales

Hasta ahora hemos trabajado con valores individuales como números, booleanos o caracteres. En programas reales, casi siempre necesitamos agrupar múltiples datos para procesarlos juntos.

En este capítulo aplicaremos directamente lo que aprendimos sobre el **Stack**, el **Heap** y el **Borrowing** para dominar las colecciones fundamentales de Rust. Verás cómo elegir la estructura adecuada según si conoces el tamaño de tus datos de antemano o si necesitas que crezcan dinámicamente.

En este capítulo aprenderás:

* Cómo agrupar valores de distintos tipos mediante **Tuplas**.
* Cómo crear listas de tamaño fijo en el Stack con **Arrays**.
* Cómo gestionar listas dinámicas en el Heap usando **Vectores (`Vec<T>`)**.
* Cómo observar partes de una colección sin copiar datos gracias a los **Slices (`&[T]`)**.
* La diferencia definitiva entre **`String` y `&str`** y cuándo usar cada uno.

¡Vamos a organizar nuestros datos!

