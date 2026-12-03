import type p5 from "p5";
import type { SketchParameters } from "../types/sketch";
import { getLayoutMetrics } from "./renderers/layoutHelper";

/**
 * Starter sketch renderer that demonstrates parameters, palettes, and animations.
 * Replace this function's logic with your own custom generative art algorithms.
 */
export function renderStarterSketch(
  g: p5.Graphics | p5,
  width: number,
  height: number,
  params: SketchParameters,
  timeMs = 0,
): void {
  const metrics = getLayoutMetrics(width, height, params);

  g.push();
  g.background(params.backgroundColor);

  // Translate to center of usable area
  g.translate(metrics.centerX, metrics.centerY);

  const count = Math.max(1, params.shapeCount);
  const baseSize = params.shapeSize;
  const complexity = Math.max(3, params.shapeComplexity);
  const time = timeMs * 0.001 * params.animationSpeed;

  g.noStroke();

  for (let i = 0; i < count; i++) {
    g.push();

    const t = i / count;
    const angle = t * Math.PI * 2 + time * 0.5;
    const radius =
      Math.min(metrics.usableWidth, metrics.usableHeight) *
      0.35 *
      Math.sin(t * Math.PI + time * 0.2);

    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    g.translate(x, y);
    g.rotate(angle * 1.5 + time);

    // Alternate colors from palette
    const colorHex =
      i % 3 === 0
        ? params.primaryColor
        : i % 3 === 1
          ? params.secondaryColor
          : params.accentColor;

    g.fill(colorHex);

    const s = baseSize * (0.6 + 0.4 * Math.sin(time * 2 + i));

    switch (params.shapeType) {
      case "circle": {
        g.circle(0, 0, s);
        break;
      }
      case "rect": {
        g.rectMode(g.CENTER);
        g.rect(0, 0, s, s, s * 0.15);
        break;
      }
      case "polygon": {
        g.beginShape();
        for (let a = 0; a < complexity; a++) {
          const stepAngle = (a / complexity) * Math.PI * 2;
          const px = Math.cos(stepAngle) * (s * 0.5);
          const py = Math.sin(stepAngle) * (s * 0.5);
          g.vertex(px, py);
        }
        g.endShape(g.CLOSE);
        break;
      }
      case "flower": {
        g.beginShape();
        const petals = complexity;
        for (let a = 0; a < Math.PI * 2; a += 0.05) {
          const r = s * 0.5 * (0.6 + 0.4 * Math.cos(petals * a));
          const px = Math.cos(a) * r;
          const py = Math.sin(a) * r;
          g.vertex(px, py);
        }
        g.endShape(g.CLOSE);
        break;
      }
      case "spiral": {
        g.stroke(colorHex);
        g.strokeWeight(Math.max(2, s * 0.08));
        g.noFill();
        g.beginShape();
        const loops = complexity * 0.8;
        for (let theta = 0; theta < loops * Math.PI * 2; theta += 0.1) {
          const r = (theta / (loops * Math.PI * 2)) * (s * 0.6);
          const px = Math.cos(theta) * r;
          const py = Math.sin(theta) * r;
          g.vertex(px, py);
        }
        g.endShape();
        break;
      }
      default:
        g.circle(0, 0, s);
        break;
    }

    g.pop();
  }

  g.pop();
}
