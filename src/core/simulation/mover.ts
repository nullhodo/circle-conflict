import p5 from "p5";
import type { ThemeDefinition } from "../../types/sketch";
import {
  drawCircleBody,
  drawDirectionIndicator,
} from "./moverStyleRenderers";
import { drawMoverTrail } from "./trailRenderer";

/**
 * Moving circle entity with Perlin-noise radius modulation, trail, and directional motif.
 */
export class Mover {
  public pos: p5.Vector;
  public vel: p5.Vector;
  public baseR: number;
  public r: number;
  public noiseOffset: number;
  public index: number;
  public trail: p5.Vector[];
  public impactFlash: number;
  public lookDir: p5.Vector;

  constructor(
    pos: p5.Vector,
    vel: p5.Vector,
    baseR: number,
    noiseOffset: number,
    index = 0,
  ) {
    this.pos = pos;
    this.vel = vel;
    this.baseR = baseR;
    this.r = baseR;
    this.noiseOffset = noiseOffset;
    this.index = index;
    this.trail = [];
    this.impactFlash = 0;
    this.lookDir =
      vel.magSq() > 1e-8 ? vel.copy().normalize() : new p5.Vector(1, 0);
  }

  public triggerImpact(): void {
    this.impactFlash = 1.0;
  }

  public updateRadius(
    p: p5,
    fluctuationAmount: number,
    frameCount: number,
  ): void {
    const n = p.noise(this.noiseOffset + frameCount * 0.02);
    const mapped = n * 2 - 1;
    const factor = 1 + fluctuationAmount * 0.5 * mapped;
    this.r = this.baseR * factor;
  }

  public move(): void {
    this.trail.push(this.pos.copy());
    if (this.trail.length > 26) {
      this.trail.shift();
    }
    this.pos.add(this.vel);
    if (this.vel.magSq() > 1e-8) {
      const targetDir = this.vel.copy().normalize();
      const smoothFactor = 0.16;
      this.lookDir.x += (targetDir.x - this.lookDir.x) * smoothFactor;
      this.lookDir.y += (targetDir.y - this.lookDir.y) * smoothFactor;
    }
    this.impactFlash *= 0.87;
    if (this.impactFlash < 0.01) {
      this.impactFlash = 0;
    }
  }

  public scale(
    prevCenter: p5.Vector,
    newCenter: p5.Vector,
    newBaseRadius: number,
    scaleRatio: number,
  ): void {
    const rel = p5.Vector.sub(this.pos, prevCenter).mult(scaleRatio);
    this.pos = p5.Vector.add(newCenter, rel);
    this.baseR = newBaseRadius;
    this.r = this.r * scaleRatio;
    this.vel.mult(scaleRatio);
    for (let k = 0; k < this.trail.length; k++) {
      const tRel = p5.Vector.sub(this.trail[k], prevCenter).mult(
        scaleRatio,
      );
      this.trail[k] = p5.Vector.add(newCenter, tRel);
    }
  }

  public cloneScaled(
    prevCenter: p5.Vector,
    newCenter: p5.Vector,
    newBaseRadius: number,
    scaleRatio: number,
  ): Mover {
    const rel = p5.Vector.sub(this.pos, prevCenter).mult(scaleRatio);
    const cloned = new Mover(
      p5.Vector.add(newCenter, rel),
      this.vel.copy().mult(scaleRatio),
      newBaseRadius,
      this.noiseOffset,
      this.index,
    );
    cloned.r = this.r * scaleRatio;
    cloned.impactFlash = this.impactFlash;
    cloned.lookDir = this.lookDir.copy();
    cloned.trail = this.trail.map((pt) =>
      p5.Vector.add(
        newCenter,
        p5.Vector.sub(pt, prevCenter).mult(scaleRatio),
      ),
    );
    return cloned;
  }

  public display(
    ctx: CanvasRenderingContext2D,
    theme: ThemeDefinition,
  ): void {
    drawMoverTrail(ctx, this.trail, theme, this.index);

    const velAngle = this.vel.heading();
    const lookMag = this.lookDir.mag();
    const localAngle =
      lookMag > 1e-6 ? this.lookDir.heading() - velAngle : 0;
    const localLook = {
      x: lookMag * Math.cos(localAngle),
      y: lookMag * Math.sin(localAngle),
    };

    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    ctx.rotate(velAngle);

    drawCircleBody(ctx, this.r, this.impactFlash, theme, this.index);
    drawDirectionIndicator(ctx, this.r, theme, this.index, localLook);

    ctx.restore();
  }
}
