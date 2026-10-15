import { measureIncisorOcclusion, ZERO_OCCLUSION, type OcclusionOffset } from './incisorOcclusion';
import type { Tooth, TreatmentStage } from '@/types/dental';

export type OcclusionRow = ReturnType<typeof measureIncisorOcclusion>[number];

/** Closed-jaw reference measurement of a saved stage. */
export const measureStage = (stage: TreatmentStage) =>
  measureIncisorOcclusion(stage.teeth, stage.occlusionOffset ?? ZERO_OCCLUSION);

const cell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const mm = (n: number) => n.toFixed(3);

/** One row per incisor pair per stage; jaw opening only applies to the live "current" rows. */
export function buildOcclusionCsv(current: { teeth: Tooth[]; offset: OcclusionOffset; opening: number }, stages: TreatmentStage[]) {
  const header = ['source', 'stage_order', 'stage_name', 'timestamp_iso', 'jaw_opening_deg', 'upper_tooth', 'lower_tooth',
    'overbite_mm', 'overjet_mm', 'mandible_offset_vertical_mm', 'mandible_offset_horizontal_mm',
    'upper_x', 'upper_y', 'upper_z', 'lower_x', 'lower_y', 'lower_z'];
  const rows: (string | number)[][] = [];
  const push = (source: string, order: number | '', name: string, time: string, opening: number, offset: OcclusionOffset, pairs: OcclusionRow[]) =>
    pairs.forEach(p => rows.push([source, order, name, time, opening, p.upperId, p.lowerId, mm(p.overbite), mm(p.overjet),
      mm(offset.vertical), mm(offset.horizontal), mm(p.upper.x), mm(p.upper.y), mm(p.upper.z), mm(p.lower.x), mm(p.lower.y), mm(p.lower.z)]));
  push('current', '', 'current', new Date().toISOString(), current.opening, current.offset,
    measureIncisorOcclusion(current.teeth, current.offset, current.opening));
  stages.forEach(s => push('stage', s.order, s.name, new Date(s.timestamp).toISOString(), 0, s.occlusionOffset ?? ZERO_OCCLUSION, measureStage(s)));
  return '\uFEFF' + [header, ...rows].map(r => r.map(cell).join(',')).join('\n');
}

export function compareStages(a: TreatmentStage, b: TreatmentStage) {
  const before = measureStage(a), after = measureStage(b);
  return after.flatMap(q => {
    const p = before.find(x => x.upperId === q.upperId);
    return p ? [{ upperId: q.upperId, lowerId: q.lowerId, before: p, after: q,
      dOverbite: q.overbite - p.overbite, dOverjet: q.overjet - p.overjet }] : [];
  });
}
export type StageComparison = ReturnType<typeof compareStages>;
