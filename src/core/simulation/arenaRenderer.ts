import type {
  ArenaShape,
  RgbColor,
  ThemeDefinition,
  ThemeStyleId,
} from "../../types/sketch";
import { rgba } from "../../utils/colorUtils";

type ArenaStyleDrawer = (
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  theme: ThemeDefinition,
  shape: ArenaShape,
) => void;

interface PerimeterSample {
  x: number;
  y: number;
  nx: number;
  ny: number;
}

function traceBoundary(
  ctx: CanvasRenderingContext2D,
  shape: ArenaShape,
  cx: number,
  cy: number,
  r: number,
): void {
  ctx.beginPath();
  if (shape === "square") {
    ctx.rect(cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  }
}

function strokeBoundary(
  ctx: CanvasRenderingContext2D,
  shape: ArenaShape,
  cx: number,
  cy: number,
  radius: number,
  strokeStyle: string | CanvasGradient,
  lineWidth: number,
): void {
  traceBoundary(ctx, shape, cx, cy, radius);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
}

function getBoundaryPoint(
  shape: ArenaShape,
  cx: number,
  cy: number,
  r: number,
  angle: number,
): { x: number; y: number } {
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  if (shape === "circle") {
    return { x: cx + cosA * r, y: cy + sinA * r };
  }
  const denom = Math.max(Math.abs(cosA), Math.abs(sinA)) || 1;
  const dist = r / denom;
  return { x: cx + cosA * dist, y: cy + sinA * dist };
}

/**
 * Samples a point and outward unit normal along the boundary perimeter for t in [0, 1),
 * starting from the right midpoint (+X) and progressing clockwise.
 */
function getPerimeterSample(
  shape: ArenaShape,
  cx: number,
  cy: number,
  r: number,
  t: number,
): PerimeterSample {
  const wrapped = ((t % 1) + 1) % 1;
  if (shape === "circle") {
    const angle = wrapped * Math.PI * 2;
    const nx = Math.cos(angle);
    const ny = Math.sin(angle);
    return { x: cx + nx * r, y: cy + ny * r, nx, ny };
  }

  // Square perimeter broken into 4 edges starting at (+r, 0) clockwise
  const pos = wrapped * 4;
  if (pos < 0.5) {
    // Right edge bottom half: (+r, 0 -> +r)
    const y = (pos / 0.5) * r;
    return { x: cx + r, y: cy + y, nx: 1, ny: 0 };
  }
  if (pos < 1.5) {
    // Bottom edge: (+r -> -r, +r)
    const u = pos - 0.5;
    return { x: cx + r - u * 2 * r, y: cy + r, nx: 0, ny: 1 };
  }
  if (pos < 2.5) {
    // Left edge: (-r, +r -> -r)
    const u = pos - 1.5;
    return { x: cx - r, y: cy + r - u * 2 * r, nx: -1, ny: 0 };
  }
  if (pos < 3.5) {
    // Top edge: (-r -> +r, -r)
    const u = pos - 2.5;
    return { x: cx - r + u * 2 * r, y: cy - r, nx: 0, ny: -1 };
  }
  // Right edge top half: (+r, -r -> 0)
  const u = pos - 3.5;
  return { x: cx + r, y: cy - r + u * 2 * r, nx: 1, ny: 0 };
}

function drawCrosshair(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  halfLen: number,
  strokeStyle: string,
  lineWidth: number,
): void {
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(cx - halfLen, cy);
  ctx.lineTo(cx + halfLen, cy);
  ctx.moveTo(cx, cy - halfLen);
  ctx.lineTo(cx, cy + halfLen);
  ctx.stroke();
}

function fillDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fillStyle: string,
): void {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fillStyle;
  ctx.fill();
}

