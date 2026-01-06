import { Vector3 } from 'three';

export type ArchwireMaterial = 'niti' | 'ss' | 'tma' | 'esthetic';
export type ArchwireSize = '0.012' | '0.014' | '0.016' | '0.018' | '0.020' | '0.016x0.022' | '0.017x0.025' | '0.019x0.025';
export type ArchwireType = 'round' | 'rectangular';

export interface ArchwireControlPoint {
  id: string;
  position: Vector3;
  index: number;
  isEditable: boolean;
}

export interface ArchwireConfig {
  id: string;
  arch: 'maxillary' | 'mandibular';
  material: ArchwireMaterial;
  size: ArchwireSize;
  type: ArchwireType;
  controlPoints: ArchwireControlPoint[];
  isVisible: boolean;
  color: string;
}

export const ARCHWIRE_MATERIALS: Record<ArchwireMaterial, {
  name: string;
  nameAr: string;
  color: string;
  stiffness: number;
}> = {
  niti: {
    name: 'Nickel Titanium (NiTi)',
    nameAr: 'نيكل تيتانيوم',
    color: '#8B8B8B',
    stiffness: 0.3,
  },
  ss: {
    name: 'Stainless Steel',
    nameAr: 'فولاذ مقاوم للصدأ',
    color: '#C0C0C0',
    stiffness: 1.0,
  },
  tma: {
    name: 'TMA (Beta Titanium)',
    nameAr: 'تيتانيوم بيتا',
    color: '#A0A0B0',
    stiffness: 0.5,
  },
  esthetic: {
    name: 'Esthetic (Coated)',
    nameAr: 'جمالي (مطلي)',
    color: '#F5F5F0',
    stiffness: 0.4,
  },
};

export const ARCHWIRE_SIZES: Record<ArchwireSize, {
  label: string;
  type: ArchwireType;
  diameter: number;
  width?: number;
  height?: number;
}> = {
  '0.012': { label: '0.012"', type: 'round', diameter: 0.012 * 25.4 },
  '0.014': { label: '0.014"', type: 'round', diameter: 0.014 * 25.4 },
  '0.016': { label: '0.016"', type: 'round', diameter: 0.016 * 25.4 },
  '0.018': { label: '0.018"', type: 'round', diameter: 0.018 * 25.4 },
  '0.020': { label: '0.020"', type: 'round', diameter: 0.020 * 25.4 },
  '0.016x0.022': { label: '0.016" x 0.022"', type: 'rectangular', diameter: 0, width: 0.016 * 25.4, height: 0.022 * 25.4 },
  '0.017x0.025': { label: '0.017" x 0.025"', type: 'rectangular', diameter: 0, width: 0.017 * 25.4, height: 0.025 * 25.4 },
  '0.019x0.025': { label: '0.019" x 0.025"', type: 'rectangular', diameter: 0, width: 0.019 * 25.4, height: 0.025 * 25.4 },
};

// Generate default arch control points
export function generateArchControlPoints(arch: 'maxillary' | 'mandibular'): ArchwireControlPoint[] {
  const points: ArchwireControlPoint[] = [];
  const archWidth = arch === 'maxillary' ? 18 : 17;
  const archDepth = arch === 'maxillary' ? 12 : 11;
  const y = arch === 'maxillary' ? 2 : -2;
  
  // Generate points along the arch curve
  for (let i = 0; i <= 16; i++) {
    const t = (i - 8) / 8; // -1 to 1
    const x = t * archWidth;
    const z = -Math.pow(Math.abs(t), 1.8) * archDepth + archDepth * 0.3;
    
    points.push({
      id: `point-${arch}-${i}`,
      position: new Vector3(x, y, z),
      index: i,
      isEditable: i % 2 === 0, // Every other point is editable
    });
  }
  
  return points;
}
