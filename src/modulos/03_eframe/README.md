# Interfaces Gráficas Nativas con `eframe` (`egui`)

En el Nivel de Ampliación vimos el funcionamiento básico de **modo inmediato** en `eframe`: en cada fotograma (`update`), la aplicación lee el estado de una `struct` y dibuja los controles en pantalla.

Ahora llevaremos `egui` al terreno profesional. Cuando construyes herramientas de ingeniería, paneles de telemetría o monitores de red, necesitas organizar paneles acoplables, dibujar gráficas fluidas a 60 FPS y **escuchar la red en hilos secundarios sin bloquear jamás la ventana**.

En este módulo aprenderás:

* Cómo estructurar interfaces complejas con **paneles (`TopBottomPanel`, `SidePanel`, `CentralPanel`) y rejillas (`Grid`)**.
* Cómo dibujar formas vectoriales y gráficas personalizadas usando **`egui::Painter`**.
* Cómo comunicar un hilo de red en segundo plano con la interfaz mediante **canales `mpsc` y `ctx.request_repaint()`**.
* Cómo construir un **Proyecto Práctico**: un monitor visual de telemetría UDP en tiempo real.

¡Pongamos gráficos nativos a nuestros sistemas!

