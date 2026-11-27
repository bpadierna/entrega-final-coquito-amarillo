export class Producto {
  #sku;
  #nombre;
  #precio;
  #stock;

  constructor(sku, nombre, precio, stock, descripcion = "") {
    this.#sku = sku;
    this.#nombre = nombre;
    this.precio = precio;
    if (!Number.isInteger(stock) || stock < 0) {
      throw new RangeError("Stock inválido");
    }
    this.#stock = stock;
    this.descripcion = descripcion;
  }

  get sku() {
    return this.#sku;
  }

  get nombre() {
    return this.#nombre;
  }

  get precio() {
    return this.#precio;
  }

  set precio(valor) {
    if (!Number.isFinite(valor) || valor <= 0) {
      throw new RangeError("El precio debe ser un número positivo");
    }
    this.#precio = valor;
  }

  get stock() {
    return this.#stock;
  }

  hayDisponible(cantidad = 1) {
    return this.#stock >= cantidad;
  }

  /** Descuenta unidades del stock (se llama al pagar). */
  reservar(cantidad) {
    this.#validarCantidad(cantidad);
    this.#stock -= cantidad;
    return this.#stock;
  }

  describir() {
    return `${this.#nombre} - $${this.#precio}`;
  }

  #validarCantidad(cantidad) {
    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      throw new RangeError("Cantidad inválida");
    }
    if (cantidad > this.#stock) {
      throw new Error(`Stock insuficiente: ${this.#nombre}`);
    }
  }

  static esProducto(obj) {
    return typeof obj === "object" && obj !== null && #sku in obj;
  }

  static desdeJSON(obj) {
    return new Producto(obj.sku, obj.nombre, obj.precio, obj.stock, obj.descripcion);
  }
}
