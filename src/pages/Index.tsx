import { motion } from 'framer-motion';
import { FileConverter } from '@/components/FileConverter';
import { FileImage, FileText, FileSpreadsheet, Zap, Shield, Sparkles } from 'lucide-react';

const Index = () => {
  const features = [
    { icon: FileImage, label: 'Images', formats: 'PNG, JPG, WebP, SVG, GIF' },
    { icon: FileText, label: 'Documents', formats: 'Word, PDF, TXT, HTML' },
    { icon: FileSpreadsheet, label: 'Spreadsheets', formats: 'Excel, CSV' },
  ];

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-br from-primary/3 to-accent/3 rounded-full blur-3xl" />
      </div>

      <div className="relative z-10 container mx-auto px-4 py-12 sm:py-20">
        {/* Header */}
        <motion.header 
          className="text-center mb-12 sm:mb-16"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Logo */}
          <motion.div 
            className="inline-flex items-center gap-3 mb-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <div className="p-3 rounded-2xl gradient-primary shadow-glow">
              <Zap className="w-8 h-8 text-primary-foreground" />
            </div>
            <span className="text-3xl sm:text-4xl font-bold gradient-text">ARVConverter</span>
          </motion.div>
          
          <motion.div 
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
            <Shield className="w-4 h-4" />
            Professional Quality Conversions
          </motion.div>
          
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-4">
            Convert Files{' '}
            <span className="gradient-text">Losslessly</span>
          </h1>
          
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto">
            Professional-grade file conversion that preserves quality. 
            What you see before is exactly what you get after—just in a new format.
          </p>
        </motion.header>

        {/* Feature badges */}
        <motion.div 
          className="flex flex-wrap justify-center gap-4 mb-12"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.6 }}
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.label}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-card shadow-soft border border-border"
            >
              <div className="p-2 rounded-xl gradient-primary">
                <feature.icon className="w-5 h-5 text-primary-foreground" />
              </div>
              <div className="text-left">
                <p className="text-sm font-semibold text-foreground">{feature.label}</p>
                <p className="text-xs text-muted-foreground">{feature.formats}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Main converter */}
        <motion.main
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
        >
          <FileConverter />
        </motion.main>

        {/* Footer info */}
        <motion.footer 
          className="text-center mt-16 space-y-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          <div className="flex flex-wrap justify-center gap-6 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              100% Client-Side
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              No File Uploads
            </span>
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
              Instant & Secure
            </span>
          </div>
          
          <p className="text-xs text-muted-foreground/70">
            Your files never leave your device. All conversions happen locally in your browser.
          </p>
        </motion.footer>
      </div>
    </div>
  );
};

export default Index;
