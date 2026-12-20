# Proyecto: Simulación de un PLC real en Raspberry Pi con Rust

En este último apartado dedicado a la Raspberry Pi damos el salto definitivo de los ejemplos aislados a un sistema completo, robusto y conectado en red. Aquí es donde nos enfrentamos a los imprevistos reales del hardware y construimos una arquitectura de software segura y predecible.

## 1. Propósito didáctico: Del mundo industrial al aprendizaje con Rust

Antes de escribir una sola línea de código, conviene dejar clara una premisa fundamental de la ingeniería: **para controlar procesos industriales reales, lo más adecuado y seguro es utilizar Autómatas Programables (PLCs)**. 

Los lenguajes de programación y los sistemas operativos sobre los que se ejecutan se diseñan para propósitos concretos. Cuando un sistema se concibe para gobernar maquinaria o procesos físicos críticos, abandona la filosofía de "propósito general" para adaptarse estrictamente a los tiempos de respuesta, determinismo y tolerancia a fallos que exige el hardware.

Por tanto, este proyecto no pretende sustituir a un PLC en una fábrica, sino servir como un **laboratorio didáctico de alto nivel** para:
* Comprender desde dentro los entresijos de la programación orientada al control y al tiempo real.
* Experimentar las exigencias de seguridad y robustez que demanda interactuar con el mundo físico.
* Dominar el uso conjunto de **Rust** y la **Raspberry Pi** comunicándose mediante protocolos ligeros.

## 2. El equivalente en automatización: El bloque `PB1` de Siemens STEP 7

Para apreciar la potencia y la estructura del software que vamos a construir en Rust, resulta muy ilustrativo compararlo con la programación clásica de autómatas. Toda nuestra la lógica de control es equivale a un sencillo bloque de programa (`PB1`) en **STEP 7 de Siemens**, cuyo listado de instrucciones (AWL) sería el siguiente:

| Instrucción (Cableado) | Simbólico | Descripción de la operación |
| :--- | :--- | :--- |
| `U E 1.0` | `Pulsador_Marcha` | Si se activa la entrada 1.0 (Marcha)... |
| `S A 1.0` | `Led` | ...activa y enclava (*Set*) la salida 1.0 (LED). |
| `U E 2.0` | `Pulsador_Paro` | Si se activa la entrada 2.0 (Paro)... |
| `R A 1.0` | `Led` | ...desactiva (*Reset*) la salida 1.0 (LED). |

Aunque la lógica funcional parece trivial (un circuito de marcha-paro con enclavamiento), implementar esto de forma segura sobre un sistema operativo Linux y comunicándolo por red requiere aplicar principios fundamentales de la arquitectura de control.

## 3. La importancia de las imágenes de proceso (Memoria de Entradas y Salidas)

