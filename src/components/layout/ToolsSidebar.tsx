import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import {
  MousePointer2,
  Move,
  RotateCw,
  Maximize2,
  Ruler,
  Minus,
  RotateCcw,
  ArrowDown,
  ArrowUp,
  ArrowLeft,
  ArrowRight,
  FlipHorizontal,
  Package,
  Settings2,
  Layers,
  FileInput,
  FileOutput,
  Eye,
  Menu,
  X,
} from 'lucide-react';
import { ToolType, ViewAngle, ArchType, MovementType, ToothNumber } from '@/types/dental';
import { cn } from '@/lib/utils';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

interface ToolsSidebarProps {
  currentTool: ToolType;
  onToolChange: (tool: ToolType) => void;
  currentView: ViewAngle;
  onViewChange: (view: ViewAngle) => void;
  visibleArch: ArchType | 'both';
  onArchChange: (arch: ArchType | 'both') => void;
  selectedToothId: ToothNumber | null;
  onApplyMovement: (type: MovementType, value: number) => void;
  onExtractTooth: () => void;
  onRestoreTooth: () => void;
  forceMultiplier: number;
  onForceChange: (value: number) => void;
}

const SidebarContent: React.FC<ToolsSidebarProps> = ({
  currentTool,
  onToolChange,
  currentView,
  onViewChange,
  visibleArch,
  onArchChange,
  selectedToothId,
  onApplyMovement,
  onExtractTooth,
  forceMultiplier,
  onForceChange,
}) => {
  const { t } = useTranslation();

  const tools: { id: ToolType; icon: React.ReactNode; label: string }[] = [
    { id: 'select', icon: <MousePointer2 size={18} />, label: t('tools.select') },
    { id: 'move', icon: <Move size={18} />, label: t('tools.move') },
    { id: 'rotate', icon: <RotateCw size={18} />, label: t('tools.rotate') },
    { id: 'scale', icon: <Maximize2 size={18} />, label: t('tools.scale') },
    { id: 'measure', icon: <Ruler size={18} />, label: t('tools.measure') },
  ];

  const views: { id: ViewAngle; label: string }[] = [
    { id: 'front', label: t('view.front') },
    { id: 'back', label: t('view.back') },
    { id: 'left', label: t('view.left') },
    { id: 'right', label: t('view.right') },
    { id: 'top', label: t('view.top') },
    { id: 'bottom', label: t('view.bottom') },
  ];

  const arches: { id: ArchType | 'both'; label: string }[] = [
    { id: 'both', label: t('view.both') },
    { id: 'maxillary', label: t('view.maxillary') },
    { id: 'mandibular', label: t('view.mandibular') },
  ];

  const movements: { type: MovementType; icon: React.ReactNode; label: string }[] = [
    { type: 'rotation', icon: <RotateCcw size={16} />, label: t('tooth.rotation') },
    { type: 'intrusion', icon: <ArrowDown size={16} />, label: t('tooth.intrusion') },
    { type: 'extrusion', icon: <ArrowUp size={16} />, label: t('tooth.extrusion') },
    { type: 'mesialDistal', icon: <ArrowLeft size={16} className="flip-rtl" />, label: t('tooth.retraction') },
    { type: 'buccoLingual', icon: <ArrowRight size={16} className="flip-rtl" />, label: t('tooth.protraction') },
    { type: 'tipping', icon: <FlipHorizontal size={16} />, label: t('tooth.tipping') },
    { type: 'torque', icon: <RotateCw size={16} />, label: t('tooth.torque') },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-3 sm:p-4 border-b border-sidebar-border">
        <h2 className="text-base sm:text-lg font-bold text-sidebar-foreground flex items-center gap-2">
          <Settings2 className="w-4 h-4 sm:w-5 sm:h-5 text-sidebar-primary" />
          {t('tools.title')}
        </h2>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto scrollbar-medical p-3 sm:p-4 space-y-3 sm:space-y-4">
        <Accordion type="multiple" defaultValue={['tools', 'view', 'movements']} className="space-y-2">
          {/* Tools Section */}
          <AccordionItem value="tools" className="border-none">
            <AccordionTrigger className="text-sidebar-foreground hover:no-underline py-2">
              <span className="flex items-center gap-2 text-sm font-medium">
                <MousePointer2 size={16} className="text-sidebar-primary" />
                {t('tools.title')}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="grid grid-cols-2 sm:grid-cols-2 gap-2 pt-2">
                {tools.map((tool) => (
                  <motion.button
                    key={tool.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => onToolChange(tool.id)}
                    className={cn(
                      'tool-btn justify-center flex-col py-2.5 sm:py-3',
                      currentTool === tool.id && 'active'
                    )}
                  >
                    {tool.icon}
                    <span className="text-[10px] sm:text-xs mt-1">{tool.label}</span>
                  </motion.button>
                ))}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* View Section */}
          <AccordionItem value="view" className="border-none">
            <AccordionTrigger className="text-sidebar-foreground hover:no-underline py-2">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Eye size={16} className="text-sidebar-primary" />
                {t('view.title')}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3 pt-2">
                {/* View Angles */}
                <div className="grid grid-cols-3 gap-1">
                  {views.map((view) => (
                    <button
                      key={view.id}
                      onClick={() => onViewChange(view.id)}
                      className={cn(
                        'px-2 py-1.5 text-[10px] sm:text-xs rounded-md transition-all',
                        currentView === view.id
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent'
                      )}
                    >
                      {view.label}
                    </button>
                  ))}
                </div>

                {/* Arch Selection - Toggle Group Style */}
                <div className="flex gap-1 p-1 bg-sidebar-accent rounded-lg">
                  {arches.map((arch) => (
                    <button
                      key={arch.id}
                      onClick={() => onArchChange(arch.id)}
                      className={cn(
                        'flex-1 px-2 py-1.5 text-[10px] sm:text-xs rounded-md transition-all font-medium',
                        visibleArch === arch.id
                          ? 'bg-sidebar-primary text-sidebar-primary-foreground'
                          : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground'
                      )}
                    >
                      {arch.label}
                    </button>
                  ))}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Movements Section */}
          <AccordionItem value="movements" className="border-none">
            <AccordionTrigger className="text-sidebar-foreground hover:no-underline py-2">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Move size={16} className="text-sidebar-primary" />
                {t('tooth.title')}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-3 pt-2">
                {selectedToothId ? (
                  <>
                    <p className="text-xs text-sidebar-foreground/70">
                      {t('info.selectedTooth')}: #{selectedToothId}
                    </p>
                    
                    {/* Movement Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                      {movements.map((movement) => (
                        <motion.button
                          key={movement.type}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => onApplyMovement(movement.type, 1)}
                          className="tool-btn justify-start py-2"
                        >
                          {movement.icon}
                          <span className="text-[10px] sm:text-xs">{movement.label}</span>
                        </motion.button>
                      ))}
                    </div>

                    {/* Extract */}
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={onExtractTooth}
                      className="w-full text-xs"
                    >
                      <Minus size={14} className="me-1.5" />
                      {t('tooth.extraction')}
                    </Button>
                  </>
                ) : (
                  <p className="text-xs text-sidebar-foreground/50 text-center py-4">
                    {t('info.noSelection')}
                  </p>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Simulation Section */}
          <AccordionItem value="simulation" className="border-none">
            <AccordionTrigger className="text-sidebar-foreground hover:no-underline py-2">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Layers size={16} className="text-sidebar-primary" />
                {t('simulation.title')}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-xs text-sidebar-foreground/70 mb-2 block">
                    {t('simulation.force')}: {forceMultiplier.toFixed(1)} {t('simulation.forceUnit')}
                  </label>
                  <Slider
                    value={[forceMultiplier]}
                    onValueChange={([v]) => onForceChange(v)}
                    min={0.1}
                    max={2.0}
                    step={0.1}
                    className="w-full"
                    dir="ltr"
                  />
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  {t('simulation.simulate')}
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Files Section */}
          <AccordionItem value="files" className="border-none">
            <AccordionTrigger className="text-sidebar-foreground hover:no-underline py-2">
              <span className="flex items-center gap-2 text-sm font-medium">
                <Package size={16} className="text-sidebar-primary" />
                {t('files.title')}
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="space-y-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  <FileInput size={14} className="me-2" />
                  {t('files.importSTL')}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent"
                >
                  <FileOutput size={14} className="me-2" />
                  {t('files.exportSTL')}
                </Button>
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </div>
    </div>
  );
};

const ToolsSidebar: React.FC<ToolsSidebarProps> = (props) => {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <>
      {/* Mobile Menu Button */}
      <div className="lg:hidden fixed bottom-4 end-4 z-40">
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild>
            <Button
              size="icon"
              className="h-12 w-12 rounded-full shadow-lg btn-medical"
            >
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </Button>
          </SheetTrigger>
          <SheetContent 
            side="right" 
            className="w-72 p-0 sidebar-medical border-s-sidebar-border"
          >
            <SidebarContent {...props} />
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 xl:w-72 h-full sidebar-medical flex-col overflow-hidden border-e border-sidebar-border">
        <SidebarContent {...props} />
      </aside>
    </>
  );
};

export default ToolsSidebar;
