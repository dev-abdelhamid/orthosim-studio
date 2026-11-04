import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
import { z } from 'npm:zod@3.23.8';
import { generateResponse, GatewayError } from 'npm:@lovable.dev/ai-gateway@0.1.11';

const BodySchema = z.object({
  goals: z.string().trim().min(5).max(2000),
  measurements: z.object({
    overbite: z.number().min(-20).max(20),
    overjet: z.number().min(-20).max(20),
    pairs: z.array(z.object({
      upperId: z.number().int().min(1).max(32),
      lowerId: z.number().int().min(1).max(32),
      overbite: z.number().min(-20).max(20),
      overjet: z.number().min(-20).max(20),
    })).max(4),
  }),
});

const ScenarioSchema = z.object({
  scenarios: z.array(z.object({
    title: z.string().min(1),
    axis: z.enum(['vertical', 'horizontal']),
    target_mm: z.number().min(-20).max(20),
    rationale: z.string().min(1),
    test_procedure: z.string().min(1),
    risks: z.string().min(1),
  })).min(1).max(4),
});

const SYSTEM_PROMPT = `أنت مساعد بحثي في تقويم الأسنان داخل منصة نموذج ثلاثي الأبعاد للبحوث الأكاديمية.
النموذج معلم بارامتري عام للأسنان وليس تشريح مريض حقيقي، وقياساته تقديرات هندسية لمنتصف الحافة القاطعة الشفوية.
مهمتك اقتراح سيناريوهات ضبط للتراكب العمودي (vertical، عمق العضة) أو الأفقي (horizontal، السحب الأفقي للفك السفلي)
قابلة للاختبار على النموذج، لخدمة أهداف التجربة البحثية التي يقدمها الباحث. الاختيارات قيم بالملليمتر تجري على الفك السفلي ككل.
قواعد:
- كل سيناريو يجب أن يشير صراحة إلى أحد أهداف التجربة المذكورة.
- القيم يجب أن تقع بين -5 و 8 مم مع مبرر هندسي/بحوثي مختصر.
- النتائج للاستخدام البحثي فقط وليست توصية سريرية أو خطة علاج لمريض.
- أعد JSON فقط دون أي نص إضافي، بالصيغة:
{"scenarios":[{"title":"...","axis":"vertical|horizontal","target_mm":0.0,"rationale":"...","test_procedure":"...","risks":"..."}]}
بين سيناريو و3 سيناريوهات، بالعربية.`;

function extractText(resp: unknown): string {
  const r = resp as { output_text?: string; output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> };
  if (typeof r.output_text === 'string' && r.output_text.trim()) return r.output_text;
  const parts: string[] = [];
  for (const item of r.output ?? []) {
    if (item.type !== 'message') continue;
    for (const part of item.content ?? []) if (part.type === 'output_text' && part.text) parts.push(part.text);
  }
  return parts.join('');
}

function parseScenarios(text: string) {
  const attempt = (raw: string) => ScenarioSchema.safeParse(JSON.parse(raw));
  const direct = attempt(text);
  if (direct.success) return direct.data;
  const match = text.match(/\{[\s\S]*\}/);
  if (match) {
    const loose = attempt(match[0]);
    if (loose.success) return loose.data;
  }
  throw new Error('unexpected_model_output');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return new Response(JSON.stringify({ error: 'method_not_allowed' }), { status: 405, headers: corsHeaders });

  let parsedBody;
  try {
    parsedBody = BodySchema.safeParse(await req.json());
  } catch {
    return new Response(JSON.stringify({ error: 'invalid_json' }), { status: 400, headers: corsHeaders });
  }
  if (!parsedBody.success) {
    return new Response(JSON.stringify({ error: 'invalid_input', details: parsedBody.error.flatten().fieldErrors }),
      { status: 400, headers: corsHeaders });
  }
  const { goals, measurements } = parsedBody.data;

  try {
    const response = await generateResponse({
      model: 'openai/gpt-6-astra',
      instructions: SYSTEM_PROMPT,
      input: `أهداف التجربة البحثية:\n${goals}\n\nقياسات الإطباق الحالية (الفك مغلق، مم):\n`
        + `متوسط التراكب العمودي: ${measurements.overbite}\nمتوسط السحب الأفقي: ${measurements.overjet}\n`
        + measurements.pairs.map(p => `القواطع ${p.upperId}/${p.lowerId}: عمودي ${p.overbite}، أفقي ${p.overjet}`).join('\n')
        + `\n\nاقترح سيناريوهات ضبط قابلة للاختبار تخدم الأهداف أعلاه مع المبررات.`,
      max_output_tokens: 1600,
    });
    const { scenarios } = parseScenarios(extractText(response));
    return new Response(JSON.stringify({ scenarios }), { headers: { ...corsHeaders, 'Content-Type': 'application/json' } });
  } catch (err) {
    if (err instanceof GatewayError) {
      console.error('gateway_error', { code: err.code, httpStatus: err.httpStatus, outcome: err.outcome, ids: err.ids });
      return new Response(JSON.stringify({ error: 'gateway_error', code: err.code }),
        { status: 502, headers: corsHeaders });
    }
    console.error('advisor_error', err instanceof Error ? err.message : err);
    const msg = err instanceof Error && err.message === 'unexpected_model_output' ? 'unexpected_model_output' : 'internal_error';
    return new Response(JSON.stringify({ error: msg }), { status: 500, headers: corsHeaders });
  }
});
