export type Unit = 'px' | 'cm' | 'mm';
export type Orientation = 'portrait' | 'landscape' | 'square';

export interface ProjectSettings {
  id: string;
  name: string;
  width: number;
  height: number;
  unit: Unit;
  dpi: number;
  backgroundTransparent: boolean;
  backgroundColor: string;
  backgroundImage: string | null;
  orientation: Orientation;
  createdAt: number;
  updatedAt: number;
  thumbnail: string | null;
}

export type ElementType = 'text' | 'image' | 'rect' | 'circle' | 'triangle' | 'polygon' | 'star' | 'line' | 'arrow' | 'path' | 'group';

export interface Transform {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  scaleX: number;
  scaleY: number;
}

export interface Shadow {
  enabled: boolean;
  color: string;
  offsetX: number;
  offsetY: number;
  blur: number;
  opacity: number;
}

export interface Stroke {
  enabled: boolean;
  color: string;
  width: number;
  dash?: number[];
}

export interface Fill {
  type: 'solid' | 'linear' | 'radial' | 'free';
  color: string;
  gradient?: { colors: string[]; stops?: number[]; angle?: number; cx?: number; cy?: number; r?: number };
  opacity: number;
}

export interface Effect {
  type: 'glow' | 'blur' | 'bevel' | 'glass' | 'metal' | 'gold' | 'chrome' | 'reflection' | 'pattern' | '3d' | 'lighting';
  params: Record<string, any>;
  enabled: boolean;
}

export interface BaseElement {
  id: string;
  type: ElementType;
  name: string;
  transform: Transform;
  fill: Fill;
  stroke: Stroke;
  shadow: Shadow;
  opacity: number;
  visible: boolean;
  locked: boolean;
  effects: Effect[];
  parentId: string | null;
  zIndex: number;
}

export interface TextElement extends BaseElement {
  type: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: string;
  fontStyle: 'normal' | 'italic';
  letterSpacing: number;
  lineHeight: number;
  align: 'left' | 'center' | 'right' | 'justify';
  direction: 'ltr' | 'rtl' | 'auto';
  curved: boolean;
  curveRadius: number;
  text3d: boolean;
  gradientText: boolean;
}

export interface ImageElement extends BaseElement {
  type: 'image';
  uri: string;
  crop: { x: number; y: number; width: number; height: number } | null;
  flipH: boolean;
  flipV: boolean;
  brightness: number;
  contrast: number;
  saturation: number;
  temperature: number;
  shadows: number;
  blur: number;
  mask: string | null;
}

export interface ShapeElement extends BaseElement {
  type: 'rect' | 'circle' | 'triangle' | 'polygon' | 'star' | 'line' | 'arrow' | 'path';
  points?: { x: number; y: number }[];
  sides?: number;
  cornerRadius?: number;
  pathData?: string;
}

export interface GroupElement extends BaseElement {
  type: 'group';
  children: string[];
}

export type DesignElement = TextElement | ImageElement | ShapeElement | GroupElement;

export interface LayerNode {
  id: string;
  elementId: string;
  name: string;
  thumbnail: string | null;
  visible: boolean;
  locked: boolean;
  expanded: boolean;
}

export interface HistoryEntry {
  timestamp: number;
  label: string;
  snapshot: string; // serialized project state
}

export interface RecoverySnapshot {
  id: string;
  projectId: string;
  label: string;
  createdAt: number;
  data: string;
}

export interface AppSettings {
  theme: 'dark' | 'light' | 'auto';
  language: 'ar' | 'en';
  recoveryCopies: number;
  autoSaveDelay: number;
  gridEnabled: boolean;
  gridSize: number;
  snapToGrid: boolean;
  snapToCenter: boolean;
  snapToEdges: boolean;
  rulersEnabled: boolean;
  guidesEnabled: boolean;
  measureDistances: boolean;
  undoLimit: number;
}

export interface ToolGroup {
  id: string;
  label: string;
  icon: string;
  tools: ToolDef[];
}

export interface ToolDef {
  id: string;
  label: string;
  icon: string;
  action: string;
}
