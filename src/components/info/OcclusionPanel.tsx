import { RotateCcw, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { measureIncisorOcclusion, type OcclusionOffset } from '@/lib/incisorOcclusion';
import type { Tooth } from '@/types/dental';

interface Props {
  teeth: Tooth[]; offset: OcclusionOffset; opening: number; showMeasurements: boolean;
  onShowMeasurements: (show: boolean) => void;
  onChange: (axis: keyof OcclusionOffset, target: number) => void;
  onReset: () => void; onSideView: () => void;
}
export function OcclusionPanel({ teeth, offset, opening, showMeasurements, onShowMeasurements, onChange, onReset, onSideView }: Props) {
  const reference = measureIncisorOcclusion(teeth, offset);
  const measured = measureIncisorOcclusion(teeth, offset, opening);
  const mean = (axis: 'overbite' | 'overjet') => reference.reduce((s, p) => s + p[axis], 0) / reference.length;
  return <section dir="rtl" aria-label="إطباق القواطع" className="space-y-3 border-b border-border pb-4">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold text-foreground">إطباق القواطع</h2>
      <div className="flex gap-1">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onSideView} title="عرض جانبي للقياس" aria-label="عرض جانبي للقياس"><ScanLine size={16} /></Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onReset} title="إعادة ضبط الإطباق" aria-label="إعادة ضبط الإطباق"><RotateCcw size={16} /></Button>
      </div>
    </div>
    {([['vertical', 'overbite', 'التراكب العمودي'], ['horizontal', 'overjet', 'التراكب الأفقي']] as const).map(([axis, key, label]) => {
      const value = reference.length ? mean(key) : 0;
      return <div key={axis} className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={`overlap-${axis}`} className="text-xs text-foreground">{label} <span className="text-muted-foreground">(مم)</span></label>
          <Input id={`overlap-${axis}`} aria-label={label} type="number" dir="ltr" step="0.1" className="h-8 w-20 text-center" disabled={!reference.length}
            value={Number(value.toFixed(2))} onChange={e => { if (e.target.value !== '' && Number.isFinite(e.target.valueAsNumber)) onChange(axis, e.target.valueAsNumber); }} />
        </div>
        <Slider dir="rtl" aria-label={`ضبط ${label}`} min={Math.min(-5, value)} max={Math.max(10, value)} step={.1} value={[value]} disabled={!reference.length} onValueChange={([v]) => onChange(axis, v)} />
      </div>;
    })}
    <label className="flex items-center justify-between gap-2 text-xs text-foreground">خطوط القياس على النموذج<Switch checked={showMeasurements} onCheckedChange={onShowMeasurements} aria-label="خطوط قياس التراكب" /></label>
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-foreground"><caption className="text-start text-muted-foreground pb-1">القياس الحالي · مم{opening > 0 ? ' · الفك مفتوح' : ''}</caption>
        <thead><tr className="border-b border-border"><th className="text-start py-1">القواطع</th><th>عمودي</th><th>أفقي</th></tr></thead>
        <tbody>{measured.map(p => <tr key={p.upperId}><td className="py-1" dir="ltr">{p.upperId} / {p.lowerId}</td><td className="text-center tabular-nums" dir="ltr">{p.overbite.toFixed(2)}</td><td className="text-center tabular-nums" dir="ltr">{p.overjet.toFixed(2)}</td></tr>)}</tbody>
      </table>
    </div>
    {!reference.length && <p className="text-xs text-destructive">لا يتوفر زوج قواطع مركزي للقياس.</p>}
    <p className="text-[11px] text-muted-foreground">مرجع الضبط: الفك مغلق؛ متوسط الأزواج المتاحة. موجب = تراكب، سالب = عضة مفتوحة أو معكوسة. القياس عند منتصف الحافة القاطعة الشفوية التقريبية؛ الضبط يزيح الفك السفلي كاملًا، وليس تحليل تماس سريريًا.</p>
  </section>;
}