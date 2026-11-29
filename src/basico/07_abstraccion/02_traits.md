# Traits (Comportamiento compartido)

Un **Trait** (rasgo) define un conjunto de métodos que un tipo debe implementar para ofrecer un comportamiento determinado. Si vienes de otros lenguajes, son muy similares a las **interfaces**, aunque más potentes.

Los traits permiten decirle al compilador: *"No me importa qué tipo exacto sea `T`, siempre y cuando sepa hacer esta acción"*.

## Definición e implementación de un Trait

```rust
// 1. Definimos el contrato del Trait
trait Resumible {
    fn resumir(&self) -> String;

    // También podemos ofrecer una implementación por defecto
    fn etiqueta(&self) -> String {
        String::from("[Documento]")
    }
}

struct Articulo {
    titulo: String,
    autor: String,
}

struct MensajeCorto {
    usuario: String,
    contenido: String,
}

// 2. Implementamos el Trait para cada estructura
impl Resumible for Articulo {
    fn resumir(&self) -> String {
        format!("'{}' escrito por {}", self.titulo, self.autor)
    }
}

impl Resumible for MensajeCorto {
    fn resumir(&self) -> String {
        format!("@{}: {}", self.usuario, self.contenido)
    }
}

fn main() {
    let art = Articulo {
        titulo: String::from("Redes con Rust"),
        autor: String::from("Halcón68"),
    };
    let msg = MensajeCorto {
        usuario: String::from("dev_rust"),
        contenido: String::from("¡Compiló a la primera!"),
    };

    println!("{} {}", art.etiqueta(), art.resumir());
    println!("{} {}", msg.etiqueta(), msg.resumir());
}
```

Podemos manejar los dos objetos, **art** y **msg** de tipos distintos con **métodos** de igual nombre.

## *Trait Bounds* (Restricciones en Genéricos)

La verdadera magia ocurre cuando combinamos **Genéricos** con **Traits**. Podemos crear funciones que acepten cualquier tipo genérico `T`, restringiendo (`T: Resumible`) a que dicho tipo implemente nuestro trait, en este caso `Resumible`:

```rust
trait Conectable {
    fn conectar(&self);
}

struct ClienteTcp {
    ip: String,
}

impl Conectable for ClienteTcp {
    fn conectar(&self) {
        println!("Abriendo socket TCP hacia {}", self.ip);
    }
}

// Esta función acepta CUALQUIER tipo que implemente `Conectable`
fn iniciar_sesion<T: Conectable>(dispositivo: &T) {
    println!("Preparando conexión...");
    dispositivo.conectar();
}

fn main() {
    let cliente = ClienteTcp {
        ip: String::from("10.0.0.5"),
    };
    iniciar_sesion(&cliente);
}
```

Como `iniciar_sesion` recibe `&T`, en su definición, tenemos que llamarla pasando una referencia: `iniciar_sesion(&cliente)`.