import p5 from "p5";
import type { RgbColor, ThemeDefinition } from "../../types/sketch";
import { rgba } from "../../utils/colorUtils";

type CollisionKind = "arena" | "circle";

/**
 * Multi-harmonic vibrating tangent line effect spawned at collision points.
 */
export class TangentEffect {
  public pos: p5.Vector;
  public dir: p5.Vector;
  public normal: p5.Vector;
  public alpha: number;
  public baseHalfLength: number;
  public type: CollisionKind;
  public age: number;
  public scaleFactor: number;
  public impactFactor: number;

  constructor(
    contactPoint: p5.Vector,
    tangentDir: p5.Vector,
    halfLength: number,
    arenaRadius: number,
    type: CollisionKind = "arena",
    impactSpeed = 3.0,
  ) {
    this.pos = contactPoint;
    this.dir = tangentDir;
    this.normal = new p5.Vector(-tangentDir.y, tangentDir.x);
    this.alpha = 255;
    this.baseHalfLength = halfLength;
    this.type = type;
    this.age = 0;

    this.scaleFactor = arenaRadius / 290;
    const normalizedSpeed =
      impactSpeed / Math.max(0.001, this.scaleFactor);
    const clampedSpeed = Math.max(0.5, Math.min(7.0, normalizedSpeed));
    this.impactFactor = (clampedSpeed - 0.5) / (7.0 - 0.5);
  }

  public update(): void {
    this.alpha -= 3.2;
    this.age += 1;
  }

  public isDead(): boolean {
    return this.alpha <= 0;
  }

  public scale(
    prevCenter: p5.Vector,
    newCenter: p5.Vector,
    scaleRatio: number,
  ): void {
    const rel = p5.Vector.sub(this.pos, prevCenter).mult(scaleRatio);
    this.pos = p5.Vector.add(newCenter, rel);
    this.baseHalfLength *= scaleRatio;
    this.scaleFactor *= scaleRatio;
  }

  public cloneScaled(
    prevCenter: p5.Vector,
    newCenter: p5.Vector,
    scaleRatio: number,
  ): TangentEffect {
    const rel = p5.Vector.sub(this.pos, prevCenter).mult(scaleRatio);
    const cloned = Object.create(TangentEffect.prototype) as TangentEffect;
    cloned.pos = p5.Vector.add(newCenter, rel);
    cloned.dir = this.dir.copy();
    cloned.normal = this.normal.copy();
    cloned.alpha = this.alpha;
    cloned.baseHalfLength = this.baseHalfLength * scaleRatio;
    cloned.type = this.type;
    cloned.age = this.age;
    cloned.scaleFactor = this.scaleFactor * scaleRatio;
    cloned.impactFactor = this.impactFactor;
    return cloned;
  }

  private getEffectiveHalfLength(impactResponsiveString: boolean): number {
    if (!impactResponsiveString) {
      return this.baseHalfLength;
    }
    return this.baseHalfLength * (0.45 + this.impactFactor * 1.1);
  }

  private getEffectiveAmplitude(impactResponsiveString: boolean): number {
    const baseAmp = impactResponsiveString
      ? 4.5 + this.impactFactor * 19.5
      : 13.0;
    return baseAmp * this.scaleFactor;
  }

  private getDisplacement(
    u: number,
    vibrateString: boolean,
    amplitude: number,
    phaseShift = 0,
    harmonicBoost = 1.0,
  ): number {
    if (!vibrateString) return 0;

    const t = Math.max(0, this.age + phaseShift);
    if (t <= 0) return 0;

    const env = Math.sin(Math.PI * u);

    const mode1 =
      Math.sin(1 * Math.PI * u) *
      Math.sin(t * 0.52) *
      Math.exp(-0.038 * t);
    const mode3 =
      0.48 *
      harmonicBoost *
      Math.sin(3 * Math.PI * u) *
      Math.sin(t * 1.42) *
      Math.exp(-0.062 * t);
    const mode5 =
      0.28 *
      harmonicBoost *
      Math.sin(5 * Math.PI * u) *
      Math.sin(t * 2.38) *
      Math.exp(-0.09 * t);
    const mode7 =
      0.16 *
      harmonicBoost *
      Math.sin(7 * Math.PI * u) *
      Math.sin(t * 3.4) *
      Math.exp(-0.122 * t);

    const distFromCenter = Math.abs(u - 0.5) * 2;
    const attack = Math.min(1, t / 2.2);
    const travelingWave =
      0.42 *
      attack *
      env *
      Math.sin(distFromCenter * 11.5 - t * 1.55) *
      Math.exp(-0.075 * t);

    return amplitude * (mode1 + mode3 + mode5 + mode7 + travelingWave);
  }

