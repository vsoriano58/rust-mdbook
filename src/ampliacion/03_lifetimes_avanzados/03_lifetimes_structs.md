# Lifetimes en Estructuras (`struct`) y bloques `impl`

Hasta ahora, todas las estructuras que hemos creado eran propietarias de sus datos (usaban `String`, `Vec<T>`, `i32`, etc.). Pero en ocasiones, por rendimiento, quieres que una estructura guarde **una referencia (`&str` o `&[u8]`)** a un dato que pertenece a otra parte del programa sin hacer copias.

Siempre que una `struct` contenga al menos una referencia en sus campos, **es obligatorio declarar un parámetro de lifetime en la definición de la estructura**.

## Sintaxis en `struct` e `impl`

```rust
// La estructura `VistaPaquete` no puede vivir más tiempo que los bytes a los que apunta
struct VistaPaquete<'a> {
    cabecera: &'a str,
    carga_util: &'a str,
}

// Debemos declarar <'a> tanto después de `impl` como después del nombre del tipo
impl<'a> VistaPaquete<'a> {
    fn mostrar(&self) {
        println!("[{}] -> {}", self.cabecera, self.carga_util);
    }

    // Aquí aplica la Regla 3 de elisión: el retorno toma el lifetime de &self
    fn obtener_cabecera(&self) -> &str {
        self.cabecera
    }
}

fn main() {
    let trama_cruda = String::from("HEADER_TCP:DATOS_DEL_SENSOR");

    if let Some((cab, datos)) = trama_cruda.split_once(':') {
        let paquete = VistaPaquete {
            cabecera: cab,
            carga_util: datos,
        };

        paquete.mostrar();
        println!("Cabecera extraída: {}", paquete.obtener_cabecera());
    }
    // `paquete` muere antes o al mismo tiempo que `trama_cruda`: 100% seguro.
}
```

> **Consejo práctico:** Mientras estés diseñando tus primeras aplicaciones, almacenar tipos propietarios (`String` en lugar de `&'a str`) dentro de tus `struct` simplificará mucho tu código. Reserva los lifetimes en estructuras para parsers de alto rendimiento o vistas temporales donde evitar copias sea crítico.

