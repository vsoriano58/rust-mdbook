# 26. Despacho Estático vs. Dinámico (Monomorphization y VTables)

> Qué ocurre exactamente en el binario cuando usas genéricos (`fn procesar<T: Trait>`) frente a objetos rasgo (`&dyn Trait` o `Box<dyn Trait>`), y cómo se construye una tabla virtual en memoria.

Uno de los pilares de la filosofía de Rust son las **abstracciones de coste cero (*zero-cost abstractions*)**: puedes escribir código altamente genérico y reutilizable sin pagar penalizaciones de rendimiento en tiempo de ejecución.

Sin embargo, cuando utilizamos `traits` para lograr polimorfismo, Rust nos obliga a tomar una decisión arquitectónica explícita entre dos mecanismos muy distintos: el **despacho estático** (mediante genéricos `T: Trait` o `impl Trait`) y el **despacho dinámico** (mediante objetos de trait `dyn Trait`).

En este monográfico abriremos el compilador y la memoria de un proceso en ejecución para ver qué generan exactamente la **monomorfización** y las **VTables (*Virtual Method Tables*)**, qué ocurre a nivel de CPU y caché, y cómo elegir la herramienta adecuada en cada escenario.

---

## El escenario común: un sistema de alertas

Para comparar ambos mundos bajo el microscopio, definiremos un `trait` sencillo llamado `Notificador` implementado por dos estructuras con tamaños en memoria completamente diferentes:

```rust
trait Notificador {
    fn enviar(&self, mensaje: &str);
}

// Ocupa 24 bytes en el Stack (un String)
struct Email {
    direccion: String,
}

impl Notificador for Email {
    fn enviar(&self, mensaje: &str) {
        println!("📧 Email a {}: {}", self.direccion, mensaje);
    }
}

// Ocupa solo 8 bytes en el Stack (un u64)
struct Sms {
    telefono: u64,
}

impl Notificador for Sms {
    fn enviar(&self, mensaje: &str) {
        println!("📱 SMS al {}: {}", self.telefono, mensaje);
    }
}
```

Ahora queremos escribir una función `alertar` que reciba cualquier `Notificador` y llame a `.enviar()`. Aquí es donde los caminos se bifurcan.

---

## Despacho Estático: Monomorfización (*Monomorphization*)

Cuando escribimos la función utilizando genéricos (`<T: Notificador>` o su sintaxis abreviada `impl Notificador`), estamos pidiendo **despacho estático**:

```rust
fn alertar_estatico<T: Notificador>(canal: &T, texto: &str) {
    canal.enviar(texto);
}

fn main() {
    let correo = Email { direccion: String::from("ana@ejemplo.com") };
    let movil = Sms { telefono: 600123456 };

    alertar_estatico(&correo, "Servidor iniciado");
    alertar_estatico(&movil, "Temperatura alta");
}
```

### ¿Qué hace el compilador por debajo?
Durante la compilación, `rustc` aplica un proceso llamado **monomorfización** (literalmente: "convertir una forma genérica en muchas formas concretas"). El compilador inspecciona todos los tipos reales con los que llamas a `alertar_estatico` y **clona y especializa el código máquina de la función para cada tipo**:

```text
Código fuente genérico:
  fn alertar_estatico<T: Notificador>(canal: &T, texto: &str)

Código máquina generado en el binario tras monomorfización:
  ├── fn alertar_estatico_Email(canal: &Email, texto: &str) { Email::enviar(...) }
  └── fn alertar_estatico_Sms(canal: &Sms, texto: &str)     { Sms::enviar(...) }
```

### Ventajas y costes de la monomorfización
* **Velocidad máxima (Coste cero):** La CPU sabe exactamente qué dirección de memoria saltar (`CALL alertar_estatico_Email`). No hay búsquedas intermedias.
* **Optimización agresiva (*Inlining*):** Al conocer la función exacta en tiempo de compilación, LLVM puede incrustar (*inline*) el cuerpo de `Email::enviar` directamente dentro de `main`, eliminando incluso el salto de llamada a función.
* **El precio (*Code Bloat*):** Si llamas a una función genérica compleja con 50 tipos diferentes, el compilador generará 50 copias en el binario final. Esto aumenta el tiempo de compilación y el tamaño del ejecutable (lo que en casos extremos puede saturar la caché de instrucciones L1 de la CPU).
* **Limitación estructural:** No puedes guardar `Email` y `Sms` mezclados dentro de un mismo `Vec<T>`, porque un vector exige que todos sus elementos tengan exactamente el mismo tamaño en memoria.

---

## Despacho Dinámico: `dyn Trait` y las *VTables*

¿Qué ocurre si necesitamos una lista heterogénea (`Vec`) con distintos notificadores cargados dinámicamente en tiempo de ejecución (por ejemplo, desde un archivo de configuración)? Aquí entramos en el terreno del **despacho dinámico** mediante `dyn Notificador`:

```rust
fn alertar_dinamico(canal: &dyn Notificador, texto: &str) {
    canal.enviar(texto);
}

fn main() {
    let canales: Vec<Box<dyn Notificador>> = vec![
        Box::new(Email { direccion: String::from("ana@ejemplo.com") }),
        Box::new(Sms { telefono: 600123456 }),
    ];

    for canal in &canales {
        alertar_dinamico(canal.as_ref(), "Alerta crítica del sistema");
    }
}
```

