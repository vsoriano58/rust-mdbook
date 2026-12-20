/* Para pintar el botón inferior derecho para subir arriba */
document.addEventListener("DOMContentLoaded", function () {
    const btn = document.createElement("button");
    btn.id = "btn-subir";
    btn.innerHTML = "↑";
    btn.title = "Volver al índice";
    document.body.appendChild(btn);

    // Mostrar el botón solo cuando se haya bajado más de 300px
    window.addEventListener("scroll", function () {
        if (window.scrollY > 300) {
            btn.classList.add("visible");
        } else {
            btn.classList.remove("visible");
        }
    });

    // Subir suavemente arriba al hacer clic
    btn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});

/* ============================================== */
/* Para pintar el logo pequeño de la Introducción */
/*
document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector("mdbook-sidebar-scrollbox");
  const root = (sidebar && sidebar.shadowRoot) ? sidebar.shadowRoot : document;
  const link = root.querySelector('a[href$="introduccion.html"]');

  if (link) {
    // Rejilla 14x14 a 27px con la letra G bien abierta y definida
    const svg = `<svg width="27" height="27" viewBox="0 0 14 14" style="vertical-align: -7px; margin-right: 8px; flex-shrink: 0;" xmlns="http://w3.org"><path fill="#3b82f6" d="M2 1h3v1H4v3h1v1H2V5h1V2H2z"/><path fill="#ef4444" d="M9 1h3v1h1v4h-2V4h-1v2H8V2h1zm1 1v1h1V2z"/><path fill="#facc15" d="M2 8h4v1H2v3h3v-1H3v-1h3v3H2v-1H1V9h1z"/><path fill="#22c55e" d="M8 8h2v2h1V8h2v5h-2v-2h-1v2H8z"/></svg>`;
    link.insertAdjacentHTML("afterbegin", svg);
  }
});
*/

/* El logo definitivo ======================================== */
document.addEventListener("DOMContentLoaded", () => {
  const sidebar = document.querySelector("mdbook-sidebar-scrollbox");
  const root = (sidebar && sidebar.shadowRoot) ? sidebar.shadowRoot : document;
  const link = root.querySelector('a[href$="introduccion.html"]');

  if (link) {
    // Logo horizontal G (azul) + IA cursiva (rojo/amarillo) + H (tono carne cálido) en caja redondeada
    const svg = `<svg width="64" height="24" viewBox="0 0 64 24" style="vertical-align: -6px; margin-right: 9px; flex-shrink: 0;" xmlns="http://w3.org">
      <rect x="0.5" y="0.5" width="63" height="23" rx="4" fill="rgba(255, 255, 255, 0.04)" stroke="#64748b" stroke-width="1"/>
      <text x="6" y="17" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="14" fill="#3b82f6">G</text>
      <text x="22" y="17" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-style="italic" font-size="14" fill="#ef4444">I</text>
      <text x="28" y="17" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-style="italic" font-size="14" fill="#facc15">A</text>
      <text x="44" y="17" font-family="Georgia, 'Times New Roman', serif" font-weight="bold" font-size="14" fill="#f4a261">H</text>
    </svg>`;
    link.insertAdjacentHTML("afterbegin", svg);
  }
});


