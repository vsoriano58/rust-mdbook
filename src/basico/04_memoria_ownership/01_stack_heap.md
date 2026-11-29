# El Stack y el Heap

Para entender cómo gestiona Rust tus variables, primero debes distinguir las dos zonas principales de memoria que utiliza tu programa mientras se ejecuta: el **Stack** (la pila) y el **Heap** (el montón).

## El Stack (La Pila)

El Stack funciona exactamente como una pila de platos: el último dato que entra es el primero que sale (*LIFO: Last In, First Out*).

* **Tamaño fijo y conocido:** Todos los datos que se guardan en el Stack deben tener un tamaño exacto y conocido en tiempo de compilación (como `i32`, `f64`, `bool` o `char`).
* **Ultrarrápido:** Guardar y leer datos en el Stack es casi instantáneo porque el procesador siempre sabe exactamente dónde está el último dato añadido, sin tener que buscar huecos libres.

## El Heap (El Montón)

¿Qué ocurre cuando quieres guardar un texto que escribe el usuario por teclado o una lista cuyo tamaño crece y decrece mientras funciona el programa? Su tamaño no se conoce al compilar, por lo que **no cabe en el Stack**.

Para esos casos existe el **Heap**:

1. Tu programa pide al sistema operativo un espacio de memoria suficientemente grande.
2. El sistema busca un hueco libre, lo reserva y te devuelve una dirección de memoria llamada **puntero**.
3. Ese puntero (que sí tiene tamaño fijo) se guarda en el Stack, apuntando hacia los datos reales en el Heap.

```text
   STACK (Rápido, tamaño fijo)         HEAP (Flexible, tamaño dinámico)
  ┌───────────────────────────┐       ┌─────────────────────────────────┐
  │ puntero  ─────────────────┼──────►│  "Hola mundo desde el Heap"     │
  │ longitud: 26              │       └─────────────────────────────────┘
  │ capacidad: 26             │
  └───────────────────────────┘
```

## ¿Por qué importa esta diferencia?

* **Acceder al Stack es más rápido** que acceder al Heap, porque en el Heap hay que seguir un puntero para llegar al dato.
* **Limpiar el Heap es delicado:** Cuando terminas de usar un dato en el Heap, hay que devolver esa memoria al sistema. Si olvidas liberarla, tienes una fuga de memoria (*memory leak*). Si la liberas dos veces, el programa falla.

El sistema de **Ownership** de Rust existe precisamente para gestionar los datos del Heap de forma automática y sin errores.

