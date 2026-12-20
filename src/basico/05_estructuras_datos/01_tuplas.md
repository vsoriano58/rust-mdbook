# Tuplas

Una **tupla** permite agrupar varios valores de **distintos tipos** en una sola entidad compuesta. Tienen una longitud fija: una vez declaradas, no pueden crecer ni encogerse.

Se escriben separando los valores por comas dentro de paréntesis `( )`:

```rust
fn main() {
    // Declaración con anotación explícita de tipos
    let usuario: (&str, u8, bool) = ("Halcón68", 55, true);

    // También podemos dejar que Rust infiera los tipos
    let coordenadas = (40.4168, -3.7038);

    println!("Coordenadas: ({}, {})", coordenadas.0, coordenadas.1);
}
```

## Cómo extraer datos de una tupla

Existen dos formas principales de acceder a los elementos individuales de una tupla:

1. **Desestructuración (*Destructuring*):** Rompe la tupla en variables individuales mediante coincidencia de patrones. Es la forma más limpia y habitual.
2. **Acceso por índice con punto (`.`):** Usando `.0`, `.1`, `.2`, etc. (los índices siempre empiezan en `0`).

```rust
fn main() {
    let paquete_red = ("192.168.1.10", 8080, "TCP");

    // 1. Desestructuración
    let (ip, puerto, protocolo) = paquete_red;
    println!("Conectando a {}:{} vía {}", ip, puerto, protocolo);

    // 2. Acceso directo por índice
    println!("Solo el puerto: {}", paquete_red.1);
}
```

## La tupla vacía: el tipo unidad `()`

Una tupla sin ningún valor `()` se llama **tipo unidad** (*unit type*). Representa un valor vacío o la ausencia de un dato significativo. Es el tipo que devuelven implícitamente todas las funciones que no especifican un valor de retorno con `->`.

> **Nota sobre memoria:** Una tupla vive completamente en el **Stack** y también implementa el trait **`Copy`** siempre que todos los elementos que contiene sean `Copy`.

