# Diseño de errores personalizados

Cuando desarrollas una librería o un módulo complejo (como un parser de protocolos de red), devolver simples `String` como error no es buena práctica: quien llama a tu código no puede distinguir fácilmente si falló la conexión, si el paquete estaba mal formado o si expiró el tiempo de espera.

La forma idiomática en Rust es definir un **`enum` propio** que represente todos los fallos posibles de tu dominio.

## Requisitos de un error estándar en Rust

Para que tu tipo de error se integre perfectamente con el ecosistema y el operador `?`, debe cumplir tres condiciones:

1. Implementar **`Debug`** (se deriva con `#[derive(Debug)]`).
2. Implementar **`std::fmt::Display`** para mostrar un mensaje legible al usuario.
3. Implementar **`std::error::Error`** (el trait marcador estándar para errores).

Además, suele implementarse **`From<OtroError>`** para que el operador `?` convierta errores externos automáticamente en tu enum.

## Ejemplo completo de error personalizado

```rust
use std::fmt;
use std::num::ParseIntError;

// 1. Definimos las variantes de error de nuestro dominio
#[derive(Debug)]
enum ErrorConfiguracion {
    FormatoInvalido,
    PuertoNoNumerico(ParseIntError),
    PuertoFueraDeRango(u16),
}

// 2. Implementamos Display para mensajes claros
impl fmt::Display for ErrorConfiguracion {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        match self {
            ErrorConfiguracion::FormatoInvalido => {
                write!(f, "La línea debe tener el formato 'IP:PUERTO'")
            }
            ErrorConfiguracion::PuertoNoNumerico(e) => {
                write!(f, "El puerto no es un número válido: {}", e)
            }
            ErrorConfiguracion::PuertoFueraDeRango(p) => {
                write!(f, "El puerto {} no está permitido (debe ser >= 1024)", p)
            }
        }
    }
}

// 3. Implementamos el trait estándar Error
impl std::error::Error for ErrorConfiguracion {}

// 4. Implementamos From para que `?` convierta ParseIntError automáticamente
impl From<ParseIntError> for ErrorConfiguracion {
    fn from(err: ParseIntError) -> Self {
        ErrorConfiguracion::PuertoNoNumerico(err)
    }
}

// Función que utiliza nuestro error personalizado
fn parsear_direccion(linea: &str) -> Result<(String, u16), ErrorConfiguracion> {
    let (ip, puerto_str) = linea
        .split_once(':')
        .ok_or(ErrorConfiguracion::FormatoInvalido)?;

    // Aquí `?` usa `From<ParseIntError>` automáticamente
    let puerto: u16 = puerto_str.parse()?;

    if puerto < 1024 {
        return Err(ErrorConfiguracion::PuertoFueraDeRango(puerto));
    }

    Ok((ip.to_string(), puerto))
}

fn main() {
    for ejemplo in ["127.0.0.1:8080", "127.0.0.1", "127.0.0.1:abc", "127.0.0.1:80"] {
        match parsear_direccion(ejemplo) {
            Ok((ip, p)) => println!("✅ Válido -> IP: {}, Puerto: {}", ip, p),
            Err(e) => println!("❌ Error en '{}': {}", ejemplo, e),
        }
    }
}
```

