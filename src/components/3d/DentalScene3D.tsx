import React, { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame, ThreeEvent } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Environment } from '@react-three/drei';
import { Tooth, ToothNumber, ToolType, ViewAngle } from '@/types/dental';
import * as THREE from 'three';

interface ToothMeshProps {
  tooth: Tooth;
  isSelected: boolean;
  onSelect: (id: ToothNumber) => void;
  currentTool: ToolType;
}

const ToothMesh: React.FC<ToothMeshProps> = ({ tooth, isSelected, onSelect, currentTool }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);

  // Tooth geometry based on type
  const geometry = useMemo(() => {
    switch (tooth.type) {
      case 'centralIncisor':
      case 'lateralIncisor':
        return new THREE.BoxGeometry(4, 8, 3);
      case 'canine':
        return new THREE.ConeGeometry(2.5, 9, 4);
      case 'firstPremolar':
      case 'secondPremolar':
        return new THREE.BoxGeometry(4, 7, 4);
      case 'firstMolar':
      case 'secondMolar':
        return new THREE.BoxGeometry(6, 6, 5);
      case 'thirdMolar':
        return new THREE.BoxGeometry(5, 5, 5);
      default:
        return new THREE.BoxGeometry(4, 7, 4);
    }
  }, [tooth.type]);

  // Subtle hover animation
  useFrame((state) => {
    if (meshRef.current) {
      if (hovered || isSelected) {
        meshRef.current.scale.lerp(new THREE.Vector3(1.05, 1.05, 1.05), 0.1);
      } else {
        meshRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
      }
    }
  });

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    if (currentTool === 'select') {
      onSelect(tooth.id);
    }
  };

  if (tooth.isExtracted) return null;

  const baseColor = tooth.arch === 'maxillary' ? '#f5f5f0' : '#f0f0e8';
  const selectedColor = '#3b82f6';
  const hoveredColor = '#60a5fa';

  return (
    <mesh
      ref={meshRef}
      position={[tooth.position.x, tooth.position.y, tooth.position.z]}
      rotation={[tooth.rotation.x, tooth.rotation.y, tooth.rotation.z]}
      geometry={geometry}
      onClick={handleClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <meshStandardMaterial
        color={isSelected ? selectedColor : hovered ? hoveredColor : baseColor}
        roughness={0.3}
        metalness={0.1}
        emissive={isSelected ? selectedColor : '#000000'}
        emissiveIntensity={isSelected ? 0.2 : 0}
      />
    </mesh>
  );
};

interface GumMeshProps {
  arch: 'maxillary' | 'mandibular';
}

const GumMesh: React.FC<GumMeshProps> = ({ arch }) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    const points: [number, number][] = [];
    
    // Create arch shape
    for (let i = 0; i <= 32; i++) {
      const angle = ((i - 16) / 16) * Math.PI * 0.8;
      const radius = 28 + Math.sin(angle * 2) * 3;
      points.push([Math.sin(angle) * radius, -Math.cos(angle) * radius + 15]);
    }
    
    // Inner curve
    for (let i = 32; i >= 0; i--) {
      const angle = ((i - 16) / 16) * Math.PI * 0.8;
      const radius = 18 + Math.sin(angle * 2) * 2;
      points.push([Math.sin(angle) * radius, -Math.cos(angle) * radius + 15]);
    }
    
    s.moveTo(points[0][0], points[0][1]);
    points.forEach(([x, y]) => s.lineTo(x, y));
    s.closePath();
    
    return s;
  }, []);

  const extrudeSettings = {
    steps: 1,
    depth: 3,
    bevelEnabled: true,
    bevelThickness: 1,
    bevelSize: 1,
    bevelSegments: 3,
  };

  return (
    <mesh
      position={[0, arch === 'maxillary' ? 3 : -3, 0]}
      rotation={[arch === 'maxillary' ? -Math.PI / 2 : Math.PI / 2, 0, 0]}
    >
      <extrudeGeometry args={[shape, extrudeSettings]} />
      <meshStandardMaterial
        color="#e8a0a0"
        roughness={0.6}
        metalness={0}
      />
    </mesh>
  );
};

interface DentalScene3DProps {
  teeth: Tooth[];
  selectedToothId: ToothNumber | null;
  onSelectTooth: (id: ToothNumber | null) => void;
  currentTool: ToolType;
  visibleArch: 'maxillary' | 'mandibular' | 'both';
  currentView: ViewAngle;
}

const DentalScene3D: React.FC<DentalScene3DProps> = ({
  teeth,
  selectedToothId,
  onSelectTooth,
  currentTool,
  visibleArch,
  currentView,
}) => {
  const controlsRef = useRef<any>(null);

  const cameraPositions: Record<ViewAngle, [number, number, number]> = {
    front: [0, 0, 80],
    back: [0, 0, -80],
    left: [-80, 0, 0],
    right: [80, 0, 0],
    top: [0, 80, 0],
    bottom: [0, -80, 0],
  };

  const filteredTeeth = useMemo(() => {
    if (visibleArch === 'both') return teeth;
    return teeth.filter(t => t.arch === visibleArch);
  }, [teeth, visibleArch]);

  return (
    <Canvas
      className="w-full h-full"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onSelectTooth(null);
        }
      }}
    >
      <PerspectiveCamera 
        makeDefault 
        position={cameraPositions[currentView]} 
        fov={45}
      />
      
      <OrbitControls
        ref={controlsRef}
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={30}
        maxDistance={150}
        target={[0, 0, 15]}
      />

      {/* Lighting */}
      <ambientLight intensity={0.5} />
      <directionalLight position={[10, 20, 10]} intensity={1} castShadow />
      <directionalLight position={[-10, 20, -10]} intensity={0.5} />
      <pointLight position={[0, -20, 0]} intensity={0.3} />

      {/* Environment */}
      <Environment preset="studio" />

      {/* Grid */}
      <Grid
        position={[0, -15, 15]}
        args={[100, 100]}
        cellSize={5}
        cellThickness={0.5}
        cellColor="#1e40af"
        sectionSize={20}
        sectionThickness={1}
        sectionColor="#3b82f6"
        fadeDistance={150}
        fadeStrength={1}
        followCamera={false}
      />

      {/* Gum meshes */}
      {(visibleArch === 'both' || visibleArch === 'maxillary') && (
        <GumMesh arch="maxillary" />
      )}
      {(visibleArch === 'both' || visibleArch === 'mandibular') && (
        <GumMesh arch="mandibular" />
      )}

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
