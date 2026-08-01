import PDFDocument from 'pdfkit';

/**
 * Parsea texto markdown y lo renderiza con formato en un documento PDFKit.
 * Soporta: encabezados (##, ###), negrita (**), tablas (|), separadores (---),
 * listas numeradas y con viñetas, y texto normal.
 */
const renderMarkdownToPDF = (doc: PDFKit.PDFDocument, markdown: string) => {
  const lines = markdown.split('\n');
  let inTable = false;
  let tableHeaders: string[] = [];
  let tableColWidths: number[] = [];
  const pageWidth = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();

    // Saltar líneas vacías
    if (trimmed === '') {
      if (inTable) {
        inTable = false;
        tableHeaders = [];
      }
      doc.moveDown(0.3);
      continue;
    }

    // Separador horizontal (--- o ***)
    if (/^[-*_]{3,}$/.test(trimmed)) {
      doc.moveDown(0.3);
      const y = doc.y;
      doc.moveTo(doc.page.margins.left, y)
        .lineTo(doc.page.width - doc.page.margins.right, y)
        .strokeColor('#cccccc')
        .lineWidth(0.5)
        .stroke();
      doc.moveDown(0.5);
      continue;
    }

    // Encabezado ## (h2)
    if (/^##\s+/.test(trimmed)) {
      const text = trimmed.replace(/^##\s+/, '').replace(/[#*]/g, '');
      doc.moveDown(0.5);
      doc.fontSize(15).font('Helvetica-Bold').text(cleanMarkdown(text));
      doc.moveDown(0.3);
      doc.font('Helvetica');
      continue;
    }

    // Encabezado ### (h3)
    if (/^###\s+/.test(trimmed)) {
      const text = trimmed.replace(/^###\s+/, '').replace(/[#*]/g, '');
      doc.moveDown(0.4);
      doc.fontSize(13).font('Helvetica-Bold').text(cleanMarkdown(text));
      doc.moveDown(0.2);
      doc.font('Helvetica');
      continue;
    }

    // Encabezado # (h1)
    if (/^#\s+/.test(trimmed)) {
      const text = trimmed.replace(/^#\s+/, '').replace(/[#*]/g, '');
      doc.moveDown(0.5);
      doc.fontSize(17).font('Helvetica-Bold').text(cleanMarkdown(text), { align: 'center' });
      doc.moveDown(0.4);
      doc.font('Helvetica');
      continue;
    }

    // Línea de tabla (separador de encabezado |---|---|)
    if (/^\|[\s-:|]+\|$/.test(trimmed)) {
      // Es la línea separadora del header de la tabla, la saltamos
      continue;
    }

    // Fila de tabla |...|...|
    if (/^\|/.test(trimmed) && /\|$/.test(trimmed)) {
      const cells = trimmed.split('|').filter(c => c.trim() !== '').map(c => cleanMarkdown(c.trim()));

      if (!inTable) {
        // Es la primera fila → header
        inTable = true;
        tableHeaders = cells;
        const colCount = cells.length;
        tableColWidths = cells.map(() => pageWidth / colCount);

        // Dibujar header con fondo
        const startX = doc.page.margins.left;
        const y = doc.y;
        const rowHeight = 20;

        doc.save();
        doc.rect(startX, y, pageWidth, rowHeight).fill('#2c3e50');
        doc.fillColor('#ffffff').fontSize(9).font('Helvetica-Bold');

        cells.forEach((cell, idx) => {
          const cellX = startX + tableColWidths.slice(0, idx).reduce((a, b) => a + b, 0);
          doc.text(cell, cellX + 4, y + 5, {
            width: tableColWidths[idx] - 8,
            height: rowHeight,
            ellipsis: true
          });
        });

        doc.restore();
        doc.fillColor('#000000').font('Helvetica');
        doc.y = y + rowHeight;
      } else {
        // Fila de datos
        const startX = doc.page.margins.left;
        const y = doc.y;
        const rowHeight = 18;
        const rowIndex = i;

        // Fondo alternado
        if (rowIndex % 2 === 0) {
          doc.save();
          doc.rect(startX, y, pageWidth, rowHeight).fill('#f5f6fa');
          doc.restore();
        }

        doc.fillColor('#333333').fontSize(9).font('Helvetica');
        cells.forEach((cell, idx) => {
          const cellX = startX + tableColWidths.slice(0, idx).reduce((a, b) => a + b, 0);
          doc.text(cell, cellX + 4, y + 4, {
            width: tableColWidths[idx] - 8,
            height: rowHeight,
            ellipsis: true
          });
        });

        doc.fillColor('#000000');
        doc.y = y + rowHeight;
      }
      continue;
    }

    // Si salimos de una tabla
    if (inTable) {
      inTable = false;
      tableHeaders = [];
      doc.moveDown(0.3);
    }

    // Lista numerada (1. texto, 2. texto, etc.)
    if (/^\d+\.\s+/.test(trimmed)) {
      const text = trimmed.replace(/^\d+\.\s+/, '');
      const number = trimmed.match(/^(\d+)\./)?.[1] || '';
      doc.fontSize(10).font('Helvetica-Bold').text(`${number}. `, {
        continued: true
      });
      doc.font('Helvetica');
      renderInlineFormatting(doc, text);
      doc.moveDown(0.2);
      continue;
    }

    // Lista con viñetas (- texto o * texto)
    if (/^[-*•]\s+/.test(trimmed)) {
      const text = trimmed.replace(/^[-*•]\s+/, '');
      doc.fontSize(10).text('  •  ', { continued: true });
      renderInlineFormatting(doc, text);
      doc.moveDown(0.2);
      continue;
    }

    // Texto normal
    doc.fontSize(10).font('Helvetica');
    renderInlineFormatting(doc, trimmed);
    doc.moveDown(0.1);
  }
};

/**
 * Renderiza texto con formato inline (negrita **texto**, itálica *texto*) en PDFKit.
 */
const renderInlineFormatting = (doc: PDFKit.PDFDocument, text: string) => {
  // Primero limpiar residuos generales
  let cleaned = text
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/\\/g, '')
    .replace(/[\u0007\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '') // control chars
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // [link text](url) -> link text
    .replace(/[`~]/g, '')
    .replace(/\u{1F4CA}|\u{1F3E5}|\u{2705}|\u{26A0}|\u{1F4C8}|\u{1F4CB}|\u{1F4DD}|\u{2B50}|\u{1F4A1}|\u{1F6A8}|\u{2139}|\u{1F50D}/gu, '') // common emojis
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}]/gu, '') // all emojis
    .replace(/\?\s*vs\s*\?/g, ' vs ')
    .replace(/\u0007/g, '• ') // bell char used as bullet
    .trim();

  if (!cleaned) return;

  // Separar por segmentos de negrita **...**
  const parts = cleaned.split(/(\*\*[^*]+\*\*)/g);

  parts.forEach((part, idx) => {
    const isLast = idx === parts.length - 1;
    if (/^\*\*(.+)\*\*$/.test(part)) {
      // Negrita
      const boldText = part.replace(/\*\*/g, '');
      doc.font('Helvetica-Bold').text(boldText, { continued: !isLast });
      doc.font('Helvetica');
    } else if (part) {
      // Limpiar itálica simple *texto* sin ser confundida con viñetas
      const finalText = part.replace(/\*([^*]+)\*/g, '$1');
      doc.font('Helvetica').text(finalText, { continued: !isLast });
    }
  });
};

/**
 * Limpia marcadores markdown residuales de un string.
 */
const cleanMarkdown = (text: string): string => {
  return text
    .replace(/\*\*/g, '')          // negrita
    .replace(/\*([^*]+)\*/g, '$1') // itálica
    .replace(/<br\s*\/?>/gi, ' ')  // <br> tags
    .replace(/\\/g, '')            // backslashes
    .replace(/[`~]/g, '')          // code marks
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // markdown links
    .replace(/[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}\u{FE00}-\u{FE0F}\u{1FA00}-\u{1FA6F}\u{1FA70}-\u{1FAFF}]/gu, '') // emojis
    .replace(/[\u0007\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '') // control chars
    .replace(/\?\s*vs\s*\?/g, ' vs ')
    .replace(/\?\s*%/g, '%')       // ?% artifacts
    .trim();
};

export const generarPDFStream = (data: {
  titulo: string;
  periodo: string;
  total_atenciones: number;
  resumen_ia: string;
  datos: any[];
  generado_en: string;
}) => {
  const doc = new PDFDocument({ margin: 50 });

  // Título principal
  doc.fontSize(22).font('Helvetica-Bold').text(data.titulo, { align: 'center' });
  doc.moveDown(0.5);

  // Línea decorativa bajo el título
  const titleLineY = doc.y;
  doc.moveTo(doc.page.margins.left + 100, titleLineY)
    .lineTo(doc.page.width - doc.page.margins.right - 100, titleLineY)
    .strokeColor('#2c3e50')
    .lineWidth(1.5)
    .stroke();
  doc.moveDown(0.5);

  // Metadatos
  doc.fontSize(10).font('Helvetica').fillColor('#555555');
  doc.text(`Período: ${data.periodo}`);
  doc.text(`Total atenciones analizadas: ${data.total_atenciones}`);
  doc.text(`Generado en: ${data.generado_en}`);
  doc.fillColor('#000000');
  doc.moveDown(1.5);

  // Sección: Análisis IA
  doc.fontSize(16).font('Helvetica-Bold').fillColor('#2c3e50').text('Análisis y Reporte de IA');
  doc.moveDown(0.3);
  const sectionLineY = doc.y;
  doc.moveTo(doc.page.margins.left, sectionLineY)
    .lineTo(doc.page.width - doc.page.margins.right, sectionLineY)
    .strokeColor('#2c3e50')
    .lineWidth(1)
    .stroke();
  doc.moveDown(0.5);
  doc.fillColor('#000000');

  // Renderizar markdown con formato
  renderMarkdownToPDF(doc, data.resumen_ia);
  doc.moveDown(2);

  // Sección: Detalle de Atenciones
  doc.addPage();
  doc.fontSize(16).font('Helvetica-Bold').fillColor('#2c3e50').text('Detalle de Atenciones');
  doc.moveDown(0.3);
  const detailLineY = doc.y;
  doc.moveTo(doc.page.margins.left, detailLineY)
    .lineTo(doc.page.width - doc.page.margins.right, detailLineY)
    .strokeColor('#2c3e50')
    .lineWidth(1)
    .stroke();
  doc.moveDown(0.5);
  doc.fillColor('#000000');

  data.datos.forEach((atencion, index) => {
    // Verificar si necesitamos nueva página
    if (doc.y > doc.page.height - 120) {
      doc.addPage();
    }

    // Número y encabezado de atención
    doc.fontSize(11).font('Helvetica-Bold').fillColor('#2c3e50')
      .text(`${index + 1}. ${atencion.paciente_nombre} (DNI: ${atencion.paciente_dni})`);
    doc.font('Helvetica').fontSize(9).fillColor('#333333');

    const fecha = new Date(atencion.fecha_hora).toLocaleDateString('es-AR');
    doc.text(`   Fecha: ${fecha}  |  Centro: ${atencion.centro_nombre} (${atencion.centro_tipo})  |  Cobertura: ${atencion.cobertura_medica || 'N/A'}`);
    doc.text(`   Profesional: ${atencion.profesional_nombre} - ${atencion.especialidad}`);
    doc.text(`   Motivo: ${atencion.motivo_consulta}`);
    doc.text(`   Diagnóstico: ${atencion.diagnostico || 'N/A'}`);
    doc.text(`   Indicaciones: ${atencion.indicaciones || 'N/A'}`);

    // Badge de estado
    const estadoColor = atencion.estado === 'cerrada' ? '#27ae60' : atencion.estado === 'abierta' ? '#f39c12' : '#e74c3c';
    doc.fillColor(estadoColor).text(`   Estado: ${atencion.estado.toUpperCase()}`);
    doc.fillColor('#000000');
    doc.moveDown(0.5);
  });

  return doc;
};
