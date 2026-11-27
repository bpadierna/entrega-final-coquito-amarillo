import { MedioPago } from "./MedioPago.js";
import { ErrorValidacion } from "../modelo/ErrorValidacion.js";

export class PagoTarjeta extends MedioPago {
  static NOMBRE = "Tarjeta";
  static CAMPOS = [
    { nombre: "titular", etiqueta: "Nombre del titular" },
    { nombre: "numero", etiqueta: "Número de tarjeta", placeholder: "4242 4242 4242 4242" },
    { nombre: "vencimiento", etiqueta: "Vencimiento (MM/AA)", placeholder: "12/29" },
    { nombre: "cvv", etiqueta: "CVV", tipo: "password" },
  ];

  // Los datos de la tarjeta solo viven en memoria y se borran al pagar
  #titular;
  #numero;
  #vencimiento;
  #cvv;
  #ultimos4;

  constructor({ titular = "", numero = "", vencimiento = "", cvv = "" } = {}) {
    super();
    this.#titular = titular.trim();
    this.#numero = MedioPago.soloDigitos(numero);
    this.#vencimiento = vencimiento.trim();
    this.#cvv = MedioPago.soloDigitos(cvv);
    this.#ultimos4 = this.#numero.slice(-4);
  }

  validar() {
    if (this.#titular.length < 3) {
      throw new ErrorValidacion("titular", "Escribe el nombre del titular");
    }
    if (this.#numero.length < 13 || this.#numero.length > 19 || !PagoTarjeta.#luhn(this.#numero)) {
      throw new ErrorValidacion("numero", "El número de tarjeta no es válido");
    }
    if (!this.#vencimientoValido()) {
      throw new ErrorValidacion("vencimiento", "La fecha de vencimiento no es válida");
    }
    if (!/^\d{3,4}$/.test(this.#cvv)) {
      throw new ErrorValidacion("cvv", "El CVV debe tener 3 o 4 dígitos");
    }
  }

  calcularComision(monto) {
    return Math.round(monto * 0.029); // 2,9 %
  }

  get referencia() {
    return `Tarjeta terminada en ${this.#ultimos4}`;
  }

  limpiarDatos() {
    this.#numero = "";
    this.#cvv = "";
    this.#vencimiento = "";
  }

  #vencimientoValido() {
    const partes = /^(\d{2})\/(\d{2})$/.exec(this.#vencimiento);
    if (!partes) return false;
    const mes = Number(partes[1]);
    const anio = 2000 + Number(partes[2]);
    if (mes < 1 || mes > 12) return false;
    return new Date(anio, mes, 0, 23, 59) >= new Date();
  }

  // Algoritmo de Luhn para validar el número de la tarjeta
  static #luhn(numero) {
    let suma = 0;
    let doble = false;
    for (let i = numero.length - 1; i >= 0; i--) {
      let digito = Number(numero[i]);
      if (doble) {
        digito *= 2;
        if (digito > 9) digito -= 9;
      }
      suma += digito;
      doble = !doble;
    }
    return suma % 10 === 0;
  }
}
