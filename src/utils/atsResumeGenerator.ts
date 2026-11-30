import { jsPDF } from 'jspdf';
import { PortfolioData } from '../types';

const NAVY = '#0f3d73';
const DARK_TEXT = '#111827';
const BODY_TEXT = '#1f2937';
const MUTED_TEXT = '#4b5563';
const RULE_COLOR = '#0f3d73';

const formatResumeDate = (dateStr: string): string => {
  if (!dateStr) return '';
  if (/^[A-Za-z]/.test(dateStr)) return dateStr;
  const parts = dateStr.split('-');
  if (parts.length === 1) return parts[0];
  const year = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10);
  if (Number.isNaN(year) || Number.isNaN(month)) return dateStr;
  const date = new Date(year, month - 1, 1);
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

/**
 * Generates a true selectable-text, single-column ATS-friendly PDF
 * modeled cleanly after Abu Bakkar Siddik's CV structure (Email & Location only, no phone).
 */
export function buildAtsResumePdf(data: PortfolioData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 595.28
  const pageHeight = doc.internal.pageSize.getHeight(); // 841.89
  const marginX = 44;
  const contentWidth = pageWidth - marginX * 2;
  const bottomLimit = pageHeight - 46;
  let y = 46;

  const ensureSpace = (needed: number) => {
    if (y + needed > bottomLimit) {
      doc.addPage();
      y = 46;
    }
  };

  const drawSectionHeader = (title: string) => {
    ensureSpace(34);
    y += 8;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.setTextColor(NAVY);
    doc.text(title.toUpperCase(), marginX, y);
    y += 5;
    doc.setDrawColor(RULE_COLOR);
    doc.setLineWidth(1);
    doc.line(marginX, y, pageWidth - marginX, y);
    y += 14;
  };

  // --- Header (ATS clean single-column) ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.setTextColor(NAVY);
  doc.text((data.personal.name || 'Abu Bakkar Siddik').toUpperCase(), marginX, y);
  y += 16;

  if (data.personal.title) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(MUTED_TEXT);
    const titleLines = doc.splitTextToSize(data.personal.title, contentWidth);
    doc.text(titleLines, marginX, y);
    y += titleLines.length * 13 + 3;
  }

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(BODY_TEXT);

  const metaRows: Array<{ label: string; value: string }> = [];
  if (data.personal.location) {
    metaRows.push({ label: 'Address:', value: data.personal.location });
  }
  if (data.personal.email) {
    metaRows.push({ label: 'Email:', value: data.personal.email });
  }
  const linkedIn = data.personal.socials?.find((s) =>
    s.platform.toLowerCase().includes('linkedin')
  );
  if (linkedIn?.handle || linkedIn?.url) {
    metaRows.push({ label: 'LinkedIn:', value: linkedIn.handle || linkedIn.url });
  }

  metaRows.forEach((row) => {
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(DARK_TEXT);
    doc.text(row.label, marginX, y);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(BODY_TEXT);
    doc.text(row.value, marginX + 58, y);
    y += 13;
  });

  // --- Summary ---
  const summaryText = data.personal.bio || data.personal.tagline;
  if (summaryText) {
    drawSectionHeader('Summary');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(BODY_TEXT);
    const lines = doc.splitTextToSize(summaryText, contentWidth);
    ensureSpace(lines.length * 13 + 6);
    doc.text(lines, marginX, y);
    y += lines.length * 13 + 4;
  }

  // --- Work Experience ---
  if (data.experience && data.experience.length > 0) {
    drawSectionHeader('Work Experience');

    data.experience.forEach((exp, expIdx) => {
      ensureSpace(44);
      const dateRange = `${formatResumeDate(exp.startDate)} - ${
        exp.current ? 'Present' : formatResumeDate(exp.endDate)
      }`;

      // Company + right-aligned date
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(DARK_TEXT);
      doc.text(exp.company, marginX, y);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(MUTED_TEXT);
      doc.text(dateRange, pageWidth - marginX, y, { align: 'right' });
      y += 13;

      // Role
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.5);
      doc.setTextColor(NAVY);
      const roleLines = doc.splitTextToSize(exp.role, contentWidth);
      doc.text(roleLines, marginX, y);
      y += roleLines.length * 12.5 + 1.5;

      // Career Progression (if present)
      if (exp.progression && exp.progression.length > 0) {
        const progressionText = `Career Progression: ${exp.progression
          .map((p) => p.title)
          .join(' -> ')}`;
        doc.setFont('helvetica', 'italic');
        doc.setFontSize(8.8);
        doc.setTextColor(MUTED_TEXT);
        const progLines = doc.splitTextToSize(progressionText, contentWidth);
        ensureSpace(progLines.length * 11.5 + 4);
        doc.text(progLines, marginX, y);
        y += progLines.length * 11.5 + 3;
      }

      const bullets =
        exp.highlights && exp.highlights.length > 0
          ? exp.highlights
          : exp.description
            ? [exp.description]
            : [];

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.2);
      doc.setTextColor(BODY_TEXT);

      bullets.forEach((bullet) => {
        const wrapped = doc.splitTextToSize(bullet, contentWidth - 14);
        ensureSpace(wrapped.length * 12.5 + 3);
        doc.text('•', marginX + 3, y);
        doc.text(wrapped, marginX + 14, y);
        y += wrapped.length * 12.5 + 2.5;
      });

      if (expIdx < data.experience.length - 1) {
        y += 6;
      }
    });
  }

  // --- Education ---
  if (data.education && data.education.length > 0) {
    drawSectionHeader('Education');

    data.education.forEach((edu, idx) => {
      ensureSpace(36);
      const dateRange = `${formatResumeDate(edu.startDate)} - ${
        edu.current ? 'Present' : formatResumeDate(edu.endDate)
      }`;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10);
      doc.setTextColor(DARK_TEXT);
      doc.text(edu.degree, marginX, y);

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(9.2);
      doc.setTextColor(MUTED_TEXT);
      doc.text(dateRange, pageWidth - marginX, y, { align: 'right' });
      y += 13;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.4);
      doc.setTextColor(BODY_TEXT);
      doc.text(edu.institution, marginX, y);
      y += 12.5;

      if (edu.field) {
        const majorLines = doc.splitTextToSize(`Major in ${edu.field}`, contentWidth - 14);
        doc.text('•', marginX + 3, y);
        doc.text(majorLines, marginX + 14, y);
        y += majorLines.length * 12.5 + 2;
      }

      if (idx < data.education.length - 1) {
        y += 5;
      }
    });
  }

  // --- Skills & Languages (Additional Information) ---
  const hasSkills = data.skills && data.skills.length > 0;
  const hasLanguages = data.personal.languages && data.personal.languages.length > 0;

  if (hasSkills || hasLanguages) {
    drawSectionHeader('Skills & Additional Information');

    doc.setFontSize(9.2);

    data.skills?.forEach((cat) => {
      const skillNames = cat.skills.map((s) => s.name).join(', ');
      if (!skillNames) return;
      const lineText = `${cat.category}: ${skillNames}`;
      const wrapped = doc.splitTextToSize(lineText, contentWidth - 14);
      ensureSpace(wrapped.length * 12.5 + 4);

      doc.setFont('helvetica', 'bold');
      doc.setTextColor(DARK_TEXT);
      doc.text('•', marginX + 3, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(BODY_TEXT);
      doc.text(wrapped, marginX + 14, y);
      y += wrapped.length * 12.5 + 3.5;
    });

    if (hasLanguages) {
      const langList = data.personal.languages
        .map((l) => `${l.language} (${l.proficiency})`)
        .join(', ');
      const wrapped = doc.splitTextToSize(`Languages: ${langList}`, contentWidth - 14);
      ensureSpace(wrapped.length * 12.5 + 4);
      doc.text('•', marginX + 3, y);
      doc.text(wrapped, marginX + 14, y);
      y += wrapped.length * 12.5 + 4;
    }
  }

  // --- Honors, Awards & Certifications (if present) ---
  if (data.certifications && data.certifications.length > 0) {
    drawSectionHeader('Honors, Awards & Certifications');
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.2);
    doc.setTextColor(BODY_TEXT);

    data.certifications.forEach((cert) => {
      const certLine = `${cert.name} — ${cert.issuer}${
        cert.issueDate ? ` (${formatResumeDate(cert.issueDate)})` : ''
      }`;
      const wrapped = doc.splitTextToSize(certLine, contentWidth - 14);
      ensureSpace(wrapped.length * 12.5 + 4);
      doc.text('•', marginX + 3, y);
      doc.text(wrapped, marginX + 14, y);
      y += wrapped.length * 12.5 + 3;
    });
  }

  return doc;
}

