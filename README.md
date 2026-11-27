# Coquito Amarillo SAS - Tienda web

Proyecto integrador de la Unidad 3 (Programación Orientada a Objetos en JavaScript) de Lenguajes de Programación para la Web (LPW01), Fundación Universitaria María Cano, 2026-2.

Es una tienda web de una sola página para Coquito Amarillo SAS (empresa ficticia). El cliente registra sus datos, agrega productos al carrito, cotiza el envío desde la bodega de Medellín, ve el total en COP, USD o EUR y paga con tarjeta, PSE, Nequi o Daviplata. Cada compra genera un recibo y se guarda en el historial del navegador.

Sitio publicado: https://bpadierna.github.io/entrega-final-coquito-amarillo/

## Cómo ejecutarlo

El proyecto usa módulos ES, por eso no funciona abriendo `index.html` con doble clic. Hay que abrirlo con la extensión Live Server de VS Code o publicarlo en GitHub Pages.

Datos de prueba:

- Tarjeta: `4242 4242 4242 4242`, vencimiento futuro (ej. `12/29`), CVV `123`.
- PSE: cualquier banco y un documento de 6 a 10 dígitos.
- Nequi o Daviplata: celular de 10 dígitos que empiece por 3.

## Estructura

```
index.html
css/estilos.css
data/productos.json
js/
  main.js
  modelo/    Usuario, Cliente, Producto, ItemCarrito, Carrito, Transaccion, ErrorValidacion
  pagos/     MedioPago, PagoTarjeta, PagoPSE, PagoNequi, PagoDaviplata
  servicios/ ServicioDivisas, ServicioClima, ServicioEnvio, ServicioUbicacion,
             ServicioCatalogo, HistorialTransacciones
  ui/        CheckoutUI, Formato
```

Cada clase está en su propio archivo y se usan `import` y `export`.

## Diagrama de clases

```mermaid
classDiagram
  class Usuario {
    <<abstract>>
    -id
    -nombre
    -correo
    +saludo()
    +describir()
  }
  class Cliente {
    -destino
    -puntos
    +acumular(valor)
    +saludo()
    +describir()
    +toJSON()
  }
  class Producto {
    -sku
    -nombre
    -precio
    -stock
    +hayDisponible(cantidad)
    +reservar(cantidad)
    +desdeJSON(obj)
  }
  class ItemCarrito {
    -producto
    -cantidad
    +subtotal
  }
  class Carrito {
    -items Map
    +agregar(producto, cantidad)
    +quitar(sku, cantidad)
    +cambiarCantidad(sku, cantidad)
    +subtotal
  }
  class Transaccion {
    -id
    -fecha
    -estado
    -items
    -envio
    -pago
    -moneda
    -tasa
    +total
    +pagar(medio)
    +toJSON()
    +desdeJSON(obj)
  }
  class MedioPago {
    <<abstract>>
    +procesar(monto)
    +validar()
    +calcularComision(monto)
  }
  class PagoTarjeta
  class PagoPSE
  class PagoNequi
  class PagoDaviplata
  class ServicioDivisas {
    +obtenerTasa(de, a)
  }
  class ServicioClima {
    +actual(lat, lon)
  }
  class ServicioEnvio {
    +distanciaKm(destino)
    +costo(km, llueve, subtotal)
  }
  class CheckoutUI {
    +iniciar()
    +cotizarEnvio()
    +convertir()
    +pagar()
  }

  Usuario <|-- Cliente
  MedioPago <|-- PagoTarjeta
  MedioPago <|-- PagoPSE
  MedioPago <|-- PagoNequi
  MedioPago <|-- PagoDaviplata
  Carrito *-- ItemCarrito
  ItemCarrito --> Producto
  Transaccion --> Cliente
  Transaccion ..> MedioPago
  CheckoutUI --> Carrito
  CheckoutUI ..> ServicioDivisas
  CheckoutUI ..> ServicioClima
  CheckoutUI ..> ServicioEnvio
```

## Pilares de la POO

| Pilar | Dónde está |
|---|---|
| Encapsulamiento | Campos privados `#` en todas las clases del modelo. Por ejemplo, en `Producto` el precio se valida en el setter y el stock solo baja con `reservar()`. |
| Herencia | `Cliente extends Usuario` usa `super()` y sobrescribe `saludo()`. |
| Polimorfismo | `Transaccion.pagar(medio)` llama a `medio.procesar()` sin importar qué medio de pago es. |
| Abstracción | `Usuario` y `MedioPago` no se pueden instanciar (`new.target`) y tienen métodos que las subclases deben implementar. |

## APIs usadas

- **ExchangeRate-API**: `https://open.er-api.com/v6/latest/USD`, para las tasas de cambio. [Rates By Exchange Rate API](https://www.exchangerate-api.com).
- **Open-Meteo**: `https://api.open-meteo.com/v1/forecast`, para el clima en el destino. [Weather data by Open-Meteo.com](https://open-meteo.com/) (CC BY 4.0).
- **Geolocation API** del navegador, para la ubicación del cliente.

Las tarifas de envío y las comisiones son valores de ejemplo.

## Referencias

- Flanagan, D. (2020). *JavaScript: The definitive guide* (7.ª ed.). O'Reilly Media.
- MDN Web Docs. *Classes*, *Private properties*, *Fetch API*. https://developer.mozilla.org/
- Sánchez Pérez, L. F. (2026). *OVA Programación Orientada a Objetos en JavaScript*. FUMC.
