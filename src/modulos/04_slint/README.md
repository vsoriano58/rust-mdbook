# Interfaces Declarativas Modernas con `Slint`

En el módulo anterior construimos una interfaz de modo inmediato con `eframe`. Ahora exploraremos el enfoque opuesto y complementario: **Slint**, un *toolkit* de interfaz gráfica declarativo diseñado específicamente para aplicaciones nativas de escritorio y sistemas embebidos (como Raspberry Pi).

En Slint, **el diseño visual y la lógica de negocio viven completamente separados**:
* Escribes la interfaz, estilos y animaciones en archivos **`.slint`**, que se compilan a código Rust nativo ultrarrápido en tiempo de compilación.
* Conectas los datos y eventos desde **Rust** mediante propiedades reactivas y *callbacks*.

En este módulo aprenderás:

* Cómo estructurar **componentes reutilizables**, propiedades (`in`, `out`, `in-out`) y *callbacks* en `.slint`.
* Cómo renderizar listas dinámicas con **`ListView`**, crear **animaciones fluidas** y personalizar temas visuales.
* Cómo actualizar la interfaz desde tareas asíncronas de **Tokio** usando **`slint::invoke_from_event_loop`**.
* Cómo construir un **Proyecto Práctico**: un panel de control industrial con indicadores animados y telemetría en vivo.

¡Diseñemos interfaces modernas de alto rendimiento!

