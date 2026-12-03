import { useAtom } from "jotai";
import type p5 from "p5";
import type React from "react";
import { useEffect, useRef } from "react";
import { PALETTES } from "../constants/palettes";
import { getThemeColorsForParams } from "../constants/themes";
import {
  type SketchConfigFile,
  exportJsonSettings,
} from "../core/exporter";
import { rearrangeSimulation } from "../core/starterSketch";
import {
  autoRandomIntervalMsAtom,
  historyPointerAtom,
  historyStackAtom,
  isAutoRandomActiveAtom,
  isPanelOpenAtom,
  randomTargetsAtom,
  sketchParamsAtom,
} from "../state/sketchStore";
import type {
  SketchParamValue,
  SketchParameters,
  ThemeStyleId,
} from "../types/sketch";
import { buildRandomizedParameters } from "../utils/randomizerUtils";

interface UseSketchHandlersResult {
  handleParamChange: (
    key: keyof SketchParameters,
    val: SketchParamValue,
  ) => void;
  handleSelectTheme: (themeStyle: ThemeStyleId) => void;
  handleRearrange: () => void;
  handleApplyPalette: (paletteIndex: number) => void;
  handlePickRandomPalette: () => void;
  handleShufflePaletteColors: () => void;
  handleGenerateGradientTheme: (baseHex: string) => void;
  randomizeSelectedParameters: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  handleImportJson: (event: React.ChangeEvent<HTMLInputElement>) => void;
  handleExportJson: () => void;
}

const COLOR_PARAM_KEYS: ReadonlyArray<keyof SketchParameters> = [
  "backgroundColor",
  "primaryColor",
  "secondaryColor",
  "accentColor",
];

