# Pruebas automatizadas

Escribir pruebas automatizadas te permite modificar o refactorizar tu código con total tranquilidad, sabiendo que si rompes algo, **Cargo te avisará al instante**.

En Rust existen dos niveles principales de pruebas que se ejecutan con el comando **`cargo test`**:

## 1. Pruebas Unitarias (`#[test]`)

Las pruebas unitarias verifican funciones o módulos pequeños de forma aislada. Por convención, se escriben al final de cada archivo `.rs` dentro de un submódulo llamado `tests` decorado con **`#[cfg(test)]`**.

Este atributo indica al compilador que **solo compile ese código cuando ejecutes `cargo test`**, sin incluirlo en el ejecutable final de producción:

```rust
pub fn sumar(a: i32, b: i32) -> i32 {
    a + b
}

pub fn dividir(a: i32, b: i32) -> Result<i32, &'static str> {
    if b == 0 {
        Err("División por cero")
    } else {
        Ok(a / b)
    }
}

#[cfg(test)]
mod tests {
    // Importamos todo lo que está definido en el módulo padre
    use super::*;

    #[test]
    fn prueba_suma_basica() {
        assert_eq!(sumar(2, 3), 5);
        assert_ne!(sumar(2, 2), 5);
    }

    #[test]
    fn prueba_division_valida() {
        let resultado = dividir(10, 2);
        assert!(resultado.is_ok());
        assert_eq!(resultado.unwrap(), 5);
    }

    #[test]
    fn prueba_division_por_cero() {
        assert!(dividir(10, 0).is_err());
    }
}
```

### Macros principales de aserción
* **`assert!(condicion)`:** Falla si la condición es `false`.
* **`assert_eq!(izq, der)`:** Falla si ambos valores no son iguales (`==`).
* **`assert_ne!(izq, der)`:** Falla si ambos valores son iguales (`!=`).
* **`#[should_panic]`:** Atributo que se coloca debajo de `#[test]` cuando quieres comprobar que una función entra en pánico ante una entrada inválida.

## 2. Pruebas de Integración (`tests/`)

Si estás desarrollando una librería (`src/lib.rs`), puedes crear una carpeta llamada **`tests/`** en la raíz del proyecto (al mismo nivel que `src/`).

Cada archivo `.rs` dentro de `tests/` se compila como un paquete externo independiente que prueba únicamente la interfaz pública (`pub`) de tu librería, exactamente como lo haría un usuario real.

```bash
# Ejecutar todas las pruebas (unitarias, integración y doctests)
cargo test

# Ejecutar solo las pruebas cuyo nombre contenga "division"
cargo test division
```

