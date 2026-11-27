import { Cliente } from "../modelo/Cliente.js";
import { Carrito } from "../modelo/Carrito.js";
import { Transaccion } from "../modelo/Transaccion.js";
import { ErrorValidacion } from "../modelo/ErrorValidacion.js";
import { ServicioDivisas } from "../servicios/ServicioDivisas.js";
import { ServicioClima } from "../servicios/ServicioClima.js";
import { ServicioEnvio } from "../servicios/ServicioEnvio.js";
import { Formato } from "./Formato.js";

/** Conecta la página (DOM) con el modelo y los servicios. */
export class CheckoutUI {
  #catalogo;
  #divisas;
  #clima;
  #envio;
  #ubicacion;
  #historial;
  #medios; // clases de medios de pago disponibles

  #productos = [];
  #carrito = new Carrito();
  #cliente = null;
  #miUbicacion = null;
  #cotizacion = null; // { destino, km, clima }
  #moneda = "COP";
  #tasa = { tasa: 1, fecha: "", fuente: "" };

  constructor({ catalogo, divisas, clima, envio, ubicacion, historial, medios }) {
    this.#catalogo = catalogo;
    this.#divisas = divisas;
    this.#clima = clima;
    this.#envio = envio;
    this.#ubicacion = ubicacion;
    this.#historial = historial;
    this.#medios = medios;
  }

  async iniciar() {
    this.#llenarSelects();
    this.#conectarEventos();
    this.#mostrarCamposPago();
    this.#mostrarHistorial();
    this.#actualizar();

    try {
      this.#productos = await this.#catalogo.cargar();
      this.#mostrarCatalogo();
    } catch (error) {
      this.$("catalogo").textContent = error.message;
    }
  }

  // Atajo para document.getElementById
  $(id) {
    return document.getElementById(id);
  }

  // ---------- Acciones ----------

