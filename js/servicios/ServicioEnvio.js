export class ServicioEnvio {
  static ORIGEN = { nombre: "Bodega Medellín", lat: 6.2442, lon: -75.5812 };
  static #RADIO_TIERRA_KM = 6371;

  static CIUDADES = [
    { nombre: "Medellín", lat: 6.2442, lon: -75.5812 },
    { nombre: "Bogotá", lat: 4.711, lon: -74.0721 },
    { nombre: "Cali", lat: 3.4516, lon: -76.532 },
    { nombre: "Barranquilla", lat: 10.9685, lon: -74.7813 },
    { nombre: "Cartagena", lat: 10.391, lon: -75.4794 },
    { nombre: "Bucaramanga", lat: 7.1193, lon: -73.1227 },
    { nombre: "Pereira", lat: 4.8133, lon: -75.6961 },
    { nombre: "Manizales", lat: 5.0703, lon: -75.5138 },
    { nombre: "Santa Marta", lat: 11.2408, lon: -74.199 },
    { nombre: "Pasto", lat: 1.2136, lon: -77.2811 },
    { nombre: "Miami", lat: 25.7617, lon: -80.1918 },
    { nombre: "Madrid", lat: 40.4168, lon: -3.7038 },
  ];

  /** Distancia en línea recta (fórmula del haversine). */
  distanciaKm(destino, origen = ServicioEnvio.ORIGEN) {
    const rad = (g) => (g * Math.PI) / 180;
    const dLat = rad(destino.lat - origen.lat);
    const dLon = rad(destino.lon - origen.lon);
    const a = Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(origen.lat)) * Math.cos(rad(destino.lat)) * Math.sin(dLon / 2) ** 2;
    return 2 * ServicioEnvio.#RADIO_TIERRA_KM * Math.asin(Math.sqrt(a));
  }

  costo(km, llueve, subtotal) {
    if (subtotal >= 250000) return 0; // envío gratis
    const base = 8000 + Math.round(km) * 35;
    return llueve ? base + 3000 : base; // recargo por lluvia
  }

  static buscarCiudad(nombre) {
    return ServicioEnvio.CIUDADES.find((c) => c.nombre === nombre) ?? null;
  }
}
