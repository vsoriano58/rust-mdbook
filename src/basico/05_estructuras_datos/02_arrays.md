# Arrays

Un **array** permite almacenar múltiples valores `del mismo tipo` de forma contigua en memoria. Al igual que las tuplas, los arrays en Rust tienen una **longitud estrictamente fija** conocida en tiempo de compilación y viven en el **Stack**.

Insistimos en que todos los elementos del array deben ser del mismo tipo.

Se escriben entre corchetes `[ ]`:

```rust
fn main() {
    // Inferencia automática: [i32; 5]
    let numeros = [1.5, 4.2, 0.9, 7.1];

    // Anotación explícita: [tipo; longitud]
    let dias_semana: [&str; 7] = [
        "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"
    ];

    // Inicializar un array de 4 elementos todos con el valor 0
    let buffer = [0_u8; 4];

    println!("Primer día: {}", dias_semana[0]);
    println!("Último número: {:?}", numeros[3]);
    println!("Buffer inicializado: {:?}", buffer);
}
```

## Protección contra accesos fuera de límites

En lenguajes como C, intentar leer una posición que no existe en un array lee memoria basura o provoca fallos silenciosos de seguridad. 

**Rust protege cada acceso por índice.** Si intentas acceder a un índice mayor o igual que la longitud del array, Rust detiene el programa de inmediato de forma controlada (*panic*) antes de permitir que acceda a memoria inválida:

```rust,should_panic
fn main() {
    let datos = [1, 2, 3];

    // ⬇️❌ Error en tiempo de ejecución (panic): index out of bounds
    // El array tiene longitud 3 (índices 0, 1 y 2)
    println!("Elemento inexistente: {}", datos[3]);
}
```

> **¿Cuándo usar un Array?** Úsalos cuando sepas con total seguridad que el número de elementos nunca va a cambiar (por ejemplo, los meses del año, una dirección IPv4 de 4 bytes `[u8; 4]` o una matriz matemática fija). Si necesitas añadir o quitar elementos, usa un **Vector**.

