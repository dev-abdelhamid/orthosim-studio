import React, { Suspense, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Loader2, RotateCcw, Maximize, Minimize, Spline, Wrench, Trash2, Sparkles } from 'lucide-react';
import BracketLibrary from '@/components/library/BracketLibrary';
import AttachmentLibrary from '@/components/library/AttachmentLibrary';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';

import Header from '@/components/layout/Header';
import ToolsSidebar from '@/components/layout/ToolsSidebar';
import DentalScene3D from '@/components/3d/DentalScene3D';
import ToothInfoPanel from '@/components/info/ToothInfoPanel';
import { OcclusionPanel } from '@/components/info/OcclusionPanel';
import { StageComparisonPanel } from '@/components/info/StageComparisonPanel';
import { ScenarioAdvisorPanel } from '@/components/info/ScenarioAdvisorPanel';
import { compareStages } from '@/lib/occlusionStages';
import TreatmentStagesPanel from '@/components/treatment/TreatmentStagesPanel';
import ArchwirePanel from '@/components/archwire/ArchwirePanel';
import { useDentalModel } from '@/hooks/useDentalModel';
import { useArchwire } from '@/hooks/useArchwire';
import { MovementType } from '@/types/dental';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

const LoadingFallback = () => (
  <div className="w-full h-full flex items-center justify-center bg-[hsl(var(--viewer-background))]">
    <div className="text-center">
      <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-2" />
      <p className="text-sm text-muted-foreground">جاري تحميل النموذج...</p>
    </div>
  </div>
);

