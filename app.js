const express = require('express');
const app = express();
// Cambia esto: const PORT = 3000;
// Por esto:
const PORT = process.env.PORT || 3000;

// Middlewares para que el servidor entienda JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir la carpeta 'public' (donde están tu index.html y css)
app.use(express.static('public'));

// Conectar las rutas de nuestra API
app.use('/api', require('./routes/cursos.routes'));

app.listen(PORT, () => {
  console.log(`Servidor de cursos corriendo en http://localhost:${PORT}`);
});