import { MedioPago } from "./MedioPago.js";
import { ErrorValidacion } from "../modelo/ErrorValidacion.js";

// Se agregó sin modificar MedioPago ni Transaccion (principio abierto/cerrado)
export class PagoDaviplata extends MedioPago {
  static NOMBRE = "Daviplata";
  static CAMPOS = [{ nombre: "celular", etiqueta: "Celular Daviplata", tipo: "tel" }];

  #celular;

  constructor({ celular = "" } = {}) {
    super();
    this.#celular = MedioPago.soloDigitos(celular);
  }

  validar() {
    if (!/^3\d{9}$/.test(this.#celular)) {
      throw new ErrorValidacion("celular", "El celular debe tener 10 dígitos y empezar por 3");
    }
  }

  calcularComision() {
    return 800;
  }

  get referencia() {
    return `Daviplata ${this.#celular}`;
  }
}
