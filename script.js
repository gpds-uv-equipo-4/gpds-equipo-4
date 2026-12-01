const CLAVE = "edutasks_equipo4";

let tareas = [];
let siguienteId = 1;
let filtro = "todas";
let temporizador;

try {
    const datos = JSON.parse(localStorage.getItem(CLAVE));

    if (datos && Array.isArray(datos.tareas)) {
        tareas = datos.tareas;
        siguienteId = datos.siguienteId;
    }
} catch (error) {
    console.error("No se pudieron recuperar las tareas.");
}

const formulario = document.getElementById("formulario");
const buscador = document.getElementById("buscarTarea");
const lista = document.getElementById("listaTareas");
const fechaInput = document.getElementById("fecha_entrega");
const mensajeError = document.getElementById("error");

// FECHA ACTUAL

function obtenerHoy() {
    const partes = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/Mexico_City",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const valores = Object.fromEntries(
        partes.map(p => [p.type, p.value])
    );

    return `${valores.year}-${valores.month}-${valores.day}`;
}

fechaInput.min = obtenerHoy();

// VALIDACIONES

function validarNombre(nombre) {
    return nombre.trim().length > 0 &&
           nombre.length <= 255;
}

function validarFecha(fecha) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return false;
    }

    const fechaReal = new Date(fecha + "T00:00:00Z");

    return !isNaN(fechaReal.getTime()) &&
           fechaReal.toISOString().slice(0, 10) === fecha &&
           fecha >= obtenerHoy();
}

// GUARDAR DATOS

function guardarDatos(nuevasTareas, nuevoId = siguienteId) {
    try {
        localStorage.setItem(CLAVE, JSON.stringify({
            tareas: nuevasTareas,
            siguienteId: nuevoId
        }));

        tareas = nuevasTareas;
        siguienteId = nuevoId;
        mensajeError.textContent = "";
        return true;

    } catch (error) {
        mensajeError.textContent =
            "No se pudieron guardar los cambios en el navegador.";
        return false;
    }
}

// REGISTRAR TAREA

formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const descripcion = document.getElementById("descripcion").value.trim();
    const fecha = fechaInput.value;

    mensajeError.textContent = "";

    if (!validarNombre(nombre)) {
        mensajeError.textContent =
            "Debes escribir el nombre de la tarea.";
        return;
    }

    if (!validarFecha(fecha)) {
        mensajeError.textContent =
            "Debes seleccionar una fecha válida que no sea anterior a hoy.";
        return;
    }

    const nuevaTarea = {
        id: siguienteId,
        nombre: nombre,
        descripcion: descripcion,
        fecha_entrega: fecha,
        estado: "pendiente"
    };

    if (!guardarDatos([...tareas, nuevaTarea], siguienteId + 1)) {
        return;
    }

    formulario.reset();
    mostrarMensaje();
    mostrarTareas();
});

// MENSAJE DE EXITO

function mostrarMensaje() {
    const alerta = document.getElementById("mensaje-exito");

    alerta.style.display = "";

    clearTimeout(temporizador);

    temporizador = setTimeout(function () {
        alerta.style.display = "none";
    }, 4000);
}

// ESTADISTICAS

function actualizarEstadisticas() {

    document.getElementById("total").textContent =
        tareas.length;

    document.getElementById("pendientes").textContent =
        tareas.filter(t => t.estado === "pendiente").length;

    document.getElementById("completadas").textContent =
        tareas.filter(t => t.estado === "completada").length;
}

// CAMBIAR ESTADO

function cambiarEstado(id) {

    const nuevasTareas = tareas.map(tarea => {

        if (tarea.id !== id) {
            return tarea;
        }

        return {
            ...tarea,
            estado: tarea.estado === "pendiente"
                ? "completada"
                : "pendiente"
        };
    });

    if (guardarDatos(nuevasTareas)) {
        mostrarTareas();
    }
}

// ELIMINAR TAREA

function eliminarTarea(id) {

    const confirmar = confirm(
        "¿Estás seguro de que deseas eliminar esta tarea?"
    );

    if (!confirmar) {
        return;
    }

    const nuevasTareas = tareas.filter(t => t.id !== id);

    if (guardarDatos(nuevasTareas)) {
        mostrarTareas();
    }
}

