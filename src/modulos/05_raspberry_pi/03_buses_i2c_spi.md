# Buses de comunicación I2C y SPI para sensores reales

Para leer sensores digitales complejos (como sensores de temperatura/humedad BME280, acelerómetros o pantallas OLED), la Raspberry Pi utiliza dos protocolos industriales síncronos integrados en `rppal`: **I2C** y **SPI**.

> **Nota previa — Activación de los buses I2C y SPI:**
> Por defecto, Raspberry Pi OS mantiene desactivados los buses de comunicación hardware para ahorrar recursos y proteger los pines GPIO. Antes de ejecutar cualquier programa en Rust que utilice sensores I2C o SPI, debes habilitarlos en la configuración del sistema:
>
> 1. Abre una terminal en tu Raspberry Pi y ejecuta:
>    ```bash
>    sudo raspi-config
>    ```
> 2. Navega con las flechas del teclado hasta **Interface Options** (*Opciones de interfaz*) y pulsa `Enter`.
> 3. Selecciona **I2C**, responde **Yes** (*Sí*) cuando te pregunte si deseas habilitar la interfaz ARM I2C y pulsa `Enter`.
> 4. Vuelve a entrar en **Interface Options**, selecciona **SPI**, responde **Yes** (*Sí*) para habilitarlo y pulsa `Enter`.
> 5. Selecciona **Finish** (o pulsa `Esc`) para salir del asistente.
>
> *(Opcional)* Puedes comprobar al instante que ambos buses están activos ejecutando `ls /dev/i2c* /dev/spidev*`; deberías ver dispositivos como `/dev/i2c-1` y `/dev/spidev0.0`.


## Bus I2C (2 cables: SDA y SCL)

El bus **I2C** permite conectar decenas de sensores compartiendo los mismos dos cables (GPIO 2 SDA y GPIO 3 SCL), identificando cada dispositivo mediante una **dirección hexadecimal de 7 bits** (por ejemplo, `0x76` para un sensor ambiental BME280):

```rust,ignore
use rppal::i2c::I2c;
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    // Abrimos el bus I2C principal (/dev/i2c-1)
    let mut i2c = I2c::new()?;

    // Seleccionamos la dirección del esclavo en el bus (ej. 0x76)
    i2c.set_slave_address(0x76)?;

    // Escribimos en el registro 0xD0 (registro de identificación del chip) y leemos 1 byte
    let mut buffer_respuesta = [0_u8; 1];
    i2c.write_read(&[0xD0], &mut buffer_respuesta)?;

    println!("ID de chip leído por I2C: 0x{:02X}", buffer_respuesta);
    Ok(())
}
```

## Bus SPI (Alta velocidad: MOSI, MISO, SCLK, CE)

Cuando necesitas transferir datos a mucha mayor velocidad (como pantallas TFT, convertidores analógico-digitales o módulos de radio), utilizas el bus **SPI** (*Serial Peripheral Interface*):

```rust,ignore
use rppal::spi::{Bus, Mode, SlaveSelect, Spi};
use std::error::Error;

fn main() -> Result<(), Box<dyn Error>> {
    // Inicializamos SPI0, selección de esclavo CE0, a 1 MHz en Modo 0
    let mut spi = Spi::new(Bus::Spi0, SlaveSelect::Ss0, 1_000_000, Mode::Mode0)?;

    let datos_salida = [0x01, 0x80, 0x00];
    let mut datos_entrada = [0_u8; 3];

    // SPI es full-duplex: envía y recibe bytes simultáneamente en cada ciclo de reloj
    spi.transfer(&mut datos_entrada, &datos_salida)?;

    println!("Bytes recibidos por SPI: {:?}", datos_entrada);
    Ok(())
}
```

