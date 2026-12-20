# Control de pines GPIO, PWM e interrupciones con `rppal`

En este capítulo aprenderemos a conectar el mundo del software en Rust con la electrónica física utilizando una Raspberry Pi. Veremos cómo configurar y controlar sus pines de propósito general (**GPIO**), tanto para **leer señales externas** (pulsadores o sensores) como para **actuar sobre dispositivos** (encender LEDs o regular la velocidad de motores mediante señales PWM). Además, abordaremos la gestión eficiente de eventos mediante **interrupciones por hardware**, evitando el consumo innecesario de CPU, y analizaremos cómo el diseño eléctrico del circuito determina la lógica de nuestro código.

Para interactuar con los 40 pines físicos de la Raspberry Pi, el *crate* de referencia en Rust es **`rppal`** (*Raspberry Pi Peripheral Access Library*).

```bash
cargo add rppal
```

---

## 1. Salidas digitales: Encender y apagar un LED

`rppal` utiliza la numeración **BCM** (el número de GPIO del chip Broadcom, no el número físico del pin en la placa). Además, gracias al sistema de propiedad (*ownership*) de Rust, cuando solicitas un pin con `.get(17)?`, **ninguna otra parte del programa puede volver a pedir el pin 17** mientras siga en uso, evitando conflictos de hardware en tiempo de compilación.

### Configuraciones de cableado para salidas (`into_output()`)

Según cómo conectemos la carga (por ejemplo, un LED con su resistencia limitadora) al pin configurado con `into_output()`, la lógica de activación cambia:

#### A) Lógica directa (Activo a nivel alto / *Active-High*)
El componente se conecta entre el pin GPIO y masa (`GND`).

```text
PIN GPIO ------o------| Resistencia |------| >| (LED) |------o---|| GND (0V)
```

* **Pin en estado alto (`set_high()` -> `3.3 V`):** Circula corriente desde el pin hacia masa. El dispositivo se **enciende** (`1` lógico).
* **Pin en estado bajo (`set_low()` -> `0 V`):** No hay diferencia de potencial. El dispositivo se **apaga** (`0` lógico).

#### B) Lógica inversa (Activo a nivel bajo / *Active-Low*)
El componente se conecta entre la alimentación positiva (`Vcc = 3.3 V`) y el pin GPIO (el pin actúa como sumidero de corriente o *sink*).

```text
Vcc (3.3V) ----o------| Resistencia |------| >| (LED) |------o--- PIN GPIO
```

* **Pin en estado bajo (`set_low()` -> `0 V`):** La corriente fluye desde `Vcc` hacia el pin. El dispositivo se **enciende** (`0` lógico activa la carga).
* **Pin en estado alto (`set_high()` -> `3.3 V`):** Ambos extremos están al mismo voltaje. El dispositivo se **apaga** (`1` lógico desactiva la carga).

### Ejemplo práctico de salida digital

```rust,ignore
use rppal::gpio::Gpio;
use std::error::Error;
use std::thread;
use std::time::Duration;

fn main() -> Result<(), Box<dyn Error>> {
    // Inicializamos el controlador GPIO
    let gpio = Gpio::new()?;

    // Configuramos el pin GPIO 17 como salida
    let mut pin_led = gpio.get(17)?.into_output();

    println!("Parpadeando LED en GPIO 17...");
    for _ in 0..5 {
        pin_led.set_high(); // 3.3V (Encendido en lógica directa)
        thread::sleep(Duration::from_millis(500));
        pin_led.set_low();  // 0V (Apagado en lógica directa)
        thread::sleep(Duration::from_millis(500));
    }

    Ok(())
} // Al salir de main, `rppal` resetea automáticamente el pin a su estado seguro por defecto
```

---

## 2. Entradas digitales e interrupciones: Leer un pulsador

Cuando un pin se configura como entrada, nunca debe quedar "al aire" (flotante), ya que captaría ruido electromagnético y daría lecturas aleatorias. Para fijar un estado eléctrico conocido en reposo y detectar cambios reales al accionar un pulsador, existen dos configuraciones principales según cómo conectemos el hardware externo.

### Configuraciones de cableado para entradas

#### A) Configuración *Pull-Up* (`into_input_pullup()`)
El pulsador se conecta entre el **PIN GPIO** y **masa (`GND`)**.

```text
                                   Pulsador
                                      __
PIN GPIO ------o--------------------o    o------o---|| GND (0 V)
```

* **Pulsador en reposo (abierto):** El pin lee un **`1` lógico** (`High` / `3.3 V`).
* **Pulsador presionado (cerrado):** El pin se conecta directamente a masa y lee un **`0` lógico** (`Low` / `0 V`).
* *Uso habitual:* Ideal para detectar **flancos de bajada** (`Trigger::FallingEdge`).

#### B) Configuración *Pull-Down* (`into_input_pulldown()`)
El pulsador se conecta entre el **PIN GPIO** y la alimentación positiva (**`Vcc = 3.3 V`**).

```text
                                   Pulsador
                                      __
PIN GPIO ------o--------------------o    o------o--- Vcc (3.3 V)
```

