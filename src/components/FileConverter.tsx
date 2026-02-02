import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { DropZone } from './DropZone';
import { FormatSelector } from './FormatSelector';
import { ConversionProgress } from './ConversionProgress';
import { DownloadSection } from './DownloadSection';
import { Button } from '@/components/ui/button';
import { convertFile } from '@/services/converterService';
import { type FileWithPreview, type FileFormat, type ConversionJob } from '@/types/converter';

type Step = 'upload' | 'select' | 'converting' | 'complete';

export function FileConverter() {
  const [step, setStep] = useState<Step>('upload');
  const [files, setFiles] = useState<FileWithPreview[]>([]);
  const [selectedFormats, setSelectedFormats] = useState<Record<string, FileFormat>>({});
  const [jobs, setJobs] = useState<ConversionJob[]>([]);
  const [currentJobIndex, setCurrentJobIndex] = useState(0);

  const handleFilesAdded = useCallback((newFiles: FileWithPreview[]) => {
    setFiles(prev => [...prev, ...newFiles]);
    if (step === 'upload' && newFiles.length > 0) {
      setStep('select');
    }
  }, [step]);

  const handleFileRemove = useCallback((id: string) => {
    setFiles(prev => {
      const updated = prev.filter(f => f.id !== id);
      if (updated.length === 0) {
        setStep('upload');
        setSelectedFormats({});
      }
      return updated;
    });
    setSelectedFormats(prev => {
      const updated = { ...prev };
      delete updated[id];
      return updated;
    });
  }, []);

  const handleFormatSelect = useCallback((fileId: string, format: FileFormat) => {
    setSelectedFormats(prev => ({ ...prev, [fileId]: format }));
  }, []);

  const handleStartConversion = useCallback(async () => {
    const filesToConvert = files.filter(f => selectedFormats[f.id]);
    
    if (filesToConvert.length === 0) return;

    const initialJobs: ConversionJob[] = filesToConvert.map(file => ({
      id: file.id,
      file,
      targetFormat: selectedFormats[file.id],
      status: 'pending',
      progress: 0,
    }));

    setJobs(initialJobs);
    setStep('converting');
    setCurrentJobIndex(0);

    // Process files one by one
    for (let i = 0; i < initialJobs.length; i++) {
      setCurrentJobIndex(i);
      const job = initialJobs[i];
      
      setJobs(prev => prev.map((j, idx) => 
        idx === i ? { ...j, status: 'converting' } : j
      ));

      try {
        const result = await convertFile(
          job.file,
          job.targetFormat,
          (progress) => {
            setJobs(prev => prev.map((j, idx) => 
              idx === i ? { ...j, progress } : j
            ));
          }
        );

        setJobs(prev => prev.map((j, idx) => 
          idx === i ? { ...j, status: 'completed', progress: 100, result } : j
        ));
      } catch (error) {
        setJobs(prev => prev.map((j, idx) => 
          idx === i ? { 
            ...j, 
            status: 'error', 
            error: error instanceof Error ? error.message : 'Unknown error' 
          } : j
        ));
      }
    }

    setStep('complete');
  }, [files, selectedFormats]);

  const handleReset = useCallback(() => {
    // Clean up previews
    files.forEach(f => {
      if (f.preview) URL.revokeObjectURL(f.preview);
    });
    
    setFiles([]);
    setSelectedFormats({});
    setJobs([]);
    setCurrentJobIndex(0);
    setStep('upload');
  }, [files]);

  const canStartConversion = Object.keys(selectedFormats).length > 0;

  return (
    <div className="w-full max-w-2xl mx-auto">
      <AnimatePresence mode="wait">
        {step === 'upload' && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <DropZone
              files={files}
              onFilesAdded={handleFilesAdded}
              onFileRemove={handleFileRemove}
            />
          </motion.div>
        )}

        {step === 'select' && (
          <motion.div
            key="select"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-6"
          >
            <DropZone
              files={files}
              onFilesAdded={handleFilesAdded}
              onFileRemove={handleFileRemove}
            />

            <div className="space-y-6 p-6 rounded-2xl bg-card shadow-card border border-border">
              <h3 className="text-lg font-semibold text-center text-foreground">
                Select Output Formats
              </h3>
              
              {files.map((file) => (
                <div 
                  key={file.id}
                  className="p-4 rounded-xl bg-secondary/50 border border-border"
                >
                  <p className="text-sm font-medium text-foreground mb-3 truncate">
                    {file.name}
                  </p>
                  <FormatSelector
                    fileName={file.name}
                    selectedFormat={selectedFormats[file.id] || null}
                    onFormatSelect={(format) => handleFormatSelect(file.id, format)}
                  />
                </div>
              ))}

              <Button
                onClick={handleStartConversion}
                disabled={!canStartConversion}
                size="lg"
                className="w-full gradient-primary text-primary-foreground shadow-glow disabled:opacity-50 disabled:shadow-none"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Convert {Object.keys(selectedFormats).length} File{Object.keys(selectedFormats).length !== 1 ? 's' : ''}
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </motion.div>
        )}

        {step === 'converting' && (
          <motion.div
            key="converting"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="p-8 rounded-2xl bg-card shadow-card border border-border text-center"
          >
            <motion.div
              className="w-20 h-20 mx-auto mb-6 rounded-full gradient-primary flex items-center justify-center"
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            >
              <Sparkles className="w-10 h-10 text-primary-foreground" />
            </motion.div>
            
            <h3 className="text-xl font-semibold text-foreground mb-6">
              Converting Your Files
            </h3>
            
            <div className="space-y-4">
              {jobs.map((job, index) => (
                <ConversionProgress
                  key={job.id}
                  progress={job.progress}
                  status={job.status}
                  fileName={job.file.name}
                />
              ))}
            </div>
            
            <p className="mt-6 text-sm text-muted-foreground">
              Processing {currentJobIndex + 1} of {jobs.length}...
            </p>
          </motion.div>
        )}

        {step === 'complete' && (
          <motion.div
            key="complete"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="p-8 rounded-2xl bg-card shadow-card border border-border"
          >
            <DownloadSection jobs={jobs} onReset={handleReset} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
