const gridCursos = document.getElementById('cursos-grid');

document.addEventListener('DOMContentLoaded', () => {
  cargarCursosPublicos();
});

async function cargarCursosPublicos() {
  try {
    // 1. Hacemos la petición a nuestra nueva API
    const respuesta = await fetch('/api/cursos');
    
    if (!respuesta.ok) {
      gridCursos.innerHTML = '<p>Error al cargar el catálogo de cursos.</p>';
      return;
    }

    const cursos = await respuesta.json();

    // 2. Si no hay cursos, mostramos un mensaje
    if (cursos.length === 0) {
      gridCursos.innerHTML = '<p>Aún no hay cursos disponibles. ¡Vuelve pronto!</p>';
      return;
    }

    // 3. Dibujamos las tarjetas (Cards) estilo Udemy
    gridCursos.innerHTML = cursos.map(curso => `
      <div class="curso-card" style="border: 1px solid #d1d7dc; cursor: pointer; display: flex; flex-direction: column; transition: transform 0.2s;">
        <img src="${curso.imagen_url}" alt="${curso.titulo}" style="width: 100%; height: 135px; object-fit: cover; border-bottom: 1px solid #d1d7dc;">
        <div class="curso-info" style="padding: 10px 15px;">
          <h3 style="margin: 5px 0; font-size: 1rem; color: #1c1d1f; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;">
            ${curso.titulo}
          </h3>
          <p style="margin: 5px 0; font-size: 0.8rem; color: #6a6f73;">${curso.autor}</p>
          <div style="font-weight: bold; font-size: 1.1rem; color: #1c1d1f; margin-top: 8px;">
            $${parseFloat(curso.precio).toFixed(2)} MXN
          </div>
        </div>
      </div>
    `).join('');

    // Le agregamos un pequeño efecto hover a las tarjetas
    agregarEfectoHover();

  } catch (error) {
    console.error('Error:', error);
    gridCursos.innerHTML = '<p>Problemas de conexión con el servidor.</p>';
  }
}

function agregarEfectoHover() {
  const cards = document.querySelectorAll('.curso-card');
  cards.forEach(card => {
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'scale(1.02)';
      card.style.boxShadow = '0 4px 10px rgba(0,0,0,0.1)';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'scale(1)';
      card.style.boxShadow = 'none';
    });
  });
}