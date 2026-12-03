import type {
  RgbColor,
  SketchParameters,
  ThemeDefinition,
} from "../types/sketch";

export function rgba(rgb: RgbColor, alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`;
}

export function rgbStr(rgb: RgbColor): string {
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

function hexToRgb(hex: string): RgbColor {
  const cleaned = hex.replace("#", "");
  const full =
    cleaned.length === 3
      ? cleaned
          .split("")
          .map((c) => c + c)
          .join("")
      : cleaned;
  const num = Number.parseInt(full, 16);
  if (Number.isNaN(num)) return [0, 0, 0];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(rgb: RgbColor): string {
  return `#${rgb
    .map((x) =>
      Math.max(0, Math.min(255, Math.round(x)))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

function mixRgb(a: RgbColor, b: RgbColor, t: number): RgbColor {
  const clamped = Math.max(0, Math.min(1, t));
  return [
    Math.round(a[0] + (b[0] - a[0]) * clamped),
    Math.round(a[1] + (b[1] - a[1]) * clamped),
    Math.round(a[2] + (b[2] - a[2]) * clamped),
  ];
}

function getRelativeLuminance(rgb: RgbColor): number {
  const [r, g, b] = rgb.map((v) => v / 255);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Applies user-selected custom palette colors onto a theme definition
 * while preserving the geometric/structural characteristics of the style.
 */
export function applyCustomPaletteToTheme(
  baseTheme: ThemeDefinition,
  params: SketchParameters,
): ThemeDefinition {
  const bg = hexToRgb(params.backgroundColor);
  const primary = hexToRgb(params.primaryColor);
  const secondary = hexToRgb(params.secondaryColor);
  const accent = hexToRgb(params.accentColor);

  const isLight = getRelativeLuminance(bg) > 0.5;
  const white: RgbColor = [255, 255, 255];
  const black: RgbColor = [12, 14, 18];
  const neutralContrast = isLight ? black : white;

  const arenaInner = mixRgb(bg, neutralContrast, isLight ? -0.04 : 0.06);
  const arenaOuter = bg;
  const moverFillInner = mixRgb(bg, primary, 0.14);
  const moverFillOuter = mixRgb(bg, secondary, 0.18);

  return {
    ...baseTheme,
    isLight,
    bg,
    arenaInner: isLight ? mixRgb(bg, white, 0.45) : arenaInner,
    arenaOuter,
    arenaStroke: primary,
    arenaGlow: accent,
    arenaAccent: secondary,
    arenaTick: mixRgb(primary, bg, 0.25),
    guideLine: mixRgb(primary, bg, 0.35),
    moverFillInner,
    moverFillOuter,
    moverStroke: primary,
    moverInnerRing: secondary,
    moverFlash: accent,
    trailColor: secondary,
    trailColor2: accent,
    trailCore: mixRgb(accent, white, 0.65),
    accentOxide: accent,
    lunarLight: mixRgb(primary, white, 0.45),
    lunarMid: secondary,
    lunarShadow: mixRgb(bg, black, 0.4),
    sumi: primary,
    shu: accent,
    chordBase: primary,
    chordAccent: accent,
    braunDark: primary,
    braunShade: mixRgb(bg, primary, 0.12),
    braunOrange: accent,
    opalCore: mixRgb(accent, white, 0.7),
    opalMid: primary,
    opalEdge: secondary,
    opalWarm: accent,
    triFill: accent,
    triFacetA: mixRgb(accent, white, 0.3),
    triFacetB: accent,
    triFacetC: mixRgb(accent, black, 0.35),
    triAccent: primary,
    triStroke: neutralContrast,
    triCenter: bg,
    triCrystalA: accent,
    triCrystalB: secondary,
    triCrystalC: primary,
    bauhausPalette: [
      { lead: accent, side: secondary, back: primary, arc: primary },
      { lead: primary, side: accent, back: secondary, arc: accent },
      { lead: secondary, side: primary, back: accent, arc: secondary },
    ],
    needleNorth: accent,
    needleNorthHi: mixRgb(accent, white, 0.35),
    needleSouth: primary,
    needleSouthLo: mixRgb(primary, black, 0.35),
    wingTop: primary,
    wingBottom: secondary,
    vermilion: accent,
    cometCore: mixRgb(primary, white, 0.6),
    cometGlow: secondary,
    cometTail: accent,
    accentBlue: primary,
    accentRose: accent,
    hudPrimary: primary,
    hudAmber: accent,
    sunTerra: accent,
    sunGold: secondary,
    sunCream: mixRgb(primary, white, 0.65),
    arenaTangent: {
      glow: accent,
      line: mixRgb(accent, neutralContrast, 0.15),
      sub: secondary,
      core: white,
    },
    circleTangent: {
      glow: primary,
      line: mixRgb(primary, neutralContrast, 0.15),
      sub: secondary,
      core: white,
    },
  };
}
