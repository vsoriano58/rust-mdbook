# El Borrow Checker bajo el capó (NLL y Polonius)

*Cómo evolucionó Rust desde los ámbitos léxicos antiguos hasta los *Non-Lexical Lifetimes actuales usando grafos de flujo de control.*

En los primeros niveles del libro aprendimos las reglas de oro de las referencias en Rust: puedes tener múltiples referencias inmutables (`&T`) o una única referencia mutable (`&mut T`), pero nunca ambas al mismo tiempo. También vimos que el *Borrow Checker* actúa como un guardián implacable en tiempo de compilación que nos salva de errores de memoria como los punteros colgantes (*dangling pointers*) o las condiciones de carrera (*data races*).

En este monográfico levantaremos el capó de `rustc` para descubrir **cómo calcula realmente el compilador la vida de una referencia**, cómo evolucionó desde los rígidos ámbitos léxicos hasta los **NLL (*Non-Lexical Lifetimes*)**, y por qué el equipo de Rust está desarrollando un motor completamente nuevo llamado **Polonius** para resolver los casos límite más complejos.

---

## El punto de partida: ¿Dónde vive el Borrow Checker?

Cuando pulsas `cargo build`, tu código pasa por varias representaciones intermedias antes de convertirse en código máquina:

```text
Código fuente (.rs) ──▶ AST ──▶ HIR ──▶ MIR ──▶ LLVM IR ──▶ Binario
                                         ▲
                                         │
                             Aquí actúa el Borrow Checker
```

El *Borrow Checker* no analiza directamente tu código fuente con llaves `{ ... }`, sino el **MIR (*Mid-level Intermediate Representation*)**. El MIR descompone tu programa en un **Grafo de Flujo de Control (CFG)**: una red de bloques básicos conectados por saltos condicionales, bucles y retornos. Analizar el código como un grafo permite al compilador rastrear exactamente por qué caminos puede viajar una referencia y en qué punto exacto deja de utilizarse.

---

## Del ámbito léxico a los Non-Lexical Lifetimes (NLL)

### El problema histórico: tiempos de vida léxicos
En las primeras versiones de Rust (anteriores a la edición 2018), el tiempo de vida (*lifetime*) de una referencia estaba atado rígidamente al bloque léxico (las llaves `{ ... }`) donde se declaraba la variable. Si creabas una referencia en la línea 2 de una función, el compilador asumía que seguía viva hasta la llave de cierre `}` en la línea 50, aunque no volvieras a tocarla jamás.

Observa este ejemplo clásico:

```rust,ignore
fn main() {
    let mut datos = vec![10, 20, 30];

    let primera = &datos; // ──▶ Comienza el préstamo inmutable
    println!("Primer elemento: {}", primera);
    // ──▶ Aquí 'primera' se usa por ÚLTIMA VEZ

    // Con ámbitos léxicos antiguos, esto daba ERROR porque 'primera' seguía
    // "viva" artificialmente hasta la llave de cierre de main().
    datos.push(40); // ──▶ Préstamo mutable: ¡Hoy compila sin problemas!

    println!("Vector actualizado: {:?}", datos);
}
```

### La solución: NLL (*Non-Lexical Lifetimes*)
Con la llegada de **NLL**, el compilador dejó de mirar las llaves `{ }` para fijarse en el **uso real dentro del Grafo de Flujo de Control**.

Para el Borrow Checker actual, un *lifetime* es simplemente **el conjunto de puntos (instrucciones) en el CFG donde una referencia está activa**:
1. El préstamo nace cuando se crea la referencia (`&datos`).
2. Se mantiene vivo a lo largo de las aristas del grafo mientras exista algún camino futuro que vuelva a leer esa variable.
3. **Muere inmediatamente después de su último uso** (`println!`), liberando el acceso a `datos` mucho antes de que termine la función.

---

## El límite de NLL: El "Problema #3" (Préstamos condicionales)

Aunque NLL resolvió el 95 % de los falsos positivos de la vida real, su algoritmo sigue basándose en regiones continuas del grafo de control. Esto provoca que rechace código completamente seguro cuando una función **devuelve una referencia dentro de una rama condicional** y, si no entra en esa rama, modifica el dato.

Este caso es tan famoso en la comunidad de Rust que tiene nombre propio: **el Problema #3 del RFC de NLL**. Pruébalo en un proyecto nuevo; verás que hoy en día todavía falla al compilar:

