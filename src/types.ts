export type MotionMode = 'full' | 'reduced';
export type MeningeMode = 'brain' | 'meninges' | 'both';
export type ScanAxis = 'axial' | 'coronal' | 'sagittal';

export interface BrainRegion {
  id: string;
  name: string;
  description: string;
  functions: string[];
  position: [number, number, number];
  cameraPosition: [number, number, number];
}
