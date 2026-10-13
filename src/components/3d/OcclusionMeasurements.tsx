import { Html, Line } from '@react-three/drei';
import type * as THREE from 'three';
import type { measureIncisorOcclusion } from '@/lib/incisorOcclusion';

export function OcclusionMeasurements({ pairs, color }: {
  pairs: ReturnType<typeof measureIncisorOcclusion>; color: THREE.Color;
}) {
  return <group>{pairs.map(pair => {
    const { upper, lower } = pair;
    const x = (upper.x + lower.x) / 2;
    const z = Math.max(upper.z, lower.z) + 5;
    const vertical: [number, number, number][] = [[x, upper.y, z], [x, lower.y, z]];
    const horizontal: [number, number, number][] = [[x, lower.y + 3, lower.z], [x, lower.y + 3, upper.z]];
    return <group key={pair.upperId}>
      <Line points={vertical} color={color} lineWidth={2} depthTest={false} />
      <Line points={horizontal} color={color} lineWidth={2} depthTest={false} />
      {[upper, lower].map((p, i) => <mesh key={i} position={p} renderOrder={10}>
        <sphereGeometry args={[.4, 12, 8]} /><meshBasicMaterial color={color} depthTest={false} />
      </mesh>)}
      {[upper.y, lower.y].map((y, i) => <Line key={i} points={[[x - 1, y, z], [x + 1, y, z]]} color={color} lineWidth={2} depthTest={false} />)}
      <Html position={[x + (x > 0 ? 4 : -4), (upper.y + lower.y) / 2, z]} center zIndexRange={[5, 0]}>
        <span dir="rtl" className="pointer-events-none whitespace-nowrap rounded border border-border bg-background/90 px-1 py-0.5 text-[10px] text-foreground">عمودي {pair.overbite.toFixed(2)} مم</span>
      </Html>
      <Html position={[x, lower.y + 5, (upper.z + lower.z) / 2]} center zIndexRange={[5, 0]}>
        <span dir="rtl" className="pointer-events-none whitespace-nowrap rounded border border-border bg-background/90 px-1 py-0.5 text-[10px] text-foreground">أفقي {pair.overjet.toFixed(2)} مم</span>
      </Html>
    </group>;
  })}</group>;
}