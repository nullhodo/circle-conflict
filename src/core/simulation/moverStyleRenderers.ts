import type {
  RgbColor,
  ThemeDefinition,
  ThemeStyleId,
} from "../../types/sketch";
import { rgbStr, rgba } from "../../utils/colorUtils";

interface Point2D {
  x: number;
  y: number;
}

type BodyDrawer = (
  ctx: CanvasRenderingContext2D,
  r: number,
  impactFlash: number,
  theme: ThemeDefinition,
  index: number,
) => void;

type DirectionDrawer = (
  ctx: CanvasRenderingContext2D,
  r: number,
  theme: ThemeDefinition,
  index: number,
) => void;

function fillImpactOverlay(
  ctx: CanvasRenderingContext2D,
  r: number,
  impactFlash: number,
  flashColor: RgbColor,
  multiplier: number,
  newPath = false,
): void {
  if (impactFlash <= 0.01) return;
  if (newPath) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
  }
  ctx.fillStyle = rgba(
    flashColor,
    Number((impactFlash * multiplier).toFixed(4)),
  );
  ctx.fill();
}

function drawSector(
  ctx: CanvasRenderingContext2D,
  a: Point2D,
  b: Point2D,
  rgb: RgbColor,
): void {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(a.x, a.y);
  ctx.lineTo(b.x, b.y);
  ctx.closePath();
  ctx.fillStyle = rgbStr(rgb);
  ctx.fill();
}

