// API 1: ExchangeRate-API (https://www.exchangerate-api.com)
export class ServicioDivisas {
  static #URL = "https://open.er-api.com/v6/latest/USD";
  static #RESPALDO = { USD: 1, COP: 4000, EUR: 0.92 }; // si la API falla

  #cache = null;

  async #tasas() {
    if (this.#cache) return this.#cache;
    const resp = await fetch(ServicioDivisas.#URL);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const data = await resp.json();
    if (data.result !== "success") throw new Error("Respuesta inválida de la API");
    this.#cache = { rates: data.rates, fecha: data.time_last_update_utc };
    return this.#cache;
  }

  /** Devuelve cuántas unidades de "a" vale 1 de "de". Las tasas vienen con base USD. */
  async obtenerTasa(de = "COP", a = "USD") {
    const { rates, fecha } = await this.#tasas();
    return { tasa: rates[a] / rates[de], fecha, fuente: "ExchangeRate-API" };
  }

  static tasaRespaldo(de = "COP", a = "USD") {
    const r = ServicioDivisas.#RESPALDO;
    return { tasa: r[a] / r[de], fecha: "", fuente: "tasa de respaldo" };
  }

  async convertir(valor, de = "COP", a = "USD") {
    const { tasa } = await this.obtenerTasa(de, a);
    return valor * tasa;
  }
}
