import type {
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
) => void;

function strokeCircle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  strokeStyle: string | CanvasGradient,
  lineWidth: number,
): void {
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.strokeStyle = strokeStyle;
  ctx.lineWidth = lineWidth;
  ctx.stroke();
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
  eccentric: (ctx, cx, cy, r, theme) => {
    strokeCircle(ctx, cx, cy, r * 0.618, rgba(theme.guideLine, 0.08), 0.8);
    fillDot(ctx, cx, cy, 1.8, rgba(theme.guideLine, 0.28));
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.72), 1.25);
  },

  eclipse: (ctx, cx, cy, r, theme) => {
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.07), 8);
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      ctx.strokeStyle = rgba(theme.arenaStroke, 0.35);
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(ang) * (r + 3),
        cy + Math.sin(ang) * (r + 3),
      );
      ctx.lineTo(
        cx + Math.cos(ang) * (r + 8),
        cy + Math.sin(ang) * (r + 8),
      );
      ctx.stroke();
    }
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.42), 1.05);
  },

  kanso: (ctx, cx, cy, r, theme) => {
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.36), 1.1);
    fillDot(ctx, cx, cy, 1.4, rgba(theme.sumi ?? theme.arenaStroke, 0.2));
  },

  moire: (ctx, cx, cy, r, theme) => {
    drawCrosshair(ctx, cx, cy, r, rgba(theme.guideLine, 0.09), 0.7);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.1), 5);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.56), 1.1);
  },

  poise: (ctx, cx, cy, r, theme) => {
    strokeCircle(ctx, cx, cy, r + 6, rgba(theme.arenaStroke, 0.1), 0.8);
    const signalOrange = theme.braunOrange ?? theme.arenaGlow;
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2 - Math.PI * 0.5;
      const px = cx + Math.cos(ang) * (r + 6);
      const py = cy + Math.sin(ang) * (r + 6);
      fillDot(
        ctx,
        px,
        py,
        i === 0 ? 2.1 : 1.15,
        i === 0
          ? `rgb(${signalOrange.join(",")})`
          : rgba(theme.arenaStroke, 0.36),
      );
    }
    drawCrosshair(ctx, cx, cy, 5, rgba(theme.guideLine, 0.24), 0.8);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.72), 1.35);
  },

  aura: (ctx, cx, cy, r, theme) => {
    const opalMid = theme.opalMid ?? [233, 213, 255];
    const opalEdge = theme.opalEdge ?? [186, 230, 253];
    const opalWarm = theme.opalWarm ?? [254, 215, 170];

    const ambientGrad = ctx.createRadialGradient(
      cx,
      cy,
      r * 0.78,
      cx,
      cy,
      r,
    );
    ambientGrad.addColorStop(0, rgba(opalMid, 0));
    ambientGrad.addColorStop(1, rgba(opalEdge, 0.08));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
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

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.1), 10);
    strokeCircle(ctx, cx, cy, r, rimGrad, 1.2);
  },

  obsidian: (ctx, cx, cy, r, theme) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.11);
    ctx.lineWidth = 1;
    ctx.setLineDash([2, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.52, 0, Math.PI * 2);
    ctx.stroke();

    ctx.setLineDash([]);
    strokeCircle(ctx, cx, cy, r * 0.84, rgba(theme.guideLine, 0.07), 1);

    const crossLen = Math.max(7, r * 0.036);
    drawCrosshair(ctx, cx, cy, crossLen, rgba(theme.guideLine, 0.28), 0.9);
    strokeCircle(
      ctx,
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
      const angle = (i / tickCount) * Math.PI * 2;
      const isCardinal = i % 18 === 0;
      const isMajor = i % 6 === 0;
      const innerR = r - (isMajor ? majorTickLen : minorTickLen);
      const outerR = isCardinal ? r + majorTickLen * 0.55 : r;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      ctx.strokeStyle = rgba(
        tickColor,
        isCardinal ? 0.65 : isMajor ? 0.4 : 0.16,
      );
      ctx.lineWidth = isCardinal ? 1.3 : isMajor ? 1.1 : 0.75;
      ctx.beginPath();
      ctx.moveTo(cx + cosA * innerR, cy + sinA * innerR);
      ctx.lineTo(cx + cosA * outerR, cy + sinA * outerR);
      ctx.stroke();
    }

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.14), 6.5);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.72), 1.4);
  },

  alabaster: (ctx, cx, cy, r, theme) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.08);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    const diag = r * Math.SQRT1_2;
    ctx.moveTo(cx - diag, cy - diag);
    ctx.lineTo(cx + diag, cy + diag);
    ctx.moveTo(cx + diag, cy - diag);
    ctx.lineTo(cx - diag, cy + diag);
    ctx.stroke();

    ctx.strokeStyle = rgba(theme.guideLine, 0.13);
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.618, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    strokeCircle(ctx, cx, cy, r + 5.5, rgba(theme.arenaStroke, 0.2), 0.8);

    const tickColor = theme.arenaTick ?? theme.arenaStroke;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      const isMajor = i % 2 === 0;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      ctx.strokeStyle = rgba(tickColor, isMajor ? 0.5 : 0.24);
      ctx.lineWidth = isMajor ? 1.0 : 0.7;
      ctx.beginPath();
      ctx.moveTo(
        cx + cosA * (r - (isMajor ? 4 : 2)),
        cy + sinA * (r - (isMajor ? 4 : 2)),
      );
      ctx.lineTo(
        cx + cosA * (r + (isMajor ? 5.5 : 2)),
        cy + sinA * (r + (isMajor ? 5.5 : 2)),
      );
      ctx.stroke();
    }

    strokeCircle(ctx, cx, cy, 3.2, rgba(theme.arenaStroke, 0.35), 1);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.82), 1.5);
  },

  aurora: (ctx, cx, cy, r, theme) => {
    const accent = theme.arenaAccent ?? [52, 211, 153];
    const crystalB = theme.triCrystalB ?? [56, 189, 248];
    const tickColor = theme.arenaTick ?? theme.arenaStroke;

    const haloGrad = ctx.createRadialGradient(cx, cy, r * 0.65, cx, cy, r);
    haloGrad.addColorStop(0, rgba(accent, 0));
    haloGrad.addColorStop(0.82, rgba(theme.arenaGlow, 0.05));
    haloGrad.addColorStop(1, rgba(accent, 0.14));
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = haloGrad;
    ctx.fill();

    const dotCount = 60;
    for (let i = 0; i < dotCount; i++) {
      const angle = (i / dotCount) * Math.PI * 2;
      const isMajor = i % 5 === 0;
      const dotR = r - (isMajor ? 7.5 : 5.5);
      fillDot(
        ctx,
        cx + Math.cos(angle) * dotR,
        cy + Math.sin(angle) * dotR,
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

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.18), 8);
    strokeCircle(ctx, cx, cy, r, rimGrad, 1.6);
  },

  compass: (ctx, cx, cy, r, theme) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
    ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
    ctx.stroke();

    for (let i = 0; i < 16; i++) {
      const angle = (i / 16) * Math.PI * 2;
      const isCard = i % 4 === 0;
      const innerR = isCard ? 10 : r * 0.36;
      ctx.strokeStyle = rgba(theme.guideLine, isCard ? 0.2 : 0.09);
      ctx.lineWidth = isCard ? 0.9 : 0.65;
      ctx.beginPath();
      ctx.moveTo(
        cx + Math.cos(angle) * innerR,
        cy + Math.sin(angle) * innerR,
      );
      ctx.lineTo(cx + Math.cos(angle) * r, cy + Math.sin(angle) * r);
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

    strokeCircle(ctx, cx, cy, r + 5, rgba(theme.arenaStroke, 0.32), 1.0);

    const tickColor = theme.arenaTick ?? theme.arenaStroke;
    for (let i = 0; i < 72; i++) {
      const angle = (i / 72) * Math.PI * 2;
      const isMajor = i % 9 === 0;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      ctx.strokeStyle = rgba(tickColor, isMajor ? 0.72 : 0.26);
      ctx.lineWidth = isMajor ? 1.3 : 0.7;
      ctx.beginPath();
      ctx.moveTo(
        cx + cosA * (r - (isMajor ? 6 : 2.5)),
        cy + sinA * (r - (isMajor ? 6 : 2.5)),
      );
      ctx.lineTo(
        cx + cosA * (r + (isMajor ? 5 : 1.5)),
        cy + sinA * (r + (isMajor ? 5 : 1.5)),
      );
      ctx.stroke();
    }

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.85), 1.8);
  },

  swallow: (ctx, cx, cy, r, theme) => {
    const vermilion = theme.vermilion ?? theme.arenaGlow;
    strokeCircle(ctx, cx, cy, r * 0.66, rgba(theme.guideLine, 0.11), 0.8);
    strokeCircle(
      ctx,
      cx,
      cy,
      r + 4.5,
      rgba(theme.arenaStroke, 0.26),
      0.85,
    );

    ctx.strokeStyle = rgba(vermilion, 0.78);
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 4.5, -Math.PI * 0.75, -Math.PI * 0.35);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, r + 4.5, Math.PI * 0.25, Math.PI * 0.65);
    ctx.stroke();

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

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.78), 1.5);
  },

  comet: (ctx, cx, cy, r, theme) => {
    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 0.85;
    ctx.setLineDash([1.5, 6]);
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.42, 0, Math.PI * 2);
    ctx.arc(cx, cy, r * 0.76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const starRgb: RgbColor = theme.trailCore ?? [210, 240, 255];
    for (let i = 0; i < 28; i++) {
      const ang = (i * 2.39996) % (Math.PI * 2);
      const rad = r * (0.14 + ((i * 0.61803) % 0.8));
      const starSize = i % 5 === 0 ? 1.45 : 0.85;
      fillDot(
        ctx,
        cx + Math.cos(ang) * rad,
        cy + Math.sin(ang) * rad,
        starSize,
        rgba(starRgb, i % 5 === 0 ? 0.38 : 0.18),
      );
    }

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.2), 9);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.82), 1.5);
  },

  prism: (ctx, cx, cy, r, theme) => {
    const accentBlue = theme.accentBlue ?? theme.arenaGlow;
    const accentRose = theme.accentRose ?? theme.circleTangent.glow;

    strokeCircle(ctx, cx, cy, r * 0.5, rgba(theme.guideLine, 0.08), 1);

    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2;
      const px = cx + Math.cos(ang) * (r + 7);
      const py = cy + Math.sin(ang) * (r + 7);
      fillDot(
        ctx,
        px,
        py,
        2.2,
        i % 2 === 0 ? rgba(accentBlue, 0.72) : rgba(accentRose, 0.65),
      );
    }

    drawCrosshair(ctx, cx, cy, 5, rgba(theme.guideLine, 0.25), 1);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.28), 1.4);
  },

  cyber: (ctx, cx, cy, r, theme) => {
    const hudPrimary = theme.hudPrimary ?? theme.arenaStroke;
    const hudAmber = theme.hudAmber ?? theme.circleTangent.glow;

    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 0.85;
    for (const ratio of [0.25, 0.5, 0.75]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r * ratio, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.moveTo(cx - r, cy);
    ctx.lineTo(cx + r, cy);
    ctx.moveTo(cx, cy - r);
    ctx.lineTo(cx, cy + r);
    ctx.stroke();

    for (let i = 0; i < 36; i++) {
      const angle = (i / 36) * Math.PI * 2;
      const isMajor = i % 3 === 0;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);
      ctx.strokeStyle = rgba(hudPrimary, isMajor ? 0.62 : 0.24);
      ctx.lineWidth = isMajor ? 1.4 : 0.8;
      ctx.beginPath();
      ctx.moveTo(
        cx + cosA * (r - (isMajor ? 7 : 3)),
        cy + sinA * (r - (isMajor ? 7 : 3)),
      );
      ctx.lineTo(cx + cosA * r, cy + sinA * r);
      ctx.stroke();
    }

    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaGlow, 0.2), 7);
    strokeCircle(ctx, cx, cy, r, rgba(hudPrimary, 0.86), 1.5);

    ctx.strokeStyle = rgba(hudAmber, 0.85);
    ctx.lineWidth = 2.2;
    for (let i = 0; i < 4; i++) {
      const base = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 5, base - 0.14, base + 0.14);
      ctx.stroke();
    }
  },

  amber: (ctx, cx, cy, r, theme) => {
    const sunGold = theme.sunGold ?? theme.arenaStroke;
    const sunTerra = theme.sunTerra ?? theme.arenaGlow;

    strokeCircle(ctx, cx, cy, r * 0.58, rgba(theme.guideLine, 0.16), 1);

    ctx.beginPath();
    ctx.moveTo(cx - r * 0.88, cy);
    ctx.lineTo(cx + r * 0.88, cy);
    ctx.strokeStyle = rgba(theme.guideLine, 0.14);
    ctx.lineWidth = 1;
    ctx.stroke();

    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      fillDot(
        ctx,
        cx + Math.cos(ang) * (r + 6.5),
        cy + Math.sin(ang) * (r + 6.5),
        i % 3 === 0 ? 2.4 : 1.3,
        i % 3 === 0 ? rgba(sunGold, 0.82) : rgba(sunTerra, 0.52),
      );
    }

    strokeCircle(ctx, cx, cy, r, rgba(sunTerra, 0.2), 7);
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.84), 1.7);
  },

  bauhaus: (ctx, cx, cy, r, theme) => {
    drawCrosshair(ctx, cx, cy, r * 0.92, rgba(theme.guideLine, 0.14), 1);
    strokeCircle(ctx, cx, cy, r * 0.48, rgba(theme.guideLine, 0.11), 1);

    const bCol0 = theme.bauhausPalette?.[0];
    const redCol: RgbColor = bCol0 ? bCol0.lead : [204, 46, 36];
    const blueCol: RgbColor = bCol0 ? bCol0.back : [29, 78, 216];
    const yellowCol: RgbColor = bCol0 ? bCol0.side : [232, 166, 28];

    ctx.lineCap = "butt";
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

    fillDot(ctx, cx, cy, 2.5, rgba(theme.arenaStroke, 0.45));
    strokeCircle(ctx, cx, cy, r, rgba(theme.arenaStroke, 0.92), 2.1);
  },
};

/**
 * Renders the circular simulation arena according to the active theme.
 */
export function drawArena(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  theme: ThemeDefinition,
): void {
  ctx.save();

  const bgGrad = ctx.createRadialGradient(cx, cy, r * 0.04, cx, cy, r);
  bgGrad.addColorStop(0, `rgb(${theme.arenaInner.join(",")})`);
  bgGrad.addColorStop(1, `rgb(${theme.arenaOuter.join(",")})`);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = bgGrad;
  ctx.fill();

  const drawer =
    ARENA_STYLE_DRAWERS[theme.style] ?? ARENA_STYLE_DRAWERS.bauhaus;
  drawer(ctx, cx, cy, r, theme);

  ctx.restore();
}
