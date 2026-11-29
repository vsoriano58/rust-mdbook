# Primeros pasos en GUI nativa con `eframe` (`egui`)

**`egui`** es una de las librerías de interfaz gráfica más populares de Rust, y **`eframe`** es su *framework* oficial para crear ventanas nativas multiplataforma (Windows, Linux, macOS e incluso WebAssembly).

## ¿Qué es una GUI de Modo Inmediato (*Immediate Mode*)?

A diferencia de las interfaces tradicionales basadas en eventos y árboles de objetos complejos, en `egui` **toda la interfaz se redibuja desde cero en cada fotograma** dentro de la función `update`. 

Esto encaja de maravilla con las reglas de propiedad de Rust, ya que no necesitas callbacks complejos ni punteros compartidos por toda la pantalla: simplemente lees y modificas los campos de tu `struct` principal directamente.

## Instalación

```bash
cargo add eframe
```

## Estructura básica de una ventana `eframe`

```rust,no_run
use eframe::egui;

// 1. Definimos el estado de nuestra aplicación en una struct normal
#[derive(Default)]
struct MiAplicacion {
    nombre: String,
    contador: i32,
}

// 2. Implementamos el trait `eframe::App`
impl eframe::App for MiAplicacion {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        egui::CentralPanel::default().show(ctx, |ui| {
            ui.heading("Mi primera ventana en Rust 🦀");
            ui.separator();

            ui.horizontal(|ui| {
                ui.label("Tu nombre:");
                ui.text_edit_singleline(&mut self.nombre);
            });

            if !self.nombre.is_empty() {
                ui.label(format!("¡Hola, {}!", self.nombre));
            }

            ui.add_space(10.0);

            if ui.button("Incrementar contador").clicked() {
                self.contador += 1;
            }
            ui.label(format!("Valor actual: {}", self.contador));
        });
    }
}

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions::default();
    eframe::run_native(
        "Demo eframe",
        opciones,
        Box::new(|_cc| Ok(Box::<MiAplicacion>::default())),
    )
}
```

### Un primer vistazo a las interfaces gráficas con `egui` y `eframe`

Aunque exploraremos **`egui`** (la librería de interfaz gráfica) y **`eframe`** (el *framework* que crea la ventana nativa en Windows, Linux o macOS) con todo lujo de detalles en el **Módulo 3 (Temas especializados)**, merece la pena que conozcas ya su existencia, ejecutes este ejemplo en tu ordenador y te familiarices con su filosofía.

A diferencia de otras librerías clásicas donde creas objetos de botón y les asocias eventos complejos, `egui` funciona en **modo inmediato (*Immediate Mode*)**: la interfaz se redibuja entera en cada fotograma a partir del estado actual de tus variables.

#### Conceptos clave que ya puedes observar en este código

1. **El latido de la ventana: `fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame)`**
   Este método es el corazón de la aplicación. Si el hardware y el sistema operativo lo permiten, **se ejecuta continuamente a la tasa de refresco de tu monitor** (por ejemplo, 60 veces por segundo en una pantalla de 60 Hz, o 144 veces en una de 144 Hz) o cada vez que mueves el ratón o pulsas una tecla:
   * **`&mut self`:** Te da acceso directo y mutable a los datos de tu `struct` (`nombre` y `contador`) para leerlos y modificarlos al vuelo.
   * **`ctx: &egui::Context`:** Es el contexto global de `egui`; controla el estado de la interfaz, los temas visuales, las fuentes y el redibujado.
   * **`_frame: &mut eframe::Frame`:** Representa la ventana nativa del sistema operativo (permite cambiar el tamaño de la ventana, cerrarla, etc.). Lleva un guion bajo (`_`) porque en este ejemplo sencillo aún no lo necesitamos.

2. **El lienzo principal: `egui::CentralPanel::default().show(ctx, |ui| { ... })`**
   Antes de dibujar texto o botones necesitamos un contenedor. `CentralPanel` ocupa todo el espacio disponible de la ventana (descontando barras laterales o superiores si las hubiera) y nos entrega un cierre (*closure*) con el parámetro **`ui`**. Esa variable `ui` (*User Interface*) es nuestro pincel: todo lo que invoquemos sobre ella se irá colocando de arriba abajo dentro de ese panel central.

3. **Dibujar y capturar eventos en dos líneas**
   Fíjate en la elegancia y simplicidad de este bloque:
   ```rust
   if ui.button("Incrementar contador").clicked() {
       self.contador += 1;
   }
   ```
   En una sola llamada `ui.button(...)` hace dos cosas: **dibuja** el botón en pantalla en ese fotograma y **devuelve una respuesta** (`Response`) que nos dice qué ha ocurrido con él. Si en ese instante el usuario ha hecho clic (`.clicked()`), entramos en el `if` y sumamos `1` a nuestra variable. En el siguiente fotograma (milisegundos después), `ui.label(...)` leerá el nuevo valor y lo pintará actualizado.

4. **Polimorfismo en memoria dinámica: `Box::new(|_cc| Ok(Box::<MiAplicacion>::default()))`**
   Esta línea al final de `main` parece intimidante, pero es un ejemplo perfecto de cómo Rust gestiona aplicaciones de cualquier tamaño de forma uniforme:
   * `eframe::run_native` no sabe de antemano cuánto ocupará en memoria tu `struct` (`MiAplicacion` podría tener dos campos hoy y quinientos mañana).
   * Para resolverlo sin complicarse, `eframe` nos pide que envolvamos nuestra aplicación dentro de un **`Box<dyn eframe::App>`**: un puntero inteligente en el *heap* (memoria dinámica) que siempre tiene un **tamaño fijo y constante** en la pila, independientemente de lo grande o compleja que sea tu aplicación por dentro.
   * El parámetro `_cc` (*CreationContext*) nos serviría para configurar estilos o cargar fuentes al arrancar, aunque aquí lo ignoramos usando `default()`.

> **Nota:** No te preocupes si la sintaxis de `Box` o de los cierres (`|ui|`) te resulta densa ahora mismo; la mayoría de estos mecanismos los repasaremos con calma cuando lleguemos al **Módulo 3**. De momento, disfruta viendo cómo con apenas 35 líneas de Rust puro tienes una aplicación de escritorio real y multiplataforma funcionando.

