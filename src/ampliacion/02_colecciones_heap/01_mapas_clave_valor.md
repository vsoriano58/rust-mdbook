# Mapas clave-valor (`HashMap` y `BTreeMap`)

Cuando necesitas asociar una clave única con un valor (como el nombre de un usuario con su puntuación, o una IP con su estado de conexión), utilizas un **mapa** (*dictionary* o *associative array* en otros lenguajes).

La biblioteca estándar de Rust ofrece dos implementaciones principales dentro de `std::collections`:

* **`HashMap<K, V>`**: Utiliza una tabla hash. Ofrece búsquedas e inserciones en tiempo constante promedio `O(1)`, pero no mantiene ningún orden entre sus elementos.
* **`BTreeMap<K, V>`**: Utiliza un árbol B. Es ligeramente más lento que `HashMap` en búsquedas puras `O(log n)`, pero mantiene todas las claves ordenadas en todo momento y permite consultar rangos.

> **¿Qué significan estos términos?**
> * **Tabla hash y tiempo `O(1)` (constante):** La clave pasa por una fórmula matemática que calcula su posición exacta en memoria. Gracias a esto, encontrar un dato tarda prácticamente lo mismo si tienes 10 elementos que si tienes 10 millones (de ahí "tiempo constante promedio"). A cambio, los datos quedan desordenados.
> * **Árbol B y tiempo `O(log n)` (logarítmico):** Los datos se guardan en una estructura ramificada y ordenada (como un diccionario). Para encontrar una clave va descartando grandes bloques en cada paso: pasar de mil a un millón de datos apenas añade un par de pasos extra. Es un poco más lento que el `HashMap` al buscar una clave suelta ("búsqueda pura"), pero te entrega los datos siempre ordenados.

## Operaciones básicas y la API `.entry()`

```rust
use std::collections::HashMap;

fn main() {
    let mut puertos = HashMap::new();

    // Insertar pares clave-valor
    puertos.insert("HTTP", 80);
    puertos.insert("HTTPS", 443);
    puertos.insert("SSH", 22);

    // Leer un valor de forma segura con .get() (devuelve Option<&V>)
    if let Some(puerto) = puertos.get("HTTPS") {
        println!("El puerto seguro es: {}", puerto);
    }

    // La API .entry(): insertar SOLO si la clave no existe todavía
    puertos.entry("FTP").or_insert(21);
    puertos.entry("HTTP").or_insert(8080); // No sobrescribe el 80 existente

    println!("Mapa final: {:?}", puertos);
}
```

### Contar frecuencias con `.entry()`

Un patrón muy idiomático en Rust consiste en usar `.or_insert(0)` para obtener una referencia mutable al valor y actualizarlo directamente:

```rust
use std::collections::BTreeMap;

fn main() {
    let texto = "rust tcp udp rust slint rust";
    let mut conteo = BTreeMap::new(); // Usamos BTreeMap para que salgan ordenados alfabéticamente

    for palabra in texto.split_whitespace() {
        let contador = conteo.entry(palabra).or_insert(0);
        *contador += 1;
    }

    for (palabra, veces) in &conteo {
        println!("{}: {} veces", palabra, veces);
    }
}
```

Analizamos el bucle for:

```rust
for palabra in texto.split_whitespace() {
    let contador = conteo.entry(palabra).or_insert(0);
    *contador += 1;
}
```

Este bucle `for` es el patrón clásico e idiomático de **Rust** para contar cuántas veces aparece cada palabra en un texto usando un `HashMap` (o `BTreeMap`).

Así es como trabaja línea a línea:

1. `for palabra in texto.split_whitespace()` —> Trocea el texto

-  Recorre `texto` cortándolo por cualquier espacio en blanco (espacios normales, tabulaciones o saltos de línea).
-  En cada vuelta del bucle, `palabra` es una referencia (`&str`) a la siguiente palabra de `texto`.

2. `let contador = conteo.entry(palabra).or_insert(0);` —> Busca o crea la entrada

Esta línea hace dos cosas de golpe:

-  `.entry(palabra)` ->  En cada vuelta del bucle, busca la clave `palabra` dentro del mapa `conteo` (aplicando su fórmula *hash* o navegando el árbol) y devuelve un objeto `Entry` (una especie de "puntero inteligente" a esa casilla del mapa, exista o no `palabra` en dicha casilla). En la primera iteración el `mapa` está vacio pero luego, como veremos, va llenándose.
-  `.or_insert(0)` -> Comprueba esa casilla:
	-  Si la `palabra` NO estaba en el mapa: Inserta la pareja `(palabra, 0)` y te devuelve una referencia mutable (`&mut i32`) apuntando a ese `0` recién creado.
	-  Si la palabra YA estaba en el mapa: No toca el número que hubiera y te devuelve directamente la referencia mutable (`&mut i32`) apuntando a ese valor existente.
-  En ambos casos, `contador` guarda esa referencia mutable (`&mut i32`) al número guardado dentro del mapa.

3. `*contador += 1;` —> Suma 1 directamente dentro del mapa

-  Por qué lleva un asterisco (*): Porque contador no es el número en sí, sino una referencia mutable (`&mut i32`) que apunta al número dentro del mapa.
-  El asterisco `*` (desreferencia) le dice a Rust: "ve al lugar de memoria al que apunta contador y súmale 1 directamente ahí".





> **Nota sobre Ownership:** Al insertar tipos sin `Copy` (como `String`) en un `HashMap`, el mapa **toma la propiedad** de esas claves y valores. Si se insertan referencias (`&str`), deben vivir al menos tanto como el mapa.

