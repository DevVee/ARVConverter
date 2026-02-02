export type FileFormat = 
  | 'pdf'
  | 'docx'
  | 'doc'
  | 'xlsx'
  | 'xls'
  | 'pptx'
  | 'ppt'
  | 'png'
  | 'jpg'
  | 'jpeg'
  | 'webp'
  | 'gif'
  | 'bmp'
  | 'svg'
  | 'txt'
  | 'csv'
  | 'html';

export type ConversionCategory = 'image' | 'document' | 'spreadsheet' | 'presentation';

export interface ConversionOption {
  from: FileFormat;
  to: FileFormat[];
  category: ConversionCategory;
  label: string;
  icon: string;
}

export interface FileWithPreview extends File {
  preview?: string;
  id: string;
}

export interface ConversionJob {
  id: string;
  file: FileWithPreview;
  targetFormat: FileFormat;
  status: 'pending' | 'converting' | 'completed' | 'error';
  progress: number;
  result?: Blob;
  error?: string;
}

export const SUPPORTED_CONVERSIONS: ConversionOption[] = [
  // Image conversions
  { from: 'png', to: ['jpg', 'webp', 'pdf', 'bmp', 'gif'], category: 'image', label: 'PNG', icon: '🖼️' },
  { from: 'jpg', to: ['png', 'webp', 'pdf', 'bmp', 'gif'], category: 'image', label: 'JPG', icon: '🖼️' },
  { from: 'jpeg', to: ['png', 'webp', 'pdf', 'bmp', 'gif'], category: 'image', label: 'JPEG', icon: '🖼️' },
  { from: 'webp', to: ['png', 'jpg', 'pdf', 'bmp', 'gif'], category: 'image', label: 'WebP', icon: '🖼️' },
  { from: 'gif', to: ['png', 'jpg', 'webp', 'pdf'], category: 'image', label: 'GIF', icon: '🖼️' },
  { from: 'bmp', to: ['png', 'jpg', 'webp', 'pdf'], category: 'image', label: 'BMP', icon: '🖼️' },
  { from: 'svg', to: ['png', 'jpg', 'pdf'], category: 'image', label: 'SVG', icon: '🎨' },
  
  // Document conversions
  { from: 'docx', to: ['pdf', 'txt', 'html'], category: 'document', label: 'Word', icon: '📄' },
  { from: 'doc', to: ['pdf', 'txt', 'html'], category: 'document', label: 'Word (Legacy)', icon: '📄' },
  { from: 'txt', to: ['pdf', 'html'], category: 'document', label: 'Text', icon: '📝' },
  { from: 'html', to: ['pdf', 'txt'], category: 'document', label: 'HTML', icon: '🌐' },
  
  // Spreadsheet conversions
  { from: 'xlsx', to: ['csv', 'pdf', 'html'], category: 'spreadsheet', label: 'Excel', icon: '📊' },
  { from: 'xls', to: ['csv', 'pdf', 'html'], category: 'spreadsheet', label: 'Excel (Legacy)', icon: '📊' },
  { from: 'csv', to: ['xlsx', 'pdf', 'html'], category: 'spreadsheet', label: 'CSV', icon: '📋' },
];

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() || '';
}

export function getConversionOptions(format: string): FileFormat[] {
  const conversion = SUPPORTED_CONVERSIONS.find(c => c.from === format.toLowerCase());
  return conversion?.to || [];
}

export function isFormatSupported(format: string): boolean {
  return SUPPORTED_CONVERSIONS.some(c => c.from === format.toLowerCase());
}

export function getCategoryColor(category: ConversionCategory): string {
  switch (category) {
    case 'image': return 'hsl(var(--primary))';
    case 'document': return 'hsl(var(--accent))';
    case 'spreadsheet': return 'hsl(var(--success))';
    case 'presentation': return 'hsl(340 80% 55%)';
    default: return 'hsl(var(--muted-foreground))';
  }
}
