[INTRODUCCIÓN 🚀](introduccion.md)

# Nivel 1: Básico

- [Introducción y Entorno](basico/01_entorno/README.md)
  - [¿Por qué Rust?](basico/01_entorno/01_por_que_rust.md)
  - [Instalación y herramientas (Rustup)](basico/01_entorno/02_instalacion_rustup.md)
  - [Tu primer proyecto con Cargo](basico/01_entorno/03_primer_proyecto_cargo.md)
  - [Configuración de VS Code](basico/01_entorno/04_configuracion_vscode.md)
  - [Rust Playground](basico/01_entorno/05_rust_playground.md)

- [Primeros pasos: Variables y Tipos](basico/02_variables_tipos/README.md)
  - [Variables e inmutabilidad por defecto](basico/02_variables_tipos/01_variables_inmutabilidad.md)
  - [Constantes y Shadowing](basico/02_variables_tipos/02_constantes_shadowing.md)
  - [Tipos escalares](basico/02_variables_tipos/03_tipos_escalares.md)
  - [Operadores en Rust](basico/02_variables_tipos/04_operadores_rust.md)
  - [El Trait Copy](basico/02_variables_tipos/05_trait_copy.md)
  - [Conversión de tipos (Casting)](basico/02_variables_tipos/06_casting.md)

- [Lógica básica y Control de flujo](basico/03_control_flujo/README.md)
  - [Funciones y parámetros](basico/03_control_flujo/01_funciones.md)
  - [Sentencias vs. Expresiones](basico/03_control_flujo/02_sentencias_expresiones.md)
  - [Condicionales (if / else)](basico/03_control_flujo/03_condicionales.md)
  - [Bucles en Rust](basico/03_control_flujo/04_bucles.md)
  - [Etiquetas de bucle y rangos](basico/03_control_flujo/05_etiquetas_rangos.md)

- [La clave de Rust: Memoria, Ownership y Borrowing](basico/04_memoria_ownership/README.md)
  - [El Stack y el Heap](basico/04_memoria_ownership/01_stack_heap.md)
  - [Las reglas del Ownership](basico/04_memoria_ownership/02_reglas_ownership.md)
  - [Move vs. Clone](basico/04_memoria_ownership/03_move_vs_clone.md)
  - [Referencias y Borrowing](basico/04_memoria_ownership/04_referencias_borrowing.md)
  - [Las reglas del Borrow Checker](basico/04_memoria_ownership/05_borrow_checker.md)
  - [Introducción a los Lifetimes](basico/04_memoria_ownership/06_intro_lifetimes.md)

- [Estructuras de datos fundamentales](basico/05_estructuras_datos/README.md)
  - [Tuplas](basico/05_estructuras_datos/01_tuplas.md)
  - [Arrays](basico/05_estructuras_datos/02_arrays.md)
  - [Vectores (Vec<T>)](basico/05_estructuras_datos/03_vectores.md)
  - [Slices (&[T])](basico/05_estructuras_datos/04_slices.md)
  - [String vs. &str](basico/05_estructuras_datos/05_string_vs_str.md)

- [Modelado de datos y Manejo de Errores](basico/06_modelado_errores/README.md)
  - [Estructuras (struct)](basico/06_modelado_errores/01_structs.md)
  - [Métodos y funciones asociadas](basico/06_modelado_errores/02_metodos_impl.md)
  - [Enumeraciones (enum)](basico/06_modelado_errores/03_enums.md)
  - [Control de flujo con match e if let](basico/06_modelado_errores/04_match_if_let.md)
  - [La ausencia de null (Option<T>)](basico/06_modelado_errores/05_option.md)
  - [Errores recuperables e irrecuperables](basico/06_modelado_errores/06_result_panic.md)

