# Arquitectura de Proyectos y Calidad

Cuando un proyecto empieza a crecer —por ejemplo, al combinar lógica de red TCP/UDP, almacenamiento de datos e interfaz gráfica—, tener todo el código en un solo archivo `main.rs` deja de ser viable.

Rust ofrece un sistema de organización de proyectos muy bien diseñado y herramientas integradas de fábrica en **Cargo** para documentar y verificar que tu código funciona sin fallos tras cada cambio.

En este capítulo aprenderás:

* Cómo dividir tu proyecto en **múltiples archivos y carpetas** de forma limpia y moderna.
* Cómo controlar la **visibilidad y encapsulación** usando `pub`, `pub(crate)` y re-exportaciones con `pub use`.
* Cómo gestionar repositorios complejos mediante **Workspaces de Cargo**.
* Cómo escribir **documentación profesional** con ejemplos ejecutables (*doctests*) usando `cargo doc`.
* Cómo blindar tu código con **pruebas unitarias y de integración** mediante `cargo test`.

¡Organicemos nuestro código como ingenieros de Rust!

