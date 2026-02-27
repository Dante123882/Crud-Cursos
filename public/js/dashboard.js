// Guardián: Si no hay sesión, lo expulsamos al login inmediatamente
if (!sessionStorage.getItem('sesion_admin')) {
  window.location.replace('login.html');
}

// Variables Globales
const formCurso = document.getElementById('formCurso');
const tablaCursos = document.getElementById('tabla-cursos');
const tablaUsuarios = document.getElementById('tabla-usuarios');
const btnSubmitCurso = document.querySelector('#formCurso button[type="submit"]');

let cursosGlobal = []; 
let cursoEditandoId = null; 

// Inicialización
document.addEventListener('DOMContentLoaded', () => {
  cargarCursosAdmin();
  cargarUsuariosAdmin();
});

// ==========================================
// UTILIDADES DE UI (Toasts y Modales)
// ==========================================
function mostrarToast(mensaje, tipo = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;
  const toast = document.createElement('div');
  toast.className = `toast ${tipo}`;
  toast.innerText = mensaje;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('hide');
    toast.addEventListener('animationend', () => toast.remove());
  }, 3500);
}

function confirmarAccion(mensaje) {
  return new Promise((resolve) => {
    const modal = document.getElementById('modal-confirm');
    document.getElementById('modal-texto').innerText = mensaje;
    modal.classList.remove('hidden');

    const btnConfirmar = document.getElementById('btn-confirmar');
    const btnCancelar = document.getElementById('btn-cancelar');

    const cerrar = () => {
      modal.classList.add('hidden');
      btnConfirmar.onclick = null;
      btnCancelar.onclick = null;
    };

    btnConfirmar.onclick = () => { cerrar(); resolve(true); };
    btnCancelar.onclick = () => { cerrar(); resolve(false); };
  });
}

// ==========================================
// GESTIÓN DE CURSOS
// ==========================================