Un error habitual al programar hardware desde un lenguaje de prop`ósito general es leer directamente el pin físico cada vez que se necesita evaluar una condición o escribir directamente sobre el pin de salida en mitad de un cálculo.

En la arquitectura de los PLCs —y en el diseño profesional que aplicaremos en nuestro código Rust— se utiliza una **Imagen de Proceso de Entradas (PEA)** y una **Imagen de Proceso de Salidas (PAA)**. El ciclo de ejecución (*scan cycle*) sigue siempre tres fases estrictas:

1. **Lectura de entradas:** Se lee el estado físico de todos los sensores y pulsadores de golpe y se guarda una "fotografía" `PEA` en memoria.
2. **Ejecución de la lógica:** El programa toma decisiones leyendo exclusivamente esa fotografía en memoria y escribe los resultados en una memoria intermedia de salidas `PAA`.
3. **Escritura de salidas:** Al finalizar la lógica, se vuelca el estado de la memoria intermedia hacia los pines físicos reales.

### ¿Qué ocurriría si no usáramos imágenes en memoria?
Imagina que una entrada (como el pulsador de paro o un sensor de seguridad) cambia de estado **justo en mitad de un ciclo de ejecución**:
* **Incoherencia lógica:** La primera mitad de tu código tomaría decisiones asumiendo que el sistema está en marcha, mientras que la segunda mitad actuaría creyendo que está parado, dejando variables internas en estados contradictorios.
* **Parpadeos y fallos eléctricos (*Glitches*):** Si modificas una salida física varias veces a lo largo de distintas comprobaciones en el mismo ciclo, provocarías micro-pulsos eléctricos indeseados antes de llegar al estado final definitivo.
* **Condiciones de carrera con la red:** Al enviar el estado del sistema por UDP hacia un panel de control externo, podrías transmitir una mezcla inconsistente de datos viejos y nuevos del mismo ciclo.

Congelar el estado en memoria garantiza que **todo el ciclo de programa evalúe exactamente la misma realidad** de principio a fin.

## 4. Un entorno real: No estás solo frente a los imprevistos

A lo largo de los apartados anteriores hemos proporcionado instrucciones detalladas para configurar la red, conectar el ordenador con la Raspberry Pi y cablear los componentes. Sin embargo, somos plenamente conscientes de que **cada laboratorio, cada red doméstica y cada montaje físico es un mundo particular**.

Es completamente normal que surjan imprevistos: una dirección IP que cambia, un cortafuegos bloqueando paquetes UDP, un falso contacto en la protoboard o un permiso del sistema operativo. Si te ocurre algo así, **no te sientas solo ni bloqueado**: hoy cuentas con una herramienta extraordinaria a tu lado. Apóyate sin dudar en un asistente de Inteligencia Artificial para diagnosticar tus errores de terminal, revisar tus conexiones o adaptar la configuración a las particularidades de tu equipo; es un copiloto técnico que no te dejará tirado hasta que veas tu sistema funcionando.

## De un script sencillo a una arquitectura de control determinista

Cuando empezamos a programar hardware en una Raspberry Pi, la tentación habitual es escribir todo el código dentro de un único archivo `main.rs`, mezclando la lectura de pines, las decisiones lógicas y la gestión de errores en un mismo bloque. Sin embargo, cuando el objetivo es construir un sistema de control fiable —inspirado en el funcionamiento de un **Autómata Programable (PLC)**—, esa aproximación deja de ser viable.

En este proyecto vamos a dar el salto hacia una **arquitectura modular profesional**, separando estrictamente las responsabilidades del sistema en cuatro módulos independientes:

1. **`estados.rs` (La Máquina de Estados):** Define los modos de operación del autómata (`CicloNormal`, `FalloWatchdog` y `ParadaSegura`), garantizando que el sistema siempre se encuentre en un estado conocido y tipado en tiempo de compilación.
2. **`hardware.rs` (La Capa de Abstracción de Hardware o HAL):** Aísla todo el contacto físico con el silicio de la Raspberry Pi mediante `rppal`. Se encarga de inicializar los pines con sus resistencias *pull-down* internas, traducir las tensiones eléctricas a estructuras en memoria y ejecutar apagados de emergencia.
3. **`logica.rs` (El Programa de Usuario / `PB1`):** Contiene exclusivamente la lógica de control pura (marcha, paro, seta de emergencia y enclavamiento del LED). No sabe nada de voltajes ni de pines físicos; solo opera sobre las imágenes de memoria (`ImagenEntradas` e `ImagenSalidas`).
4. **`main.rs` (El Núcleo del Ciclo de Escaneo y *Watchdog*):** Orquesta el bucle infinito del PLC respetando las tres fases clásicas de ejecución (**leer entradas $\rightarrow$ ejecutar lógica $\rightarrow$ escribir salidas**) e incorpora un perro guardián (*Watchdog*) que supervisa que cada ciclo se complete dentro del tiempo máximo permitido.

Con esta estructura conseguimos un código limpio, escalable, fácil de depurar y, sobre todo, seguro frente a fallos eléctricos o bloqueos de ejecución.

---

## Arquitectura del proyecto

*(A continuació figuran los listados de código de los cuatro módulos que componen el proyecto: `estados.rs`, `hardware.rs`, `logica.rs` y `main.rs`)*

módulo:

**estados.rs**

```rust
#[derive(Debug, Clone, Copy, PartialEq)]
pub enum EstadoSistema {
    CicloNormal,
    FalloWatchdog { tiempo_excedido_ms: u32, ciclo_actual: u64 },
    ParadaSegura(CodigoParada),
}

#[derive(Debug, Clone, Copy, PartialEq)]
pub enum CodigoParada {
    PorUsuarioCtrlC,
    PorPulsadorFisicoRojo,
}

```

módulo:

**hardware.rs**

```rust
use crate::logica::{ImagenEntradas, ImagenSalidas};
use rppal::gpio::{Gpio, InputPin, OutputPin};

// 1. Estructura real que almacena el control físico de tus pines
pub struct PinesConfigurados {
    // Entradas configuradas con resistencia Pull-Down interna
    pub marcha: InputPin,
    pub paro: InputPin,
    pub seta: InputPin,
    pub led: OutputPin,
}

// Tipo de error real adaptado de los fallos de GPIO en Linux/Raspberry Pi
#[derive(Debug)]
pub enum ErrorDeHardware {
    PermisoDenegadoLinux,
    PinOcupado,
    ErrorGenerico,
}

