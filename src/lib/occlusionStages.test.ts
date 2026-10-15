/// <reference types="bun" />
import { describe, expect, test } from 'bun:test';
import { toothPlacement } from './dentalAnatomy';
import { offsetForOverlap, ZERO_OCCLUSION } from './incisorOcclusion';
import { buildOcclusionCsv, compareStages } from './occlusionStages';
import type { Tooth, ToothNumber, TreatmentStage } from '@/types/dental';
const teeth: Tooth[] = ([8, 9, 24, 25] as ToothNumber[]).map(id => {
  const arch = id < 17 ? 'maxillary' : 'mandibular';
  return { id, arch, type: 'centralIncisor', ...toothPlacement(id, arch), isExtracted: false, attachments: [] };
});
const stage = (order: number, overbite: number): TreatmentStage => ({ id: `s${order}`, name: `S,${order}`, order, teeth,
  occlusionOffset: offsetForOverlap(teeth, ZERO_OCCLUSION, 'vertical', overbite), timestamp: 0, notes: '' });

describe('occlusion stage export and comparison', () => {
  test('CSV has current rows plus one row per pair per stage', () => {
    const lines = buildOcclusionCsv({ teeth, offset: ZERO_OCCLUSION, opening: 0 }, [stage(0, 2), stage(1, 4)]).split('\n');
    expect(lines.length).toBe(1 + 2 + 4);
    expect(lines[3]).toContain('"S,0"');
    expect(lines[3].split(',')[8]).toBe('2.000');
  });
  test('comparison reports the change in overbite between stages', () => {
    const [pair] = compareStages(stage(0, 2), stage(1, 4.5));
    expect(pair.dOverbite).toBeCloseTo(2.5, 6);
    expect(pair.dOverjet).toBeCloseTo(0, 6);
  });
});
