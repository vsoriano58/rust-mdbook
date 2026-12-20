# Estructuras (`struct`)

Una **estructura** (`struct`) permite crear un tipo de dato personalizado agrupando varios valores relacionados bajo un mismo nombre, donde cada pieza de información tiene su propio nombre y tipo (llamados **campos**).

Por convención, los nombres de las estructuras se escriben en **PascalCase** (la primera letra de cada palabra en mayúscula).

## Definición e instanciación

```rust
struct Servidor {
    nombre: String,
    ip: String,
    puerto: u16,
    activo: bool,
}

fn main() {
    // Creamos una instancia de Servidor
    let mut nodo_principal = Servidor {
        nombre: String::from("Europa-01"),
        ip: String::from("192.168.1.50"),
        puerto: 8080,
        activo: true,
    };

    // Accedemos y modificamos campos usando la notación de punto (.)
    nodo_principal.puerto = 9090;

    println!(
        "Servidor {} escuchando en {}:{}",
        nodo_principal.nombre, nodo_principal.ip, nodo_principal.puerto
    );
}
```

> **Nota sobre mutabilidad:** En Rust no puedes marcar solo un campo como mutable; si necesitas modificar algún dato, toda la instancia de la estructura debe declararse con `mut`.

## Atajos útiles: *Field Init* y *Struct Update*

Cuando una variable tiene el mismo nombre que el campo de la estructura, o cuando quieres crear una instancia copiando casi todos los datos de otra, Rust ofrece una sintaxis muy limpia:

```rust
struct Usuario {
    alias: String,
    nivel: u32,
    activo: bool,
}

fn crear_usuario(alias: String) -> Usuario {
    Usuario {
        alias, // Atajo: equivale a `alias: alias`
        nivel: 1,
        activo: true,
    }
}

fn main() {
    let user1 = crear_usuario(String::from("Halcón68"));

    // Sintaxis de actualización (..user1): copia los campos restantes de user1
    let user2 = Usuario {
        alias: String::from("Invitado"),
        ..user1
    };

    println!("{} está en nivel {}", user2.alias, user2.nivel);
}
```

## Tuple Structs y Unit-Like Structs

Además de las estructuras con campos nombrados, existen dos variantes muy útiles:

* **Tuple Structs:** Tienen nombre de tipo, pero sus campos no tienen nombre, solo tipos (como una tupla con identidad propia).
* **Unit-Like Structs:** Estructuras sin ningún campo, útiles cuando necesitamos un tipo para implementar comportamiento (*Traits*) sin almacenar datos.

```rust
// Tuple Structs: evita confundir un Color con un Punto3D aunque ambos sean 3 enteros
struct Color(u8, u8, u8);
struct Punto3D(i32, i32, i32);

// Unit-Like Struct
struct Marcador;

fn main() {
    let negro = Color(0, 0, 0);
    let origen = Punto3D(0, 0, 0);
    let _m = Marcador;

    println!("Canal rojo: {}, Coordenada X: {}", negro.0, origen.0);
}
```

Cuando declaramos una variable en el código con un guión bajo inicial como en `_m`, le estamos comunicando al compilador que somos conscientes de que no la estamos utilizando posteriormente. Si omitimos el guión, el compilador acepta el código y compila pero lanza un `warning` (una avdvertencia) para que seamos conscientes de ello. En el ejemplo anterior, `negro` y `origen` si que las utilizamos en la instrucción `println!()` y por eso no llevan guión bajo.
