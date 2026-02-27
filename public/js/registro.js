const formRegistro = document.getElementById('formRegistro');

formRegistro.addEventListener('submit', async (e) => {
  e.preventDefault();

  const correo = document.getElementById('correo').value;
  const password = document.getElementById('password').value;

  try {
    const response = await fetch('/api/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ correo, password })
    });

    const data = await response.json();

    if (!response.ok) {
      alert(data.error || 'No se pudo crear la cuenta');
      return;
    }

    alert('¡Cuenta creada con éxito! Ahora puedes iniciar sesión. ✅');
    
    // Lo redirigimos al login para que entre a su nueva cuenta
    window.location.href = 'login.html';

  } catch (err) {
    console.error(err);
    alert('Error al intentar conectar con el servidor');
  }
});