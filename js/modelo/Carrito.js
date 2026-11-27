import { ItemCarrito } from "./ItemCarrito.js";

/** El carrito se compone de ítems (composición). */
export class Carrito {
  #items = new Map(); // sku -> ItemCarrito

  agregar(producto, cantidad = 1) {
    const item = this.#items.get(producto.sku);
    if (item) {
      item.cantidad = item.cantidad + cantidad;
    } else {
      this.#items.set(producto.sku, new ItemCarrito(producto, cantidad));
    }
  }

  quitar(sku, cantidad = 1) {
    const item = this.#items.get(sku);
    if (!item) return;
    if (item.cantidad - cantidad <= 0) {
      this.#items.delete(sku);
    } else {
      item.cantidad = item.cantidad - cantidad;
    }
  }

  cambiarCantidad(sku, cantidad) {
    const item = this.#items.get(sku);
    if (!item) return;
    if (cantidad === 0) {
      this.#items.delete(sku);
    } else {
      item.cantidad = cantidad;
    }
  }

  vaciar() {
    this.#items.clear();
  }

  cantidadDe(sku) {
    return this.#items.get(sku)?.cantidad ?? 0;
  }

  get items() {
    return [...this.#items.values()];
  }

  get unidades() {
    return this.items.reduce((suma, item) => suma + item.cantidad, 0);
  }

  get subtotal() {
    return this.items.reduce((suma, item) => suma + item.subtotal, 0);
  }

  get estaVacio() {
    return this.#items.size === 0;
  }
}
