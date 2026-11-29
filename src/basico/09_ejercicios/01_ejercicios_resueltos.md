# Ejercicios resueltos

Aquí tienes los ejercicios prácticos resueltos, diseñados específicamente para el Nivel Básico con explicaciones para que asimiles la materia explicada.

## Ejercicio 1: Expresiones vs. Sentencias

**Enunciado:** Crea una función llamada **calcular_area_rectangulo()** que reciba la *base* y la *altura* del rectángulo (ambos de tipo f64) y devuelva el *área*. Aprovecha la característica de Rust de devolver el valor de la última línea como una expresión (sin usar la palabra clave return ni punto y coma). Luego, llámala desde el main.

<details>
<summary>Ver solución</summary>

**Solución**

```rust
fn calcular_area_rectangulo(base: f64, altura: f64) -> f64 {
    base * altura // Expresión: sin punto y coma para retornar el valor
}

fn main() {
    let b = 5.5;
    let a = 10.0;
    let area = calcular_area_rectangulo(b, a);
    println!("El área del rectángulo es: {}", area);
}
```
**Explicación:** Este ejercicio demuestra la diferencia fundamental entre una sentencia (que realiza una acción y termina en ;) y una expresión (que evalúa un valor). Al omitir el punto y coma en la última línea *`base * altura`*, Rust entiende automáticamente que ese es el valor que la función debe retornar a quien la llame.
</details>

---

## Ejercicio 2: El peligro del Movimiento (Move) con Strings

**Enunciado:** Intenta pasar una variable de tipo `String` a una función que simplemente imprima su contenido. Después de llamar a la función, intenta imprimir la variable de nuevo en el main. Observa el error de compilación por la regla del propietario único y arréglalo haciendo que la función reciba una referencia (préstamo) en lugar de tomar el ownership.

<details>
<summary>Ver solución</summary>

**Código con error**

```rust
fn imprimir_mensaje(mensaje: String) {
    println!("El mensaje copiado es: {}", mensaje);
}

fn main() {
    // la variable texto es propietaria del dato "Hola, Rustaceo"
    let texto = String::from("Hola, Rustaceo");
    
    // Pasamos la variable texto a la función
    // La propiedad del dato se mueve a la función
    imprimir_mensaje(texto); 
    
    // ⬇️ ❌ --- error, no compilará, la variable texto ya no existe
    println!("El texto original sigue vivo: {}", texto);
}
```

**Código (Solución corregida):**

```rust
fn imprimir_mensaje(mensaje: &String) {
    println!("El mensaje copiado es: {}", mensaje);
}

fn main() {
    let texto = String::from("Hola, Rustaceo");
    
    // Pasamos una referencia (&) para prestar el dato sin perder la propiedad
    imprimir_mensaje(&texto); 
    
    // Como solo lo prestamos antes, todavía podemos usarlo aquí
    println!("El texto original sigue vivo: {}", texto);
}

```
**Explicación:** Si pasamos texto sin el ampersand (&), la función `imprimir_mensaje()` se convierte en la dueña del String, destruyéndolo al terminar su ejecución. Al usar `&String`, realizamos un "préstamo" (borrowing), lo que permite al main retener la propiedad del dato y seguir usándolo después.

</details>

---

## Ejercicio 3: Préstamos Mutables (&mut)

**Enunciado:** Escribe una función llamada *duplicar_puntuacion()* que reciba una referencia mutable a un número entero (*&mut i32*) e incremente su valor multiplicándolo por dos. Modifica el valor dentro de la función y muestra el resultado final desde el main.

<details>
<summary>Ver solución</summary>

```rust
fn duplicar_puntuacion(puntuacion: &mut i32) {
    // Usamos el asterisco (*) para desreferenciar y modificar el valor real
    *puntuacion *= 2;   // *puntuacion = *puntuacion * 2
}

fn main() {
    let mut record = 150;   // La variable original DEBE ser mutable
    
    duplicar_puntuacion(&mut record);   // Pasamos la referencia mutable
    
    println!("El nuevo récord es: {}", record);
}

```

**Explicación:** Para poder modificar un dato del main con una función y que la modificación sea visible desde el main, necesitamos pasar a la función una referencia o préstamo mutable (&mut) del dato. Dentro de la función, utilizamos el operador de desreferenciación (`*`) para acceder directamente al valor guardado (`*`puntuacion) en la dirección de memoria apuntada por la referencia y poder modificarlo.

