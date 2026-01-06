import * as THREE from 'three';
import { ToothType, ArchType } from '@/types/dental';

// Realistic tooth dimensions based on dental anatomy (in mm, scaled for 3D)
const TOOTH_ANATOMY: Record<ToothType, {
  crownWidth: number;
  crownHeight: number;
  crownDepth: number;
  rootLength: number;
  rootCount: number;
}> = {
  centralIncisor: { crownWidth: 8.5, crownHeight: 10.5, crownDepth: 7, rootLength: 13, rootCount: 1 },
  lateralIncisor: { crownWidth: 6.5, crownHeight: 9, crownDepth: 6, rootLength: 13, rootCount: 1 },
  canine: { crownWidth: 7.5, crownHeight: 10, crownDepth: 8, rootLength: 17, rootCount: 1 },
  firstPremolar: { crownWidth: 7, crownHeight: 8.5, crownDepth: 9, rootLength: 14, rootCount: 2 },
  secondPremolar: { crownWidth: 7, crownHeight: 8, crownDepth: 9, rootLength: 14, rootCount: 1 },
  firstMolar: { crownWidth: 10, crownHeight: 7.5, crownDepth: 11, rootLength: 12, rootCount: 3 },
  secondMolar: { crownWidth: 9, crownHeight: 7, crownDepth: 10, rootLength: 11, rootCount: 3 },
  thirdMolar: { crownWidth: 8.5, crownHeight: 6.5, crownDepth: 9, rootLength: 10, rootCount: 3 },
};

const SCALE_FACTOR = 0.35;

export function createRealisticToothGeometry(type: ToothType, arch: ArchType): THREE.BufferGeometry {
  const anatomy = TOOTH_ANATOMY[type];
  const scale = SCALE_FACTOR;
  
  const w = anatomy.crownWidth * scale;
  const h = anatomy.crownHeight * scale;
  const d = anatomy.crownDepth * scale;
  
  const geometry = new THREE.BufferGeometry();
  const vertices: number[] = [];
  const indices: number[] = [];
  const normals: number[] = [];
  
  // Create crown based on tooth type
  switch (type) {
    case 'centralIncisor':
    case 'lateralIncisor':
      return createIncisorCrown(w, h, d, arch);
    case 'canine':
      return createCanineCrown(w, h, d, arch);
    case 'firstPremolar':
    case 'secondPremolar':
      return createPremolarCrown(w, h, d, arch);
    case 'firstMolar':
    case 'secondMolar':
    case 'thirdMolar':
      return createMolarCrown(w, h, d, arch, type);
    default:
      return new THREE.BoxGeometry(w, h, d);
  }
}

