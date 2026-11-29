# Architecture rules
- Use millimetres in the dental scene with Y superior and +Z anterior; a shared anatomy module owns crown dimensions and arc-length placement so teeth and gingiva cannot diverge.
- Generic dental surfaces are parametric approximations, not patient anatomy or validated biomechanics; preserve the individual tooth IDs and transforms for research staging.
- Incisor overlap uses transformed labial incisal-edge midpoints and signed world Y/Z differences; store mandibular translation with each stage and apply it inside the shared hinge so measurements and rendered teeth agree.
- SaaS accounts use Lovable Cloud Auth and a separate researcher profile record with self-only row access; verify signed-in users through Auth before trusting client identity.
- AI scenario suggestions call the `scenario-advisor` edge function, which is the only place using the @lovable.dev/ai-gateway SDK; the browser never talks to the gateway directly and the function returns validated scenario JSON.
- src/integrations/supabase/client.ts is generated, but it carries a manual `as typeof fetch` cast so newer lib.dom typechecks pass; re-apply it if the file regenerates.
