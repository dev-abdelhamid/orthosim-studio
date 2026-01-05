import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  Upload,
  FileType,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';

interface STLImportPanelProps {
  onImport: (file: File) => Promise<void>;
}

const STLImportPanel: React.FC<STLImportPanelProps> = ({ onImport }) => {
  const { t } = useTranslation();
  const [isDragging, setIsDragging] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && (file.name.endsWith('.stl') || file.name.endsWith('.ply'))) {
      await processFile(file);
    }
  }, []);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      await processFile(file);
    }
  }, []);

  const processFile = async (file: File) => {
    setFileName(file.name);
    setUploadStatus('uploading');
    setProgress(0);

    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) {
          clearInterval(interval);
          return prev;
        }
        return prev + 10;
      });
    }, 200);

    try {
      await onImport(file);
      clearInterval(interval);
      setProgress(100);
      setUploadStatus('success');
    } catch (error) {
      clearInterval(interval);
      setUploadStatus('error');
    }
  };

  const resetUpload = () => {
    setUploadStatus('idle');
    setProgress(0);
    setFileName(null);
  };

  return (
    <div className="panel-medical p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Upload size={18} className="text-primary" />
          {t('files.uploadScan')}
        </h3>
      </div>

      {uploadStatus === 'idle' ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={cn(
            'border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer',
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-border hover:border-primary/50'
          )}
        >
          <input
            type="file"
            accept=".stl,.ply"
            onChange={handleFileSelect}
            className="hidden"
            id="stl-upload"
          />
          <label htmlFor="stl-upload" className="cursor-pointer">
            <div className="flex flex-col items-center gap-3">
              <div className="p-4 rounded-full bg-primary/10">
                <FileType size={32} className="text-primary" />
              </div>
              <div>
                <p className="font-medium text-foreground">
                  اسحب ملف المسح هنا
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  أو انقر لاختيار ملف STL أو PLY
                </p>
              </div>
            </div>
          </label>
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-4 rounded-xl border border-border bg-card"
        >
          <div className="flex items-center gap-3 mb-4">
            {uploadStatus === 'uploading' && (
              <Loader2 className="w-5 h-5 animate-spin text-primary" />
            )}
            {uploadStatus === 'success' && (
              <CheckCircle2 className="w-5 h-5 text-success" />
            )}
            {uploadStatus === 'error' && (
              <AlertCircle className="w-5 h-5 text-destructive" />
            )}
            <span className="text-sm font-medium text-foreground truncate">
              {fileName}
            </span>
          </div>

          {uploadStatus === 'uploading' && (
            <Progress value={progress} className="h-2" />
          )}

          {uploadStatus === 'success' && (
            <div className="space-y-3">
              <p className="text-sm text-success">
                تم تحميل الملف بنجاح!
              </p>
              <Button variant="outline" size="sm" onClick={resetUpload}>
                تحميل ملف آخر
              </Button>
            </div>
          )}

          {uploadStatus === 'error' && (
            <div className="space-y-3">
              <p className="text-sm text-destructive">
                حدث خطأ أثناء التحميل
              </p>
              <Button variant="outline" size="sm" onClick={resetUpload}>
                حاول مرة أخرى
              </Button>
            </div>
          )}
        </motion.div>
      )}

      <div className="mt-4 pt-4 border-t border-border">
        <div className="text-xs text-muted-foreground">
          <p className="font-medium mb-1">الصيغ المدعومة:</p>
          <ul className="list-disc list-inside space-y-1">
            <li>STL (Stereolithography)</li>
            <li>PLY (Polygon File Format)</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default STLImportPanel;