const BODY_DRAWERS: Record<ThemeStyleId, BodyDrawer> = {
  eccentric: (ctx, r, impactFlash, theme) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(theme.moverFillInner, 0.96);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.14);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.85);
    ctx.lineWidth = 1.3;
    ctx.stroke();
  },

  eclipse: (ctx, r, impactFlash, theme) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(theme.lunarShadow ?? theme.moverFillOuter);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.14);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.18);
    ctx.lineWidth = 0.9;
    ctx.stroke();
  },

  kanso: (ctx, r, impactFlash, theme) => {
    const sumi = theme.sumi ?? theme.moverStroke;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(theme.moverFillInner, 0.88);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.12);

    const gapHalf = 0.56;
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI + gapHalf, Math.PI - gapHalf);
    ctx.strokeStyle = rgba(sumi, 0.78);
    ctx.lineWidth = 1.35;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r, -0.52, 0.52);
    ctx.strokeStyle = rgba(sumi, 0.95);
    ctx.lineWidth = 2.0;
    ctx.lineCap = "round";
    ctx.stroke();
  },

  moire: (ctx, r, impactFlash, theme) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(theme.moverFillInner, 0.92);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.18);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.62);
    ctx.lineWidth = 1.15;
    ctx.stroke();
  },

  poise: (ctx, r, impactFlash, theme) => {
    ctx.save();
    ctx.shadowColor = "rgba(39, 39, 42, 0.09)";
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 2;

    const fillGrad = ctx.createLinearGradient(-r, -r, r, r);
    fillGrad.addColorStop(0, rgbStr(theme.moverFillInner));
    fillGrad.addColorStop(1, rgbStr(theme.moverFillOuter));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.15, true);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.82);
    ctx.lineWidth = 1.3;
    ctx.stroke();
  },

  aura: (ctx, r, impactFlash, theme) => {
    const opalMid = theme.opalMid ?? theme.moverStroke;
    const opalCore = theme.opalCore ?? theme.moverFlash;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(theme.moverFillOuter, 0.58);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.2);

    const rimGrad = ctx.createLinearGradient(-r, 0, r, 0);
    rimGrad.addColorStop(0, rgba(theme.moverStroke, 0.12));
    rimGrad.addColorStop(0.65, rgba(opalMid, 0.45));
    rimGrad.addColorStop(1, rgba(opalCore, 0.92));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  },

  obsidian: (ctx, r, impactFlash, theme) => {
    const fillGrad = ctx.createRadialGradient(
      -r * 0.28,
      -r * 0.28,
      r * 0.06,
      0,
      0,
      r,
    );
    fillGrad.addColorStop(0, rgba(theme.moverFillInner, 0.28));
    fillGrad.addColorStop(0.75, rgba(theme.moverFillOuter, 0.11));
    fillGrad.addColorStop(1, rgba(theme.moverFillOuter, 0.04));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.25);

    if (r > 12 && theme.moverInnerRing) {
      ctx.beginPath();
      ctx.arc(0, 0, r - 3.5, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.moverInnerRing, 0.18);
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.72);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI * 0.26, Math.PI * 0.26);
    ctx.strokeStyle = rgba(theme.triFill ?? theme.moverFlash, 0.92);
    ctx.lineWidth = 2.2;
    ctx.stroke();
  },

  alabaster: (ctx, r, impactFlash, theme) => {
    const fillGrad = ctx.createRadialGradient(
      -r * 0.2,
      -r * 0.2,
      r * 0.1,
      0,
      0,
      r,
    );
    fillGrad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
    fillGrad.addColorStop(1, rgba(theme.moverFillOuter, 0.09));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.18);

    if (r > 13 && theme.moverInnerRing) {
      ctx.save();
      ctx.setLineDash([2.5, 3.5]);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.moverInnerRing, 0.32);
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.restore();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.86);
    ctx.lineWidth = 1.45;
    ctx.stroke();
  },

  aurora: (ctx, r, impactFlash, theme) => {
    const crystalA = theme.triCrystalA ?? theme.moverFlash;
    const crystalB = theme.triCrystalB ?? theme.moverFillOuter;
    const crystalC = theme.triCrystalC ?? theme.moverFillInner;

    const fillGrad = ctx.createRadialGradient(
      r * 0.15,
      0,
      r * 0.05,
      0,
      0,
      r,
    );
    fillGrad.addColorStop(0, rgba(crystalA, 0.24));
    fillGrad.addColorStop(0.55, rgba(theme.moverFillInner, 0.14));
    fillGrad.addColorStop(1, rgba(theme.moverFillOuter, 0.04));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.28);

    const rimGrad = ctx.createLinearGradient(-r, -r * 0.6, r, r * 0.6);
    rimGrad.addColorStop(0, rgba(crystalC, 0.55));
    rimGrad.addColorStop(0.55, rgba(crystalB, 0.85));
    rimGrad.addColorStop(1, rgba(crystalA, 0.98));

    ctx.save();
    ctx.shadowColor = rgba(crystalA, 0.45);
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 1.75;
    ctx.stroke();
    ctx.restore();
  },

  compass: (ctx, r, impactFlash, theme) => {
    const fillGrad = ctx.createRadialGradient(
      -r * 0.25,
      -r * 0.25,
      r * 0.08,
      0,
      0,
      r,
    );
    fillGrad.addColorStop(0, rgba(theme.moverFillInner, 0.88));
    fillGrad.addColorStop(1, rgba(theme.moverFillOuter, 0.94));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.24);

    if (r > 13) {
      for (let i = 0; i < 8; i++) {
        const ang = (i / 8) * Math.PI * 2;
        const len = i % 2 === 0 ? 3.2 : 1.8;
        ctx.strokeStyle = rgba(theme.moverStroke, i === 0 ? 0.9 : 0.45);
        ctx.lineWidth = i === 0 ? 1.3 : 0.8;
        ctx.beginPath();
        ctx.moveTo(
          Math.cos(ang) * (r - len - 1.5),
          Math.sin(ang) * (r - len - 1.5),
        );
        ctx.lineTo(Math.cos(ang) * (r - 1.5), Math.sin(ang) * (r - 1.5));
        ctx.stroke();
      }
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.92);
    ctx.lineWidth = 1.75;
    ctx.stroke();
  },

  swallow: (ctx, r, impactFlash, theme) => {
    const fillGrad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r);
    fillGrad.addColorStop(0, rgba(theme.moverFillInner, 0.78));
    fillGrad.addColorStop(1, rgba(theme.moverFillOuter, 0.88));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.22);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.65);
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI * 0.22, Math.PI * 0.22);
    ctx.strokeStyle = rgba(theme.vermilion ?? theme.moverFlash, 0.95);
    ctx.lineWidth = 2.4;
    ctx.stroke();
  },

  comet: (ctx, r, impactFlash, theme) => {
    const cometCore = theme.cometCore ?? theme.moverFillInner;
    const cometGlow = theme.cometGlow ?? theme.moverStroke;
    const cometTail = theme.cometTail ?? theme.moverFillOuter;

    const fillGrad = ctx.createRadialGradient(
      r * 0.22,
      0,
      r * 0.05,
      0,
      0,
      r,
    );
    fillGrad.addColorStop(0, rgba(cometCore, 0.26));
    fillGrad.addColorStop(0.55, rgba(cometGlow, 0.12));
    fillGrad.addColorStop(1, rgba(cometTail, 0.03));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.3);

    const ringGrad = ctx.createLinearGradient(-r, 0, r, 0);
    ringGrad.addColorStop(0, rgba(cometTail, 0.28));
    ringGrad.addColorStop(0.55, rgba(cometGlow, 0.72));
    ringGrad.addColorStop(1, rgba(cometCore, 0.98));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = ringGrad;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  },

  prism: (ctx, r, impactFlash, theme) => {
    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.08)";
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    const fillGrad = ctx.createLinearGradient(-r, -r, r, r);
    fillGrad.addColorStop(0, "rgba(255, 255, 255, 0.96)");
    fillGrad.addColorStop(1, "rgba(232, 239, 249, 0.92)");

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    ctx.restore();

    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.16, true);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.24);
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI * 0.18, Math.PI * 0.18);
    ctx.strokeStyle = rgbStr(theme.accentBlue ?? theme.moverFlash);
    ctx.lineWidth = 2.2;
    ctx.stroke();
  },

  cyber: (ctx, r, impactFlash, theme) => {
    const hudPrimary = theme.hudPrimary ?? theme.moverStroke;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(theme.moverFillOuter, 0.34);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.25);

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(hudPrimary, 0.32);
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.strokeStyle = rgba(hudPrimary, 0.92);
    ctx.lineWidth = 1.8;
    for (let i = 0; i < 4; i++) {
      const start = i * (Math.PI * 0.5) + 0.25;
      const end = (i + 1) * (Math.PI * 0.5) - 0.25;
      ctx.beginPath();
      ctx.arc(0, 0, r, start, end);
      ctx.stroke();
    }
  },

  amber: (ctx, r, impactFlash, theme) => {
    const fillGrad = ctx.createRadialGradient(
      -r * 0.2,
      -r * 0.2,
      r * 0.08,
      0,
      0,
      r,
    );
    fillGrad.addColorStop(0, rgba(theme.moverFillInner, 0.92));
    fillGrad.addColorStop(1, rgba(theme.moverFillOuter, 0.95));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = fillGrad;
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.22);

    if (r > 13 && theme.sunCream) {
      ctx.beginPath();
      ctx.arc(0, 0, r - 3.6, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.sunCream, 0.16);
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(theme.moverStroke, 0.88);
    ctx.lineWidth = 1.6;
    ctx.stroke();
  },

  bauhaus: (ctx, r, impactFlash, theme, index) => {
    const palette = theme.bauhausPalette ?? [];
    const bCol =
      palette.length > 0 ? palette[index % palette.length] : undefined;

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = rgba(theme.moverFillInner, 0.94);
    ctx.fill();
    fillImpactOverlay(ctx, r, impactFlash, theme.moverFlash, 0.24);

    if (r > 12 && bCol) {
      ctx.beginPath();
      ctx.arc(0, 0, r - 3.6, Math.PI * 0.62, Math.PI * 1.38);
      ctx.strokeStyle = rgba(bCol.arc, 0.88);
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.strokeStyle = rgbStr(theme.moverStroke);
    ctx.lineWidth = 1.9;
    ctx.stroke();
  },
};

