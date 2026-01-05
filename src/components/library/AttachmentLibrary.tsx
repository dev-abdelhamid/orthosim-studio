import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Square, 
  Circle, 
  Triangle,
  Box,
  Plus,
} from 'lucide-react';
import { AttachmentType } from '@/types/dental';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AttachmentLibraryProps {
  onSelectAttachment: (type: AttachmentType) => void;
  selectedType: AttachmentType | null;
}

const AttachmentLibrary: React.FC<AttachmentLibraryProps> = ({
  onSelectAttachment,
  selectedType,
}) => {
  const { t } = useTranslation();

  const attachments: { type: AttachmentType; icon: React.ReactNode; label: string; description: string }[] = [
    { 
      type: 'rectangular', 
      icon: <Square size={24} />, 
      label: t('attachments.rectangular'),
      description: 'للحركات الرأسية والأفقية'
    },
    { 
      type: 'ellipsoid', 
      icon: <Circle size={24} />, 
      label: t('attachments.ellipsoid'),
      description: 'للحركات الدورانية'
    },
    { 
      type: 'beveled', 
      icon: <Triangle size={24} />, 
      label: t('attachments.beveled'),
      description: 'للإمالة والتحكم بالجذر'
    },
    { 
      type: 'horizontal', 
      icon: <Box size={24} className="rotate-90" />, 
      label: t('attachments.horizontal'),
      description: 'للتحكم بالعرض'
    },
    { 
      type: 'vertical', 
      icon: <Box size={24} />, 
      label: t('attachments.vertical'),
      description: 'للغرس والبزوغ'
    },
    { 
      type: 'rotationControl', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="8" />
          <path d="M12 4 L14 7 L10 7 Z" fill="currentColor" />
        </svg>
      ), 
      label: t('attachments.rotationControl'),
      description: 'للتحكم الدقيق بالدوران'
    },
    { 
      type: 'rootControl', 
      icon: (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="8" y="4" width="8" height="12" rx="2" />
          <path d="M10 16 L10 20" />
          <path d="M14 16 L14 20" />
        </svg>
      ), 
      label: t('attachments.rootControl'),
      description: 'للتحكم بحركة الجذر'
    },
  ];

  return (
    <div className="panel-medical p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Box size={18} className="text-primary" />
          {t('attachments.title')}
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-3">
        {attachments.map((attachment) => (
          <motion.button
            key={attachment.type}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onSelectAttachment(attachment.type)}
            className={cn(
              'p-3 rounded-lg border-2 transition-all text-right',
              selectedType === attachment.type
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 bg-card'
            )}
          >
            <div className="flex items-start gap-3">
              <div className={cn(
                'p-2 rounded-lg',
                selectedType === attachment.type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              )}>
                {attachment.icon}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {attachment.label}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {attachment.description}
                </p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-border">
        <Button className="w-full btn-medical" disabled>
          <Plus size={16} className="ml-2" />
          إضافة ملحق للسن المحدد
        </Button>
      </div>
    </div>
  );
};

export default AttachmentLibrary;
