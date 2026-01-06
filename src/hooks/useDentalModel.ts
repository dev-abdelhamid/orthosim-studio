import { useState, useCallback, useMemo, useTransition } from 'react';
import { 
  Tooth, 
  ToothNumber, 
  ToolType, 
  ViewAngle, 
  ArchType, 
  TreatmentStage, 
  TreatmentPlan,
  ToothMovement,
  AppliedForce,
  ToothType
} from '@/types/dental';

// Tooth type mapping for Universal Numbering System
const getToothType = (num: ToothNumber): ToothType => {
  const types: Record<number, ToothType> = {
    1: 'thirdMolar', 2: 'secondMolar', 3: 'firstMolar', 4: 'secondPremolar',
    5: 'firstPremolar', 6: 'canine', 7: 'lateralIncisor', 8: 'centralIncisor',
    9: 'centralIncisor', 10: 'lateralIncisor', 11: 'canine', 12: 'firstPremolar',
    13: 'secondPremolar', 14: 'firstMolar', 15: 'secondMolar', 16: 'thirdMolar',
    17: 'thirdMolar', 18: 'secondMolar', 19: 'firstMolar', 20: 'secondPremolar',
    21: 'firstPremolar', 22: 'canine', 23: 'lateralIncisor', 24: 'centralIncisor',
    25: 'centralIncisor', 26: 'lateralIncisor', 27: 'canine', 28: 'firstPremolar',
    29: 'secondPremolar', 30: 'firstMolar', 31: 'secondMolar', 32: 'thirdMolar',
  };
  return types[num];
};

// Calculate realistic arch positions
const calculateToothPosition = (num: number, arch: ArchType, type: ToothType) => {
  const archWidth = arch === 'maxillary' ? 19 : 18;
  const archDepth = arch === 'maxillary' ? 13 : 12;
  
  let index: number;
  let isRight: boolean;
  
  if (arch === 'maxillary') {
    index = num <= 8 ? 8 - num : num - 9;
    isRight = num <= 8;
  } else {
    index = num <= 24 ? 24 - num : num - 25;
    isRight = num >= 25;
  }
  
  const t = index / 7;
  const x = (isRight ? 1 : -1) * Math.pow(t, 0.75) * archWidth;
  const z = -Math.pow(t, 1.3) * archDepth + archDepth * 0.4;
  const y = arch === 'maxillary' ? 3 : -3;
  
  // Tooth angulation
  const yRot = (isRight ? 1 : -1) * t * 0.45;
  const xTip = arch === 'mandibular' ? t * 0.05 : -t * 0.05;
  
  return {
    position: { x, y, z },
    rotation: { x: xTip, y: yRot, z: 0 }
  };
};

// Create initial teeth with realistic positions
const createInitialTeeth = (): Tooth[] => {
  const teeth: Tooth[] = [];
  
  // Maxillary teeth (1-16)
  for (let i = 1; i <= 16; i++) {
    const num = i as ToothNumber;
    const type = getToothType(num);
    const { position, rotation } = calculateToothPosition(num, 'maxillary', type);
    
    teeth.push({
      id: num,
      type,
      arch: 'maxillary',
      position,
      rotation,
      isExtracted: false,
      attachments: [],
    });
  }

  // Mandibular teeth (17-32)
  for (let i = 17; i <= 32; i++) {
    const num = i as ToothNumber;
    const type = getToothType(num);
    const { position, rotation } = calculateToothPosition(num, 'mandibular', type);
    
    teeth.push({
      id: num,
      type,
      arch: 'mandibular',
      position,
      rotation,
      isExtracted: false,
      attachments: [],
    });
  }

  return teeth;
};

