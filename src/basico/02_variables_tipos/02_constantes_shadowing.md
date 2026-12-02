# Constantes y Shadowing

Además de las variables normales e inmutables, Rust ofrece otras dos formas muy útiles de trabajar con nombres y valores: las **constantes** y el **sombreado (*shadowing*)**.

## Constantes (`const`)

Al igual que una variable inmutable, una constante nunca puede cambiar de valor. Sin embargo, tiene tres diferencias importantes:

1. Se declara con la palabra clave **`const`** (nunca puede llevar `mut`).
2. **Es obligatorio anotar su tipo de dato** de forma explícita.
3. Su valor debe conocerse en **tiempo de compilación** (no puede depender del resultado de una función que se ejecute al arrancar el programa).

Por convención, las constantes se escriben siempre en **MAYÚSCULAS_CON_GUIONES_BAJOS**.

```rust
const MAX_CONEXIONES: u32 = 100;
const SEGUNDOS_EN_HORA: u32 = 60 * 60;

fn main() {
    println!("Límite de conexiones: {}", MAX_CONEXIONES);
    println!("Segundos por hora: {}", SEGUNDOS_EN_HORA);
}
```

## Shadowing (Sombreado de variables)

En Rust puedes declarar una nueva variable con **exactamente el mismo nombre** que una variable anterior usando `let` de nuevo. A esto se le llama *shadowing*: la nueva variable "hace sombra" a la anterior y toma su lugar.

```rust
fn main() {
    let x = 5;

    // Creamos una nueva variable 'x' basada en el valor de la anterior
    let x = x + 1;

    {
        // Dentro de este bloque interno, 'x' vuelve a ser sombreada
        let x = x * 2;
        println!("El valor de x en el ámbito interno es: {}", x); // 12
    }

    // Al salir del bloque, recuperamos la 'x' anterior
    println!("El valor de x fuera es: {}", x); // 6
}
```

### ¿En qué se diferencia `shadowing` de `mut`?

Aunque ambos parecen hacer lo mismo, hay una diferencia fundamental:

* Con **`mut`**, modificas el valor de la misma variable, pero **no puedes cambiar su tipo de dato**.
* Con **`shadowing`**, estás creando una variable totalmente nueva con `let`, por lo que **sí puedes cambiar su tipo de dato** manteniendo un nombre limpio.

```rust
fn main() {
    // 'espacios' empieza siendo de tipo texto (&str)
    let espacios = "   ";
    
    // Reutilizamos el nombre 'espacios', ahora de tipo numérico (usize)
    let espacios = espacios.len();

    println!("Cantidad de espacios: {}", espacios);
}
```

Si hubiéramos intentado hacer esto con `let mut espacios = "   ";` y luego `espacios = espacios.len();`, el compilador habría dado error por intentar guardar un número dentro de una variable de texto.

<p class="mi-parrafo-destacado">
    <code>&amp;str</code> es un tipo de dato que representa una cadena de texto pero no es igual a un <code>String</code>, aunque guarda una estrecha relación. Lo veremos un poco más adelante.
</p>

