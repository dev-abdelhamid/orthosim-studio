import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Tooth, ToothNumber } from '@/types/dental';
import { MapPin, RotateCcw, Hash } from 'lucide-react';

interface ToothInfoPanelProps {
  selectedTooth: Tooth | null;
}

const ToothInfoPanel: React.FC<ToothInfoPanelProps> = ({ selectedTooth }) => {
  const { t } = useTranslation();

  const getToothName = (tooth: Tooth): string => {
    const names: Record<string, string> = {
      centralIncisor: t('teeth.centralIncisor'),
      lateralIncisor: t('teeth.lateralIncisor'),
      canine: t('teeth.canine'),
      firstPremolar: t('teeth.firstPremolar'),
      secondPremolar: t('teeth.secondPremolar'),
      firstMolar: t('teeth.firstMolar'),
      secondMolar: t('teeth.secondMolar'),
      thirdMolar: t('teeth.thirdMolar'),
    };
    return names[tooth.type] || tooth.type;
  };

  const getArchName = (arch: string): string => {
    return arch === 'maxillary' ? t('arches.maxillary') : t('arches.mandibular');
  };

  if (!selectedTooth) {
    return (
      <div className="panel-medical p-4">
        <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
          <Hash size={18} className="text-primary" />
          {t('info.selectedTooth')}
        </h3>
        <p className="text-sm text-muted-foreground text-center py-4">
          {t('info.noSelection')}
        </p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="panel-medical p-4"
    >
      <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
        <Hash size={18} className="text-primary" />
        {t('info.selectedTooth')}
      </h3>

      <div className="space-y-4">
        {/* Tooth ID and Name */}
        <div className="info-card">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold text-primary">
              #{selectedTooth.id}
            </span>
            <span className="text-sm text-muted-foreground">
              {getArchName(selectedTooth.arch)}
            </span>
          </div>
          <p className="text-sm font-medium text-foreground mt-1">
            {getToothName(selectedTooth)}
          </p>
        </div>

        {/* Position */}
        <div>
          <label className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
            <MapPin size={12} />
            {t('info.position')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['x', 'y', 'z'].map((axis) => (
              <div key={axis} className="bg-secondary/50 rounded-lg p-2 text-center">
                <span className="text-xs text-muted-foreground uppercase">{axis}</span>
                <p className="text-sm font-mono font-medium text-foreground">
                  {selectedTooth.position[axis as keyof typeof selectedTooth.position].toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Rotation */}
        <div>
          <label className="text-xs text-muted-foreground flex items-center gap-1 mb-2">
            <RotateCcw size={12} />
            {t('info.rotation')}
          </label>
          <div className="grid grid-cols-3 gap-2">
            {['x', 'y', 'z'].map((axis) => (
              <div key={axis} className="bg-secondary/50 rounded-lg p-2 text-center">
                <span className="text-xs text-muted-foreground uppercase">{axis}</span>
                <p className="text-sm font-mono font-medium text-foreground">
                  {(selectedTooth.rotation[axis as keyof typeof selectedTooth.rotation] * 180 / Math.PI).toFixed(1)}°
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Status */}
        {selectedTooth.isExtracted && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-3 text-center">
            <span className="text-sm text-destructive font-medium">
              {t('tooth.extraction')}
            </span>
          </div>
        )}

        {/* Attachments Count */}
        {selectedTooth.attachments.length > 0 && (
          <div className="bg-accent/10 border border-accent/20 rounded-lg p-3">
            <span className="text-sm text-accent-foreground">
              {t('orthodontics.attachments')}: {selectedTooth.attachments.length}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default ToothInfoPanel;
