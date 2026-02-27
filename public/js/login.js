// Guardián: Si ya hay una sesión activa, lo mandamos directo al dashboard
if (sessionStorage.getItem('sesion_admin')) {
  window.location.replace('dashboard.html');
}

const formLogin = document.getElementById('formLogin');

formLogin.addEventListener('submit', async (e) => {
  e.preventDefault();

  const correo = document.getElementById('correo').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error);
      return;
    }

    // Evaluación de Roles
    if (data.rol === 'admin') {
      sessionStorage.setItem('sesion_admin', 'true');
      window.location.replace('dashboard.html');
    } else {
      alert('¡Bienvenido estudiante! Redirigiendo a la tienda...');
      window.location.replace('index.html'); 
    }

  } catch (err) {
    console.error(err);
    alert('Error al intentar conectar con el servidor');
  }
});