export function useSketchHandlers(
  p5InstanceRef: React.RefObject<p5 | null>,
): UseSketchHandlersResult {
  const [params, setParams] = useAtom(sketchParamsAtom);
  const [historyStack, setHistoryStack] = useAtom(historyStackAtom);
  const [historyPointer, setHistoryPointer] = useAtom(historyPointerAtom);
  useAtom(isPanelOpenAtom);

  const [randomTargets, setRandomTargets] = useAtom(randomTargetsAtom);
  const [intervalMs] = useAtom(autoRandomIntervalMsAtom);
  const [isAutoRandomActive] = useAtom(isAutoRandomActiveAtom);

  const paramsRef = useRef(params);
  const randomTargetsRef = useRef(randomTargets);

  useEffect(() => {
    paramsRef.current = params;
  }, [params]);

  useEffect(() => {
    randomTargetsRef.current = randomTargets;
  }, [randomTargets]);

  const pushHistory = (newParams: SketchParameters) => {
    setHistoryStack((prev) => {
      const sliced = prev.slice(0, historyPointer + 1);
      const updated = [...sliced, JSON.parse(JSON.stringify(newParams))];
      if (updated.length > 50) updated.shift();
      return updated;
    });
    setHistoryPointer((prev) => Math.min(prev + 1, 49));
  };

  const handleParamChange = (
    key: keyof SketchParameters,
    val: SketchParamValue,
  ) => {
    setParams((prev) => {
      const next: SketchParameters = {
        ...prev,
        [key]: val,
        ...(COLOR_PARAM_KEYS.includes(key)
          ? { useCustomPalette: true }
          : {}),
      };
      pushHistory(next);
      return next;
    });
  };

  const handleSelectTheme = (themeStyle: ThemeStyleId) => {
    const themeColors = getThemeColorsForParams(themeStyle);
    setParams((prev) => {
      const next: SketchParameters = {
        ...prev,
        themeStyle,
        useCustomPalette: false,
        ...themeColors,
      };
      pushHistory(next);
      return next;
    });
  };

  const handleRearrange = () => {
    if (p5InstanceRef.current) {
      rearrangeSimulation(
        p5InstanceRef.current,
        paramsRef.current.moverCount,
        paramsRef.current.arenaShape,
      );
    }
  };

  const handleApplyPalette = (paletteIndex: number) => {
    const pal = PALETTES[paletteIndex] || PALETTES[0];
    const colors = pal.colors;

    setParams((prev) => {
      const next: SketchParameters = {
        ...prev,
        paletteIndex,
        useCustomPalette: true,
        backgroundColor: colors[0]?.hex || "#FFFFFF",
        primaryColor: colors[1]?.hex || "#000000",
        secondaryColor: colors[2]?.hex || colors[1]?.hex || "#888888",
        accentColor: colors[3]?.hex || colors[0]?.hex || "#FF0055",
      };
      pushHistory(next);
      return next;
    });
  };

  const handlePickRandomPalette = () => {
    const palIdx = Math.floor(Math.random() * PALETTES.length);
    handleApplyPalette(palIdx);
  };

  const handleShufflePaletteColors = () => {
    const pal = PALETTES[params.paletteIndex] || PALETTES[0];
    const shuffled = [...pal.colors].sort(() => Math.random() - 0.5);

    setParams((prev) => {
      const next: SketchParameters = {
        ...prev,
        useCustomPalette: true,
        backgroundColor: shuffled[0]?.hex || "#FFFFFF",
        primaryColor: shuffled[1]?.hex || "#000000",
        secondaryColor: shuffled[2]?.hex || shuffled[1]?.hex || "#888888",
        accentColor: shuffled[3]?.hex || shuffled[0]?.hex || "#FF0055",
      };
      pushHistory(next);
      return next;
    });
  };

  const handleGenerateGradientTheme = (baseHex: string) => {
    const hexToRgb = (hex: string) => {
      const num = Number.parseInt(hex.replace("#", ""), 16);
      return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
    };
    const rgbToHex = (r: number, g: number, b: number) => {
      return `#${[r, g, b]
        .map((x) =>
          Math.max(0, Math.min(255, Math.round(x)))
            .toString(16)
            .padStart(2, "0"),
        )
        .join("")}`;
    };

    const [r, g, b] = hexToRgb(baseHex);

    const bg = rgbToHex(
      Math.min(255, r * 0.2 + 200),
      Math.min(255, g * 0.2 + 200),
      Math.min(255, b * 0.2 + 200),
    );
    const prim = rgbToHex(r, g, b);
    const sec = rgbToHex(r * 0.6, g * 0.6, b * 0.6);
    const acc = rgbToHex(
      Math.min(255, 255 - r),
      Math.min(255, 255 - g),
      Math.min(255, 255 - b),
    );

    setParams((prev) => {
      const next: SketchParameters = {
        ...prev,
        useCustomPalette: true,
        backgroundColor: bg,
        primaryColor: prim,
        secondaryColor: sec,
        accentColor: acc,
      };
      pushHistory(next);
      return next;
    });
  };

  const randomizeSelectedParameters = () => {
    const { nextParams } = buildRandomizedParameters(
      paramsRef.current,
      randomTargetsRef.current,
      p5InstanceRef.current || undefined,
    );

    setParams(nextParams);
    pushHistory(nextParams);

    if (randomTargetsRef.current.randomSeed && p5InstanceRef.current) {
      rearrangeSimulation(
        p5InstanceRef.current,
        nextParams.moverCount,
        nextParams.arenaShape,
      );
    }
  };

  const handleUndo = () => {
    if (historyPointer > 0) {
      const nextPointer = historyPointer - 1;
      const targetParams = historyStack[nextPointer];
      setHistoryPointer(nextPointer);
      setParams(JSON.parse(JSON.stringify(targetParams)));
    }
  };

  const handleRedo = () => {
    if (historyPointer < historyStack.length - 1) {
      const nextPointer = historyPointer + 1;
      const targetParams = historyStack[nextPointer];
      setHistoryPointer(nextPointer);
      setParams(JSON.parse(JSON.stringify(targetParams)));
    }
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const data = JSON.parse(text) as SketchConfigFile;
        if (data.params) {
          setParams(data.params);
          pushHistory(data.params);
        }
        if (data.randomTargets) {
          setRandomTargets(data.randomTargets);
        }
      } catch (err) {
        console.error("Failed to import JSON file", err);
      }
    };
    reader.readAsText(file);
  };

  const handleExportJson = () => {
    exportJsonSettings(params, undefined, randomTargets);
  };

  useEffect(() => {
    if (!isAutoRandomActive) return;

    const timer = setInterval(() => {
      randomizeSelectedParameters();
    }, intervalMs);

    return () => clearInterval(timer);
  }, [isAutoRandomActive, intervalMs]);

  return {
    handleParamChange,
    handleSelectTheme,
    handleRearrange,
    handleApplyPalette,
    handlePickRandomPalette,
    handleShufflePaletteColors,
    handleGenerateGradientTheme,
    randomizeSelectedParameters,
    handleUndo,
    handleRedo,
    handleImportJson,
    handleExportJson,
  };
}
