import { Transaccion } from "../modelo/Transaccion.js";

// Guarda las compras en localStorage. Nunca se guardan datos de tarjeta.
export class HistorialTransacciones {
  static #CLAVE = "coquito-historial";

  listar() {
    try {
      const datos = JSON.parse(localStorage.getItem(HistorialTransacciones.#CLAVE)) ?? [];
      return datos.map((obj) => Transaccion.desdeJSON(obj));
    } catch {
      return [];
    }
  }

  guardar(transaccion) {
    const lista = [transaccion, ...this.listar()];
    localStorage.setItem(HistorialTransacciones.#CLAVE, JSON.stringify(lista));
  }

  limpiar() {
    localStorage.removeItem(HistorialTransacciones.#CLAVE);
  }
}
