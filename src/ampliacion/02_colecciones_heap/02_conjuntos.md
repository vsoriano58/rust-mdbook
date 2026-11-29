# Conjuntos (`HashSet` y `BTreeSet`)

Un **conjunto** (*Set*) es una colección diseñada para almacenar **valores únicos sin duplicados**. Internamente, en Rust un `HashSet<T>` es simplemente un `HashMap<T, ()>` donde solo importan las claves.

Al igual que los mapas, tienes dos variantes en `std::collections`:
* **`HashSet<T>`:** Ultrarrápido para comprobar si un elemento existe (`.contains()`), sin orden garantizado.
* **`BTreeSet<T>`:** Mantiene los elementos siempre ordenados de menor a mayor.

## Deduplicación y operaciones de conjuntos

Los conjuntos brillan cuando necesitas filtrar duplicados o comparar dos grupos de datos mediante operaciones matemáticas (unión, intersección, diferencia):

```rust
use std::collections::HashSet;

fn main() {
    let mut clientes_activos = HashSet::new();
    clientes_activos.insert("192.168.1.10");
    clientes_activos.insert("192.168.1.20");
    clientes_activos.insert("192.168.1.10"); // Ignorado: ya existe

    println!("Clientes únicos conectados: {}", clientes_activos.len()); // 2

    let clientes_vip: HashSet<&str> = ["192.168.1.20", "192.168.1.99"]
        .into_iter()
        .collect();

    // Intersección: clientes que están activos Y además son VIP
    let vip_conectados: Vec<_> = clientes_activos
        .intersection(&clientes_vip)
        .collect();
    println!("VIP conectados ahora: {:?}", vip_conectados); // ["192.168.1.20"]

    // Diferencia: clientes activos que NO son VIP
    let normales: Vec<_> = clientes_activos
        .difference(&clientes_vip)
        .collect();
    println!("Clientes normales: {:?}", normales); // ["192.168.1.10"]
}
```

**Aclaraciones sobre el código**

Consideremos las líneas:

```rust
let clientes_vip: HashSet<&str> = ["192.168.1.20", "192.168.1.99"]
    .into_iter()
    .collect();

// Intersección: clientes que están activos Y además son VIP
let vip_conectados: Vec<_> = clientes_activos
    .intersection(&clientes_vip)
    .collect();
```

Ambos ejemplos usan la misma maquinaria de iteradores de **Rust**: un método que va soltando elementos uno a uno, y `.collect()` al final para recogerlos y meterlos en la colección que tú le pidas.

1. Cómo pasa de un `array` a un `HashSet` en las primeras tres líneas de código.

-  `.into_iter()` (Desmonta el array): Toma el array [...] por valor (lo consume) y crea un iterador que va entregando sus elementos ("192.168.1.20" y "192.168.1.99") de uno en uno.
-  `.collect()` (Construye el HashSet): Es un método "camaleón" que recoge todos los elementos que van saliendo del iterador y los mete en la estructura destino. Como en la izquierda escribiste : `HashSet<&str>`, `.collect()` sabe que tiene que fabricar un `HashSet` (y si hubiera duplicados en el array, los elimina automáticamente al insertarlos).

Nota: hoy en día en **Rust** moderno puedes escribir directamente `HashSet::from(["192.168.1.20", "192.168.1.99"])`, aunque `.into_iter().collect()` sigue viéndose muchísimo.

2. Cómo pasa de `.intersection()` a un `Vec` en las últimas tres líneas.

-  `.intersection(&clientes_vip)` NO devuelve un `HashSet`: Mucha gente piensa que `.intersection()` crea otro conjunto directamente, pero en Rust devuelve un iterador (`std::collections::hash_set::Intersection`). Ese iterador va recorriendo los elementos que están en ambos conjuntos a la vez sin gastar memoria extra todavía.
-  `.collect()` (Construye el `Vec`): Al igual que antes, `.collect()` recoge los elementos que va soltando el iterador `.intersection()` y los mete en el contenedor que le pides a la izquierda: como pusiste : `Vec<_>`, los guarda en un vector.
-  ¿Qué significa el guion bajo en `Vec<_>`? Le dice al compilador: "Quiero un Vec, pero deduce tú solo qué tipo de dato va dentro" (en este caso será `Vec<&&str>`, referencias a las IPs guardadas en `clientes_activos`).

**El esquema mental que une ambos ejemplos**

En Rust, casi todas las transformaciones entre colecciones siguen este puente de dos pasos:

Colección A ➔ [ Iterador ] ➔ .collect() ➔ Colección B

1. En el primer caso, el puente lo crea `.into_iter(`) desde un array.
2. En el segundo caso, el puente ya te lo da hecho `.intersection()` desde los dos HashSet.
3. En ambos casos, `.collect()` lee el tipo anotado en la variable (`HashSet<&str>` o `Vec<_>`) y empaqueta los resultados en ese formato.

