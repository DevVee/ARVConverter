import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import type { FileFormat } from '@/types/converter';

export async function convertSpreadsheet(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const arrayBuffer = await file.arrayBuffer();
  onProgress?.(20);
  
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  onProgress?.(40);
  
  const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
  
  switch (targetFormat) {
    case 'csv':
      return convertToCsv(firstSheet, onProgress);
    case 'xlsx':
      return convertToXlsx(workbook, onProgress);
    case 'pdf':
      return convertSpreadsheetToPdf(firstSheet, workbook.SheetNames[0], onProgress);
    case 'html':
      return convertSpreadsheetToHtml(firstSheet, workbook.SheetNames[0], onProgress);
    default:
      throw new Error(`Cannot convert spreadsheet to ${targetFormat}`);
  }
}

async function convertToCsv(
  sheet: XLSX.WorkSheet,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(60);
  const csv = XLSX.utils.sheet_to_csv(sheet);
  onProgress?.(100);
  return new Blob([csv], { type: 'text/csv;charset=utf-8' });
}

async function convertToXlsx(
  workbook: XLSX.WorkBook,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(60);
  const xlsxData = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  onProgress?.(100);
  return new Blob([xlsxData], { 
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
  });
}

async function convertSpreadsheetToHtml(
  sheet: XLSX.WorkSheet,
  sheetName: string,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(60);
  const htmlTable = XLSX.utils.sheet_to_html(sheet);
  
  const fullHtml = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${sheetName}</title>
  <style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    table { border-collapse: collapse; width: 100%; margin: 20px 0; }
    th, td { border: 1px solid #ddd; padding: 8px 12px; text-align: left; }
    th { background-color: #0d9488; color: white; }
    tr:nth-child(even) { background-color: #f9fafb; }
    tr:hover { background-color: #f3f4f6; }
    h1 { color: #0d9488; }
  </style>
</head>
<body>
  <h1>${sheetName}</h1>
  ${htmlTable}
</body>
</html>`;
  
  onProgress?.(100);
  return new Blob([fullHtml], { type: 'text/html' });
}

async function convertSpreadsheetToPdf(
  sheet: XLSX.WorkSheet,
  sheetName: string,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  onProgress?.(50);
  
  // Get data as array
  const data = XLSX.utils.sheet_to_json<string[]>(sheet, { header: 1 });
  
  if (data.length === 0) {
    throw new Error('Spreadsheet is empty');
  }
  
  const pdf = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: 'a4'
  });
  
  onProgress?.(60);
  
  // Calculate column widths
  const pageWidth = pdf.internal.pageSize.width - 80;
  const maxCols = Math.min(data[0]?.length || 1, 10);
  const colWidth = pageWidth / maxCols;
  
  // Title
  pdf.setFontSize(16);
  pdf.setTextColor(13, 148, 136); // Teal color
  pdf.text(sheetName, 40, 40);
  
  onProgress?.(70);
  
  // Table
  pdf.setFontSize(9);
  pdf.setTextColor(0, 0, 0);
  
  let y = 70;
  const rowHeight = 20;
  const pageHeight = pdf.internal.pageSize.height - 60;
  
  data.slice(0, 50).forEach((row, rowIndex) => { // Limit to 50 rows
    if (y > pageHeight) {
      pdf.addPage();
      y = 40;
    }
    
    // Header row styling
    if (rowIndex === 0) {
      pdf.setFillColor(13, 148, 136);
      pdf.rect(40, y - 14, pageWidth, rowHeight, 'F');
      pdf.setTextColor(255, 255, 255);
    } else {
      pdf.setTextColor(0, 0, 0);
      if (rowIndex % 2 === 0) {
        pdf.setFillColor(249, 250, 251);
        pdf.rect(40, y - 14, pageWidth, rowHeight, 'F');
      }
    }
    
    // Draw cells
    row.slice(0, maxCols).forEach((cell, colIndex) => {
      const x = 40 + colIndex * colWidth;
      const text = String(cell || '').substring(0, 20);
      pdf.text(text, x + 4, y);
    });
    
    y += rowHeight;
  });
  
  onProgress?.(100);
  return pdf.output('blob');
}
