import { MedioPago } from "./MedioPago.js";
import { ErrorValidacion } from "../modelo/ErrorValidacion.js";

export class PagoPSE extends MedioPago {
  static NOMBRE = "PSE";
  static BANCOS = ["Bancolombia", "Banco de Bogotá", "Davivienda", "BBVA", "Banco de Occidente", "Banco Popular"];
  static CAMPOS = [
    { nombre: "banco", etiqueta: "Banco", tipo: "select", opciones: PagoPSE.BANCOS },
    { nombre: "documento", etiqueta: "Número de documento" },
  ];

  #banco;
  #documento;

  constructor({ banco = "", documento = "" } = {}) {
    super();
    this.#banco = banco;
    this.#documento = MedioPago.soloDigitos(documento);
  }

  validar() {
    if (!PagoPSE.BANCOS.includes(this.#banco)) {
      throw new ErrorValidacion("banco", "Selecciona un banco");
    }
    if (!/^\d{6,10}$/.test(this.#documento)) {
      throw new ErrorValidacion("documento", "El documento debe tener entre 6 y 10 dígitos");
    }
  }

  calcularComision() {
    return 1500;
  }

  get referencia() {
    return `PSE - ${this.#banco}`;
  }
}
