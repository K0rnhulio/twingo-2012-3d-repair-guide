export type SystemId =
  | 'body'
  | 'engine'
  | 'drivetrain'
  | 'cooling'
  | 'brakes'
  | 'suspension'
  | 'electrical';

export type BodyDisplayMode = 'solid' | 'xray' | 'hidden';

export type PaintColorId = 'blue' | 'white' | 'red' | 'slate';

export interface SystemDefinition {
  id: SystemId;
  name: string;
  shortName: string;
  color: string;
  description: string;
}

export interface TorqueSpec {
  fastener: string;
  value: string;
  note?: string;
}

export interface RepairStep {
  id: string;
  title: string;
  detail: string;
  warning?: string;
}

export interface StudyQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface VehiclePart {
  id: string;
  code: string;
  name: string;
  shortName: string;
  system: SystemId;
  summary: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  estimatedTime: string;
  serviceInterval: string;
  /** World-space center of the part when assembled (meters, X=right, Y=up, Z=front) */
  anchor: [number, number, number];
  /** Translation offset applied at 100% exploded view */
  explodeOffset: [number, number, number];
  /** Camera offset relative to anchor when focusing on this part */
  cameraOffset: [number, number, number];
  specs: Record<string, string>;
  torqueSpecs: TorqueSpec[];
  tools: string[];
  commonFaults: string[];
  safetyWarnings: string[];
  repairSteps: RepairStep[];
  internNotes: string;
  quiz: StudyQuestion;
}

export interface PartCustomization {
  internNotes?: string;
  customSpecs?: Record<string, string>;
  customTorqueSpecs?: TorqueSpec[];
  customSteps?: RepairStep[];
  studied?: boolean;
  completedStepIds?: string[];
  quizPassed?: boolean;
  updatedAt?: string;
}

export interface InternTrainingState {
  internName: string;
  vehicleVinOrPlate: string;
  customizations: Record<string, PartCustomization>;
}

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export interface AiSceneAction {
  partId?: string;
  bodyMode?: BodyDisplayMode;
  bonnetOpen?: boolean;
  explodeAmount?: number;
  isolatePart?: boolean;
  cameraPreset?: string;
}

export interface AiWalkthroughStep {
  label: string;
  explanation: string;
  action: AiSceneAction;
}

export interface AiChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  immediateAction?: AiSceneAction;
  walkthroughSteps?: AiWalkthroughStep[];
  model?: string;
  error?: boolean;
}

