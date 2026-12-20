# Gráficos Vectoriales y Animación en Tiempo Real con `Painter`

Cuando necesitas mostrar señales de sensores, ancho de banda o indicadores personalizados (como un LED de estado o un osciloscopio), puedes dibujar directamente primitivas vectoriales aceleradas por GPU mediante **`egui::Painter`**.

Además de botones, paneles y formularios, **`egui`** incluye la API de dibujo vectorial de bajo nivel  **`Painter`**, capaz de renderizar líneas, círculos, polígonos y texto directamente sobre la GPU a 60 FPS.

En este ejemplo construiremos un **osciloscopio digital en tiempo real** que simula una señal senoidal continua, almacena un historial deslizante de muestras y dibuja la onda de forma fluida en pantalla.

## Cómo funciona `ui.allocate_painter`

1. Reservas un rectángulo en el layout indicando su tamaño deseado y si responde a clics (`egui::Sense`).
2. Obtienes el objeto `painter` y el rectángulo real asignado (`rect`).
3. Dibujas líneas, círculos, rectángulos o polígonos usando coordenadas relativas a `rect.min` y `rect.max`.

## Creación del proyecto y dependencias

Crea un nuevo proyecto binario con Cargo y añade `eframe` como única dependencia externa (`VecDeque` forma parte de la biblioteca estándar `std::collections`):

```bash
cargo new osciloscopio_egui
cd osciloscopio_egui

cargo add eframe
```

---

## Código completo

```rust,ignore
use eframe::egui::{self, Color32, Pos2, Stroke, Vec2};
use std::collections::VecDeque;

fn main() -> eframe::Result {
    let opciones = eframe::NativeOptions {
        viewport: egui::ViewportBuilder::default()
            .with_inner_size([540.0, 270.0]) // Tamaño ajustado al lienzo de 500x200
            .with_resizable(false),
        ..Default::default()
    };

    eframe::run_native(
        "Osciloscopio Vectorial",
        opciones,
        Box::new(|_cc| Ok(Box::<GraficaSenal>::default())),
    )
}

struct GraficaSenal {
    muestras: VecDeque<f32>,
    fase: f32,
}

impl Default for GraficaSenal {
    fn default() -> Self {
        Self {
            muestras: VecDeque::from(vec![0.5; 100]),
            fase: 0.0,
        }
    }
}

impl eframe::App for GraficaSenal {
    fn update(&mut self, ctx: &egui::Context, _frame: &mut eframe::Frame) {
        // Generamos una onda senoidal simulada en cada fotograma
        self.fase += 0.08;
        let nuevo_valor = (self.fase.sin() + 1.0) * 0.5; // Normalizado entre 0.0 y 1.0
        self.muestras.pop_front();
        self.muestras.push_back(nuevo_valor);

        // Solicitamos repintado continuo para animación fluida
        ctx.request_repaint();

        egui::CentralPanel::default().show(ctx, |ui| {
            ui.heading("Osciloscopio Vectorial con Painter");

            // 1. Reservamos un lienzo de 500x200 píxeles
            let (respuesta, painter) =
                ui.allocate_painter(Vec2::new(500.0, 200.0), egui::Sense::hover());
            let rect = respuesta.rect;

            // 2. Pintamos el fondo oscuro del osciloscopio
            painter.rect_filled(rect, 6.0, Color32::from_rgb(20, 24, 32));

            // 3. Convertimos las muestras en coordenadas (X, Y) dentro del rectángulo
            let paso_x = rect.width() / (self.muestras.len() - 1) as f32;
            let puntos: Vec<Pos2> = self
                .muestras
                .iter()
                .enumerate()
                .map(|(i, &val)| {
                    let x = rect.left() + (i as f32 * paso_x);
                    // En pantalla, Y=0 está arriba, por eso restamos desde rect.bottom()
                    let y = rect.bottom() - (val * rect.height() * 0.8 + rect.height() * 0.1);
                    Pos2::new(x, y)
                })
                .collect();

            // 4. Dibujamos toda la línea de golpe
            painter.add(egui::Shape::line(
                puntos,
                Stroke::new(2.5, Color32::from_rgb(0, 230, 118)),
            ));
        });
    }
}
```

### Claves técnicas y explicación del funcionamiento

#### La función `main()` y el tamaño fijo
* En `ViewportBuilder`, configuramos una ventana de `540x270` píxeles (dejando un pequeño margen alrededor de nuestro lienzo de `500x200`) y usamos `.with_resizable(false)` porque el tamaño del osciloscopio en este ejemplo es fijo.

#### Ventana deslizante eficiente con `VecDeque<f32>`
* Para simular el desplazamiento continuo de la señal de derecha a izquierda necesitamos eliminar el dato más antiguo y añadir uno nuevo al final en cada fotograma.
* Si usáramos un `Vec` normal, `vec.remove(0)` tendría que desplazar en memoria los 99 elementos restantes en cada fotograma ($O(n)$). Al usar **`VecDeque`** (una cola doblemente terminada o *ring buffer*), tanto `pop_front()` como `push_back()` tienen coste constante **$O(1)$**.

#### Animación continua con `ctx.request_repaint()`
* Por defecto, `egui` ahorra CPU y batería repintando la ventana **solo** cuando detecta interacción del usuario (movimiento del ratón o pulsaciones de teclado).
* En aplicaciones de telemetría, videojuegos o gráficas en vivo, llamamos a **`ctx.request_repaint()`** dentro de `update` para indicarle a `eframe` que vuelva a ejecutar `update` inmediatamente en el siguiente ciclo de refresco del monitor.

#### Matemáticas de coordenadas y el `Painter`
1. **Reserva de espacio (`ui.allocate_painter`):** Le pide al sistema de maquetación de `egui` un rectángulo libre de `500x200` píxeles (`respuesta.rect`) y nos entrega el pincel (`painter`) recortado automáticamente a los límites de ese rectángulo.
2. **Normalización de la onda:** La función `sin()` devuelve valores entre `-1.0` y `1.0`. Con `(self.fase.sin() + 1.0) * 0.5` la reescalamos al rango **`0.0 ..= 1.0`**, mucho más cómodo para calcular porcentajes de altura.
3. **Inversión del eje vertical ($Y$):** En gráficos por ordenador, el origen `(0, 0)` está en la **esquina superior izquierda** y la coordenada `Y` crece hacia abajo. Por ello, para que los valores altos de la onda aparezcan arriba, partimos desde el borde inferior (`rect.bottom()`) y restamos la altura calculada (aplicando un factor `0.8` y un margen `0.1` para dejar un 10 % de aire arriba y abajo).
4. **Renderizado en lote (`egui::Shape::line`):** En lugar de hacer 99 llamadas individuales para dibujar pequeños segmentos sueltos, pasamos todo el `Vec<Pos2>` de una sola vez a `Shape::line`. Esto permite a `egui` triangular toda la polilínea en una única operación gráfica con uniones suaves entre segmentos.

La imagen del osciloscopio que debes obtener al ejecutar el programa es la siguiente:

<div style="max-width: 82ch; text-align: center; margin: 20px 0;">
  <img src="../../imagenes/eframe_02.png" alt="Ventana egui" width="540" style="mix-blend-mode: lighten;">
</div>

