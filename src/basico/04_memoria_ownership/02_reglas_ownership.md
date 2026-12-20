# Las reglas del Ownership

El **Ownership** (propiedad) es el sistema que utiliza Rust para saber en todo momento quién es el responsable de limpiar cada dato de la memoria. Se resume en **tres reglas fundamentales**:

1. **Cada valor en Rust tiene un único propietario (*owner*).**
2. **Solo puede haber un propietario a la vez.**
3. **Cuando el propietario sale de su ámbito (*scope*), el valor se elimina automáticamente de la memoria.**

## El ámbito (*Scope*) y la liberación automática

Un ámbito es simplemente el bloque de código delimitado por llaves `{ ... }` donde una variable es válida apartir de su declaración.

Para ver cómo funciona la tercera regla, usaremos el tipo `String`, que guarda texto dinámico en el **Heap** (a diferencia de los literales de texto `"hola"` que son fijos):

```rust
fn main() {
    {
        // 'mensaje' entra en el ámbito: Rust reserva memoria en el Heap
        let mensaje = String::from("Hola, Rust");
        println!("{}", mensaje);
        
    } // <--- Aquí termina el ámbito de 'mensaje'.
      // Rust llama automáticamente a la función interna `drop`
      // y libera la memoria del Heap al instante.

    // ❌ Si intentáramos usar 'mensaje' aquí, no compilaría porque ya no existe.
}
```

No hay `free()`, no hay `delete` y no hay recolector de basura esperando en segundo plano. En cuanto se cierra la llave `}`, la memoria se libera de forma determinista y segura.

