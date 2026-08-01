import dotenv from 'dotenv';

dotenv.config();

const SYSTEM_PROMPT = `Eres un analista de datos de la red de centros de salud.
Tu tarea es generar reportes claros y profesionales a partir de datos de atenciones médicas.

El reporte debe incluir:
1. Resumen ejecutivo (2-3 oraciones)
2. Estadísticas clave (total atenciones, motivos más frecuentes, distribución por profesional/centro)
3. Distribución por estado (abiertas, cerradas, anuladas)
4. Tendencias o patrones observados
5. Recomendaciones operativas (si aplica)

Responde siempre en español. Sé conciso pero informativo.
Formatea el texto con secciones claras usando markdown.`;

export const generarAnalisis = async (datosConsulta: any[]): Promise<string> => {
  const apiKey = process.env.IA_API_KEY || '';
  const apiUrl = process.env.IA_API_URL || 'https://api.groq.com/openai/v1/chat/completions';
  const model = process.env.IA_MODEL || 'llama-3.3-70b-versatile';

  try {
    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { 
            role: 'user', 
            content: `Genera un reporte basado en los siguientes datos de atenciones médicas:\n\n${JSON.stringify(datosConsulta, null, 2)}` 
          }
        ],
        temperature: 0.3
      })
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.statusText}`);
    }

    const data: any = await response.json();
    return data.choices?.[0]?.message?.content || 'No se pudo obtener el análisis.';
  } catch (error) {
    console.error('Error al llamar al servicio de IA:', error);
    return 'Error al generar análisis con el modelo de IA. Los datos se presentan en crudo en el PDF.';
  }
};