export const useDentalModel = () => {
  const [isPending, startTransition] = useTransition();
  
  // Core state
  const [teeth, setTeeth] = useState<Tooth[]>(createInitialTeeth);
  const [selectedToothId, setSelectedToothId] = useState<ToothNumber | null>(null);
  const [currentTool, setCurrentTool] = useState<ToolType>('select');
  const [currentView, setCurrentView] = useState<ViewAngle>('front');
  const [visibleArch, setVisibleArch] = useState<ArchType | 'both'>('both');
  
  // Treatment state
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan | null>(null);
  const [currentStageIndex, setCurrentStageIndex] = useState(0);
  
  // Simulation state
  const [isSimulating, setIsSimulating] = useState(false);
  const [appliedForces, setAppliedForces] = useState<AppliedForce[]>([]);
  const [forceMultiplier, setForceMultiplier] = useState(1.0);

  // Memoized selected tooth
  const selectedTooth = useMemo(() => {
    return teeth.find(t => t.id === selectedToothId) || null;
  }, [teeth, selectedToothId]);

  // Filter teeth by visible arch
  const visibleTeeth = useMemo(() => {
    if (visibleArch === 'both') return teeth;
    return teeth.filter(t => t.arch === visibleArch);
  }, [teeth, visibleArch]);

  // Select tooth
  const selectTooth = useCallback((id: ToothNumber | null) => {
    setSelectedToothId(id);
  }, []);

  // Update tooth position
  const updateToothPosition = useCallback((id: ToothNumber, position: { x: number; y: number; z: number }) => {
    startTransition(() => {
      setTeeth(prev => prev.map(tooth => 
        tooth.id === id ? { ...tooth, position } : tooth
      ));
    });
  }, []);

  // Update tooth rotation
  const updateToothRotation = useCallback((id: ToothNumber, rotation: { x: number; y: number; z: number }) => {
    startTransition(() => {
      setTeeth(prev => prev.map(tooth => 
        tooth.id === id ? { ...tooth, rotation } : tooth
      ));
    });
  }, []);

  // Extract tooth
  const extractTooth = useCallback((id: ToothNumber) => {
    startTransition(() => {
      setTeeth(prev => prev.map(tooth => 
        tooth.id === id ? { ...tooth, isExtracted: true } : tooth
      ));
    });
  }, []);

  // Restore tooth
  const restoreTooth = useCallback((id: ToothNumber) => {
    startTransition(() => {
      setTeeth(prev => prev.map(tooth => 
        tooth.id === id ? { ...tooth, isExtracted: false } : tooth
      ));
    });
  }, []);

  // Apply movement
  const applyMovement = useCallback((movement: ToothMovement) => {
    startTransition(() => {
      setTeeth(prev => prev.map(tooth => {
        if (tooth.id !== movement.toothId) return tooth;
        
        const newTooth = { ...tooth };
        const value = movement.value;
        
        switch (movement.type) {
          case 'mesialDistal':
            newTooth.position = { ...tooth.position, x: tooth.position.x + value };
            break;
          case 'buccoLingual':
            newTooth.position = { ...tooth.position, z: tooth.position.z + value };
            break;
          case 'intrusion':
            newTooth.position = { ...tooth.position, y: tooth.position.y - value };
            break;
          case 'extrusion':
            newTooth.position = { ...tooth.position, y: tooth.position.y + value };
            break;
          case 'rotation':
            newTooth.rotation = { ...tooth.rotation, y: tooth.rotation.y + (value * Math.PI / 180) };
            break;
          case 'tipping':
            newTooth.rotation = { ...tooth.rotation, z: tooth.rotation.z + (value * Math.PI / 180) };
            break;
          case 'torque':
            newTooth.rotation = { ...tooth.rotation, x: tooth.rotation.x + (value * Math.PI / 180) };
            break;
        }
        
        return newTooth;
      }));
    });
  }, []);

  // Treatment stages management
  const createTreatmentPlan = useCallback((name: string) => {
    const now = Date.now();
    const initialStage: TreatmentStage = {
      id: `stage-${now}`,
      name: 'الوضع الأولي',
      order: 0,
      teeth: JSON.parse(JSON.stringify(teeth)),
      timestamp: now,
      notes: '',
    };
    
    const plan: TreatmentPlan = {
      id: `plan-${now}`,
      name,
      stages: [initialStage],
      createdAt: now,
      updatedAt: now,
    };
    
    setTreatmentPlan(plan);
    setCurrentStageIndex(0);
  }, [teeth]);

  const addTreatmentStage = useCallback((name: string, notes: string = '') => {
    if (!treatmentPlan) return;
    
    const now = Date.now();
    const newStage: TreatmentStage = {
      id: `stage-${now}`,
      name,
      order: treatmentPlan.stages.length,
      teeth: JSON.parse(JSON.stringify(teeth)),
      timestamp: now,
      notes,
    };
    
    setTreatmentPlan(prev => prev ? {
      ...prev,
      stages: [...prev.stages, newStage],
      updatedAt: now,
    } : null);
    
    setCurrentStageIndex(treatmentPlan.stages.length);
  }, [treatmentPlan, teeth]);

  const goToStage = useCallback((index: number) => {
    if (!treatmentPlan || index < 0 || index >= treatmentPlan.stages.length) return;
    
    setCurrentStageIndex(index);
    setTeeth(JSON.parse(JSON.stringify(treatmentPlan.stages[index].teeth)));
  }, [treatmentPlan]);

  // Reset model
  const resetModel = useCallback(() => {
    startTransition(() => {
      setTeeth(createInitialTeeth());
      setSelectedToothId(null);
      setAppliedForces([]);
    });
  }, []);

  // Save to localStorage
  const saveToLocalStorage = useCallback(() => {
    const data = {
      teeth,
      treatmentPlan,
      currentStageIndex,
      timestamp: Date.now(),
    };
    localStorage.setItem('dental-model-state', JSON.stringify(data));
  }, [teeth, treatmentPlan, currentStageIndex]);

  // Load from localStorage
  const loadFromLocalStorage = useCallback(() => {
    const saved = localStorage.getItem('dental-model-state');
    if (saved) {
      const data = JSON.parse(saved);
      startTransition(() => {
        setTeeth(data.teeth);
        setTreatmentPlan(data.treatmentPlan);
        setCurrentStageIndex(data.currentStageIndex);
      });
      return true;
    }
    return false;
  }, []);

  return {
    // State
    teeth,
    visibleTeeth,
    selectedTooth,
    selectedToothId,
    currentTool,
    currentView,
    visibleArch,
    treatmentPlan,
    currentStageIndex,
    isSimulating,
    appliedForces,
    forceMultiplier,
    isPending,
    
    // Actions
    selectTooth,
    setCurrentTool,
    setCurrentView,
    setVisibleArch,
    updateToothPosition,
    updateToothRotation,
    extractTooth,
    restoreTooth,
    applyMovement,
    createTreatmentPlan,
    addTreatmentStage,
    goToStage,
    setIsSimulating,
    setAppliedForces,
    setForceMultiplier,
    resetModel,
    saveToLocalStorage,
    loadFromLocalStorage,
  };
};
