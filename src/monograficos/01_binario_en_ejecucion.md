# Anatomía de un Binario en Ejecución

Cuando empezamos a programar en Rust, es fácil acostumbrarse a la sintaxis, a declarar variables con `let` y a confiar ciegamente en herramientas como `println!` para ver los resultados en pantalla. Sin embargo, Rust no es un lenguaje que viva en las nubes de la abstracción. Su verdadera magia reside en cómo traduce cada línea de código en un control absoluto, eficiente y seguro del hardware sin necesidad de un recolector de basura.

Si eres de los que no se conforma con que las cosas simplemente "funcionen" y quieres entender qué ocurre exactamente dentro de tu ordenador cuando el sistema operativo arranca tu programa, estás en el lugar correcto. En este monográfico vamos a coger un trozo de código sencillo, lo abriremos en canal y mapearemos detalladamente cómo se construye su binario y cómo se distribuyen sus variables a lo largo de las distintas regiones de la memoria RAM.

## Generación y carga en memoria de un binario de Rust

El **binario** es la estructura de información que se genera en la memoria del ordenador cuando el sistema operativo carga el resultado —también llamado fichero ejecutable— del proceso de compilación y enlazado de un código fuente. 

Esta estructura está compuesta por varias zonas con distintos permisos de **lectura, escritura y ejecución**:

1. **El compilador (`rustc`):** Traduce tu código fuente en Rust a código máquina intermedio llamado código objeto (archivos `.o`).
2. **El enlazador (*Linker*):** Toma esos archivos objeto junto con la biblioteca estándar y construye la estructura final del ejecutable con sus secciones etiquetadas (`.text`, `.rodata`, `.data`, `.bss`) para que el sistema operativo pueda cargarlo en RAM.

## Naturaleza de los datos

Para cimentar este viaje de bajo nivel, debemos definir primero qué es un dato en la intimidad del hardware. En computación, las variables son las representantes de los datos en nuestro código, pero en la memoria real, la información se manifiesta bajo dos naturalezas completamente distintas según su complejidad:

* **Tipos básicos o directos:** Son aquellos datos de tamaño fijo y predecible en tiempo de compilación que se caracterizan exclusivamente por su valor útil y la dirección donde residen. Al ser compactos y ligeros, se almacenan íntegramente en la **Pila (*Stack*)**, permitiendo que la CPU opere con ellos a velocidad nativa.
* **Tipos complejos o estructurados:** Son aquellos datos dinámicos cuya información útil no cabe en un hueco fijo al compilar, sino que requiere delegarse a una zona de almacenamiento flexible llamada **Montón (*Heap*)**. Para gobernarlos, la variable se divide en dos partes: mientras el contenido real respira en el *Heap*, la *Pila* custodia un conjunto de descriptores (metadatos) que actúan como su "mando a distancia", asociando la dirección de inicio en memoria, su longitud actual y su capacidad máxima permitida.

### Listado del programa de ejemplo

Para demostrar cómo se comporta cada variable y qué lugar ocupa en este mapa, utilizaremos el siguiente programa como caso de estudio:

```rust
fn sumar(a: i32, b: i32, c: i32) -> i32 {
    a + b + c
}

// Vive en .rodata o se incrusta directamente en las instrucciones (.text)
const CONTADOR: i32 = 1;

// Tiene una dirección fija y única en la zona de datos (.data)
static DELTA: i32 = 5;

fn main() {
    // Viven localmente en la Pila (Stack)
    let acum = 100;
    let resultado = sumar(CONTADOR, DELTA, acum);

    // 'res' está en la Pila, pero apunta a un texto fijo en .rodata
    let res: &str = "Resultado";

    // 'texto_dinamico' está en la Pila, pero sus datos ("Hola") se alojan en el Heap
    let texto_dinamico: String = String::from("Hola");

    println!("{} - {}: {}", texto_dinamico, res, resultado);
}
```

### El Mapa de la Memoria en Tiempo de Ejecución

Cuando el sistema operativo ejecuta este binario ya compilado y enlazado, la memoria RAM asignada al proceso se organiza exactamente así:

```text
=======================================================================
 1. ZONA DE CÓDIGO (.text)  [Permisos: Solo Lectura y Ejecución]
-----------------------------------------------------------------------
 [ Instrucciones CPU de fn main() ]
   └── Embebe el valor de 'CONTADOR' (1) directamente en la instrucción.
 [ Instrucciones CPU de fn sumar() ]
=======================================================================

=======================================================================
 2. DATOS DE SOLO LECTURA (.rodata)  [Permisos: Solo Lectura]
-----------------------------------------------------------------------
 [ Dirección: 0x40020 ] ──> "Resultado" ◄───────────────────────┐
 [ Dirección: 0x40030 ] ──> "{} - {}: {}" (Plantilla println!)  │
=======================================================================
                                                                │
=======================================================================
 3. DATOS ESTÁTICOS (.data)  [Permisos: Lectura y Escritura]    │
-----------------------------------------------------------------------
 [ Dirección: 0x60010 ] ──> DELTA: i32 = 5                      │
=======================================================================
                                                                │
=======================================================================
 4. PILA (Stack) - Crece hacia abajo 🔽                         │
-----------------------------------------------------------------------
 MARCO DE MAIN:                                                 │
 ├── acum: i32 = 100                                            │
 ├── resultado: i32 = 106                                       │
 ├── res: &str (Fat Pointer: 16 bytes en 64-bit)                │
 │    ├── Puntero a datos ──────────────────────────────────────┘
 │    └── Longitud = 9 bytes
 └── texto_dinamico: String (ocupa 24 bytes en el Stack: 8 + 8 + 8)
      ├── Puntero (8 bytes): 0x90050 ───────────────────────────┐
      ├── Capacidad (8 bytes): 4 (Espacio reservado en el Heap) │
      └── Longitud (8 bytes): 4 (bytes usados por "Hola")       │
=======================================================================
                                                                │
=======================================================================
 5. MONTÓN (Heap) - Crece hacia arriba 🔼                       │
-----------------------------------------------------------------------
 [ Dirección: 0x90050 ] ──> "Hola" ◄────────────────────────────┘
=======================================================================
```

