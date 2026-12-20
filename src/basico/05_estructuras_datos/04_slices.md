# Slices (`&[T]`)

Un **Slice** (rebanada o porción) es una referencia a una secuencia contigua de elementos dentro de otra colección (como un Array o un Vector).

De nuevo aquí utilizamos `T` para expresar que los elementos de ese `Slice` pueden ser en principio de cualquier tipo.

La característica clave de un slice es que **no toma la propiedad de los datos ni los copia**: es simplemente una "vista" o ventana que apunta al inicio de la porción y guarda su longitud.

## Sintaxis de los Slices

Se crean tomando una referencia a un rango de índices `&coleccion[inicio..fin]`:

```rust
fn main() {
    let numeros = [1, 2, 3, 4, 5];

    // Creamos un slice que apunta desde el índice 1 hasta el 3 (el 4 se excluye)
    let porcion: &[i32] = &numeros[1..4];

    println!("Array completo: {:?}", numeros);
    println!("Porción (índices 1, 2 y 3): {:?}", porcion); // [20, 30, 40]
}
```

### Atajos útiles en rangos de slices

* `&numeros[..3]`: Desde el principio (`0`) hasta el índice `3` (excluido).
* `&numeros[2..]`: Desde el índice `2` hasta el final de la colección.
* `&numeros[..]`: Una vista de **toda** la colección.

## ¿Por qué son tan importantes en Rust?

Imagina que escribes una función que calcula la suma de una lista de números. Si la defines recibiendo un `&Vec<i32>`, solo servirá para vectores y no para arrays. 

En cambio, si la defines recibiendo un slice **`&[i32]`**, funcionará tanto con vectores completos, como con arrays completos, como con trozos de ambos:

```rust
fn sumar_elementos(lista: &[i32]) -> i32 {
    let mut total = 0;
    for &num in lista {
        total += num;
    }
    total
}

fn main() {
    let mi_array = [100, 200, 200, 400];
    let mi_vector = vec![10, 20, 30, 40];

    // La misma función acepta un array, un vector y un trozo de vector
    println!("Suma del array: {}", sumar_elementos(&mi_array));
    println!("Suma del vector: {}", sumar_elementos(&mi_vector));
    println!("Suma parcial del vector: {}", sumar_elementos(&mi_vector[1..3]));
}
```

