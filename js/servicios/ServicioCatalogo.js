import { Producto } from "../modelo/Producto.js";

export class ServicioCatalogo {
  #url;

  constructor(url = "data/productos.json") {
    this.#url = url;
  }

  async cargar() {
    const resp = await fetch(this.#url);
    if (!resp.ok) throw new Error(`No se pudo cargar el catálogo (HTTP ${resp.status})`);
    const datos = await resp.json();
    return datos.map((obj) => Producto.desdeJSON(obj));
  }
}