function createIncisorCrown(w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry {
  // Realistic incisor shape - flat with rounded edges
  const shape = new THREE.Shape();
  const halfW = w / 2;
  const halfD = d / 2;
  
  // Front face profile (labial)
  shape.moveTo(-halfW * 0.9, 0);
  shape.quadraticCurveTo(-halfW, h * 0.3, -halfW * 0.95, h * 0.6);
  shape.quadraticCurveTo(-halfW * 0.8, h, 0, h * 1.05);
  shape.quadraticCurveTo(halfW * 0.8, h, halfW * 0.95, h * 0.6);
  shape.quadraticCurveTo(halfW, h * 0.3, halfW * 0.9, 0);
  shape.lineTo(-halfW * 0.9, 0);
  
  const extrudeSettings = {
    steps: 8,
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.15,
    bevelSize: w * 0.08,
    bevelSegments: 6,
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateX(Math.PI / 2);
  
  if (arch === 'mandibular') {
    geometry.rotateX(Math.PI);
  }
  
  return geometry;
}

function createCanineCrown(w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry {
  // Canine with pointed cusp
  const shape = new THREE.Shape();
  const halfW = w / 2;
  
  shape.moveTo(-halfW * 0.7, 0);
  shape.quadraticCurveTo(-halfW, h * 0.3, -halfW * 0.6, h * 0.7);
  shape.quadraticCurveTo(-halfW * 0.2, h * 1.1, 0, h * 1.2); // Pointed cusp
  shape.quadraticCurveTo(halfW * 0.2, h * 1.1, halfW * 0.6, h * 0.7);
  shape.quadraticCurveTo(halfW, h * 0.3, halfW * 0.7, 0);
  shape.lineTo(-halfW * 0.7, 0);
  
  const extrudeSettings = {
    steps: 8,
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.2,
    bevelSize: w * 0.1,
    bevelSegments: 6,
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateX(Math.PI / 2);
  
  if (arch === 'mandibular') {
    geometry.rotateX(Math.PI);
  }
  
  return geometry;
}

function createPremolarCrown(w: number, h: number, d: number, arch: ArchType): THREE.BufferGeometry {
  // Premolar with two cusps
  const shape = new THREE.Shape();
  const halfW = w / 2;
  
  shape.moveTo(-halfW * 0.8, 0);
  shape.quadraticCurveTo(-halfW, h * 0.4, -halfW * 0.5, h * 0.85);
  shape.quadraticCurveTo(-halfW * 0.25, h * 1.0, 0, h * 0.75); // Valley between cusps
  shape.quadraticCurveTo(halfW * 0.25, h * 1.0, halfW * 0.5, h * 0.85);
  shape.quadraticCurveTo(halfW, h * 0.4, halfW * 0.8, 0);
  shape.lineTo(-halfW * 0.8, 0);
  
  const extrudeSettings = {
    steps: 8,
    depth: d,
    bevelEnabled: true,
    bevelThickness: d * 0.15,
    bevelSize: w * 0.08,
    bevelSegments: 5,
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  geometry.rotateX(Math.PI / 2);
  
  if (arch === 'mandibular') {
    geometry.rotateX(Math.PI);
  }
  
  return geometry;
}

function createMolarCrown(w: number, h: number, d: number, arch: ArchType, type: ToothType): THREE.BufferGeometry {
  // Molar with multiple cusps - using combined geometries
  const group = new THREE.BufferGeometry();
  
  // Base occlusal shape
  const shape = new THREE.Shape();
  const halfW = w / 2;
  const halfD = d / 2;
  
  // Rounded rectangle base
  const radius = Math.min(halfW, halfD) * 0.3;
  shape.moveTo(-halfW + radius, -halfD);
  shape.lineTo(halfW - radius, -halfD);
  shape.quadraticCurveTo(halfW, -halfD, halfW, -halfD + radius);
  shape.lineTo(halfW, halfD - radius);
  shape.quadraticCurveTo(halfW, halfD, halfW - radius, halfD);
  shape.lineTo(-halfW + radius, halfD);
  shape.quadraticCurveTo(-halfW, halfD, -halfW, halfD - radius);
  shape.lineTo(-halfW, -halfD + radius);
  shape.quadraticCurveTo(-halfW, -halfD, -halfW + radius, -halfD);
  
  const extrudeSettings = {
    steps: 6,
    depth: h,
    bevelEnabled: true,
    bevelThickness: h * 0.1,
    bevelSize: Math.min(w, d) * 0.08,
    bevelSegments: 4,
  };
  
  const geometry = new THREE.ExtrudeGeometry(shape, extrudeSettings);
  geometry.center();
  
  // Add cusps as spheres
  const cuspPositions = [
    [-halfW * 0.5, h * 0.4, -halfD * 0.5],
    [halfW * 0.5, h * 0.4, -halfD * 0.5],
    [-halfW * 0.5, h * 0.4, halfD * 0.5],
    [halfW * 0.5, h * 0.4, halfD * 0.5],
  ];
  
  if (type === 'firstMolar') {
    cuspPositions.push([0, h * 0.3, 0]); // Fifth cusp for first molar
  }
  
  const cuspRadius = Math.min(w, d) * 0.18;
  const mergedGeometries: THREE.BufferGeometry[] = [geometry];
  
  cuspPositions.forEach(([x, y, z]) => {
    const cusp = new THREE.SphereGeometry(cuspRadius, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.6);
    cusp.translate(x, y, z);
    mergedGeometries.push(cusp);
  });
  
  // Rotate for correct orientation
  geometry.rotateX(-Math.PI / 2);
  
  if (arch === 'mandibular') {
    geometry.rotateX(Math.PI);
  }
  
  return geometry;
}

// Create root geometry
export function createRootGeometry(type: ToothType, arch: ArchType): THREE.BufferGeometry {
  const anatomy = TOOTH_ANATOMY[type];
  const scale = SCALE_FACTOR;
  const rootLength = anatomy.rootLength * scale;
  
  if (anatomy.rootCount === 1) {
    // Single root - tapered cylinder
    const geometry = new THREE.CylinderGeometry(
      anatomy.crownWidth * scale * 0.2, // top radius
      anatomy.crownWidth * scale * 0.05, // bottom radius
      rootLength,
      12,
      6
    );
    
    if (arch === 'maxillary') {
      geometry.translate(0, -rootLength / 2, 0);
    } else {
      geometry.translate(0, rootLength / 2, 0);
    }
    
    return geometry;
  } else {
    // Multiple roots - create combined geometry
    const roots: THREE.BufferGeometry[] = [];
    const spread = anatomy.crownWidth * scale * 0.15;
    
    for (let i = 0; i < anatomy.rootCount; i++) {
      const angle = (i / anatomy.rootCount) * Math.PI * 2;
      const x = Math.cos(angle) * spread;
      const z = Math.sin(angle) * spread;
      
      const root = new THREE.CylinderGeometry(
        anatomy.crownWidth * scale * 0.12,
        anatomy.crownWidth * scale * 0.03,
        rootLength * (0.8 + Math.random() * 0.2),
        8,
        4
      );
      
      if (arch === 'maxillary') {
        root.translate(x, -rootLength / 2, z);
      } else {
        root.translate(x, rootLength / 2, z);
      }
      
      roots.push(root);
    }
    
    return roots[0]; // Return first root for now
  }
}

// Calculate realistic tooth positions on dental arch
export function calculateToothPosition(
  toothNumber: number, 
  arch: ArchType,
  type: ToothType
): { position: { x: number; y: number; z: number }; rotation: { x: number; y: number; z: number } } {
  // Dental arch follows a catenary curve (approximately parabolic)
  // Using anatomical measurements for natural arch form
  
  const archWidth = arch === 'maxillary' ? 54 : 50; // mm
  const archDepth = arch === 'maxillary' ? 38 : 36; // mm
  const scale = SCALE_FACTOR;
  
  let index: number;
  let isRightSide: boolean;
  
  if (arch === 'maxillary') {
    // Teeth 1-16: 1 is right third molar, 8 is right central, 9 is left central, 16 is left third molar
    index = toothNumber <= 8 ? 8 - toothNumber : toothNumber - 9;
    isRightSide = toothNumber <= 8;
  } else {
    // Teeth 17-32: 17 is left third molar, 24 is left central, 25 is right central, 32 is right third molar
    index = toothNumber <= 24 ? 24 - toothNumber : toothNumber - 25;
    isRightSide = toothNumber >= 25;
  }
  
  // Natural arch form parameters
  const t = index / 7; // 0 to 1 from central incisor to third molar
  
  // X position (lateral) - follows arch curve
  const xOffset = Math.pow(t, 0.7) * (archWidth / 2) * scale;
  const x = isRightSide ? xOffset : -xOffset;
  
  // Z position (anterior-posterior) - parabolic arch form
  const z = -(Math.pow(t, 1.2) * archDepth * scale) + (archDepth * scale * 0.7);
  
  // Y position (vertical)
  const y = arch === 'maxillary' ? 4 : -4;
  
  // Rotation - teeth angle towards the center
  const baseAngle = isRightSide ? t * 0.4 : -t * 0.4;
  const yRotation = baseAngle + (isRightSide ? Math.PI / 2 : -Math.PI / 2);
  
  // Additional tipping for posterior teeth
  const xRotation = arch === 'mandibular' ? 0.05 * t : -0.05 * t;
  
  return {
    position: { x, y, z },
    rotation: { x: xRotation, y: yRotation, z: 0 }
  };
}