  public display(
    ctx: CanvasRenderingContext2D,
    theme: ThemeDefinition,
    vibrateString: boolean,
    impactResponsiveString = true,
  ): void {
    const halfLength = this.getEffectiveHalfLength(impactResponsiveString);
    const amplitude = this.getEffectiveAmplitude(impactResponsiveString);

    const halfOffset = this.dir.copy().mult(halfLength);
    const p1 = p5.Vector.sub(this.pos, halfOffset);
    const p2 = p5.Vector.add(this.pos, halfOffset);

    const palette =
      this.type === "circle" ? theme.circleTangent : theme.arenaTangent;
    const baseAlpha = Math.max(0, Math.min(1, this.alpha / 255));

    const createFadedGradient = (
      rgb: RgbColor,
      peakAlpha: number,
    ): CanvasGradient => {
      const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
      grad.addColorStop(0.0, rgba(rgb, 0));
      grad.addColorStop(
        0.2,
        rgba(rgb, Number((peakAlpha * 0.5).toFixed(4))),
      );
      grad.addColorStop(0.5, rgba(rgb, Number(peakAlpha.toFixed(4))));
      grad.addColorStop(
        0.8,
        rgba(rgb, Number((peakAlpha * 0.5).toFixed(4))),
      );
      grad.addColorStop(1.0, rgba(rgb, 0));
      return grad;
    };

    const segments = vibrateString ? 72 : 1;
    const buildStringPath = (
      phaseShift = 0,
      harmonicBoost = 1.0,
    ): void => {
      ctx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const offsetAlong = (u - 0.5) * 2 * halfLength;
        const disp = this.getDisplacement(
          u,
          vibrateString,
          amplitude,
          phaseShift,
          harmonicBoost,
        );

        const vx =
          this.pos.x + this.dir.x * offsetAlong + this.normal.x * disp;
        const vy =
          this.pos.y + this.dir.y * offsetAlong + this.normal.y * disp;

        if (i === 0) {
          ctx.moveTo(vx, vy);
        } else {
          ctx.lineTo(vx, vy);
        }
      }
    };

    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    if (vibrateString) {
      const energy = Math.exp(-0.035 * this.age);

      buildStringPath(-1.8, 1.25);
      ctx.strokeStyle = createFadedGradient(
        palette.sub,
        baseAlpha * (theme.isLight ? 0.34 : 0.26) * energy,
      );
      ctx.lineWidth = 1.25;
      ctx.stroke();

      buildStringPath(-3.6, 0.85);
      ctx.strokeStyle = createFadedGradient(
        palette.glow,
        baseAlpha * (theme.isLight ? 0.2 : 0.16) * energy,
      );
      ctx.lineWidth = 0.95;
      ctx.stroke();
    }

    buildStringPath(0, 1.0);
    ctx.strokeStyle = createFadedGradient(
      palette.glow,
      baseAlpha * (theme.isLight ? 0.22 : 0.36),
    );
    ctx.lineWidth = theme.isLight ? 6.0 : 7.5;
    ctx.stroke();

    buildStringPath(0, 1.0);
    ctx.strokeStyle = createFadedGradient(palette.line, baseAlpha * 0.95);
    ctx.lineWidth = theme.isLight ? 2.1 : 2.3;
    ctx.stroke();

    buildStringPath(0, 1.0);
    ctx.strokeStyle = createFadedGradient(
      palette.core,
      baseAlpha * (theme.isLight ? 0.38 : 0.58),
    );
    ctx.lineWidth = 0.85;
    ctx.stroke();

    ctx.restore();
  }
}
