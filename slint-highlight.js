(function () {
  function colorearSlint() {
    document.querySelectorAll("pre code.language-slint").forEach((block) => {
      // Evitar procesar dos veces el mismo bloque ya pintado por nosotros
      if (block.dataset.slintColored === "true") return;

      let code = block.textContent
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      const tokens = [];
      const saveToken = (html) => {
        tokens.push(html);
        return `___T_${tokens.length - 1}___`;
      };

      // 1. Comentarios (gris cursiva)
      code = code.replace(/(\/\/[^\n]*|\/\*[\s\S]*?\*\/)/g, (m) =>
        saveToken(`<span style="color:#7f848e;font-style:italic">${m}</span>`)
      );

      // 2. Strings (verde claro)
      code = code.replace(/("(?:\\.|[^"\\])*")/g, (m) =>
        saveToken(`<span style="color:#98c379">${m}</span>`)
      );

      // 3. Tipos entre <...> como <int>, <string> (amarillo dorado)
      code = code.replace(
        /&lt;([a-zA-Z0-9_-]+)&gt;/g,
        `&lt;<span style="color:#e5c07b">$1</span>&gt;`
      );

      // 4. Palabras clave de Slint (magenta/violeta)
      code = code.replace(
        /\b(import|export|from|component|inherits|struct|enum|global|callback|function|property|in-out|in|out|private|public|pure|animate|states|when|if|else|for|while|return)\b/g,
        `<span style="color:#c678dd;font-weight:bold">$1</span>`
      );

      // 5. Componentes en Mayúscula: Window, VerticalBox, Text, Button... (azul claro)
      code = code.replace(
        /\b([A-Z][a-zA-Z0-9_]*)\b/g,
        `<span style="color:#61afef">$1</span>`
      );

      // 6. Propiedades y callbacks antes de ':' o '=>' (rojo coral)
      code = code.replace(
        /\b([a-zA-Z_][a-zA-Z0-9_-]*)(?=\s*(:|=&gt;|&lt;=&gt;))/g,
        `<span style="color:#e06c75">$1</span>`
      );

      // 7. root, parent, self, true, false, center (cian)
      code = code.replace(
        /\b(root|parent|self|true|false|center|start|end|stretch)\b/g,
        `<span style="color:#56b6c2">$1</span>`
      );

      // 8. Números y unidades (naranja)
      code = code.replace(
        /\b(\d+(?:\.\d+)?(?:px|pt|phx|rem|ms|s|deg|rad|turn|%)?)\b/g,
        `<span style="color:#d19a66">$1</span>`
      );

      // Restaurar comentarios y strings
      code = code.replace(/___T_(\d+)___/g, (_, idx) => tokens[idx]);

      block.innerHTML = code;
      block.dataset.slintColored = "true";
    });
  }

  // Ejecutar al cargar, tras un breve retardo y ante cualquier cambio dinámico de página en mdBook
  window.addEventListener("DOMContentLoaded", () => {
    colorearSlint();
    setTimeout(colorearSlint, 150);
  });
  window.addEventListener("load", colorearSlint);

  const observer = new MutationObserver(() => colorearSlint());
  observer.observe(document.documentElement, { childList: true, subtree: true });
})();
