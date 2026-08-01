import { Request, Response } from 'express';
import { runDynamicQuery } from '../services/query.service';
import { generarAnalisis } from '../services/ia.service';
import { generarPDFStream } from '../services/pdf.service';

export const generarReporte = async (req: Request, res: Response) => {
  try {
    const filtros = req.body;
    
    // 1. Consulta dinámica a base de datos
    const atenciones = await runDynamicQuery(filtros);
    
    if (atenciones.length === 0) {
      return res.status(404).json({ error: 'No se encontraron atenciones para los filtros seleccionados' });
    }

    // 2. Generar análisis con IA (se omiten los datos personales del paciente para cuidar su privacidad)
    const atencionesAnonimas = atenciones.map(({ paciente_nombre, paciente_dni, ...resto }) => resto);
    const analisis = await generarAnalisis(atencionesAnonimas);

    const reporteData = {
      titulo: 'Reporte de Atenciones Médicas',
      periodo: `${filtros.fecha_desde} - ${filtros.fecha_hasta}`,
      total_atenciones: atenciones.length,
      resumen_ia: analisis,
      datos: atenciones,
      generado_en: new Date().toISOString()
    };

    if (filtros.formato === 'json') {
      return res.json({ reporte: reporteData });
    }

    // 3. Generar PDF
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=reporte.pdf');
    
    const doc = generarPDFStream(reporteData);
    doc.pipe(res);
    doc.end();

  } catch (error) {
    console.error('Error al generar reporte:', error);
    res.status(500).json({ error: 'Error interno del servidor al generar reporte' });
  }
};
