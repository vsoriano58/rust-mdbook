# Colecciones avanzadas y Memoria en el Heap

En el Nivel Básico conocimos los vectores (`Vec<T>`) y los textos (`String`), que almacenan elementos secuenciales en el **Heap**. Sin embargo, en aplicaciones reales necesitamos buscar datos por clave al instante, evitar elementos duplicados o construir estructuras dinámicas complejas en memoria.

En este capítulo ampliaremos nuestro repertorio de colecciones estándar y daremos el primer paso hacia los **Punteros Inteligentes** (*Smart Pointers*), unas estructuras esenciales que nos permiten flexibilizar las reglas de propiedad cuando un único dueño no es suficiente.

En este capítulo aprenderás:

* Cómo almacenar pares clave-valor ultrarrápidos con **`HashMap`** y ordenados con **`BTreeMap`**.
* Cómo gestionar colecciones de elementos únicos y hacer operaciones matemáticas con **`HashSet` y `BTreeSet`**.
* Qué son los **Punteros Inteligentes** y cómo funciona la magia del trait **`Deref`**.
* Cómo reservar memoria explícita en el Heap y crear tipos recursivos con **`Box<T>`**.
* Cómo compartir la propiedad de un mismo dato entre varias partes del programa usando **`Rc<T>`** y **`Weak<T>`**.

¡Exploremos el potencial de la memoria dinámica!