* **Pulsador en reposo (abierto):** El pin lee un **`0` lógico** (`Low` / `0 V`).
* **Pulsador presionado (cerrado):** El pin recibe tensión positiva y lee un **`1` lógico** (`High` / `3.3 V`).
* *Uso habitual:* Ideal para detectar **flancos de subida** (`Trigger::RisingEdge`).

*(Nota: Si utilizas una resistencia externa de pull-up o pull-down en tu placa, puedes inicializar el pin simplemente con `.into_input()`).*

### Ejemplo práctico con interrupciones por hardware

En lugar de comprobar un botón continuamente en un bucle gastando CPU (*polling*), `rppal` permite configurar **interrupciones por hardware** (`set_interrupt`) que duermen el hilo hasta que detectan el flanco configurado:

```rust,ignore
use rppal::gpio::{Gpio, Trigger};
use std::error::Error;
use std::time::Duration;

fn main() -> Result<(), Box<dyn Error>> {
    let gpio = Gpio::new()?;

    // Configuramos entrada pull-up (pulsador conectado a GND)
    let mut boton = gpio.get(27)?.into_input_pullup();

    // Configuramos interrupción al detectar flanco de bajada (FallingEdge) con antirrebote de 50 ms
    boton.set_interrupt(Trigger::FallingEdge, Some(Duration::from_millis(50)))?;

    println!("Esperando pulsación en GPIO 27 (Ctrl+C para salir)...");
    loop {
        // Espera eficiente sin consumir CPU hasta que se pulse el botón
        if let Some(evento) = boton.poll_interrupt(true, None)? {
            println!("🔘 ¡Botón pulsado! Flanco detectado: {:?}", evento.trigger);
        }
    }
}
```

---

## 3. Señales PWM: Control de brillo o servomotores

`rppal` permite generar señales **PWM** (*Pulse Width Modulation*) tanto por hardware (pines GPIO 12, 13, 18 y 19) como por software en cualquier pin. Variando el ciclo de trabajo (*duty cycle*) entre `0.0` (0%) y `1.0` (100%), podemos regular la potencia media entregada a una carga o controlar la posición de un servomotor:

```rust,ignore
use rppal::pwm::{Channel, Polarity, Pwm};
use std::error::Error;
use std::thread;
use std::time::Duration;

fn main() -> Result<(), Box<dyn Error>> {
    // Canal Pwm0 (GPIO 18), frecuencia 50 Hz, ciclo de trabajo inicial 0.0 (0%), polaridad normal
    let pwm = Pwm::with_frequency(Channel::Pwm0, 50.0, 0.0, Polarity::Normal, true)?;

    // Aumentamos gradualmente el ciclo de trabajo del 0% al 100%
    for paso in 0..=10 {
        let duty_cycle = paso as f64 / 10.0;
        pwm.set_duty_cycle(duty_cycle)?;
        println!("Ciclo de trabajo PWM: {:.0}%", duty_cycle * 100.0);
        thread::sleep(Duration::from_millis(200));
    }

    Ok(())
}
```

---

## Puntos clave del programa

Para consolidar lo visto en este apartado, ten en cuenta estos cuatro pilares fundamentales al trabajar con `rppal` en Rust:

1. **Seguridad y limpieza automática (RAII):** Gracias al patrón *Drop* de Rust, cuando las variables `pin_led`, `boton` o `pwm` salen de ámbito al finalizar el programa, `rppal` libera los recursos y devuelve los pines a un estado seguro de entrada de forma automática, evitando cortocircuitos accidentales en futuras ejecuciones.
2. **Coherencia entre hardware y software:** El nivel lógico (`1` o `0`) que lee o escribe tu código depende directamente del cableado físico. Si cableas un pulsador a `GND`, debes usar `into_input_pullup()` y vigilar `FallingEdge`; si lo cableas a `3.3 V`, debes usar `into_input_pulldown()` y vigilar `RisingEdge`.
3. **Eficiencia energética con `poll_interrupt`:** Usar interrupciones en lugar de bucles infinitos leyendo el pin (`read()`) reduce el uso de CPU prácticamente al **0%** mientras el sistema espera interacción física. Además, el parámetro `Some(Duration::from_millis(50))` aplica un filtro antirrebote (*debounce*) por software para evitar lecturas múltiples por cada pulsación mecánica.
4. **Cuidado con los niveles de tensión (`3.3 V`):** Los pines GPIO de la Raspberry Pi trabajan estrictamente a **3.3 V** y **no son tolerantes a 5 V**. Conectar directamente una señal de 5 V a una entrada o exigir demasiada corriente a una salida puede dañar permanentemente el procesador.

## Congiguración interna de entradas / salidas

Cuando abordamos un proyecto real somos libres de configurar mediante softawre cada pin GPIO como entrada o salida y cablearlo al hardware que queramos (pulsador, interruptor, led,...).

No obstante, para facilitar las instrucciones de congiguración en el programa es conveniente mantener una cierta repetición en las misma.

En la mayoría de ejemplos, hemos seguido la siguiente configuración en el cableado.

**Conexión pulsadores e interruptores (entradas)**

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/pi/ejemplo_configuracion_interna_entradas.png" alt="grupo 1" width="640" style="mix-blend-mode: lighten;">
</div>

**Conexión de leds (salidas)**

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/pi/ejemplo_configuracion_interna_salidas.png" alt="grupo 1" width="640" style="mix-blend-mode: lighten;">
</div>