Como pasamos un préstamo, después de la llamada a la función el dato 'record'no se destruye, podemos acceder a él e imprimirlo.

</details>

---

## Ejercicio 4: Inicialización y Lectura de Arrays

**Enunciado:** Crea un `array` de tamaño 5 que contenga las temperaturas de los últimos 5 días (valores f32). Escribe un programa que acceda e imprima la primera y la última temperatura de la lista de forma manual, y que muestre el tamaño total del array utilizando uno de sus métodos nativos.

<details>
<summary>Ver solución</summary>

```rust
fn main() {
    // Array con tamaño grabado a fuego (5 elementos)
    let temperaturas: [f32; 5] = [18.5, 19.2, 21.0, 17.8, 16.4];
    
    let primera = temperaturas[0];

    // [temperaturas.len() nos da la longitud
    let ultima = temperaturas[temperaturas.len() - 1]; 
    
    println!("Primera temperatura: {}°C", primera);
    println!("Última temperatura: {}°C", ultima);
    println!("Se han registrado un total de {} días.", temperaturas.len());
}

```

**Explicación:** Los arrays en Rust tienen una longitud fija que se conoce en tiempo de compilación. En este ejercicio vemos cómo acceder a sus elementos mediante *índices* (empezando desde 0) y cómo utilizar el método nativo *.len()* para obtener dinámicamente la cantidad de elementos almacenados.

</details>

---

## Ejercicio 5: Trabajando con Vectores Dinámicos

**Enunciado:** Crea un `vector` vacío de números enteros. Añade dinámicamente los números del 10 al 30 (de 10 en 10) utilizando el método correspondiente. Finalmente, utiliza un bucle simple para recorrer el vector e imprimir cada elemento multiplicado por 100.

<details>
<summary>Ver solución</summary>

```rust
fn main() {
    // Creamos un vector mutable vacío
    let mut puntuaciones = Vec::new();
    
    // Añadimos elementos dinámicamente
    // (durante la ejecución del programaa)
    puntuaciones.push(10);
    puntuaciones.push(20);
    puntuaciones.push(30);
    
    // Recorremos el vector con un préstamo del vector en el bucle for
    for valor in &puntuaciones {
        println!("Valor amplificado: {}", valor * 100);
    }

    println!("El vector 'puntuaciones' sigue activo: {:?}", puntuaciones)
}
```

**Explicación:** A diferencia de los arrays, los vectores (`Vec`) pueden crecer o encogerse en tiempo de ejecución. El método `.push()` añade elementos al final de la colección. En el bucle `for`, usamos `*&puntuaciones*` para recorrer los elementos mediante préstamos, evitando así que el bucle consuma (destruya) el vector.

Como para recorrer el bucle for hemos utilizado `for valor in &puntuaciones`, `valor` es una referencia y para acceder a su contenido debemos utilizar el asterisco `*valor`. Sin embargo, dentro de la instrucción `println!()` se interpreta por defecto que si escribimos valor nos referimos a su contenido. Obviamente si colocamos el asterisco también funciona.

Podemos conprobar al final que el vector `puntuaciones` sigue activo y lo podemos imprimir. Utilizamos el marcador `{:?}` porque el vector es un dato compuesto y no podemos imprimirlo con `{}`.

</details>

---

## Ejercicio 6: Casting de tipos

**Enunciado**: Considera los vectores de enteros `let num = [10, 20, 30, 40, 50];` y `let den = [1, 2, 3, 4, 5];`. Calcula un vector de tipo [f32; 5] cuyo elemnto i sea el cociente entre el elemento i del vector `num` y el elemento i del vector `den.`

<details>
<summary>Ver solución</summary>

```rust
fn main() {
    let num = [10, 20, 30, 40, 50];
    let den = [1, 2, 3, 4, 5];
    
    let mut resultados = [0f32; 5];
    
    for i in 0..5 {
        resultados[i] = num[i] as f32 / den[i] as f32;
    }
    
    println!("El resumtado es: {:?}", resultados)
}
```

**Explicación:** Inicializamos el vector `resultados` con todos sus elementos a cero y de tipo f32. Como los vectores `num` y `den` son de numeros enteros, por defecto i32, tenemos que convertirlos mediante `as f32` al realizar las divisiones para que los cocientes sean también de tipo f32.

</details>

---

## Ejercicio 7: Crea tu propia Struct y Función Asociada (Constructor)

