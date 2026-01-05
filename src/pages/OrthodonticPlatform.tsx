import React, { Suspense, useMemo, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Loader2, ZoomIn, ZoomOut, RotateCcw, Maximize } from 'lucide-react';

import Header from '@/components/layout/Header';
import ToolsSidebar from '@/components/layout/ToolsSidebar';
import DentalScene3D from '@/components/3d/DentalScene3D';
import ToothInfoPanel from '@/components/info/ToothInfoPanel';
import TreatmentStagesPanel from '@/components/treatment/TreatmentStagesPanel';
import { useDentalModel } from '@/hooks/useDentalModel';
import { MovementType, ToothNumber } from '@/types/dental';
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
    visibleTeeth,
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
    restoreTooth,
    createTreatmentPlan,
    addTreatmentStage,
    goToStage,
    setForceMultiplier,
    resetModel,
    saveToLocalStorage,
  } = useDentalModel();

  // Handlers
  const handleApplyMovement = useCallback((type: MovementType, value: number) => {
    if (selectedToothId) {
      applyMovement({ toothId: selectedToothId, type, value, unit: type === 'rotation' || type === 'tipping' || type === 'torque' ? 'degrees' : 'mm' });
    }
  }, [selectedToothId, applyMovement]);

  const handleExtractTooth = useCallback(() => {
    if (selectedToothId) {
      extractTooth(selectedToothId);
    }
  }, [selectedToothId, extractTooth]);

  const handleRestoreTooth = useCallback(() => {
    if (selectedToothId) {
      restoreTooth(selectedToothId);
    }
  }, [selectedToothId, restoreTooth]);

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
      {/* Header */}
      <Header />

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Tools Sidebar - Right side for RTL */}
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
          onRestoreTooth={handleRestoreTooth}
          forceMultiplier={forceMultiplier}
          onForceChange={setForceMultiplier}
        />

        {/* 3D Viewer Area */}
        <main className="flex-1 flex flex-col p-4 gap-4 overflow-hidden">
          {/* 3D Viewer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={cn(
              'viewer-3d flex-1 relative',
              isFullscreen && 'fixed inset-0 z-50 rounded-none'
            )}
          >
            {/* View Controls Overlay */}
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

            {/* Current Tool Indicator */}
            <div className="absolute top-4 right-4 z-10">
              <div className="glass-medical px-3 py-1.5 rounded-full">
                <span className="text-xs font-medium text-foreground">
                  {t(`tools.${currentTool}`)}
                </span>
              </div>
            </div>

            {/* Pending Indicator */}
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

            {/* 3D Scene */}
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

            {/* Instructions Tooltip */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10">
              <div className="glass-medical px-4 py-2 rounded-full">
                <p className="text-xs text-muted-foreground">
                  {t('tooltips.selectTooth')} • {t('tooltips.scrollToZoom')} • {t('tooltips.dragToMove')}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Bottom Panels */}
          {!isFullscreen && (
            <div className="flex gap-4">
              <div className="flex-1">
                <TreatmentStagesPanel
                  treatmentPlan={treatmentPlan}
                  currentStageIndex={currentStageIndex}
                  onGoToStage={goToStage}
                  onAddStage={handleAddStage}
                  onCreatePlan={handleCreatePlan}
                  onSaveStage={handleSaveStage}
                />
              </div>
            </div>
          )}
        </main>

        {/* Info Sidebar - Left side for RTL */}
        <aside className="w-72 p-4 space-y-4 overflow-y-auto scrollbar-medical">
          <ToothInfoPanel selectedTooth={selectedTooth} />
        </aside>
      </div>
    </div>
  );
};

export default OrthodonticPlatform;
