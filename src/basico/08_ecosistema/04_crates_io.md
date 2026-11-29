# Gestión de dependencias con Crates.io

Una de las mayores fortalezas de Rust es su ecosistema. En lugar de reinventar la rueda, puedes utilizar librerías creadas por la comunidad llamadas **Crates**, alojadas en el registro oficial: [crates.io](https://crates.io).

## Añadir dependencias con `cargo add`

Desde tu terminal, dentro de la carpeta de un proyecto Cargo, puedes instalar cualquier *crate* con un solo comando. Por ejemplo, para añadir **`rand`** (la librería estándar para generar números aleatorios):

```bash
cargo add rand
```

Cargo descargará la última versión compatible, resolverá sus subdependencias y actualizará automáticamente tu archivo **`Cargo.toml`**:

```toml
[package]
name = "mi_proyecto"
version = "0.1.0"
edition = "2021"

[dependencies]
rand = "0.8.5"
```

## Versionado Semántico (*SemVer*) y `Cargo.lock`

Rust sigue estrictamente el **Versionado Semántico** (`MAYOR.MENOR.PARCHE`, por ejemplo `1.4.2`):

* **MAYOR (`1`):** Cambios incompatibles con versiones anteriores.
* **MENOR (`4`):** Nuevas funcionalidades manteniendo compatibilidad.
* **PARCHE (`2`):** Corrección de errores internos.

Cuando escribes `rand = "0.8.5"` en `Cargo.toml`, Cargo actualizará automáticamente parches compatibles (como `0.8.6`), pero nunca saltará a `0.9.0` sin tu permiso para no romper tu código.

Además, Cargo genera un archivo llamado **`Cargo.lock`** que registra las versiones exactas de cada librería usada en tu compilación. Si compartes tu proyecto con otra persona o lo subes a un servidor, `Cargo.lock` garantiza que se compilará con exactamente las mismas versiones sin sorpresas.

## Cómo aprender a usar un Crate nuevo

Cada librería publicada en `crates.io` genera automáticamente su documentación técnica en **[docs.rs](https://docs.rs)**. Allí encontrarás ejemplos de código, explicaciones de todas sus estructuras y métodos disponibles.

# Proyecto final del Nivel Básico

Para cerrar este primer bloque, vamos a construir un **Gestor de Tareas por Consola (CLI)** completo aplicando prácticamente todo lo que has aprendido: estructuras, enumeraciones, vectores, `match`, iteradores, módulos y entrada/salida por teclado.

## Requisitos de la aplicación

Nuestro programa permitirá al usuario:
1. Añadir nuevas tareas con un identificador único.
2. Listar todas las tareas indicando si están pendientes (`[ ]`) o completadas (`[X]`).
3. Marcar una tarea como completada buscando por su ID.
4. Salir limpiamente del programa.

## Código completo del proyecto

Crea un proyecto nuevo con `cargo new gestor_tareas`, abre `src/main.rs` y escribe el siguiente código:

```rust,no_run
use std::io::{self, Write};

// Módulo que encapsula la lógica y los datos de nuestras tareas
mod tareas {
    #[derive(Debug, PartialEq)]
    pub enum Estado {
        Pendiente,
        Completada,
    }

    pub struct Tarea {
        pub id: usize,
        pub descripcion: String,
        pub estado: Estado,
    }

    impl Tarea {
        pub fn nueva(id: usize, descripcion: String) -> Self {
            Self {
                id,
                descripcion,
                estado: Estado::Pendiente,
            }
        }

        pub fn completar(&mut self) {
            self.estado = Estado::Completada;
        }

        pub fn mostrar(&self) {
            let marca = match self.estado {
                Estado::Pendiente => " ",
                Estado::Completada => "X",
            };
            println!("[{}] #{} - {}", marca, self.id, self.descripcion);
        }
    }
}

use tareas::Tarea;

fn main() {
    let mut lista_tareas: Vec<Tarea> = Vec::new();
    let mut siguiente_id: usize = 1;

    println!("=== GESTOR DE TAREAS EN RUST ===");

    loop {
        println!("\nOpciones: [1] Añadir  [2] Listar  [3] Completar  [4] Salir");
        let opcion = leer_entrada("Elige una opción: ");

        match opcion.as_str() {
            "1" => {
                let desc = leer_entrada("Descripción de la tarea: ");
                if desc.is_empty() {
                    println!("La descripción no puede estar vacía.");
                } else {
                    lista_tareas.push(Tarea::nueva(siguiente_id, desc));
                    println!("✅ Tarea #{} añadida.", siguiente_id);
                    siguiente_id += 1;
                }
            }
            "2" => {
                println!("\n--- Lista de Tareas ---");
                if lista_tareas.is_empty() {
                    println!("No hay tareas registradas.");
                } else {
                    for tarea in &lista_tareas {
                        tarea.mostrar();
                    }
                }
            }
            "3" => {
                let id_texto = leer_entrada("Introduce el ID de la tarea a completar: ");
                match id_texto.parse::<usize>() {
                    Ok(id_buscado) => {
                        // Buscamos la tarea con un iterador mutable
                        if let Some(tarea) = lista_tareas.iter_mut().find(|t| t.id == id_buscado) {
                            tarea.completar();
                            println!("🎉 Tarea #{} marcada como completada.", id_buscado);
                        } else {
                            println!("❌ No se encontró ninguna tarea con ID #{}.", id_buscado);
                        }
                    }
                    Err(_) => println!("❌ Por favor, introduce un número válido."),
                }
            }
            "4" => {
                println!("¡Hasta pronto!");
                break;
            }
            _ => println!("Opción no reconocida. Inténtalo de nuevo."),
        }
    }
}

// Función auxiliar para leer texto limpio desde la consola
fn leer_entrada(mensaje: &str) -> String {
    print!("{}", mensaje);
    io::stdout().flush().expect("Error al vaciar salida");

    let mut buffer = String::new();
    io::stdin()
        .read_line(&mut buffer)
        .expect("Error al leer teclado");

    buffer.trim().to_string()
}
```

## Retos propuestos para practicar

Si quieres llevar este proyecto un paso más allá antes de pasar al **Nivel de Ampliación**, intenta añadir estas mejoras por tu cuenta:

1. **Eliminar una tarea:** Añade una opción `[4] Eliminar` usando el método `.retain(|t| t.id != id_buscado)` sobre el vector.
2. **Filtrar pendientes:** Añade una opción para mostrar únicamente las tareas que aún tienen `Estado::Pendiente` utilizando `.iter().filter(...)`.

---

¡Enhorabuena! Has completado todo el **Nivel 1: Básico**. Ya tienes los cimientos sólidos para dar el salto al **Nivel 2: Ampliación**, donde llevaremos tus habilidades hacia la arquitectura real, los *Smart Pointers*, los *Lifetimes* explícitos y la concurrencia.

