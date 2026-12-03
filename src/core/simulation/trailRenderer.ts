import type p5 from "p5";
import type {
  RgbColor,
  ThemeDefinition,
  ThemeStyleId,
} from "../../types/sketch";
import { rgba } from "../../utils/colorUtils";

type TrailDrawer = (
  ctx: CanvasRenderingContext2D,
  trail: p5.Vector[],
  theme: ThemeDefinition,
  index: number,
) => void;

function drawHairlineTrail(
  ctx: CanvasRenderingContext2D,
  trail: p5.Vector[],
  color: RgbColor,
  maxAlpha: number,
  minWidth: number,
  maxWidth: number,
  step = 1,
): void {
  const len = trail.length;
  for (let i = 1; i < len; i += step) {
    const t = i / len;
    const alpha = t * t * maxAlpha;
    ctx.strokeStyle = rgba(color, Number(alpha.toFixed(4)));
    ctx.lineWidth = Math.max(minWidth, t * maxWidth);
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
}

function drawGradientRibbonTrail(
  ctx: CanvasRenderingContext2D,
  trail: p5.Vector[],
  color1: RgbColor,
  color2: RgbColor,
  maxAlpha: number,
  minWidth: number,
  maxWidth: number,
): void {
  const len = trail.length;
  for (let i = 1; i < len; i++) {
    const t = i / len;
    const alpha = t * t * maxAlpha;
    const rCol = Math.round(color1[0] + (color2[0] - color1[0]) * t);
    const gCol = Math.round(color1[1] + (color2[1] - color1[1]) * t);
    const bCol = Math.round(color1[2] + (color2[2] - color1[2]) * t);
    ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${alpha.toFixed(4)})`;
    ctx.lineWidth = Math.max(minWidth, t * maxWidth);
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
}

function drawFixedWidthDashedTrail(
  ctx: CanvasRenderingContext2D,
  trail: p5.Vector[],
  color: RgbColor,
  maxAlpha: number,
  lineWidth: number,
): void {
  const len = trail.length;
  for (let i = 1; i < len; i += 2) {
    const t = i / len;
    const alpha = t * t * maxAlpha;
    ctx.strokeStyle = rgba(color, Number(alpha.toFixed(4)));
    ctx.lineWidth = lineWidth;
    ctx.beginPath();
    ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
    ctx.lineTo(trail[i].x, trail[i].y);
    ctx.stroke();
  }
}

const TRAIL_DRAWERS: Partial<Record<ThemeStyleId, TrailDrawer>> = {
  eccentric: (ctx, trail, theme) =>
    drawHairlineTrail(ctx, trail, theme.trailColor, 0.16, 0.6, 1.15),
  kanso: (ctx, trail, theme) =>
    drawHairlineTrail(ctx, trail, theme.trailColor, 0.16, 0.6, 1.15),
  eclipse: (ctx, trail, theme) =>
    drawHairlineTrail(ctx, trail, theme.trailColor, 0.22, 0.6, 1.5),
  moire: (ctx, trail, theme) => {
    const len = trail.length;
    for (let i = 1; i < len; i++) {
      const t = i / len;
      const alpha = t * t * 0.26;
      const pPrev = trail[i - 1];
      const pCurr = trail[i];
      const dx = pCurr.x - pPrev.x;
      const dy = pCurr.y - pPrev.y;
      const mag = Math.hypot(dx, dy) || 1;
      const nx = (-dy / mag) * 2.2;
      const ny = (dx / mag) * 2.2;

      ctx.strokeStyle = rgba(theme.trailColor, Number(alpha.toFixed(4)));
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(pPrev.x + nx, pPrev.y + ny);
      ctx.lineTo(pCurr.x + nx, pCurr.y + ny);
      ctx.moveTo(pPrev.x - nx, pPrev.y - ny);
      ctx.lineTo(pCurr.x - nx, pCurr.y - ny);
      ctx.stroke();
    }
  },
  poise: (ctx, trail, theme) => {
    const len = trail.length;
    for (let i = 0; i < len; i += 3) {
      const t = i / len;
      const alpha = t * t * 0.34;
      ctx.beginPath();
      ctx.arc(trail[i].x, trail[i].y, 1.15, 0, Math.PI * 2);
      ctx.fillStyle = rgba(theme.trailColor, Number(alpha.toFixed(4)));
      ctx.fill();
    }
  },
  aura: (ctx, trail, theme) =>
    drawGradientRibbonTrail(
      ctx,
      trail,
      theme.trailColor,
      theme.trailColor2 ?? theme.trailColor,
      0.28,
      0.8,
      2.6,
    ),
  alabaster: (ctx, trail, theme) =>
    drawFixedWidthDashedTrail(ctx, trail, theme.trailColor, 0.28, 1.1),
  aurora: (ctx, trail, theme) =>
    drawGradientRibbonTrail(
      ctx,
      trail,
      theme.trailColor,
      theme.trailColor2 ?? theme.trailColor,
      0.42,
      0.9,
      3.2,
    ),
  bauhaus: (ctx, trail, theme, index) => {
    const palette = theme.bauhausPalette ?? [];
    const bCol =
      palette.length > 0 ? palette[index % palette.length] : undefined;
    const len = trail.length;
    for (let i = 0; i < len; i += 3) {
      const t = i / len;
      const alpha = t * t * 0.42;
      const dotR = Math.max(1.0, t * 2.2);
      ctx.beginPath();
      ctx.arc(trail[i].x, trail[i].y, dotR, 0, Math.PI * 2);
      ctx.fillStyle =
        i % 6 === 0 && bCol
          ? rgba(bCol.arc, Number((alpha * 1.1).toFixed(4)))
          : rgba(theme.trailColor, Number(alpha.toFixed(4)));
      ctx.fill();
    }
  },
  comet: (ctx, trail, theme) => {
    const len = trail.length;
    const trailCore = theme.trailCore ?? theme.trailColor;
    for (let i = 1; i < len; i++) {
      const t = i / len;
      const alpha = t * t * 0.48;
      ctx.strokeStyle = rgba(theme.trailColor, Number(alpha.toFixed(4)));
      ctx.lineWidth = Math.max(1.0, t * 4.4);
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();

      ctx.strokeStyle = rgba(trailCore, Number((alpha * 0.8).toFixed(4)));
      ctx.lineWidth = Math.max(0.5, t * 1.4);
      ctx.beginPath();
      ctx.moveTo(trail[i - 1].x, trail[i - 1].y);
      ctx.lineTo(trail[i].x, trail[i].y);
      ctx.stroke();
    }
  },
  cyber: (ctx, trail, theme) =>
    drawFixedWidthDashedTrail(ctx, trail, theme.trailColor, 0.45, 1.4),
  swallow: (ctx, trail, theme) =>
    drawHairlineTrail(ctx, trail, theme.trailColor, 0.34, 0.7, 2.2),
  prism: (ctx, trail, theme) =>
    drawHairlineTrail(ctx, trail, theme.trailColor, 0.24, 0.8, 2.0),
};

export function drawMoverTrail(
  ctx: CanvasRenderingContext2D,
  trail: p5.Vector[],
  theme: ThemeDefinition,
  index: number,
): void {
  if (trail.length < 2) return;

  ctx.save();
  ctx.lineCap = "round";

  const drawer = TRAIL_DRAWERS[theme.style];
  if (drawer) {
    drawer(ctx, trail, theme, index);
  } else {
    drawHairlineTrail(ctx, trail, theme.trailColor, 0.28, 0.8, 2.0);
  }

  ctx.restore();
}
