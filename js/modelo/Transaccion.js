export class Transaccion {
  static MONEDAS = ["COP", "USD", "EUR"];
  static #RESTAURAR = Symbol("restaurar"); // solo desdeJSON puede usarlo

  #id;
  #fecha;
  #estado;
  #cliente;
  #items;
  #envio; // { destino, km, costo, clima }
  #pago = null;
  #moneda;
  #tasa; // cuánto vale 1 COP en la moneda elegida
  #infoTasa; // { fecha, fuente }
  #puntosGanados = 0;

  // Solo se usan mientras la transacción está pendiente
  #carrito = null;
  #clienteObj = null;

  constructor(datos, llave) {
    if (llave === Transaccion.#RESTAURAR) {
      this.#restaurar(datos);
      return;
    }
    const { cliente, carrito, envio, moneda = "COP", tasa = 1, infoTasa = {} } = datos;
    if (!cliente) throw new Error("Registra tus datos antes de pagar");
    if (!carrito || carrito.estaVacio) throw new Error("El carrito está vacío");
    if (!envio) throw new Error("Cotiza el envío antes de pagar");
    if (!Transaccion.MONEDAS.includes(moneda)) throw new RangeError("Moneda no soportada");

    this.#id = "TX-" + Date.now().toString(36).toUpperCase();
    this.#fecha = new Date().toISOString();
    this.#estado = "pendiente";
    this.#cliente = cliente.toJSON();
    this.#items = carrito.items.map((item) => item.toJSON());
    this.#envio = envio;
    this.#moneda = moneda;
    this.#tasa = moneda === "COP" ? 1 : tasa;
    this.#infoTasa = infoTasa;
    this.#carrito = carrito;
    this.#clienteObj = cliente;
  }

  get id() { return this.#id; }
  get fecha() { return this.#fecha; }
  get estado() { return this.#estado; }
  get cliente() { return this.#cliente; }
  get items() { return [...this.#items]; }
  get envio() { return this.#envio; }
  get pago() { return this.#pago; }
  get moneda() { return this.#moneda; }
  get tasa() { return this.#tasa; }
  get infoTasa() { return this.#infoTasa; }
  get puntosGanados() { return this.#puntosGanados; }

  get subtotal() {
    return this.#items.reduce((suma, item) => suma + item.subtotal, 0);
  }

  get comision() {
    return this.#pago ? this.#pago.comision : 0;
  }

  get total() {
    return this.subtotal + this.#envio.costo + this.comision;
  }

  get totalEnMoneda() {
    return Transaccion.convertir(this.total, this.#tasa, this.#moneda);
  }

  /** Paga con cualquier MedioPago (polimorfismo). */
  pagar(medio) {
    if (this.#estado !== "pendiente") {
      throw new Error(`La transacción ya fue ${this.#estado}`);
    }
    for (const item of this.#carrito.items) {
      if (!item.producto.hayDisponible(item.cantidad)) {
        throw new Error(`Stock insuficiente: ${item.producto.nombre}`);
      }
    }

    this.#pago = medio.procesar(this.subtotal + this.#envio.costo);

    this.#carrito.items.forEach((item) => item.producto.reservar(item.cantidad));
    this.#estado = "aprobada";
    this.#fecha = new Date().toISOString();
    this.#puntosGanados = this.#clienteObj.acumular(this.subtotal);
    this.#carrito = null;
    this.#clienteObj = null;
    return this.#pago;
  }

  toJSON() {
    return {
      id: this.#id,
      fecha: this.#fecha,
      estado: this.#estado,
      cliente: this.#cliente,
      items: this.#items,
      envio: this.#envio,
      pago: this.#pago,
      moneda: this.#moneda,
      tasa: this.#tasa,
      infoTasa: this.#infoTasa,
      puntosGanados: this.#puntosGanados,
    };
  }

  static desdeJSON(obj) {
    return new Transaccion(obj, Transaccion.#RESTAURAR);
  }

  /** Total antes de crear la transacción (para el resumen de la página). */
  static calcularTotal(subtotal, costoEnvio, comision = 0) {
    return subtotal + costoEnvio + comision;
  }

  static convertir(valorCop, tasa, moneda) {
    if (moneda === "COP") return valorCop;
    return Math.round(valorCop * tasa * 100) / 100;
  }

  #restaurar(obj) {
    this.#id = obj.id;
    this.#fecha = obj.fecha;
    this.#estado = obj.estado;
    this.#cliente = obj.cliente;
    this.#items = obj.items;
    this.#envio = obj.envio;
    this.#pago = obj.pago;
    this.#moneda = obj.moneda;
    this.#tasa = obj.tasa;
    this.#infoTasa = obj.infoTasa;
    this.#puntosGanados = obj.puntosGanados ?? 0;
  }
}
