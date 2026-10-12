import { labialAnchor, toothPlacement, BRACKET_SLOT_DEPTH } from '@/lib/dentalAnatomy';
import type { ToothType } from '@/types/dental';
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

// Default passive wire runs through the bracket slots of teeth 2-15 / 18-31 (third molars excluded).
export function generateArchControlPoints(arch: 'maxillary' | 'mandibular'): ArchwireControlPoint[] {
  const order: ToothType[] = ['secondMolar', 'firstMolar', 'secondPremolar', 'firstPremolar', 'canine', 'lateralIncisor', 'centralIncisor'];
  const nums = arch === 'maxillary' ? [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] : [31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18];
  return nums.map((num, i) => {
    const type = order[i < 7 ? i : 13 - i];
    const { position, rotation } = toothPlacement(num, arch);
    const anchor = labialAnchor(type, arch);
    const out = anchor.z + BRACKET_SLOT_DEPTH;
    return {
      id: `point-${arch}-${i}`,
      position: new Vector3(position.x + Math.sin(rotation.y) * out, position.y + anchor.y, position.z + Math.cos(rotation.y) * out),
      index: i,
      isEditable: true,
    };
  });
}
