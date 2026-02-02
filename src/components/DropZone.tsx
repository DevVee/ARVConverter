import React, { useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, FileUp, X } from 'lucide-react';
import { type FileWithPreview, isFormatSupported, getFileExtension } from '@/types/converter';

interface DropZoneProps {
  files: FileWithPreview[];
  onFilesAdded: (files: FileWithPreview[]) => void;
  onFileRemove: (id: string) => void;
  disabled?: boolean;
}

export function DropZone({ files, onFilesAdded, onFileRemove, disabled }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = React.useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragOver(true);
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const processFiles = useCallback((fileList: FileList) => {
    const newFiles: FileWithPreview[] = Array.from(fileList)
      .filter(file => {
        const ext = getFileExtension(file.name);
        return isFormatSupported(ext);
      })
      .map(file => {
        const fileWithPreview = file as FileWithPreview;
        fileWithPreview.id = `${file.name}-${Date.now()}-${Math.random()}`;
        if (file.type.startsWith('image/')) {
          fileWithPreview.preview = URL.createObjectURL(file);
        }
        return fileWithPreview;
      });
    
    if (newFiles.length > 0) {
      onFilesAdded(newFiles);
    }
  }, [onFilesAdded]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
    
    if (disabled) return;
    
    const { files: droppedFiles } = e.dataTransfer;
    if (droppedFiles.length > 0) {
      processFiles(droppedFiles);
    }
  }, [disabled, processFiles]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const { files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles.length > 0) {
      processFiles(selectedFiles);
    }
    e.target.value = '';
  }, [processFiles]);

  const getFileIcon = (file: FileWithPreview) => {
    const ext = getFileExtension(file.name);
    const icons: Record<string, string> = {
      pdf: '📕',
      docx: '📄', doc: '📄',
      xlsx: '📊', xls: '📊', csv: '📋',
      pptx: '📽️', ppt: '📽️',
      png: '🖼️', jpg: '🖼️', jpeg: '🖼️', webp: '🖼️', gif: '🖼️', bmp: '🖼️', svg: '🎨',
      txt: '📝', html: '🌐'
    };
    return icons[ext] || '📁';
  };

  return (
    <div className="w-full">
      <motion.div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative overflow-hidden rounded-2xl border-2 border-dashed transition-all duration-300
          ${isDragOver 
            ? 'border-primary bg-primary/5 scale-[1.02]' 
            : 'border-border hover:border-primary/50 bg-card'
          }
          ${disabled ? 'opacity-50 pointer-events-none' : 'cursor-pointer'}
        `}
        animate={{ scale: isDragOver ? 1.02 : 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      >
        <label className="block p-8 sm:p-12 cursor-pointer">
          <input
            type="file"
            multiple
            onChange={handleFileInput}
            disabled={disabled}
            className="hidden"
            accept=".png,.jpg,.jpeg,.webp,.gif,.bmp,.svg,.pdf,.docx,.doc,.xlsx,.xls,.csv,.txt,.html"
          />
          
          <div className="flex flex-col items-center text-center space-y-4">
            <motion.div 
              className="p-4 rounded-full gradient-primary shadow-glow"
              animate={{ 
                y: isDragOver ? -5 : 0,
                scale: isDragOver ? 1.1 : 1 
              }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              {isDragOver ? (
                <FileUp className="w-8 h-8 text-primary-foreground" />
              ) : (
                <Upload className="w-8 h-8 text-primary-foreground" />
              )}
            </motion.div>
            
            <div>
              <h3 className="text-lg font-semibold text-foreground mb-1">
                {isDragOver ? 'Drop your files here' : 'Drop files or click to upload'}
              </h3>
              <p className="text-sm text-muted-foreground">
                Supports images, Word, Excel, PDF, and more
              </p>
            </div>
            
            <div className="flex flex-wrap justify-center gap-2 text-xs">
              {['PNG', 'JPG', 'WEBP', 'SVG', 'PDF', 'DOCX', 'XLSX', 'CSV'].map(format => (
                <span 
                  key={format} 
                  className="px-2 py-1 rounded-full bg-secondary text-secondary-foreground"
                >
                  {format}
                </span>
              ))}
            </div>
          </div>
        </label>
        
        {/* Decorative gradient orbs */}
        <div className="absolute -top-20 -right-20 w-40 h-40 rounded-full bg-primary/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-40 h-40 rounded-full bg-accent/10 blur-3xl pointer-events-none" />
      </motion.div>

      {/* File list */}
      <AnimatePresence mode="popLayout">
        {files.length > 0 && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4 space-y-2"
          >
            {files.map((file) => (
              <motion.div
                key={file.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20, height: 0 }}
                className="flex items-center gap-3 p-3 rounded-xl bg-card shadow-soft border border-border"
              >
                {file.preview ? (
                  <img 
                    src={file.preview} 
                    alt={file.name}
                    className="w-10 h-10 object-cover rounded-lg"
                  />
                ) : (
                  <span className="text-2xl w-10 h-10 flex items-center justify-center">
                    {getFileIcon(file)}
                  </span>
                )}
                
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground truncate">
                    {file.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {(file.size / 1024).toFixed(1)} KB
                  </p>
                </div>
                
                <button
                  onClick={() => onFileRemove(file.id)}
                  className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
