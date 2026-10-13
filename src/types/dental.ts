import { Vector3, Euler } from 'three';

// Tooth identification using Universal Numbering System
export type ToothNumber = 
  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16  // Maxillary
  | 17 | 18 | 19 | 20 | 21 | 22 | 23 | 24 | 25 | 26 | 27 | 28 | 29 | 30 | 31 | 32; // Mandibular

export type ToothType = 
  | 'centralIncisor' 
  | 'lateralIncisor' 
  | 'canine' 
  | 'firstPremolar' 
  | 'secondPremolar' 
  | 'firstMolar' 
  | 'secondMolar' 
  | 'thirdMolar';

export type ArchType = 'maxillary' | 'mandibular';

export interface ToothPosition {
  x: number;
  y: number;
  z: number;
}

export interface ToothRotation {
  x: number; // Tip/Tilt
  y: number; // Rotation
  z: number; // Torque
}

export interface Tooth {
  id: ToothNumber;
  type: ToothType;
  arch: ArchType;
  position: ToothPosition;
  rotation: ToothRotation;
  isExtracted: boolean;
  attachments: Attachment[];
  bracket?: Bracket;
}

export interface Attachment {
  id: string;
  type: AttachmentType;
  position: ToothPosition;
  rotation: ToothRotation;
  size: { width: number; height: number; depth: number };
}

export type AttachmentType = 
  | 'rectangular' 
  | 'ellipsoid' 
  | 'beveled' 
  | 'horizontal' 
  | 'vertical' 
  | 'rotationControl' 
  | 'rootControl';

export interface Bracket {
  id: string;
  type: BracketType;
  slot: number; // in mm (e.g., 0.018 or 0.022)
  prescription: BracketPrescription;
  position: ToothPosition;
  rotation: ToothRotation;
}

export type BracketType = 'standard' | 'selfLigating' | 'ceramic' | 'metal';

export interface BracketPrescription {
  tip: number;
  torque: number;
  inOut: number;
}

export interface Archwire {
  id: string;
  type: ArchwireType;
  material: ArchwireMaterial;
  size: string; // e.g., "0.016", "0.019x0.025"
  path: Vector3[];
}

export type ArchwireType = 'round' | 'rectangular';
export type ArchwireMaterial = 'niti' | 'ss' | 'tma' | 'esthetic';

export interface TreatmentStage {
  id: string;
  name: string;
  order: number;
  teeth: Tooth[];
  occlusionOffset?: { vertical: number; horizontal: number };
  archwire?: Archwire;
  timestamp: number;
  notes: string;
}

export interface TreatmentPlan {
  id: string;
  patientId?: string;
  name: string;
  stages: TreatmentStage[];
  createdAt: number;
  updatedAt: number;
}

// Movement types for simulation
export interface ToothMovement {
  toothId: ToothNumber;
  type: MovementType;
  value: number;
  unit: 'mm' | 'degrees';
}

export type MovementType = 
  | 'mesialDistal'    // Mesial-Distal movement
  | 'buccoLingual'    // Bucco-Lingual movement
  | 'intrusion'       // Intrusion
  | 'extrusion'       // Extrusion
  | 'rotation'        // Rotation around long axis
  | 'tipping'         // Crown tipping
  | 'torque';         // Root torque

// Force simulation
export interface AppliedForce {
  toothId: ToothNumber;
  magnitude: number; // in Newtons (0.1 - 2.0 N typical)
  direction: Vector3;
  pointOfApplication: Vector3;
}

export interface StressStrainResult {
  toothId: ToothNumber;
  stress: number; // in MPa
  strain: number; // dimensionless
  displacement: Vector3;
}

// Tool types
export type ToolType = 'select' | 'move' | 'rotate' | 'scale' | 'measure';

// View types
export type ViewAngle = 'front' | 'back' | 'left' | 'right' | 'top' | 'bottom';

// App State
export interface DentalModelState {
  teeth: Tooth[];
  selectedToothId: ToothNumber | null;
  currentTool: ToolType;
  currentView: ViewAngle;
  visibleArch: ArchType | 'both';
  treatmentPlan: TreatmentPlan | null;
  currentStageIndex: number;
  isSimulating: boolean;
  appliedForces: AppliedForce[];
}
