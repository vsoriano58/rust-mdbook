# Inteligencia Artificial Aplicada en Rust

Has llegado al último módulo especializado del libro. Tradicionalmente, el mundo de la Inteligencia Artificial estuvo dominado por Python; sin embargo, hoy en día **Rust se ha convertido en el motor de producción favorito para desplegar modelos de IA** gracias a su velocidad nativa, su bajo consumo de memoria y la facilidad para distribuir un único binario ejecutable sin dependencias complejas.

En este módulo exploraremos los tres caminos principales para integrar IA en tus aplicaciones de Rust:

* Cómo conectarte a **APIs de Modelos de Lenguaje (LLMs)** en la nube o en local (como Ollama) obteniendo respuestas estructuradas en JSON mediante **`reqwest` y `serde`**.
* Cómo ejecutar modelos preentrenados en formato estándar **ONNX** a máxima velocidad en local usando **`ort` (ONNX Runtime)**.
* Cómo trabajar con tensores y redes neuronales directamente en Rust puro con **`Candle`** (el framework de Hugging Face).
* Cómo construir un **Proyecto Final**: un **Asistente Inteligente Local con interfaz en `eframe`** que responde sin bloquear la ventana.

¡Demos inteligencia a nuestros programas en Rust!

