/**
 * Sthitih Canvas Export Utilities
 * Generates formatted 7-slide landscape PDF document with Sthitih trademark and author credits.
 */

import { ProblemEnquiryCanvasData } from '@/components/ProblemEnquiryCanvas';

export interface CanvasExportMeta {
  teamName?: string;
  inviteCode?: string;
  mentorName?: string;
  problemTitle?: string;
  psId?: string;
}

function escapePdfText(str: string | undefined | null): string {
  if (!str) return '';
  return String(str)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E\r\n\t]/g, ' '); // Map non-ASCII safely for standard Helvetica
}

function wrapTextLines(text: string, maxCharsPerLine: number): string[] {
  if (!text) return [];
  const lines: string[] = [];
  const rawParagraphs = text.split('\n');

  for (const para of rawParagraphs) {
    const trimmed = para.trim();
    if (!trimmed) {
      lines.push('');
      continue;
    }
    const words = trimmed.split(' ');
    let currentLine = '';

    for (const word of words) {
      if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
        currentLine = (currentLine + ' ' + word).trim();
      } else {
        if (currentLine) lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) {
      lines.push(currentLine);
    }
  }
  return lines;
}

/**
 * Builds a pure vector 7-page landscape slide PDF adhering to the PDF 1.4 specification.
 * Zero external dependencies, 100% offline, universally viewable in any PDF reader.
 */
