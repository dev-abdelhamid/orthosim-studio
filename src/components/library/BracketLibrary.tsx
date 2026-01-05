import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Grid3X3,
  Plus,
  Settings,
} from 'lucide-react';
import { BracketType } from '@/types/dental';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface BracketLibraryProps {
  onSelectBracket: (type: BracketType) => void;
  selectedType: BracketType | null;
}

const BracketLibrary: React.FC<BracketLibraryProps> = ({
  onSelectBracket,
  selectedType,
}) => {
  const { t } = useTranslation();

  const brackets: { type: BracketType; label: string; description: string; slot: string }[] = [
    { 
      type: 'standard', 
      label: t('brackets.standard'),
      description: 'حاصرة تقليدية معدنية',
      slot: '0.022"'
    },
    { 
      type: 'selfLigating', 
      label: t('brackets.selfLigating'),
      description: 'بدون أربطة مطاطية',
      slot: '0.022"'
    },
    { 
      type: 'ceramic', 
      label: t('brackets.ceramic'),
      description: 'حاصرة شفافة جمالية',
      slot: '0.018"'
    },
    { 
      type: 'metal', 
      label: t('brackets.metal'),
      description: 'حاصرة معدنية قوية',
      slot: '0.018"'
    },
  ];

  return (
    <div className="panel-medical p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Grid3X3 size={18} className="text-primary" />
          {t('brackets.title')}
        </h3>
        <Button variant="ghost" size="icon" className="h-8 w-8">
          <Settings size={16} />
        </Button>
      </div>

      <div className="space-y-3">
        {brackets.map((bracket) => (
          <motion.button
            key={bracket.type}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => onSelectBracket(bracket.type)}
            className={cn(
              'w-full p-4 rounded-lg border-2 transition-all text-right',
              selectedType === bracket.type
                ? 'border-primary bg-primary/5'
                : 'border-border hover:border-primary/50 bg-card'
            )}
          >
            <div className="flex items-center gap-4">
              {/* Bracket Visual */}
              <div className={cn(
                'w-12 h-12 rounded-lg flex items-center justify-center',
                selectedType === bracket.type
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary text-secondary-foreground'
              )}>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor">
                  <rect x="8" y="10" width="16" height="12" rx="2" />
                  <rect x="4" y="14" width="24" height="4" rx="1" opacity="0.5" />
                  <circle cx="10" cy="16" r="2" fill="currentColor" />
                  <circle cx="22" cy="16" r="2" fill="currentColor" />
                </svg>
              </div>

              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <p className="font-medium text-foreground">
                    {bracket.label}
                  </p>
                  <span className="text-xs text-muted-foreground font-mono">
                    {bracket.slot}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  {bracket.description}
                </p>
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      <div className="mt-4 pt-4 border-t border-border space-y-2">
        <Button className="w-full btn-medical" disabled>
          <Plus size={16} className="ml-2" />
          إضافة حاصرة للسن المحدد
        </Button>
        <Button variant="outline" className="w-full" disabled>
          إنشاء مسار القوس السلكي
        </Button>
      </div>
    </div>
  );
};

export default BracketLibrary;
