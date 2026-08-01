import { Request, Response } from 'express';
import pool from '../config/db';

export const registrarUsuario = async (req: Request, res: Response) => {
  try {
    const { nombre, apellido, email, password } = req.body;

    if (!email || !password || !nombre) {
      return res.status(400).json({ error: 'Nombre, email y contraseña son obligatorios' });
    }

    const emailNormalizado = email.trim().toLowerCase();
    const nombreCompleto = apellido ? `${nombre.trim()} ${apellido.trim()}` : nombre.trim();

    // Verificar si el usuario ya existe
    const checkUser = await pool.query('SELECT id FROM usuarios WHERE lower(email) = $1', [emailNormalizado]);
    if (checkUser.rows.length > 0) {
      return res.status(400).json({ error: 'El correo electrónico ya se encuentra registrado' });
    }

    // Insertar nuevo usuario local (rol_id 3 = Profesional de salud por defecto)
    const result = await pool.query(
      `INSERT INTO usuarios (
        id, email, nombre, password_hash, proveedor_auth, rol_id, activo
       ) VALUES (
        gen_random_uuid(), $1, $2, $3, 'local', 3, TRUE
       ) RETURNING id, email, nombre, rol_id, creado_en`,
      [emailNormalizado, nombreCompleto, password]
    );

    return res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: result.rows[0]
    });
  } catch (error: any) {
    console.error('Error al registrar usuario:', error);
    return res.status(500).json({ error: 'Error interno al registrar usuario' });
  }
};

export const iniciarSesion = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email y contraseña son requeridos' });
    }

    const emailNormalizado = email.trim().toLowerCase();

    const result = await pool.query(
      `SELECT u.id, u.email, u.nombre, u.password_hash, u.rol_id, r.nombre AS rol_nombre
       FROM usuarios u
       LEFT JOIN roles r ON r.id = u.rol_id
       WHERE lower(u.email) = $1 AND u.activo = TRUE`,
      [emailNormalizado]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Usuario no encontrado o inactivo' });
    }

    const usuario = result.rows[0];

    // Verificar contraseña (match directo para auth local básica)
    if (usuario.password_hash !== password) {
      return res.status(401).json({ error: 'Contraseña incorrecta' });
    }

    // Actualizar último login
    await pool.query('UPDATE usuarios SET ultimo_login = CURRENT_TIMESTAMP WHERE id = $1', [usuario.id]);

    delete usuario.password_hash;

    return res.json({
      mensaje: 'Inicio de sesión exitoso',
      usuario
    });
  } catch (error: any) {
    console.error('Error al iniciar sesión:', error);
    return res.status(500).json({ error: 'Error interno al iniciar sesión' });
  }
};
