// Funciones de formato para mostrar datos en pantalla
export class Formato {
  static dinero(valor, moneda = "COP") {
    const decimales = moneda === "COP" ? 0 : 2;
    return new Intl.NumberFormat("es-CO", {
      style: "currency",
      currency: moneda,
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
    }).format(valor);
  }

  static fecha(iso) {
    return new Date(iso).toLocaleString("es-CO");
  }

  // Evita que el texto del usuario se interprete como HTML
  static html(texto) {
    return String(texto ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
}
