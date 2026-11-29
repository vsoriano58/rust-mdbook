# Enumeraciones (`enum`)

Mientras que una `struct` agrupa varios datos que existen **al mismo tiempo** (como ancho *y* alto), una **enumeración (`enum`)** permite definir un tipo indicando todas sus posibles **variantes excluyentes** (es una variante *u* otra).

Los enums en Rust son mucho más potentes que en lenguajes como C o Java: **cada variante puede llevar asociados sus propios datos de distintos tipos**.

## Enums clásicos y Enums con datos

```rust
// Enum simple de variantes sin datos
enum Protocolo {
    Tcp,
    Udp,
}

// Enum enriquecido: cada variante almacena información distinta
enum MensajeRed {
    Conectar { ip: String, puerto: u16 }, // Datos tipo struct
    EnviarTexto(String),                  // Dato tipo String
    Ping,                                 // Sin datos asociados
    Desconectar(u32),                     // Código de cierre
}

fn main() {
    let _proto = Protocolo::Tcp;

    let msg1 = MensajeRed::Conectar {
        ip: String::from("10.0.0.1"),
        puerto: 443,
    };
    let msg2 = MensajeRed::EnviarTexto(String::from("Hola servidor"));
    let msg3 = MensajeRed::Ping;
    let msg4 = MensajeRed::Desconectar(6000);

    procesar_mensaje(msg1);
    procesar_mensaje(msg2);
    procesar_mensaje(msg3);
    procesar_mensaje(msg4);
}

fn procesar_mensaje(msg: MensajeRed) {
    // En el siguiente apartado veremos cómo extraer estos datos con `match`
    match msg {
        MensajeRed::Conectar { ip, puerto } => println!("Conectando a {}:{}", ip, puerto),
        MensajeRed::EnviarTexto(texto) => println!("Mensaje: {}", texto),
        MensajeRed::Ping => println!("Ping recibido"),
        MensajeRed::Desconectar(codigo) => println!("Desconectado (código {})", codigo),
    }
}
```

## Métodos en Enums

Al igual que las estructuras, los `enum` también pueden tener bloques **`impl`** para definir sus propios métodos:

```rust
enum EstadoTarea {
    Pendiente,
    EnProgreso,
    Completada,
}

impl EstadoTarea {
    fn esta_terminada(&self) -> bool {
        matches!(self, EstadoTarea::Completada)
    }
}

fn main() {
    let tarea = EstadoTarea::Completada;
    println!("¿Tarea lista?: {}", tarea.esta_terminada());
}
```

