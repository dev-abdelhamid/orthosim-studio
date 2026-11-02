import { useState } from 'react';
import { Loader2, Sparkles, Target } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { measureIncisorOcclusion, type OcclusionOffset } from '@/lib/incisorOcclusion';
import type { Tooth } from '@/types/dental';

export interface AdvisorScenario {
  title: string;
  axis: 'vertical' | 'horizontal';
  target_mm: number;
  rationale: string;
  test_procedure: string;
  risks: string;
}

interface Props {
  teeth: Tooth[]; offset: OcclusionOffset;
  onApply: (axis: 'vertical' | 'horizontal', target: number) => void;
}

const axisLabel = { vertical: 'التراكب العمودي', horizontal: 'التراكب الأفقي' } as const;

export function ScenarioAdvisorPanel({ teeth, offset, onApply }: Props) {
  const [goals, setGoals] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scenarios, setScenarios] = useState<AdvisorScenario[]>([]);

  const suggest = async () => {
    const reference = measureIncisorOcclusion(teeth, offset);
    if (!reference.length) { setError('لا يتوفر زوج قواطع مركزي للقياس.'); return; }
    setLoading(true); setError(null); setScenarios([]);
    try {
      const { data, error: fnError } = await (await import('@/integrations/supabase/client')).supabase
        .functions.invoke('scenario-advisor', {
          body: {
            goals,
            measurements: {
              overbite: reference.reduce((s, p) => s + p.overbite, 0) / reference.length,
              overjet: reference.reduce((s, p) => s + p.overjet, 0) / reference.length,
              pairs: reference.map(p => ({ upperId: p.upperId, lowerId: p.lowerId, overbite: p.overbite, overjet: p.overjet })),
            },
          },
        });
      if (fnError) throw typeof fnError === 'object' && fnError !== null && 'message' in fnError ? fnError.message : fnError;
      setScenarios((data as { scenarios?: AdvisorScenario[] })?.scenarios ?? []);
    } catch {
      setError('تعذر الحصول على اقتراحات الآن. تحقق من الاتصال وأعد المحاولة.');
    } finally {
      setLoading(false);
    }
  };

  return <section dir="rtl" aria-label="سيناريوهات التجربة المقترحة" className="space-y-3 border-b border-border pb-4">
    <h2 className="text-sm font-semibold text-foreground flex items-center gap-1"><Sparkles size={15} />سيناريوهات التجربة المقترحة</h2>
    <div className="space-y-1">
      <label htmlFor="research-goals" className="text-xs text-foreground">أهداف التجربة البحثية</label>
      <Textarea id="research-goals" dir="rtl" aria-label="أهداف التجربة البحثية" rows={3}
        placeholder="مثال: تقليل عمق العضة من 6 إلى 3 مم في ثلاث مراحل مع الحفاظ على تماثل القواطع"
        value={goals} onChange={e => setGoals(e.target.value)} className="text-xs min-h-[64px]" />
    </div>
    <Button size="sm" className="w-full h-8 text-xs" disabled={loading || goals.trim().length < 5} onClick={suggest}>
      {loading ? <Loader2 size={14} className="animate-spin me-1" /> : <Sparkles size={14} className="me-1" />}
      اقتراح سيناريوهات
    </Button>
    {error && <p className="text-xs text-destructive" role="alert">{error}</p>}
    {scenarios.map((s, i) => <div key={i} className="rounded-lg border border-border p-2 space-y-1.5 bg-background/40">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-xs font-semibold text-foreground">{s.title}</h3>
        <span className="text-[11px] text-primary whitespace-nowrap flex items-center gap-1" dir="ltr">
          <Target size={11} />{s.target_mm.toFixed(2)} mm
        </span>
      </div>
      <p className="text-[11px] text-muted-foreground">{axisLabel[s.axis]} · {s.rationale}</p>
      <p className="text-[11px] text-foreground">طريقة الاختبار: {s.test_procedure}</p>
      <p className="text-[11px] text-muted-foreground">تنبيهات: {s.risks}</p>
      <Button variant="outline" size="sm" className="h-7 text-[11px]" onClick={() => onApply(s.axis, s.target_mm)}>
        تطبيق على النموذج
      </Button>
    </div>)}
    {scenarios.length > 0 && <p className="text-[11px] text-muted-foreground">
      اقتراحات نموذج لغوي لدعم التصميم البحثي، وليست تشخيصًا أو خطة علاج سريرية؛ راجع القيم قبل الاستخدام.
    </p>}
  </section>;
}
