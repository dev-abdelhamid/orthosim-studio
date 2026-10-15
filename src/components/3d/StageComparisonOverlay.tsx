import { Html, Line } from '@react-three/drei';
import type * as THREE from 'three';
import type { StageComparison } from '@/lib/occlusionStages';

/** Ghost landmarks of stage A, solid of stage B, arrows show the displacement of each incisal point. */
export function StageComparisonOverlay({ pairs, before, after }: { pairs: StageComparison; before: THREE.Color; after: THREE.Color }) {
  return <group>{pairs.map(pair => {
    const pts = [[pair.before.upper, pair.after.upper], [pair.before.lower, pair.after.lower]] as const;
    const x = pair.after.upper.x;
    return <group key={pair.upperId}>
      {pts.map(([a, b], i) => <group key={i}>
        <mesh position={a} renderOrder={10}><sphereGeometry args={[.5, 12, 8]} />
          <meshBasicMaterial color={before} transparent opacity={.55} depthTest={false} /></mesh>
        <mesh position={b} renderOrder={11}><sphereGeometry args={[.55, 12, 8]} />
          <meshBasicMaterial color={after} depthTest={false} /></mesh>
        {a.distanceTo(b) > .01 && <Line points={[a, b]} color={after} lineWidth={3} depthTest={false} />}
      </group>)}
      <Html position={[x + (x > 0 ? 5 : -5), pair.after.lower.y - 3, pair.after.lower.z + 4]} center zIndexRange={[5, 0]}>
        <span dir="rtl" className="pointer-events-none whitespace-nowrap rounded border border-border bg-background/90 px-1 py-0.5 text-[10px] text-foreground">
          Δعمودي <span dir="ltr">{pair.dOverbite >= 0 ? '+' : ''}{pair.dOverbite.toFixed(2)}</span> · Δأفقي <span dir="ltr">{pair.dOverjet >= 0 ? '+' : ''}{pair.dOverjet.toFixed(2)}</span> مم
        </span>
      </Html>
    </group>;
  })}</group>;
}