  #guardarCliente(evento) {
    evento.preventDefault();
    this.#limpiarErrores();
    try {
      Cliente.verificarAutorizacion(this.$("autorizacion").checked);
      const ciudad = this.$("ciudad").value;
      const destino = ciudad === "ubicacion" ? this.#miUbicacion : ServicioEnvio.buscarCiudad(ciudad);
      const nuevo = new Cliente(this.$("nombre").value, this.$("correo").value, destino);

      if (this.#cliente) {
        this.#cliente.nombre = nuevo.nombre;
        this.#cliente.correo = nuevo.correo;
        this.#cliente.destino = nuevo.destino;
      } else {
        this.#cliente = nuevo;
      }
      this.#cotizacion = null;
      this.#avisar("Datos guardados.");
      this.#actualizar();
    } catch (error) {
      this.#mostrarError(error);
    }
  }

  async #usarUbicacion() {
    try {
      this.#miUbicacion = await this.#ubicacion.obtener();
      let opcion = this.$("ciudad").querySelector('option[value="ubicacion"]');
      if (!opcion) {
        opcion = new Option("Mi ubicación", "ubicacion");
        this.$("ciudad").add(opcion, 1);
      }
      this.$("ciudad").value = "ubicacion";
    } catch (error) {
      this.#avisar(error.message + ". Elige una ciudad de la lista.", true);
    }
  }

  #agregar(sku) {
    const producto = this.#productos.find((p) => p.sku === sku);
    const cantidad = Number(this.$(`cant-${sku}`).value);
    try {
      this.#carrito.agregar(producto, cantidad);
      this.#avisar(`${producto.nombre} agregado al carrito.`);
    } catch (error) {
      this.#avisar(error.message, true);
    }
    this.#actualizar();
  }

  #cambiarCantidad(sku, cantidad) {
    try {
      this.#carrito.cambiarCantidad(sku, cantidad);
    } catch (error) {
      this.#avisar(error.message, true);
    }
    this.#actualizar();
  }

  async cotizarEnvio() {
    if (!this.#cliente) {
      this.#avisar("Primero guarda tus datos.", true);
      return;
    }
    const destino = this.#cliente.destino;
    let clima;
    try {
      clima = await this.#clima.actual(destino.lat, destino.lon);
    } catch (error) {
      clima = ServicioClima.climaRespaldo();
      this.#avisar(`No se pudo consultar el clima (${error.message}). Se asume que no llueve.`, true);
    }
    const km = this.#envio.distanciaKm(destino);
    this.#cotizacion = { destino, km, clima };
    this.#actualizar();
  }

  async convertir() {
    this.#moneda = this.$("moneda").value;
    if (this.#moneda === "COP") {
      this.#tasa = { tasa: 1, fecha: "", fuente: "" };
    } else {
      try {
        this.#tasa = await this.#divisas.obtenerTasa("COP", this.#moneda);
      } catch (error) {
        this.#tasa = ServicioDivisas.tasaRespaldo("COP", this.#moneda);
        this.#avisar(`No se pudo consultar la tasa (${error.message}). Se usa una tasa aproximada.`, true);
      }
    }
    this.#mostrarResumen();
  }

  pagar(evento) {
    evento.preventDefault();
    this.#limpiarErrores();
    if (!this.#cotizacion) {
      this.#avisar("Cotiza el envío antes de pagar.", true);
      return;
    }

    const datos = Object.fromEntries(new FormData(this.$("form-pago")));
    const ClaseMedio = this.#medios[this.$("medio").value];
    const medio = new ClaseMedio(datos);

    try {
      const transaccion = new Transaccion({
        cliente: this.#cliente,
        carrito: this.#carrito,
        envio: { ...this.#cotizacion, costo: this.#costoEnvio() },
        moneda: this.#moneda,
        tasa: this.#tasa.tasa,
        infoTasa: { fecha: this.#tasa.fecha, fuente: this.#tasa.fuente },
      });
      transaccion.pagar(medio);
      this.#historial.guardar(transaccion);

      this.$("form-pago").reset();
      this.#carrito.vaciar();
      this.#avisar(`Pago aprobado. Transacción ${transaccion.id}`);
      this.#mostrarRecibo(transaccion);
      this.#mostrarHistorial();
      this.#actualizar();
    } catch (error) {
      this.#mostrarError(error);
    }
  }

  // ---------- Mostrar en pantalla ----------

  #actualizar() {
    this.#mostrarCliente();
    this.#mostrarCatalogo();
    this.#mostrarCarrito();
    this.#mostrarEnvio();
    this.#mostrarResumen();
  }

  #llenarSelects() {
    for (const ciudad of ServicioEnvio.CIUDADES) {
      this.$("ciudad").add(new Option(ciudad.nombre, ciudad.nombre));
    }
    this.#medios.forEach((Clase, i) => this.$("medio").add(new Option(Clase.NOMBRE, i)));
    this.$("moneda").value = "COP";
  }

  #mostrarCliente() {
    const p = this.$("datos-cliente");
    p.hidden = !this.#cliente;
    if (this.#cliente) {
      p.textContent = `${this.#cliente.saludo()}. Entrega en ${this.#cliente.destino.nombre}.`;
    }
  }

  #mostrarCatalogo() {
    if (this.#productos.length === 0) return;
    this.$("catalogo").innerHTML = this.#productos.map((p) => {
      const disponibles = p.stock - this.#carrito.cantidadDe(p.sku);
      return `
        <div class="producto">
          <h3>${p.nombre}</h3>
          <p>${p.descripcion}</p>
          <p class="precio">${Formato.dinero(p.precio)}</p>
          <p class="pequeno">Disponibles: ${disponibles}</p>
          <label for="cant-${p.sku}" class="oculto">Cantidad</label>
          <input id="cant-${p.sku}" type="number" min="1" max="${disponibles}" value="1">
          <button type="button" data-sku="${p.sku}" ${disponibles <= 0 ? "disabled" : ""}>Agregar</button>
        </div>`;
    }).join("");
  }

  #mostrarCarrito() {
    const items = this.#carrito.items;
    this.$("carrito-vacio").hidden = items.length > 0;
    this.$("tabla-carrito").hidden = items.length === 0;
    this.$("carrito").innerHTML = items.map((item) => `
      <tr>
        <td>${item.producto.nombre}</td>
        <td><input type="number" min="0" max="${item.producto.stock}" value="${item.cantidad}"
             data-sku="${item.producto.sku}" aria-label="Cantidad de ${item.producto.nombre}"></td>
        <td>${Formato.dinero(item.subtotal)}</td>
        <td><button type="button" class="secundario" data-quitar="${item.producto.sku}">Quitar</button></td>
      </tr>`).join("");
  }

  #mostrarEnvio() {
    if (!this.#cotizacion) {
      this.$("info-envio").textContent = "";
      return;
    }
    const { destino, km, clima } = this.#cotizacion;
    let texto = `Destino: ${destino.nombre}, a ${Math.round(km)} km de Medellín.`;
    if (clima.temperatura !== null) texto += ` Temperatura: ${clima.temperatura} °C.`;
    if (clima.llueve) texto += " Está lloviendo: se cobra recargo de $3.000.";
    this.$("info-envio").textContent = texto;
  }

  #mostrarResumen() {
    const subtotal = this.#carrito.subtotal;
    const envio = this.#costoEnvio();
    const medio = new this.#medios[this.$("medio").value]();
    const comision = subtotal > 0 ? medio.calcularComision(subtotal + (envio ?? 0)) : 0;
    const total = Transaccion.calcularTotal(subtotal, envio ?? 0, comision);

    let filas = `
      <tr><td>Subtotal</td><td>${Formato.dinero(subtotal)}</td></tr>
      <tr><td>Envío</td><td>${envio === null ? "Sin cotizar" : Formato.dinero(envio)}</td></tr>
      <tr><td>Comisión ${medio.nombre}</td><td>${Formato.dinero(comision)}</td></tr>
      <tr class="total"><td>Total</td><td>${Formato.dinero(total)}</td></tr>`;
    if (this.#moneda !== "COP") {
      const convertido = Transaccion.convertir(total, this.#tasa.tasa, this.#moneda);
      filas += `<tr class="total"><td>Total en ${this.#moneda}</td><td>${Formato.dinero(convertido, this.#moneda)}</td></tr>`;
    }
    this.$("resumen").innerHTML = filas;
    this.$("info-tasa").textContent = this.#moneda === "COP"
      ? ""
      : `1 ${this.#moneda} = ${Formato.dinero(1 / this.#tasa.tasa)} (${this.#tasa.fuente})`;
  }

  #mostrarCamposPago() {
    const Clase = this.#medios[this.$("medio").value];
    this.$("campos-pago").innerHTML = Clase.CAMPOS.map((c) => {
      if (c.tipo === "select") {
        const opciones = c.opciones.map((o) => `<option>${o}</option>`).join("");
        return `<label for="${c.nombre}">${c.etiqueta}</label>
          <select id="${c.nombre}" name="${c.nombre}"><option value="">Selecciona</option>${opciones}</select>`;
      }
      return `<label for="${c.nombre}">${c.etiqueta}</label>
        <input id="${c.nombre}" name="${c.nombre}" type="${c.tipo ?? "text"}" placeholder="${c.placeholder ?? ""}">`;
    }).join("");
    this.#mostrarResumen();
  }

  #mostrarRecibo(t) {
    const filas = t.items.map((i) =>
      `<tr><td>${i.nombre}</td><td>${i.cantidad}</td><td>${Formato.dinero(i.subtotal)}</td></tr>`).join("");
    let html = `
      <p><strong>Transacción:</strong> ${t.id}<br>
      <strong>Fecha:</strong> ${Formato.fecha(t.fecha)}<br>
      <strong>Estado:</strong> ${t.estado}<br>
      <strong>Cliente:</strong> ${Formato.html(t.cliente.nombre)} (${Formato.html(t.cliente.correo)})<br>
      <strong>Entrega:</strong> ${t.envio.destino.nombre}<br>
      <strong>Pago:</strong> ${t.pago.referencia}</p>
      <table>
        <thead><tr><th>Producto</th><th>Cant.</th><th>Subtotal</th></tr></thead>
        <tbody>${filas}</tbody>
      </table>
      <p>Subtotal: ${Formato.dinero(t.subtotal)}<br>
      Envío: ${Formato.dinero(t.envio.costo)}<br>
      Comisión: ${Formato.dinero(t.comision)}<br>
      <strong>Total: ${Formato.dinero(t.total)}</strong></p>`;
    if (t.moneda !== "COP") {
      html += `<p>Total en ${t.moneda}: ${Formato.dinero(t.totalEnMoneda, t.moneda)}<br>
        Tasa usada: 1 ${t.moneda} = ${Formato.dinero(1 / t.tasa)} (${t.infoTasa.fuente})</p>`;
    }
    html += `<p>Puntos ganados: ${t.puntosGanados}</p>`;
    this.$("recibo").innerHTML = html;
    this.$("seccion-recibo").hidden = false;
    this.$("seccion-recibo").scrollIntoView();
  }

  #mostrarHistorial() {
    const lista = this.#historial.listar();
    this.$("btn-borrar-historial").hidden = lista.length === 0;
    if (lista.length === 0) {
      this.$("historial").innerHTML = "<p>No hay compras registradas.</p>";
      return;
    }
    const filas = lista.map((t) => `
      <tr>
        <td>${t.id}</td>
        <td>${Formato.fecha(t.fecha)}</td>
        <td>${t.pago.medio}</td>
        <td>${Formato.dinero(t.total)}</td>
        <td>${t.estado}</td>
        <td><button type="button" class="secundario" data-id="${t.id}">Ver recibo</button></td>
      </tr>`).join("");
    this.$("historial").innerHTML = `
      <table>
        <thead><tr><th>ID</th><th>Fecha</th><th>Medio</th><th>Total</th><th>Estado</th><th></th></tr></thead>
        <tbody>${filas}</tbody>
      </table>`;
  }

  // ---------- Utilidades ----------

  #costoEnvio() {
    if (!this.#cotizacion) return null;
    return this.#envio.costo(this.#cotizacion.km, this.#cotizacion.clima.llueve, this.#carrito.subtotal);
  }

  #avisar(texto, esError = false) {
    const mensaje = this.$("mensaje");
    mensaje.textContent = texto;
    mensaje.className = esError ? "mensaje error" : "mensaje";
    mensaje.hidden = false;
  }

  #mostrarError(error) {
    this.#avisar(error.message, true);
    if (error instanceof ErrorValidacion) {
      const campo = this.$(error.campo);
      if (campo) {
        campo.classList.add("invalido");
        campo.focus();
      }
    }
  }

  #limpiarErrores() {
    document.querySelectorAll(".invalido").forEach((campo) => campo.classList.remove("invalido"));
  }

  #conectarEventos() {
    this.$("form-cliente").addEventListener("submit", (e) => this.#guardarCliente(e));
    this.$("btn-ubicacion").addEventListener("click", () => this.#usarUbicacion());
    this.$("btn-cotizar").addEventListener("click", () => this.cotizarEnvio());
    this.$("moneda").addEventListener("change", () => this.convertir());
    this.$("medio").addEventListener("change", () => this.#mostrarCamposPago());
    this.$("form-pago").addEventListener("submit", (e) => this.pagar(e));

    this.$("catalogo").addEventListener("click", (e) => {
      if (e.target.dataset.sku) this.#agregar(e.target.dataset.sku);
    });

    this.$("carrito").addEventListener("click", (e) => {
      if (e.target.dataset.quitar) this.#cambiarCantidad(e.target.dataset.quitar, 0);
    });
    this.$("carrito").addEventListener("change", (e) => {
      if (e.target.dataset.sku) this.#cambiarCantidad(e.target.dataset.sku, Number(e.target.value));
    });

    this.$("historial").addEventListener("click", (e) => {
      if (!e.target.dataset.id) return;
      const transaccion = this.#historial.listar().find((t) => t.id === e.target.dataset.id);
      this.#mostrarRecibo(transaccion);
    });
    this.$("btn-borrar-historial").addEventListener("click", () => {
      if (confirm("¿Borrar todo el historial?")) {
        this.#historial.limpiar();
        this.#mostrarHistorial();
      }
    });
    this.$("btn-imprimir").addEventListener("click", () => window.print());
  }
}
