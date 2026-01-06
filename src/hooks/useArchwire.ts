import { useState, useCallback, useMemo } from 'react';
import { Vector3 } from 'three';
import { 
  ArchwireConfig, 
  ArchwireMaterial, 
  ArchwireSize, 
  ArchwireControlPoint,
  generateArchControlPoints,
  ARCHWIRE_MATERIALS,
  ARCHWIRE_SIZES
} from '@/types/archwire';

export const useArchwire = () => {
  const [archwires, setArchwires] = useState<ArchwireConfig[]>([]);
  const [selectedArchwireId, setSelectedArchwireId] = useState<string | null>(null);

  const selectedArchwire = useMemo(() => {
    return archwires.find(a => a.id === selectedArchwireId) || null;
  }, [archwires, selectedArchwireId]);

  // Create new archwire
  const createArchwire = useCallback((arch: 'maxillary' | 'mandibular') => {
    const id = `archwire-${arch}-${Date.now()}`;
    const controlPoints = generateArchControlPoints(arch);
    
    const newArchwire: ArchwireConfig = {
      id,
      arch,
      material: 'niti',
      size: '0.014',
      type: 'round',
      controlPoints,
      isVisible: true,
      color: ARCHWIRE_MATERIALS.niti.color,
    };
    
    setArchwires(prev => [...prev.filter(a => a.arch !== arch), newArchwire]);
    setSelectedArchwireId(id);
    
    return id;
  }, []);

  // Update archwire material
  const updateMaterial = useCallback((id: string, material: ArchwireMaterial) => {
    setArchwires(prev => prev.map(wire => 
      wire.id === id 
        ? { ...wire, material, color: ARCHWIRE_MATERIALS[material].color }
        : wire
    ));
  }, []);

  // Update archwire size
  const updateSize = useCallback((id: string, size: ArchwireSize) => {
    const sizeConfig = ARCHWIRE_SIZES[size];
    setArchwires(prev => prev.map(wire => 
      wire.id === id 
        ? { ...wire, size, type: sizeConfig.type }
        : wire
    ));
  }, []);

  // Toggle archwire visibility
  const toggleVisibility = useCallback((id: string) => {
    setArchwires(prev => prev.map(wire => 
      wire.id === id 
        ? { ...wire, isVisible: !wire.isVisible }
        : wire
    ));
  }, []);

  // Update control point position
  const updateControlPoint = useCallback((
    archwireId: string, 
    pointId: string, 
    newPosition: Vector3
  ) => {
    setArchwires(prev => prev.map(wire => {
      if (wire.id !== archwireId) return wire;
      
      return {
        ...wire,
        controlPoints: wire.controlPoints.map(cp => 
          cp.id === pointId ? { ...cp, position: newPosition } : cp
        ),
      };
    }));
  }, []);

  // Remove archwire
  const removeArchwire = useCallback((id: string) => {
    setArchwires(prev => prev.filter(wire => wire.id !== id));
    if (selectedArchwireId === id) {
      setSelectedArchwireId(null);
    }
  }, [selectedArchwireId]);

  // Get archwire for specific arch
  const getArchwireForArch = useCallback((arch: 'maxillary' | 'mandibular') => {
    return archwires.find(w => w.arch === arch) || null;
  }, [archwires]);

  return {
    archwires,
    selectedArchwire,
    selectedArchwireId,
    setSelectedArchwireId,
    createArchwire,
    updateMaterial,
    updateSize,
    toggleVisibility,
    updateControlPoint,
    removeArchwire,
    getArchwireForArch,
  };
};