- [Abstracción e Idiomaticidad](basico/07_abstraccion/README.md)
  - [Tipos Genéricos](basico/07_abstraccion/01_genericos.md)
  - [Traits (Comportamiento compartido)](basico/07_abstraccion/02_traits.md)
  - [Traits estándar imprescindibles](basico/07_abstraccion/03_traits_estandar.md)
  - [Closures (Funciones anónimas)](basico/07_abstraccion/04_closures.md)
  - [Iteradores](basico/07_abstraccion/05_iteradores.md)

- [Ecosistema y Primeros pasos prácticos](basico/08_ecosistema/README.md)
  - [Módulos básicos en un proyecto](basico/08_ecosistema/01_modulos_basicos.md)
  - [Entrada y salida por consola](basico/08_ecosistema/02_entrada_salida.md)
  - [Introducción al manejo de ficheros](basico/08_ecosistema/03_intro_manejo_ficheros.md)
  - [Gestión de dependencias con Crates.io](basico/08_ecosistema/04_crates_io.md)
  - [Proyecto final del Nivel Básico](basico/08_ecosistema/05_proyecto_final.md)

# Ejercicios

-  [Ejercicios resueltos](basico/09_ejercicios/01_ejercicios_resueltos.md)
-  [Ejercicios propuestos](basico/09_ejercicios/02_ejercicios_propuestos.md)

# Nivel 2: Ampliación

- [Control de errores profesional](ampliacion/01_control_errores/README.md)
  - [Más allá de unwrap() y expect()](ampliacion/01_control_errores/01_mas_alla_unwrap.md)
  - [Propagación limpia con el operador ?](ampliacion/01_control_errores/02_operador_interrogacion.md)
  - [Combinadores funcionales en Option y Result](ampliacion/01_control_errores/03_combinadores_funcionales.md)
  - [Diseño de errores personalizados](ampliacion/01_control_errores/04_errores_personalizados.md)
  - [Ecosistema estándar de errores (thiserror y anyhow)](ampliacion/01_control_errores/05_thiserror_anyhow.md)

- [Colecciones avanzadas y Memoria en el Heap](ampliacion/02_colecciones_heap/README.md)
  - [Mapas clave-valor (HashMap y BTreeMap)](ampliacion/02_colecciones_heap/01_mapas_clave_valor.md)
  - [Conjuntos (HashSet y BTreeSet)](ampliacion/02_colecciones_heap/02_conjuntos.md)
  - [Punteros inteligentes y el trait Deref](ampliacion/02_colecciones_heap/03_punteros_inteligentes_deref.md)
  - [Box<T> y datos en el Heap](ampliacion/02_colecciones_heap/04_box_heap.md)
  - [Propiedad compartida con Rc<T>](ampliacion/02_colecciones_heap/05_rc_propiedad_compartida.md)

