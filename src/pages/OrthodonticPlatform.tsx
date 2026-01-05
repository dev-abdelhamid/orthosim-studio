import React, { Suspense, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Loader2, RotateCcw, Maximize } from 'lucide-react';

import Header from '@/components/layout/Header';
import ToolsSidebar from '@/components/layout/ToolsSidebar';
import DentalScene3D from '@/components/3d/DentalScene3D';
import ToothInfoPanel from '@/components/info/ToothInfoPanel';
import TreatmentStagesPanel from '@/components/treatment/TreatmentStagesPanel';
import { useDentalModel } from '@/hooks/useDentalModel';
import { MovementType } from '@/types/dental';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const LoadingFallback = () => (
  <div className="w-full h-full flex items-center justify-center bg-viewer-background">
    <div className="text-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
      <p className="text-sm text-muted-foreground">جاري تحميل النموذج...</p>
    </div>
  </div>
);

const OrthodonticPlatform: React.FC = () => {
  const { t } = useTranslation();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const {
    teeth,
    selectedTooth,
    selectedToothId,
    currentTool,
    currentView,
    visibleArch,
    treatmentPlan,
    currentStageIndex,
    forceMultiplier,
    isPending,
    selectTooth,
    setCurrentTool,
    setCurrentView,
    setVisibleArch,
    applyMovement,
    extractTooth,
    createTreatmentPlan,
    addTreatmentStage,
    goToStage,
    setForceMultiplier,
    resetModel,
    saveToLocalStorage,
  } = useDentalModel();

  const handleApplyMovement = useCallback((type: MovementType, value: number) => {
    if (selectedToothId) {
      applyMovement({ 
        toothId: selectedToothId, 
        type, 
        value, 
        unit: type === 'rotation' || type === 'tipping' || type === 'torque' ? 'degrees' : 'mm' 
      });
    }
  }, [selectedToothId, applyMovement]);

  const handleExtractTooth = useCallback(() => {
    if (selectedToothId) {
      extractTooth(selectedToothId);
    }
  }, [selectedToothId, extractTooth]);

  const handleCreatePlan = useCallback(() => {
    createTreatmentPlan('خطة علاجية جديدة');
  }, [createTreatmentPlan]);

  const handleAddStage = useCallback(() => {
    addTreatmentStage(`المرحلة ${(treatmentPlan?.stages.length || 0) + 1}`);
  }, [addTreatmentStage, treatmentPlan]);

  const handleSaveStage = useCallback(() => {
    saveToLocalStorage();
  }, [saveToLocalStorage]);

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <Header />

      <div className="flex-1 flex overflow-hidden">
        <ToolsSidebar
          currentTool={currentTool}
          onToolChange={setCurrentTool}
          currentView={currentView}
          onViewChange={setCurrentView}
          visibleArch={visibleArch}
          onArchChange={setVisibleArch}
          selectedToothId={selectedToothId}
          onApplyMovement={handleApplyMovement}
          onExtractTooth={handleExtractTooth}
          onRestoreTooth={() => {}}
          forceMultiplier={forceMultiplier}
          onForceChange={setForceMultiplier}
        />

        <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={cn(
              'viewer-3d flex-1 relative',
              isFullscreen && 'fixed inset-0 z-50 rounded-none'
            )}
          >
            <div className="absolute top-4 left-4 z-10 flex gap-2">
              <Button
                variant="secondary"
                size="icon"
                onClick={resetModel}
                className="h-9 w-9 glass-medical"
              >
                <RotateCcw size={16} />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="h-9 w-9 glass-medical"
              >
                <Maximize size={16} />
              </Button>
            </div>

            <div className="absolute top-4 right-4 z-10">
              <div className="glass-medical px-3 py-1.5 rounded-full">
                <span className="text-xs font-medium text-foreground">
                  {t(`tools.${currentTool}`)}
                </span>
              </div>
            </div>

            {isPending && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
                <div className="glass-medical px-3 py-1.5 rounded-full flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-primary" />
                  <span className="text-xs font-medium text-foreground">
                    {t('status.loading')}
                  </span>
                </div>
              </div>
            )}

            <Suspense fallback={<LoadingFallback />}>
              <DentalScene3D
                teeth={teeth}
                selectedToothId={selectedToothId}
                onSelectTooth={selectTooth}
                currentTool={currentTool}
                visibleArch={visibleArch}
                currentView={currentView}
              />
            </Suspense>

            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
              <div className="glass-medical px-4 py-2 rounded-full">
                <p className="text-xs text-muted-foreground">
                  {t('tooltips.selectTooth')} • {t('tooltips.scrollToZoom')} • {t('tooltips.dragToMove')}
                </p>
              </div>
            </div>
          </motion.div>

          {!isFullscreen && (
            <TreatmentStagesPanel
              treatmentPlan={treatmentPlan}
              currentStageIndex={currentStageIndex}
              onGoToStage={goToStage}
              onAddStage={handleAddStage}
              onCreatePlan={handleCreatePlan}
              onSaveStage={handleSaveStage}
            />
          )}
        </main>

        <aside className="w-72 p-4 space-y-4 overflow-y-auto scrollbar-medical">
          <ToothInfoPanel selectedTooth={selectedTooth} />
        </aside>
      </div>
    </div>
  );
};

export default OrthodonticPlatform;
