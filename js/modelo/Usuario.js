import { ErrorValidacion } from "./ErrorValidacion.js";

/** Clase abstracta: no se puede instanciar directamente. */
export class Usuario {
  #id;
  #nombre;
  #correo;

  constructor(nombre, correo, id = crypto.randomUUID()) {
    if (new.target === Usuario) {
      throw new TypeError("Usuario es abstracta, use Cliente");
    }
    this.#id = id;
    this.nombre = nombre;
    this.correo = correo;
  }

  get id() {
    return this.#id;
  }

  get nombre() {
    return this.#nombre;
  }

  set nombre(valor) {
    const limpio = String(valor ?? "").trim();
    if (limpio.length < 3) {
      throw new ErrorValidacion("nombre", "El nombre debe tener al menos 3 letras");
    }
    if (!/^[\p{L}\s.'-]+$/u.test(limpio)) {
      throw new ErrorValidacion("nombre", "El nombre solo puede tener letras");
    }
    this.#nombre = limpio;
  }

  get correo() {
    return this.#correo;
  }

  set correo(valor) {
    const limpio = String(valor ?? "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(limpio)) {
      throw new ErrorValidacion("correo", "El correo no es válido");
    }
    this.#correo = limpio;
  }

  saludo() {
    return `Hola, ${this.#nombre}`;
  }

  /** Método abstracto. */
  describir() {
    throw new Error(`${this.constructor.name} debe implementar describir()`);
  }
}
