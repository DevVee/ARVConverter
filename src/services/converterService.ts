import { convertImage, convertSvgToImage } from './imageConverter';
import { convertDocument } from './documentConverter';
import { convertSpreadsheet } from './spreadsheetConverter';
import { type FileFormat, getFileExtension } from '@/types/converter';

export async function convertFile(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  const extension = getFileExtension(file.name).toLowerCase() as FileFormat;
  
  // Determine conversion type based on source format
  const imageFormats = ['png', 'jpg', 'jpeg', 'webp', 'gif', 'bmp'];
  const documentFormats = ['docx', 'doc', 'txt', 'html'];
  const spreadsheetFormats = ['xlsx', 'xls', 'csv'];
  
  if (extension === 'svg') {
    return convertSvgToImage(file, targetFormat, onProgress);
  }
  
  if (imageFormats.includes(extension)) {
    return convertImage(file, targetFormat, onProgress);
  }
  
  if (documentFormats.includes(extension)) {
    return convertDocument(file, targetFormat, onProgress);
  }
  
  if (spreadsheetFormats.includes(extension)) {
    return convertSpreadsheet(file, targetFormat, onProgress);
  }
  
  throw new Error(`Unsupported file format: ${extension}`);
}

export function getMimeType(format: FileFormat): string {
  const mimeTypes: Record<FileFormat, string> = {
    pdf: 'application/pdf',
    docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    doc: 'application/msword',
    xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    xls: 'application/vnd.ms-excel',
    pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    ppt: 'application/vnd.ms-powerpoint',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    gif: 'image/gif',
    bmp: 'image/bmp',
    svg: 'image/svg+xml',
    txt: 'text/plain',
    csv: 'text/csv',
    html: 'text/html',
  };
  
  return mimeTypes[format] || 'application/octet-stream';
}