/* Para colorear el código Slint
/* =============================================================*/
/* === Coloreado de sintaxis para bloques ```slint (Una sola pasada segura) === */
(function () {
  function colorearSlint() {
    document.querySelectorAll("pre code").forEach((block) => {
      const esSlint =
        block.classList.contains("language-slint") ||
        block.textContent.includes("std-widgets.slint") ||
        block.textContent.includes("inherits Window");

      if (!esSlint || block.dataset.slintColored === "true") return;

      // Escapar HTML original
      const raw = block.textContent
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      // Una única expresión regular maestra: cada trozo se procesa UNA sola vez
      const masterRegex =
        /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\])*")|(&lt;[a-zA-Z0-9_-]+&gt;)|\b(import|export|from|component|inherits|struct|enum|global|callback|function|property|in-out|in|out|private|public|pure|animate|states|when|if|else|for|while|return)\b|\b([A-Z][a-zA-Z0-9_]*)\b|\b([a-zA-Z_][a-zA-Z0-9_-]*)(?=\s*(:|=&gt;|&lt;=&gt;))|\b(root|parent|self|true|false|center|start|end|stretch)\b|\b(\d+(?:\.\d+)?(?:px|pt|phx|rem|ms|s|deg|rad|turn|%)?)\b/g;

      const html = raw.replace(
        masterRegex,
        (match, comment, str, typeTag, kw, comp, prop, lit, num) => {
          if (comment)
            return `<span style="color:#7f848e;font-style:italic">${comment}</span>`;
          if (str)
            return `<span style="color:#98c379">${str}</span>`;
          if (typeTag) {
            const inner = typeTag.slice(4, -4);
            return `&lt;<span style="color:#e5c07b">${inner}</span>&gt;`;
          }
          if (kw)
            return `<span style="color:#c678dd;font-weight:bold">${kw}</span>`;
          if (comp)
            return `<span style="color:#61afef">${comp}</span>`;
          if (prop)
            return `<span style="color:#e06c75">${prop}</span>`;
          if (lit)
            return `<span style="color:#56b6c2">${lit}</span>`;
          if (num)
            return `<span style="color:#d19a66">${num}</span>`;
          return match;
        }
      );

      block.innerHTML = html;
      block.dataset.slintColored = "true";
    });
  }

  window.addEventListener("DOMContentLoaded", () => {
    colorearSlint();
    setTimeout(colorearSlint, 150);
  });
  window.addEventListener("load", colorearSlint);
  new MutationObserver(colorearSlint).observe(document.documentElement, {
    childList: true,
    subtree: true,
  });
})();

/* =============================================================
   SCRIPT PARA CREAR UN DEGRADADO VARIABLE
   COPYRIGHT DESARROLLOWEB.COM
   Se puede utilizar siempre que se mantengan los creditos. Gracias.
   ============================================================= */

function iniciarDegradadoSegal() {
    var elementoTexto = document.querySelector(".segal > p.rojo");

    // Si en esta página del mdBook no existe .segal > p.rojo, no hacemos nada
    if (!elementoTexto) return;

    var color_inicio = new Array(0, 51, 102);
    var color_fin = new Array(255, 0, 0);
    var pasos = 200;
    var comportamiento = 1;

    var hexadecimal = new Array("0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F");
    var iteracion = 0;
    var color_actual = new Array(3);
    var diferencia = new Array(3);

    for (var i = 0; i < 3; i++) {
        diferencia[i] = (color_fin[i] - color_inicio[i]) / pasos;
    }

    function convierteHexadecimal(num) {
        var valor = Math.max(0, Math.min(255, Math.round(num)));
        var hexaDec = Math.floor(valor / 16);
        var hexaUni = valor - (hexaDec * 16);
        return hexadecimal[hexaDec] + hexadecimal[hexaUni];
    }

    function degradado() {
        iteracion += 1;

        if (iteracion < pasos) {
            for (var i = 0; i < 3; i++) {
                color_actual[i] = (iteracion * diferencia[i]) + color_inicio[i];
            }
        } else {
            for (var i = 0; i < 3; i++) {
                color_actual[i] = color_fin[i] - ((iteracion - pasos) * diferencia[i]);
            }
        }

        elementoTexto.style.color = "#" +
            convierteHexadecimal(color_actual[0]) +
            convierteHexadecimal(color_actual[1]) +
            convierteHexadecimal(color_actual[2]);

        switch (comportamiento) {
            case 1:
                if (iteracion >= pasos * 2) iteracion = 0;
                setTimeout(degradado, 10);
                break;
            case 2:
                if (iteracion < pasos) setTimeout(degradado, 10);
                break;
            case 3:
                if (iteracion < pasos * 2) setTimeout(degradado, 10);
                break;
            case 4:
                if (iteracion >= pasos * 2) {
                    iteracion = 0;
                    setTimeout(degradado, 10000);
                } else {
                    setTimeout(degradado, 10);
                }
                break;
        }
    }

    degradado();
}

// Ejecuta tanto si la página ya cargó como si sigue cargando
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", iniciarDegradadoSegal);
} else {
    iniciarDegradadoSegal();
}