**Enunciado:**  Crea una estructura llamada **Dimensiones2D** que contenga los campos **ancho** y **alto** (ambos f32). Implementa un bloque `impl` que contenga una función asociada llamada `cuadrado` que reciba un solo parámetro (el lado) y devuelva una instancia de la estructura donde el ancho y el alto sean iguales. Pruébalo en el main.

<details>
<summary>Ver solución</summary>

```rust
struct Dimensiones2D {
    ancho: f32,
    alto: f32,
}

impl Dimensiones2D {
    // Función asociada que actúa como constructor específico para cuadrados
    fn cuadrado(lado: f32) -> Dimensiones2D {
        Dimensiones2D {
            ancho: lado,
            alto: lado,
        }
    }
}

fn main() {
    let lienzo = Dimensiones2D::cuadrado(4.5);
    println!("Lienzo creado: {}m de ancho por {}m de alto.", lienzo.ancho, lienzo.alto);
}
```
**Explicación:** Las funciones asociadas no reciben self porque no operan sobre un objeto ya existente. En este caso, funciona como un constructor alternativo muy útil cuando queremos inicializar una estructura con reglas específicas de forma limpia.

</details>

---

## Ejercicio 8: Métodos Mutables (`&mut self`)

**Enunciado:** Define una estructura `Contador` que guarde un valor entero `u32`. Crea un **método mutable llamado** `incrementar` que sume 1 al valor interno, y otro método de lectura llamado `obtener_valor` que devuelva dicho número. Simula un par de incrementos en el main.

<details>
<summary>Ver solución</summary>

```rust
struct Contador {
    valor: u32,
}

impl Contador {
    // Método mutable: necesita modificar el estado interno
    fn incrementar(&mut self) {
        self.valor += 1;
    }

    // Método de lectura: solo lee el valor
    fn obtener_valor(&self) -> u32 {
        self.valor
    }
}

fn main() {
    // La instancia DEBE ser mutable para poder usar &mut self
    let mut mi_contador = Contador { valor: 0 };
    
    mi_contador.incrementar();
    mi_contador.incrementar();
    
    println!("El valor del contador es: {}", mi_contador.obtener_valor());
}
```
**Explicación:** En Rust, si un método necesita alterar los datos que están dentro de la estructura, debe declararse explícitamente con un parámetro `&mut self`. Además, cualquier variable (ej: mi_contador) que use dicho método en el main debe ser declarada obligatoriamente con la palabra clave `mut`.

</details>

---

## Ejercicio 9: Enumeraciones con Datos Asociados

**Enunciado:** Diseña una enumeración llamada `Dispositivo` que represente elementos de una red informática. Tendrá dos variantes: `Ordenador` (que guarda un `String` con el nombre de usuario) y `Router` (que guarda una `tupla` con 4 números `u8` para simular su dirección IP). Instancia uno de cada tipo en el main.


<details>
<summary>Ver solución</summary>

```rust
enum Dispositivo {
    Ordenador(String),
    Router(u8, u8, u8, u8),
}

fn main() {
    let pc_alumno = Dispositivo::Ordenador(String::from("Lucas"));
    let router_aula = Dispositivo::Router(192, 168, 1, 1);
    
    println!("Dispositivos configurados en la memoria correctamente.");
}
```
**Explicación:** A diferencia de las enumeraciones clásicas de otros lenguajes, Rust nos permite adjuntar información heterogénea a cada variante. El tipo `Dispositivo` puede contener tanto **una cadena de texto** como **una tupla de cuatro bytes** según la variante que esté activa.

</details>

---

## Ejercicio 10: Extrayendo Datos con `match`

**Enunciado:** Utilizando el enumerado `Dispositivo` del ejercicio anterior, escribe una función que **reciba dicho enumerado** y, mediante un `bloque match`, imprima un mensaje personalizado. Si es un ordenador, debe decir a quién pertenece; si es un router, debe mostrar su dirección IP formateada con puntos.

<details>
<summary>Ver solución</summary>