> **Dialecto de Rust:** Observa la diferencia entre `res` (`&str`) y `texto_dinamico` (`String`). Ambos tienen sus metadatos en el Stack, pero `&str` solo apunta a `.rodata` (no posee el texto, solo lo observa), mientras que `String` es propietario de una reserva dinámica en el Heap.

### Las distintas zonas del binario en memoria

La estructura del binario en memoria se organiza mediante segmentos estrictamente separados por sus propósitos, ciclos de vida y permisos de seguridad del procesador:

* **`.text` (Código ejecutable):** Alberga las instrucciones en lenguaje máquina puras para la CPU. Por seguridad (protección *W^X: Write XOR Execute*), tiene permisos de **solo lectura y ejecución**, impidiendo que un atacante o un error modifique instrucciones mientras el programa corre.
* **`.rodata` (*Read-Only Data*):** Almacena constantes globales complejas y todos los literales de texto escritos entre comillas en el código (`"Resultado"`). Cualquier intento de escribir en esta región provoca un fallo inmediato de segmentación (*Segmentation Fault*) por parte del sistema operativo.
* **`.data` y `.bss` (Datos estáticos):** Guardan las variables globales declaradas con `static` que viven durante toda la ejecución del programa. `.data` contiene las variables inicializadas con un valor distinto de cero (`DELTA = 5`), mientras que `.bss` reserva espacio para variables inicializadas a cero sin ocupar espacio físico en el archivo del disco.
* **Pila (*Stack*):** Memoria ultrarrápida organizada en marcos (*Stack Frames*) por cada llamada a función. Cuando `main` llama a `sumar`, se apila un marco nuevo para `a`, `b` y `c`; cuando `sumar` termina, el puntero de pila retrocede y ese espacio queda libre al instante.
* **Montón (*Heap*):** Espacio amplio gestionado por el asignador de memoria (*allocator*, como `jemalloc` o el del sistema operativo) donde se reservan bloques dinámicos en tiempo de ejecución mediante llamadas al sistema.

## Análisis paso a paso: Entendiendo los conceptos clave

### Fijo frente a Volátil

Los segmentos `.text`, `.rodata` y `.data` tienen direcciones fijas determinadas al construir el ejecutable y permanecen inalterables en RAM desde que arranca el proceso hasta que termina. En cambio, el *Stack* y el *Heap* son regiones volátiles y elásticas que crecen y encogen continuamente conforme se invocan funciones y se reservan estructuras dinámicas.

### `const` frente a `static`

Aunque ambos representan valores globales, su representación física en el binario es completamente distinta:

* **`const CONTADOR: i32 = 1;` (Inlining):** Una constante no tiene una dirección de memoria propia garantizada. El compilador sustituye cada aparición de `CONTADOR` directamente por el número literal `1` incrustado dentro de las instrucciones de `.text`.
* **`static DELTA: i32 = 5;` (Dirección única):** Una variable estática sí ocupa una celda fija y única en el segmento `.data` (`0x60010`). Toda parte del programa que lea `DELTA` acude a esa misma dirección de memoria.

### Variables locales y control de flujo: `let` e `i32`

Las variables `acum` y `resultad`o son enteros de 32 bits (4 bytes cada uno). Viven directamente dentro del marco de main en el Stack. Al implementar el trait Copy, cuando se pasan como argumentos a sumar, el procesador copia sus 4 bytes en registros de la CPU o en el marco de sumar en apenas un ciclo de reloj.

### La gran dualidad del texto: &str frente a String

En el mapa de memoria queda al descubierto por qué Rust distingue estos dos tipos:

• `res`: `&str` (Puntero ancho o Fat Pointer): Ocupa 16 bytes en una arquitectura de 64 bits (8 bytes para la dirección 0x40020 en .rodata más 8 bytes para la longitud). No requiere reservar memoria en tiempo de ejecución ni liberarla después.
• `texto_dinamico`: `String`: Ocupa 24 bytes en el Stack (8 bytes para la dirección 0x90050 en el Heap + 8 bytes de capacidad + 8 bytes de longitud). Al ejecutarse `String::from("Hola")`, el programa solicita 4 bytes al `Heap` y copia ahí las letras.

### El ciclo de vida automático (Drop)

El momento más crítico ocurre cuando main() alcanza su llave de cierre `}`. Veamos cómo limpia Rust cada pieza sin intervención humana y sin recolector de basura:
1. `Destrucción de texto_dinamico (Drop)`: Antes de desmontar el marco del Stack, el compilador insertó automáticamente una llamada al método `drop()` sobre `texto_dinamico`. Esta función lee el puntero 0x90050 y devuelve esos 4 bytes al gestor del Heap.
2. Invalidación de `res`, `acum` y `resultado`: Al ser tipos triviales sin recursos en el Heap, no requieren código de limpieza. El procesador simplemente mueve el registro puntero de pila (Stack Pointer) hacia arriba, dando por sobrescribible todo el marco de main.
3. Liberación del proceso: Finalmente, el `sistema operativo` reclama las páginas de `.text`, .`rodata` y `.data` al cerrar el programa.

De esta forma, Rust garantiza cero fugas de memoria y cero pausas en ejecución, manteniendo una trazabilidad exacta desde la línea de código hasta el último byte de silicio.
