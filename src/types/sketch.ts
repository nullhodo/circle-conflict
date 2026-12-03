export interface ColorItem {
  name: string;
  hex: string;
  rgb: [number, number, number];
}

export interface Palette {
  title: string;
  comment: string;
  colors: ColorItem[];
}

export type TransitionType =
  | "none"
  | "fade"
  | "slide"
  | "zoom"
  | "wipe"
  | "swipeHorizontal"
  | "swipeVertical"
  | "cubeHorizontal"
  | "cubeVertical";

export interface SketchParameters {
  // Canvas & Core
  canvasAspectRatio: number;
  canvasPadding: number;
  backgroundColor: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  paletteIndex: number;
  randomSeedValue: number;

  // Custom Shape / Sketch Demo Parameters (Easily replaceable)
  shapeCount: number;
  shapeSize: number;
  shapeComplexity: number;
  animationSpeed: number;
  shapeType: "circle" | "rect" | "polygon" | "flower" | "spiral";

  // Transition
  transitionType: TransitionType;
  transitionDurationMs: number;

  // Grain Noise Effect
  showGrain: boolean;
  grainIntensity: number;

  // Risograph Effect
  showRiso: boolean;
  risoOffsetPx: number;
  risoIntensity: number;

  // Halftone Effect
  showHalftone: boolean;
  halftoneSize: number;
  halftoneAngle: number;

  // Dithering Effect
  showDithering: boolean;
  ditheringScale: number;
  ditheringLevels: number;

  // Ink Bleed Effect
  showInkBleed: boolean;
  inkBleedAmount: number;
  inkBleedRoughness: number;

  // Paper Texture Effect
  showPaperTexture: boolean;
  paperRoughness: number;
  paperColorDensity: number;

  // CMYK Misalignment Effect
  showCmyk: boolean;
  cmykOffsetFactor: number;
  cmykIntensity: number;

  // Vignette Effect
  showVignette: boolean;
  vignetteIntensity: number;
  vignetteRadius: number;

  // Peripheral Blur Effect
  showPeripheralBlur: boolean;
  peripheralBlurAmount: number;
  peripheralBlurRadius: number;

  // Debug
  debugMode: boolean;
}

export interface RandomTargets {
  canvasAspectRatio: boolean;
  canvasPadding: boolean;
  palette: boolean;
  paletteShuffle: boolean;
  shapeCount: boolean;
  shapeSize: boolean;
  shapeComplexity: boolean;
  shapeType: boolean;
  randomSeed: boolean;
  transitionType: boolean;
  grain: boolean;
  riso: boolean;
  halftone: boolean;
  dithering: boolean;
  inkBleed: boolean;
  paperTexture: boolean;
  cmyk: boolean;
  vignette: boolean;
  peripheralBlur: boolean;
}

export type SketchParamValue = number | boolean | string;
