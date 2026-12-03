import type p5 from "p5";
import { PALETTES } from "../constants/palettes";
import {
  THEME_META_LIST,
  getThemeColorsForParams,
} from "../constants/themes";
import { MAX_MOVERS } from "../core/simulation/physics";
import type {
  RandomTargets,
  SketchParameters,
  TransitionType,
} from "../types/sketch";

/**
 * Computes randomized parameters based on selected target flags.
 */
export function buildRandomizedParameters(
  prevParams: SketchParameters,
  targets: RandomTargets,
  p5Instance?: p5,
): { nextParams: SketchParameters } {
  const next: SketchParameters = { ...prevParams };
  const p = p5Instance || ({} as p5);

  const randRange = (min: number, max: number) => {
    return p.random
      ? p.random(min, max)
      : min + Math.random() * (max - min);
  };

  const randInt = (min: number, max: number) => {
    return Math.floor(randRange(min, max + 1));
  };

  const randChoice = <T>(arr: T[]): T => {
    return arr[randInt(0, arr.length - 1)];
  };

  if (targets.canvasAspectRatio) {
    const ratioCandidates = [1.0, 16 / 9, 9 / 16, 4 / 5, 3 / 2, 4 / 3];
    next.canvasAspectRatio = randChoice(ratioCandidates);
  }

  if (targets.canvasPadding) {
    next.canvasPadding = Math.floor(randRange(10, 80));
  }

  if (targets.arenaShape) {
    next.arenaShape = randChoice(["circle", "square"]);
  }

  if (targets.themeStyle) {
    const selected = randChoice(THEME_META_LIST);
    next.themeStyle = selected.id;
    if (!targets.palette) {
      next.useCustomPalette = false;
      Object.assign(next, getThemeColorsForParams(selected.id));
    }
  }

  if (targets.palette) {
    const palIdx = randInt(0, PALETTES.length - 1);
    const pal = PALETTES[palIdx];
    next.paletteIndex = palIdx;
    next.useCustomPalette = true;
    let colors = [...pal.colors];

    if (targets.paletteShuffle) {
      colors = colors.sort(() => Math.random() - 0.5);
    }

    next.backgroundColor = colors[0]?.hex || "#FFFFFF";
    next.primaryColor = colors[1]?.hex || "#000000";
    next.secondaryColor = colors[2]?.hex || colors[1]?.hex || "#888888";
    next.accentColor = colors[3]?.hex || colors[0]?.hex || "#FF0055";
  }

  if (targets.moverCount) {
    next.moverCount = randInt(1, MAX_MOVERS);
  }

  if (targets.fluctuation) {
    next.fluctuation = Number(randRange(0, 1).toFixed(2));
  }

  if (targets.vibrateString) {
    next.vibrateString = Math.random() > 0.25;
  }

  if (targets.impactResponsiveString) {
    next.impactResponsiveString = Math.random() > 0.3;
  }

  if (targets.randomSeed) {
    next.randomSeedValue = Math.floor(randRange(1, 999999));
  }

  if (targets.transitionType) {
    const transitions: TransitionType[] = [
      "none",
      "fade",
      "slide",
      "zoom",
      "wipe",
      "swipeHorizontal",
      "swipeVertical",
      "cubeHorizontal",
      "cubeVertical",
    ];
    next.transitionType = randChoice(transitions);
  }

  if (targets.grain) {
    next.showGrain = Math.random() > 0.5;
    next.grainIntensity = Number(randRange(0.05, 0.35).toFixed(2));
  }

  if (targets.riso) {
    next.showRiso = Math.random() > 0.5;
    next.risoOffsetPx = Math.floor(randRange(1, 8));
    next.risoIntensity = Number(randRange(0.3, 0.9).toFixed(2));
  }

  if (targets.halftone) {
    next.showHalftone = Math.random() > 0.5;
    next.halftoneSize = Math.floor(randRange(3, 12));
    next.halftoneAngle = Math.floor(randRange(0, 90));
  }

  if (targets.dithering) {
    next.showDithering = Math.random() > 0.5;
    next.ditheringScale = Math.floor(randRange(1, 4));
    next.ditheringLevels = Math.floor(randRange(2, 6));
  }

  if (targets.inkBleed) {
    next.showInkBleed = Math.random() > 0.5;
    next.inkBleedAmount = Number(randRange(1, 5).toFixed(1));
    next.inkBleedRoughness = Number(randRange(0.2, 0.8).toFixed(2));
  }

  if (targets.paperTexture) {
    next.showPaperTexture = Math.random() > 0.5;
    next.paperRoughness = Number(randRange(0.1, 0.5).toFixed(2));
    next.paperColorDensity = Number(randRange(0.05, 0.3).toFixed(2));
  }

  if (targets.cmyk) {
    next.showCmyk = Math.random() > 0.5;
    next.cmykOffsetFactor = Math.floor(randRange(1, 8));
    next.cmykIntensity = Number(randRange(0.4, 0.9).toFixed(2));
  }

  if (targets.vignette) {
    next.showVignette = Math.random() > 0.5;
    next.vignetteIntensity = Number(randRange(0.2, 0.75).toFixed(2));
    next.vignetteRadius = Number(randRange(0.3, 0.7).toFixed(2));
  }

  if (targets.peripheralBlur) {
    next.showPeripheralBlur = Math.random() > 0.5;
    next.peripheralBlurAmount = Math.floor(randRange(3, 14));
    next.peripheralBlurRadius = Number(randRange(0.2, 0.6).toFixed(2));
  }

  return { nextParams: next };
}
