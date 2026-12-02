#  Los motores del cambio: Operadores en Rust
Imagina que las variables son cajas donde guardas cosas (como tus monedas, tu nivel o tu inventario). Los operadores son las herramientas matemáticas y lógicas que te permiten hacer cosas con esas cajas: sumar puntos, comparar quién ha ganado o comprobar si tienes la llave correcta para abrir una puerta.

En Rust tenemos tres familias principales de operadores que vas a usar todo el tiempo.

## 🧮 Operadores Matemáticos (Los de toda la vida)
Sirven para hacer cálculos. Funcionan exactamente igual que en tu clase de matemáticas, con un par de símbolos especiales que usa el ordenador.

| **Operador** | **Operación** | **Ejemplo en Rust** | **Resultado** | 
| :--- | :--- | :--- | :--- |
| + | Suma | `let total = 5 + 3;` | 8 |
|  - | Resta | `let vidas = 10 - 2` | 8 |
| \* | Multiplicación | `let doble = 4 * 2;` | 8 |
| \/ | División | `let mitad = 16 / 2;` | 8 |
| % | Módulo (El resto de la división) | `let resto = 9 % 2;` | 1 (9 entre 2 da 4, y sobra 1) |

- ⚠️ **La regla de oro de Rust:** Rust es superestricto. No puedes mezclar tipos de números en las operaciones. Si intentas sumar un entero (i32) con un decimal (i64), el compilador se enfadará y detendrá el programa. ¡Tienen que ser del mismo tipo!

## ⚖️ Operadores de Comparación (Los jueces)

Sirven para comparar dos cosas. El resultado de estas operaciones siempre es un booleano (true o false). Son los que usarás para que tu código tome decisiones (por ejemplo: "Si las vidas son iguales a 0, entonces *Game Over*").
  
  | *Operador* | *Significado* | *Ejemplo* | *Qué responde \ Rust?* |
  | :-- | :-- | :-- | :-- |
  | `==` | ¿Es exactamente igual? (¡Ojo, doble signo igual!) | `5 == 5` |`true`|
  |`!=` | ¿Es diferente? | `5 != 3` | `true` |
  | `>` | ¿Es mayor que? | `4 > 7` | `false` | 4
  | `<` | ¿Es menor que? | `3 < 8` | `true` |
  | `>=` | ¿Es mayor o igual que? | `5 >= 5` | `true` |
  | `<=`| ¿Es menor o igual que?| `10 <= 2` | `false` |

💡 **Truco mental:** No confundas `=` con `==`. Un solo = sirve para guardar algo en una caja (let x = 5;). El doble == sirve para preguntar si dos cajas tienen lo mismo.

## 🧠 Operadores Lógicos (Los detectives)
Sirven para combinar varias preguntas a la vez. Imagina que para entrar a una mazmorra necesitas: tener el nivel 10 Y tener la llave dorada. ¡Aquí entran en juego los operadores lógicos!

- **`&&` (Operador Y / AND):** Da true solo si todas las condiciones son verdaderas.
  - `let entrar = (nivel >= 10) && tiene_llave;` (Si una de las dos es false, `entrar` es false).

- **`||` (Operador O / OR):** Da true si al menos una de las condiciones es verdadera. (El signo `|` se obtiene con la tecla `Alt Gr + 1` en la mayoría de teclados).
  - `let jugar = (tengo_consola) || (tengo_pc);` (Con que tengas uno de los dos, ya puedes jugar).

- **`!` (Operador NO / NOT):** Invierte el resultado. Lo que era `true` lo vuelve `false`, y viceversa. Es el botón de "llevar la contraria".
  - `let vivo = true;`
  - `let fantasma = !vivo;` (fantasma pasará a valer false).

### 💻 Un minireto

¿Qué valor crees que guardará la variable resultado_final en este código?

```rust
let puntos = 100;
let tiene_bonus = true;
let resultado_final = (puntos > 50) && (tiene_bonus == true);
```

### 🎮 Ejercicio propuesto: Misión "Acceso a la Mazmorra del Dragón"
¡Ha llegado el momento de poner a prueba tus nuevos superpoderes con los operadores! Imagina que estás programando las reglas de un juego de rol. El jugador quiere abrir la puerta de una mazmorra secreta, pero el juego solo le dejará pasar si cumple unos requisitos muy estrictos.

📝 **El Reto**

Tienes que escribir un programa en tu Playground que calcule la puntuación final de un jugador y decida si puede entrar a la mazmorra.

Las reglas del juego son:

- La **Puntuación Total**: Se calcula sumando los **puntos_base** más los **puntos_extra** multiplicados por **2**.

- La **Condición de Entrada**: Para entrar, el jugador necesita tener una **puntuacion_total mayor o igual a 80** Y poseer el objeto mágico (**tiene_llave**).

<details>
<summary>Ver solución</summary>

**Solución**

💻 Comprende la operaciones y la lógica y ejecuta el código mediante el botón ▶️ situado en la parte superior del listado o cópialo en tu Playground. Cambia algunos valores y condiciones a tu gusto y observa los resultados al ejecutarlo.

📄 Fichero: *operadores_reto.rs*

```rust
#![allow(warnings)] // Evitamos los avisos amarillos para concentrarnos

fn main() {
    // --- DATOS DEL JUGADOR (Puedes cambiar estos valores para hacer pruebas) ---
    let puntos_base = 40;
    let puntos_extra = 25;
    let tiene_llave = true;

    // --- 1. OPERACIÓN MATEMÁTICA ---
    // Multiplica los puntos_extra por 2 y súmaselos a los puntos_base
    let puntuacion_total = puntos_base + (puntos_extra * 2);

    // --- 2. OPERADOR DE COMPARACIÓN Y LÓGICO ---
    // Comprueba si la puntuación es mayor o igual a 80 Y ADEMÁS tiene la llave
    let puede_entrar = (puntuacion_total >= 80) && (tiene_llave == true);

    // --- 3. EL VEREDICTO DEL ORDENADOR ---
    println!("--- ESTADO DE LA MISIÓN ---");
    println!("Puntuación final conseguida: {} puntos.", puntuacion_total);
    println!("¿Tiene el objeto mágico?: {}", tiene_llave);
    println!("¿Se abre la puerta de la mazmorra?: {}", puede_entrar);
}
```
</details>