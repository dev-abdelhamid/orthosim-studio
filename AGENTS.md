# Architecture rules
- Use millimetres in the dental scene with Y superior and +Z anterior; a shared anatomy module owns crown dimensions and arc-length placement so teeth and gingiva cannot diverge.
- Generic dental surfaces are parametric approximations, not patient anatomy or validated biomechanics; preserve the individual tooth IDs and transforms for research staging.
- Incisor overlap uses transformed labial incisal-edge midpoints and signed world Y/Z differences; store mandibular translation with each stage and apply it inside the shared hinge so measurements and rendered teeth agree.