const OrthodonticPlatform: React.FC = () => {
  const { t } = useTranslation();
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeTab, setActiveTab] = useState('info');
  const [showRoots, setShowRoots] = useState(false);
  const [jawOpening, setJawOpening] = useState(0);
  const [showOcclusionMeasurements, setShowOcclusionMeasurements] = useState(false);
  const [comparePair, setComparePair] = useState<[number, number]>([0, 1]);
  const [highlightComparison, setHighlightComparison] = useState(false);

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
    addBracket,
    addAttachment,
    clearAppliances,
    extractTooth,
    createTreatmentPlan,
    addTreatmentStage,
    goToStage,
    setForceMultiplier,
    resetModel,
    saveToLocalStorage,
    occlusionOffset,
    setIncisorOverlap,
    resetOcclusion,
  } = useDentalModel();

  const {
    archwires,
    selectedArchwireId,
    setSelectedArchwireId,
    createArchwire,
    updateMaterial,
    updateSize,
    toggleVisibility,
    removeArchwire,
  } = useArchwire();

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
    <div className="h-full min-h-0 flex flex-col bg-background overflow-hidden">
      <Header />

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Sidebar - Right side for RTL */}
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

        {/* Main Content */}
        <main className="flex-1 flex flex-col p-2 sm:p-3 lg:p-4 gap-2 sm:gap-3 lg:gap-4 overflow-hidden min-w-0">
          {/* 3D Viewer */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className={cn(
              'viewer-3d flex-1 relative min-h-[300px] sm:min-h-[400px]',
              isFullscreen && 'fixed inset-0 z-50 rounded-none min-h-screen'
            )}
          >
            {/* Top Controls */}
            <div className="absolute top-2 sm:top-4 start-2 sm:start-4 z-10 flex gap-1 sm:gap-2">
              <Button
                variant="secondary"
                size="icon"
                onClick={() => { resetModel(); setJawOpening(0); }}
                className="h-8 w-8 sm:h-9 sm:w-9 glass-medical"
              >
                <RotateCcw size={14} className="sm:w-4 sm:h-4" />
              </Button>
              <Button
                variant="secondary"
                size="icon"
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="h-8 w-8 sm:h-9 sm:w-9 glass-medical"
              >
                {isFullscreen ? <Minimize size={14} className="sm:w-4 sm:h-4" /> : <Maximize size={14} className="sm:w-4 sm:h-4" />}
              </Button>
            </div>

            {/* Tool Indicator */}
            <div className="absolute top-2 sm:top-4 end-2 sm:end-4 z-10">
              <div className="glass-medical px-2 sm:px-3 py-1 sm:py-1.5 rounded-full">
                <span className="text-xs font-medium text-foreground">
                  {t(`tools.${currentTool}`)}
                </span>
              </div>
            </div>

            {/* Loading Indicator */}
            {isPending && (
              <div className="absolute top-2 sm:top-4 start-1/2 -translate-x-1/2 z-10">
                <div className="glass-medical px-2 sm:px-3 py-1 sm:py-1.5 rounded-full flex items-center gap-2">
                  <Loader2 className="w-3 h-3 sm:w-4 sm:h-4 animate-spin text-primary" />
                  <span className="text-xs font-medium text-foreground hidden sm:inline">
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
                archwires={archwires}
                showRoots={showRoots}
                jawOpening={jawOpening}
                occlusionOffset={occlusionOffset}
                showOcclusionMeasurements={showOcclusionMeasurements || currentTool === 'measure'}
                stageComparison={highlightComparison && treatmentPlan?.stages[comparePair[0]] && treatmentPlan.stages[comparePair[1]]
                  ? compareStages(treatmentPlan.stages[comparePair[0]], treatmentPlan.stages[comparePair[1]]) : null}
              />
            </Suspense>

            {/* Anatomy controls */}
            <div className="absolute top-12 sm:top-16 start-2 sm:start-4 z-10 glass-medical rounded-xl p-2 sm:p-3 w-40 sm:w-48 space-y-2">
              <label className="flex items-center justify-between gap-2 text-xs text-foreground">
                <span>إظهار الجذور</span>
                <Switch checked={showRoots} onCheckedChange={setShowRoots} aria-label="إظهار الجذور" />
              </label>
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-foreground"><span>فتح الفك</span><span>{jawOpening}°</span></div>
                <Slider value={[jawOpening]} min={0} max={25} step={1} onValueChange={([v]) => setJawOpening(v)} aria-label="فتح الفك" />
              </div>
            </div>

            {/* Bottom Instructions */}
            <div className="absolute bottom-2 sm:bottom-4 start-1/2 -translate-x-1/2 z-10">
              <div className="glass-medical px-3 sm:px-4 py-1.5 sm:py-2 rounded-full">
                <p className="text-[10px] sm:text-xs text-muted-foreground whitespace-nowrap">
                  <span className="hidden sm:inline">
                    {t('tooltips.selectTooth')} • {t('tooltips.scrollToZoom')} • {t('tooltips.dragToMove')}
                  </span>
                  <span className="sm:hidden">
                    {t('tooltips.selectTooth')}
                  </span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Treatment Stages - Hidden on mobile when fullscreen */}
          {!isFullscreen && (
            <div className="hidden sm:block">
              <TreatmentStagesPanel
                treatmentPlan={treatmentPlan}
                currentStageIndex={currentStageIndex}
                onGoToStage={goToStage}
                onAddStage={handleAddStage}
                onCreatePlan={handleCreatePlan}
                onSaveStage={handleSaveStage}
              />
            </div>
          )}
        </main>

        {/* Right Panel - Info & Archwire */}
        <aside className="w-full lg:w-72 xl:w-80 p-2 sm:p-3 lg:p-4 space-y-3 lg:space-y-4 overflow-y-auto scrollbar-medical order-first lg:order-last border-b lg:border-b-0 lg:border-s border-border bg-background/50 lg:bg-transparent">
          <OcclusionPanel teeth={teeth} offset={occlusionOffset} opening={jawOpening}
            showMeasurements={showOcclusionMeasurements || currentTool === 'measure'}
            onShowMeasurements={show => { setShowOcclusionMeasurements(show); if (!show && currentTool === 'measure') setCurrentTool('select'); }}
            onChange={setIncisorOverlap}
            onReset={() => { resetOcclusion(); setJawOpening(0); }}
            onSideView={() => { setVisibleArch('both'); setCurrentView('right'); setShowOcclusionMeasurements(true); setJawOpening(0); }} />
          <StageComparisonPanel teeth={teeth} offset={occlusionOffset} opening={jawOpening} plan={treatmentPlan}
            pair={comparePair} onPair={setComparePair} highlight={highlightComparison}
            onHighlight={v => { setHighlightComparison(v); if (v) { setVisibleArch('both'); setJawOpening(0); } }} />
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full" dir="rtl">
            <TabsList className="w-full grid grid-cols-4 h-9">
              <TabsTrigger value="info" className="text-xs sm:text-sm">
                {t('info.selectedTooth')}
              </TabsTrigger>
              <TabsTrigger value="archwire" className="text-xs sm:text-sm flex items-center gap-1">
                <Spline size={14} />
                <span className="hidden sm:inline">{t('orthodontics.archwire')}</span>
              </TabsTrigger>
              <TabsTrigger value="appliances" className="text-xs sm:text-sm flex items-center gap-1">
                <Wrench size={14} />
                <span className="hidden sm:inline">الأجهزة</span>
              </TabsTrigger>
              <TabsTrigger value="advisor" className="text-xs sm:text-sm flex items-center gap-1">
                <Sparkles size={14} />
                <span className="hidden sm:inline">سيناريوهات AI</span>
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="info" className="mt-3">
              <ToothInfoPanel selectedTooth={selectedTooth} />
            </TabsContent>
            
            <TabsContent value="appliances" className="mt-3 space-y-3">
              {selectedToothId ? (
                <>
                  <div className="flex items-center justify-between text-sm">
                    <span className="font-medium">السن رقم {selectedToothId}</span>
                    <Button variant="ghost" size="sm" onClick={() => clearAppliances(selectedToothId)}>
                      <Trash2 size={14} className="me-1" />إزالة الكل
                    </Button>
                  </div>
                  <BracketLibrary selectedType={selectedTooth?.bracket?.type ?? null}
                    onSelectBracket={(type) => addBracket(selectedToothId, type)} />
                  <AttachmentLibrary selectedType={selectedTooth?.attachments[selectedTooth.attachments.length - 1]?.type ?? null}
                    onSelectAttachment={(type) => addAttachment(selectedToothId, type)} />
                </>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-6">اختر سنًا في العارض لإضافة حاصرة أو ملحق</p>
              )}
            </TabsContent>

            <TabsContent value="advisor" className="mt-3">
              <ScenarioAdvisorPanel teeth={teeth} offset={occlusionOffset}
                onApply={(axis, target) => setIncisorOverlap(axis, target)} />
            </TabsContent>

            <TabsContent value="archwire" className="mt-3">
              <ArchwirePanel
                archwires={archwires}
                selectedArchwireId={selectedArchwireId}
                onSelectArchwire={setSelectedArchwireId}
                onCreateArchwire={createArchwire}
                onUpdateMaterial={updateMaterial}
                onUpdateSize={updateSize}
                onToggleVisibility={toggleVisibility}
                onRemoveArchwire={removeArchwire}
              />
            </TabsContent>
          </Tabs>

          {/* Mobile Treatment Stages */}
          {!isFullscreen && (
            <div className="block sm:hidden">
              <TreatmentStagesPanel
                treatmentPlan={treatmentPlan}
                currentStageIndex={currentStageIndex}
                onGoToStage={goToStage}
                onAddStage={handleAddStage}
                onCreatePlan={handleCreatePlan}
                onSaveStage={handleSaveStage}
              />
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};

export default OrthodonticPlatform;
