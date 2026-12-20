# Métodos y funciones asociadas

Las estructuras definen los datos, pero para darles comportamiento definimos **métodos** dentro de un bloque **`impl`** (*implementation*).

A diferencia de otros lenguajes, en Rust los datos (`struct`) y el comportamiento (`impl`) se escriben en bloques separados, manteniendo el código muy organizado.

## Métodos (`&self`, `&mut self` y `self`)

Un método es una función definida dentro de un bloque `impl` cuyo **primer parámetro es siempre alguna variante de `self`**, que representa la instancia sobre la que se llama al método:

* **`&self`:** Toma una referencia inmutable (solo lectura). Es el caso más habitual.
* **`&mut self`:** Toma una referencia mutable cuando el método necesita modificar los campos de la estructura.
* **`self`:** Toma la propiedad (*Ownership*) de la instancia y la consume (poco frecuente, útil cuando el método transforma la estructura en otra cosa).

```rust
struct Rectangulo {
    ancho: u32,
    alto: u32,
}

impl Rectangulo {
    // Método de solo lectura (&self)
    fn area(&self) -> u32 {
        self.ancho * self.alto
    }

    // Método que modifica la instancia (&mut self)
    fn escalar(&mut self, factor: u32) {
        self.ancho *= factor;
        self.alto *= factor;
    }

    // Método que recibe parámetros adicionales
    fn puede_contener(&self, otro: &Rectangulo) -> bool {
        self.ancho > otro.ancho && self.alto > otro.alto
    }
}

fn main() {
    let mut rect1 = Rectangulo { ancho: 10, alto: 20 };
    let rect2 = Rectangulo { ancho: 5, alto: 10 };

    println!("Área inicial: {}", rect1.area());
    rect1.escalar(2);
    println!("Área escalada: {}", rect1.area());
    println!("¿Cabe rect2 dentro de rect1?: {}", rect1.puede_contener(&rect2));
}
```

## Funciones asociadas (Constructores)

Dentro de un bloque `impl` también puedes definir funciones que **no reciben `self`**. Se llaman **funciones asociadas** y se invocan usando dos puntos dobles `::` sobre el nombre del tipo.

El uso más común es crear constructores llamados por convención **`new`**:

```rust
struct Configuracion {
    puerto: u16,
    max_hilos: usize,
}

impl Configuracion {
    // Función asociada (constructor)
    fn new(puerto: u16) -> Self {
        Self {
            puerto,
            max_hilos: 4, // Valor por defecto
        }
    }
}

fn main() {
    // Llamamos con :: en lugar de punto
    let config = Configuracion::new(8080);
    println!("Puerto: {}, Hilos: {}", config.puerto, config.max_hilos);
}
```

> **Nota:** Dentro de un bloque `impl`, la palabra **`Self`** (con mayúscula) es un alias del propio tipo de la estructura (`Configuracion` en este caso).
