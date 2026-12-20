function abrirVentanaFlotante(nombreArchivo, ancho, alto) {
    // Si no pasas ancho o alto, se usarán unos valores por defecto (600x400)
    var w = ancho || 600;
    var h = alto || 400;
    
    window.open(
        nombreArchivo, 
        'VentanaFlotante', 
        'width=' + w + ',height=' + h + ',resizable=yes,scrollbars=yes,status=no,location=no,toolbar=no,menubar=no'
    );
}