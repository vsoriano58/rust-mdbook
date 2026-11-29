# Layouts avanzados, paneles y widgets personalizados

Para que una aplicación de escritorio resulte ordenada y profesional, `egui` divide la ventana mediante **Paneles** (*Panels*) y **Contenedores** (*Layouts*).

## La regla de oro del orden de paneles

En `egui`, el espacio disponible de la ventana se va recortando a medida que añades paneles. Por ello, **debes declarar los paneles en este orden estricto**:

1. **`TopBottomPanel`** (barras de menú arriba o barras de estado abajo).
2. **`SidePanel`** (barras laterales izquierda o derecha).
3. **`CentralPanel`** (siempre en último lugar: ocupa todo el espacio restante).

## Rejillas (`egui::Grid`) y Controles

Dentro de cualquier panel puedes alinear formularios perfectamente usando **`egui::Grid`** y combinar controles interactivos como deslizadores (`Slider`), casillas (`Checkbox`) o listas desplegables (`ComboBox`):

## Creación del proyecto y dependencias

Crea un nuevo proyecto binario y añade `eframe` (que ya reexporta `egui` en su interior, por lo que no necesitas añadir ambos por separado):

```bash
cargo new consola_red_gui
cd consola_red_gui

cargo add eframe
```

---

### Código completo

```rust,ignore
use eframe::egui;

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([680.0, 420.0]) // Tamaño inicial de la ventana
            .with_min_inner_size([500.0, 300.0]),
        ..Default::default()
    };

    eframe::run_native(
        "Consola de Control de Red",
        opciones,
        Box::new(|_cc| Ok(Box::<PanelConfiguracion>::default())),
    )
}

#[derive(PartialEq)]
enum Protocolo {
    Tcp,
    Udp,
}

struct PanelConfiguracion {
    puerto: u16,
    auto_reconectar: bool,
    protocolo: Protocolo,
    log_eventos: Vec<String>,
}

impl Default for PanelConfiguracion {
    fn default() -> Self {
        Self {
            puerto: 9000,
            auto_reconectar: true,
            protocolo: Protocolo::Udp,
            log_eventos: vec![String::from("Sistema iniciado correctamente.")],
        }
    }
}

impl eframe::App for PanelConfiguracion {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // 1. Barra superior
        egui::TopBottomPanel::top("barra_superior").show(ctx, |ui| {
            ui.horizontal(|ui| {
                ui.heading("⚡ Consola de Control de Red");
                ui.separator();
                ui.label(format!("Puerto activo: {}", self.puerto));
            });
        });

        // 2. Panel lateral izquierdo con Grid
        egui::SidePanel::left("panel_ajustes").min_width(220.0).show(ctx, |ui| {
            ui.heading("Ajustes");
            ui.add_space(8.0);

            egui::Grid::new("grid_config")
                .num_columns(2)
                .spacing([10.0, 8.0])
                .show(ui, |ui| {
                    ui.label("Puerto:");
                    ui.add(egui::DragValue::new(&mut self.puerto).range(1024..=65535));
                    ui.end_row();

                    ui.label("Protocolo:");
                    egui::ComboBox::from_id_salt("combo_proto")
                        .selected_text(if self.protocolo == Protocolo::Tcp { "TCP" } else { "UDP" })
                        .show_ui(ui, |ui| {
                            ui.selectable_value(&mut self.protocolo, Protocolo::Tcp, "TCP");
                            ui.selectable_value(&mut self.protocolo, Protocolo::Udp, "UDP");
                        });
                    ui.end_row();
                });

            ui.add_space(10.0);
            ui.checkbox(&mut self.auto_reconectar, "Reconexión automática");

            if ui.button("Registrar prueba").clicked() {
                self.log_eventos.push(format!("Prueba en puerto {}", self.puerto));
            }
        });

        // 3. Panel central (siempre el último)
        egui::CentralPanel::default().show(ctx, |ui| {
            ui.heading("Registro de Actividad");
            ui.separator();

            // Área con barra de desplazamiento automático para listas largas
            egui::ScrollArea::vertical().stick_to_bottom(true).show(ui, |ui| {
                for linea in &self.log_eventos {
                    ui.monospace(linea);
                }
            });
        });
    }
}
```

---

### Claves rápidas y anatomía del programa

#### La función `main()` y el arranque de la ventana
* **`eframe::Result`:** Es el alias de retorno estándar que devuelve `run_native`, permitiendo propagar errores de inicialización gráfica o de ventana de forma limpia.
* **`ViewportBuilder`:** Configura las propiedades de la ventana nativa del sistema operativo. Aquí fijamos unas dimensiones iniciales de `680x420` píxeles y un límite mínimo (`500x300`) para evitar que los controles se solapen si el usuario encoge la ventana.
* **`Box::new(|_cc| Ok(Box::<PanelConfiguracion>::default()))`:** Es el *closure* constructor de la aplicación (`AppCreator`). El parámetro `_cc` (*CreationContext*) permite personalizar fuentes, temas o recuperar estado persistente antes de dibujar el primer fotograma.

#### El estado de la aplicación (`PanelConfiguracion`)
* En `egui`, **tú eres el único dueño del estado**: los *widgets* (botones, cajas de texto, desplegables) no guardan valores por sí mismos, sino que leen y modifican directamente los campos de tu `struct` mediante referencias mutables (`&mut self.puerto`).
* Al derivar `#[derive(PartialEq)]` en el `enum Protocolo`, `egui` puede comparar automáticamente qué opción está seleccionada en el `ComboBox` sin necesidad de escribir lógica manual.

#### El bucle de renderizado (`eframe::App::update`)
El método `update` se ejecuta cada vez que la interfaz necesita redibujarse (al mover el ratón, pulsar una tecla o recibir un evento). En cada ejecución se reconstruye toda la interfaz de arriba abajo:

1. **Orden estricto de los paneles:**
   * Primero se declaran los paneles perimetrales (`TopBottomPanel`, `SidePanel`), que reservan su franja en los bordes de la ventana.
   * **`CentralPanel` debe declararse siempre en último lugar**, ya que ocupa automáticamente todo el espacio rectangular restante que hayan dejado libres los paneles anteriores.
2. **Maquetación tabular (`egui::Grid`):**
   * Permite alinear etiquetas y controles en columnas limpias sin cálculos manuales de píxeles. Cada fila se cierra explícitamente llamando a `ui.end_row()`.
3. **Controles interactivos sin *callbacks*:**
   * En lugar de registrar funciones *listener* como en otros *frameworks*, en `egui` preguntas directamente en un `if` qué ocurrió en ese fotograma: `if ui.button("Registrar prueba").clicked() { ... }`.
   * Del mismo modo, `DragValue` permite modificar el número del puerto tanto arrastrando el ratón lateralmente como haciendo doble clic para escribirlo con el teclado, respetando el rango `1024..=65535`.
4. **Registro con desplazamiento automático (`ScrollArea`):**
   * Al activar `.stick_to_bottom(true)`, la barra de desplazamiento baja automáticamente cada vez que se añade una nueva línea a `log_eventos`, replicando el comportamiento de una consola o terminal real.

La imagen de la consola que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/eframe_01.png" alt="Ventana egui" width="680" style="mix-blend-mode: lighten;">
</div>

