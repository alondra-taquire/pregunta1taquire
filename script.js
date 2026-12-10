"use strict";

// Constantes reutilizadas en los cálculos.
const PORCENTAJE_IGV = 0.18;
const PORCENTAJE_DESCUENTO = 0.10;
const LIMITE_DESCUENTO = 200;

// Referencias a los elementos del DOM.
const formulario = document.getElementById("formularioPedido");
const nombreClienteInput = document.getElementById("nombreCliente");
const productoInput = document.getElementById("producto");
const cantidadInput = document.getElementById("cantidad");
const precioUnitarioInput = document.getElementById("precioUnitario");
const mensajeError = document.getElementById("mensajeError");
const resultado = document.getElementById("resultado");

// Convierte un número a formato de soles con dos decimales.
function formatearSoles(valor) {
    return `S/ ${valor.toFixed(2)}`;
}

// Valida los datos y devuelve un objeto con valores numéricos.
function obtenerDatosValidados() {
    const nombreCliente = nombreClienteInput.value.trim();
    const producto = productoInput.value.trim();
    const cantidad = Number(cantidadInput.value);
    const precioUnitario = Number(precioUnitarioInput.value);

    // if/else permite mostrar un mensaje claro.
    if (
        nombreCliente === "" ||
        producto === "" ||
        cantidadInput.value === "" ||
        precioUnitarioInput.value === ""
    ) {
        throw new Error("Todos los campos son obligatorios.");
    } else if (
        !Number.isFinite(cantidad) ||
        !Number.isFinite(precioUnitario)
    ) {
        throw new Error(
            "La cantidad y el precio deben ser números válidos."
        );
    } else if (cantidad <= 0 || precioUnitario <= 0) {
        throw new Error(
            "La cantidad y el precio unitario deben ser mayores que cero."
        );
    }

    return {
        nombreCliente,
        producto,
        cantidad,
        precioUnitario
    };
}

// Calcula los valores del pedido.
function calcularPedido(datos) {
    const subtotal = datos.cantidad * datos.precioUnitario;
    const igv = subtotal * PORCENTAJE_IGV;
    const totalAntesDescuento = subtotal + igv;

    let descuento = 0;
    let descuentoAplicado = false;

    // El descuento se aplica solamente si el total supera S/ 200.
    if (totalAntesDescuento > LIMITE_DESCUENTO) {
        descuento = totalAntesDescuento * PORCENTAJE_DESCUENTO;
        descuentoAplicado = true;
    } else {
        descuentoAplicado = false;
    }

    const totalFinal = totalAntesDescuento - descuento;

    return {
        nombreCliente: datos.nombreCliente,
        producto: datos.producto,
        cantidad: datos.cantidad,
        precioUnitario: datos.precioUnitario,
        subtotal,
        igv,
        totalAntesDescuento,
        descuentoAplicado,
        descuento,
        totalFinal
    };
}

// Actualiza el contenido visible en la página.
function mostrarResultado(pedido) {
    const claseDescuento = pedido.descuentoAplicado
        ? "descuento-si"
        : "descuento-no";

    const textoDescuento = pedido.descuentoAplicado
        ? "Sí, se aplicó"
        : "No se aplicó";

    // Elimina un resultado anterior antes de crear el nuevo.
    resultado.replaceChildren();

    const titulo = document.createElement("h2");
    titulo.textContent = "Resultado del pedido";
    resultado.appendChild(titulo);

    // Esta función crea párrafos sin interpretar HTML del usuario.
    function agregarParrafo(etiqueta, valor, clase = "") {
        const parrafo = document.createElement("p");
        const etiquetaEnNegrita = document.createElement("strong");

        etiquetaEnNegrita.textContent = `${etiqueta}: `;
        parrafo.appendChild(etiquetaEnNegrita);
        parrafo.append(document.createTextNode(valor));
        parrafo.className = clase;

        resultado.appendChild(parrafo);
    }

    agregarParrafo("Cliente", pedido.nombreCliente);
    agregarParrafo("Producto", pedido.producto);
    agregarParrafo("Cantidad", pedido.cantidad);
    agregarParrafo(
        "Precio unitario",
        formatearSoles(pedido.precioUnitario)
    );
    agregarParrafo("Subtotal", formatearSoles(pedido.subtotal));
    agregarParrafo("IGV (18%)", formatearSoles(pedido.igv));
    agregarParrafo(
        "Total antes del descuento",
        formatearSoles(pedido.totalAntesDescuento)
    );
    agregarParrafo("Descuento", textoDescuento, claseDescuento);
    agregarParrafo(
        "Monto descontado",
        formatearSoles(pedido.descuento)
    );
    agregarParrafo(
        "Total final",
        formatearSoles(pedido.totalFinal)
    );

    resultado.classList.remove("oculto");
}

// Función principal que responde al envío del formulario.
function registrarPedido(evento) {
    evento.preventDefault();

    try {
        // try-catch captura los errores de validación.
        const datos = obtenerDatosValidados();
        const pedido = calcularPedido(datos);

        mostrarResultado(pedido);
        mensajeError.textContent = "";

        // JSON.stringify convierte el objeto a texto JSON.
        console.log(
            "Pedido en formato JSON:",
            JSON.stringify(pedido, null, 2)
        );
    } catch (error) {
        resultado.classList.add("oculto");
        mensajeError.textContent = error.message;
        console.error(
            "Error al registrar el pedido:",
            error.message
        );
    }
}

// Escucha el evento submit del botón.
formulario.addEventListener("submit", registrarPedido);