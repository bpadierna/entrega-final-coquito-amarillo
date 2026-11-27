import { Usuario } from "./Usuario.js";
import { ErrorValidacion } from "./ErrorValidacion.js";

export class Cliente extends Usuario {
  static PESOS_POR_PUNTO = 10000;

  #destino; // { nombre, lat, lon }
  #puntos = 0;

  constructor(nombre, correo, destino, id) {
    super(nombre, correo, id);
    this.destino = destino;
  }

  get destino() {
    return { ...this.#destino };
  }

  set destino(valor) {
    if (!valor || !valor.nombre || !Number.isFinite(valor.lat) || !Number.isFinite(valor.lon)) {
      throw new ErrorValidacion("ciudad", "Elige una ciudad o usa tu ubicación");
    }
    this.#destino = { nombre: valor.nombre, lat: valor.lat, lon: valor.lon };
  }

  get puntos() {
    return this.#puntos;
  }

  /** Suma 1 punto por cada $10.000 y devuelve los puntos ganados. */
  acumular(valorCompra) {
    const ganados = Math.floor(valorCompra / Cliente.PESOS_POR_PUNTO);
    this.#puntos += ganados;
    return ganados;
  }

  saludo() {
    return `${super.saludo()}, tienes ${this.#puntos} puntos`;
  }

  describir() {
    return `${this.nombre} (${this.correo}) - ${this.#destino.nombre}`;
  }

  toJSON() {
    return { id: this.id, nombre: this.nombre, correo: this.correo, destino: this.destino };
  }

  /** Ley 1581 de 2012: se necesita autorización para tratar los datos. */
  static verificarAutorizacion(acepta) {
    if (!acepta) {
      throw new ErrorValidacion("autorizacion", "Debes autorizar el tratamiento de datos");
    }
  }

  static desdeJSON(obj) {
    return new Cliente(obj.nombre, obj.correo, obj.destino, obj.id);
  }
}
