import pool from '../config/db';

export const runDynamicQuery = async (filtros: {
  fecha_desde: string;
  fecha_hasta: string;
  centro_salud_id?: string;
  profesional_id?: string;
  motivo_consulta?: string;
  estado?: string;
}) => {
  let query = `
    SELECT
        a.id,
        a.fecha_hora,
        a.motivo_consulta,
        a.diagnostico,
        a.indicaciones,
        a.estado,
        p.nombre        AS paciente_nombre,
        p.dni           AS paciente_dni,
        p.cobertura_medica,
        pr.nombre       AS profesional_nombre,
        pr.profesion,
        pr.especialidad,
        cs.nombre       AS centro_nombre,
        cs.tipo         AS centro_tipo
    FROM atenciones a
    JOIN pacientes p      ON p.id  = a.paciente_id
    JOIN profesionales pr ON pr.id = a.profesional_id
    JOIN centros_salud cs ON cs.id = a.centro_salud_id
    WHERE a.fecha_hora >= $1 AND a.fecha_hora <= $2
  `;

  const params: any[] = [filtros.fecha_desde, filtros.fecha_hasta];
  let paramIndex = 3;

  if (filtros.centro_salud_id) {
    query += ` AND a.centro_salud_id = $${paramIndex++}`;
    params.push(filtros.centro_salud_id);
  }

  if (filtros.profesional_id) {
    query += ` AND a.profesional_id = $${paramIndex++}`;
    params.push(filtros.profesional_id);
  }

  if (filtros.motivo_consulta) {
    query += ` AND a.motivo_consulta ILIKE $${paramIndex++}`;
    params.push(`%${filtros.motivo_consulta}%`);
  }

  if (filtros.estado) {
    query += ` AND a.estado = $${paramIndex++}`;
    params.push(filtros.estado);
  }

  query += ' ORDER BY a.fecha_hora DESC';

  const result = await pool.query(query, params);
  return result.rows;
};
