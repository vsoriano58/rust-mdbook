# Control de pines GPIO, PWM e interrupciones con `rppal`

Para interactuar con los 40 pines físicos (GPIO) de la Raspberry Pi, el *crate* de referencia en Rust es **`rppal`** (*Raspberry Pi Peripheral Access Library*).

```bash
cargo add rppal
```

## 1. Salidas digitales (Encender y apagar un LED)

`rppal` utiliza la numeración **BCM** (el número de GPIO del chip Broadcom, no el número físico del pin en la placa). Además, gracias al sistema de propiedad de Rust, cuando pides un pin con `.get(17)?`, **nadie más en el programa puede volver a pedir el pin 17** mientras siga en uso, evitando conflictos de hardware:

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
        pin_led.set_high(); // 3.3V (Encendido)
        thread::sleep(Duration::from_millis(500));
        pin_led.set_low();  // 0V (Apagado)
        thread::sleep(Duration::from_millis(500));
    }

    Ok(())
} // Al salir de main, `rppal` resetea automáticamente el pin a su estado seguro por defecto
```

## 2. Entradas digitales e interrupciones (Leer un pulsador)

En lugar de comprobar un botón continuamente en un bucle gastando CPU (*polling*), `rppal` permite configurar **interrupciones por hardware** (`set_interrupt`) que duermen el hilo hasta que detectan un flanco de subida o bajada:

```rust,ignore
use rppal::gpio::{Gpio, Trigger};
use std::error::Error;
use std::time::Duration;

fn main() -> Result<(), Box<dyn Error>> {
    let gpio = Gpio::new()?;

    // Activamos la resistencia pull-up interna: el pin lee High en reposo y Low al pulsar a GND
    let mut boton = gpio.get(27)?.into_input_pullup();

    // Configuramos interrupción al detectar flanco de bajada (FallingEdge)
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

## 3. Señales PWM (Control de brillo o servomotores)

`rppal` permite generar señales **PWM** (*Pulse Width Modulation*) tanto por hardware (pines GPIO 12, 13, 18 y 19) como por software en cualquier pin:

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

