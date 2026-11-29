# Control de flujo con `match` e `if let`

Para inspeccionar qué variante contiene un `enum` y extraer los datos que lleva dentro, Rust ofrece una herramienta extraordinaria llamada **`match`** (coincidencia de patrones o *Pattern Matching*).

## La potencia de `match`

Como veremos más adelante la instrucción `match` se utiliza en múltiples escenarios. En esta ocasión la utilizamos para definir una `ramificación` en el código, al estilo de `switch` en lenguajes como C++ o java, pero con una sintaxis propia y mayor potencia.

`match` compara un valor contra una serie de patrones (llamados **brazos**) y ejecuta el código del primer patrón que coincida. Además, `match` es una expresión que devuelve un valor.

Tiene una regla de oro que te salva de innumerables errores: **debe ser exhaustivo**. El compilador te obliga a cubrir **todos los casos posibles**. Si añades una nueva variante a un `enum` y olvidas tratarla en un `match`, el programa no compilará.

```rust
enum Moneda {
    Centimo,
    CincoCentimos,
    DiezCentimos,
    Euro,
}

fn valor_en_centimos(moneda: Moneda) -> u32 {
    match moneda {
        Moneda::Centimo => 1,
        Moneda::CincoCentimos => 5,
        Moneda::DiezCentimos => 10,
        Moneda::Euro => {
            println!("¡Una moneda de euro completa!");
            100
        }
    }
}

fn main() {
    let m = Moneda::Euro;
    println!("Valor: {} céntimos", valor_en_centimos(m));
}
```


Cuando le pasamos a la función la variante `Moneda::Euro`, imprime el mensaje `"¡Una moneda de euro completa!"` y devuelve el valor 100.

### El comodín `_` (Cualquier otro caso)

Ya hemos utilizado el `_` al principio del nombre de una variable para indicar que esa variable no se utiliza posteriormente en el código y evitar un aviso del compilador. Ahora vemos otro caso de uso.

Cuando tienes muchas variantes y solo te interesa tratar unas pocas, puedes usar cualquier etiqueta al final, como por ejemplo `otro` si te interesa capturar el valor, o el patrón **`_`** al final si no necesitas el valor.

```rust
fn main() {
    // prueba con distintos valores
    let codigo_http = 104;

    match codigo_http {
        200 => println!("OK: Petición exitosa"),
        404 => println!("Error: Página no encontrada"),
        500 => println!("Error interno del servidor"),
        otro => println!("Código HTTP no catalogado: {}", otro), // O usa `_ =>` si no necesitas el valor
    }
}
```

## Azúcar sintáctico con `if let`

A veces un `match` completo resulta demasiado verboso si **solo te interesa una variante concreta** y quieres ignorar todas las demás. Para eso existe **`if let`**:

```rust
enum Evento {
    TeclaPulsada(char),
    ClicRaton { x: i32, y: i32 },
    VentanaCerrada,
}

fn main() {
    let evento = Evento::TeclaPulsada('R');

    // Solo actuamos si el evento es TeclaPulsada; ignoramos el resto
    if let Evento::TeclaPulsada(tecla) = evento {
        println!("Se ha pulsado la tecla: '{}'", tecla);
    } else {
        println!("Otro evento distinto recibido.");
    }
}
```
`if let` desempaqueta la variente `evento` y copia su contenido `R` en la variable `tecla` que posteriormente podemos utilizar.
