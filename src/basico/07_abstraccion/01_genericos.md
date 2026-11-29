# Tipos Genéricos

Imagina que necesitas una función que devuelva el primer elemento de un slice de números enteros (`&[i32]`) y otra que haga exactamente lo mismo para textos (`&[&str]`). Escribir dos funciones idénticas cambiando solo el tipo sería repetir código innecesariamente.

Los **Tipos Genéricos** permiten escribir funciones, estructuras y enumeraciones que trabajan con un tipo de dato abstracto (llamado por convención **`T`**, de *Type*) en lugar de un tipo concreto.

## Genéricos en Funciones

Para declarar un parámetro de tipo genérico, lo escribimos entre corchetes angulares `<T>` justo después del nombre de la función:

```rust
// Esta función acepta un slice de CUALQUIER tipo T y devuelve una referencia &T
fn obtener_primero<T>(lista: &[T]) -> Option<&T> {
    lista.first()
}

fn main() {
    let numeros = [1, 2, 3, 4, 5];
    let palabras = ["Rust", "TCP", "Slint"];

    println!("Primer número: {:?}", obtener_primero(&numeros));
    println!("Primera palabra: {:?}", obtener_primero(&palabras));
}
```

Ejectuta el programa con el icono ▶️ que tienes en la parte superior derecha del listado. Si quieres obtener los **valores útiles** tienes que desempaquetar los `Option`.

## Genéricos en Estructuras y Métodos

También puedes usar genéricos dentro de un `struct` o un `enum` (de hecho, `Option<T>` y `Result<T, E>` son enums genéricos que ya has estado usando):

```rust
// Un paquete de red que puede transportar cualquier tipo de carga útil (T)
struct Paquete<T> {
    origen: String,
    carga: T,
}

// Debemos declarar <T> después de `impl` para indicar que implementamos métodos genéricos
impl<T> Paquete<T> {
    fn ver_carga(&self) -> &T {
        &self.carga
    }
}

fn main() {
    let paquete_texto = Paquete {
        origen: String::from("192.168.1.1"),
        carga: "Hola servidor",
    };

    let paquete_numero = Paquete {
        origen: String::from("192.168.1.2"),
        carga: 404,
    };

    println!("Carga 1: {}", paquete_texto.ver_carga());
    println!("Carga 2: {}", paquete_numero.ver_carga());
}
```

## Rendimiento: *Monomorphization*

Quizá te preguntes si usar genéricos hace que el programa sea más lento en ejecución. **La respuesta es no.**

Durante la compilación, Rust realiza un proceso llamado **monomorfización** (*monomorphization*): inspecciona con qué tipos concretos estás llamando a tu código genérico y genera una versión compilada específica para cada uno (una para `&str` y otra para `i32`). El resultado es exactamente igual de rápido que si hubieras escrito cada función a mano.

