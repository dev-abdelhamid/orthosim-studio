import * as THREE from 'three';
import type { ArchType, ToothType } from '@/types/dental';

// Millimetres. Local +Z is labial/buccal; origin is the cervical margin.
export const DIMENSIONS: Record<ToothType, [number, number, number]> = {
  centralIncisor: [8.5, 10.5, 7], lateralIncisor: [6.5, 9, 6],
  canine: [7.5, 10, 8], firstPremolar: [7, 8.5, 9],
  secondPremolar: [7, 8, 9], firstMolar: [10, 7.5, 11],
  secondMolar: [9, 7, 10], thirdMolar: [8.5, 6.5, 9],
};
const ORDER: ToothType[] = ['centralIncisor', 'lateralIncisor', 'canine', 'firstPremolar', 'secondPremolar', 'firstMolar', 'secondMolar', 'thirdMolar'];
export function dimensions(type: ToothType, arch: ArchType): [number, number, number] {
  const [w, h, d] = DIMENSIONS[type];
  if (arch === 'maxillary') return [w, h, d];
  return [type === 'centralIncisor' ? 5.5 : type === 'lateralIncisor' ? 6 : type === 'canine' ? 6.5 : w * 1.03, h * .93, d * .92];
}
export function archPoint(angle: number, arch: ArchType) {
  const a = arch === 'maxillary' ? 28 : 26;
  const b = arch === 'maxillary' ? 46 : 44;
  return { x: a * Math.sin(angle), z: b * Math.cos(angle) - 24 };
}
export function toothPlacement(num: number, arch: ArchType) {
  const index = arch === 'maxillary' ? (num <= 8 ? 8 - num : num - 9) : (num <= 24 ? 24 - num : num - 25);
  const side = (arch === 'maxillary' ? num <= 8 : num >= 25) ? 1 : -1;
  const widths = ORDER.map(type => dimensions(type, arch)[0]);
  const distance = widths.slice(0, index).reduce((sum, width) => sum + width, 0) + widths[index] / 2;
  let angle = 0, length = 0;
  let prev = archPoint(0, arch);
  while (length < distance && angle < 2) {
    angle += .001;
    const p = archPoint(angle, arch);
    length += Math.hypot(p.x - prev.x, p.z - prev.z);
    prev = p;
  }
  const a = arch === 'maxillary' ? 28 : 26;
  const b = arch === 'maxillary' ? 46 : 44;
  return {
    position: { x: side * prev.x, y: arch === 'maxillary' ? 12 : -12, z: prev.z },
    rotation: { x: 0, y: side * Math.atan2(b * Math.sin(angle), a * Math.cos(angle)), z: 0 },
  };
}

// Continuous crown surface: cervical taper, convex labial wall, incisal
// blade/canine ridge, and a sculpted occlusal table with cusps and fissures.
export function crownGeometry(type: ToothType, arch: ArchType) {
  const [w, h, d] = dimensions(type, arch);
  const anterior = type.includes('Incisor');
  const canine = type === 'canine';
  const premolar = type.includes('Premolar');
  const direction = arch === 'maxillary' ? -1 : 1;
  const radial = 48, rings = 14, capRings = 8;
  const vertices: number[] = [], indices: number[] = [];
  const signedPower = (v: number, power: number) => Math.sign(v) * Math.pow(Math.abs(v), power);
  const outline = (theta: number, t: number) => {
    const fullness = .76 + .27 * Math.sin(Math.PI * Math.min(t * .85, 1));
    const edgeWidth = anterior ? 1 - .08 * t : canine ? 1 - .22 * Math.pow(t, 3) : 1 - .15 * Math.pow(t, 4);
    const depth = anterior ? 1 - .72 * Math.pow(t, 2) : 1 - .12 * t;
    return [w / 2 * fullness * edgeWidth * signedPower(Math.cos(theta), .62), d / 2 * fullness * depth * signedPower(Math.sin(theta), .72)];
  };
  const surfaceHeight = (x: number, z: number) => {
    const nx = x / (w / 2), nz = z / (d / 2);
    if (anterior) return h * (1 - .045 * nx * nx);
    if (canine) return h * (.82 + .18 * Math.exp(-nx * nx * 6 - nz * nz * 3));
    const cusp = (cx: number, cz: number, gain: number) => gain * Math.exp(-((nx - cx) ** 2 * 10 + (nz - cz) ** 2 * 9));
    const peak = premolar ? cusp(0, .53, 1) + cusp(0, -.52, .85) : cusp(-.49, .5, 1) + cusp(.5, .5, .92) + cusp(-.5, -.48, .88) + cusp(.48, -.5, .8);
    const fissure = .22 * Math.exp(-nz * nz * 100) + (!premolar ? .15 * Math.exp(-nx * nx * 110) : 0);
    return h * .86 + peak * .95 - fissure;
  };
  for (let row = 0; row <= rings; row++) {
    const t = row / rings;
    for (let j = 0; j < radial; j++) {
      const [x, z] = outline(j / radial * Math.PI * 2, t);
      const top = surfaceHeight(x, z);
      vertices.push(x, direction * t * top, z + (anterior ? .3 * Math.sin(t * Math.PI) : 0));
    }
  }
  for (let row = 1; row <= capRings; row++) {
    const radius = 1 - row / capRings;
    for (let j = 0; j < radial; j++) {
      const [ex, ez] = outline(j / radial * Math.PI * 2, 1);
      const x = ex * radius, z = ez * radius;
      vertices.push(x, direction * surfaceHeight(x, z), z);
    }
  }
  for (let row = 0; row < rings + capRings; row++) {
    for (let j = 0; j < radial; j++) {
      const a = row * radial + j, b = row * radial + (j + 1) % radial, c = a + radial, e = b + radial;
      if (direction > 0) indices.push(a, c, b, b, c, e);
      else indices.push(a, b, c, b, e, c);
    }
  }
  const center = vertices.length / 3;
  vertices.push(0, 0, 0);
  for (let j = 0; j < radial; j++) {
    const next = (j + 1) % radial;
    if (direction > 0) indices.push(center, j, next);
    else indices.push(center, next, j);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export function gingivaGeometry(arch: ArchType) {
  const positions: number[] = [], indices: number[] = [];
  const segments = 150, radial = 20;
  const direction = arch === 'maxillary' ? 1 : -1;
  for (let i = 0; i <= segments; i++) {
    const angle = -1.8 + i / segments * 3.6;
    const p = archPoint(angle, arch);
    const a = arch === 'maxillary' ? 28 : 26, b = arch === 'maxillary' ? 46 : 44;
    const normal = new THREE.Vector2(b * Math.sin(angle), a * Math.cos(angle)).normalize();
    for (let j = 0; j < radial; j++) {
      const phi = j / radial * Math.PI * 2;
      const offset = 5.3 * Math.cos(phi);
      const scallop = .5 * Math.cos(angle * 30) * Math.max(0, -Math.sin(phi));
      positions.push(p.x + normal.x * offset, direction * (16 + 5.1 * Math.sin(phi) + scallop), p.z + normal.y * offset);
    }
  }
  for (let i = 0; i < segments; i++) for (let j = 0; j < radial; j++) {
    const a = i * radial + j, b = i * radial + (j + 1) % radial;
    indices.push(a, b, a + radial, b, b + radial, a + radial);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}