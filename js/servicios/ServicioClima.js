// API 2: Open-Meteo (https://open-meteo.com)
export class ServicioClima {
  static #URL = "https://api.open-meteo.com/v1/forecast";

  async actual(lat, lon) {
    const url = new URL(ServicioClima.#URL);
    url.search = new URLSearchParams({
      latitude: lat,
      longitude: lon,
      current: "temperature_2m,weather_code",
    });
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const { current } = await resp.json();
    return {
      temperatura: current.temperature_2m,
      codigo: current.weather_code,
      llueve: current.weather_code >= 51, // códigos WMO de lluvia
      fuente: "Open-Meteo",
    };
  }

  // Si la API no responde se asume que no llueve
  static climaRespaldo() {
    return { temperatura: null, codigo: null, llueve: false, fuente: "sin datos" };
  }
}
