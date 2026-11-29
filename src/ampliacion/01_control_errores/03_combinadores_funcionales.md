# Combinadores funcionales en `Option` y `Result`

Escribir un bloque `match` cada vez que quieres transformar el valor interior de un `Option` o un `Result` puede volver el código muy verboso. Para evitarlo, ambos tipos ofrecen métodos funcionales llamados **combinadores** que permiten encadenar operaciones de forma declarativa.

## Combinadores más importantes

### 1. `.map()` — Transformar el valor exitoso
Si hay un valor (`Some` u `Ok`), aplica una función y devuelve el resultado envuelto. Si es `None` o `Err`, no hace nada y deja pasar el None o el Err intactos.

```rust
fn main() {
    // Con Option
    let numero: Option<i32> = Some(5);
    let doble: Option<i32> = numero.map(|n| n * 2); // Some(10)

    let vacio: Option<i32> = None;
    let sigue_vacio: Option<i32> = vacio.map(|n| n * 2); // None

    println!("{:?} | {:?}", doble, sigue_vacio);

    // Con Result
    let res: Result<i32, &str> = Ok(5);
    let triple: Result<i32, &str> = res.map(|n| n * 3);

    let res: Result<i32, &str> = Err("Error de cálculo");
    let sigue_error: Result<i32, &str> = res.map(|n| n * 3);

    println!("{:?} | {:?}", triple, sigue_error);
}
```

### 2. `.and_then()` — Encadenar operaciones que también pueden fallar
Si usaras `.map()` con una función que devuelve otro `Option` o `Result`, acabarías con un tipo anidado como `Option<Option<T>>`. El método **`.and_then()`** (conocido en otros lenguajes como *flatMap*) aplana el resultado automáticamente:

```rust
fn parsear_positivo(texto: &str) -> Option<u32> {
    texto.parse::<u32>().ok().and_then(|n| {
        if n > 0 { Some(n) } else { None }
    })
}

fn main() {
    println!("Valido: {:?}", parsear_positivo("42")); // Some(42)
    println!("Cero: {:?}", parsear_positivo("0"));    // None
    println!("Texto: {:?}", parsear_positivo("abc")); // None
}
```

#### Diferencias entre `.map()` y `.and_then()`

Analicemos el mismo código anterior pero con `.map()`

```rust
fn parsear_positivo(texto: &str) -> Option<u32> {
    texto.parse::<u32>().ok().map(|n| {
        if n > 0 { Some(n) } else { None }
    })
}

fn main() {
    println!("Valido: {:?}", parsear_positivo("42")); // Some(42)
    println!("Cero: {:?}", parsear_positivo("0"));    // None
    println!("Texto: {:?}", parsear_positivo("abc")); // None
}
```

El compilador da un error y especifica:

```
_^ expected `Option<u32>`, found `Option<Option<u32>>`
```

Se esperaba que la función `parsear_positivo()` devolviera un `Option<u32>`, pero devolvió un `Option<Option<u32>>`.

La justificación es la siguiente: El bloque `if n > 0 { Some(n) } else { None }` es idéntico en ambos, pero la acción que realiza cada método por fuera es diferente:

- `.map()` es literal al 100 %: desempaqueta el 42, deja que el código haga lo que sea, y siempre vuelve a poner su propio envoltorio Some(...) al salir. Por eso, si tu código dentro ya fabricó un Some(42), .map() le pone el suyo encima y acabas con Some(Some(42)).
- `.and_then()` desempaqueta y "aplana": recibe Some(42), lo desempaqueta y confía en que tu código fabrique el único envoltorio final (`Some(n)` o `None`). No añade ninguno por su cuenta, eliminando así ese doble empaquetamiento.


El efecto se refleja en esta tabla considerando que ambos métodos reciben Some(42):

| Método usado | 1. Saca el 42 | 2. El if devuelve... | 3. Acción del método | Resultado final | 
| :--- | :--- | :--- | :--- | :--- |
| .and_then(...) | n= 42 | Some(42) | Nada extra (entrega tal cual) | Some(42) |
| .map(...) | n=42 | Some(42) | Envuelve en Some(...) | Some(Some(42)) |

En resumen:
- .and_then() deja pasar el resultado tal cual salió de tus llaves `Some(n) o None`. No le añade nada encima.
- .map() siempre lo mete en un Option nuevo `Some(...)`, sin importar lo que saliera de tus llaves.
terminar.



### 3. `.ok_or()` y `.ok_or_else()` — Convertir `Option` en `Result`
Muy útil cuando buscas algo opcional y quieres transformarlo en un error descriptivo si no existe:

```rust
fn buscar_token(env_var: Option<&str>) -> Result<&str, &'static str> {
    // Si es None, se convierte en Err("Token de autenticación ausente")
    env_var.ok_or("Token de autenticación ausente")
}

fn main() {
    println!("{:?}", buscar_token(Some("xyz-123"))); // Ok("xyz-123")
    println!("{:?}", buscar_token(None));            // Err("Token de autenticación ausente")
}
```

### 4. `.unwrap_or_else()` — Valor por defecto calculado bajo demanda
A diferencia de `.unwrap_or(valor)` (que evalúa el argumento siempre, incluso si no hace falta), **`.unwrap_or_else(|| ...)`** recibe un *closure* que **solo se ejecuta si realmente ocurre un `None` o `Err`**, ahorrando cálculos o reservas de memoria innecesarias:

```rust
fn main() {
    let cache: Option<String> = Some(String::from("Dato en caché"));

    // El closure de respaldo NO se ejecuta porque `cache` es Some
    let dato = cache.unwrap_or_else(|| {
        println!("Calculando valor costoso...");
        String::from("Valor generado desde cero")
    });

    println!("Resultado: {}", dato);
}
```

