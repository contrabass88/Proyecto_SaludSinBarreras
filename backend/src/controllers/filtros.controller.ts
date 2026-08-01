import { Request, Response } from 'express';
import pool from '../config/db';

export const getCentros = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT id, nombre, tipo, jurisdiccion FROM centros_salud WHERE activo = TRUE ORDER BY nombre');
    res.json({ centros: result.rows });
  } catch (error) {
    console.error('Error al obtener centros:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getProfesionales = async (req: Request, res: Response) => {
  try {
    const { centro_salud_id } = req.query;
    let query = 'SELECT id, nombre, profesion, especialidad, centro_salud_id FROM profesionales WHERE activo = TRUE';
    const params: any[] = [];

    if (centro_salud_id) {
      query += ' AND centro_salud_id = $1';
      params.push(centro_salud_id);
    }
    
    query += ' ORDER BY nombre';
    const result = await pool.query(query, params);
    res.json({ profesionales: result.rows });
  } catch (error) {
    console.error('Error al obtener profesionales:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};

export const getMotivos = async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT DISTINCT motivo_consulta FROM atenciones ORDER BY motivo_consulta');
    const motivos = result.rows.map(row => row.motivo_consulta);
    res.json({ motivos });
  } catch (error) {
    console.error('Error al obtener motivos:', error);
    res.status(500).json({ error: 'Error interno del servidor' });
  }
};
