// Usa la Geolocation API del navegador (necesita permiso y HTTPS)
export class ServicioUbicacion {
  obtener() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("El navegador no soporta geolocalización"));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve({
          nombre: "Mi ubicación",
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        }),
        () => reject(new Error("No se pudo obtener la ubicación")),
        { timeout: 10000 },
      );
    });
  }
}
