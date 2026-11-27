import { MedioPago } from "./MedioPago.js";
import { ErrorValidacion } from "../modelo/ErrorValidacion.js";

export class PagoNequi extends MedioPago {
  static NOMBRE = "Nequi";
  static CAMPOS = [{ nombre: "celular", etiqueta: "Celular Nequi", tipo: "tel" }];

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
    return 0;
  }

  get referencia() {
    return `Nequi ${this.#celular}`;
  }
}
