import React, { useMemo, useState, useCallback, useEffect } from 'react';
import { Canvas, ThreeEvent, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, Lightformer } from '@react-three/drei';
import { Tooth, ToothNumber, ToolType, ViewAngle, ArchType } from '@/types/dental';
import { ArchwireConfig, ARCHWIRE_SIZES } from '@/types/archwire';
import { crownGeometry, gingivaGeometry } from '@/lib/dentalAnatomy';
import * as THREE from 'three';

type Palette = Record<'enamel' | 'gingiva' | 'primary' | 'hover' | 'background' | 'wire' | 'light', THREE.Color>;
function usePalette(): Palette {
  const [palette, setPalette] = useState<Palette>(() => ({
    enamel: new THREE.Color(), gingiva: new THREE.Color(), primary: new THREE.Color(),
    hover: new THREE.Color(), background: new THREE.Color(), wire: new THREE.Color(), light: new THREE.Color(),
  }));
  useEffect(() => {
    const css = getComputedStyle(document.documentElement);
    const token = (name: string) => {
      const values = css.getPropertyValue(name).trim().split(/\s+/).map(parseFloat);
      return new THREE.Color().setHSL(values[0] / 360, values[1] / 100, values[2] / 100, THREE.SRGBColorSpace);
    };
    setPalette({ enamel: token('--dental-enamel'), gingiva: token('--dental-gingiva'),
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
}
function ToothMesh({ tooth, isSelected, onSelect, palette }: ToothMeshProps) {
  const [hovered, setHovered] = useState(false);
  const geometry = useMemo(() => crownGeometry(tooth.type, tooth.arch), [tooth.type, tooth.arch]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  const handleClick = useCallback((e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect(tooth.id);
  }, [onSelect, tooth.id]);
  if (tooth.isExtracted) return null;
  return (
    <mesh position={[tooth.position.x, tooth.position.y, tooth.position.z]}
      rotation={[tooth.rotation.x, tooth.rotation.y, tooth.rotation.z]} geometry={geometry}
      onClick={handleClick} onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={() => setHovered(false)} castShadow receiveShadow>
      <meshPhysicalMaterial color={isSelected ? palette.primary : hovered ? palette.hover : palette.enamel}
        roughness={0.29} metalness={0} clearcoat={0.38} clearcoatRoughness={0.22}
        side={THREE.DoubleSide} />
    </mesh>
  );
}
function GumMesh({ arch, palette }: { arch: ArchType; palette: Palette }) {
  const geometry = useMemo(() => gingivaGeometry(arch), [arch]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return <mesh geometry={geometry} castShadow receiveShadow>
    <meshPhysicalMaterial color={palette.gingiva} roughness={0.48} clearcoat={0.18}
      side={THREE.DoubleSide} />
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
  visibleArch, currentView, archwires = [] }) => {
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
    {(visibleArch === 'both' || visibleArch === 'maxillary') && <GumMesh arch="maxillary" palette={palette} />}
    {(visibleArch === 'both' || visibleArch === 'mandibular') && <GumMesh arch="mandibular" palette={palette} />}
    {archwires.filter(wire => visibleArch === 'both' || wire.arch === visibleArch)
      .map(wire => <Archwire key={wire.id} config={wire} palette={palette} />)}
    {teeth.filter(t => visibleArch === 'both' || t.arch === visibleArch).map(tooth =>
      <ToothMesh key={tooth.id} tooth={tooth} isSelected={selectedToothId === tooth.id}
        onSelect={onSelectTooth} palette={palette} />)}
  </Canvas>;
};
export default DentalScene3D;
