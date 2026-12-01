/**
 * Módulo de filtrado de tareas por estado - EduTasks
 * Historia de usuario: GE4-46
 */

function filtrarTareas(estado) {
  const tarjetasTareas = document.querySelectorAll('.tarea-item');
  let visibles = 0;

  tarjetasTareas.forEach((tarea) => {
    const estadoTarea = tarea.dataset.estado; // 'pendiente' o 'completada'

    if (estado === 'todas' || estadoTarea === estado) {
      tarea.style.display = 'block';
      visibles++;
    } else {
      tarea.style.display = 'none';
    }
  });

  actualizarMensajeVacio(visibles, estado);
}

function actualizarMensajeVacio(cantidad, filtroActivo) {
  const mensajeVacio = document.getElementById('mensaje-sin-tareas');
  if (!mensajeVacio) return;

  if (cantidad === 0) {
    mensajeVacio.textContent = `No hay tareas en la categoría: ${filtroActivo}.`;
    mensajeVacio.style.display = 'block';
  } else {
    mensajeVacio.style.display = 'none';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const botonesFiltro = document.querySelectorAll('[data-filtro]');

  botonesFiltro.forEach((boton) => {
    boton.addEventListener('click', () => {
      botonesFiltro.forEach((b) => b.classList.remove('activo'));
      boton.classList.add('activo');
      filtrarTareas(boton.dataset.filtro);
    });
  });
});
