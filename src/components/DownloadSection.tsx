import { motion } from 'framer-motion';
import { Download, CheckCircle2, XCircle, FileIcon } from 'lucide-react';
import { saveAs } from 'file-saver';
import { Button } from '@/components/ui/button';
import { type ConversionJob, type FileFormat } from '@/types/converter';

interface DownloadSectionProps {
  jobs: ConversionJob[];
  onReset: () => void;
}

export function DownloadSection({ jobs, onReset }: DownloadSectionProps) {
  const completedJobs = jobs.filter(j => j.status === 'completed' && j.result);
  const failedJobs = jobs.filter(j => j.status === 'error');
  
  const handleDownload = (job: ConversionJob) => {
    if (!job.result) return;
    
    const originalName = job.file.name.replace(/\.[^.]+$/, '');
    const newName = `${originalName}.${job.targetFormat}`;
    saveAs(job.result, newName);
  };

  const handleDownloadAll = () => {
    completedJobs.forEach(handleDownload);
  };

  const getFormatColor = (format: FileFormat): string => {
    const colors: Record<string, string> = {
      pdf: 'text-red-500',
      png: 'text-blue-500',
      jpg: 'text-amber-500',
      jpeg: 'text-amber-500',
      webp: 'text-purple-500',
      xlsx: 'text-emerald-500',
      csv: 'text-teal-500',
      html: 'text-orange-500',
      txt: 'text-slate-500',
    };
    return colors[format] || 'text-primary';
  };

  if (jobs.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full space-y-4"
    >
      {/* Summary */}
      <div className="flex items-center justify-center gap-4 text-sm">
        {completedJobs.length > 0 && (
          <span className="flex items-center gap-1.5 text-success">
            <CheckCircle2 className="w-4 h-4" />
            {completedJobs.length} converted
          </span>
        )}
        {failedJobs.length > 0 && (
          <span className="flex items-center gap-1.5 text-destructive">
            <XCircle className="w-4 h-4" />
            {failedJobs.length} failed
          </span>
        )}
      </div>

      {/* Download buttons */}
      {completedJobs.length > 0 && (
        <div className="space-y-3">
          {completedJobs.map((job, index) => (
            <motion.div
              key={job.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-3 p-4 rounded-xl bg-card shadow-soft border border-border"
            >
              <div className={`p-2 rounded-lg bg-secondary ${getFormatColor(job.targetFormat)}`}>
                <FileIcon className="w-5 h-5" />
              </div>
              
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {job.file.name.replace(/\.[^.]+$/, '')}.{job.targetFormat}
                </p>
                <p className="text-xs text-muted-foreground">
                  {job.result ? `${(job.result.size / 1024).toFixed(1)} KB` : '—'}
                </p>
              </div>
              
              <Button
                onClick={() => handleDownload(job)}
                size="sm"
                className="gradient-primary text-primary-foreground"
              >
                <Download className="w-4 h-4 mr-1.5" />
                Download
              </Button>
            </motion.div>
          ))}

          {completedJobs.length > 1 && (
            <Button
              onClick={handleDownloadAll}
              className="w-full gradient-primary text-primary-foreground shadow-glow"
              size="lg"
            >
              <Download className="w-5 h-5 mr-2" />
              Download All ({completedJobs.length} files)
            </Button>
          )}
        </div>
      )}

      {/* Failed jobs */}
      {failedJobs.length > 0 && (
        <div className="space-y-2">
          {failedJobs.map((job) => (
            <div
              key={job.id}
              className="flex items-center gap-3 p-3 rounded-xl bg-destructive/5 border border-destructive/20"
            >
              <XCircle className="w-5 h-5 text-destructive flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {job.file.name}
                </p>
                <p className="text-xs text-destructive">
                  {job.error || 'Conversion failed'}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Reset button */}
      <Button
        onClick={onReset}
        variant="outline"
        className="w-full"
      >
        Convert More Files
      </Button>
    </motion.div>
  );
}
