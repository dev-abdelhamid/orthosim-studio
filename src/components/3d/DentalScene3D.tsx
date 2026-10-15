import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Lightformer } from '@react-three/drei';
import { Tooth, ToothNumber, ToolType, ViewAngle, ArchType } from '@/types/dental';
import { ArchwireConfig, ARCHWIRE_SIZES } from '@/types/archwire';
import { crownGeometry, gingivaGeometry, rootGeometry, labialAnchor, BRACKET_SLOT_DEPTH } from '@/lib/dentalAnatomy';
import * as THREE from 'three';
import { MANDIBULAR_HINGE, measureIncisorOcclusion, ZERO_OCCLUSION, type OcclusionOffset } from '@/lib/incisorOcclusion';
import { OcclusionMeasurements } from './OcclusionMeasurements';
import { StageComparisonOverlay } from './StageComparisonOverlay';
import type { StageComparison } from '@/lib/occlusionStages';

type Palette = Record<'enamel' | 'root' | 'composite' | 'ceramic' | 'gingiva' | 'primary' | 'hover' | 'background' | 'wire' | 'light', THREE.Color>;
function usePalette(): Palette {
  const [palette, setPalette] = useState<Palette>(() => ({
    enamel: new THREE.Color(), root: new THREE.Color(), composite: new THREE.Color(), ceramic: new THREE.Color(), gingiva: new THREE.Color(), primary: new THREE.Color(),
    hover: new THREE.Color(), background: new THREE.Color(), wire: new THREE.Color(), light: new THREE.Color(),
  }));
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => {
      const values = css.getPropertyValue(name).trim().split(/\s+/).map(parseFloat);
      return new THREE.Color().setHSL(values[0] / 360, values[1] / 100, values[2] / 100, THREE.SRGBColorSpace);
    };
    setPalette({ enamel: token('--dental-enamel'), root: token('--dental-root'),
      composite: token('--dental-composite'), ceramic: token('--dental-ceramic'), gingiva: token('--dental-gingiva'),
      primary: token('--primary'), hover: token('--accent'), background: token('--viewer-background'),
      wire: token('--dental-wire'), light: token('--card') });
  }, []);
  return palette;
}
interface ToothMeshProps {
  tooth: Tooth;
  isSelected: boolean;
  onSelect: (id: ToothNumber) => void;
  palette: Palette;
  showRoots: boolean;
}
function ToothMesh({ tooth, isSelected, onSelect, palette, showRoots }: ToothMeshProps) {
  const [hovered, setHovered] = useState(false);
  const geometry = useMemo(() => crownGeometry(tooth.type, tooth.arch), [tooth.type, tooth.arch]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const roots = useMemo(() => rootGeometry(tooth.type, tooth.arch), [tooth.type, tooth.arch]);
  useEffect(() => () => roots.dispose(), [roots]);
  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(tooth.id);
  }, [onSelect, tooth.id]);
  if (tooth.isExtracted) return null;
  return (
    <group position={[tooth.position.x, tooth.position.y, tooth.position.z]}
      rotation={[tooth.rotation.x, tooth.rotation.y, tooth.rotation.z]}>
      <mesh geometry={geometry} onClick={handleClick}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
        onPointerOut={() => setHovered(false)} castShadow receiveShadow>
        <meshPhysicalMaterial color={isSelected ? palette.primary : hovered ? palette.hover : palette.enamel}
          roughness={0.24} metalness={0} clearcoat={0.55} clearcoatRoughness={0.18}
          sheen={0.35} sheenColor={palette.light} side={THREE.DoubleSide} />
      </mesh>
      {showRoots && <mesh geometry={roots}>
        <meshStandardMaterial color={palette.root} roughness={0.6} />
      </mesh>}
      <Appliances tooth={tooth} palette={palette} />
    </group>
  );
}
function Appliances({ tooth, palette }: { tooth: Tooth; palette: Palette }) {
  const anchor = labialAnchor(tooth.type, tooth.arch);
  const up = tooth.arch === 'maxillary' ? 1 : -1;
  const b = tooth.bracket;
  const esthetic = b?.type === 'ceramic';
  return <>
    {b && <group position={[0, anchor.y, anchor.z]}>
      <mesh position={[0, 0, .3]} castShadow>
        <boxGeometry args={[3.2, 3, .6]} />
        <meshStandardMaterial color={esthetic ? palette.ceramic : palette.wire} metalness={esthetic ? 0 : .85} roughness={esthetic ? .35 : .25} />
      </mesh>
      {[-1, 1].map(sx => [-1, 1].map(sy => <mesh key={`${sx}${sy}`} position={[sx * 1.05, sy * 1.05, BRACKET_SLOT_DEPTH - .2]} castShadow>
        <boxGeometry args={[.9, .9, 1.4]} />
        <meshStandardMaterial color={esthetic ? palette.ceramic : palette.wire} metalness={esthetic ? 0 : .9} roughness={.22} />
      </mesh>))}
      {b.type === 'selfLigating' && <mesh position={[0, 0, BRACKET_SLOT_DEPTH + .65]}>
        <boxGeometry args={[2.4, 3.1, .25]} /><meshStandardMaterial color={palette.wire} metalness={.9} roughness={.15} />
      </mesh>}
    </group>}
    {tooth.attachments.map(a => <mesh key={a.id} castShadow
      position={[a.position.x, anchor.y - up * (b ? 3 : 0) + up * a.position.y, anchor.z + a.size.depth * .35]}
      rotation={[0, 0, a.rotation.z]} scale={[a.size.width, a.size.height, a.size.depth]}>
      {a.type === 'ellipsoid' ? <sphereGeometry args={[.5, 20, 12]} /> : <boxGeometry args={[1, 1, 1]} />}
      <meshPhysicalMaterial color={palette.composite} roughness={.3} clearcoat={.4} transparent opacity={.92} />
    </mesh>)}
  </>;
}
function GumMesh({ arch, palette, seeThrough }: { arch: ArchType; palette: Palette; seeThrough: boolean }) {
  const geometry = useMemo(() => gingivaGeometry(arch), [arch]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshPhysicalMaterial color={palette.gingiva} roughness={0.42} clearcoat={0.3} sheen={0.4} sheenColor={palette.light}
      transparent={seeThrough} opacity={seeThrough ? .38 : 1} depthWrite={!seeThrough} side={THREE.DoubleSide} />
  </mesh>;
}
function Archwire({ config, palette }: { config: ArchwireConfig; palette: Palette }) {
  const geometry = useMemo(() => {
    if (config.controlPoints.length < 2) return null;
    const curve = new THREE.CatmullRomCurve3(config.controlPoints.map(cp => cp.position));
    const size = ARCHWIRE_SIZES[config.size];
    if (size.type === 'round') return new THREE.TubeGeometry(curve, 100, size.diameter / 2, 8, false);
    const width = (size.width ?? .4) / 2, height = (size.height ?? .5) / 2;
    const shape = new THREE.Shape();
    shape.moveTo(-width, -height); shape.lineTo(width, -height);
    shape.lineTo(width, height); shape.lineTo(-width, height); shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { steps: 100, bevelEnabled: false, extrudePath: curve });
  }, [config.controlPoints, config.size]);
  useEffect(() => () => geometry?.dispose(), [geometry]);
  if (!config.isVisible || !geometry) return null;
  return <group>
    <mesh geometry={geometry}><meshStandardMaterial color={config.material === 'esthetic' ? palette.enamel : palette.wire}
      roughness={config.material === 'ss' ? .2 : .42} metalness={config.material === 'esthetic' ? 0 : .85} /></mesh>
    {config.controlPoints.filter(cp => cp.isEditable).map(cp => <mesh key={cp.id} position={cp.position}>
      <sphereGeometry args={[.45, 12, 8]} /><meshStandardMaterial color={palette.primary} />
    </mesh>)}
  </group>;
}
interface DentalScene3DProps {
  teeth: Tooth[];
  selectedToothId: ToothNumber | null;
  onSelectTooth: (id: ToothNumber | null) => void;
  currentTool: ToolType;
  visibleArch: ArchType | 'both';
  currentView: ViewAngle;
  archwires?: ArchwireConfig[];
  showRoots?: boolean;
  /** Mandibular opening around a posterior hinge, degrees. */
  jawOpening?: number;
  occlusionOffset?: OcclusionOffset;
  showOcclusionMeasurements?: boolean;
  /** Closed-jaw landmark changes between two saved stages. */
  stageComparison?: StageComparison | null;
}
function DentalCamera({ view }: { view: ViewAngle }) {
  const { size } = useThree();
  // Fit the full arch to the smaller viewport dimension, including tall screens.
  const distance = Math.max(145, 42 / (Math.tan(19 * Math.PI / 180) * size.width / size.height));
  const positions: Record<ViewAngle, [number, number, number]> = {
    front: [0, distance * .1, distance], back: [0, distance * .1, -distance],
    left: [-distance, distance * .1, 0], right: [distance, distance * .1, 0],
    top: [0, distance, 1], bottom: [0, -distance, 1],
  };
  return <PerspectiveCamera makeDefault position={positions[view]} fov={38} near={.1} far={1500} />;
}
const DentalScene3D: React.FC<DentalScene3DProps> = ({ teeth, selectedToothId, onSelectTooth,
  visibleArch, currentView, archwires = [], showRoots = false, jawOpening = 0,
  occlusionOffset = ZERO_OCCLUSION, showOcclusionMeasurements = false, stageComparison }) => {
  const palette = usePalette();
  return <Canvas className="w-full h-full" shadows dpr={[1, 1.5]}
    onPointerMissed={() => onSelectTooth(null)} gl={{ antialias: true, preserveDrawingBuffer: true }}>
    <color attach="background" args={[palette.background]} />
    <DentalCamera view={currentView} />
    <OrbitControls key={currentView} enablePan enableZoom enableRotate minDistance={55} maxDistance={900}
      target={[0, 0, 0]} dampingFactor={.08} enableDamping />
    <ambientLight intensity={.45} />
    <directionalLight position={[35, 55, 70]} intensity={2.1} castShadow
      shadow-mapSize-width={1024} shadow-mapSize-height={1024}
      shadow-camera-left={-55} shadow-camera-right={55} shadow-camera-top={45} shadow-camera-bottom={-45}
      shadow-bias={-.001} />
    <directionalLight position={[-45, 10, 30]} intensity={.8} />
    <directionalLight position={[0, -40, 20]} intensity={.7} />
    <Environment resolution={128}>
      <Lightformer intensity={1.8} position={[0, 35, 25]} scale={[70, 35, 1]} color={palette.light} />
      <Lightformer intensity={1} position={[-45, 0, 0]} rotation-y={Math.PI / 2} scale={[50, 25, 1]} color={palette.light} />
    </Environment>
    {(['maxillary', 'mandibular'] as const).filter(arch => visibleArch === 'both' || visibleArch === arch).map(arch => {
      const content = <>
        <GumMesh arch={arch} palette={palette} seeThrough={showRoots} />
        {archwires.filter(wire => wire.arch === arch).map(wire => <Archwire key={wire.id} config={wire} palette={palette} />)}
        {teeth.filter(t => t.arch === arch).map(tooth =>
          <ToothMesh key={tooth.id} tooth={tooth} isSelected={selectedToothId === tooth.id}
            onSelect={onSelectTooth} palette={palette} showRoots={showRoots} />)}
      </>;
      if (arch === 'maxillary') return <group key={arch}>{content}</group>;
      // Hinge approximates the condylar axis: posterior and above the occlusal plane.
      return <group key={arch} position={MANDIBULAR_HINGE} rotation={[jawOpening * Math.PI / 180, 0, 0]}>
        <group position={[0, -18 + occlusionOffset.vertical, 62 + occlusionOffset.horizontal]}>{content}</group>
      </group>;
    })}
    {showOcclusionMeasurements && visibleArch === 'both' && <OcclusionMeasurements
      pairs={measureIncisorOcclusion(teeth, occlusionOffset, jawOpening)} color={palette.primary} />}
    {stageComparison && <StageComparisonOverlay pairs={stageComparison} before={palette.hover} after={palette.primary} />}
  </Canvas>;
};
export default DentalScene3D;
