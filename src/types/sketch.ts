export type RgbColor = [number, number, number];

export interface ColorItem {
  name: string;
  hex: string;
  rgb: RgbColor;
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

export type ThemeStyleId =
  | "eccentric"
  | "eclipse"
  | "kanso"
  | "moire"
  | "poise"
  | "aura"
  | "obsidian"
  | "alabaster"
  | "aurora"
  | "bauhaus"
  | "compass"
  | "swallow"
  | "comet"
  | "prism"
  | "cyber"
  | "amber";

export type ThemeGroup = "abstract" | "geometric";

export type ArenaShape = "circle" | "square";

export interface TangentPalette {
  glow: RgbColor;
  line: RgbColor;
  sub: RgbColor;
  core: RgbColor;
}

export interface BauhausMoverColors {
  lead: RgbColor;
  side: RgbColor;
  back: RgbColor;
  arc: RgbColor;
}

export interface ThemeDefinition {
  style: ThemeStyleId;
  isLight: boolean;
  bg: RgbColor;
  arenaInner: RgbColor;
  arenaOuter: RgbColor;
  arenaStroke: RgbColor;
  arenaGlow: RgbColor;
  arenaAccent?: RgbColor;
  arenaTick?: RgbColor;
  guideLine: RgbColor;
  moverFillInner: RgbColor;
  moverFillOuter: RgbColor;
  moverStroke: RgbColor;
  moverInnerRing?: RgbColor;
  moverFlash: RgbColor;
  trailColor: RgbColor;
  trailColor2?: RgbColor;
  trailCore?: RgbColor;
  arenaTangent: TangentPalette;
  circleTangent: TangentPalette;

  // Style-specific optional colors
  accentOxide?: RgbColor;
  lunarLight?: RgbColor;
  lunarMid?: RgbColor;
  lunarShadow?: RgbColor;
  sumi?: RgbColor;
  shu?: RgbColor;
  chordBase?: RgbColor;
  chordAccent?: RgbColor;
  braunDark?: RgbColor;
  braunShade?: RgbColor;
  braunOrange?: RgbColor;
  opalCore?: RgbColor;
  opalMid?: RgbColor;
  opalEdge?: RgbColor;
  opalWarm?: RgbColor;
  triFill?: RgbColor;
  triFacetA?: RgbColor;
  triFacetB?: RgbColor;
  triFacetC?: RgbColor;
  triAccent?: RgbColor;
  triStroke?: RgbColor;
  triCenter?: RgbColor;
  triCrystalA?: RgbColor;
  triCrystalB?: RgbColor;
  triCrystalC?: RgbColor;
  bauhausPalette?: BauhausMoverColors[];
  needleNorth?: RgbColor;
  needleNorthHi?: RgbColor;
  needleSouth?: RgbColor;
  needleSouthLo?: RgbColor;
  wingTop?: RgbColor;
  wingBottom?: RgbColor;
  vermilion?: RgbColor;
  cometCore?: RgbColor;
  cometGlow?: RgbColor;
  cometTail?: RgbColor;
  accentBlue?: RgbColor;
  accentRose?: RgbColor;
  hudPrimary?: RgbColor;
  hudAmber?: RgbColor;
  sunTerra?: RgbColor;
  sunGold?: RgbColor;
  sunCream?: RgbColor;
}

export interface ThemeMeta {
  id: ThemeStyleId;
  label: string;
  group: ThemeGroup;
  swatchStyle: string;
  ringStyle?: string;
}

export interface SketchParameters {
  // Canvas & Core
  canvasAspectRatio: number;
  canvasPadding: number;
  backgroundColor: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  paletteIndex: number;
  useCustomPalette: boolean;
  randomSeedValue: number;

  // Circle Conflict Simulation Parameters
  arenaShape: ArenaShape;
  themeStyle: ThemeStyleId;
  moverCount: number;
  fluctuation: number;
  vibrateString: boolean;
  impactResponsiveString: boolean;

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
  arenaShape: boolean;
  themeStyle: boolean;
  moverCount: boolean;
  fluctuation: boolean;
  vibrateString: boolean;
  impactResponsiveString: boolean;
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
