import type { SketchParameters } from "../../types/sketch";

export interface LayoutMetrics {
  paddingHorizontal: number;
  paddingVertical: number;
  usableWidth: number;
  usableHeight: number;
  centerX: number;
  centerY: number;
}

/**
 * Calculates uniform layout metrics for rendering canvas elements accurately fitting the usable area.
 */
export function getLayoutMetrics(
  canvasWidth: number,
  canvasHeight: number,
  params: SketchParameters,
): LayoutMetrics {
  const basePaddingX = params.canvasPadding;
  const basePaddingY = params.canvasPadding;

  const availWidth = Math.max(10, canvasWidth - basePaddingX * 2);
  const availHeight = Math.max(10, canvasHeight - basePaddingY * 2);

  let usableWidth = availWidth;
  let usableHeight = availHeight;

  const targetRatio = params.canvasAspectRatio;
  if (targetRatio && targetRatio > 0) {
    if (availWidth / availHeight > targetRatio) {
      usableWidth = availHeight * targetRatio;
    } else {
      usableHeight = availWidth / targetRatio;
    }
  }

  const paddingHorizontal = (canvasWidth - usableWidth) / 2;
  const paddingVertical = (canvasHeight - usableHeight) / 2;

  return {
    paddingHorizontal,
    paddingVertical,
    usableWidth,
    usableHeight,
    centerX: canvasWidth / 2,
    centerY: canvasHeight / 2,
  };
}
