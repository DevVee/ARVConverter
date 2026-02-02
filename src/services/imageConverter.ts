import { jsPDF } from 'jspdf';
import type { FileFormat } from '@/types/converter';

export async function convertImage(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      onProgress?.(20);
      
      const img = new Image();
      img.onload = async () => {
        onProgress?.(40);
        
        try {
          if (targetFormat === 'pdf') {
            // Convert image to PDF
            const pdf = new jsPDF({
              orientation: img.width > img.height ? 'landscape' : 'portrait',
              unit: 'px',
              format: [img.width, img.height]
            });
            
            onProgress?.(60);
            
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d')!;
            ctx.drawImage(img, 0, 0);
            
            // Use PNG for lossless quality in PDF
            const imgData = canvas.toDataURL('image/png');
            pdf.addImage(imgData, 'PNG', 0, 0, img.width, img.height);
            
            onProgress?.(80);
            
            const pdfBlob = pdf.output('blob');
            onProgress?.(100);
            resolve(pdfBlob);
          } else {
            // Convert between image formats
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            
            const ctx = canvas.getContext('2d')!;
            
            // Enable high-quality image rendering
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = 'high';
            
            // For formats that don't support transparency, fill with white background
            if (['jpg', 'jpeg', 'bmp'].includes(targetFormat)) {
              ctx.fillStyle = '#ffffff';
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
            
            ctx.drawImage(img, 0, 0);
            
            onProgress?.(60);
            
            let mimeType: string;
            // Use maximum quality for professional-grade output
            let quality = 1.0;
            
            switch (targetFormat) {
              case 'png':
                mimeType = 'image/png';
                break;
              case 'jpg':
              case 'jpeg':
                mimeType = 'image/jpeg';
                quality = 0.98; // Near-lossless JPEG
                break;
              case 'webp':
                mimeType = 'image/webp';
                quality = 0.98; // Near-lossless WebP
                break;
              case 'gif':
                mimeType = 'image/gif';
                break;
              case 'bmp':
                mimeType = 'image/bmp';
                break;
              default:
                mimeType = 'image/png';
            }
            
            onProgress?.(80);
            
            canvas.toBlob(
              (blob) => {
                if (blob) {
                  onProgress?.(100);
                  resolve(blob);
                } else {
                  reject(new Error('Failed to convert image'));
                }
              },
              mimeType,
              quality
            );
          }
        } catch (error) {
          reject(error);
        }
      };
      
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = e.target?.result as string;
    };
    
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export async function convertSvgToImage(
  file: File,
  targetFormat: FileFormat,
  onProgress?: (progress: number) => void
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = async (e) => {
      onProgress?.(20);
      
      const svgText = e.target?.result as string;
      const parser = new DOMParser();
      const svgDoc = parser.parseFromString(svgText, 'image/svg+xml');
      const svgElement = svgDoc.documentElement;
      
      // Get dimensions - scale up for higher quality output
      let width = parseInt(svgElement.getAttribute('width') || '800');
      let height = parseInt(svgElement.getAttribute('height') || '600');
      
      const viewBox = svgElement.getAttribute('viewBox');
      if (viewBox) {
        const parts = viewBox.split(/[\s,]+/).map(Number);
        if (parts.length === 4) {
          const [, , vbWidth, vbHeight] = parts;
          if (!svgElement.getAttribute('width')) width = vbWidth || 800;
          if (!svgElement.getAttribute('height')) height = vbHeight || 600;
        }
      }
      
      // Scale up for higher quality rasterization (2x for retina-quality)
      const scale = 2;
      const scaledWidth = width * scale;
      const scaledHeight = height * scale;
      
      onProgress?.(40);
      
      // Create image from SVG
      const img = new Image();
      const svgBlob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(svgBlob);
      
      img.onload = () => {
        onProgress?.(60);
        
        const canvas = document.createElement('canvas');
        // Use scaled dimensions for higher quality output
        canvas.width = scaledWidth;
        canvas.height = scaledHeight;
        const ctx = canvas.getContext('2d')!;
        
        // Enable high-quality rendering
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        
        // White background for non-transparent formats
        if (['jpg', 'jpeg', 'pdf'].includes(targetFormat)) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, scaledWidth, scaledHeight);
        }
        
        ctx.drawImage(img, 0, 0, scaledWidth, scaledHeight);
        URL.revokeObjectURL(url);
        
        onProgress?.(80);
        
        if (targetFormat === 'pdf') {
          const { jsPDF } = require('jspdf');
          const pdf = new jsPDF({
            orientation: width > height ? 'landscape' : 'portrait',
            unit: 'px',
            format: [width, height]
          });
          
          // Use PNG for lossless quality
          const imgData = canvas.toDataURL('image/png');
          pdf.addImage(imgData, 'PNG', 0, 0, width, height);
          
          const pdfBlob = pdf.output('blob');
          onProgress?.(100);
          resolve(pdfBlob);
        } else {
          const mimeType = targetFormat === 'png' ? 'image/png' : 
                          targetFormat === 'webp' ? 'image/webp' : 'image/jpeg';
          const quality = ['jpg', 'jpeg', 'webp'].includes(targetFormat) ? 0.98 : undefined;
          
          canvas.toBlob(
            (blob) => {
              if (blob) {
                onProgress?.(100);
                resolve(blob);
              } else {
                reject(new Error('Failed to convert SVG'));
              }
            },
            mimeType,
            quality
          );
        }
      };
      
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error('Failed to load SVG'));
      };
      
      img.src = url;
    };
    
    reader.onerror = () => reject(new Error('Failed to read SVG file'));
    reader.readAsText(file);
  });
}
