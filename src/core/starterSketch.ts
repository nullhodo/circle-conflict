import type p5 from "p5";
import type { ArenaShape, SketchParameters } from "../types/sketch";
import { CircleConflictSimulation } from "./simulation/simulation";

const sharedSimulation = new CircleConflictSimulation();

/**
 * Re-initializes all moving circles and active tangent effects.
 */
export function rearrangeSimulation(
  p: p5,
  moverCount: number,
  arenaShape: ArenaShape = "circle",
): void {
  sharedSimulation.initMovers(p, moverCount, arenaShape);
}

/**
 * Advances and renders the live circle-conflict simulation onto the target p5 buffer.
 */
export function renderStarterSketch(
  p: p5,
  g: p5.Graphics | p5,
  width: number,
  height: number,
  params: SketchParameters,
): void {
  sharedSimulation.stepAndRender(p, g, width, height, params);
}

/**
 * Renders a non-mutating scaled snapshot of the current simulation for PNG/SVG exports.
 */
export function renderSimulationSnapshot(
  g: p5.Graphics | p5,
  width: number,
  height: number,
  params: SketchParameters,
): void {
  sharedSimulation.renderSnapshot(g, width, height, params);
}
