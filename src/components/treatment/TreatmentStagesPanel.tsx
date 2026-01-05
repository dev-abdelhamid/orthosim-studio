import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Save, 
  Trash2, 
  ChevronLeft, 
  ChevronRight,
  FileText,
  Clock,
} from 'lucide-react';
import { TreatmentStage, TreatmentPlan } from '@/types/dental';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface TreatmentStagesPanelProps {
  treatmentPlan: TreatmentPlan | null;
  currentStageIndex: number;
  onGoToStage: (index: number) => void;
  onAddStage: () => void;
  onCreatePlan: () => void;
  onSaveStage: () => void;
}

const TreatmentStagesPanel: React.FC<TreatmentStagesPanelProps> = ({
  treatmentPlan,
  currentStageIndex,
  onGoToStage,
  onAddStage,
  onCreatePlan,
  onSaveStage,
}) => {
  const { t } = useTranslation();

  if (!treatmentPlan) {
    return (
      <div className="panel-medical p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-foreground flex items-center gap-2">
            <FileText size={18} className="text-primary" />
            {t('stages.title')}
          </h3>
        </div>
        <div className="text-center py-6">
          <p className="text-sm text-muted-foreground mb-4">
            {t('welcome.subtitle')}
          </p>
          <Button onClick={onCreatePlan} className="btn-medical">
            <Plus size={16} className="ml-2" />
            {t('welcome.newModel')}
          </Button>
        </div>
      </div>
    );
  }

  const stages = treatmentPlan.stages;

  return (
    <div className="panel-medical p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <FileText size={18} className="text-primary" />
          {t('stages.title')}
        </h3>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="icon"
            onClick={onSaveStage}
            className="h-8 w-8"
          >
            <Save size={16} />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onAddStage}
            className="h-8 w-8"
          >
            <Plus size={16} />
          </Button>
        </div>
      </div>

      {/* Stage Navigation */}
      <div className="flex items-center gap-2 mb-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => onGoToStage(currentStageIndex - 1)}
          disabled={currentStageIndex === 0}
          className="h-8 w-8"
        >
          <ChevronRight size={16} className="flip-rtl" />
        </Button>
        
        <div className="flex-1 flex items-center justify-center gap-2">
          {stages.map((stage, index) => (
            <motion.button
              key={stage.id}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => onGoToStage(index)}
              className={cn(
                'stage-dot',
                index === currentStageIndex && 'active',
                index < currentStageIndex && 'completed'
              )}
            />
          ))}
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => onGoToStage(currentStageIndex + 1)}
          disabled={currentStageIndex === stages.length - 1}
          className="h-8 w-8"
        >
          <ChevronLeft size={16} className="flip-rtl" />
        </Button>
      </div>

      {/* Current Stage Info */}
      <div className="bg-secondary/50 rounded-lg p-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-foreground">
            {stages[currentStageIndex]?.name || t('stages.current')}
          </span>
          <span className="text-xs text-muted-foreground flex items-center gap-1">
            <Clock size={12} />
            {currentStageIndex + 1}/{stages.length}
          </span>
        </div>
        {stages[currentStageIndex]?.notes && (
          <p className="text-xs text-muted-foreground">
            {stages[currentStageIndex].notes}
          </p>
        )}
      </div>
    </div>
  );
};

export default TreatmentStagesPanel;
