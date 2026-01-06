import React, { useRef, useMemo, useState, useCallback } from 'react';
import { Canvas, useFrame, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Environment, Line } from '@react-three/drei';
import { Tooth, ToothNumber, ToolType, ViewAngle, ToothType, ArchType } from '@/types/dental';
import { ArchwireConfig, ARCHWIRE_MATERIALS } from '@/types/archwire';
import * as THREE from 'three';

// Realistic tooth dimensions
const TOOTH_SCALE = 0.35;

// Tooth crown shapes based on dental anatomy
const createToothShape = (type: ToothType, arch: ArchType): THREE.BufferGeometry => {
  switch (type) {
    case 'centralIncisor':
      return createIncisorGeometry(3.0, 3.7, 2.5, arch);
    case 'lateralIncisor':
      return createIncisorGeometry(2.3, 3.2, 2.2, arch);
    case 'canine':
      return createCanineGeometry(2.7, 3.5, 2.8, arch);
    case 'firstPremolar':
      return createPremolarGeometry(2.5, 3.0, 3.2, arch);
    case 'secondPremolar':
      return createPremolarGeometry(2.5, 2.8, 3.2, arch);
    case 'firstMolar':
      return createMolarGeometry(3.6, 2.8, 4.0, arch);
    case 'secondMolar':
      return createMolarGeometry(3.2, 2.6, 3.6, arch);
    case 'thirdMolar':
      return createMolarGeometry(3.0, 2.4, 3.3, arch);
    default:
      return new THREE.BoxGeometry(2.5, 3, 2.5);
  }
};