### Anatomía en memoria: el Puntero Ancho (*Fat Pointer*)
A diferencia de una referencia normal `&Email` (que mide 8 bytes en sistemas de 64 bits porque solo guarda una dirección de memoria), una referencia dinámica **`&dyn Notificador` (o `Box<dyn Notificador>`) mide 16 bytes**.

Se denomina **puntero ancho (*fat pointer*)** porque almacena dos direcciones de memoria juntas:
1. **`data_ptr` (8 bytes):** Apunta a los datos reales de la instancia en memoria (`Email` o `Sms`).
2. **`vtable_ptr` (8 bytes):** Apunta a una tabla estática de solo lectura generada por el compilador llamada **VTable (*Virtual Method Table*)** específica para ese tipo concreto.

```text
Stack (Fat Pointer: 16 bytes)               Heap (Datos reales)
┌───────────────────────────┐              ┌───────────────────────────┐
│ data_ptr   ───────────────┼─────────────▶│ Email { direccion: ... }  │
├───────────────────────────┤              └───────────────────────────┘
│ vtable_ptr ───────────────┼──┐
└───────────────────────────┘  │           Memoria estática (.rodata)
                               │           ┌───────────────────────────┐
                               └──────────▶│ VTable de Email           │
                                           ├───────────────────────────┤
                                           │ destructor: drop_in_place │
                                           │ tamaño:     24 bytes      │
                                           │ alineación: 8 bytes       │
                                           │ enviar():   0x00401a20 ───┼──▶ Código de Email::enviar
                                           └───────────────────────────┘
```

### ¿Qué ocurre cuando se ejecuta `canal.enviar(texto)`?
1. La CPU sigue `vtable_ptr` para localizar la VTable del objeto.
2. Lee la dirección de memoria almacenada en la entrada `enviar()`.
3. Realiza un salto indirecto hacia esa función pasándole `data_ptr` como primer argumento (`&self`).
4. **Solo existe una única copia** de `alertar_dinamico` en todo el binario, independientemente de cuántos tipos implementen `Notificador` en el futuro.

---

## ¿Por qué algunos Traits no pueden ser `dyn`? (*Dyn Compatibility*)

No todos los `traits` pueden usarse detrás de `dyn Trait`. Esta propiedad se conoce en Rust como **compatibilidad con `dyn`** (históricamente llamada *Object Safety*).

Para que el compilador pueda construir una VTable válida, el trait debe cumplir dos reglas esenciales:
1. **Ningún método puede devolver `Self` por valor:** Si una función devuelve `Self`, el código que llama a `dyn Trait` no puede saber cuántos bytes reservar en el *Stack* para el retorno, porque cada implementación tiene un tamaño distinto.
2. **Los métodos no pueden tener parámetros genéricos propios (`fn foo<U>(&self, x: U)`):** Una VTable es una tabla estática con un número finito de filas. Si un método admitiera genéricos arbitrarios, la VTable tendría que contener infinitas entradas posibles.

*(Por eso un trait estándar como `Clone` no es compatible con `dyn Clone`, ya que `fn clone(&self) -> Self` devuelve `Self` por valor).*

---

## Tabla comparativa y guía de decisión

| Característica | Despacho Estático (`impl Trait` / `<T: Trait>`) | Despacho Dinámico (`dyn Trait`) |
| :--- | :--- | :--- |
| **Resolución de la llamada** | En tiempo de compilación | En tiempo de ejecución (vía VTable) |
| **Tamaño del puntero (`&T` vs `&dyn T`)** | 8 bytes (puntero simple) | 16 bytes (*fat pointer*: datos + VTable) |
| **Optimización (*Inlining*)** | Sí, máxima optimización | Muy limitada (salto indirecto) |
| **Tamaño del binario** | Mayor si hay muchos tipos (*code bloat*) | Compacto (una única función compilada) |
| **Tiempo de compilación** | Más lento | Más rápido |
| **Colecciones heterogéneas (`Vec`)** | No (todos los elementos deben ser del mismo tipo) | Sí (`Vec<Box<dyn Trait>>`) |

### ¿Cuál elegir en tus proyectos?
* **Usa despacho estático por defecto:** Es la opción más idiomática en Rust, habilita todas las optimizaciones del compilador y no requiere reservar memoria dinámica en el *Heap*.
* **Usa despacho dinámico (`dyn Trait`) cuando:**
  * Necesites almacenar distintos tipos bajo una misma colección (`Vec<Box<dyn Plugin>>`, manejadores de eventos, widgets de interfaz gráfica).
  * Quieras reducir el tamaño del binario o acelerar los tiempos de compilación en funciones grandes que no están en un bucle crítico de rendimiento.

---

## Conclusiones del monográfico

* **Monomorfización significa especialización:** Rust intercambia tamaño de binario y tiempo de compilación por velocidad pura de ejecución al duplicar funciones genéricas para cada tipo concreto.
* **Un `dyn Trait` siempre viaja acompañado:** Su representación en memoria es un *fat pointer* de 16 bytes compuesto por el puntero a los datos y el puntero a su VTable.
* **Control explícito:** A diferencia de lenguajes como Java o C# (donde casi todas las llamadas a métodos de interfaces son dinámicas por defecto), Rust pone el coste en primer plano mediante la palabra clave `dyn` para que tú decidas dónde necesitas flexibilidad y dónde velocidad absoluta.

