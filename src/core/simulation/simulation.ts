import p5 from "p5";
import { resolveActiveTheme } from "../../constants/themes";
import type { ArenaShape, SketchParameters } from "../../types/sketch";
import { getLayoutMetrics } from "../renderers/layoutHelper";
import { drawArena } from "./arenaRenderer";
import type { Mover } from "./mover";
import {
  MAX_MOVERS,
  createSafeMover,
  resolveArenaCollision,
  resolveCircleCollision,
} from "./physics";
import type { TangentEffect } from "./tangentEffect";

/**
 * Manages the stateful circle-conflict physics simulation and rendering.
 */
export class CircleConflictSimulation {
  private movers: Mover[] = [];
  private tangents: TangentEffect[] = [];
  private arenaCenter: p5.Vector | null = null;
  private arenaRadius = 290;
  private baseRadius = 30;
  private prevCount = 5;
  private initialized = false;

  public initMovers(
    p: p5,
    activeCount = this.prevCount,
    arenaShape: ArenaShape = "circle",
  ): void {
    if (!this.arenaCenter) return;
    this.movers = [];
    this.tangents = [];
    for (let i = 0; i < MAX_MOVERS; i++) {
      this.movers.push(
        createSafeMover(
          p,
          this.movers,
          this.arenaCenter,
          this.arenaRadius,
          this.baseRadius,
          i,
          arenaShape,
        ),
      );
    }
    this.prevCount = activeCount;
    this.initialized = true;
  }

  private syncMoverCount(
    p: p5,
    newCount: number,
    arenaShape: ArenaShape,
  ): void {
    const clamped = Math.max(1, Math.min(MAX_MOVERS, newCount));
    if (clamped > this.prevCount && this.arenaCenter) {
      for (let i = this.prevCount; i < clamped; i++) {
        this.movers[i] = createSafeMover(
          p,
          this.movers.slice(0, i),
          this.arenaCenter,
          this.arenaRadius,
          this.baseRadius,
          i,
          arenaShape,
        );
      }
    }
    this.prevCount = clamped;
  }

  private updateDimensions(
    width: number,
    height: number,
    params: SketchParameters,
    preserveState: boolean,
  ): void {
    const metrics = getLayoutMetrics(width, height, params);
    const size = Math.max(
      120,
      Math.min(metrics.usableWidth, metrics.usableHeight),
    );
    const nextCenter = new p5.Vector(metrics.centerX, metrics.centerY);
    const nextArenaRadius = size * 0.435;
    const nextBaseRadius = size * 0.048;

    const prevCenter = this.arenaCenter
      ? this.arenaCenter.copy()
      : nextCenter.copy();
    const prevArenaR = this.arenaRadius;

    this.arenaCenter = nextCenter;
    this.arenaRadius = nextArenaRadius;
    this.baseRadius = nextBaseRadius;

    if (
      preserveState &&
      prevArenaR > 0 &&
      (Math.abs(nextArenaRadius - prevArenaR) > 0.01 ||
        Math.abs(nextCenter.x - prevCenter.x) > 0.01 ||
        Math.abs(nextCenter.y - prevCenter.y) > 0.01)
    ) {
      const scaleRatio = nextArenaRadius / prevArenaR;
      for (const m of this.movers) {
        m.scale(prevCenter, nextCenter, nextBaseRadius, scaleRatio);
      }
      for (const t of this.tangents) {
        t.scale(prevCenter, nextCenter, scaleRatio);
      }
    }
  }

  public stepAndRender(
    p: p5,
    g: p5.Graphics | p5,
    width: number,
    height: number,
    params: SketchParameters,
  ): void {
    this.updateDimensions(width, height, params, this.initialized);

    if (!this.initialized) {
      this.initMovers(p, params.moverCount, params.arenaShape);
    }

    if (params.moverCount !== this.prevCount) {
      this.syncMoverCount(p, params.moverCount, params.arenaShape);
    }

    const theme = resolveActiveTheme(params);
    g.background(theme.bg[0], theme.bg[1], theme.bg[2]);

    const ctx = (
      g as unknown as { drawingContext: CanvasRenderingContext2D }
    ).drawingContext;
    if (!ctx || !this.arenaCenter) return;

    drawArena(
      ctx,
      this.arenaCenter.x,
      this.arenaCenter.y,
      this.arenaRadius,
      theme,
      params.arenaShape,
    );

    const count = Math.min(params.moverCount, this.movers.length);

    for (let i = 0; i < count; i++) {
      this.movers[i].updateRadius(params.fluctuation);
      this.movers[i].move();
    }

    for (let i = 0; i < count; i++) {
      for (let j = i + 1; j < count; j++) {
        resolveCircleCollision(
          this.movers[i],
          this.movers[j],
          this.arenaRadius,
          this.tangents,
        );
      }
    }

    for (let i = 0; i < count; i++) {
      resolveArenaCollision(
        this.movers[i],
        this.arenaCenter,
        this.arenaRadius,
        this.tangents,
        params.arenaShape,
      );
    }

    for (let i = this.tangents.length - 1; i >= 0; i--) {
      this.tangents[i].update();
      this.tangents[i].display(
        ctx,
        theme,
        params.vibrateString,
        params.impactResponsiveString,
      );
      if (this.tangents[i].isDead()) {
        this.tangents.splice(i, 1);
      }
    }

    for (let i = 0; i < count; i++) {
      this.movers[i].display(ctx, theme);
    }
  }

  /**
   * Renders a scaled snapshot of the current simulation state for high-res PNG or SVG export
   * without mutating the live simulation.
   */
  public renderSnapshot(
    g: p5.Graphics | p5,
    width: number,
    height: number,
    params: SketchParameters,
  ): void {
    const metrics = getLayoutMetrics(width, height, params);
    const size = Math.max(
      120,
      Math.min(metrics.usableWidth, metrics.usableHeight),
    );
    const targetCenter = new p5.Vector(metrics.centerX, metrics.centerY);
    const targetArenaRadius = size * 0.435;
    const targetBaseRadius = size * 0.048;

    const theme = resolveActiveTheme(params);
    g.background(theme.bg[0], theme.bg[1], theme.bg[2]);

    const ctx = (
      g as unknown as { drawingContext: CanvasRenderingContext2D }
    ).drawingContext;
    if (!ctx) return;

    drawArena(
      ctx,
      targetCenter.x,
      targetCenter.y,
      targetArenaRadius,
      theme,
      params.arenaShape,
    );

    if (!this.initialized || !this.arenaCenter || this.arenaRadius <= 0) {
      return;
    }

    const scaleRatio = targetArenaRadius / this.arenaRadius;

    for (const t of this.tangents) {
      const scaledTangent = t.cloneScaled(
        this.arenaCenter,
        targetCenter,
        scaleRatio,
      );
      scaledTangent.display(
        ctx,
        theme,
        params.vibrateString,
        params.impactResponsiveString,
      );
    }

    const count = Math.min(params.moverCount, this.movers.length);
    for (let i = 0; i < count; i++) {
      const scaledMover = this.movers[i].cloneScaled(
        this.arenaCenter,
        targetCenter,
        targetBaseRadius,
        scaleRatio,
      );
      scaledMover.display(ctx, theme);
    }
  }
}
