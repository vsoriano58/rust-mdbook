// Populate the sidebar
//
// This is a script, and not included directly in the page, to control the total size of the book.
// The TOC contains an entry for each page, so if each page includes a copy of the TOC,
// the total size of the page becomes O(n**2).
class MDBookSidebarScrollbox extends HTMLElement {
    constructor() {
        super();
    }
    connectedCallback() {
        this.innerHTML = '<ol class="chapter"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="introduccion.html">INTRODUCCIÓN 🚀</a></span></li><li class="chapter-item expanded "><li class="part-title">Nivel 1: Básico</li></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/01_entorno/index.html"><strong aria-hidden="true">1.</strong> Introducción y Entorno</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/01_entorno/01_por_que_rust.html"><strong aria-hidden="true">1.1.</strong> ¿Por qué Rust?</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/01_entorno/02_instalacion_rustup.html"><strong aria-hidden="true">1.2.</strong> Instalación y herramientas (Rustup)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/01_entorno/03_primer_proyecto_cargo.html"><strong aria-hidden="true">1.3.</strong> Tu primer proyecto con Cargo</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/01_entorno/04_configuracion_vscode.html"><strong aria-hidden="true">1.4.</strong> Configuración de VS Code</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/01_entorno/05_rust_playground.html"><strong aria-hidden="true">1.5.</strong> Rust Playground</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/index.html"><strong aria-hidden="true">2.</strong> Primeros pasos: Variables y Tipos</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/01_variables_inmutabilidad.html"><strong aria-hidden="true">2.1.</strong> Variables e inmutabilidad por defecto</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/02_constantes_shadowing.html"><strong aria-hidden="true">2.2.</strong> Constantes y Shadowing</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/03_tipos_escalares.html"><strong aria-hidden="true">2.3.</strong> Tipos escalares</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/04_operadores_rust.html"><strong aria-hidden="true">2.4.</strong> Operadores en Rust</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/05_trait_copy.html"><strong aria-hidden="true">2.5.</strong> El Trait Copy</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/02_variables_tipos/06_casting.html"><strong aria-hidden="true">2.6.</strong> Conversión de tipos (Casting)</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/03_control_flujo/index.html"><strong aria-hidden="true">3.</strong> Lógica básica y Control de flujo</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/03_control_flujo/01_funciones.html"><strong aria-hidden="true">3.1.</strong> Funciones y parámetros</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/03_control_flujo/02_sentencias_expresiones.html"><strong aria-hidden="true">3.2.</strong> Sentencias vs. Expresiones</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/03_control_flujo/03_condicionales.html"><strong aria-hidden="true">3.3.</strong> Condicionales (if / else)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/03_control_flujo/04_bucles.html"><strong aria-hidden="true">3.4.</strong> Bucles en Rust</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/03_control_flujo/05_etiquetas_rangos.html"><strong aria-hidden="true">3.5.</strong> Etiquetas de bucle y rangos</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/index.html"><strong aria-hidden="true">4.</strong> La clave de Rust: Memoria, Ownership y Borrowing</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/01_stack_heap.html"><strong aria-hidden="true">4.1.</strong> El Stack y el Heap</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/02_reglas_ownership.html"><strong aria-hidden="true">4.2.</strong> Las reglas del Ownership</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/03_move_vs_clone.html"><strong aria-hidden="true">4.3.</strong> Move vs. Clone</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/04_referencias_borrowing.html"><strong aria-hidden="true">4.4.</strong> Referencias y Borrowing</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/05_borrow_checker.html"><strong aria-hidden="true">4.5.</strong> Las reglas del Borrow Checker</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/04_memoria_ownership/06_intro_lifetimes.html"><strong aria-hidden="true">4.6.</strong> Introducción a los Lifetimes</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/05_estructuras_datos/index.html"><strong aria-hidden="true">5.</strong> Estructuras de datos fundamentales</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/05_estructuras_datos/01_tuplas.html"><strong aria-hidden="true">5.1.</strong> Tuplas</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/05_estructuras_datos/02_arrays.html"><strong aria-hidden="true">5.2.</strong> Arrays</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/05_estructuras_datos/03_vectores.html"><strong aria-hidden="true">5.3.</strong> Vectores (Vec)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/05_estructuras_datos/04_slices.html"><strong aria-hidden="true">5.4.</strong> Slices (&amp;[T])</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/05_estructuras_datos/05_string_vs_str.html"><strong aria-hidden="true">5.5.</strong> String vs. &amp;str</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/index.html"><strong aria-hidden="true">6.</strong> Modelado de datos y Manejo de Errores</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/01_structs.html"><strong aria-hidden="true">6.1.</strong> Estructuras (struct)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/02_metodos_impl.html"><strong aria-hidden="true">6.2.</strong> Métodos y funciones asociadas</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/03_enums.html"><strong aria-hidden="true">6.3.</strong> Enumeraciones (enum)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/04_match_if_let.html"><strong aria-hidden="true">6.4.</strong> Control de flujo con match e if let</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/05_option.html"><strong aria-hidden="true">6.5.</strong> La ausencia de null (Option)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/06_modelado_errores/06_result_panic.html"><strong aria-hidden="true">6.6.</strong> Errores recuperables e irrecuperables</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/07_abstraccion/index.html"><strong aria-hidden="true">7.</strong> Abstracción e Idiomaticidad</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/07_abstraccion/01_genericos.html"><strong aria-hidden="true">7.1.</strong> Tipos Genéricos</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/07_abstraccion/02_traits.html"><strong aria-hidden="true">7.2.</strong> Traits (Comportamiento compartido)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/07_abstraccion/03_traits_estandar.html"><strong aria-hidden="true">7.3.</strong> Traits estándar imprescindibles</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/07_abstraccion/04_closures.html"><strong aria-hidden="true">7.4.</strong> Closures (Funciones anónimas)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/07_abstraccion/05_iteradores.html"><strong aria-hidden="true">7.5.</strong> Iteradores</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/08_ecosistema/index.html"><strong aria-hidden="true">8.</strong> Ecosistema y Primeros pasos prácticos</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/08_ecosistema/01_modulos_basicos.html"><strong aria-hidden="true">8.1.</strong> Módulos básicos en un proyecto</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/08_ecosistema/02_entrada_salida.html"><strong aria-hidden="true">8.2.</strong> Entrada y salida por consola</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/08_ecosistema/03_intro_manejo_ficheros.html"><strong aria-hidden="true">8.3.</strong> Introducción al manejo de ficheros</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/08_ecosistema/04_crates_io.html"><strong aria-hidden="true">8.4.</strong> Gestión de dependencias con Crates.io</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/08_ecosistema/05_proyecto_final.html"><strong aria-hidden="true">8.5.</strong> Proyecto final del Nivel Básico</a></span></li></ol><li class="chapter-item expanded "><li class="part-title">Ejercicios</li></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/09_ejercicios/01_ejercicios_resueltos.html"><strong aria-hidden="true">9.</strong> Ejercicios resueltos</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="basico/09_ejercicios/02_ejercicios_propuestos.html"><strong aria-hidden="true">10.</strong> Ejercicios propuestos</a></span></li><li class="chapter-item expanded "><li class="part-title">Nivel 2: Ampliación</li></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/01_control_errores/index.html"><strong aria-hidden="true">11.</strong> Control de errores profesional</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/01_control_errores/01_mas_alla_unwrap.html"><strong aria-hidden="true">11.1.</strong> Más allá de unwrap() y expect()</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/01_control_errores/02_operador_interrogacion.html"><strong aria-hidden="true">11.2.</strong> Propagación limpia con el operador ?</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/01_control_errores/03_combinadores_funcionales.html"><strong aria-hidden="true">11.3.</strong> Combinadores funcionales en Option y Result</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/01_control_errores/04_errores_personalizados.html"><strong aria-hidden="true">11.4.</strong> Diseño de errores personalizados</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/01_control_errores/05_thiserror_anyhow.html"><strong aria-hidden="true">11.5.</strong> Ecosistema estándar de errores (thiserror y anyhow)</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/02_colecciones_heap/index.html"><strong aria-hidden="true">12.</strong> Colecciones avanzadas y Memoria en el Heap</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/02_colecciones_heap/01_mapas_clave_valor.html"><strong aria-hidden="true">12.1.</strong> Mapas clave-valor (HashMap y BTreeMap)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/02_colecciones_heap/02_conjuntos.html"><strong aria-hidden="true">12.2.</strong> Conjuntos (HashSet y BTreeSet)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/02_colecciones_heap/03_punteros_inteligentes_deref.html"><strong aria-hidden="true">12.3.</strong> Punteros inteligentes y el trait Deref</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/02_colecciones_heap/04_box_heap.html"><strong aria-hidden="true">12.4.</strong> Box y datos en el Heap</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/02_colecciones_heap/05_rc_propiedad_compartida.html"><strong aria-hidden="true">12.5.</strong> Propiedad compartida con Rc</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/03_lifetimes_avanzados/index.html"><strong aria-hidden="true">13.</strong> Referencias avanzadas y Lifetimes</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/03_lifetimes_avanzados/01_anatomia_lifetimes.html"><strong aria-hidden="true">13.1.</strong> Anatomía de los Lifetimes (&#39;a)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/03_lifetimes_avanzados/02_lifetimes_funciones_elision.html"><strong aria-hidden="true">13.2.</strong> Lifetimes en funciones y reglas de elisión</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/03_lifetimes_avanzados/03_lifetimes_structs.html"><strong aria-hidden="true">13.3.</strong> Lifetimes en Estructuras (struct) y bloques impl</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/03_lifetimes_avanzados/04_lifetime_static.html"><strong aria-hidden="true">13.4.</strong> El tiempo de vida estático (&#39;static)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/03_lifetimes_avanzados/05_refcell_mutabilidad_interior.html"><strong aria-hidden="true">13.5.</strong> Mutabilidad interior con RefCell</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/04_arquitectura_calidad/index.html"><strong aria-hidden="true">14.</strong> Arquitectura de Proyectos y Calidad</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/04_arquitectura_calidad/01_sistema_modulos.html"><strong aria-hidden="true">14.1.</strong> Sistema de módulos a escala</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/04_arquitectura_calidad/02_visibilidad_encapsulacion.html"><strong aria-hidden="true">14.2.</strong> Visibilidad y encapsulación</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/04_arquitectura_calidad/03_workspaces_cargo.html"><strong aria-hidden="true">14.3.</strong> Workspaces de Cargo</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/04_arquitectura_calidad/04_documentacion_cargo_doc.html"><strong aria-hidden="true">14.4.</strong> Documentación profesional (cargo doc)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/04_arquitectura_calidad/05_pruebas_automatizadas.html"><strong aria-hidden="true">14.5.</strong> Pruebas automatizadas</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/05_concurrencia_asincronia/index.html"><strong aria-hidden="true">15.</strong> Concurrencia y Asincronía</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/05_concurrencia_asincronia/01_hilos_nativos.html"><strong aria-hidden="true">15.1.</strong> Hilos nativos (std::thread)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/05_concurrencia_asincronia/02_canales_mpsc.html"><strong aria-hidden="true">15.2.</strong> Paso de mensajes con canales (mpsc)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/05_concurrencia_asincronia/03_arc_mutex.html"><strong aria-hidden="true">15.3.</strong> Estado compartido seguro (Arc&lt;Mutex&gt;)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/05_concurrencia_asincronia/04_intro_asincronia.html"><strong aria-hidden="true">15.4.</strong> Introducción a la programación asíncrona</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/05_concurrencia_asincronia/05_ecosistema_tokio.html"><strong aria-hidden="true">15.5.</strong> El ecosistema Tokio</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/06_datos_red_gui/index.html"><strong aria-hidden="true">16.</strong> Datos, Red e Interfaces (Toma de contacto)</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/06_datos_red_gui/01_serializacion_serde.html"><strong aria-hidden="true">16.1.</strong> Serialización y deserialización con Serde</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/06_datos_red_gui/02_sqlite_rusqlite.html"><strong aria-hidden="true">16.2.</strong> Persistencia ligera con SQLite (rusqlite)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/06_datos_red_gui/03_toma_contacto_redes.html"><strong aria-hidden="true">16.3.</strong> Toma de contacto con redes (std::net)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/06_datos_red_gui/04_intro_eframe_egui.html"><strong aria-hidden="true">16.4.</strong> Primeros pasos en GUI nativa con eframe (egui)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="ampliacion/06_datos_red_gui/05_intro_slint.html"><strong aria-hidden="true">16.5.</strong> Primeros pasos en GUI declarativa con Slint</a></span></li></ol><li class="chapter-item expanded "><li class="spacer"></li></li><li class="chapter-item expanded "><li class="part-title">Nivel 3: Módulos Especializados</li></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/01_tcp_udp/index.html"><strong aria-hidden="true">17.</strong> Programación de Redes: TCP y UDP</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/01_tcp_udp/01_sockets_tcp.html"><strong aria-hidden="true">17.1.</strong> Sockets TCP síncronos y asíncronos con Tokio</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/01_tcp_udp/02_protocolos_framing.html"><strong aria-hidden="true">17.2.</strong> Diseño de protocolos binarios y Framing</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/01_tcp_udp/03_datagramas_udp.html"><strong aria-hidden="true">17.3.</strong> Datagramas UDP: Multicast, Broadcast y baja latencia</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/01_tcp_udp/04_proyecto_red.html"><strong aria-hidden="true">17.4.</strong> Proyecto: Chat y telemetría cliente-servidor</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/02_servidores/index.html"><strong aria-hidden="true">18.</strong> Arquitectura de Servidores y APIs</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/02_servidores/01_intro_axum.html"><strong aria-hidden="true">18.1.</strong> Servidores web modernos con Axum</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/02_servidores/02_rutas_estado.html"><strong aria-hidden="true">18.2.</strong> Rutas, extractores y estado compartido</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/02_servidores/03_websockets.html"><strong aria-hidden="true">18.3.</strong> Comunicación bidireccional en tiempo real con WebSockets</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/02_servidores/04_proyecto_servidor.html"><strong aria-hidden="true">18.4.</strong> Proyecto: Backend REST y WebSocket para telemetría</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/03_eframe/index.html"><strong aria-hidden="true">19.</strong> Interfaces Gráficas Nativas con eframe (egui)</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/03_eframe/01_layouts_widgets.html"><strong aria-hidden="true">19.1.</strong> Layouts avanzados, paneles y widgets personalizados</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/03_eframe/02_graficas_painter.html"><strong aria-hidden="true">19.2.</strong> Gráficas en tiempo real y dibujo con Painter</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/03_eframe/03_concurrencia_ui.html"><strong aria-hidden="true">19.3.</strong> Hilos en segundo plano y canales mpsc sin congelar la UI</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/03_eframe/04_proyecto_eframe.html"><strong aria-hidden="true">19.4.</strong> Proyecto: Monitor visual de red TCP/UDP en eframe</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/04_slint/index.html"><strong aria-hidden="true">20.</strong> Interfaces Declarativas Modernas con Slint</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/04_slint/01_componentes_propiedades.html"><strong aria-hidden="true">20.1.</strong> Arquitectura de componentes, propiedades y callbacks</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/04_slint/02_modelos_animaciones.html"><strong aria-hidden="true">20.2.</strong> Modelos de datos (ListView), animaciones y temas</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/04_slint/03_integracion_tokio.html"><strong aria-hidden="true">20.3.</strong> Integración con Tokio y actualización desde hilos externos</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/04_slint/04_proyecto_slint.html"><strong aria-hidden="true">20.4.</strong> Proyecto: Panel de control industrial en Slint</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/05_raspberry_pi/index.html"><strong aria-hidden="true">21.</strong> Hardware y Sistemas Embebidos con Raspberry Pi</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/05_raspberry_pi/01_introduccion.html"><strong aria-hidden="true">21.1.</strong> Introducción a los sistemas embebidos</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/05_raspberry_pi/02_gpio_rppal.html"><strong aria-hidden="true">21.2.</strong> Control de pines GPIO, PWM e interrupciones con rppal</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/05_raspberry_pi/03_buses_i2c_spi.html"><strong aria-hidden="true">21.3.</strong> Buses de comunicación I2C y SPI para sensores reales</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/05_raspberry_pi/04_proyecto_raspberry.html"><strong aria-hidden="true">21.4.</strong> Proyecto: Estación de sensores en Raspberry Pi conectada por UDP</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/05_raspberry_pi/05_simulacion_plc.html"><strong aria-hidden="true">21.5.</strong> Simulación de un PLC real</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/index.html"><strong aria-hidden="true">22.</strong> Visión Artificial con OpenCV</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/01_captura_webcam.html"><strong aria-hidden="true">22.1.</strong> Captura Webcam</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/02_fundamentos_mat.html"><strong aria-hidden="true">22.2.</strong> Fundamentos Mat</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/03_cambiar_imagen_a_grises.html"><strong aria-hidden="true">22.3.</strong> Cambiar Imagen a grises</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/04_metodos_escaneo.html"><strong aria-hidden="true">22.4.</strong> Métodos de escaneo</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/05_deteccion_bordes_cammy.html"><strong aria-hidden="true">22.5.</strong> Detección de bordes Cammy</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/06_setup_captura.html"><strong aria-hidden="true">22.6.</strong> Configuración del crate opencv y captura de cámara</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/07_procesamiento_filtros.html"><strong aria-hidden="true">22.7.</strong> Procesamiento de matrices (Mat), filtros y detección de bordes</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/08_deteccion_objetos.html"><strong aria-hidden="true">22.8.</strong> Detección de objetos y rostros en tiempo real</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/06_opencv/09_proyecto_opencv.html"><strong aria-hidden="true">22.9.</strong> Proyecto: Streaming de vídeo procesado hacia eframe o Slint</a></span></li></ol><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/07_ia/index.html"><strong aria-hidden="true">23.</strong> Inteligencia Artificial Aplicada en Rust</a></span><ol class="section"><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/07_ia/01_apis_llms.html"><strong aria-hidden="true">23.1.</strong> Consumo de APIs de LLMs y generación estructurada</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/07_ia/02_inferencia_onnx.html"><strong aria-hidden="true">23.2.</strong> Inferencia local de modelos con ONNX Runtime (ort)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/07_ia/03_modelos_candle.html"><strong aria-hidden="true">23.3.</strong> Modelos de Machine Learning nativos con Candle</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="modulos/07_ia/04_proyecto_ia.html"><strong aria-hidden="true">23.4.</strong> Proyecto: Asistente inteligente o clasificador visual en local</a></span></li></ol><li class="chapter-item expanded "><li class="spacer"></li></li><li class="chapter-item expanded "><li class="part-title">Nivel 4: Monográficos</li></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/01_binario_en_ejecucion.html"><strong aria-hidden="true">24.</strong> El binario en ejecución</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/02_borrow_checker.html"><strong aria-hidden="true">25.</strong> El Borrow Checker bajo el capó (NLL y Polonius)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/03_despacho_estatico_dinamico.html"><strong aria-hidden="true">26.</strong> Despacho Estático vs. Dinámico (Monomorphization y VTables)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/04_anatomia_async_await.html"><strong aria-hidden="true">27.</strong> Anatomía de async / .await (Máquinas de Estado y Pin&lt;P&gt;)</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/05_Alineamiento_Memoria_Padding_Estructuras.html"><strong aria-hidden="true">28.</strong> Alineamiento de Memoria y Padding en Estructuras</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/06_la_pizarra.html"><strong aria-hidden="true">29.</strong> Rust-Wasm: La Pizara</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/07_ventana_menus_acciones.html"><strong aria-hidden="true">30.</strong> Rust-Wasm: Ventana con menus y acciones</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/08_integración_html.html"><strong aria-hidden="true">31.</strong> Rust-Wasm: Intefración con HTML y JvaScript</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/09_paralelizacion_vs_vectorizacion.html"><strong aria-hidden="true">32.</strong> Paralelización vs Vectorizacción</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/10_cliente_servidor_udp_opencv.html"><strong aria-hidden="true">33.</strong> Cliente Servidor UDP OpenCV</a></span></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="monograficos/11_interacción_ia_eframe.html"><strong aria-hidden="true">34.</strong> Interacción con la IA para dibujar con eframe</a></span></li><li class="chapter-item expanded "><li class="spacer"></li></li><li class="chapter-item expanded "><li class="part-title">Rferencias</li></li><li class="chapter-item expanded "><span class="chapter-link-wrapper"><a href="bibliografia/bibliografia.html"><strong aria-hidden="true">35.</strong> Bibliografía y recursos</a></span></li></ol>';
        // Set the current, active page, and reveal it if it's hidden
        let current_page = document.location.href.toString().split('#')[0].split('?')[0];
        if (current_page.endsWith('/')) {
            current_page += 'index.html';
        }
        const links = Array.prototype.slice.call(this.querySelectorAll('a'));
        const l = links.length;
        for (let i = 0; i < l; ++i) {
            const link = links[i];
            const href = link.getAttribute('href');
            if (href && !href.startsWith('#') && !/^(?:[a-z+]+:)?\/\//.test(href)) {
                link.href = path_to_root + href;
            }
            // The 'index' page is supposed to alias the first chapter in the book.
            // Check both with and without the '.html' suffix to be robust against pretty URLs
            if (link.href.replace(/\.html$/, '') === current_page.replace(/\.html$/, '')
                || i === 0
                && path_to_root === ''
                && current_page.endsWith('/index.html')) {
                link.classList.add('active');
                let parent = link.parentElement;
                while (parent) {
                    if (parent.tagName === 'LI' && parent.classList.contains('chapter-item')) {
                        parent.classList.add('expanded');
                    }
                    parent = parent.parentElement;
                }
            }
        }
        // Track and set sidebar scroll position
        this.addEventListener('click', e => {
            if (e.target.tagName === 'A') {
                const clientRect = e.target.getBoundingClientRect();
                const sidebarRect = this.getBoundingClientRect();
                sessionStorage.setItem('sidebar-scroll-offset', clientRect.top - sidebarRect.top);
            }
        }, { passive: true });
        const sidebarScrollOffset = sessionStorage.getItem('sidebar-scroll-offset');
        sessionStorage.removeItem('sidebar-scroll-offset');
        if (sidebarScrollOffset !== null) {
            // preserve sidebar scroll position when navigating via links within sidebar
            const activeSection = this.querySelector('.active');
            if (activeSection) {
                const clientRect = activeSection.getBoundingClientRect();
                const sidebarRect = this.getBoundingClientRect();
                const currentOffset = clientRect.top - sidebarRect.top;
                this.scrollTop += currentOffset - parseFloat(sidebarScrollOffset);
            }
        } else {
            // scroll sidebar to current active section when navigating via
            // 'next/previous chapter' buttons
            const activeSection = document.querySelector('#mdbook-sidebar .active');
            if (activeSection) {
                activeSection.scrollIntoView({ block: 'center' });
            }
        }
        // Toggle buttons
        const sidebarAnchorToggles = document.querySelectorAll('.chapter-fold-toggle');
        function toggleSection(ev) {
            ev.currentTarget.parentElement.parentElement.classList.toggle('expanded');
        }
        Array.from(sidebarAnchorToggles).forEach(el => {
            el.addEventListener('click', toggleSection);
        });
    }
}
window.customElements.define('mdbook-sidebar-scrollbox', MDBookSidebarScrollbox);


