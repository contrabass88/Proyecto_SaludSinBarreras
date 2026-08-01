export interface FiltrosReporte {
  fecha_desde: string;
  fecha_hasta: string;
  centro_salud_id?: string;
  profesional_id?: string;
  motivo_consulta?: string;
  estado?: 'abierta' | 'cerrada' | 'anulada';
  formato?: 'pdf' | 'json';
}

export interface AtencionData {
  id: string;
  fecha_hora: string;
  motivo_consulta: string;
  diagnostico: string | null;
  indicaciones: string | null;
  estado: string;
  paciente_nombre: string;
  paciente_dni: string;
  cobertura_medica: string | null;
  profesional_nombre: string;
  profesion: string;
  especialidad: string | null;
  centro_nombre: string;
  centro_tipo: string;
}

export interface ReporteResponse {
  titulo: string;
  periodo: string;
  total_atenciones: number;
  resumen_ia: string;
  datos: AtencionData[];
  generado_en: string;
}