export function downloadAtsResumePdf(data: PortfolioData): void {
  const doc = buildAtsResumePdf(data);
  const safeName = (data.personal.name || 'Abu_Bakkar_Siddik')
    .trim()
    .replace(/\s+/g, '_');
  doc.save(`${safeName}_Resume.pdf`);
}

/**
 * Helper to wrap text onto a 2D canvas cleanly.
 */
function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Renders a crisp, high-resolution (2x Retina) PNG data URL of the ATS-friendly CV
 * with zero Tailwind/CORS/oklch compatibility issues.
 */
export function renderAtsResumePngDataUrl(data: PortfolioData): string {
  const logicalWidth = 820;
  const marginX = 56;
  const contentWidth = logicalWidth - marginX * 2;
  const scale = 2;

  // Measure height in a dry-run pass, then render cleanly at exact height
  const measureCanvas = document.createElement('canvas');
  const mCtx = measureCanvas.getContext('2d');
  if (!mCtx) return '';

  const renderPass = (ctx: CanvasRenderingContext2D, draw: boolean): number => {
    let y = 58;

    const sectionHeader = (title: string) => {
      y += 14;
      if (draw) {
        ctx.font = '700 13px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = NAVY;
        ctx.fillText(title.toUpperCase(), marginX, y);
        ctx.strokeStyle = RULE_COLOR;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(marginX, y + 7);
        ctx.lineTo(logicalWidth - marginX, y + 7);
        ctx.stroke();
      }
      y += 26;
    };

    // Name Header
    if (draw) {
      ctx.font = '800 28px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = NAVY;
      ctx.fillText((data.personal.name || 'Abu Bakkar Siddik').toUpperCase(), marginX, y);
    }
    y += 24;

    // Title
    if (data.personal.title) {
      ctx.font = '600 13.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      const titleLines = wrapCanvasText(ctx, data.personal.title, contentWidth);
      if (draw) {
        ctx.fillStyle = MUTED_TEXT;
        titleLines.forEach((line, i) => ctx.fillText(line, marginX, y + i * 18));
      }
      y += titleLines.length * 18 + 8;
    }

    // Contact Details (Location & Email only — never phone)
    const metaRows: Array<{ label: string; value: string }> = [];
    if (data.personal.location) {
      metaRows.push({ label: 'Address:', value: data.personal.location });
    }
    if (data.personal.email) {
      metaRows.push({ label: 'Email:', value: data.personal.email });
    }

    metaRows.forEach((row) => {
      if (draw) {
        ctx.font = '700 12.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = DARK_TEXT;
        ctx.fillText(row.label, marginX, y);
        ctx.font = '400 12.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillStyle = BODY_TEXT;
        ctx.fillText(row.value, marginX + 76, y);
      }
      y += 19;
    });

    // Summary
    const summaryText = data.personal.bio || data.personal.tagline;
    if (summaryText) {
      sectionHeader('Summary');
      ctx.font = '400 12.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
      const lines = wrapCanvasText(ctx, summaryText, contentWidth);
      if (draw) {
        ctx.fillStyle = BODY_TEXT;
        lines.forEach((line, i) => ctx.fillText(line, marginX, y + i * 19));
      }
      y += lines.length * 19 + 6;
    }

    // Work Experience
    if (data.experience && data.experience.length > 0) {
      sectionHeader('Work Experience');

      data.experience.forEach((exp, idx) => {
        const dateRange = `${formatResumeDate(exp.startDate)} – ${
          exp.current ? 'Present' : formatResumeDate(exp.endDate)
        }`;

        if (draw) {
          ctx.font = '700 13.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillStyle = DARK_TEXT;
          ctx.fillText(exp.company, marginX, y);

          ctx.font = '600 12px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillStyle = MUTED_TEXT;
          const dateW = ctx.measureText(dateRange).width;
          ctx.fillText(dateRange, logicalWidth - marginX - dateW, y);
        }
        y += 18;

        if (draw) {
          ctx.font = '600 12.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillStyle = NAVY;
          ctx.fillText(exp.role, marginX, y);
        }
        y += 18;

        const bullets =
          exp.highlights && exp.highlights.length > 0
            ? exp.highlights
            : exp.description
              ? [exp.description]
              : [];

        ctx.font = '400 12.2px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
        bullets.forEach((bullet) => {
          const lines = wrapCanvasText(ctx, bullet, contentWidth - 18);
          if (draw) {
            ctx.fillStyle = NAVY;
            ctx.fillText('•', marginX + 3, y);
            ctx.fillStyle = BODY_TEXT;
            lines.forEach((line, i) => ctx.fillText(line, marginX + 18, y + i * 17.5));
          }
          y += lines.length * 17.5 + 4;
        });

        if (idx < data.experience.length - 1) {
          y += 10;
        }
      });
    }

    // Education
    if (data.education && data.education.length > 0) {
      sectionHeader('Education');

      data.education.forEach((edu, idx) => {
        const dateRange = `${formatResumeDate(edu.startDate)} – ${
          edu.current ? 'Present' : formatResumeDate(edu.endDate)
        }`;

        if (draw) {
          ctx.font = '700 13.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillStyle = DARK_TEXT;
          ctx.fillText(edu.degree, marginX, y);

          ctx.font = '600 12px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillStyle = MUTED_TEXT;
          const dateW = ctx.measureText(dateRange).width;
          ctx.fillText(dateRange, logicalWidth - marginX - dateW, y);
        }
        y += 18;

        if (draw) {
          ctx.font = '500 12.5px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          ctx.fillStyle = BODY_TEXT;
          ctx.fillText(edu.institution, marginX, y);
        }
        y += 18;

        if (edu.field) {
          ctx.font = '400 12.2px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';
          if (draw) {
            ctx.fillStyle = NAVY;
            ctx.fillText('•', marginX + 3, y);
            ctx.fillStyle = BODY_TEXT;
            ctx.fillText(`Major in ${edu.field}`, marginX + 18, y);
          }
          y += 18;
        }

        if (idx < data.education.length - 1) {
          y += 8;
        }
      });
    }

    // Skills & Languages
    if ((data.skills && data.skills.length > 0) || (data.personal.languages && data.personal.languages.length > 0)) {
      sectionHeader('Additional Information & Skills');
      ctx.font = '400 12.2px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, sans-serif';

      data.skills?.forEach((cat) => {
        const names = cat.skills.map((s) => s.name).join(', ');
        if (!names) return;
        const fullLine = `${cat.category}: ${names}`;
        const lines = wrapCanvasText(ctx, fullLine, contentWidth - 18);
        if (draw) {
          ctx.fillStyle = NAVY;
          ctx.fillText('•', marginX + 3, y);
          ctx.fillStyle = BODY_TEXT;
          lines.forEach((line, i) => ctx.fillText(line, marginX + 18, y + i * 17.5));
        }
        y += lines.length * 17.5 + 5;
      });

      if (data.personal.languages && data.personal.languages.length > 0) {
        const langStr = `Languages: ${data.personal.languages
          .map((l) => `${l.language} (${l.proficiency})`)
          .join(', ')}`;
        const lines = wrapCanvasText(ctx, langStr, contentWidth - 18);
        if (draw) {
          ctx.fillStyle = NAVY;
          ctx.fillText('•', marginX + 3, y);
          ctx.fillStyle = BODY_TEXT;
          lines.forEach((line, i) => ctx.fillText(line, marginX + 18, y + i * 17.5));
        }
        y += lines.length * 17.5 + 5;
      }
    }

    return y + 48;
  };

  const totalHeight = Math.max(1120, Math.ceil(renderPass(mCtx, false)));
  const canvas = document.createElement('canvas');
  canvas.width = logicalWidth * scale;
  canvas.height = totalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  ctx.scale(scale, scale);
  // Crisp white ATS page background
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, logicalWidth, totalHeight);

  // Subtle top navy accent bar
  ctx.fillStyle = NAVY;
  ctx.fillRect(0, 0, logicalWidth, 6);

  renderPass(ctx, true);

  return canvas.toDataURL('image/png', 1.0);
}

export function downloadAtsResumePng(data: PortfolioData): void {
  const dataUrl = renderAtsResumePngDataUrl(data);
  if (!dataUrl) return;
  const link = document.createElement('a');
  const safeName = (data.personal.name || 'Abu_Bakkar_Siddik')
    .trim()
    .replace(/\s+/g, '_');
  link.download = `${safeName}_ATS_Resume.png`;
  link.href = dataUrl;
  link.click();
}
