/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { toothPlacement } from './dentalAnatomy';
import { measureIncisorOcclusion, offsetForOverlap, ZERO_OCCLUSION } from './incisorOcclusion';
import type { Tooth, ToothNumber } from '@/types/dental';
const teeth: Tooth[] = ([8, 9, 24, 25] as ToothNumber[]).map(id => {
  const arch = id < 17 ? 'maxillary' : 'mandibular';
  return { id, arch, type: 'centralIncisor', ...toothPlacement(id, arch), isExtracted: false, attachments: [] };
});
describe('signed incisor overlap on the model', () => {
  test('vertical target sets the measured overlap in millimetres', () => {
    const offset = offsetForOverlap(teeth, ZERO_OCCLUSION, 'vertical', 3);
    expect(measureIncisorOcclusion(teeth, offset)[0].overbite).toBeCloseTo(3, 6);
    expect(measureIncisorOcclusion(teeth, offset)[0].overjet).toBeCloseTo(measureIncisorOcclusion(teeth, ZERO_OCCLUSION)[0].overjet, 6);
  });
  test('horizontal target supports negative overlap without changing vertical', () => {
    const offset = offsetForOverlap(teeth, ZERO_OCCLUSION, 'horizontal', -1);
    expect(measureIncisorOcclusion(teeth, offset)[0].overjet).toBeCloseTo(-1, 6);
    expect(measureIncisorOcclusion(teeth, offset)[0].overbite).toBeCloseTo(measureIncisorOcclusion(teeth, ZERO_OCCLUSION)[0].overbite, 6);
  });
  test('measurements follow individual tooth movement and rotation', () => {
    const moved = teeth.map(t => t.id === 8 ? { ...t, position: { ...t.position, z: t.position.z + 2 }, rotation: { ...t.rotation, x: .2 } } : t);
    expect(measureIncisorOcclusion(moved, ZERO_OCCLUSION)[0].overjet).not.toBeCloseTo(measureIncisorOcclusion(teeth, ZERO_OCCLUSION)[0].overjet, 4);
  });
  test('extracted reference teeth are excluded', () => {
    expect(measureIncisorOcclusion(teeth.map(t => ({ ...t, isExtracted: true })), ZERO_OCCLUSION)).toEqual([]);
  });
  test('opening the jaw decreases vertical overlap', () => {
    expect(measureIncisorOcclusion(teeth, ZERO_OCCLUSION, 10)[0].overbite).toBeLessThan(measureIncisorOcclusion(teeth, ZERO_OCCLUSION)[0].overbite);
  });
});