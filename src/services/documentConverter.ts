import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import type { FileFormat } from '@/types/converter';

export async function convertDocument(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const extension = file.name.split('.').pop()?.toLowerCase();
  
  onProgress?.(10);
  
  switch (extension) {
    case 'docx':
    case 'doc':
      return convertWordDocument(file, targetFormat, onProgress);
    case 'txt':
      return convertTextDocument(file, targetFormat, onProgress);
    case 'html':
      return convertHtmlDocument(file, targetFormat, onProgress);
    default:
      throw new Error(`Unsupported document format: ${extension}`);
  }
}

async function convertWordDocument(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(30);
  
  // Extract text and HTML from Word document
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const html = result.value;
  
  onProgress?.(50);
  
  if (targetFormat === 'html') {
    const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${file.name.replace(/\.[^.]+$/, '')}</title>
  <style>
    body { font-family: Arial, sans-serif; max-width: 800px; margin: 40px auto; padding: 20px; line-height: 1.6; }
    h1, h2, h3 { color: #333; }
    p { margin: 1em 0; }
    table { border-collapse: collapse; width: 100%; margin: 1em 0; }
    td, th { border: 1px solid #ddd; padding: 8px; }
  </style>
</head>
<body>
${html}
</body>
</html>`;
    onProgress?.(100);
    return new Blob([fullHtml], { type: 'text/html' });
  }
  
  if (targetFormat === 'txt') {
    const textResult = await mammoth.extractRawText({ arrayBuffer });
    onProgress?.(100);
    return new Blob([textResult.value], { type: 'text/plain' });
  }
  
  if (targetFormat === 'pdf') {
    onProgress?.(60);
    return htmlToPdf(html, onProgress);
  }
  
  throw new Error(`Cannot convert Word to ${targetFormat}`);
}

async function convertTextDocument(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const text = await file.text();
  onProgress?.(40);
  
  if (targetFormat === 'html') {
    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${file.name.replace(/\.[^.]+$/, '')}</title>
  <style>
    body { font-family: 'Courier New', monospace; max-width: 800px; margin: 40px auto; padding: 20px; white-space: pre-wrap; line-height: 1.5; }
  </style>
</head>
<body>${escapeHtml(text)}</body>
</html>`;
    onProgress?.(100);
    return new Blob([html], { type: 'text/html' });
  }
  
  if (targetFormat === 'pdf') {
    return textToPdf(text, onProgress);
  }
  
  throw new Error(`Cannot convert TXT to ${targetFormat}`);
}

async function convertHtmlDocument(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const html = await file.text();
  onProgress?.(40);
  
  if (targetFormat === 'txt') {
    // Extract text from HTML
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const text = doc.body.textContent || '';
    onProgress?.(100);
    return new Blob([text], { type: 'text/plain' });
  }
  
  if (targetFormat === 'pdf') {
    // Extract body content
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    const bodyHtml = doc.body.innerHTML;
    return htmlToPdf(bodyHtml, onProgress);
  }
  
  throw new Error(`Cannot convert HTML to ${targetFormat}`);
}

async function htmlToPdf(
  html: string,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  // Create a temporary container
  const container = document.createElement('div');
  container.innerHTML = html;
  container.style.cssText = 'position: absolute; left: -9999px; width: 595px; padding: 40px; font-family: Arial, sans-serif; line-height: 1.6;';
  document.body.appendChild(container);
  
  onProgress?.(70);
  
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4'
  });
  
  // Extract text content and add to PDF
  const textContent = container.textContent || '';
  const lines = pdf.splitTextToSize(textContent, 515);
  
  let y = 40;
  const pageHeight = pdf.internal.pageSize.height - 80;
  
  for (const line of lines) {
    if (y > pageHeight) {
      pdf.addPage();
      y = 40;
    }
    pdf.text(line, 40, y);
    y += 16;
  }
  
  document.body.removeChild(container);
  
  onProgress?.(100);
  return pdf.output('blob');
}

async function textToPdf(
  text: string,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(60);
  
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: 'a4'
  });
  
  pdf.setFont('Courier', 'normal');
  pdf.setFontSize(10);
  
  const lines = pdf.splitTextToSize(text, 515);
  let y = 40;
  const pageHeight = pdf.internal.pageSize.height - 80;
  
  for (const line of lines) {
    if (y > pageHeight) {
      pdf.addPage();
      y = 40;
    }
    pdf.text(line, 40, y);
    y += 14;
  }
  
  onProgress?.(100);
  return pdf.output('blob');
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
