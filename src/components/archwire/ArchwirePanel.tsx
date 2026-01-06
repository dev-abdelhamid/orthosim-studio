import React from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { 
  Spline, 
  Plus, 
  Trash2, 
  Eye, 
  EyeOff,
  Settings2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { 
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { ArchwireConfig, ArchwireMaterial, ArchwireSize, ARCHWIRE_MATERIALS, ARCHWIRE_SIZES } from '@/types/archwire';

interface ArchwirePanelProps {
  archwires: ArchwireConfig[];
  selectedArchwireId: string | null;
  onSelectArchwire: (id: string | null) => void;
  onCreateArchwire: (arch: 'maxillary' | 'mandibular') => void;
  onUpdateMaterial: (id: string, material: ArchwireMaterial) => void;
  onUpdateSize: (id: string, size: ArchwireSize) => void;
  onToggleVisibility: (id: string) => void;
  onRemoveArchwire: (id: string) => void;
}

const ArchwirePanel: React.FC<ArchwirePanelProps> = ({
  archwires,
  selectedArchwireId,
  onSelectArchwire,
  onCreateArchwire,
  onUpdateMaterial,
  onUpdateSize,
  onToggleVisibility,
  onRemoveArchwire,
}) => {
  const { t } = useTranslation();

  const maxillaryWire = archwires.find(w => w.arch === 'maxillary');
  const mandibularWire = archwires.find(w => w.arch === 'mandibular');

  return (
    <div className="panel-medical p-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-foreground flex items-center gap-2">
          <Spline size={18} className="text-primary" />
          {t('orthodontics.archwire')}
        </h3>
        <Settings2 size={16} className="text-muted-foreground" />
      </div>

      <div className="space-y-4">
        {/* Maxillary Archwire */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              {t('view.maxillary')}
            </span>
            {!maxillaryWire ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onCreateArchwire('maxillary')}
                className="h-7 text-xs"
              >
                <Plus size={14} className="ml-1" />
                إضافة
              </Button>
            ) : (
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onToggleVisibility(maxillaryWire.id)}
                  className="h-7 w-7"
                >
                  {maxillaryWire.isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onRemoveArchwire(maxillaryWire.id)}
                  className="h-7 w-7 text-destructive hover:text-destructive"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            )}
          </div>
          
          {maxillaryWire && (
            <ArchwireSettings
              wire={maxillaryWire}
              isSelected={selectedArchwireId === maxillaryWire.id}
              onSelect={() => onSelectArchwire(maxillaryWire.id)}
              onUpdateMaterial={(m) => onUpdateMaterial(maxillaryWire.id, m)}
              onUpdateSize={(s) => onUpdateSize(maxillaryWire.id, s)}
            />
          )}
        </div>

        {/* Mandibular Archwire */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-foreground">
              {t('view.mandibular')}
            </span>
            {!mandibularWire ? (
              <Button
                size="sm"
                variant="outline"
                onClick={() => onCreateArchwire('mandibular')}
                className="h-7 text-xs"
              >
                <Plus size={14} className="ml-1" />
                إضافة
              </Button>
            ) : (
              <div className="flex items-center gap-1">
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onToggleVisibility(mandibularWire.id)}
                  className="h-7 w-7"
                >
                  {mandibularWire.isVisible ? <Eye size={14} /> : <EyeOff size={14} />}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => onRemoveArchwire(mandibularWire.id)}
                  className="h-7 w-7 text-destructive hover:text-destructive"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            )}
          </div>
          
          {mandibularWire && (
            <ArchwireSettings
              wire={mandibularWire}
              isSelected={selectedArchwireId === mandibularWire.id}
              onSelect={() => onSelectArchwire(mandibularWire.id)}
              onUpdateMaterial={(m) => onUpdateMaterial(mandibularWire.id, m)}
              onUpdateSize={(s) => onUpdateSize(mandibularWire.id, s)}
            />
          )}
        </div>
      </div>
    </div>
  );
};

interface ArchwireSettingsProps {
  wire: ArchwireConfig;
  isSelected: boolean;
  onSelect: () => void;
  onUpdateMaterial: (material: ArchwireMaterial) => void;
  onUpdateSize: (size: ArchwireSize) => void;
}

const ArchwireSettings: React.FC<ArchwireSettingsProps> = ({
  wire,
  isSelected,
  onSelect,
  onUpdateMaterial,
  onUpdateSize,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, height: 0 }}
      animate={{ opacity: 1, height: 'auto' }}
      className={cn(
        'p-3 rounded-lg border transition-all cursor-pointer',
        isSelected ? 'border-primary bg-primary/5' : 'border-border bg-card hover:border-primary/50'
      )}
      onClick={onSelect}
    >
      <div className="space-y-3">
        {/* Material Selection */}
        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">المادة</label>
          <Select
            value={wire.material}
            onValueChange={(v) => onUpdateMaterial(v as ArchwireMaterial)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ARCHWIRE_MATERIALS).map(([key, mat]) => (
                <SelectItem key={key} value={key} className="text-xs">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full border"
                      style={{ backgroundColor: mat.color }}
                    />
                    {mat.nameAr}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Size Selection */}
        <div className="space-y-1.5">
          <label className="text-xs text-muted-foreground">المقاس</label>
          <Select
            value={wire.size}
            onValueChange={(v) => onUpdateSize(v as ArchwireSize)}
          >
            <SelectTrigger className="h-8 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(ARCHWIRE_SIZES).map(([key, size]) => (
                <SelectItem key={key} value={key} className="text-xs">
                  {size.label} ({size.type === 'round' ? 'دائري' : 'مستطيل'})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Wire Preview */}
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">النوع:</span>
          <span className="font-medium">
            {wire.type === 'round' ? 'دائري' : 'مستطيل'}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default ArchwirePanel;