export function exportCanvasToPDF(canvas: ProblemEnquiryCanvasData, meta: CanvasExportMeta = {}) {
  const teamName = escapePdfText(meta.teamName || 'Team Innovation Workspace');
  const problemTitle = escapePdfText(meta.problemTitle || canvas.problemStatement?.slice(0, 75) || 'Empirical Problem Enquiry');
  const dateStr = new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
  const authorCredit = 'All rights reserved. Intellectual Property of Svavas. Author: Mr. Mohanakrishna Kalahasthi.';

  const PAGE_WIDTH = 842;
  const PAGE_HEIGHT = 595;

  const stages = [
    {
      num: 1,
      title: 'PROBLEM STATEMENT & DESCRIPTION',
      color: [0.97, 0.98, 0.98], // #F8F9FA
      type: 'single',
      content: canvas.problemStatement || 'No description provided.',
      subtitle: 'Primary empirical hypothesis, context, core challenges, and user objectives.'
    },
    {
      num: 2,
      title: 'BREAKDOWN OF PROBLEM AREAS',
      color: [0.66, 0.82, 0.56], // #A9D08E
      type: 'quadrants',
      quadrants: [
        { label: 'Scientific', text: canvas.breakdown?.scientific || 'Scientific inquiry & hypothesis...' },
        { label: 'Technical', text: canvas.breakdown?.technical || 'Technical barriers & tech stack challenges...' },
        { label: 'Functional', text: canvas.breakdown?.functional || 'Functional user requirements & workflows...' },
        { label: 'Generic', text: canvas.breakdown?.generic || 'Broader context, policy, environmental impact...' },
      ],
      subtitle: 'Multi-dimensional decomposition across four analytical quadrants.'
    },
    {
      num: 3,
      title: 'FUNDAMENTAL LAWS, RULES, THEORY LINKED',
      color: [1.0, 0.90, 0.60], // #FFE599
      type: 'columns',
      columns: [
        { label: 'Science', text: canvas.fundamentalLaws?.science || 'Physical, chemical, mathematical laws...' },
        { label: 'Technology', text: canvas.fundamentalLaws?.technology || 'Computer science paradigms, algorithmic complexity...' },
      ],
      subtitle: 'Theoretical underpinnings, natural principles, and technological laws.'
    },
    {
      num: 4,
      title: 'RELATED FRAMEWORKS / MATH / LOGIC MODELS',
      color: [0.74, 0.84, 0.93], // #BDD7EE
      type: 'columns',
      columns: [
        { label: 'Science', text: canvas.relatedFrameworks?.science || 'Mathematical formulas, statistical models, physics engines...' },
        { label: 'Technology', text: canvas.relatedFrameworks?.technology || 'System frameworks, protocols, architectures...' },
      ],
      subtitle: 'Mathematical formulations, architectural frameworks, and formal logic models.'
    },
    {
      num: 5,
      title: 'IDENTIFY SIMILAR SOLUTIONS, COMPARABLE PRODUCTS',
      color: [0.97, 0.80, 0.68], // #F8CBAD
      type: 'single',
      content: canvas.similarSolutions || 'No prior art or comparative solutions documented yet.',
      subtitle: 'Analysis of prior art, competitive products, existing repositories, and patents.'
    },
    {
      num: 6,
      title: 'MAP RESOURCES & SUPPORT REQUIREMENTS',
      color: [0.82, 0.84, 0.86], // #D1D5DB
      type: 'single',
      content: canvas.resourcesRequirements || 'No resources or support requirements specified.',
      subtitle: 'Hardware sensors, compute credits, datasets, APIs, and faculty mentorship.'
    },
    {
      num: 7,
      title: 'PROPOSED SOLUTION & IMPACT',
      color: [1.0, 0.60, 0.80], // #FF99CC
      type: 'single',
      content: canvas.proposedSolution || 'No proposed solution or measurable outcomes articulated.',
      subtitle: 'Core innovation architecture, prototype milestones, and measurable outcomes.'
    }
  ];

  // Generate page content streams
  const pageStreams: string[] = [];

  for (const st of stages) {
    let stream = '';

    // 1. Top Brand Header Bar (#1B4332)
    stream += `q\n`;
    stream += `0.106 0.263 0.196 rg 0 540 842 55 re f\n`;
    stream += `1 1 1 rg\n`;
    stream += `BT /F2 14 Tf 40 568 Td (STHITIH EMPIRICAL INNOVATION CANVAS) Tj ET\n`;
    stream += `BT /F1 9 Tf 40 550 Td (Team: ${teamName}   |   Problem: ${problemTitle}   |   Date: ${dateStr}) Tj ET\n`;
    stream += `BT /F2 11 Tf 710 562 Td (STAGE ${st.num} OF 7) Tj ET\n`;
    stream += `Q\n`;

    // 2. Stage Section Header Outside Card
    stream += `q\n`;
    stream += `0.1 0.1 0.1 rg\n`;
    stream += `BT /F2 13 Tf 40 515 Td (${st.title}) Tj ET\n`;
    stream += `0.45 0.45 0.45 rg\n`;
    stream += `BT /F1 9 Tf 40 500 Td (${escapePdfText(st.subtitle)}) Tj ET\n`;
    stream += `Q\n`;

    // 3. Main Stage Colored Card (x=40, y=65, w=762, h=420)
    const [cr, cg, cb] = st.color;
    stream += `q\n`;
    stream += `${cr} ${cg} ${cb} rg 0.2 0.2 0.2 RG 2 w 40 65 762 420 re B\n`;
    stream += `Q\n`;

    // 4. Render Card Content based on stage type
    if (st.type === 'single') {
      const wrapped = wrapTextLines(escapePdfText(st.content), 105).slice(0, 24);
      stream += `q\n`;
      stream += `0.12 0.12 0.12 rg\n`;
      let textY = 450;
      for (const line of wrapped) {
        if (line) {
          stream += `BT /F1 11 Tf 65 ${textY} Td (${line}) Tj ET\n`;
        }
        textY -= 16;
      }
      stream += `Q\n`;
    } else if (st.type === 'columns' && st.columns) {
      // 2 Columns (Science & Technology)
      // Divider line down the center
      stream += `q\n`;
      stream += `0.2 0.2 0.2 RG 1.5 w 421 65 m 421 485 l S\n`;

      // Col 1 (Science)
      const col1 = st.columns[0];
      stream += `0.1 0.1 0.1 rg\n`;
      stream += `BT /F2 11 Tf 65 460 Td (${escapePdfText(col1.label).toUpperCase()}) Tj ET\n`;
      const col1Lines = wrapTextLines(escapePdfText(col1.text), 48).slice(0, 22);
      let y1 = 438;
      for (const line of col1Lines) {
        if (line) stream += `BT /F1 10 Tf 65 ${y1} Td (${line}) Tj ET\n`;
        y1 -= 15;
      }

      // Col 2 (Technology)
      const col2 = st.columns[1];
      stream += `BT /F2 11 Tf 445 460 Td (${escapePdfText(col2.label).toUpperCase()}) Tj ET\n`;
      const col2Lines = wrapTextLines(escapePdfText(col2.text), 48).slice(0, 22);
      let y2 = 438;
      for (const line of col2Lines) {
        if (line) stream += `BT /F1 10 Tf 445 ${y2} Td (${line}) Tj ET\n`;
        y2 -= 15;
      }
      stream += `Q\n`;
    } else if (st.type === 'quadrants' && st.quadrants) {
      // 4 Quadrants:
      // Horizontal divide at y = 275
      // Vertical divide at x = 421
      stream += `q\n`;
      stream += `0.2 0.2 0.2 RG 1.5 w\n`;
      stream += `421 65 m 421 485 l S\n`;
      stream += `40 275 m 802 275 l S\n`;

      const quads = [
        { ...st.quadrants[0], x: 65, startY: 460 },  // Top-Left: Scientific
        { ...st.quadrants[1], x: 445, startY: 460 }, // Top-Right: Technical
        { ...st.quadrants[2], x: 65, startY: 250 },  // Bottom-Left: Functional
        { ...st.quadrants[3], x: 445, startY: 250 }, // Bottom-Right: Generic
      ];

      for (const q of quads) {
        stream += `0.1 0.1 0.1 rg\n`;
        stream += `BT /F2 11 Tf ${q.x} ${q.startY} Td (${escapePdfText(q.label).toUpperCase()}) Tj ET\n`;
        const qLines = wrapTextLines(escapePdfText(q.text), 48).slice(0, 9);
        let qy = q.startY - 20;
        for (const line of qLines) {
          if (line) stream += `BT /F1 9.5 Tf ${q.x} ${qy} Td (${line}) Tj ET\n`;
          qy -= 14;
        }
      }
      stream += `Q\n`;
    }

    // 5. Bottom Footer Bar (Pristine copyright & slide count)
    stream += `q\n`;
    stream += `0.7 0.7 0.7 RG 1 w 40 45 m 802 45 l S\n`;
    stream += `0.35 0.35 0.35 rg\n`;
    stream += `BT /F2 8.5 Tf 40 26 Td (${authorCredit}) Tj ET\n`;
    stream += `BT /F1 8.5 Tf 745 26 Td (Slide ${st.num} of 7) Tj ET\n`;
    stream += `Q\n`;

    pageStreams.push(stream);
  }

  // Assemble full PDF document
  let pdf = `%PDF-1.4\n%\xE2\xE3\xCF\xD3\n`;
  const offsets: number[] = [];

  // Helper to record byte offsets
  const addObj = (objNum: number, content: string) => {
    offsets[objNum] = pdf.length;
    pdf += `${objNum} 0 obj\n${content}\nendobj\n`;
  };

  // Object 1: Catalog
  addObj(1, `<< /Type /Catalog /Pages 2 0 R >>`);

  // Object 2: Pages Container
  const pageRefs = [3, 4, 5, 6, 7, 8, 9].map((n) => `${n} 0 R`).join(' ');
  addObj(2, `<< /Type /Pages /Kids [ ${pageRefs} ] /Count 7 >>`);

  // Objects 3 to 9: Page Objects (each references its content stream: 10 to 16)
  for (let i = 0; i < 7; i++) {
    const pageNum = 3 + i;
    const contentNum = 10 + i;
    addObj(
      pageNum,
      `<< /Type /Page /Parent 2 0 R /MediaBox [ 0 0 ${PAGE_WIDTH} ${PAGE_HEIGHT} ] /Resources << /Font << /F1 17 0 R /F2 18 0 R >> >> /Contents ${contentNum} 0 R >>`
    );
  }

  // Objects 10 to 16: Content Streams
  for (let i = 0; i < 7; i++) {
    const contentNum = 10 + i;
    const stream = pageStreams[i];
    const streamBytes = new TextEncoder().encode(stream);
    addObj(contentNum, `<< /Length ${streamBytes.length} >>\nstream\n${stream}\nendstream`);
  }

  // Object 17: Regular Font (Helvetica)
  addObj(17, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>`);

  // Object 18: Bold Font (Helvetica-Bold)
  addObj(18, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>`);

  // Cross-reference table (XREF)
  const xrefOffset = pdf.length;
  pdf += `xref\n0 19\n`;
  pdf += `0000000000 65535 f \n`;

  for (let i = 1; i <= 18; i++) {
    const off = offsets[i] || 0;
    pdf += `${String(off).padStart(10, '0')} 00000 n \n`;
  }

  // Trailer
  pdf += `trailer\n<< /Size 19 /Root 1 0 R >>\n`;
  pdf += `startxref\n${xrefOffset}\n%%EOF\n`;

  // Create Blob and Trigger Instant Download
  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeFilename = (meta.teamName || 'Canvas').replace(/[^a-zA-Z0-9_-]/g, '_');
  a.download = `Problem-Enquiry-Canvas-${safeFilename}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
