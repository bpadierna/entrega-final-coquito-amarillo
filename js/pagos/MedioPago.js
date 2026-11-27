/** Clase abstracta. Cada subclase implementa validar() y calcularComision(). */
export class MedioPago {
  static NOMBRE = "Medio de pago";
  static CAMPOS = []; // campos que se muestran en el formulario

  constructor() {
    if (new.target === MedioPago) {
      throw new TypeError("MedioPago es abstracta, use una subclase");
    }
  }

  get nombre() {
    return this.constructor.NOMBRE;
  }

  // Lo que se muestra en el recibo (sin datos sensibles)
  get referencia() {
    return this.nombre;
  }

  validar() {
    throw new Error(`${this.constructor.name} debe implementar validar()`);
  }

  calcularComision() {
    throw new Error(`${this.constructor.name} debe implementar calcularComision()`);
  }

  // Las subclases lo sobrescriben si guardan datos sensibles
  limpiarDatos() {}

  /** Método plantilla: igual para todos los medios. */
  procesar(monto) {
    this.validar();
    const comision = this.calcularComision(monto);
    const resultado = {
      medio: this.nombre,
      referencia: this.referencia,
      monto,
      comision,
      total: monto + comision,
    };
    this.limpiarDatos();
    return resultado;
  }

  static soloDigitos(texto) {
    return String(texto ?? "").replace(/\D/g, "");
  }
}
