# ¿Por qué Rust?

Durante décadas, los programadores tuvieron que elegir entre dos mundos:

1. **Lenguajes de alto rendimiento (como C y C++):** Ofrecen control total sobre el hardware y máxima velocidad, pero obligan a gestionar la memoria manualmente. Un pequeño descuido provoca fallos críticos o graves vulnerabilidades de seguridad.
2. **Lenguajes con recolector de basura (como Java, C# o Go):** Son mucho más seguros y cómodos de escribir, pero incluyen un *Garbage Collector* (GC) que detiene brevemente el programa para limpiar memoria, consumiendo recursos extra y penalizando el rendimiento predecible.

**Rust rompe esta dicotomía.** Ofrece el rendimiento y control de bajo nivel de C++, pero garantizando la seguridad en memoria en tiempo de compilación y **sin recolector de basura**.

## Los tres pilares de Rust

* **Seguridad en memoria sin GC:** Gracias a su sistema de propiedad (*Ownership*), el compilador verifica antes de generar el ejecutable que no existan punteros nulos, accesos fuera de límites ni fugas de memoria. Si el programa compila, es seguro.
* **Rendimiento predecible:** El código Rust se compila directamente a código máquina nativo mediante LLVM. No hay máquinas virtuales ni pausas inesperadas en tiempo de ejecución.
* **Concurrencia sin miedo (*Fearless Concurrency*):** Las mismas reglas que protegen la memoria impiden que dos hilos modifiquen el mismo dato a la vez de forma descontrolada (*data races*), detectando estos errores antes incluso de ejecutar el programa.

## ¿Dónde brilla Rust?

Gracias a su versatilidad, hoy en día se utiliza en áreas muy diversas:

* **Programación de sistemas y redes:** Servidores de alto rendimiento, protocolos TCP/UDP, sistemas embebidos y componentes de sistemas operativos (como el kernel de Linux o Windows).
* **Aplicaciones de escritorio e interfaces gráficas:** Mediante frameworks modernos como `eframe` (`egui`) o `Slint`.
* **Herramientas de línea de comandos (CLI) y WebAssembly (Wasm):** Ejecución ultrarrápida tanto en terminal como dentro del navegador.

> **Nota para el camino:** Al principio sentirás que el compilador de Rust es muy estricto. No te frustres; tómalo como un profesor exigente que te ayuda a corregir errores antes de que lleguen al usuario final.
