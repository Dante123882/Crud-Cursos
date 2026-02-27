const express = require('express');
const router = express.Router();
const pool = require('../db'); 

// ==========================================
// RUTAS PARA CURSOS
// ==========================================

// LEER (GET)
router.get('/cursos', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM cursos ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener los cursos' });
  }
});

// CREAR (POST)
router.post('/cursos', async (req, res) => {
  const { titulo, descripcion, autor, precio, imagen_url } = req.body;
  try {
    const [result] = await pool.query(
      'INSERT INTO cursos (titulo, descripcion, autor, precio, imagen_url) VALUES (?, ?, ?, ?, ?)',
      [titulo, descripcion, autor, precio, imagen_url]
    );
    res.status(201).json({ mensaje: 'Curso publicado con éxito', id: result.insertId });
  } catch (error) {
    res.status(500).json({ error: 'Error al guardar el curso' });
  }
});

// ACTUALIZAR (PUT)
router.put('/cursos/:id', async (req, res) => {
  const { titulo, descripcion, autor, precio, imagen_url } = req.body;
  try {
    await pool.query(
      'UPDATE cursos SET titulo=?, descripcion=?, autor=?, precio=?, imagen_url=? WHERE id=?',
      [titulo, descripcion, autor, precio, imagen_url, req.params.id]
    );
    res.json({ mensaje: 'Curso actualizado correctamente' });
  } catch (error) {
    res.status(500).json({ error: 'Error al actualizar el curso' });
  }
});

// ELIMINAR (DELETE)
router.delete('/cursos/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM cursos WHERE id=?', [req.params.id]);
    res.json({ mensaje: 'Curso eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar el curso' });
  }
});

// ==========================================
// RUTAS PARA USUARIOS, LOGIN Y REGISTRO
// ==========================================

// LOGIN (POST)
router.post('/login', async (req, res) => {
  const { correo, password } = req.body;
  try {
    const [rows] = await pool.query('SELECT * FROM usuarios WHERE correo = ? AND password = ?', [correo, password]);
    if (rows.length === 0) {
      return res.status(401).json({ error: 'Correo o contraseña incorrectos' });
    }
    res.json({ mensaje: 'Acceso autorizado', rol: rows[0].rol });
  } catch (error) {
    res.status(500).json({ error: 'Error en el servidor al iniciar sesión' });
  }
});

// REGISTRO (POST)
router.post('/registro', async (req, res) => {
  const { correo, password } = req.body;
  try {
    await pool.query('INSERT INTO usuarios (correo, password, rol) VALUES (?, ?, "estudiante")', [correo, password]);
    res.status(201).json({ mensaje: 'Registro exitoso' });
  } catch (error) {
    res.status(500).json({ error: 'El correo ya está registrado o hubo un error' });
  }
});

// LEER USUARIOS (GET)
router.get('/usuarios', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, correo, rol FROM usuarios ORDER BY id DESC');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: 'Error al obtener usuarios' });
  }
});

// MODIFICAR ROL DE USUARIO (PUT)
router.put('/usuarios/:id/rol', async (req, res) => {
  const { nuevoRol } = req.body; 
  try {
    await pool.query('UPDATE usuarios SET rol=? WHERE id=?', [nuevoRol, req.params.id]);
    res.json({ mensaje: `Rol actualizado a ${nuevoRol}` });
  } catch (error) {
    res.status(500).json({ error: 'Error al cambiar el rol' });
  }
});

// ELIMINAR USUARIO (DELETE)
router.delete('/usuarios/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM usuarios WHERE id=?', [req.params.id]);
    res.json({ mensaje: 'Usuario eliminado' });
  } catch (error) {
    res.status(500).json({ error: 'Error al eliminar usuario' });
  }
});

module.exports = router;