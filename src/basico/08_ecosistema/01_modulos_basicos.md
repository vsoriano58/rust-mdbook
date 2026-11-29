# Módulos básicos en un proyecto

Cuando un programa crece, meter cientos de líneas dentro de `main.rs` vuelve el código difícil de leer y mantener. Rust ofrece un sistema de **módulos** muy limpio para agrupar funcionalidades relacionadas y controlar qué partes son públicas y cuáles son privadas.

## Privacidad por defecto

En Rust, **todo es privado por defecto** (funciones, estructuras, métodos, constantes y módulos). Un elemento dentro de un módulo solo puede verse desde fuera si lo marcas explícitamente con la palabra clave **`pub`**.

```rust
mod red {
    // Función pública: accesible desde fuera del módulo `red`
    pub fn conectar(ip: &str) {
        println!("Conectando a {}...", ip);
        autenticar_interno();
    }

    // Función privada (sin `pub`): solo se puede llamar desde dentro de `red`
    fn autenticar_interno() {
        println!("Verificando credenciales internas...");
    }
}

fn main() {
    // Llamamos usando la ruta completa con `::`
    red::conectar("192.168.1.1");

    // ❌ Error de compilación si intentáramos llamar a `red::autenticar_interno()`
}
```

## Visibilidad en Estructuras (`struct`)

Si marcas una `struct` como `pub`, el tipo será visible desde fuera, **pero sus campos seguirán siendo privados por defecto**. Debes añadir `pub` delante de cada campo que quieras exponer:

```rust
mod inventario {
    pub struct Producto {
        pub nombre: String, // Público
        stock: u32,         // Privado: nadie fuera de `inventario` puede alterarlo directo
    }

    impl Producto {
        // Necesitamos un constructor público porque `stock` es privado
        pub fn nuevo(nombre: &str, stock: u32) -> Self {
            Self {
                nombre: String::from(nombre),
                stock,
            }
        }

        pub fn consultar_stock(&self) -> u32 {
            self.stock
        }
    }
}

fn main() {
    let item = inventario::Producto::nuevo("Router WiFi 6", 15);
    println!("Producto: {}, Unidades: {}", item.nombre, item.consultar_stock());
}
```

## Acortar rutas con `use`

Escribir rutas largas como `crate::red::protocolos::tcp::conectar()` resulta repetitivo. La palabra clave **`use`** trae una ruta al ámbito actual para usarla directamente por su nombre:

```rust
mod utilidades {
    pub mod matematicas {
        pub fn calcular_iva(precio: f64) -> f64 {
            precio * 1.21
        }
    }
}

// Importamos la función al ámbito principal
use utilidades::matematicas::calcular_iva;

fn main() {
    let total = calcular_iva(100.0);
    println!("Precio con IVA: {:.2} €", total);
}
```

> **Nota:** En el Nivel de Ampliación veremos cómo separar cada módulo en sus propios archivos `.rs` y carpetas para escalar proyectos grandes.

