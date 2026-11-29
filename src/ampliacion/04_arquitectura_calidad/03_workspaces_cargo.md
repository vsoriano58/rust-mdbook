# Workspaces de Cargo

A medida que tus proyectos crecen, es muy habitual que quieras dividir una aplicación en varios paquetes independientes pero relacionados. Por ejemplo, imagina un sistema de chat en red compuesto por:
* Un *crate* de librería llamado **`protocolo`** (con las estructuras de mensajes compartidas).
* Un *crate* ejecutable llamado **`servidor`** (que escucha conexiones TCP).
* Un *crate* ejecutable llamado **`cliente_gui`** (con la interfaz visual en `eframe` o `Slint` que veremos más adelante).

Para gestionar todo esto en un mismo repositorio sin duplicar dependencias ni compilaciones, Cargo ofrece los **Workspaces** (espacios de trabajo).

## Estructura de un Workspace

Un Workspace es una carpeta raíz que contiene un `Cargo.toml` maestro y subcarpetas para cada miembro:

```text
sistema_chat/
├── Cargo.toml           <-- Manifiesto del Workspace
├── Cargo.lock           <-- Único archivo lock compartido por todos
├── target/              <-- Única carpeta de compilación compartida
├── protocolo/
│   ├── Cargo.toml
│   └── src/lib.rs
├── servidor/
│   ├── Cargo.toml
│   └── src/main.rs
└── cliente_gui/
    ├── Cargo.toml
    └── src/main.rs
```

### 1. El `Cargo.toml` de la raíz

En la carpeta raíz (`sistema_chat/Cargo.toml`), no ponemos `[package]`, sino la sección **`[workspace]`** listando los miembros:

```toml
[workspace]
resolver = "2"
members = [
    "protocolo",
    "servidor",
    "cliente_gui",
]
```

> **Nota:** La línea `resolver = "2"` activa el solucionador de dependencias de segunda generación de Cargo para todo el espacio de trabajo (workspace).
> En pocas palabras, sirve para evitar conflictos de características (features) entre los distintos paquetes (protocolo, servidor, cliente_gui).
> *Como los workspaces no tienen un paquete raíz con edition = "2021" o "2024" que active esto automáticamente, en Cargo es obligatorio poner resolver = "2" de forma explícita en el Cargo.toml principal.*

### 2. Conectar miembros entre sí

Para que `servidor` utilice la librería `protocolo`, basta con añadir la ruta relativa en `servidor/Cargo.toml`:

```toml
[package]
name = "servidor"
version = "0.1.0"
edition = "2021"

[dependencies]
protocolo = { path = "../protocolo" }
```

## Comandos útiles en un Workspace

Desde la carpeta raíz del Workspace puedes controlar todo el proyecto:
* **`cargo build`:** Compila todos los paquetes del espacio de trabajo de una vez.
* **`cargo test`:** Ejecuta las pruebas de todos los paquetes.
* **`cargo run -p servidor`:** Ejecuta específicamente el binario llamado `servidor` (la bandera `-p` significa *package*).

