# Sistema de módulos a escala

En el Nivel Básico vimos cómo declarar un módulo en línea con `mod nombre { ... }`. Cuando el módulo crece, simplemente sustituimos las llaves `{ ... }` por un punto y coma **`mod nombre;`** y movemos su código a un archivo independiente.

## La estructura moderna de carpetas (Rust 2018+)

Existen dos formas válidas de organizar submódulos en carpetas, pero hoy en día se recomienda la **estructura moderna** porque evita tener decenas de archivos llamados todos `mod.rs` abiertos en el editor:

```text
mi_proyecto/
├── Cargo.toml
└── src/
    ├── main.rs          <-- Raíz del crate binario
    ├── red.rs           <-- Declaración del módulo `red`
    └── red/
        ├── tcp.rs       <-- Submódulo `red::tcp`
        └── udp.rs       <-- Submódulo `red::udp`
```

### Cómo se conectan los archivos

1. **En `src/main.rs`:** Declaramos el módulo raíz `red` para que el compilador lo incluya en el árbol del proyecto:
   ```rust,ignore
   mod red;

   fn main() {
       red::tcp::iniciar_servidor();
   }
   ```

2. **En `src/red.rs`:** Declaramos los submódulos que viven dentro de la carpeta `src/red/`:
   ```rust,ignore
   pub mod tcp;
   pub mod udp;
   ```

3. **En `src/red/tcp.rs`:** Escribimos la implementación real:
   ```rust,ignore
   pub fn iniciar_servidor() {
       println!("Servidor TCP escuchando...");
   }
   ```

## Rutas absolutas vs. relativas (`crate`, `super`, `self`)

Para navegar por el árbol de módulos desde cualquier archivo, Rust ofrece tres palabras clave:

* **`crate::`:** Empieza desde la raíz del proyecto (`main.rs` o `lib.rs`). Es la forma más clara y recomendada porque no se rompe si mueves archivos de sitio.
* **`super::`:** Sube un nivel al módulo padre (equivalente a `..` en sistemas de archivos).
* **`self::`:** Hace referencia al módulo actual.

```rust,ignore
// Desde src/red/tcp.rs
use crate::red::udp;      // Ruta absoluta desde la raíz del crate
use super::udp::enviar;   // Ruta relativa subiendo al padre `red`
```

> **Consejo:** El compilador solo analiza los archivos que están declarados mediante `mod` partiendo desde `main.rs` o `lib.rs`. Si creas un archivo `.rs` en `src/` pero olvidas poner `mod nombre;` en su módulo padre, Rust simplemente lo ignorará.

## El corazón de un proyecto profesional: `main.rs` frente a `lib.rs`

Hasta ahora todos nuestros programas han tenido un único punto de entrada: el archivo `src/main.rs`. En la terminología de Rust, eso es un **crate binario** (un programa ejecutable).

Sin embargo, cuando un proyecto crece y empieza a tener varios módulos, la arquitectura recomendada en Rust consiste en **dividir el proyecto en dos raíces**:

1. **`src/lib.rs` (El crate de biblioteca):** Aquí vive toda la lógica real de tu aplicación, tus estructuras de datos, tus módulos y tus funciones públicas (`pub`). No tiene función `main()`, porque no está pensado para ejecutarse solo, sino para ser utilizado y probado desde fuera.
2. **`src/main.rs` (El crate binario):** Queda reducido a un envoltorio muy ligero y limpio. Su única misión es leer los datos de entrada (teclado, argumentos o archivos), llamar a las funciones públicas de `lib.rs` y mostrar el resultado en pantalla.

**¿Cómo se crea y se conectan ambos archivos?**

Si quieres crear un proyecto que sea únicamente una biblioteca desde cero, puedes usar la bandera `--lib`:

```bash
cargo new mi_libreria --lib
```

Pero lo más habitual en aplicaciones reales es **tener ambos archivos conviviendo en el mismo proyecto** (`src/lib.rs` y `src/main.rs`). Cargo los reconoce automáticamente sin que tengas que configurar nada extra:

```text
mi_proyecto/
├── Cargo.toml
└── src/
    ├── lib.rs    <-- Lógica principal y módulos públicos
    └── main.rs   <-- Programa ejecutable que consume la librería
```

**Ejemplo práctico de cómo colaboran:**

En **`src/lib.rs`** definimos la lógica y la marcamos como pública con `pub`:

```rust
// src/lib.rs
pub fn aplicar_descuento(precio: f64, porcentaje: f64) -> f64 {
    precio * (1.0 - (porcentaje / 100.0))
}
```

Y en **`src/main.rs`**, importamos nuestra propia biblioteca usando el nombre del paquete definido en `Cargo.toml` (por ejemplo, `mi_proyecto`):

```rust
// src/main.rs
use mi_proyecto::aplicar_descuento;

fn main() {
    let total = aplicar_descuento(100.0, 20.0);
    println!("El precio final es: {} €", total);
}
```

> **¿Por qué esta separación es tan importante?**  
> Además de mantener el código ordenado, **Rust exige que exista un `src/lib.rs`** para poder ejecutar **pruebas de documentación (*doc-tests*)** y **pruebas de integración externas**, herramientas clave que veremos al final de este mismo capítulo.