// 2. Inicialización real del Silicio
pub fn inicializar_pines() -> Result<PinesConfigurados, ErrorDeHardware> {
    // Intentamos acceder al subsistema GPIO de la Raspberry Pi
    let gpio = Gpio::new().map_err(|_| ErrorDeHardware::PermisoDenegadoLinux)?;

    // --- CONFIGURACIÓN DE ENTRADAS (Con PullUp interno activado) ---
    // Si el botón está abierto lee 'false' (bajo), si se pulsa y va a 3.3 V lee 'true' (alto)
    let marcha = gpio.get(2).map_err(|_| ErrorDeHardware::PinOcupado)?.into_input_pulldown();
    let paro = gpio.get(3).map_err(|_| ErrorDeHardware::PinOcupado)?.into_input_pulldown();
    let seta = gpio.get(4).map_err(|_| ErrorDeHardware::PinOcupado)?.into_input_pulldown();

    // --- CONFIGURACIÓN DE SALIDAS (Leds inicialmente apagados en Low) ---
    let led = gpio.get(18).map_err(|_| ErrorDeHardware::PinOcupado)?.into_output_low();

    // Si todo ha tenido éxito, empaquetamos el hardware listo en el OK
    Ok(PinesConfigurados {
        marcha,
        paro,
        seta,
        led,
    })
}

// 3. Fase de lectura del cobre hacia la memoria del PLC
pub fn leer_entradas_fisicas(pines: &PinesConfigurados) -> ImagenEntradas {
    // Al usar Pull-Up, el pin lee 'is_low()' cuando cierras el circuito (pulsado/activado)
   

    let estado_marcha = pines.marcha.is_high();
    let estado_paro = pines.paro.is_high();
    let estado_seta = pines.seta.is_high();

    ImagenEntradas {
        marcha: estado_marcha,
        paro: estado_paro,
        seta: estado_seta
    }
}

// 4. Fase de escritura de la memoria hacia los voltajes reales de los LEDs
pub fn escribir_salidas_fisicas(pines: &mut PinesConfigurados, salidas: &ImagenSalidas) {
   
        if salidas.led {
            // Si el bit en memoria es true, metemos 3.3V al LED
            pines.led.set_high();
        } else {
            // Si es false, lo forzamos a 0V
            pines.led.set_low();
        }
    
}

// 5. Parada de Emergencia Industrial (Watchdog / Parada segura)
pub fn forzar_apagado_seguridad(pines: &mut PinesConfigurados) {
    println!("[HARDWARE] ¡FORZANDO APAGADO ELÉCTRICO DE SEGURIDAD!");
    
    // CAMBIO AQUÍ: Añadimos 'mut' antes del símbolo '&'
    
    pines.led.set_low(); // ¡Ahora compilará perfectamente!
    
}

```

módulo:

**logica.rs**

```rust
use crate::estados::EstadoSistema;

// La Imagen de Entradas de 10 bits
#[derive(Debug, Clone, Copy)]
pub struct ImagenEntradas {
    pub marcha: bool,               // Pulsador de marcha
    pub paro: bool,                 // Pulsador de paro
    pub seta: bool,                 // Seta de emergencia
}

// La Imagen de Salidas de 8 bits
#[derive(Debug, Clone, Copy)]
pub struct ImagenSalidas {
    pub led: bool,          // Los 8 LEDs de salida
}

// Modificamos la función para que no devuelva nada (->), sino que altere las salidas directamente
pub fn ejecutar_logica(entradas: &ImagenEntradas, estado: &mut EstadoSistema, salidas: &mut ImagenSalidas) {
    
    // 1. Gestión de la Seta de Emergencia (Si se pulsa, seguridad primero)
    if entradas.seta {
        *estado = EstadoSistema::ParadaSegura(crate::estados::CodigoParada::PorPulsadorFisicoRojo);
    }

    // 2. Lógica de control con MEMORIA AUTOMÁTICA
    if *estado == EstadoSistema::CicloNormal {
        // Al no inicializar a false, el LED mantiene el valor que tuviera en el ciclo anterior
        if entradas.marcha {
            salidas.led = true;  // SET (Seta el bit en la memoria)
        }
        
        if entradas.paro {
            salidas.led = false; // RESET (Resetea el bit en la memoria)
        }
    } else {
        // Si el sistema cae por seguridad, forzamos el apagado de la memoria
        salidas.led = false;
        // Aquí apagarías el resto de tus 8 salidas: salidas.motor = false; salidas.valvula = false; etc.
    }
}
```

módulo:

**main.rs**

```rust
mod estados;
mod hardware;
mod logica;

use estados::EstadoSistema;
use logica::ImagenSalidas; // <-- CORREGIDO: Importamos la estructura de salidas
use std::time::{Duration, Instant};