// MOSTRAR TAREAS

function mostrarTareas() {

    lista.replaceChildren();

    const texto = buscador.value.toLowerCase().trim();

    const tareasFiltradas = tareas.filter(tarea => {

        const coincideFiltro =
            filtro === "todas" || tarea.estado === filtro;

        const coincideBusqueda =
            tarea.nombre.toLowerCase().includes(texto);

        return coincideFiltro && coincideBusqueda;

    }).sort((a, b) =>
        a.fecha_entrega.localeCompare(b.fecha_entrega)
    );

    const tabla = document.getElementById("tablaTareas");
    const sinTareas = document.getElementById("sinTareas");

    tabla.style.display = tareasFiltradas.length ? "" : "none";
    sinTareas.style.display = tareasFiltradas.length ? "none" : "";

    sinTareas.textContent = tareas.length === 0
        ? "No hay tareas registradas todavía."
        : "No se encontraron tareas.";

    tareasFiltradas.forEach(tarea => {

        const fila = document.createElement("tr");

        [
            tarea.id,
            tarea.nombre,
            tarea.descripcion,
            tarea.fecha_entrega
        ].forEach(valor => {

            const celda = document.createElement("td");

            celda.textContent = valor;

            fila.appendChild(celda);
        });

        const celdaEstado = document.createElement("td");
        const etiqueta = document.createElement("span");

        if (tarea.estado === "completada") {

            etiqueta.className = "estado completada";
            etiqueta.textContent = "Completada";

        } else if (tarea.fecha_entrega < obtenerHoy()) {

            etiqueta.className = "estado vencida";
            etiqueta.textContent = "Vencida";

        } else {

            etiqueta.className = "estado pendiente";
            etiqueta.textContent = "Pendiente";
        }

        celdaEstado.appendChild(etiqueta);
        fila.appendChild(celdaEstado);

        const celdaAcciones = document.createElement("td");

        const formEstado = document.createElement("form");
        const botonEstado = document.createElement("button");

        botonEstado.type = "button";

        if (tarea.estado === "pendiente") {

            botonEstado.className = "btn-completar";
            botonEstado.textContent = "Marcar como completada";

        } else {

            botonEstado.className = "btn-pendiente";
            botonEstado.textContent = "Marcar como pendiente";
        }

        botonEstado.addEventListener("click", function () {
            cambiarEstado(tarea.id);
        });

        formEstado.appendChild(botonEstado);

        const formEliminar = document.createElement("form");
        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";
        botonEliminar.className = "btn-eliminar";
        botonEliminar.textContent = "Eliminar";

        botonEliminar.addEventListener("click", function () {
            eliminarTarea(tarea.id);
        });

        formEliminar.appendChild(botonEliminar);

        celdaAcciones.appendChild(formEstado);
        celdaAcciones.appendChild(formEliminar);

        fila.appendChild(celdaAcciones);

        lista.appendChild(fila);
    });

    actualizarEstadisticas();
}

// FILTROS

document.querySelectorAll(".filtros-tareas a")
    .forEach(enlace => {

        enlace.addEventListener("click", function (evento) {

            evento.preventDefault();

            filtro = enlace.dataset.filtro;

            document.querySelectorAll(".filtros-tareas a")
                .forEach(a => a.classList.remove("filtro-activo"));

            enlace.classList.add("filtro-activo");

            mostrarTareas();
        });
    });

// BUSCADOR

buscador.addEventListener("input", mostrarTareas);

// MENU LATERAL

document.querySelectorAll(".sidebar-menu a")
    .forEach(enlace => {

        enlace.addEventListener("click", function () {

            document.querySelectorAll(".sidebar-menu a")
                .forEach(a => a.classList.remove("menu-activo"));

            enlace.classList.add("menu-activo");
        });
    });

// LIMPIAR FORMULARIO

formulario.addEventListener("reset", function () {
    mensajeError.textContent = "";
});

// INICIAR SISTEMA

mostrarTareas();
      
