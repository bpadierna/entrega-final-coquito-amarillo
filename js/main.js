import { CheckoutUI } from "./ui/CheckoutUI.js";
import { ServicioCatalogo } from "./servicios/ServicioCatalogo.js";
import { ServicioDivisas } from "./servicios/ServicioDivisas.js";
import { ServicioClima } from "./servicios/ServicioClima.js";
import { ServicioEnvio } from "./servicios/ServicioEnvio.js";
import { ServicioUbicacion } from "./servicios/ServicioUbicacion.js";
import { HistorialTransacciones } from "./servicios/HistorialTransacciones.js";
import { PagoTarjeta } from "./pagos/PagoTarjeta.js";
import { PagoPSE } from "./pagos/PagoPSE.js";
import { PagoNequi } from "./pagos/PagoNequi.js";
import { PagoDaviplata } from "./pagos/PagoDaviplata.js";

const app = new CheckoutUI({
  catalogo: new ServicioCatalogo(),
  divisas: new ServicioDivisas(),
  clima: new ServicioClima(),
  envio: new ServicioEnvio(),
  ubicacion: new ServicioUbicacion(),
  historial: new HistorialTransacciones(),
  medios: [PagoTarjeta, PagoPSE, PagoNequi, PagoDaviplata],
});

app.iniciar();