// ---------------------------------------------------------------------------
// Support for dynamically adding headers to the sidebar.

(function() {
    // This is used to detect which direction the page has scrolled since the
    // last scroll event.
    let lastKnownScrollPosition = 0;
    // This is the threshold in px from the top of the screen where it will
    // consider a header the "current" header when scrolling down.
    const defaultDownThreshold = 150;
    // Same as defaultDownThreshold, except when scrolling up.
    const defaultUpThreshold = 300;
    // The threshold is a virtual horizontal line on the screen where it
    // considers the "current" header to be above the line. The threshold is
    // modified dynamically to handle headers that are near the bottom of the
    // screen, and to slightly offset the behavior when scrolling up vs down.
    let threshold = defaultDownThreshold;
    // This is used to disable updates while scrolling. This is needed when
    // clicking the header in the sidebar, which triggers a scroll event. It
    // is somewhat finicky to detect when the scroll has finished, so this
    // uses a relatively dumb system of disabling scroll updates for a short
    // time after the click.
    let disableScroll = false;
    // Array of header elements on the page.
    let headers;
    // Array of li elements that are initially collapsed headers in the sidebar.
    // I'm not sure why eslint seems to have a false positive here.
    // eslint-disable-next-line prefer-const
    let headerToggles = [];
    // This is a debugging tool for the threshold which you can enable in the console.
    let thresholdDebug = false;

    // Updates the threshold based on the scroll position.
    function updateThreshold() {
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const windowHeight = window.innerHeight;
        const documentHeight = document.documentElement.scrollHeight;

        // The number of pixels below the viewport, at most documentHeight.
        // This is used to push the threshold down to the bottom of the page
        // as the user scrolls towards the bottom.
        const pixelsBelow = Math.max(0, documentHeight - (scrollTop + windowHeight));
        // The number of pixels above the viewport, at least defaultDownThreshold.
        // Similar to pixelsBelow, this is used to push the threshold back towards
        // the top when reaching the top of the page.
        const pixelsAbove = Math.max(0, defaultDownThreshold - scrollTop);
        // How much the threshold should be offset once it gets close to the
        // bottom of the page.
        const bottomAdd = Math.max(0, windowHeight - pixelsBelow - defaultDownThreshold);
        let adjustedBottomAdd = bottomAdd;

        // Adjusts bottomAdd for a small document. The calculation above
        // assumes the document is at least twice the windowheight in size. If
        // it is less than that, then bottomAdd needs to be shrunk
        // proportional to the difference in size.
        if (documentHeight < windowHeight * 2) {
            const maxPixelsBelow = documentHeight - windowHeight;
            const t = 1 - pixelsBelow / Math.max(1, maxPixelsBelow);
            const clamp = Math.max(0, Math.min(1, t));
            adjustedBottomAdd *= clamp;
        }

        let scrollingDown = true;
        if (scrollTop < lastKnownScrollPosition) {
            scrollingDown = false;
        }

        if (scrollingDown) {
            // When scrolling down, move the threshold up towards the default
            // downwards threshold position. If near the bottom of the page,
            // adjustedBottomAdd will offset the threshold towards the bottom
            // of the page.
            const amountScrolledDown = scrollTop - lastKnownScrollPosition;
            const adjustedDefault = defaultDownThreshold + adjustedBottomAdd;
            threshold = Math.max(adjustedDefault, threshold - amountScrolledDown);
        } else {
            // When scrolling up, move the threshold down towards the default
            // upwards threshold position. If near the bottom of the page,
            // quickly transition the threshold back up where it normally
            // belongs.
            const amountScrolledUp = lastKnownScrollPosition - scrollTop;
            const adjustedDefault = defaultUpThreshold - pixelsAbove
                + Math.max(0, adjustedBottomAdd - defaultDownThreshold);
            threshold = Math.min(adjustedDefault, threshold + amountScrolledUp);
        }

        if (documentHeight <= windowHeight) {
            threshold = 0;
        }

        if (thresholdDebug) {
            const id = 'mdbook-threshold-debug-data';
            let data = document.getElementById(id);
            if (data === null) {
                data = document.createElement('div');
                data.id = id;
                data.style.cssText = `
                    position: fixed;
                    top: 50px;
                    right: 10px;
                    background-color: 0xeeeeee;
                    z-index: 9999;
                    pointer-events: none;
                `;
                document.body.appendChild(data);
            }
            data.innerHTML = `
                <table>
                  <tr><td>documentHeight</td><td>${documentHeight.toFixed(1)}</td></tr>
                  <tr><td>windowHeight</td><td>${windowHeight.toFixed(1)}</td></tr>
                  <tr><td>scrollTop</td><td>${scrollTop.toFixed(1)}</td></tr>
                  <tr><td>pixelsAbove</td><td>${pixelsAbove.toFixed(1)}</td></tr>
                  <tr><td>pixelsBelow</td><td>${pixelsBelow.toFixed(1)}</td></tr>
                  <tr><td>bottomAdd</td><td>${bottomAdd.toFixed(1)}</td></tr>
                  <tr><td>adjustedBottomAdd</td><td>${adjustedBottomAdd.toFixed(1)}</td></tr>
                  <tr><td>scrollingDown</td><td>${scrollingDown}</td></tr>
                  <tr><td>threshold</td><td>${threshold.toFixed(1)}</td></tr>
                </table>
            `;
            drawDebugLine();
        }

        lastKnownScrollPosition = scrollTop;
    }

    function drawDebugLine() {
        if (!document.body) {
            return;
        }
        const id = 'mdbook-threshold-debug-line';
        const existingLine = document.getElementById(id);
        if (existingLine) {
            existingLine.remove();
        }
        const line = document.createElement('div');
        line.id = id;
        line.style.cssText = `
            position: fixed;
            top: ${threshold}px;
            left: 0;
            width: 100vw;
            height: 2px;
            background-color: red;
            z-index: 9999;
            pointer-events: none;
        `;
        document.body.appendChild(line);
    }

    function mdbookEnableThresholdDebug() {
        thresholdDebug = true;
        updateThreshold();
        drawDebugLine();
    }

    window.mdbookEnableThresholdDebug = mdbookEnableThresholdDebug;

    // Updates which headers in the sidebar should be expanded. If the current
    // header is inside a collapsed group, then it, and all its parents should
    // be expanded.
    function updateHeaderExpanded(currentA) {
        // Add expanded to all header-item li ancestors.
        let current = currentA.parentElement;
        while (current) {
            if (current.tagName === 'LI' && current.classList.contains('header-item')) {
                current.classList.add('expanded');
            }
            current = current.parentElement;
        }
    }

    // Updates which header is marked as the "current" header in the sidebar.
    // This is done with a virtual Y threshold, where headers at or below
    // that line will be considered the current one.
    function updateCurrentHeader() {
        if (!headers || !headers.length) {
            return;
        }

        // Reset the classes, which will be rebuilt below.
        const els = document.getElementsByClassName('current-header');
        for (const el of els) {
            el.classList.remove('current-header');
        }
        for (const toggle of headerToggles) {
            toggle.classList.remove('expanded');
        }

        // Find the last header that is above the threshold.
        let lastHeader = null;
        for (const header of headers) {
            const rect = header.getBoundingClientRect();
            if (rect.top <= threshold) {
                lastHeader = header;
            } else {
                break;
            }
        }
        if (lastHeader === null) {
            lastHeader = headers[0];
            const rect = lastHeader.getBoundingClientRect();
            const windowHeight = window.innerHeight;
            if (rect.top >= windowHeight) {
                return;
            }
        }

        // Get the anchor in the summary.
        const href = '#' + lastHeader.id;
        const a = [...document.querySelectorAll('.header-in-summary')]
            .find(element => element.getAttribute('href') === href);
        if (!a) {
            return;
        }

        a.classList.add('current-header');

        updateHeaderExpanded(a);
    }

    // Updates which header is "current" based on the threshold line.
    function reloadCurrentHeader() {
        if (disableScroll) {
            return;
        }
        updateThreshold();
        updateCurrentHeader();
    }


    // When clicking on a header in the sidebar, this adjusts the threshold so
    // that it is located next to the header. This is so that header becomes
    // "current".
    function headerThresholdClick(event) {
        // See disableScroll description why this is done.
        disableScroll = true;
        setTimeout(() => {
            disableScroll = false;
        }, 100);
        // requestAnimationFrame is used to delay the update of the "current"
        // header until after the scroll is done, and the header is in the new
        // position.
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                // Closest is needed because if it has child elements like <code>.
                const a = event.target.closest('a');
                const href = a.getAttribute('href');
                const targetId = href.substring(1);
                const targetElement = document.getElementById(targetId);
                if (targetElement) {
                    threshold = targetElement.getBoundingClientRect().bottom;
                    updateCurrentHeader();
                }
            });
        });
    }

    // Takes the nodes from the given head and copies them over to the
    // destination, along with some filtering.
    function filterHeader(source, dest) {
        const clone = source.cloneNode(true);
        clone.querySelectorAll('mark').forEach(mark => {
            mark.replaceWith(...mark.childNodes);
        });
        dest.append(...clone.childNodes);
    }

    // Scans page for headers and adds them to the sidebar.
    document.addEventListener('DOMContentLoaded', function() {
        const activeSection = document.querySelector('#mdbook-sidebar .active');
        if (activeSection === null) {
            return;
        }

        const main = document.getElementsByTagName('main')[0];
        headers = Array.from(main.querySelectorAll('h2, h3, h4, h5, h6'))
            .filter(h => h.id !== '' && h.children.length && h.children[0].tagName === 'A');

        if (headers.length === 0) {
            return;
        }

        // Build a tree of headers in the sidebar.

        const stack = [];

        const firstLevel = parseInt(headers[0].tagName.charAt(1));
        for (let i = 1; i < firstLevel; i++) {
            const ol = document.createElement('ol');
            ol.classList.add('section');
            if (stack.length > 0) {
                stack[stack.length - 1].ol.appendChild(ol);
            }
            stack.push({level: i + 1, ol: ol});
        }

        // The level where it will start folding deeply nested headers.
        const foldLevel = 3;

        for (let i = 0; i < headers.length; i++) {
            const header = headers[i];
            const level = parseInt(header.tagName.charAt(1));

            const currentLevel = stack[stack.length - 1].level;
            if (level > currentLevel) {
                // Begin nesting to this level.
                for (let nextLevel = currentLevel + 1; nextLevel <= level; nextLevel++) {
                    const ol = document.createElement('ol');
                    ol.classList.add('section');
                    const last = stack[stack.length - 1];
                    const lastChild = last.ol.lastChild;
                    // Handle the case where jumping more than one nesting
                    // level, which doesn't have a list item to place this new
                    // list inside of.
                    if (lastChild) {
                        lastChild.appendChild(ol);
                    } else {
                        last.ol.appendChild(ol);
                    }
                    stack.push({level: nextLevel, ol: ol});
                }
            } else if (level < currentLevel) {
                while (stack.length > 1 && stack[stack.length - 1].level > level) {
                    stack.pop();
                }
            }

            const li = document.createElement('li');
            li.classList.add('header-item');
            li.classList.add('expanded');
            if (level < foldLevel) {
                li.classList.add('expanded');
            }
            const span = document.createElement('span');
            span.classList.add('chapter-link-wrapper');
            const a = document.createElement('a');
            span.appendChild(a);
            a.href = '#' + header.id;
            a.classList.add('header-in-summary');
            filterHeader(header.children[0], a);
            a.addEventListener('click', headerThresholdClick);
            const nextHeader = headers[i + 1];
            if (nextHeader !== undefined) {
                const nextLevel = parseInt(nextHeader.tagName.charAt(1));
                if (nextLevel > level && level >= foldLevel) {
                    const toggle = document.createElement('a');
                    toggle.classList.add('chapter-fold-toggle');
                    toggle.classList.add('header-toggle');
                    toggle.addEventListener('click', () => {
                        li.classList.toggle('expanded');
                    });
                    const toggleDiv = document.createElement('div');
                    toggleDiv.textContent = '❱';
                    toggle.appendChild(toggleDiv);
                    span.appendChild(toggle);
                    headerToggles.push(li);
                }
            }
            li.appendChild(span);

            const currentParent = stack[stack.length - 1];
            currentParent.ol.appendChild(li);
        }

        const onThisPage = document.createElement('div');
        onThisPage.classList.add('on-this-page');
        onThisPage.append(stack[0].ol);
        const activeItemSpan = activeSection.parentElement;
        activeItemSpan.after(onThisPage);
    });

    document.addEventListener('DOMContentLoaded', reloadCurrentHeader);
    document.addEventListener('scroll', reloadCurrentHeader, { passive: true });
})();

