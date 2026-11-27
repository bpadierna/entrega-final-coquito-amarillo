// Error que indica qué campo del formulario no es válido.
export class ErrorValidacion extends Error {
  #campo;

  constructor(campo, mensaje) {
    super(mensaje);
    this.name = "ErrorValidacion";
    this.#campo = campo;
  }

  get campo() {
    return this.#campo;
  }
}