- [Referencias avanzadas y Lifetimes](ampliacion/03_lifetimes_avanzados/README.md)
  - [Anatomía de los Lifetimes ('a)](ampliacion/03_lifetimes_avanzados/01_anatomia_lifetimes.md)
  - [Lifetimes en funciones y reglas de elisión](ampliacion/03_lifetimes_avanzados/02_lifetimes_funciones_elision.md)
  - [Lifetimes en Estructuras (struct) y bloques impl](ampliacion/03_lifetimes_avanzados/03_lifetimes_structs.md)
  - [El tiempo de vida estático ('static)](ampliacion/03_lifetimes_avanzados/04_lifetime_static.md)
  - [Mutabilidad interior con RefCell<T>](ampliacion/03_lifetimes_avanzados/05_refcell_mutabilidad_interior.md)

- [Arquitectura de Proyectos y Calidad](ampliacion/04_arquitectura_calidad/README.md)
  - [Sistema de módulos a escala](ampliacion/04_arquitectura_calidad/01_sistema_modulos.md)
  - [Visibilidad y encapsulación](ampliacion/04_arquitectura_calidad/02_visibilidad_encapsulacion.md)
  - [Workspaces de Cargo](ampliacion/04_arquitectura_calidad/03_workspaces_cargo.md)
  - [Documentación profesional (cargo doc)](ampliacion/04_arquitectura_calidad/04_documentacion_cargo_doc.md)
  - [Pruebas automatizadas](ampliacion/04_arquitectura_calidad/05_pruebas_automatizadas.md)

- [Concurrencia y Asincronía](ampliacion/05_concurrencia_asincronia/README.md)
  - [Hilos nativos (std::thread)](ampliacion/05_concurrencia_asincronia/01_hilos_nativos.md)
  - [Paso de mensajes con canales (mpsc)](ampliacion/05_concurrencia_asincronia/02_canales_mpsc.md)
  - [Estado compartido seguro (Arc<Mutex<T>>)](ampliacion/05_concurrencia_asincronia/03_arc_mutex.md)
  - [Introducción a la programación asíncrona](ampliacion/05_concurrencia_asincronia/04_intro_asincronia.md)
  - [El ecosistema Tokio](ampliacion/05_concurrencia_asincronia/05_ecosistema_tokio.md)

- [Datos, Red e Interfaces (Toma de contacto)](ampliacion/06_datos_red_gui/README.md)
  - [Serialización y deserialización con Serde](ampliacion/06_datos_red_gui/01_serializacion_serde.md)
  - [Persistencia ligera con SQLite (rusqlite)](ampliacion/06_datos_red_gui/02_sqlite_rusqlite.md)
  - [Toma de contacto con redes (std::net)](ampliacion/06_datos_red_gui/03_toma_contacto_redes.md)
  - [Primeros pasos en GUI nativa con eframe (egui)](ampliacion/06_datos_red_gui/04_intro_eframe_egui.md)
  - [Primeros pasos en GUI declarativa con Slint](ampliacion/06_datos_red_gui/05_intro_slint.md)

---

# Nivel 3: Módulos Especializados

- [Programación de Redes: TCP y UDP](modulos/01_tcp_udp/README.md)
  - [Sockets TCP síncronos y asíncronos con Tokio](modulos/01_tcp_udp/01_sockets_tcp.md)
  - [Diseño de protocolos binarios y Framing](modulos/01_tcp_udp/02_protocolos_framing.md)
  - [Datagramas UDP: Multicast, Broadcast y baja latencia](modulos/01_tcp_udp/03_datagramas_udp.md)
  - [Proyecto: Chat y telemetría cliente-servidor](modulos/01_tcp_udp/04_proyecto_red.md)

- [Arquitectura de Servidores y APIs](modulos/02_servidores/README.md)
  - [Servidores web modernos con Axum](modulos/02_servidores/01_intro_axum.md)
  - [Rutas, extractores y estado compartido](modulos/02_servidores/02_rutas_estado.md)
  - [Comunicación bidireccional en tiempo real con WebSockets](modulos/02_servidores/03_websockets.md)
  - [Proyecto: Backend REST y WebSocket para telemetría](modulos/02_servidores/04_proyecto_servidor.md)

- [Interfaces Gráficas Nativas con eframe (egui)](modulos/03_eframe/README.md)
  - [Layouts avanzados, paneles y widgets personalizados](modulos/03_eframe/01_layouts_widgets.md)
  - [Gráficas en tiempo real y dibujo con Painter](modulos/03_eframe/02_graficas_painter.md)
  - [Hilos en segundo plano y canales mpsc sin congelar la UI](modulos/03_eframe/03_concurrencia_ui.md)
  - [Proyecto: Monitor visual de red TCP/UDP en eframe](modulos/03_eframe/04_proyecto_eframe.md)

- [Interfaces Declarativas Modernas con Slint](modulos/04_slint/README.md)
  - [Arquitectura de componentes, propiedades y callbacks](modulos/04_slint/01_componentes_propiedades.md)
  - [Modelos de datos (ListView), animaciones y temas](modulos/04_slint/02_modelos_animaciones.md)
  - [Integración con Tokio y actualización desde hilos externos](modulos/04_slint/03_integracion_tokio.md)
  - [Proyecto: Panel de control industrial en Slint](modulos/04_slint/04_proyecto_slint.md)

- [Hardware y Sistemas Embebidos con Raspberry Pi](modulos/05_raspberry_pi/README.md)
  - [Introducción a los sistemas embebidos](modulos/05_raspberry_pi/01_introduccion.md)
  - [Control de pines GPIO, PWM e interrupciones con rppal](modulos/05_raspberry_pi/02_gpio_rppal.md)
  - [Buses de comunicación I2C y SPI para sensores reales](modulos/05_raspberry_pi/03_buses_i2c_spi.md)
  - [Proyecto: Estación de sensores en Raspberry Pi conectada por UDP](modulos/05_raspberry_pi/04_proyecto_raspberry.md)
  - [Simulación de un PLC real](modulos/05_raspberry_pi/05_simulacion_plc.md)

- [Visión Artificial con OpenCV](modulos/06_opencv/README.md)
  - [Captura Webcam](modulos/06_opencv/01_captura_webcam.md)
  - [Fundamentos Mat](modulos/06_opencv/02_fundamentos_mat.md)
  - [Cambiar Imagen a grises](modulos/06_opencv/03_cambiar_imagen_a_grises.md)
  - [Métodos de escaneo](modulos/06_opencv/04_metodos_escaneo.md)
  - [Detección de bordes Cammy](modulos/06_opencv/05_deteccion_bordes_cammy.md)
  - [Configuración del crate opencv y captura de cámara](modulos/06_opencv/06_setup_captura.md)
  - [Procesamiento de matrices (Mat), filtros y detección de bordes](modulos/06_opencv/07_procesamiento_filtros.md)
  - [Detección de objetos y rostros en tiempo real](modulos/06_opencv/08_deteccion_objetos.md)
  - [Proyecto: Streaming de vídeo procesado hacia eframe o Slint](modulos/06_opencv/09_proyecto_opencv.md)

- [Inteligencia Artificial Aplicada en Rust](modulos/07_ia/README.md)
  - [Consumo de APIs de LLMs y generación estructurada](modulos/07_ia/01_apis_llms.md)
  - [Inferencia local de modelos con ONNX Runtime (ort)](modulos/07_ia/02_inferencia_onnx.md)
  - [Modelos de Machine Learning nativos con Candle](modulos/07_ia/03_modelos_candle.md)
  - [Proyecto: Asistente inteligente o clasificador visual en local](modulos/07_ia/04_proyecto_ia.md)

---

# Nivel 4: Monográficos

  - [El binario en ejecución](monograficos/01_binario_en_ejecucion.md)
  - [El Borrow Checker bajo el capó (NLL y Polonius)](monograficos/02_borrow_checker.md)
  - [Despacho Estático vs. Dinámico (`Monomorphization` y `VTables`)](monograficos/03_despacho_estatico_dinamico.md)
  - [Anatomía de async / .await (Máquinas de Estado y `Pin<P>`)](monograficos/04_anatomia_async_await.md)
  - [Alineamiento de Memoria y Padding en Estructuras](monograficos/05_Alineamiento_Memoria_Padding_Estructuras.md)
  - [Rust-Wasm: La Pizara](monograficos/06_la_pizarra.md)
  - [Rust-Wasm: Ventana con menus y acciones](monograficos/07_ventana_menus_acciones.md)
  - [Rust-Wasm: Intefración con HTML y JvaScript](monograficos/08_integración_html.md)
  - [Paralelización vs Vectorizacción](monograficos/09_paralelizacion_vs_vectorizacion.md)
  - [Cliente Servidor UDP OpenCV](monograficos/10_cliente_servidor_udp_opencv.md)
  - [Interacción con la IA para dibujar con eframe](monograficos/11_interacción_ia_eframe.md)

---

# Rferencias
  - [Bibliografía y recursos](bibliografia/bibliografia.md)