const ARENA_STYLE_DRAWERS: Record<ThemeStyleId, ArenaStyleDrawer> = {
  eccentric: (ctx, cx, cy, r, theme, shape) => {
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r * 0.618,
      rgba(theme.guideLine, 0.08),
      0.8,
    );
    fillDot(ctx, cx, cy, 1.8, rgba(theme.guideLine, 0.28));
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.72),
      1.25,
    );
  },

  eclipse: (ctx, cx, cy, r, theme, shape) => {
    strokeBoundary(ctx, shape, cx, cy, r, rgba(theme.arenaGlow, 0.07), 8);
    for (let i = 0; i < 4; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r, i / 4);
      ctx.strokeStyle = rgba(theme.arenaStroke, 0.35);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(sample.x + sample.nx * 3, sample.y + sample.ny * 3);
      ctx.lineTo(sample.x + sample.nx * 8, sample.y + sample.ny * 8);
      ctx.stroke();
    }
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.42),
      1.05,
    );
  },

  kanso: (ctx, cx, cy, r, theme, shape) => {
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.36),
      1.1,
    );
    fillDot(ctx, cx, cy, 1.4, rgba(theme.sumi ?? theme.arenaStroke, 0.2));
  },

  moire: (ctx, cx, cy, r, theme, shape) => {
    drawCrosshair(ctx, cx, cy, r, rgba(theme.guideLine, 0.09), 0.7);
    strokeBoundary(ctx, shape, cx, cy, r, rgba(theme.arenaGlow, 0.1), 5);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.56),
      1.1,
    );
  },

  poise: (ctx, cx, cy, r, theme, shape) => {
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r + 6,
      rgba(theme.arenaStroke, 0.1),
      0.8,
    );
    const signalOrange = theme.braunOrange ?? theme.arenaGlow;
    for (let i = 0; i < 12; i++) {
      // Start at 12 o'clock (t = 0.75)
      const sample = getPerimeterSample(
        shape,
        cx,
        cy,
        r + 6,
        0.75 + i / 12,
      );
      fillDot(
        ctx,
        sample.x,
        sample.y,
        i === 0 ? 2.1 : 1.15,
        i === 0
          ? `rgb(${signalOrange.join(",")})`
          : rgba(theme.arenaStroke, 0.36),
      );
    }
    drawCrosshair(ctx, cx, cy, 5, rgba(theme.guideLine, 0.24), 0.8);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.72),
      1.35,
    );
  },

  aura: (ctx, cx, cy, r, theme, shape) => {
    const opalMid = theme.opalMid ?? [233, 213, 255];
    const opalEdge = theme.opalEdge ?? [186, 230, 253];
    const opalWarm = theme.opalWarm ?? [254, 215, 170];

    const gradRadius = shape === "square" ? r * Math.SQRT2 : r;
    const ambientGrad = ctx.createRadialGradient(
      cx,
      cy,
      r * 0.78,
      cx,
      cy,
      gradRadius,
    );
    ambientGrad.addColorStop(0, rgba(opalMid, 0));
    ambientGrad.addColorStop(1, rgba(opalEdge, 0.08));
    traceBoundary(ctx, shape, cx, cy, r);
    ctx.fillStyle = ambientGrad;
    ctx.fill();

    const rimGrad = ctx.createLinearGradient(
      cx - r,
      cy - r,
      cx + r,
      cy + r,
    );
    rimGrad.addColorStop(0, rgba(opalMid, 0.42));
    rimGrad.addColorStop(0.5, rgba(opalEdge, 0.38));
    rimGrad.addColorStop(1, rgba(opalWarm, 0.38));

    strokeBoundary(ctx, shape, cx, cy, r, rgba(theme.arenaGlow, 0.1), 10);
    strokeBoundary(ctx, shape, cx, cy, r, rimGrad, 1.2);
  },

  obsidian: (ctx, cx, cy, r, theme, shape) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.11);
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    traceBoundary(ctx, shape, cx, cy, r * 0.52);
    ctx.stroke();

    ctx.setLineDash([]);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r * 0.84,
      rgba(theme.guideLine, 0.07),
      1,
    );

    const crossLen = Math.max(7, r * 0.036);
    drawCrosshair(ctx, cx, cy, crossLen, rgba(theme.guideLine, 0.28), 0.9);
    strokeBoundary(
      ctx,
      "circle",
      cx,
      cy,
      crossLen * 0.45,
      rgba(theme.guideLine, 0.28),
      0.9,
    );

    const tickColor = theme.arenaTick ?? theme.arenaStroke;
    const tickCount = 72;
    const majorTickLen = Math.max(6, r * 0.028);
    const minorTickLen = Math.max(2.5, r * 0.012);
    for (let i = 0; i < tickCount; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r, i / tickCount);
      const isCardinal = i % 18 === 0;
      const isMajor = i % 6 === 0;
      const inward = isMajor ? majorTickLen : minorTickLen;
      const outward = isCardinal ? majorTickLen * 0.55 : 0;

      ctx.strokeStyle = rgba(
        tickColor,
        isCardinal ? 0.65 : isMajor ? 0.4 : 0.16,
      );
      ctx.lineWidth = isCardinal ? 1.3 : isMajor ? 1.1 : 0.75;
      ctx.beginPath();
      ctx.moveTo(
        sample.x - sample.nx * inward,
        sample.y - sample.ny * inward,
      );
      ctx.lineTo(
        sample.x + sample.nx * outward,
        sample.y + sample.ny * outward,
      );
      ctx.stroke();
    }

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaGlow, 0.14),
      6.5,
    );
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.72),
      1.4,
    );
  },

  alabaster: (ctx, cx, cy, r, theme, shape) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.08);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    const diag = shape === "square" ? r : r * Math.SQRT1_2;
    ctx.moveTo(cx - diag, cy - diag);
    ctx.lineTo(cx + diag, cy + diag);
    ctx.moveTo(cx + diag, cy - diag);
    ctx.lineTo(cx - diag, cy + diag);
    ctx.stroke();

    ctx.strokeStyle = rgba(theme.guideLine, 0.13);
    ctx.setLineDash([4, 5]);
    traceBoundary(ctx, shape, cx, cy, r * 0.618);
    ctx.stroke();
    ctx.setLineDash([]);

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r + 5.5,
      rgba(theme.arenaStroke, 0.2),
      0.8,
    );

    const tickColor = theme.arenaTick ?? theme.arenaStroke;
    for (let i = 0; i < 24; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r, i / 24);
      const isMajor = i % 2 === 0;
      const inward = isMajor ? 4 : 2;
      const outward = isMajor ? 5.5 : 2;
      ctx.strokeStyle = rgba(tickColor, isMajor ? 0.5 : 0.24);
      ctx.lineWidth = isMajor ? 1.0 : 0.7;
      ctx.beginPath();
      ctx.moveTo(
        sample.x - sample.nx * inward,
        sample.y - sample.ny * inward,
      );
      ctx.lineTo(
        sample.x + sample.nx * outward,
        sample.y + sample.ny * outward,
      );
      ctx.stroke();
    }

    strokeBoundary(
      ctx,
      "circle",
      cx,
      cy,
      3.2,
      rgba(theme.arenaStroke, 0.35),
      1,
    );
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.82),
      1.5,
    );
  },

  aurora: (ctx, cx, cy, r, theme, shape) => {
    const accent = theme.arenaAccent ?? [52, 211, 153];
    const crystalB = theme.triCrystalB ?? [56, 189, 248];
    const tickColor = theme.arenaTick ?? theme.arenaStroke;

    const gradRadius = shape === "square" ? r * Math.SQRT2 : r;
    const haloGrad = ctx.createRadialGradient(
      cx,
      cy,
      r * 0.65,
      cx,
      cy,
      gradRadius,
    );
    haloGrad.addColorStop(0, rgba(accent, 0));
    haloGrad.addColorStop(0.82, rgba(theme.arenaGlow, 0.05));
    haloGrad.addColorStop(1, rgba(accent, 0.14));
    traceBoundary(ctx, shape, cx, cy, r);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    const dotCount = 60;
    for (let i = 0; i < dotCount; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r, i / dotCount);
      const isMajor = i % 5 === 0;
      const inset = isMajor ? 7.5 : 5.5;
      fillDot(
        ctx,
        sample.x - sample.nx * inset,
        sample.y - sample.ny * inset,
        isMajor ? 1.5 : 0.85,
        isMajor ? rgba(accent, 0.55) : rgba(tickColor, 0.25),
      );
    }

    const starR = Math.max(5, r * 0.025);
    drawCrosshair(ctx, cx, cy, starR, rgba(theme.arenaGlow, 0.35), 1);

    const rimGrad = ctx.createLinearGradient(
      cx - r,
      cy - r,
      cx + r,
      cy + r,
    );
    rimGrad.addColorStop(0, rgba(theme.arenaGlow, 0.85));
    rimGrad.addColorStop(0.5, rgba(accent, 0.78));
    rimGrad.addColorStop(1, rgba(crystalB, 0.85));

    strokeBoundary(ctx, shape, cx, cy, r, rgba(theme.arenaGlow, 0.18), 8);
    strokeBoundary(ctx, shape, cx, cy, r, rimGrad, 1.6);
  },

  compass: (ctx, cx, cy, r, theme, shape) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 0.8;
    traceBoundary(ctx, shape, cx, cy, r * 0.36);
    ctx.stroke();
    traceBoundary(ctx, shape, cx, cy, r * 0.72);
    ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const isCard = i % 4 === 0;
      const startPt = isCard
        ? { x: cx + Math.cos(angle) * 10, y: cy + Math.sin(angle) * 10 }
        : getBoundaryPoint(shape, cx, cy, r * 0.36, angle);
      const endPt = getBoundaryPoint(shape, cx, cy, r, angle);

      ctx.strokeStyle = rgba(theme.guideLine, isCard ? 0.2 : 0.09);
      ctx.lineWidth = isCard ? 0.9 : 0.65;
      ctx.beginPath();
      ctx.moveTo(startPt.x, startPt.y);
      ctx.lineTo(endPt.x, endPt.y);
      ctx.stroke();
    }

    const roseR = Math.max(8, r * 0.048);
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rad = i % 2 === 0 ? roseR : roseR * 0.28;
      const px = cx + Math.cos(ang) * rad;
      const py = cy + Math.sin(ang) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(theme.arenaStroke, 0.22);
    ctx.fill();

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r + 5,
      rgba(theme.arenaStroke, 0.32),
      1.0,
    );

    const tickColor = theme.arenaTick ?? theme.arenaStroke;
    for (let i = 0; i < 72; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r, i / 72);
      const isMajor = i % 9 === 0;
      const inward = isMajor ? 6 : 2.5;
      const outward = isMajor ? 5 : 1.5;
      ctx.strokeStyle = rgba(tickColor, isMajor ? 0.72 : 0.26);
      ctx.lineWidth = isMajor ? 1.3 : 0.7;
      ctx.beginPath();
      ctx.moveTo(
        sample.x - sample.nx * inward,
        sample.y - sample.ny * inward,
      );
      ctx.lineTo(
        sample.x + sample.nx * outward,
        sample.y + sample.ny * outward,
      );
      ctx.stroke();
    }

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.85),
      1.8,
    );
  },

  swallow: (ctx, cx, cy, r, theme, shape) => {
    const vermilion = theme.vermilion ?? theme.arenaGlow;
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r * 0.66,
      rgba(theme.guideLine, 0.11),
      0.8,
    );
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r + 4.5,
      rgba(theme.arenaStroke, 0.26),
      0.85,
    );

    ctx.strokeStyle = rgba(vermilion, 0.78);
    ctx.lineWidth = 2.0;
    if (shape === "square") {
      const outer = r + 4.5;
      const seg = r * 0.38;
      ctx.beginPath();
      ctx.moveTo(cx - outer, cy - outer + seg);
      ctx.lineTo(cx - outer, cy - outer);
      ctx.lineTo(cx - outer + seg, cy - outer);
      ctx.moveTo(cx + outer, cy + outer - seg);
      ctx.lineTo(cx + outer, cy + outer);
      ctx.lineTo(cx + outer - seg, cy + outer);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, r + 4.5, -Math.PI * 0.75, -Math.PI * 0.35);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx, cy, r + 4.5, Math.PI * 0.25, Math.PI * 0.65);
      ctx.stroke();
    }

    const d = Math.max(4, r * 0.02);
    ctx.beginPath();
    ctx.moveTo(cx, cy - d);
    ctx.lineTo(cx + d, cy);
    ctx.lineTo(cx, cy + d);
    ctx.lineTo(cx - d, cy);
    ctx.closePath();
    ctx.strokeStyle = rgba(theme.arenaStroke, 0.35);
    ctx.lineWidth = 1;
    ctx.stroke();

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.78),
      1.5,
    );
  },

  comet: (ctx, cx, cy, r, theme, shape) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 0.85;
    ctx.setLineDash([1.5, 6]);
    traceBoundary(ctx, shape, cx, cy, r * 0.42);
    ctx.stroke();
    traceBoundary(ctx, shape, cx, cy, r * 0.76);
    ctx.stroke();
    ctx.setLineDash([]);

    const starRgb: RgbColor = theme.trailCore ?? [210, 240, 255];
    for (let i = 0; i < 28; i++) {
      const ang = (i * 2.39996) % (Math.PI * 2);
      const frac = 0.14 + ((i * 0.61803) % 0.8);
      const pt = getBoundaryPoint(shape, cx, cy, r * frac, ang);
      const starSize = i % 5 === 0 ? 1.45 : 0.85;
      fillDot(
        ctx,
        pt.x,
        pt.y,
        starSize,
        rgba(starRgb, i % 5 === 0 ? 0.38 : 0.18),
      );
    }

    strokeBoundary(ctx, shape, cx, cy, r, rgba(theme.arenaGlow, 0.2), 9);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.82),
      1.5,
    );
  },

  prism: (ctx, cx, cy, r, theme, shape) => {
    const accentBlue = theme.accentBlue ?? theme.arenaGlow;
    const accentRose = theme.accentRose ?? theme.circleTangent.glow;

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r * 0.5,
      rgba(theme.guideLine, 0.08),
      1,
    );

    for (let i = 0; i < 4; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r + 7, i / 4);
      fillDot(
        ctx,
        sample.x,
        sample.y,
        2.2,
        i % 2 === 0 ? rgba(accentBlue, 0.72) : rgba(accentRose, 0.65),
      );
    }

    drawCrosshair(ctx, cx, cy, 5, rgba(theme.guideLine, 0.25), 1);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.28),
      1.4,
    );
  },

  cyber: (ctx, cx, cy, r, theme, shape) => {
    const hudPrimary = theme.hudPrimary ?? theme.arenaStroke;
    const hudAmber = theme.hudAmber ?? theme.circleTangent.glow;

    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 0.85;
    for (const ratio of [0.25, 0.5, 0.75]) {
      traceBoundary(ctx, shape, cx, cy, r * ratio);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();

    for (let i = 0; i < 36; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r, i / 36);
      const isMajor = i % 3 === 0;
      const inward = isMajor ? 7 : 3;
      ctx.strokeStyle = rgba(hudPrimary, isMajor ? 0.62 : 0.24);
      ctx.lineWidth = isMajor ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(
        sample.x - sample.nx * inward,
        sample.y - sample.ny * inward,
      );
      ctx.lineTo(sample.x, sample.y);
      ctx.stroke();
    }

    strokeBoundary(ctx, shape, cx, cy, r, rgba(theme.arenaGlow, 0.2), 7);
    strokeBoundary(ctx, shape, cx, cy, r, rgba(hudPrimary, 0.86), 1.5);

    ctx.strokeStyle = rgba(hudAmber, 0.85);
    ctx.lineWidth = 2.2;
    if (shape === "square") {
      const outer = r + 5;
      const seg = Math.max(10, r * 0.12);
      for (const sx of [-1, 1]) {
        for (const sy of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(cx + sx * outer, cy + sy * (outer - seg));
          ctx.lineTo(cx + sx * outer, cy + sy * outer);
          ctx.lineTo(cx + sx * (outer - seg), cy + sy * outer);
          ctx.stroke();
        }
      }
    } else {
      for (let i = 0; i < 4; i++) {
        const base = (i / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(cx, cy, r + 5, base - 0.14, base + 0.14);
        ctx.stroke();
      }
    }
  },

  amber: (ctx, cx, cy, r, theme, shape) => {
    const sunGold = theme.sunGold ?? theme.arenaStroke;
    const sunTerra = theme.sunTerra ?? theme.arenaGlow;

    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r * 0.58,
      rgba(theme.guideLine, 0.16),
      1,
    );

    ctx.beginPath();
    ctx.moveTo(cx - r * 0.88, cy);
    ctx.lineTo(cx + r * 0.88, cy);
    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 1;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const sample = getPerimeterSample(shape, cx, cy, r + 6.5, i / 12);
      fillDot(
        ctx,
        sample.x,
        sample.y,
        i % 3 === 0 ? 2.4 : 1.3,
        i % 3 === 0 ? rgba(sunGold, 0.82) : rgba(sunTerra, 0.52),
      );
    }

    strokeBoundary(ctx, shape, cx, cy, r, rgba(sunTerra, 0.2), 7);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.84),
      1.7,
    );
  },

  bauhaus: (ctx, cx, cy, r, theme, shape) => {
    drawCrosshair(ctx, cx, cy, r * 0.92, rgba(theme.guideLine, 0.14), 1);
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r * 0.48,
      rgba(theme.guideLine, 0.11),
      1,
    );

    const bCol0 = theme.bauhausPalette?.[0];
    const redCol: RgbColor = bCol0 ? bCol0.lead : [204, 46, 36];
    const blueCol: RgbColor = bCol0 ? bCol0.back : [29, 78, 216];
    const yellowCol: RgbColor = bCol0 ? bCol0.side : [232, 166, 28];

    ctx.lineCap = "butt";
    if (shape === "square") {
      const outer = r + 6;
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = rgba(redCol, 0.82);
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.15, cy - outer);
      ctx.lineTo(cx + outer, cy - outer);
      ctx.lineTo(cx + outer, cy - r * 0.2);
      ctx.stroke();

      ctx.strokeStyle = rgba(blueCol, 0.82);
      ctx.beginPath();
      ctx.moveTo(cx - r * 0.15, cy + outer);
      ctx.lineTo(cx - outer, cy + outer);
      ctx.lineTo(cx - outer, cy + r * 0.2);
      ctx.stroke();

      ctx.strokeStyle = rgba(yellowCol, 0.85);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + outer, cy + r * 0.12);
      ctx.lineTo(cx + outer, cy + r * 0.55);
      ctx.stroke();
    } else {
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = rgba(redCol, 0.82);
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, -Math.PI * 0.42, -Math.PI * 0.08);
      ctx.stroke();

      ctx.strokeStyle = rgba(blueCol, 0.82);
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, Math.PI * 0.58, Math.PI * 0.92);
      ctx.stroke();

      ctx.strokeStyle = rgba(yellowCol, 0.85);
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 6, Math.PI * 0.06, Math.PI * 0.24);
      ctx.stroke();
    }

    fillDot(ctx, cx, cy, 2.5, rgba(theme.arenaStroke, 0.45));
    strokeBoundary(
      ctx,
      shape,
      cx,
      cy,
      r,
      rgba(theme.arenaStroke, 0.92),
      2.1,
    );
  },
};

/**
 * Renders the circular or square simulation arena according to the active theme.
 */
export function drawArena(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  theme: ThemeDefinition,
  shape: ArenaShape = "circle",
): void {
  ctx.save();

  const gradRadius = shape === "square" ? r * Math.SQRT2 : r;
  const bgGrad = ctx.createRadialGradient(
    cx,
    cy,
    r * 0.04,
    cx,
    cy,
    gradRadius,
  );
  bgGrad.addColorStop(0, `rgb(${theme.arenaInner.join(",")})`);
  bgGrad.addColorStop(1, `rgb(${theme.arenaOuter.join(",")})`);
  traceBoundary(ctx, shape, cx, cy, r);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  const drawer =
    ARENA_STYLE_DRAWERS[theme.style] ?? ARENA_STYLE_DRAWERS.bauhaus;
  drawer(ctx, cx, cy, r, theme, shape);

  ctx.restore();
}
