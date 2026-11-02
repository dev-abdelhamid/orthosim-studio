import { Download, GitCompare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { buildOcclusionCsv, buildOcclusionDiffCsv, compareStages } from '@/lib/occlusionStages';
import type { OcclusionOffset } from '@/lib/incisorOcclusion';
import type { Tooth, TreatmentPlan } from '@/types/dental';

interface Props {
  teeth: Tooth[]; offset: OcclusionOffset; opening: number; plan: TreatmentPlan | null;
  pair: [number, number]; onPair: (p: [number, number]) => void;
  highlight: boolean; onHighlight: (v: boolean) => void;
}
const signed = (n: number) => `${n >= 0 ? '+' : ''}${n.toFixed(2)}`;

export function StageComparisonPanel({ teeth, offset, opening, plan, pair, onPair, highlight, onHighlight }: Props) {
  const stages = plan?.stages ?? [];
  const [ia, ib] = pair;
  const valid = stages[ia] && stages[ib];
  const rows = valid ? compareStages(stages[ia], stages[ib]) : [];
  const download = (content: string, name: string) => {
    const url = URL.createObjectURL(new Blob([content], { type: 'text/csv;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };
  const exportCsv = () => download(buildOcclusionCsv({ teeth, offset, opening }, stages),
    `occlusion-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`);
  const exportDiff = () => { if (valid) download(buildOcclusionDiffCsv({ teeth, offset }, stages[ia], stages[ib]),
    `occlusion-diff-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`); };
  const picker = (value: number, set: (v: number) => void, label: string) => (
    <Select dir="rtl" value={String(value)} onValueChange={v => set(Number(v))}>
      <SelectTrigger aria-label={label} className="h-8 text-xs"><SelectValue placeholder={label} /></SelectTrigger>
      <SelectContent>{stages.map((s, i) => <SelectItem key={s.id} value={String(i)}>{s.name}</SelectItem>)}</SelectContent>
    </Select>
  );
  return <section dir="rtl" aria-label="مقارنة المراحل" className="space-y-3 border-b border-border pb-4">
    <div className="flex items-center justify-between gap-2">
      <h2 className="text-sm font-semibold text-foreground flex items-center gap-1"><GitCompare size={15} />مقارنة المراحل</h2>
      <div className="flex gap-1">
        <Button variant="outline" size="sm" className="h-8 text-xs" onClick={exportCsv}><Download size={14} className="me-1" />تصدير CSV</Button>
        <Button variant="outline" size="sm" className="h-8 text-xs" disabled={!valid}
          onClick={exportDiff} title="قراءات حالية وفروق المرحلتين المحددتين">
          <Download size={14} className="me-1" />تصدير الفروق
        </Button>
      </div>
    </div>
    {stages.length < 2 ? <p className="text-xs text-muted-foreground">احفظ مرحلتين على الأقل للمقارنة. التصدير يشمل القياس الحالي وكل المراحل المحفوظة، وتصدير الفروق يغطي المرحلتين المحددتين.</p> : <>
      <div className="grid grid-cols-2 gap-2">
        {picker(ia, v => onPair([v, ib]), 'المرحلة الأولى')}
        {picker(ib, v => onPair([ia, v]), 'المرحلة الثانية')}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs text-foreground">
          <thead><tr className="border-b border-border"><th className="text-start py-1">القواطع</th><th>عمودي أ←ب</th><th>Δ</th><th>أفقي أ←ب</th><th>Δ</th></tr></thead>
          <tbody>{rows.map(r => <tr key={r.upperId}>
            <td className="py-1" dir="ltr">{r.upperId}/{r.lowerId}</td>
            <td className="text-center tabular-nums" dir="ltr">{r.before.overbite.toFixed(2)}→{r.after.overbite.toFixed(2)}</td>
            <td className="text-center tabular-nums font-semibold text-primary" dir="ltr">{signed(r.dOverbite)}</td>
            <td className="text-center tabular-nums" dir="ltr">{r.before.overjet.toFixed(2)}→{r.after.overjet.toFixed(2)}</td>
            <td className="text-center tabular-nums font-semibold text-primary" dir="ltr">{signed(r.dOverjet)}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <label className="flex items-center justify-between gap-2 text-xs text-foreground">إبراز التغيير على النموذج
        <Switch checked={highlight} onCheckedChange={onHighlight} aria-label="إبراز تغييرات المقارنة" /></label>
      <p className="text-[11px] text-muted-foreground">القياس بالفك مغلقًا (مم). على النموذج: النقاط الباهتة = المرحلة أ، الصلبة والأسهم = المرحلة ب.</p>
    </>}
  </section>;
}