const DIRECTION_DRAWERS: Record<ThemeStyleId, DirectionDrawer> = {
  eccentric: (ctx, r, theme) => {
    const ratios = [0.76, 0.54, 0.34];
    for (let i = 0; i < ratios.length; i++) {
      const subR = r * ratios[i];
      const shiftX = (r - subR) * 0.72;
      const alpha = 0.26 + i * 0.2;

      ctx.beginPath();
      ctx.arc(shiftX, 0, subR, 0, Math.PI * 2);
      ctx.strokeStyle = rgba(theme.moverStroke, Number(alpha.toFixed(2)));
      ctx.lineWidth = i === ratios.length - 1 ? 1.15 : 0.9;
      ctx.stroke();
    }

    const coreR = Math.max(2.6, r * 0.13);
    const coreX = (r - coreR) * 0.74;
    ctx.beginPath();
    ctx.arc(coreX, 0, coreR, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(theme.accentOxide ?? theme.moverFlash);
    ctx.fill();
  },

  eclipse: (ctx, r, theme) => {
    const lunarLight = theme.lunarLight ?? theme.moverStroke;
    const lunarMid = theme.lunarMid ?? theme.trailColor;
    const lunarShadow = theme.lunarShadow ?? theme.moverFillOuter;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.4, 0, Math.PI * 2);
    ctx.clip();

    const moonGrad = ctx.createRadialGradient(
      r * 0.65,
      0,
      r * 0.08,
      r * 0.2,
      0,
      r * 1.15,
    );
    moonGrad.addColorStop(0, rgbStr(lunarLight));
    moonGrad.addColorStop(0.55, rgbStr(lunarMid));
    moonGrad.addColorStop(1, rgba(lunarMid, 0.2));

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = moonGrad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(-r * 0.24, 0, r * 0.92, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(lunarShadow);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = rgba(lunarLight, 0.55);
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.5, -Math.PI * 0.36, Math.PI * 0.36);
    ctx.strokeStyle = rgba(lunarLight, 0.95);
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  },

  kanso: (ctx, r, theme) => {
    const sumi = theme.sumi ?? theme.moverStroke;
    const shu = theme.shu ?? theme.moverFlash;

    ctx.beginPath();
    ctx.moveTo(-r * 0.18, 0);
    ctx.lineTo(r * 0.34, 0);
    ctx.strokeStyle = rgba(sumi, 0.26);
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.2, r * 0.045), 0, Math.PI * 2);
    ctx.fillStyle = rgba(sumi, 0.55);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(r * 0.54, 0, Math.max(2.8, r * 0.135), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(shu);
    ctx.fill();
  },

  moire: (ctx, r, theme) => {
    const chordAccent = theme.chordAccent ?? theme.moverFlash;
    const chordBase = theme.chordBase ?? theme.moverStroke;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 1.2, 0, Math.PI * 2);
    ctx.clip();

    const lineCount = 9;
    for (let i = 0; i < lineCount; i++) {
      const u = i / (lineCount - 1);
      const compressed = 1 - (1 - u) ** 2.05;
      const x = -r * 0.78 + compressed * (r * 1.64);
      const halfH = Math.sqrt(Math.max(0, r * r - x * x));

      const alpha = 0.14 + u * 0.78;
      const isLead = i >= lineCount - 2;
      ctx.strokeStyle = isLead
        ? rgba(chordAccent, Number(alpha.toFixed(3)))
        : rgba(chordBase, Number(alpha.toFixed(3)));
      ctx.lineWidth = isLead ? 1.25 : 0.85;

      ctx.beginPath();
      ctx.moveTo(x, -halfH);
      ctx.lineTo(x, halfH);
      ctx.stroke();
    }
    ctx.restore();
  },

  poise: (ctx, r, theme) => {
    const braunShade = theme.braunShade ?? theme.moverFillOuter;
    const braunDark = theme.braunDark ?? theme.moverStroke;
    const braunOrange = theme.braunOrange ?? theme.moverFlash;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.8, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = rgba(braunShade, 0.72);
    ctx.fillRect(-r, -r, r, r * 2);

    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(0, r);
    ctx.strokeStyle = rgba(braunDark, 0.24);
    ctx.lineWidth = 0.85;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.0, r * 0.085), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(theme.moverFillInner);
    ctx.fill();
    ctx.strokeStyle = rgba(braunDark, 0.55);
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(r * 0.52, 0, Math.max(3.2, r * 0.155), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(braunOrange);
    ctx.fill();
  },

  aura: (ctx, r, theme) => {
    const opalCore = theme.opalCore ?? theme.moverFlash;
    const opalMid = theme.opalMid ?? theme.trailColor;
    const opalEdge = theme.opalEdge ?? theme.moverStroke;
    const opalWarm = theme.opalWarm ?? theme.moverFlash;

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 0.5, 0, Math.PI * 2);
    ctx.clip();

    const lightGrad = ctx.createRadialGradient(
      r * 0.52,
      0,
      r * 0.04,
      r * 0.32,
      0,
      r * 1.08,
    );
    lightGrad.addColorStop(0.0, rgba(opalCore, 0.92));
    lightGrad.addColorStop(0.28, rgba(opalMid, 0.58));
    lightGrad.addColorStop(0.62, rgba(opalEdge, 0.22));
    lightGrad.addColorStop(1.0, "rgba(14, 17, 28, 0)");

    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fillStyle = lightGrad;
    ctx.fill();

    const warmGrad = ctx.createRadialGradient(
      r * 0.82,
      -r * 0.12,
      0,
      r * 0.72,
      0,
      r * 0.52,
    );
    warmGrad.addColorStop(0, rgba(opalWarm, 0.52));
    warmGrad.addColorStop(1, rgba(opalWarm, 0));
    ctx.fillStyle = warmGrad;
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.shadowColor = rgba(opalEdge, 0.6);
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(0, 0, r - 1.2, -Math.PI * 0.28, Math.PI * 0.28);
    ctx.strokeStyle = rgba(opalCore, 0.88);
    ctx.lineWidth = 1.5;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.restore();
  },

  obsidian: (ctx, r, theme) => {
    const triR = r * 0.68;
    const angleStep = (Math.PI * 2) / 3;
    const v0: Point2D = { x: triR, y: 0 };
    const v1: Point2D = {
      x: triR * Math.cos(angleStep),
      y: triR * Math.sin(angleStep),
    };
    const v2: Point2D = {
      x: triR * Math.cos(angleStep * 2),
      y: triR * Math.sin(angleStep * 2),
    };

    const triStroke = theme.triStroke ?? theme.moverStroke;
    const triCenter = theme.triCenter ?? theme.bg;

    ctx.save();
    ctx.shadowColor = rgba(theme.triFill ?? theme.moverFlash, 0.35);
    ctx.shadowBlur = 10;
    drawSector(ctx, v0, v1, theme.triFacetA ?? theme.moverFlash);
    ctx.shadowBlur = 0;
    drawSector(ctx, v2, v0, theme.triFacetB ?? theme.trailColor);
    drawSector(ctx, v1, v2, theme.triFacetC ?? theme.moverFillOuter);

    ctx.strokeStyle = rgba(triStroke, 0.62);
    ctx.lineWidth = 0.85;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(v0.x, v0.y);
    ctx.moveTo(0, 0);
    ctx.lineTo(v1.x, v1.y);
    ctx.moveTo(0, 0);
    ctx.lineTo(v2.x, v2.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.closePath();
    ctx.strokeStyle = rgba(triStroke, 0.88);
    ctx.lineWidth = 1.05;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(v0.x + 1.5, 0);
    ctx.lineTo(r - 2.2, 0);
    ctx.strokeStyle = rgba(triStroke, 0.72);
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, Math.max(1.8, r * 0.075), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(triCenter);
    ctx.fill();
    ctx.restore();
  },

  alabaster: (ctx, r, theme) => {
    const triR = r * 0.68;
    const angleStep = (Math.PI * 2) / 3;
    const v0: Point2D = { x: triR, y: 0 };
    const v1: Point2D = {
      x: triR * Math.cos(angleStep),
      y: triR * Math.sin(angleStep),
    };
    const v2: Point2D = {
      x: triR * Math.cos(angleStep * 2),
      y: triR * Math.sin(angleStep * 2),
    };

    const triAccent = theme.triAccent ?? theme.moverStroke;
    const triFill = theme.triFill ?? theme.moverFlash;
    const triCenter = theme.triCenter ?? theme.bg;

    const innerScale = 0.48;
    const iv0 = { x: v0.x * innerScale, y: v0.y * innerScale };
    const iv1 = { x: v1.x * innerScale, y: v1.y * innerScale };
    const iv2 = { x: v2.x * innerScale, y: v2.y * innerScale };

    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.closePath();
    ctx.fillStyle = rgba(triAccent, 0.08);
    ctx.fill();

    const tipScale = 0.62;
    const t1 = {
      x: v0.x * tipScale + v1.x * (1 - tipScale),
      y: v0.y * tipScale + v1.y * (1 - tipScale),
    };
    const t2 = {
      x: v0.x * tipScale + v2.x * (1 - tipScale),
      y: v0.y * tipScale + v2.y * (1 - tipScale),
    };
    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.lineTo(t2.x, t2.y);
    ctx.closePath();
    ctx.fillStyle = rgbStr(triFill);
    ctx.fill();

    const m0 = { x: (v1.x + v2.x) * 0.5, y: (v1.y + v2.y) * 0.5 };
    const m1 = { x: (v2.x + v0.x) * 0.5, y: (v2.y + v0.y) * 0.5 };
    const m2 = { x: (v0.x + v1.x) * 0.5, y: (v0.y + v1.y) * 0.5 };
    ctx.strokeStyle = rgba(triAccent, 0.34);
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(m0.x, m0.y);
    ctx.moveTo(v1.x, v1.y);
    ctx.lineTo(m1.x, m1.y);
    ctx.moveTo(v2.x, v2.y);
    ctx.lineTo(m2.x, m2.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(iv0.x, iv0.y);
    ctx.lineTo(iv1.x, iv1.y);
    ctx.lineTo(iv2.x, iv2.y);
    ctx.closePath();
    ctx.strokeStyle = rgba(triAccent, 0.58);
    ctx.lineWidth = 0.9;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.closePath();
    ctx.strokeStyle = rgbStr(triAccent);
    ctx.lineWidth = 1.45;
    ctx.stroke();

    const cR = Math.max(2.2, r * 0.085);
    ctx.beginPath();
    ctx.arc(0, 0, cR, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(triCenter);
    ctx.fill();
    ctx.strokeStyle = rgbStr(triFill);
    ctx.lineWidth = 1.25;
    ctx.stroke();
  },

  aurora: (ctx, r, theme) => {
    const triR = r * 0.68;
    const angleStep = (Math.PI * 2) / 3;
    const v0: Point2D = { x: triR, y: 0 };
    const v1: Point2D = {
      x: triR * Math.cos(angleStep),
      y: triR * Math.sin(angleStep),
    };
    const v2: Point2D = {
      x: triR * Math.cos(angleStep * 2),
      y: triR * Math.sin(angleStep * 2),
    };

    const crystalA = theme.triCrystalA ?? theme.moverFlash;
    const crystalB = theme.triCrystalB ?? theme.trailColor;
    const crystalC = theme.triCrystalC ?? theme.moverStroke;
    const triStroke = theme.triStroke ?? theme.moverStroke;
    const triCenter = theme.triCenter ?? theme.moverFlash;

    ctx.save();
    const fillPrism = (
      a: Point2D,
      b: Point2D,
      c1: RgbColor,
      c2: RgbColor,
    ): void => {
      const grad = ctx.createLinearGradient(
        0,
        0,
        (a.x + b.x) * 0.65,
        (a.y + b.y) * 0.65,
      );
      grad.addColorStop(0, rgba(c1, 0.78));
      grad.addColorStop(1, rgba(c2, 0.42));
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    fillPrism(v0, v1, crystalA, crystalB);
    fillPrism(v2, v0, crystalB, crystalA);
    fillPrism(v1, v2, crystalC, crystalB);

    ctx.shadowColor = rgba(crystalA, 0.75);
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.closePath();
    ctx.strokeStyle = rgba(triStroke, 0.92);
    ctx.lineWidth = 1.25;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(triStroke, 0.55);
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(v0.x, v0.y);
    ctx.moveTo(0, 0);
    ctx.lineTo(v1.x, v1.y);
    ctx.moveTo(0, 0);
    ctx.lineTo(v2.x, v2.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(v0.x, v0.y, Math.max(2.0, r * 0.08), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(triCenter);
    ctx.fill();

    ctx.shadowColor = rgba(triCenter, 0.95);
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.arc(0, 0, Math.max(2.2, r * 0.09), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(triCenter);
    ctx.fill();
    ctx.restore();
  },

  compass: (ctx, r, theme) => {
    const tip = r * 0.78;
    const tail = -r * 0.64;
    const wing = r * 0.22;

    const northHi = theme.needleNorthHi ?? theme.moverFlash;
    const north = theme.needleNorth ?? theme.moverFlash;
    const south = theme.needleSouth ?? theme.moverStroke;
    const southLo = theme.needleSouthLo ?? theme.trailColor;

    drawSector(ctx, { x: tip, y: 0 }, { x: 0, y: -wing }, northHi);
    drawSector(ctx, { x: tip, y: 0 }, { x: 0, y: wing }, north);
    drawSector(ctx, { x: tail, y: 0 }, { x: 0, y: -wing }, south);
    drawSector(ctx, { x: tail, y: 0 }, { x: 0, y: wing }, southLo);

    ctx.beginPath();
    ctx.moveTo(tip, 0);
    ctx.lineTo(0, -wing);
    ctx.lineTo(tail, 0);
    ctx.lineTo(0, wing);
    ctx.closePath();
    ctx.strokeStyle = "rgba(255, 245, 224, 0.45)";
    ctx.lineWidth = 0.8;
    ctx.stroke();

    const pivR = Math.max(2.6, r * 0.12);
    ctx.beginPath();
    ctx.arc(0, 0, pivR, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(south);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, pivR * 0.45, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(theme.moverFillOuter);
    ctx.fill();
  },

  swallow: (ctx, r, theme) => {
    const nose = r * 0.72;
    const notch = -r * 0.22;
    const tailX = -r * 0.56;
    const span = r * 0.54;

    const wingTop = theme.wingTop ?? theme.moverStroke;
    const wingBottom = theme.wingBottom ?? theme.trailColor;
    const vermilion = theme.vermilion ?? theme.moverFlash;

    ctx.beginPath();
    ctx.moveTo(nose, 0);
    ctx.lineTo(tailX, -span);
    ctx.lineTo(notch, 0);
    ctx.closePath();
    ctx.fillStyle = rgbStr(wingTop);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(nose, 0);
    ctx.lineTo(tailX, span);
    ctx.lineTo(notch, 0);
    ctx.closePath();
    ctx.fillStyle = rgbStr(wingBottom);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(notch, 0);
    ctx.lineTo(nose, 0);
    ctx.strokeStyle = "rgba(255, 250, 235, 0.75)";
    ctx.lineWidth = 1.0;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(notch - r * 0.16, 0, Math.max(2.0, r * 0.085), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(vermilion);
    ctx.fill();
  },

  comet: (ctx, r, theme) => {
    const cometCore = theme.cometCore ?? theme.moverFlash;
    const cometGlow = theme.cometGlow ?? theme.moverStroke;
    const cometTail = theme.cometTail ?? theme.trailColor;

    ctx.save();
    const headX = r * 0.28;
    const headR = r * 0.22;

    const drawPlume = (
      yOff: number,
      tailLen: number,
      width: number,
      alpha: number,
    ): void => {
      const grad = ctx.createLinearGradient(headX, yOff, -tailLen, yOff);
      grad.addColorStop(0, rgba(cometCore, alpha));
      grad.addColorStop(
        0.45,
        rgba(cometGlow, Number((alpha * 0.75).toFixed(3))),
      );
      grad.addColorStop(1, rgba(cometTail, 0));

      ctx.beginPath();
      ctx.moveTo(headX, yOff - width * 0.5);
      ctx.quadraticCurveTo(0, yOff - width * 0.35, -tailLen, yOff);
      ctx.quadraticCurveTo(
        0,
        yOff + width * 0.35,
        headX,
        yOff + width * 0.5,
      );
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    };

    drawPlume(0, r * 0.82, r * 0.34, 0.85);
    drawPlume(-r * 0.18, r * 0.62, r * 0.14, 0.52);
    drawPlume(r * 0.18, r * 0.62, r * 0.14, 0.52);

    ctx.beginPath();
    ctx.arc(headX - r * 0.1, 0, r * 0.56, -Math.PI * 0.34, Math.PI * 0.34);
    ctx.strokeStyle = rgba(cometCore, 0.82);
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.shadowColor = rgba(cometGlow, 0.95);
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(headX, 0, headR, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(cometCore);
    ctx.fill();
    ctx.restore();
  },

  prism: (ctx, r, theme) => {
    const accentBlue = theme.accentBlue ?? theme.moverFlash;
    const accentRose = theme.accentRose ?? theme.circleTangent.glow;

    const tipX = r * 0.58;
    const backX = -r * 0.12;
    const wingY = r * 0.44;

    ctx.beginPath();
    ctx.arc(0, 0, r * 0.16, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(15, 23, 42, 0.25)";
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(backX, -wingY);
    ctx.lineTo(tipX, 0);
    ctx.lineTo(backX, wingY);
    ctx.strokeStyle = rgbStr(accentBlue);
    ctx.lineWidth = Math.max(2.0, r * 0.09);
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-r * 0.38, 0);
    ctx.lineTo(tipX - r * 0.16, 0);
    ctx.strokeStyle = "rgba(15, 23, 42, 0.72)";
    ctx.lineWidth = 1.3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-r * 0.48, 0, Math.max(2.2, r * 0.095), 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(accentRose);
    ctx.fill();
  },

  cyber: (ctx, r, theme) => {
    const hudPrimary = theme.hudPrimary ?? theme.moverStroke;
    const hudAmber = theme.hudAmber ?? theme.moverFlash;

    const nose = r * 0.68;
    const wingBack = -r * 0.48;
    const wingSpan = r * 0.56;
    const cutIn = -r * 0.16;

    ctx.save();
    ctx.shadowColor = rgba(hudPrimary, 0.65);
    ctx.shadowBlur = 8;

    ctx.beginPath();
    ctx.moveTo(nose, 0);
    ctx.lineTo(wingBack, -wingSpan);
    ctx.lineTo(cutIn, -wingSpan * 0.26);
    ctx.lineTo(cutIn - r * 0.14, 0);
    ctx.lineTo(cutIn, wingSpan * 0.26);
    ctx.lineTo(wingBack, wingSpan);
    ctx.closePath();
    ctx.fillStyle = rgba(hudPrimary, 0.24);
    ctx.fill();
    ctx.strokeStyle = rgbStr(hudPrimary);
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.strokeStyle = rgba(hudAmber, 0.92);
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(nose + 2, 0);
    ctx.lineTo(r - 2, 0);
    ctx.stroke();

    const c = Math.max(2.5, r * 0.11);
    ctx.strokeStyle = "rgba(236, 253, 245, 0.9)";
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(-c, 0);
    ctx.lineTo(c, 0);
    ctx.moveTo(0, -c);
    ctx.lineTo(0, c);
    ctx.stroke();
    ctx.restore();
  },

  amber: (ctx, r, theme) => {
    const sunTerra = theme.sunTerra ?? theme.moverFlash;
    const sunGold = theme.sunGold ?? theme.moverStroke;
    const sunCream = theme.sunCream ??
      theme.moverInnerRing ?? [253, 243, 231];

    const nose = r * 0.72;
    const bodyR = r * 0.36;
    const bodyX = -r * 0.14;

    const grad = ctx.createLinearGradient(bodyX - bodyR, 0, nose, 0);
    grad.addColorStop(0, rgbStr(sunTerra));
    grad.addColorStop(1, rgbStr(sunGold));

    ctx.beginPath();
    ctx.arc(bodyX, 0, bodyR, Math.PI * 0.36, Math.PI * 1.64, false);
    ctx.lineTo(nose, 0);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bodyX + r * 0.04, 0, bodyR * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(sunCream);
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bodyX + r * 0.04, 0, bodyR * 0.18, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(sunTerra);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(nose + 1.5, 0);
    ctx.lineTo(r - 3, 0);
    ctx.strokeStyle = rgba(sunCream, 0.78);
    ctx.lineWidth = 1.1;
    ctx.stroke();
  },

  bauhaus: (ctx, r, theme, index) => {
    const triR = r * 0.68;
    const angleStep = (Math.PI * 2) / 3;
    const v0: Point2D = { x: triR, y: 0 };
    const v1: Point2D = {
      x: triR * Math.cos(angleStep),
      y: triR * Math.sin(angleStep),
    };
    const v2: Point2D = {
      x: triR * Math.cos(angleStep * 2),
      y: triR * Math.sin(angleStep * 2),
    };

    const palette = theme.bauhausPalette ?? [];
    const bCol =
      palette.length > 0
        ? palette[index % palette.length]
        : {
            lead: theme.moverFlash,
            side: theme.trailColor,
            back: theme.moverStroke,
          };
    const triStroke = theme.triStroke ?? theme.moverStroke;

    drawSector(ctx, v0, v1, bCol.lead);
    drawSector(ctx, v2, v0, bCol.side);
    drawSector(ctx, v1, v2, bCol.back);

    ctx.strokeStyle = rgbStr(triStroke);
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(v0.x, v0.y);
    ctx.moveTo(0, 0);
    ctx.lineTo(v1.x, v1.y);
    ctx.moveTo(0, 0);
    ctx.lineTo(v2.x, v2.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(v0.x, v0.y);
    ctx.lineTo(v1.x, v1.y);
    ctx.lineTo(v2.x, v2.y);
    ctx.closePath();
    ctx.strokeStyle = rgbStr(triStroke);
    ctx.lineWidth = 1.85;
    ctx.stroke();

    const dotR = Math.max(2.6, r * 0.1);
    ctx.beginPath();
    ctx.arc(0, 0, dotR, 0, Math.PI * 2);
    ctx.fillStyle = rgbStr(theme.moverFillInner);
    ctx.fill();
    ctx.strokeStyle = rgbStr(triStroke);
    ctx.lineWidth = 1.4;
    ctx.stroke();
  },
};

export function drawCircleBody(
  ctx: CanvasRenderingContext2D,
  r: number,
  impactFlash: number,
  theme: ThemeDefinition,
  index: number,
): void {
  if (impactFlash > 0.02) {
    const pulseR = r + (1 - impactFlash) * r * 0.42;
    ctx.beginPath();
    ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
    ctx.strokeStyle = rgba(
      theme.moverFlash,
      Number((impactFlash * 0.45).toFixed(4)),
    );
    ctx.lineWidth = 1.05;
    ctx.stroke();
  }

  const drawer = BODY_DRAWERS[theme.style] ?? BODY_DRAWERS.bauhaus;
  drawer(ctx, r, impactFlash, theme, index);
}

export function drawDirectionIndicator(
  ctx: CanvasRenderingContext2D,
  r: number,
  theme: ThemeDefinition,
  index: number,
): void {
  const drawer =
    DIRECTION_DRAWERS[theme.style] ?? DIRECTION_DRAWERS.bauhaus;
  drawer(ctx, r, theme, index);
}