```rust,ignore
use std::collections::HashMap;

fn obtener_o_insertar<'a>(
    mapa: &'a mut HashMap<String, String>,
    clave: &str,
) -> &'a String {
    // 1. Tomamos un préstamo sobre `mapa` que vive tanto como `'a` (el retorno)
    if let Some(valor) = mapa.get(clave) {
        return valor; // ──▶ Si entra aquí, el préstamo sale de la función
    }

    // 2. Si llegamos aquí, el `if` NO se cumplió: `valor` ya no existe.
    // Sin embargo, NLL ve que el préstamo de `mapa.get()` tenía duración `'a`
    // y bloquea `mapa` durante TODA la función.
    mapa.insert(clave.to_string(), String::from("valor por defecto"));
    mapa.get(clave).unwrap()
}
```

### ¿Por qué rechaza NLL este código seguro?
Como `valor` se devuelve con el tiempo de vida `'a` (que sobrevive a la propia función), NLL extiende la región de ese préstamo por todo el bloque restante de la función, sin darse cuenta de que en la rama `else` (cuando `get` devuelve `None`) esa referencia ni siquiera llegó a nacer.

*(Nota práctica: hoy en día, en Rust estable, este patrón se resuelve usando la API idiomática `mapa.entry(clave.to_string()).or_insert_with(...)`).*

---

## El futuro: Polonius y el análisis basado en origen

Para superar las limitaciones estructurales de NLL, el equipo del compilador de Rust diseñó **Polonius**: un nuevo motor de análisis de préstamos que cambia por completo la pregunta que se hace el compilador.

* **NLL pregunta:** *"¿En qué zonas (líneas/bloques) del programa es válida esta referencia?"* (Análisis basado en regiones).
* **Polonius pregunta:** *"¿De dónde proviene exactamente este préstamo y hacia dónde fluye cada copia de ese puntero?"* (Análisis basado en **orígenes** o *origins*).

### ¿Cómo funciona Polonius por dentro?
Polonius modela el código MIR como una base de datos de hechos lógicos y aplica reglas escritas en **Datalog** (un lenguaje de programación lógica declarativa) para deducir si existe algún conflicto:

1. **Rastreo de orígenes:** Cada préstamo recibe un identificador único (`Origin`). Si una variable apunta a `x`, lleva consigo la etiqueta de origen `O1`.
2. **Propagación por flujo de datos:** Polonius sigue el rastro de cada `Origin` instrucción por instrucción.
3. **Detección exacta en cada punto:** En la línea donde intentas mutar `mapa`, Polonius comprueba si algún `Origin` activo que apunte a `mapa` sigue siendo accesible en el futuro *por ese camino concreto*. En el ejemplo del `HashMap`, al tomar la rama donde `get()` devolvió `None`, el origen `O1` desaparece por completo de esa ruta, por lo que **Polonius acepta el código sin errores**.

---

## Experimentando con el MIR y Polonius en tu máquina

Puedes inspeccionar tú mismo tanto el grafo MIR que genera `rustc` como el comportamiento de Polonius utilizando las herramientas oficiales de Rust.

### Ver el código MIR de tu programa
En cualquier proyecto Cargo (con Rust estable), puedes pedirle al compilador que vuelque el archivo `.mir` en `target/debug/deps/` ejecutando:

```bash
cargo rustc -- --emit=mir
```

### Probar Polonius hoy mismo (con *Nightly*)
Polonius se encuentra en fase avanzada de integración dentro del compilador (`-Zpolonius`). Si tienes instalada la cadena de herramientas *nightly* mediante `rustup`, puedes compilar el ejemplo del `HashMap` anterior activando Polonius:

```bash
RUSTFLAGS="-Zpolonius" cargo +nightly check
```

Comprobarás que, con este flag activado, el código que antes rechazaba el compilador pasa la verificación limpia y sin advertencias.

---

## Conclusiones

* **El Borrow Checker opera sobre el MIR:** No evalúa texto ni llaves, sino caminos de ejecución reales dentro de un Grafo de Flujo de Control (CFG).
* **NLL liberó al programador de las llaves:** Gracias a los *Non-Lexical Lifetimes*, los préstamos expiran exactamente en la última instrucción donde se leen.
* **Polonius aporta precisión total:** Al sustituir las regiones estáticas por un seguimiento lógico de orígenes (*origins*), elimina los últimos falsos positivos en retornos condicionales y allana el camino para futuras mejoras de ergonomía en Rust.