```rust
enum Dispositivo {
    Ordenador(String),
    Router(u8, u8, u8, u8),
}

fn identificar_nodo(aparato: Dispositivo) {
    match aparato {
        Dispositivo::Ordenador(usuario) => {
            println!("💻 Estación de trabajo activa. Usuario actual: {}", usuario);
        }
        Dispositivo::Router(a, b, c, d) => {
            println!("🌐 Puerta de enlace detectada. IP: {}.{}.{}.{}", a, b, c, d);
        }
    }
}

fn main() {
    let pc = Dispositivo::Ordenador("Juan".to_string());
    let nodo = Dispositivo::Router(10, 0, 0, 254);

    identificar_nodo(pc);
    identificar_nodo(nodo);
}
```
**Explicación:** El bloque `match` no solo comprueba qué variante del enumerado se está ejecutando, sino que realiza un proceso llamado **desestructuración**: "abre" la variante y extrae las variables internas (usuario o los octetos a, b, c, d) para que podamos operar con ellas dentro de las llaves correspondientes.

</details>

---

## Ejercicio 11: El patrón por defecto `_` e `if let` con `Option`

**Enunciado:** En los videojuegos, la tasa de críticos multiplica el daño. Crea una variable de tipo *`Option<u32>`* que represente el daño crítico extra. Si tiene valor (Some), imprímelo en pantalla. Si no tiene valor (None), usa un `bloque if let` para capturar de forma directa el estado y mostrar un mensaje avisando que ha sido un ataque normal.

<details>
<summary>Ver solución</summary>

```rust
fn main() {
    // 1. El jugador ha tenido mala suerte y no ha obtenido bonificador crítico
    let daño_critico: Option<u32> = None;
    
    // Usamos 'if let' para buscar únicamente el caso de éxito (Some)
    if let Some(bono) = daño_critico {
        println!("🔥¡Golpe Crítico! Daño extra: +{}", bono);
    } else {
        // Se ejecuta esta rama
        // El bloque else actúa como el patrón por defecto para capturar el None
        println!("⚔️ Ataque normal. No se aplicaron multiplicadores.");
    }
    
    // 2. El jugador tiene ahora buena suerte y obtiene bono crítico de 50
    let daño_critico: Option<u32> = Some(50);
    
    // Usamos 'if let' para buscar únicamente el caso de éxito (Some)
    if let Some(bono) = daño_critico {
        // Se ejecuta esta rama
        println!("🔥¡Golpe Crítico! Daño extra: +{}", bono);
    } else {
        // El bloque else actúa como el patrón por defecto para capturar el None
        println!("⚔️ Ataque normal. No se aplicaron multiplicadores.");
    }
}

```
**Explicación:** El atajo `if let` reduce enormemente las líneas de código cuando **solo nos interesa reaccionar ante una variante específica de una enumeración** (normalmente `Some`), relegando todas las demás opciones posibles a un `bloque else` general y opcional sin necesidad de escribir un `match` exhaustivo. Con `if let` no utilizamos el patrón por defecto `_` que queda sustituido por el bloque `else` si queremos utilizarlo.

Nota: también hemos utilizado dos veces la definicion de variable `let daño_critico`. Esto se denomina en Rust `Shadowing` (sombreado) y te ahorra el  tener que inventar un nombre distinto para la variable. Muy pocos lenguajes permiten hacer este sombreado de variable.

</details>

---

## Ejercicio 12: El Validador de Edades (Uso avanzado de Option`<T>`)

**Enunciado**: Escribe una función llamada `obtener_edad_voto(edad: i32) -> Option<i32>` que reciba la edad de una persona. Si la edad es menor de 18 años o directamente imposible (negativa o mayor a 120), debe retornar None. Si es apta para votar (18 o más), debe retornar la edad envuelta en Some. En el main, simula el caso con varios valores y muestra un mensaje amigable.

<details>
<summary>Ver solución</summary>

```rust
fn obtener_edad_voto(edad: i32) -> Option<i32> {
    if edad >= 18 && edad <= 120 {
        Some(edad)
    } else {
        None
    }
}

fn main() {
    let casos_prueba = vec![16, 25, -5, 130];

    for edad in casos_prueba {
        match obtener_edad_voto(edad) {
            Some(e) => println!("Edad {} años: ¡Voto permitido!", e),
            None => println!("Edad {} años: Registro rechazado (Menor de edad o valor inválido).", edad),
        }
    }
}
```
**Explicación**

- **El tipo `Option` como filtro:** El ejercicio demuestra cómo Option no solo sirve para la "ausencia" de datos, sino también para descartar activamente datos que no cumplen con las reglas de negocio (valores fuera de rango).

- **El uso de `match`:** Te obliga a cubrir ambas variantes (Some y None) del enumerado Option, garantizando que el programa nunca intente procesar un voto procedente de una edad inválida como -5.

</details>

---

