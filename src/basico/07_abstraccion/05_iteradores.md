# Iteradores

En Rust, procesar listas de datos mediante bucles `for` tradicionales es solo el principio. La forma más idiomatica, segura y expresiva de transformar secuencias de elementos es mediante **Iteradores**.

Un iterador te permite recorrer una secuencia de elementos de uno en uno. En Rust, los iteradores son **perezosos (*lazy*)**: no hacen absolutamente ningún trabajo hasta que llamas a un método que consume el resultado final.

## Adaptadores vs. Consumidores

Trabajar con iteradores suele dividirse en dos pasos encadenados:

1. **Adaptadores de iterador:** Transforman un iterador en otro distinto sin ejecutar nada todavía. Los más usados son **`.map()`** (transforma cada elemento) y **`.filter()`** (filtra los que cumplen una condición).
2. **Métodos consumidores:** Ejecutan toda la cadena y producen un resultado final, como **`.collect()`** (guarda los resultados en un nuevo `Vec`), **`.sum()`** o **`.count()`**.

```rust
fn main() {
    let numeros = vec![1, 2, 3, 4, 5, 6];

    // 1. Creamos iterador con .iter()
    // 2. Filtramos solo los pares con .filter()
    // 3. Multiplicamos cada uno por 10 con .map()
    // 4. Recogemos el resultado en un Vec<i32> con .collect()
    let resultado: Vec<i32> = numeros
        .iter()
        .filter(|&&x| x % 2 == 0)
        .map(|&x| x * 10)
        .collect();

    println!("Original: {:?}", numeros);
    println!("Pares multiplicados por 10: {:?}", resultado); // [20, 40, 60]
}
```

<div class="mi-parrafo-destacado">

**¿Por qué aparecen `&&x` y `&x`?**
No te detengas demasiado en esto por ahora: como `.iter()` recorre el vector prestando referencias (`&i32`) en lugar de mover los valores, y `.filter()` vuelve a prestar el elemento para inspeccionarlo sin consumirlo, se acumulan dos niveles de referencia (`&&i32`). Al escribir `|&&x|` y `|&x|` estamos «desempaquetando» esas referencias directamente en el parámetro para que `x` sea un simple `i32`. De momento, quédate con la idea general de cómo se encadenan los métodos.

</div>


## Cómo iterar según el Ownership

Al convertir una colección en iterador, puedes elegir entre tres métodos según lo que necesites hacer con los datos:

* **`.iter()`:** Itera sobre **referencias inmutables (`&T`)**. La colección original se conserva intacta.
* **`.iter_mut()`:** Itera sobre **referencias mutables (`&mut T`)**, permitiéndote modificar los elementos originales en su sitio.
* **`.into_iter()`:** Toma la **propiedad (`T`)** de los elementos y consume la colección original.

```rust
fn main() {
    let mut valores = vec![10, 20, 30];

    // Modificamos los elementos originales usando .iter_mut()
    for val in valores.iter_mut() {
        *val += 5;
    }

    // Calculamos la suma total sin consumir el vector usando .iter()
    let suma_total: i32 = valores.iter().sum();

    println!("Valores actualizados: {:?}", valores); // [15, 25, 35]
    println!("Suma total: {}", suma_total);          // 75
}
```

> **Dato de rendimiento:** Gracias a las abstracciones de coste cero, encadenar `.iter().filter().map().collect()` compila exactamente al mismo código máquina ultrarrápido que escribir un bucle `for` manual con variables temporales.

