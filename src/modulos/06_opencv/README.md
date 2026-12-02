# Visión Artificial con OpenCV

Combinar la velocidad nativa y seguridad en memoria de **Rust** con la potencia de **OpenCV** (*Open Source Computer Vision Library*) permite procesar vídeo en tiempo real sin pausas inesperadas y con total control sobre los búferes de píxeles.

En este módulo aprenderás a integrar OpenCV en tus proyectos de Rust, procesar imágenes fotograma a fotograma y enviar el resultado visual hacia nuestras interfaces gráficas nativas.

En este módulo aprenderás:

* Cómo visualizar la webcam con la función `highgui::imshow()` de `opencv`.
* Cómo trabajar con la función `Mat` y otras funciones auxiliares de `opencv`.
* Cómo cambiar una imagen de **color** a **grises**.
* Cómo **escanear** la matriz de una **imagen** por varios métodos.
* Cómo **detectar bordes** aplicando el filtro `Cammy` de `opencv`.
* Cómo instalar las dependencias del sistema y configurar el *crate* **`opencv`** para capturar vídeo desde una webcam.
* Cómo manipular imágenes mediante matrices **`Mat`**, aplicar filtros de desenfoque y detectar bordes con **Canny** y visualizar con la libreria gráfica `Slint` de `Rust`.
* Cómo detectar objetos y rostros en tiempo real utilizando clasificadores en cascada (**Haar Cascades**) y visualizar con `Slint`.
* Cómo construir un **Proyecto Práctico**: un visor de vídeo procesado en tiempo real integrado dentro de **`eframe` (`egui`)**.

¡Abramos los ojos de nuestros programas!