## Ejercicio 13: Conversión Segura de Temperatura (Uso de Result`<T, E>`)

**Enunciado:** En física, el "Cero Absoluto" es la temperatura más baja posible (-273.15 °C). Crea una función `celsius_a_kelvin(celsius: f64) -> Result<f64, String>`. Si la temperatura introducida es inferior al cero absoluto, debe devolver un error explicativo. En caso contrario, debe sumar 273.15 y devolver el valor envuelto en el Ok.

<details>
<summary>Ver solución</summary>

```rust
fn celsius_a_kelvin(celsius: f64) -> Result<f64, String> {
    if celsius < -273.15 {
        Err(String::from("Error: La temperatura está por debajo del cero absoluto (–273.15 °C)."))
    } else {
        Ok(celsius + 273.15)
    }
}

fn main() {
    let temperaturas = vec![25.0, -300.0, 0.0];

    for t in temperaturas {
        match celsius_a_kelvin(t) {
            Ok(k) => println!("{:.2} °C equivalen a {:.2} K", t, k),
            Err(mensaje_error) => println!("{}", mensaje_error),
        }
    }
}
```

**Explicación**

- **Diferencia con Option:** Aquí no usamos `Option` porque si algo falla, queremos explicar por qué ha fallado. La variante `Err` transporta un String con el motivo exacto del fallo físico.

- **Manejo explícito:** Al procesar el vector con un match, el programa maneja con gracia el valor -300.0 imprimiendo la advertencia en lugar de romperse.

</details>

---

## Ejercicio 14: Copia de Seguridad de Archivos (Manejo del Sistema de Archivos y del operador `?`)

**Enunciado:** Desarrolla una función llamada `respaldar_archivo() -> std::io::Result<()>` que intente leer el contenido de un archivo llamado `notas.txt` y escribirlo íntegramente en un archivo nuevo llamado `notas_bak.txt.` Utiliza el operador `?` para propagar los errores de lectura y escritura.

<details>
<summary>Ver solución</summary>

```rust
use std::fs;

fn respaldar_archivo() -> Result<(), std::io::Error> {
    // 1. Intentamos leer el archivo origen
    let contenido = fs::read_to_string("notas.txt")?;

    // 2. Intentamos escribir en el archivo destino
    fs::write("notas_bak.txt", contenido)?;

    // 3. Si todo va bien, devolvemos la unidad que no es más
    // que una tupla vacía envuelta en Ok
    Ok(())
}

fn main() {
    // Para probar el código, primero creamos un notas.txt simulado
    let _ = fs::write("notas.txt", "Contenido importante de clase.");

    match respaldar_archivo() {
        Ok(_) => println!("¡Copia de seguridad realizada con éxito!"),
        Err(e) => println!("Error crítico durante el respaldo: {}", e),
    }
}
```

**Explicación**

**El poder de `?`:** El operador `?` limpia el código. Sin `?`, necesitaríamos dos bloques `match` anidados (uno para leer y otro para escribir en el fichero), lo que haría el código muy farragoso. Con el operador `?` y el tipo adecuado en el `Result` `std::io::Error`, cualquiera de los dos errores que se produzcan se propagan al main y se tratan allí con un solo match.

**El tipo de retorno `()`:** El "tipo unidad" `()` dentro de `Result<(), Error>`, se utiliza para indicar que todo ha ido bien y no porque se necesite devolver un valor matemático.

</details>

---

## Ejercicio 15: Calculadora Parser Robusta (Manejo de strings y entradas numéricas)

**Enunciado:** Diseña un programa que reciba una cadena de texto que representa una suma simple (por ejemplo, "15+23"). El programa debe extraer ambos números, convertirlos a enteros (i32), sumarlos y mostrar el resultado. Si la cadena no tiene el formato correcto o no contiene números válidos, debe interceptar el error sin colapsar.

<details>
<summary>Ver solución</summary>

```rust
fn sumar_cadena(operacion: &str) -> Result<i32, String> {
    // Dividimos la cadena usando el carácter '+' como separador
    let partes: Vec<&str> = operacion.split('+').collect();

    if partes.len() != 2 {
        return Err(String::from("Formato inválido. Debe ser: número + número"));
    }

    // Intentamos parsear ambos operandos eliminando espacios en blanco adicionales
    let num1: i32 = partes[0].trim().parse()
        .map_err(|_| String::from("El primer operando no es un número válido."))?;
        
    let num2: i32 = partes[1].trim().parse()
        .map_err(|_| String::from("El segundo operando no es un número válido."))?;

    Ok(num1 + num2)
}

fn main() {
    let pruebas = vec!["15+23", " 8 + 12 ", "10+tres", "45-5"];

    for p in pruebas {
        match sumar_cadena(p) {
            Ok(resultado) => println!("Operación '{}' = {}", p, resultado),
            Err(e) => println!("Error en '{}': {}", p, e),
        }
    }
}
```