fn main() {
    println!("--- ARRANQUE DEL SISTEMA: EXPERIMENTO 1 ---");

    // 1. Intentamos tomar el control del hardware analizando el Result
    match hardware::inicializar_pines() {
        Ok(mut pines) => {
            println!("Hardware listo. Iniciando bucle de control.");
            
            let mut estado_actual = EstadoSistema::CicloNormal;
            let mut contador_ciclos: u64 = 0;
            let tiempo_limite_watchdog = Duration::from_millis(10); // Límite: 10 ms

            // Una sola estructura para tus 8 salidas (escalable en el futuro)
            let mut tabla_salidas = ImagenSalidas { led: false }; 

            // EL BUCLE DE SCAN INFINITO DEL PLC
            loop {
                // A. Inicio del reloj del Watchdog para este ciclo
                let inicio_ciclo = Instant::now();
                contador_ciclos += 1;

                // B. REACCIÓN SEGÚN LA MÁQUINA DE ESTADOS
                match estado_actual {
                    EstadoSistema::CicloNormal => {
                        // 1. Leer Fase de Entradas
                        let entradas = hardware::leer_entradas_fisicas(&pines);

                        // 2. Ejecutar Fase de Programa (Modifica la tabla en memoria)
                        logica::ejecutar_logica(&entradas, &mut estado_actual, &mut tabla_salidas);

                        // 3. Actualizar Fase de Salidas (Volcado al cobre)
                        // CORREGIDO: Pasamos '&tabla_salidas' en vez de '&salidas'
                        hardware::escribir_salidas_fisicas(&mut pines, &tabla_salidas);
                        
                        println!("[Ciclo: {}] Lógica ejecutada. LED en memoria: {}", contador_ciclos, tabla_salidas.led);
                    }
                    
                    EstadoSistema::FalloWatchdog { tiempo_excedido_ms, ciclo_actual } => {
                        println!("ALERTA: Watchdog disparado en ciclo {} ({ }ms)!", ciclo_actual, tiempo_excedido_ms);
                        hardware::forzar_apagado_seguridad(&mut pines);
                        break; 
                    }
                    
                    EstadoSistema::ParadaSegura(origen) => {
                        println!("Parada ordenada del sistema por: {:?}", origen);
                        hardware::forzar_apagado_seguridad(&mut pines);
                        break; 
                    }
                }

                // C. EL VIGILANTE DEL WATCHDOG (Mide solo el tiempo de proceso, excluyendo el sueño de abajo)
                let tiempo_ciclo_real = inicio_ciclo.elapsed();
                if tiempo_ciclo_real > tiempo_limite_watchdog && estado_actual == EstadoSistema::CicloNormal {
                    estado_actual = EstadoSistema::FalloWatchdog {
                        tiempo_excedido_ms: tiempo_ciclo_real.as_millis() as u32,
                        ciclo_actual: contador_ciclos,
                    };
                }

                // Freno de ciclo de 1 segundo: Al reiniciar el bucle, 'inicio_ciclo' tomará un tiempo limpio
                std::thread::sleep(Duration::from_millis(1000));
            }
        }
        Err(error) => {
            println!("Fallo crítico al arrancar la maleta de hardware: {:?}", error);
        }
    }
    
    println!("--- SISTEMA APAGADO Y SEGURO ---");
}
```
---

## Conclusiones finales

Al completar este proyecto hemos comprobado por qué **Rust** es uno de los lenguajes modernos mejor preparados para la programación de sistemas embebidos y de control:

* **Separación estricta entre hardware y lógica:** Gracias a `ImagenEntradas` e `ImagenSalidas`, el módulo `logica.rs` es completamente independiente del hardware. Podríamos probar toda nuestra lógica de control en un PC convencional mediante tests unitarios sin necesidad de tener una Raspberry Pi conectada.
* **Seguridad garantizada por el sistema de tipos:** El uso de `enum` (`EstadoSistema` y `ErrorDeHardware`) obliga al compilador a verificar que contemplamos todos los escenarios posibles: desde un fallo de permisos en Linux o un pin ocupado, hasta la activación de la seta de emergencia o un exceso de tiempo en el ciclo.
* **Determinismo y supervisión con *Watchdog*:** Medir con `Instant::now()` exclusivamente el tiempo de procesamiento (excluyendo el retardo voluntario entre ciclos) nos permite detectar si alguna tarea se bloquea y llevar el sistema de inmediato a un estado seguro (`forzar_apagado_seguridad`).
* **Gestión segura de recursos (*Ownership*):** El controlador `PinesConfigurados` toma la propiedad exclusiva de los pines GPIO al arrancar. Si ocurre cualquier fallo grave y el bucle principal se interrumpe con `break`, Rust libera automáticamente los recursos al salir de `main`, dejando el hardware desenergizado y en estado seguro.
