import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import { type FileFormat, getConversionOptions, getFileExtension } from '@/types/converter';

interface FormatSelectorProps {
  fileName: string;
  selectedFormat: FileFormat | null;
  onFormatSelect: (format: FileFormat) => void;
}

export function FormatSelector({ fileName, selectedFormat, onFormatSelect }: FormatSelectorProps) {
  const sourceFormat = getFileExtension(fileName);
  const availableFormats = getConversionOptions(sourceFormat);

  if (availableFormats.length === 0) {
    return (
      <div className="text-center py-4 text-muted-foreground">
        No conversion options available for this file type
      </div>
    );
  }

  const formatLabels: Record<string, { label: string; color: string }> = {
    pdf: { label: 'PDF', color: 'bg-red-500/10 text-red-600 border-red-200' },
    png: { label: 'PNG', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
    jpg: { label: 'JPG', color: 'bg-amber-500/10 text-amber-600 border-amber-200' },
    jpeg: { label: 'JPEG', color: 'bg-amber-500/10 text-amber-600 border-amber-200' },
    webp: { label: 'WebP', color: 'bg-purple-500/10 text-purple-600 border-purple-200' },
    gif: { label: 'GIF', color: 'bg-pink-500/10 text-pink-600 border-pink-200' },
    bmp: { label: 'BMP', color: 'bg-gray-500/10 text-gray-600 border-gray-200' },
    svg: { label: 'SVG', color: 'bg-green-500/10 text-green-600 border-green-200' },
    docx: { label: 'DOCX', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
    doc: { label: 'DOC', color: 'bg-blue-500/10 text-blue-600 border-blue-200' },
    xlsx: { label: 'XLSX', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
    xls: { label: 'XLS', color: 'bg-emerald-500/10 text-emerald-600 border-emerald-200' },
    csv: { label: 'CSV', color: 'bg-teal-500/10 text-teal-600 border-teal-200' },
    txt: { label: 'TXT', color: 'bg-slate-500/10 text-slate-600 border-slate-200' },
    html: { label: 'HTML', color: 'bg-orange-500/10 text-orange-600 border-orange-200' },
  };

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground text-center">
        Convert <span className="font-medium text-foreground">.{sourceFormat}</span> to:
      </p>
      
      <div className="flex flex-wrap justify-center gap-2">
        {availableFormats.map((format) => {
          const formatInfo = formatLabels[format] || { label: format.toUpperCase(), color: 'bg-gray-100 text-gray-600' };
          const isSelected = selectedFormat === format;
          
          return (
            <motion.button
              key={format}
              onClick={() => onFormatSelect(format)}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`
                relative px-4 py-2 rounded-xl border-2 font-medium text-sm transition-all duration-200
                ${isSelected 
                  ? 'border-primary bg-primary text-primary-foreground shadow-glow' 
                  : `${formatInfo.color} border hover:border-primary/50`
                }
              `}
            >
              <span className="flex items-center gap-2">
                {formatInfo.label}
                {isSelected && (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500 }}
                  >
                    <Check className="w-4 h-4" />
                  </motion.span>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
