import { Producto } from "./Producto.js";

export class ItemCarrito {
  #producto;
  #cantidad = 0;

  constructor(producto, cantidad = 1) {
    if (!Producto.esProducto(producto)) {
      throw new TypeError("Se necesita un Producto");
    }
    this.#producto = producto;
    this.cantidad = cantidad;
  }

  get producto() {
    return this.#producto;
  }

  get cantidad() {
    return this.#cantidad;
  }

  set cantidad(valor) {
    if (!Number.isInteger(valor) || valor < 1) {
      throw new RangeError("La cantidad debe ser mayor o igual a 1");
    }
    if (!this.#producto.hayDisponible(valor)) {
      throw new RangeError(`Solo hay ${this.#producto.stock} unidades de ${this.#producto.nombre}`);
    }
    this.#cantidad = valor;
  }

  get subtotal() {
    return this.#producto.precio * this.#cantidad;
  }

  toJSON() {
    return {
      sku: this.#producto.sku,
      nombre: this.#producto.nombre,
      precioUnitario: this.#producto.precio,
      cantidad: this.#cantidad,
      subtotal: this.subtotal,
    };
  }
}