// Leer Cursos
async function cargarCursosAdmin() {
  try {
    const r = await fetch('/api/cursos');
    const cursos = await r.json();
    cursosGlobal = cursos; 
    
    tablaCursos.innerHTML = cursos.map(c => `
      <tr data-id="${c.id}" style="border-bottom: 1px solid #d1d7dc;">
        <td style="padding: 10px;">${c.titulo}</td>
        <td style="padding: 10px;">$${c.precio}</td>
        <td style="padding: 10px;">
          <button class="btn-editar-curso" style="background: #fbbc04; color: black; border: none; padding: 5px 10px; cursor: pointer; margin-right: 5px; border-radius: 4px;">Editar</button>
          <button class="btn-eliminar-curso" style="background: #d93025; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px;">Eliminar</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    mostrarToast('Error al cargar los cursos desde la base de datos', 'error');
  }
}

// Guardar o Actualizar Curso (Submit del Formulario)
formCurso.addEventListener('submit', async (e) => {
  e.preventDefault();

  const payload = {
    titulo: document.getElementById('titulo').value,
    descripcion: document.getElementById('descripcion').value,
    autor: document.getElementById('autor').value,
    precio: document.getElementById('precio').value,
    imagen_url: document.getElementById('imagen_url').value
  };

  try {
    if (cursoEditandoId) {
      // MODO EDICIÓN
      await fetch(`/api/cursos/${cursoEditandoId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      mostrarToast('Curso actualizado con éxito');
      cursoEditandoId = null; 
      btnSubmitCurso.textContent = 'Guardar Curso'; 
    } else {
      // MODO CREACIÓN
      await fetch('/api/cursos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      mostrarToast('Curso publicado con éxito');
    }

    formCurso.reset(); 
    cargarCursosAdmin(); 

  } catch (error) {
    console.error(error);
    mostrarToast('Error al guardar los datos del curso', 'error');
  }
});

// Acciones en Tabla de Cursos (Editar / Eliminar)
tablaCursos.addEventListener('click', async (e) => {
  const tr = e.target.closest('tr');
  if (!tr) return;
  const id = tr.dataset.id;

  // Cargar datos para editar
  if (e.target.classList.contains('btn-editar-curso')) {
    const curso = cursosGlobal.find(c => c.id == id);
    
    document.getElementById('titulo').value = curso.titulo;
    document.getElementById('descripcion').value = curso.descripcion;
    document.getElementById('autor').value = curso.autor;
    document.getElementById('precio').value = curso.precio;
    document.getElementById('imagen_url').value = curso.imagen_url;
    
    cursoEditandoId = id; 
    btnSubmitCurso.textContent = 'Actualizar Curso'; 
    window.scrollTo({ top: 0, behavior: 'smooth' }); 
  }

  // Eliminar
  if (e.target.classList.contains('btn-eliminar-curso')) {
    const seguro = await confirmarAccion('¿Deseas eliminar este curso permanentemente de la tienda?');
    if (!seguro) return; // Si dice que no, nos salimos

    try {
      await fetch(`/api/cursos/${id}`, { method: 'DELETE' });
      mostrarToast('Curso eliminado correctamente');
      cargarCursosAdmin(); 
    } catch (error) {
      mostrarToast('Error al intentar eliminar el curso', 'error');
    }
  }
});

// ==========================================
// GESTIÓN DE USUARIOS
// ==========================================

// Leer Usuarios
async function cargarUsuariosAdmin() {
  try {
    const r = await fetch('/api/usuarios');
    const usuarios = await r.json();
    
    tablaUsuarios.innerHTML = usuarios.map(u => `
      <tr data-id="${u.id}" style="border-bottom: 1px solid #d1d7dc;">
        <td style="padding: 10px;">${u.correo}</td>
        <td style="padding: 10px;">
          <span style="background: ${u.rol === 'admin' ? '#a435f0' : '#6a6f73'}; color: white; padding: 3px 8px; border-radius: 12px; font-size: 0.8rem;">
            ${u.rol}
          </span>
        </td>
        <td style="padding: 10px;">
          ${u.rol === 'estudiante' 
            ? `<button class="btn-cambiar-rol" data-rol="admin" style="background: #1c1d1f; color: white; border: none; padding: 5px 10px; cursor: pointer; margin-right: 5px; border-radius: 4px;">Hacer Admin</button>` 
            : `<button class="btn-cambiar-rol" data-rol="estudiante" style="background: #6a6f73; color: white; border: none; padding: 5px 10px; cursor: pointer; margin-right: 5px; border-radius: 4px;">Quitar Admin</button>`
          }
          <button class="btn-eliminar-usuario" style="background: #d93025; color: white; border: none; padding: 5px 10px; cursor: pointer; border-radius: 4px;">Eliminar</button>
        </td>
      </tr>
    `).join('');
  } catch (error) {
    mostrarToast('Error al cargar la lista de usuarios', 'error');
  }
}

// Acciones en Tabla de Usuarios (Cambiar Rol / Eliminar)
tablaUsuarios.addEventListener('click', async (e) => {
  const tr = e.target.closest('tr');
  if (!tr) return;
  const id = tr.dataset.id;

  // Cambiar Rol
  if (e.target.classList.contains('btn-cambiar-rol')) {
    const nuevoRol = e.target.dataset.rol; 
    const seguro = await confirmarAccion(`¿Seguro que deseas cambiar el rol a ${nuevoRol}?`);
    if (!seguro) return;
    
    try {
      await fetch(`/api/usuarios/${id}/rol`, { 
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nuevoRol }) 
      });
      mostrarToast(`Rol actualizado a ${nuevoRol}`);
      cargarUsuariosAdmin(); 
    } catch (error) {
      mostrarToast('Error al modificar el rol del usuario', 'error');
    }
  }

  // Eliminar Usuario
  if (e.target.classList.contains('btn-eliminar-usuario')) {
    const seguro = await confirmarAccion('¿Seguro que deseas eliminar a este usuario del sistema de forma definitiva?');
    if (!seguro) return;

    try {
      await fetch(`/api/usuarios/${id}`, { method: 'DELETE' });
      mostrarToast('Usuario eliminado del sistema');
      cargarUsuariosAdmin();
    } catch (error) {
      mostrarToast('Error al intentar eliminar el usuario', 'error');
    }
  }
});

// ==========================================
// CERRAR SESIÓN
// ==========================================
document.getElementById('btnCerrarSesion').addEventListener('click', async () => {
  // Incluso cerrar sesión puede llevar una confirmación elegante
  const seguro = await confirmarAccion('¿Deseas cerrar tu sesión de administrador?');
  if (!seguro) return;

  sessionStorage.removeItem('sesion_admin');
  window.location.replace('index.html');
});