# Más allá de `unwrap()` y `expect()`

Durante el Nivel Básico usamos `.unwrap()` y `.expect()` en varios ejemplos para mantener el código corto. Sin embargo, en aplicaciones reales **abusar de ellos es equivalente a plantar bombas de relojería** en tu programa: si llega un `None` o un `Err`, el hilo actual entra en `panic!` y se detiene abruptamente.

## ¿Cuándo SÍ es aceptable usar `unwrap()` o `expect()`?

Aunque debemos evitarlos como regla general, existen tres escenarios profesionales donde su uso es totalmente correcto:

1. **Prototipos rápidos y pruebas (`#[test]`):** En los tests unitarios queremos que el test falle con un `panic!` si algo sale mal.
2. **Garantía lógica demostrada:** Cuando sabes con certeza matemática que un `Err` o `None` es imposible, pero el compilador no puede deducirlo por sí solo. En estos casos, **usa siempre `.expect()`** explicando el motivo.
3. **Configuración crítica al arrancar:** Si un servidor necesita leer un certificado obligatorio al iniciar y sin él no puede operar, fallar rápido al arranque con `.expect()` es razonable.

```rust
use std::net::IpAddr;

fn main() {
    // ✅ Correcto: "127.0.0.1" es una IP válida garantizada por nosotros.
    // Usamos .expect() para documentar por qué nunca debería fallar.
    let localhost: IpAddr = "127.0.0.1"
        .parse()
        .expect("La dirección IP de localhost siempre debe ser válida");

    println!("Servidor vinculado a: {}", localhost);
}
```

## Alternativas seguras para valores por defecto

En lugar de provocar un pánico cuando falta un dato, suele ser mucho mejor proporcionar un valor alternativo de forma controlada:

```rust
fn obtener_puerto_config(entrada: Option<&str>) -> u16 {
    // Si es None o falla el parseo, devolvemos 8080 de forma segura
    entrada
        .and_then(|texto| texto.parse::<u16>().ok())
        .unwrap_or(8080)
}

fn main() {
    println!("Puerto 1: {}", obtener_puerto_config(Some("9000"))); // 9000
    println!("Puerto 2: {}", obtener_puerto_config(Some("abc")));  // 8080
    println!("Puerto 3: {}", obtener_puerto_config(None));         // 8080
}
```

**Explicación paso a paso**

Cuando encadenamos métodos sobre un `Option` o un `Result`, Rust nos permite procesar el dato como en una cadena de montaje sin necesidad de escribir varios `match` anidados. Veamos qué ocurre en cada eslabón:

1. **¿De dónde sale `|texto|` en `.and_then(|texto| ...)`?**
   `entrada` es una caja de tipo `Option<&str>`. El método `.and_then` abre esa caja por nosotros:
   * Si `entrada` es `Some("9000")`, extrae la cadena `"9000"` (de tipo `&str`) y se la entrega al *closure* en el parámetro `texto`.
   * Si `entrada` es `None`, ni siquiera ejecuta el *closure*: se salta este paso y pasa directamente un `None` al final de la cadena.

2. **Por dentro del *closure*: `texto.parse::<u16>().ok()`**
   * `texto.parse::<u16>()` intenta convertir el texto en un entero `u16` y devuelve un `Result<u16, ParseIntError>` (no un `Option`).
   * `.ok()` actúa sobre ese `Result` y lo transforma en un `Option<u16>`: si el parseo fue bien (`Ok(n)`), entrega `Some(n)`; si falló (`Err(_)`), descarta el detalle del error y entrega `None`.

3. **¿Por qué `.and_then()` y no `.map()`?**
   Como el *closure* ya devuelve un `Option<u16>` (gracias a `.ok()`), si hubiéramos usado `.map()`, Rust habría metido ese resultado dentro de otra caja más, devolviendo un tipo anidado (`Option<Option<u16>>`). Al usar `.and_then()`, Rust «aplana» los dos niveles y deja un único `Option<u16>` limpio.

4. **El remate con `.unwrap_or(8080)`**
   Recibe el `Option<u16>` resultante de toda la cadena: si contiene un número (`Some(n)`), lo extrae y lo devuelve como resultado de la función; si en cualquiera de los pasos anteriores se produjo un `None` (ya sea porque `entrada` venía vacía o porque el texto no era un número válido), devuelve el valor por defecto `8080`.

**Éste es el equivalente en `match` del código anterior**

```rust
fn obtener_puerto_config(entrada: Option<&str>) -> u16 {
    match entrada {
        Some(texto) => match texto.parse::<u16>() {
            Ok(puerto) => puerto,
            Err(_) => 8080, // Falló el parseo -> valor por defecto
        },
        None => 8080, // Venía vacío -> valor por defecto
    }
}

fn main() {
    println!("Puerto 1: {}", obtener_puerto_config(Some("9000"))); // 9000
    println!("Puerto 2: {}", obtener_puerto_config(Some("abc")));  // 8080
    println!("Puerto 3: {}", obtener_puerto_config(None));         // 8080
}
```

**Comparativa rápida**

-  Con match: Es muy explícito y fácil de leer al principio, pero obliga a anidar dos niveles y repetir el valor por defecto 8080 en dos ramas distintas.
-  Con .and_then(...).ok().unwrap_or(8080): Aplana la lógica en una sola tubería lineal de arriba abajo y centraliza el valor por defecto 8080 en un único lugar al final.