**Explicación**

- **Robustez en Parsing:** El uso de `.trim()` limpia los datos de entrada de los usuarios (quitando espacios no deseados).

- El método `.map_err()` (Opcional/Avanzado): Permite transformar el error técnico que da `.parse()` (un `ParseIntError`) en un mensaje de texto personalizado y entendible por cualquier usuario antes de usar el operador `?`.

*Aclaramos esto último*.

La función `.parse()` intenta convertir el texto en un número i32. Esto devuelve un `Result`: 

- Si tiene éxito: Devuelve Ok(numero).
- Si falla: Devuelve Err(ParseIntError) (por ejemplo, si el texto era `"`hola`"` en lugar de `"`23`"` o similar).
- ParseIntError es lo que hemos llamado antes un error técnico.

Al aplicar `.map_err(...)`

```rust
let num1: i32 = partes[0].trim().parse()
  .map_err(|_| String::from("El primer operando no es un número válido."))?;
```

El error técnico es sustituido por el String que vemos a la derecha y si el operador ? actúa porque el Result dio error, lo que se transmite al main es el String, no el error técnico.

</details>

---

## Ejercicio 16: Registro de Visitas con Fecha Simulada (Escritura persistente)

**Enunciado:** Crea un programa que pida al usuario su nombre por consola y lo guarde en un archivo llamado `visitas.txt`. Cada nombre debe guardarse en una línea nueva. El archivo no debe borrarse cada vez que se abre el programa; los nuevos nombres deben añadirse al final del documento (modo append).

<details>
<summary>Ver solución</summary>

```rust
use std::fs::OpenOptions;
use std::io::{self, Write};

fn registrar_usuario(nombre: &str) -> io::Result<()> {
    // Abrimos el archivo permitiendo la escritura y forzando el añadido al final (append)
    let mut archivo = OpenOptions::new()
        .write(true)
        .append(true)
        .create(true) // Si no existe, lo crea automáticamente
        .open("visitas.txt")?;

    // Escribimos el nombre seguido de un salto de línea
    writeln!(archivo, "Usuario: {}", nombre)?;
    Ok(())
}

fn main() {
    println!("Por favor, introduce tu nombre de estudiante:");
    
    let mut entrada = String::new();
    io::stdin().read_line(&mut entrada).expect("Error al leer de la consola");
    let nombre_limpio = entrada.trim();

    if nombre_limpio.is_empty() {
        println!("No has introducido ningún nombre.");
        return;
    }

    match registrar_usuario(nombre_limpio) {
        Ok(_) => println!("¡Tu visita ha sido registrada en 'visitas.txt'!"),
        Err(e) => println!("No se pudo acceder al registro: {}", e),
    }
}
```

**Explicación**

- **Diferencia** entre `File::create` y `OpenOptions`: Es crucial entender que `File::create` "machaca" (sobrescribe) el archivo desde cero. Para logs, agendas o bases de datos orientadas a registros, se necesita usar `OpenOptions` con la propiedad `.append(true)`.

- Hemos usado el patrón constructor (`Builder Pattern`) de `OpenOptions` para configurar el acceso al archivo:

 - `.write(true)` -> Habilita permisos de escritura.
 - `.append(true)` -> Posiciona el puntero al final del archivo para no sobrescribir lo existente.
 - `.create(true)` -> Si el archivo 'visitas.txt' no existe, el sistema operativo lo creará automáticamente.

- **Interactividad básica:** Conecta los conceptos del sistema de archivos con la entrada estándar (stdin).

</details>

---

**Ejercicio**

<details>
<summary>Ver solución</summary>



</details>

---

**Ejercicio**

<details>
<summary>Ver solución</summary>



</details>

---

**Ejercicio**

<details>
<summary>Ver solución</summary>



</details>

---

**Ejercicio**

<details>
<summary>Ver solución</summary>



</details>

---

**Ejercicio**

<details>
<summary>Ver solución</summary>



</details>

---