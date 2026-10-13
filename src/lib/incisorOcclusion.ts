import * as THREE from 'three';
import { dimensions } from './dentalAnatomy';
import type { Tooth, ToothNumber } from '@/types/dental';

export interface OcclusionOffset { vertical: number; horizontal: number }
export const ZERO_OCCLUSION: OcclusionOffset = { vertical: 0, horizontal: 0 };
export const MANDIBULAR_HINGE = new THREE.Vector3(0, 18, -62);

/** Labial midpoint of the generated incisal edge, not a patient landmark. */
export function incisalEdge(tooth: Tooth) {
  const [, h, d] = dimensions(tooth.type, tooth.arch);
  const z = d / 2 * (.76 + .27 * Math.sin(Math.PI * .85)) * .28;
  return new THREE.Vector3(0, tooth.arch === 'maxillary' ? -h : h, z)
    .applyEuler(new THREE.Euler(tooth.rotation.x, tooth.rotation.y, tooth.rotation.z))
    .add(new THREE.Vector3(tooth.position.x, tooth.position.y, tooth.position.z));
}

export function mandibularPoint(point: THREE.Vector3, offset: OcclusionOffset, opening = 0) {
  return point.clone().add(new THREE.Vector3(0, offset.vertical, offset.horizontal))
    .sub(MANDIBULAR_HINGE).applyAxisAngle(new THREE.Vector3(1, 0, 0), opening * Math.PI / 180)
    .add(MANDIBULAR_HINGE);
}

export function measureIncisorOcclusion(teeth: Tooth[], offset: OcclusionOffset, opening = 0) {
  return ([[8, 25], [9, 24]] as [ToothNumber, ToothNumber][]).flatMap(([upperId, lowerId]) => {
    const upperTooth = teeth.find(t => t.id === upperId && !t.isExtracted);
    const lowerTooth = teeth.find(t => t.id === lowerId && !t.isExtracted);
    if (!upperTooth || !lowerTooth) return [];
    const upper = incisalEdge(upperTooth);
    const lower = mandibularPoint(incisalEdge(lowerTooth), offset, opening);
    return [{ upperId, lowerId, upper, lower, overbite: lower.y - upper.y, overjet: upper.z - lower.z }];
  });
}

/** Target mean signed overlap at closed-jaw reference, retaining individual asymmetry. */
export function offsetForOverlap(teeth: Tooth[], offset: OcclusionOffset, axis: keyof OcclusionOffset, target: number) {
  const pairs = measureIncisorOcclusion(teeth, offset);
  if (!pairs.length || !Number.isFinite(target)) return offset;
  const current = pairs.reduce((sum, p) => sum + (axis === 'vertical' ? p.overbite : p.overjet), 0) / pairs.length;
  return { ...offset, [axis]: offset[axis] + (axis === 'vertical' ? 1 : -1) * (target - current) };
}