// Incisor - flat shovel-shaped crown
const createIncisorGeometry = (w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry => {
  const shape = new THREE.Shape();
  const hw = w / 2;
  
  shape.moveTo(-hw * 0.9, 0);
  shape.quadraticCurveTo(-hw, h * 0.4, -hw * 0.85, h * 0.7);
  shape.quadraticCurveTo(-hw * 0.5, h, 0, h * 1.02);
  shape.quadraticCurveTo(hw * 0.5, h, hw * 0.85, h * 0.7);
  shape.quadraticCurveTo(hw, h * 0.4, hw * 0.9, 0);
  shape.lineTo(-hw * 0.9, 0);

  const extrudeSettings = {
    steps: 4,
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.12,
    bevelSize: w * 0.06,
    bevelSegments: 4,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateX(Math.PI / 2);
  if (arch === 'mandibular') geometry.rotateX(Math.PI);
  
  return geometry;
};

// Canine - pointed cusp
const createCanineGeometry = (w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry => {
  const shape = new THREE.Shape();
  const hw = w / 2;
  
  shape.moveTo(-hw * 0.65, 0);
  shape.quadraticCurveTo(-hw, h * 0.35, -hw * 0.55, h * 0.75);
  shape.quadraticCurveTo(-hw * 0.15, h * 1.1, 0, h * 1.2);
  shape.quadraticCurveTo(hw * 0.15, h * 1.1, hw * 0.55, h * 0.75);
  shape.quadraticCurveTo(hw, h * 0.35, hw * 0.65, 0);
  shape.lineTo(-hw * 0.65, 0);

  const extrudeSettings = {
    steps: 4,
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.15,
    bevelSize: w * 0.08,
    bevelSegments: 4,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateX(Math.PI / 2);
  if (arch === 'mandibular') geometry.rotateX(Math.PI);
  
  return geometry;
};

// Premolar - two cusps
const createPremolarGeometry = (w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry => {
  const shape = new THREE.Shape();
  const hw = w / 2;
  
  shape.moveTo(-hw * 0.8, 0);
  shape.quadraticCurveTo(-hw, h * 0.5, -hw * 0.45, h * 0.9);
  shape.quadraticCurveTo(-hw * 0.2, h * 1.0, 0, h * 0.78);
  shape.quadraticCurveTo(hw * 0.2, h * 1.0, hw * 0.45, h * 0.9);
  shape.quadraticCurveTo(hw, h * 0.5, hw * 0.8, 0);
  shape.lineTo(-hw * 0.8, 0);

  const extrudeSettings = {
    steps: 4,
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.12,
    bevelSize: w * 0.06,
    bevelSegments: 4,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateX(Math.PI / 2);
  if (arch === 'mandibular') geometry.rotateX(Math.PI);
  
  return geometry;
};

// Molar - multiple cusps, wider
const createMolarGeometry = (w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry => {
  // Rounded rectangle base
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hd = d / 2;
  const r = Math.min(hw, hd) * 0.25;
  
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const extrudeSettings = {
    steps: 4,
    depth: h,
    bevelEnabled: true,
    bevelThickness: h * 0.08,
    bevelSize: Math.min(w, d) * 0.05,
    bevelSegments: 3,
  };

  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  if (arch === 'mandibular') geometry.rotateX(Math.PI);
  
  return geometry;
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

interface ToothMeshProps {
  tooth: Tooth;
  isSelected: boolean;
  onSelect: (id: ToothNumber) => void;
  currentTool: ToolType;
}

const ToothMesh: React.FC<ToothMeshProps> = ({ tooth, isSelected, onSelect, currentTool }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  const geometry = useMemo(() => createToothShape(tooth.type, tooth.arch), [tooth.type, tooth.arch]);

  useFrame(() => {
    if (meshRef.current) {
      const targetScale = (hovered || isSelected) ? 1.04 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.12);
    }
  });

  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (currentTool === 'select') onSelect(tooth.id);
  }, [currentTool, onSelect, tooth.id]);

  if (tooth.isExtracted) return null;

  // Natural tooth colors
  const baseColor = '#FAF8F5';
  const selectedColor = '#3B82F6';
  const hoverColor = '#60A5FA';

  return (
    <mesh
      ref={meshRef}
      position={[tooth.position.x, tooth.position.y, tooth.position.z]}
      rotation={[tooth.rotation.x, tooth.rotation.y, tooth.rotation.z]}
      geometry={geometry}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
      castShadow
      receiveShadow
    >
      <meshStandardMaterial
        color={isSelected ? selectedColor : hovered ? hoverColor : baseColor}
        roughness={0.35}
        metalness={0.05}
        emissive={isSelected ? selectedColor : '#000000'}
        emissiveIntensity={isSelected ? 0.15 : 0}
      />
    </mesh>
  );
};

// Realistic gum mesh
interface GumMeshProps {
  arch: 'maxillary' | 'mandibular';
}

const GumMesh: React.FC<GumMeshProps> = ({ arch }) => {
  const geometry = useMemo(() => {
    const archWidth = arch === 'maxillary' ? 22 : 21;
    const archDepth = arch === 'maxillary' ? 16 : 15;
    
    const outerShape = new THREE.Shape();
    const innerShape = new THREE.Path();
    
    // Outer arch curve
    const outerPoints: [number, number][] = [];
    for (let i = 0; i <= 40; i++) {
      const t = (i - 20) / 20;
      const x = t * archWidth;
      const z = -Math.pow(Math.abs(t), 1.4) * archDepth + archDepth * 0.35;
      outerPoints.push([x, z]);
    }
    
    outerShape.moveTo(outerPoints[0][0], outerPoints[0][1]);
    outerPoints.forEach(([x, z]) => outerShape.lineTo(x, z));
    
    // Back curve
    for (let i = 40; i >= 0; i--) {
      const t = (i - 20) / 20;
      const x = t * (archWidth - 6);
      const z = -Math.pow(Math.abs(t), 1.4) * (archDepth - 4) + (archDepth - 4) * 0.35 - 2;
      outerShape.lineTo(x, z);
    }
    
    outerShape.closePath();

    const extrudeSettings = {
      steps: 1,
      depth: 2.5,
      bevelEnabled: true,
      bevelThickness: 0.8,
      bevelSize: 0.6,
      bevelSegments: 3,
    };

    const geo = new THREE.ExtrudeGeometry(outerShape, extrudeSettings);
    geo.center();
    geo.rotateX(-Math.PI / 2);
    
    return geo;
  }, [arch]);

  return (
    <mesh
      position={[0, arch === 'maxillary' ? 1.2 : -1.2, 0]}
      geometry={geometry}
      receiveShadow
    >
      <meshStandardMaterial
        color="#E8A0A0"
        roughness={0.7}
        metalness={0}
      />
    </mesh>
  );
};

// Archwire visualization
interface ArchwireProps {
  config: ArchwireConfig;
}

const Archwire: React.FC<ArchwireProps> = ({ config }) => {
  if (!config.isVisible) return null;
  
  const points = useMemo(() => {
    return config.controlPoints.map(cp => cp.position);
  }, [config.controlPoints]);
  
  const curve = useMemo(() => {
    if (points.length < 2) return null;
    return new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
  }, [points]);
  
  const curvePoints = useMemo(() => {
    if (!curve) return [];
    return curve.getPoints(80);
  }, [curve]);
  
  const material = ARCHWIRE_MATERIALS[config.material];
  const thickness = config.type === 'round' ? 0.08 : 0.12;

  if (curvePoints.length < 2) return null;

  return (
    <group>
      <Line
        points={curvePoints}
        color={material.color}
        lineWidth={3}
      />
      {/* Control points */}
      {config.controlPoints.filter(cp => cp.isEditable).map((cp) => (
        <mesh key={cp.id} position={cp.position}>
          <sphereGeometry args={[0.15, 12, 12]} />
          <meshStandardMaterial color="#3B82F6" emissive="#3B82F6" emissiveIntensity={0.3} />
        </mesh>
      ))}
    </group>
  );
};

interface DentalScene3DProps {
  teeth: Tooth[];
  selectedToothId: ToothNumber | null;
  onSelectTooth: (id: ToothNumber | null) => void;
  currentTool: ToolType;
  visibleArch: 'maxillary' | 'mandibular' | 'both';
  currentView: ViewAngle;
  archwires?: ArchwireConfig[];
}

const DentalScene3D: React.FC<DentalScene3DProps> = ({
  teeth,
  selectedToothId,
  onSelectTooth,
  currentTool,
  visibleArch,
  currentView,
  archwires = [],
}) => {
  const controlsRef = useRef<any>(null);

  const cameraPositions: Record<ViewAngle, [number, number, number]> = {
    front: [0, 5, 55],
    back: [0, 5, -55],
    left: [-55, 5, 0],
    right: [55, 5, 0],
    top: [0, 60, 0],
    bottom: [0, -60, 0],
  };

  const filteredTeeth = useMemo(() => {
    if (visibleArch === 'both') return teeth;
    return teeth.filter(t => t.arch === visibleArch);
  }, [teeth, visibleArch]);

  return (
    <Canvas
      className="w-full h-full"
      shadows
      onClick={(e) => {
        if (e.target === e.currentTarget) onSelectTooth(null);
      }}
    >
      <PerspectiveCamera 
        makeDefault 
        position={cameraPositions[currentView]} 
        fov={40}
      />
      
      <OrbitControls
        ref={controlsRef}
        enablePan
        enableZoom
        enableRotate
        minDistance={25}
        maxDistance={120}
        target={[0, 0, 0]}
        dampingFactor={0.08}
        enableDamping
      />

      {/* Lighting */}
      <ambientLight intensity={0.6} />
      <directionalLight 
        position={[15, 25, 15]} 
        intensity={1.2} 
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight position={[-15, 20, -15]} intensity={0.6} />
      <pointLight position={[0, -25, 0]} intensity={0.4} />
      <hemisphereLight intensity={0.4} groundColor="#E8A0A0" />

      <Environment preset="studio" />

      {/* Grid */}
      <Grid
        position={[0, -12, 0]}
        args={[80, 80]}
        cellSize={4}
        cellThickness={0.4}
        cellColor="#1E40AF"
        sectionSize={16}
        sectionThickness={0.8}
        sectionColor="#3B82F6"
        fadeDistance={100}
        fadeStrength={1}
        followCamera={false}
      />

      {/* Gums */}
      {(visibleArch === 'both' || visibleArch === 'maxillary') && (
        <GumMesh arch="maxillary" />
      )}
      {(visibleArch === 'both' || visibleArch === 'mandibular') && (
        <GumMesh arch="mandibular" />
      )}

      {/* Archwires */}
      {archwires.map((wire) => (
        <Archwire key={wire.id} config={wire} />
      ))}

      {/* Teeth */}
      {filteredTeeth.map((tooth) => (
        <ToothMesh
          key={tooth.id}
          tooth={tooth}
          isSelected={selectedToothId === tooth.id}
          onSelect={onSelectTooth}
          currentTool={currentTool}
        />
      ))}
    </Canvas>
  );
};

export default DentalScene3D;
