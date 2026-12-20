# Visibilidad y encapsulación

Diseñar una buena arquitectura consiste en ocultar los detalles internos complejos y exponer únicamente una interfaz limpia y segura. Rust permite controlar la visibilidad con una precisión quirúrgica.

## Modificadores de visibilidad

Más allá de `pub` (público para todo el mundo) y privado (solo visible dentro del módulo actual y sus hijos), Rust ofrece modificadores intermedios:

* **`pub`:** Accesible desde cualquier parte del proyecto y desde *crates* externos que usen tu librería.
* **`pub(crate)`:** Público **en cualquier archivo dentro de tu propio proyecto**, pero completamente invisible para usuarios externos. Es ideal para funciones auxiliares internas compartidas entre tus módulos.
* **`pub(super)`:** Visible únicamente para el módulo padre inmediato.
* **`pub(in ruta::del::modulo)`:** Visible solo dentro de un módulo ancestro específico.

```rust
mod motor_red {
    // Visible en todo el proyecto, pero oculto si esto fuera una librería externa
    pub(crate) struct BufferInterno {
        datos: Vec<u8>,
    }

    impl BufferInterno {
        pub(crate) fn nuevo() -> Self {
            Self { datos: Vec::with_capacity(1024) }
        }
    }
}

fn main() {
    let _buf = motor_red::BufferInterno::nuevo();
}
```

## Re-exportaciones limpias con `pub use`

Imagina que tienes una estructura interna muy organizada pero con rutas largas, como `crate::protocolos::transporte::tcp::ClienteTcp`. Obligar al usuario de tu módulo a escribir toda esa ruta es incómodo.

Con **`pub use`**, puedes importar un elemento y **re-exportarlo directamente desde la raíz** de tu módulo como si estuviera definido allí:

```rust
mod protocolos {
    mod interno {
        pub struct ClienteTcp {
            pub puerto: u16,
        }
    }

    // Re-exportamos ClienteTcp para que sea accesible directamente como `protocolos::ClienteTcp`
    pub use self::interno::ClienteTcp;
}

fn main() {
    // No necesitamos conocer la existencia del módulo `interno`
    let cliente = protocolos::ClienteTcp { puerto: 8080 };
    println!("Cliente en puerto {}", cliente.puerto);
}
```

