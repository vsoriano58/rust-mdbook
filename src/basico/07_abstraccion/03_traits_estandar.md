# Traits estándar imprescindibles

La biblioteca estándar de Rust incluye decenas de traits listos para usar. Además, para muchos de ellos el compilador puede escribir el código por ti automáticamente si añades el atributo **`#[derive(...)]`** encima de tu `struct` o `enum`.

Estos son los cuatro traits estándar que usarás en casi todos tus proyectos:

## 1. `Debug` (Impresión para depuración)

Por defecto, Rust no sabe cómo imprimir una `struct` personalizada en consola. Si añades `#[derive(Debug)]`, podrás imprimirla usando el especificador **`{:?}`** (o **`{:#?}`** para formato multilínea elegante).

## 2. `PartialEq` (Comparación de igualdad `==` y `!=`)

Permite comparar dos instancias de tu estructura usando `==` y `!=`. Al derivarlo con `#[derive(PartialEq)]`, Rust compara automáticamente campo por campo.

## 3. `Default` (Valores por defecto)

Permite crear una instancia con valores iniciales estándar (como `0` para números, `false` para booleanos o texto vacío para `String`) llamando a `MiTipo::default()`.

```rust
// Derivamos automáticamente Debug, PartialEq y Default
#[derive(Debug, PartialEq, Default)]
struct ConfiguracionRed {
    puerto: u16,
    reintentos: u8,
    tls_activo: bool,
}

fn main() {
    let config_defecto = ConfiguracionRed::default();
    let config_manual = ConfiguracionRed {
        puerto: 0,
        reintentos: 0,
        tls_activo: false,
    };

    // Gracias a `Debug` podemos usar {:?}
    println!("Configuración: {:?}", config_defecto);

    // Gracias a `PartialEq` podemos usar ==
    if config_defecto == config_manual {
        println!("Ambas configuraciones son idénticas.");
    }
}
```

## 4. `Display` (Formato amigable para el usuario final)

Mientras que `Debug` (`{:?}`) está pensado para programadores, **`std::fmt::Display`** está pensado para mostrar texto limpio al usuario final usando llaves normales **`{}`**. Este trait **no se puede derivar**, debe implementarse a mano:

```rust
use std::fmt;

struct Punto {
    x: i32,
    y: i32,
}

impl fmt::Display for Punto {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        write!(f, "Coordenada({}, {})", self.x, self.y)
    }
}

fn main() {
    let p = Punto { x: 12, y: -4 };
    println!("Posición actual: {}", p); // Usa Display automáticamente
}
```

