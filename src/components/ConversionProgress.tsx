import { motion } from 'framer-motion';

interface ConversionProgressProps {
  progress: number;
  status: 'pending' | 'converting' | 'completed' | 'error';
  fileName: string;
}

export function ConversionProgress({ progress, status, fileName }: ConversionProgressProps) {
  const statusMessages = {
    pending: 'Waiting to start...',
    converting: 'Converting...',
    completed: 'Conversion complete!',
    error: 'Conversion failed'
  };

  const statusColors = {
    pending: 'text-muted-foreground',
    converting: 'text-primary',
    completed: 'text-success',
    error: 'text-destructive'
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-foreground truncate max-w-[200px]">
          {fileName}
        </span>
        <span className={statusColors[status]}>
          {statusMessages[status]}
        </span>
      </div>
      
      <div className="relative h-3 bg-secondary rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.3, ease: 'easeOut' }}
          className={`
            absolute inset-y-0 left-0 rounded-full
            ${status === 'error' ? 'bg-destructive' : 
              status === 'completed' ? 'bg-success' : 
              'gradient-primary'}
          `}
        />
        
        {status === 'converting' && (
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
            animate={{ x: ['-100%', '100%'] }}
            transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
          />
        )}
      </div>
      
      <div className="text-center">
        <span className="text-2xl font-bold gradient-text">{progress}%</span>
      </div>
    </div>
  );
}
